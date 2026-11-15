-- Phase 7: trial class bookings in the database, and the columns the email
-- notification function uses to send each email once.

-- ---------------------------------------------------------------------------
-- The old trial_bookings table (written by the retired Node server) had a
-- policy that let anyone read every booking. Set it aside, closed to the
-- browser, before creating the new table. Nothing is deleted.
-- ---------------------------------------------------------------------------
do $$
declare
  v_policy record;
begin
  if to_regclass('public.trial_bookings') is not null then
    alter table public.trial_bookings rename to trial_bookings_legacy;
    for v_policy in
      select policyname from pg_policies
      where schemaname = 'public' and tablename = 'trial_bookings_legacy'
    loop
      execute format('drop policy %I on public.trial_bookings_legacy', v_policy.policyname);
    end loop;
    alter table public.trial_bookings_legacy enable row level security;
    alter table public.trial_bookings_legacy force row level security;
    revoke all on public.trial_bookings_legacy from anon, authenticated;
  end if;
end;
$$;

create type public.trial_status as enum ('booked', 'attended', 'no_show', 'cancelled');

-- One row of settings, editable by an admin, readable by the booking page.
create table public.trial_settings (
  id boolean primary key default true check (id),
  slot_capacity int not null default 3 check (slot_capacity > 0),
  slot_times_utc time[] not null default array[
    '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
  ]::time[],
  min_notice_hours int not null default 3 check (min_notice_hours >= 0),
  max_days_ahead int not null default 3 check (max_days_ahead > 0),
  updated_at timestamptz not null default now()
);

insert into public.trial_settings default values;

create table public.trial_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  parent_name text not null check (length(trim(parent_name)) > 0),
  email text not null check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null check (length(trim(phone)) > 0),
  child_grade text,
  slot_start timestamptz not null,
  time_zone text not null default 'UTC',
  status public.trial_status not null default 'booked',
  notified_at timestamptz,
  created_at timestamptz not null default now()
);

create index trial_bookings_slot_idx on public.trial_bookings (slot_start, status);
create index trial_bookings_user_idx on public.trial_bookings (user_id);

create trigger trial_settings_set_updated_at
  before update on public.trial_settings
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Slot capacity, on every write path. An advisory lock on the slot makes
-- simultaneous bookings for the same slot wait their turn.
-- ---------------------------------------------------------------------------
create function private.enforce_trial_capacity()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.status = 'booked'
     and (tg_op = 'INSERT' or old.status <> 'booked' or old.slot_start <> new.slot_start)
  then
    perform pg_advisory_xact_lock(hashtextextended('trial_slot:' || new.slot_start::text, 0));

    if (
      select count(*) from public.trial_bookings
      where slot_start = new.slot_start and status = 'booked' and id <> new.id
    ) >= (select slot_capacity from public.trial_settings) then
      raise exception 'This slot is fully booked'
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create trigger trial_bookings_enforce_capacity
  before insert or update of status, slot_start on public.trial_bookings
  for each row execute function private.enforce_trial_capacity();

