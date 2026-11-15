-- Phase 4: courses, batches (a scheduled run of a course) and enrollments.

create type public.batch_status as enum ('draft', 'open', 'running', 'completed', 'cancelled');
create type public.enrollment_status as enum ('pending', 'active', 'completed', 'cancelled');

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  description text,
  age_group text,
  level text,
  default_total_classes int check (default_total_classes > 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.batches (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete restrict,
  name text not null,
  instructor_id uuid references public.profiles (id) on delete set null,
  start_date date,
  end_date date,
  days_of_week smallint[] check (days_of_week <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]),
  start_time time,
  duration_minutes int check (duration_minutes > 0),
  time_zone text not null default 'Asia/Karachi',
  total_classes int not null check (total_classes > 0),
  capacity int check (capacity > 0),
  status public.batch_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create index batches_course_id_idx on public.batches (course_id);
create index batches_instructor_id_idx on public.batches (instructor_id);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  batch_id uuid not null references public.batches (id) on delete restrict,
  status public.enrollment_status not null default 'pending',
  requested_by uuid references auth.users (id) on delete set null default auth.uid(),
  requested_at timestamptz not null default now(),
  activated_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  note text,
  unique (student_id, batch_id)
);

create index enrollments_batch_id_idx on public.enrollments (batch_id);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create function private.teaches_batch(bid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.batches
    where id = bid and instructor_id = (select auth.uid())
  );
$$;

-- The caller teaches a batch this student is (or was) actively enrolled in.
create function private.teaches_student(sid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.batches b on b.id = e.batch_id
    where e.student_id = sid
      and e.status in ('active', 'completed')
      and b.instructor_id = (select auth.uid())
  );
$$;

-- The caller is a student, or a parent of a student, actively enrolled in the batch.
create function private.in_batch(bid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.students s on s.id = e.student_id
    where e.batch_id = bid
      and e.status in ('active', 'completed')
      and (
        s.user_id = (select auth.uid())
        or exists (
          select 1 from public.parent_students ps
          where ps.student_id = s.id and ps.parent_id = (select auth.uid())
        )
      )
  );
$$;

grant execute on function private.teaches_batch(uuid) to anon, authenticated, service_role;
grant execute on function private.teaches_student(uuid) to anon, authenticated, service_role;
grant execute on function private.in_batch(uuid) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
create trigger courses_set_updated_at
  before update on public.courses
  for each row execute function private.set_updated_at();

create trigger batches_set_updated_at
  before update on public.batches
  for each row execute function private.set_updated_at();

-- A batch's instructor must hold the instructor role.
create function private.check_batch_instructor()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.instructor_id is not null and not exists (
    select 1 from public.user_roles
    where user_id = new.instructor_id and role = 'instructor'
  ) then
    raise exception 'The chosen instructor does not have the instructor role'
      using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger batches_check_instructor
  before insert or update of instructor_id on public.batches
  for each row execute function private.check_batch_instructor();

-- Enrollment rules that hold on every write path:
--   * status timestamps are set here, never by the caller
--   * a non-admin can only request a place in a batch that is open
--   * a batch never has more active enrollments than its capacity
create function private.enforce_enrollment_rules()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_batch public.batches;
  v_caller uuid := (select auth.uid());
begin
  -- Lock the batch so two simultaneous activations cannot both take the last place.
  select * into v_batch from public.batches where id = new.batch_id for update;

  if tg_op = 'INSERT' then
    new.requested_at := now();
    new.activated_at := null;
    new.completed_at := null;
    new.cancelled_at := null;

    if v_caller is not null and not private.is_admin() and v_batch.status <> 'open' then
      raise exception 'This batch is not open for enrollment'
        using errcode = 'P0001';
    end if;
  else
    new.requested_at := old.requested_at;
    new.activated_at := old.activated_at;
    new.completed_at := old.completed_at;
    new.cancelled_at := old.cancelled_at;
  end if;

  if tg_op = 'INSERT' or new.status is distinct from old.status then
    if new.status = 'active' then
      if v_batch.capacity is not null and (
        select count(*) from public.enrollments
        where batch_id = new.batch_id and status = 'active' and id <> new.id
      ) >= v_batch.capacity then
        raise exception 'This batch is full'
          using errcode = 'P0001';
      end if;
      new.activated_at := coalesce(new.activated_at, now());
    elsif new.status = 'completed' then
      new.completed_at := now();
    elsif new.status = 'cancelled' then
      new.cancelled_at := now();
    end if;
  end if;

  return new;
end;
$$;

create trigger enrollments_enforce_rules
  before insert or update on public.enrollments
  for each row execute function private.enforce_enrollment_rules();

-- ---------------------------------------------------------------------------
-- cancel_enrollment: a parent withdraws a request that is still pending.
-- ---------------------------------------------------------------------------
create function public.cancel_enrollment(p_enrollment_id uuid)
returns public.enrollments
language plpgsql security definer set search_path = ''
as $$
declare
  v_enrollment public.enrollments;
