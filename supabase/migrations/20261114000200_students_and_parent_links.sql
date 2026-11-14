-- Phase 3: students and the parent-child link.
-- A child is a `students` row and does not need a login. A student who does
-- log in has `students.user_id` set by an admin.

create table public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) > 0),
  date_of_birth date,
  grade text,
  school text,
  city text,
  country text,
  user_id uuid unique references auth.users (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.parent_students (
  parent_id uuid not null references public.profiles (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  relationship text,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  primary key (parent_id, student_id)
);

create index parent_students_student_id_idx on public.parent_students (student_id);

-- ---------------------------------------------------------------------------
-- Helper functions
-- ---------------------------------------------------------------------------
create function private.is_parent_of(sid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.parent_students
    where parent_id = (select auth.uid()) and student_id = sid
  );
$$;

create function private.is_student_self(sid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.students
    where id = sid and user_id = (select auth.uid())
  );
$$;

grant execute on function private.is_parent_of(uuid) to anon, authenticated, service_role;
grant execute on function private.is_student_self(uuid) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------
create trigger students_set_updated_at
  before update on public.students
  for each row execute function private.set_updated_at();

-- Only an admin may attach a login to a student or rewrite who created it.
-- (auth.uid() is null for the service role and for migrations.)
create function private.protect_student_columns()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (new.user_id is distinct from old.user_id or new.created_by is distinct from old.created_by)
     and (select auth.uid()) is not null
     and not private.is_admin()
  then
    raise exception 'Only an admin can change a student''s login or creator'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger students_protect_columns
  before update on public.students
  for each row execute function private.protect_student_columns();

-- ---------------------------------------------------------------------------
-- add_child: a parent creates a NEW student linked to themselves.
-- It can never attach the caller to an existing student, so linking a parent
-- to an existing record stays admin-only.
-- ---------------------------------------------------------------------------
create function public.add_child(
  p_full_name text,
  p_date_of_birth date default null,
  p_grade text default null,
  p_school text default null,
  p_relationship text default null
)
returns public.students
language plpgsql security definer set search_path = ''
as $$
declare
  v_parent uuid := (select auth.uid());
  v_student public.students;
begin
  if v_parent is null or not private.has_role('parent') then
    raise exception 'Only a parent account can add a child'
      using errcode = '42501';
  end if;

  if (select count(*) from public.parent_students where parent_id = v_parent) >= 10 then
    raise exception 'You have reached the limit of 10 children. Please contact us.'
      using errcode = 'P0001';
  end if;

  insert into public.students (full_name, date_of_birth, grade, school, created_by)
  values (
    trim(p_full_name),
    p_date_of_birth,
    nullif(trim(p_grade), ''),
    nullif(trim(p_school), ''),
    v_parent
  )
  returning * into v_student;

  insert into public.parent_students (parent_id, student_id, relationship, created_by)
  values (v_parent, v_student.id, nullif(trim(p_relationship), ''), v_parent);

  return v_student;
end;
$$;

grant execute on function public.add_child(text, date, text, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.students enable row level security;
alter table public.students force row level security;
alter table public.parent_students enable row level security;
alter table public.parent_students force row level security;

-- students
grant select, insert, delete on public.students to authenticated;
grant update (full_name, date_of_birth, grade, school, city, country, user_id) on public.students to authenticated;

create policy students_select on public.students
  for select to authenticated
  using (
    (select private.is_admin())
    or private.is_parent_of(id)
    or user_id = (select auth.uid())
  );

create policy students_insert on public.students
  for insert to authenticated
  with check ((select private.is_admin()));

create policy students_update on public.students
  for update to authenticated
  using ((select private.is_admin()) or private.is_parent_of(id))
  with check ((select private.is_admin()) or private.is_parent_of(id));

create policy students_delete on public.students
  for delete to authenticated
  using ((select private.is_admin()));

-- parent_students: a parent reads their own links; only an admin creates or removes one.
grant select, insert, delete on public.parent_students to authenticated;

create policy parent_students_select on public.parent_students
  for select to authenticated
  using (parent_id = (select auth.uid()) or (select private.is_admin()));

create policy parent_students_insert on public.parent_students
  for insert to authenticated
  with check ((select private.is_admin()));

create policy parent_students_delete on public.parent_students
  for delete to authenticated
  using ((select private.is_admin()));