-- ---------------------------------------------------------------------------
-- book_trial: the only way to book from the browser (guests included).
-- ---------------------------------------------------------------------------
create function public.book_trial(
  p_parent_name text,
  p_email text,
  p_phone text,
  p_slot_start timestamptz,
  p_child_grade text default null,
  p_time_zone text default 'UTC'
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_settings public.trial_settings;
  v_email text := lower(trim(coalesce(p_email, '')));
  v_id uuid;
begin
  select * into v_settings from public.trial_settings;

  if p_slot_start is null
     or not ((p_slot_start at time zone 'UTC')::time = any (v_settings.slot_times_utc))
  then
    raise exception 'That time is not a trial class slot' using errcode = 'P0001';
  end if;

  if not private.is_admin() then
    if p_slot_start < now() + make_interval(hours => v_settings.min_notice_hours) then
      raise exception 'This slot is too soon to book. Please choose a later time.'
        using errcode = 'P0001';
    end if;
    if p_slot_start > now() + make_interval(days => v_settings.max_days_ahead) then
      raise exception 'This slot is too far ahead to book yet' using errcode = 'P0001';
    end if;

    -- One address cannot hold a pile of upcoming trial classes.
    if (
      select count(*) from public.trial_bookings
      where lower(email) = v_email and status = 'booked' and slot_start > now()
    ) >= 2 then
      raise exception 'You already have trial classes booked. Please contact us to change them.'
        using errcode = 'P0001';
    end if;
  end if;

  insert into public.trial_bookings (user_id, parent_name, email, phone, child_grade, slot_start, time_zone)
  values (
    (select auth.uid()),
    trim(p_parent_name),
    v_email,
    trim(p_phone),
    nullif(trim(p_child_grade), ''),
    p_slot_start,
    coalesce(nullif(trim(p_time_zone), ''), 'UTC')
  )
  returning id into v_id;

  return jsonb_build_object('id', v_id, 'slot_start', p_slot_start);
end;
$$;

grant execute on function public.book_trial(text, text, text, timestamptz, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- trial_slot_availability: how many places are taken per upcoming slot.
-- Counts only; no personal data.
-- ---------------------------------------------------------------------------
create function public.trial_slot_availability()
returns table (slot_start timestamptz, booked int, capacity int)
language sql stable security definer set search_path = ''
as $$
  select b.slot_start, count(*)::int, (select slot_capacity from public.trial_settings)
  from public.trial_bookings b
  where b.status = 'booked' and b.slot_start > now()
  group by b.slot_start;
$$;

grant execute on function public.trial_slot_availability() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Guest records: also attach trial bookings made with the same confirmed email.
-- ---------------------------------------------------------------------------
create or replace function public.claim_guest_records()
returns int
language plpgsql security definer set search_path = ''
as $$
declare
  v_caller uuid := (select auth.uid());
  v_email text;
  v_count int;
  v_claimed int := 0;
begin
  select lower(email) into v_email
  from auth.users
  where id = v_caller and email_confirmed_at is not null;

  if v_email is null then
    return 0;
  end if;

  update public.workshop_registrations
  set user_id = v_caller
  where user_id is null and lower(guardian_email) = v_email;
  get diagnostics v_count = row_count;
  v_claimed := v_claimed + v_count;

  update public.trial_bookings
  set user_id = v_caller
  where user_id is null and lower(email) = v_email;
  get diagnostics v_count = row_count;
  v_claimed := v_claimed + v_count;

  return v_claimed;
end;
$$;

-- ---------------------------------------------------------------------------
-- Copy bookings from the old table into the new shape. Rows whose date or time
-- cannot be read are left in trial_bookings_legacy and reported in the count.
-- ---------------------------------------------------------------------------
create function private.import_legacy_trial_bookings()
returns table (imported int, skipped int)
language plpgsql security definer set search_path = ''
as $$
declare
  v_row record;
  v_imported int := 0;
  v_skipped int := 0;
begin
  if to_regclass('public.trial_bookings_legacy') is null then
    return query select 0, 0;
    return;
  end if;

  -- Old slots may exceed today's capacity or settings; history is kept as it was.
  alter table public.trial_bookings disable trigger trial_bookings_enforce_capacity;

  for v_row in execute 'select * from public.trial_bookings_legacy' loop
    begin
      insert into public.trial_bookings
        (parent_name, email, phone, child_grade, slot_start, time_zone, status, notified_at, created_at)
      values (
        v_row.name,
        lower(trim(v_row.email)),
        v_row.phone,
        v_row.grade,
        ((v_row.date::timestamptz at time zone 'UTC')::date + substring(v_row.time_slot from '\d{1,2}:\d{2}')::time)
          at time zone 'UTC',
        coalesce(v_row.time_zone, 'UTC'),
        'booked',
        now(),
        coalesce(v_row.created_at, now())
      );
      v_imported := v_imported + 1;
    exception when others then
      v_skipped := v_skipped + 1;
    end;
  end loop;

  alter table public.trial_bookings enable trigger trial_bookings_enforce_capacity;

  return query select v_imported, v_skipped;
end;
$$;

select * from private.import_legacy_trial_bookings();

-- ---------------------------------------------------------------------------
-- Notification bookkeeping: each email is sent once.
-- ---------------------------------------------------------------------------
alter table public.workshop_registrations add column notified_at timestamptz;
alter table public.enrollments add column request_notified_at timestamptz;
alter table public.enrollments add column approval_notified_at timestamptz;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.trial_settings enable row level security;
alter table public.trial_settings force row level security;
alter table public.trial_bookings enable row level security;
alter table public.trial_bookings force row level security;

grant select on public.trial_settings to anon, authenticated;
grant update (slot_capacity, slot_times_utc, min_notice_hours, max_days_ahead) on public.trial_settings to authenticated;

create policy trial_settings_select on public.trial_settings
  for select to anon, authenticated using (true);
create policy trial_settings_update on public.trial_settings
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- trial_bookings: no INSERT privilege, so bookings only come through book_trial.
grant select, delete on public.trial_bookings to authenticated;
grant update (status, slot_start, child_grade, phone) on public.trial_bookings to authenticated;

create policy trial_bookings_select on public.trial_bookings
  for select to authenticated
  using ((select private.is_admin()) or user_id = (select auth.uid()));

create policy trial_bookings_update on public.trial_bookings
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy trial_bookings_delete on public.trial_bookings
  for delete to authenticated using ((select private.is_admin()));