begin
  select * into v_enrollment from public.enrollments where id = p_enrollment_id for update;

  if v_enrollment.id is null
     or not (private.is_admin() or private.is_parent_of(v_enrollment.student_id))
  then
    raise exception 'Enrollment not found'
      using errcode = 'P0002';
  end if;

  if v_enrollment.status <> 'pending' and not private.is_admin() then
    raise exception 'Only a pending request can be cancelled. Please contact us.'
      using errcode = 'P0001';
  end if;

  update public.enrollments set status = 'cancelled'
  where id = p_enrollment_id
  returning * into v_enrollment;

  return v_enrollment;
end;
$$;

grant execute on function public.cancel_enrollment(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.courses enable row level security;
alter table public.courses force row level security;
alter table public.batches enable row level security;
alter table public.batches force row level security;
alter table public.enrollments enable row level security;
alter table public.enrollments force row level security;

-- courses: the published catalogue is public.
grant select on public.courses to anon, authenticated;
grant insert, update, delete on public.courses to authenticated;

create policy courses_select on public.courses
  for select to anon, authenticated
  using (is_published or (select private.is_admin()));

create policy courses_insert on public.courses
  for insert to authenticated with check ((select private.is_admin()));
create policy courses_update on public.courses
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy courses_delete on public.courses
  for delete to authenticated using ((select private.is_admin()));

-- batches: open and running batches are public; the rest only to those involved.
grant select on public.batches to anon, authenticated;
grant insert, update, delete on public.batches to authenticated;

create policy batches_select on public.batches
  for select to anon, authenticated
  using (
    status in ('open', 'running')
    or (select private.is_admin())
    or instructor_id = (select auth.uid())
    or private.in_batch(id)
  );

create policy batches_insert on public.batches
  for insert to authenticated with check ((select private.is_admin()));
create policy batches_update on public.batches
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy batches_delete on public.batches
  for delete to authenticated using ((select private.is_admin()));

-- enrollments
grant select, insert, update, delete on public.enrollments to authenticated;

create policy enrollments_select on public.enrollments
  for select to authenticated
  using (
    (select private.is_admin())
    or private.is_parent_of(student_id)
    or private.is_student_self(student_id)
    or private.teaches_batch(batch_id)
  );

-- A parent may only ask: status must be pending, for their own child, in their own name.
create policy enrollments_insert on public.enrollments
  for insert to authenticated
  with check (
    (select private.is_admin())
    or (
      private.is_parent_of(student_id)
      and status = 'pending'
      and requested_by = (select auth.uid())
    )
  );

create policy enrollments_update on public.enrollments
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy enrollments_delete on public.enrollments
  for delete to authenticated using ((select private.is_admin()));

-- Instructors can now read the students in their own batches.
drop policy students_select on public.students;
create policy students_select on public.students
  for select to authenticated
  using (
    (select private.is_admin())
    or private.is_parent_of(id)
    or user_id = (select auth.uid())
    or private.teaches_student(id)
  );

-- ---------------------------------------------------------------------------
-- batch_catalog: what the public course pages show. Runs with the owner's
-- rights on purpose, and exposes only safe columns, so the pages can show an
-- instructor's name and seats left without reading profiles or enrollments.
-- ---------------------------------------------------------------------------
create view public.batch_catalog as
select
  b.id,
  b.course_id,
  c.slug as course_slug,
  c.title as course_title,
  b.name,
  b.start_date,
  b.end_date,
  b.days_of_week,
  b.start_time,
  b.duration_minutes,
  b.time_zone,
  b.total_classes,
  b.capacity,
  p.full_name as instructor_name,
  case
    when b.capacity is null then null
    else greatest(
      b.capacity - (
        select count(*) from public.enrollments e
        where e.batch_id = b.id and e.status = 'active'
      ),
      0
    )::int
  end as seats_left
from public.batches b
join public.courses c on c.id = b.course_id
left join public.profiles p on p.id = b.instructor_id
where b.status = 'open' and c.is_published;

grant select on public.batch_catalog to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Seed the course catalogue from the live course pages. The six courses in
-- the site navigation are published; the three pages that are not linked from
-- the navigation are added unpublished.
-- ---------------------------------------------------------------------------
insert into public.courses (slug, title, description, level, is_published) values
  ('beginner-bee', 'Scratch Basics', 'Learn programming fundamentals through visual coding with Scratch', 'Beginner', true),
  ('junior-coder', 'Advanced Scratch + AI/ML', 'Advanced Scratch programming concepts with introduction to AI and Machine Learning', 'Intermediate', true),
  ('pro-coder', 'Python with Edublock', 'Learn Python programming using the visual Edublock environment', 'Intermediate', true),
  ('master-builder', 'Text-based Python', 'Master Python programming with text-based coding and real projects', 'Advanced', true),
  ('explorer-dev', 'Web Development - HTML/CSS', 'Build modern websites using HTML and CSS fundamentals', 'Beginner', true),
  ('ai-assisted-web-dev', 'AI-Assisted Web Development', null, null, true),
  ('web-development', 'Web Development', null, null, false),
  ('game-development', 'Game Development', null, null, false),
  ('ai-machine-learning', 'AI & Machine Learning', null, null, false);
