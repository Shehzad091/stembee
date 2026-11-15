-- Phase 5: class sessions, attendance, and class counts per student.

create type public.session_status as enum ('scheduled', 'held', 'cancelled');
create type public.attendance_status as enum ('present', 'absent', 'late');

create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches (id) on delete cascade,
  session_number int not null check (session_number > 0),
  starts_at timestamptz not null,
  duration_minutes int check (duration_minutes > 0),
  status public.session_status not null default 'scheduled',
  topic text,
  meeting_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (batch_id, session_number)
);

create index class_sessions_starts_at_idx on public.class_sessions (starts_at);

-- One record per student per class session.
create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.class_sessions (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  status public.attendance_status not null,
  note text,
  marked_by uuid references auth.users (id) on delete set null,
  marked_at timestamptz not null default now(),
  unique (session_id, student_id)
);

create index attendance_student_id_idx on public.attendance (student_id);

-- ---------------------------------------------------------------------------
-- Helper
-- ---------------------------------------------------------------------------
create function private.session_batch(sid uuid)
returns uuid
language sql stable security definer set search_path = ''
as $$
  select batch_id from public.class_sessions where id = sid;
$$;

grant execute on function private.session_batch(uuid) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Session triggers
-- ---------------------------------------------------------------------------
create trigger class_sessions_set_updated_at
  before update on public.class_sessions
  for each row execute function private.set_updated_at();

-- A batch cannot have more sessions than its total number of classes, and an
-- instructor cannot move a session to another batch or renumber it.
create function private.enforce_session_rules()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.session_number > (select total_classes from public.batches where id = new.batch_id) then
    raise exception 'Session number is higher than the batch''s total number of classes'
      using errcode = 'P0001';
  end if;

  if tg_op = 'UPDATE'
     and (new.batch_id <> old.batch_id or new.session_number <> old.session_number)
     and (select auth.uid()) is not null
     and not private.is_admin()
  then
    raise exception 'Only an admin can move or renumber a session'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

create trigger class_sessions_enforce_rules
  before insert or update on public.class_sessions
  for each row execute function private.enforce_session_rules();

-- ---------------------------------------------------------------------------
-- generate_sessions: an admin creates a batch's sessions from its schedule.
-- Adds only the sessions that are missing, so it is safe to run again.
-- ---------------------------------------------------------------------------
create function public.generate_sessions(p_batch_id uuid)
returns int
language plpgsql security definer set search_path = ''
as $$
declare
  v_batch public.batches;
  v_number int;
  v_day date;
  v_created int := 0;
  v_guard int := 0;
begin
  if (select auth.uid()) is not null and not private.is_admin() then
    raise exception 'Only an admin can generate sessions'
      using errcode = '42501';
  end if;

  select * into v_batch from public.batches where id = p_batch_id for update;
  if v_batch.id is null then
    raise exception 'Batch not found' using errcode = 'P0002';
  end if;
  if v_batch.start_date is null or v_batch.start_time is null
     or coalesce(cardinality(v_batch.days_of_week), 0) = 0
  then
    raise exception 'Set the batch''s start date, class days and start time first'
      using errcode = 'P0001';
  end if;

  select coalesce(max(session_number), 0),
         coalesce((max(starts_at) at time zone v_batch.time_zone)::date + 1, v_batch.start_date)
    into v_number, v_day
  from public.class_sessions
  where batch_id = p_batch_id;

  while v_number < v_batch.total_classes and v_guard < 3660 loop
    if extract(dow from v_day)::smallint = any (v_batch.days_of_week) then
      v_number := v_number + 1;
      insert into public.class_sessions (batch_id, session_number, starts_at, duration_minutes)
      values (
        p_batch_id,
        v_number,
        (v_day + v_batch.start_time) at time zone v_batch.time_zone,
        v_batch.duration_minutes
      );
      v_created := v_created + 1;
    end if;
    v_day := v_day + 1;
    v_guard := v_guard + 1;
  end loop;

  return v_created;
end;
$$;

