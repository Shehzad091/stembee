-- Phase 6: workshops (including free ones) and registration with the seat
-- limit enforced in the database.

create type public.workshop_status as enum ('draft', 'published', 'cancelled');
create type public.registration_status as enum ('confirmed', 'waitlisted', 'cancelled');

create table public.workshops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  description text,
  starts_at timestamptz not null,
  duration_minutes int check (duration_minutes > 0),
  age_min int check (age_min >= 0),
  age_max int,
  format text,
  is_free boolean not null default true,
  price numeric(10, 2) check (price >= 0),
  seat_limit int not null check (seat_limit > 0),
  registration_closes_at timestamptz,
  instructor_id uuid references public.profiles (id) on delete set null,
  status public.workshop_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (age_max is null or age_min is null or age_max >= age_min),
  check (not is_free or price is null)
);

create table public.workshop_registrations (
  id uuid primary key default gen_random_uuid(),
  workshop_id uuid not null references public.workshops (id) on delete restrict,
  user_id uuid references auth.users (id) on delete set null,
  student_id uuid references public.students (id) on delete set null,
  student_name text not null check (length(trim(student_name)) > 0),
  student_age int check (student_age between 3 and 99),
  student_grade text,
  guardian_name text not null check (length(trim(guardian_name)) > 0),
  guardian_email text not null check (guardian_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  guardian_phone text,
  city text,
  country text,
  coding_experience text,
  guardian_consent boolean not null check (guardian_consent),
  status public.registration_status not null default 'confirmed',
  created_at timestamptz not null default now()
);

create index workshop_registrations_workshop_idx on public.workshop_registrations (workshop_id, status);
create index workshop_registrations_user_idx on public.workshop_registrations (user_id);

-- The same child cannot hold two live registrations for one workshop.
create unique index workshop_registrations_one_per_student
  on public.workshop_registrations (workshop_id, student_id)
  where student_id is not null and status <> 'cancelled';
create unique index workshop_registrations_one_per_guest
  on public.workshop_registrations (workshop_id, lower(guardian_email), lower(trim(student_name)))
  where status <> 'cancelled';

create trigger workshops_set_updated_at
  before update on public.workshops
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- The seat limit. This is a trigger, so it holds on every write path: the
-- registration function, an admin editing a row, and the service role alike.
-- The workshop row is locked first, so two simultaneous requests for the last
-- seat are taken one after the other and only one can be confirmed.
-- ---------------------------------------------------------------------------
create function private.enforce_seat_limit()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_limit int;
begin
  if new.status = 'confirmed' and (tg_op = 'INSERT' or old.status <> 'confirmed') then
    select seat_limit into v_limit from public.workshops where id = new.workshop_id for update;

    if (
      select count(*) from public.workshop_registrations
      where workshop_id = new.workshop_id and status = 'confirmed' and id <> new.id
    ) >= v_limit then
      raise exception 'This workshop is full'
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create trigger workshop_registrations_enforce_seat_limit
  before insert or update of status, workshop_id on public.workshop_registrations
  for each row execute function private.enforce_seat_limit();

-- A workshop's seat limit cannot be lowered below the seats already taken.
create function private.check_seat_limit_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.seat_limit < (
    select count(*) from public.workshop_registrations
    where workshop_id = new.id and status = 'confirmed'
  ) then
    raise exception 'The seat limit cannot be lower than the number of confirmed registrations'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger workshops_check_seat_limit
  before update of seat_limit on public.workshops
  for each row
  when (new.seat_limit < old.seat_limit)
  execute function private.check_seat_limit_change();

-- ---------------------------------------------------------------------------
-- workshop_seats_left: a number only, for the public page.
-- ---------------------------------------------------------------------------
create function public.workshop_seats_left(p_workshop_id uuid)
returns int
language sql stable security definer set search_path = ''
as $$
  select greatest(
    w.seat_limit - (
      select count(*) from public.workshop_registrations r
      where r.workshop_id = w.id and r.status = 'confirmed'
    ),
    0
  )::int
  from public.workshops w
  where w.id = p_workshop_id and w.status = 'published';
$$;

grant execute on function public.workshop_seats_left(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- register_for_workshop: the only way to register from the browser.
-- Works for a logged-in parent (optionally for a linked child) and for a
-- guest. Returns the registration id and whether the seat is confirmed or
-- waitlisted.
-- ---------------------------------------------------------------------------
create function public.register_for_workshop(
  p_workshop_id uuid,
  p_student_name text,
  p_guardian_name text,
  p_guardian_email text,
  p_guardian_consent boolean,
  p_student_age int default null,
  p_student_grade text default null,
  p_guardian_phone text default null,
  p_city text default null,
  p_country text default null,
  p_coding_experience text default null,
  p_student_id uuid default null
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_caller uuid := (select auth.uid());
  v_is_admin boolean := private.is_admin();
  v_workshop public.workshops;
  v_email text := lower(trim(coalesce(p_guardian_email, '')));
  v_status public.registration_status;
  v_id uuid;
begin
  -- Lock the workshop: registrations for it are handled one at a time.
  select * into v_workshop from public.workshops where id = p_workshop_id for update;

  if v_workshop.id is null or (v_workshop.status <> 'published' and not v_is_admin) then
    raise exception 'Workshop not found' using errcode = 'P0002';
  end if;

  if not v_is_admin
     and now() >= coalesce(v_workshop.registration_closes_at, v_workshop.starts_at)
  then
    raise exception 'Registration for this workshop has closed' using errcode = 'P0001';
  end if;

  if p_guardian_consent is not true then
    raise exception 'A parent or guardian must give consent' using errcode = 'P0001';
  end if;

  if p_student_id is not null and not (v_is_admin or private.is_parent_of(p_student_id)) then
    raise exception 'You can only register your own child' using errcode = '42501';
  end if;

  -- A guest address cannot be used to flood a workshop.
  if (
    select count(*) from public.workshop_registrations
    where workshop_id = p_workshop_id and lower(guardian_email) = v_email and status <> 'cancelled'
  ) >= 5 then
    raise exception 'This email address has reached the limit for this workshop. Please contact us.'
      using errcode = 'P0001';
  end if;

  if (
    select count(*) from public.workshop_registrations
    where workshop_id = p_workshop_id and status = 'confirmed'
  ) < v_workshop.seat_limit then
    v_status := 'confirmed';
  else
    v_status := 'waitlisted';
  end if;

  begin
    insert into public.workshop_registrations (
      workshop_id, user_id, student_id, student_name, student_age, student_grade,
      guardian_name, guardian_email, guardian_phone, city, country, coding_experience,
      guardian_consent, status
    )
    values (
      p_workshop_id, v_caller, p_student_id, trim(p_student_name), p_student_age,
      nullif(trim(p_student_grade), ''), trim(p_guardian_name), v_email,
      nullif(trim(p_guardian_phone), ''), nullif(trim(p_city), ''), nullif(trim(p_country), ''),
      nullif(trim(p_coding_experience), ''), true, v_status
    )
    returning id into v_id;
  exception
    when unique_violation then
      raise exception 'This child is already registered for this workshop'
        using errcode = '23505';
  end;

  return jsonb_build_object('id', v_id, 'status', v_status);
end;
$$;

grant execute on function public.register_for_workshop(
  uuid, text, text, text, boolean, int, text, text, text, text, text, uuid
) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- cancel_workshop_registration: the account that registered (or the child's
-- parent) gives the seat back.
-- ---------------------------------------------------------------------------
create function public.cancel_workshop_registration(p_registration_id uuid)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_caller uuid := (select auth.uid());
  v_reg public.workshop_registrations;
begin
  select * into v_reg from public.workshop_registrations where id = p_registration_id for update;

  if v_reg.id is null or v_caller is null or not (
    private.is_admin()
    or v_reg.user_id = v_caller
    or (v_reg.student_id is not null and private.is_parent_of(v_reg.student_id))
  ) then
    raise exception 'Registration not found' using errcode = 'P0002';
  end if;

  update public.workshop_registrations set status = 'cancelled' where id = p_registration_id;
  return jsonb_build_object('id', p_registration_id, 'status', 'cancelled');
end;
$$;

grant execute on function public.cancel_workshop_registration(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- claim_guest_records: after logging in, attach registrations made as a guest
-- with the same email. Only for a confirmed email address, so nobody can claim
-- someone else's records by signing up with an address they do not own.
-- ---------------------------------------------------------------------------
create function public.claim_guest_records()
returns int
language plpgsql security definer set search_path = ''
as $$
declare
  v_caller uuid := (select auth.uid());
  v_email text;
  v_claimed int;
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
  get diagnostics v_claimed = row_count;

  return v_claimed;
end;
$$;

grant execute on function public.claim_guest_records() to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.workshops enable row level security;
alter table public.workshops force row level security;
alter table public.workshop_registrations enable row level security;
alter table public.workshop_registrations force row level security;

-- workshops: published workshops are public.
grant select on public.workshops to anon, authenticated;
grant insert, update, delete on public.workshops to authenticated;

create policy workshops_select on public.workshops
  for select to anon, authenticated
  using (status = 'published' or (select private.is_admin()));

create policy workshops_insert on public.workshops
  for insert to authenticated with check ((select private.is_admin()));
create policy workshops_update on public.workshops
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy workshops_delete on public.workshops
  for delete to authenticated using ((select private.is_admin()));

-- workshop_registrations: no INSERT privilege for anyone, so the table can only
-- be written through register_for_workshop. Reads are limited to your own.
grant select, update, delete on public.workshop_registrations to authenticated;

create policy workshop_registrations_select on public.workshop_registrations
  for select to authenticated
  using (
    (select private.is_admin())
    or user_id = (select auth.uid())
    or (student_id is not null and private.is_parent_of(student_id))
    or (student_id is not null and private.is_student_self(student_id))
  );

create policy workshop_registrations_update on public.workshop_registrations
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy workshop_registrations_delete on public.workshop_registrations
  for delete to authenticated using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Seed the workshop that is on the live site today.
-- ---------------------------------------------------------------------------
insert into public.workshops
  (slug, title, description, starts_at, duration_minutes, age_min, age_max, format, is_free, seat_limit, status)
values (
  'ai-ml-workshop-for-kids',
  'AI & Machine Learning for Kids',
  'A free, beginner-friendly online introduction to artificial intelligence and machine learning for young learners.',
  '2026-10-24T14:00:00+05:00',
  60, 8, 14, 'Online', true, 5, 'published'
);