grant execute on function public.generate_sessions(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Attendance triggers
-- ---------------------------------------------------------------------------
-- Rules that hold on every write path:
--   * the student must be enrolled (active or completed) in the session's batch
--   * a cancelled session has no attendance
--   * who marked it and when are recorded here, never taken from the caller
--   * an instructor marks from one hour before the class until 7 days after;
--     outside that window only an admin can
create function private.enforce_attendance_rules()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_session public.class_sessions;
  v_caller uuid := (select auth.uid());
begin
  if tg_op = 'UPDATE' and (new.session_id <> old.session_id or new.student_id <> old.student_id) then
    raise exception 'An attendance record cannot be moved to another student or session'
      using errcode = 'P0001';
  end if;

  select * into v_session from public.class_sessions where id = new.session_id;

  if v_session.status = 'cancelled' then
    raise exception 'This class was cancelled' using errcode = 'P0001';
  end if;

  if not exists (
    select 1 from public.enrollments
    where student_id = new.student_id
      and batch_id = v_session.batch_id
      and status in ('active', 'completed')
  ) then
    raise exception 'This student is not enrolled in this class'
      using errcode = 'P0001';
  end if;

  if v_caller is not null and not private.is_admin() then
    if now() < v_session.starts_at - interval '1 hour' then
      raise exception 'Attendance cannot be marked before the class'
        using errcode = 'P0001';
    end if;
    if now() > v_session.starts_at + interval '7 days' then
      raise exception 'Attendance for this class is locked. Please ask an admin.'
        using errcode = 'P0001';
    end if;
  end if;

  new.marked_by := coalesce(v_caller, new.marked_by);
  new.marked_at := now();
  return new;
end;
$$;

create trigger attendance_enforce_rules
  before insert or update on public.attendance
  for each row execute function private.enforce_attendance_rules();

-- Marking attendance means the class took place.
create function private.mark_session_held()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  update public.class_sessions set status = 'held'
  where id = new.session_id and status = 'scheduled';
  return null;
end;
$$;

create trigger attendance_mark_session_held
  after insert on public.attendance
  for each row execute function private.mark_session_held();

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.class_sessions enable row level security;
alter table public.class_sessions force row level security;
alter table public.attendance enable row level security;
alter table public.attendance force row level security;

-- class_sessions: visible to the batch's instructor and to enrolled families.
grant select, insert, delete on public.class_sessions to authenticated;
grant update (batch_id, session_number, starts_at, duration_minutes, status, topic, meeting_url)
  on public.class_sessions to authenticated;

create policy class_sessions_select on public.class_sessions
  for select to authenticated
  using (
    (select private.is_admin())
    or private.teaches_batch(batch_id)
    or private.in_batch(batch_id)
  );

create policy class_sessions_insert on public.class_sessions
  for insert to authenticated with check ((select private.is_admin()));

create policy class_sessions_update on public.class_sessions
  for update to authenticated
  using ((select private.is_admin()) or private.teaches_batch(batch_id))
  with check ((select private.is_admin()) or private.teaches_batch(batch_id));

create policy class_sessions_delete on public.class_sessions
  for delete to authenticated using ((select private.is_admin()));

-- attendance: the instructor of the class marks it; families only read their own.
grant select, delete on public.attendance to authenticated;
grant insert (session_id, student_id, status, note) on public.attendance to authenticated;
grant update (status, note) on public.attendance to authenticated;

create policy attendance_select on public.attendance
  for select to authenticated
  using (
    (select private.is_admin())
    or private.teaches_batch(private.session_batch(session_id))
    or private.is_parent_of(student_id)
    or private.is_student_self(student_id)
  );

create policy attendance_insert on public.attendance
  for insert to authenticated
  with check (
    (select private.is_admin())
    or private.teaches_batch(private.session_batch(session_id))
  );

create policy attendance_update on public.attendance
  for update to authenticated
  using (
    (select private.is_admin())
    or private.teaches_batch(private.session_batch(session_id))
  )
  with check (
    (select private.is_admin())
    or private.teaches_batch(private.session_batch(session_id))
  );

create policy attendance_delete on public.attendance
  for delete to authenticated using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- student_course_progress: class counts per student per course.
-- security_invoker means it only ever returns rows the caller could already
-- read from enrollments, sessions and attendance.
-- ---------------------------------------------------------------------------
create view public.student_course_progress
with (security_invoker = true) as
select
  e.id as enrollment_id,
  e.student_id,
  e.batch_id,
  b.course_id,
  c.title as course_title,
  b.name as batch_name,
  e.status,
  b.total_classes,
  held.n as classes_held,
  coalesce(att.attended, 0) as classes_attended,
  coalesce(att.late, 0) as classes_late,
  coalesce(att.absent, 0) as classes_absent,
  greatest(b.total_classes - held.n, 0) as classes_remaining
from public.enrollments e
join public.batches b on b.id = e.batch_id
join public.courses c on c.id = b.course_id
cross join lateral (
  select count(*)::int as n
  from public.class_sessions s
  where s.batch_id = e.batch_id and s.status = 'held'
) held
left join lateral (
  select
    count(*) filter (where a.status in ('present', 'late'))::int as attended,
    count(*) filter (where a.status = 'late')::int as late,
    count(*) filter (where a.status = 'absent')::int as absent
  from public.attendance a
  join public.class_sessions s on s.id = a.session_id
  where a.student_id = e.student_id and s.batch_id = e.batch_id
) att on true;

grant select on public.student_course_progress to authenticated;
