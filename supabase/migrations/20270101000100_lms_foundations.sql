-- LMS phase 1: self-paced courses for learn.thestembee.com.
-- Course structure (modules, lessons) is public when published; lesson content
-- (the YouTube video id and notes) is only readable by families whose child has
-- been given access to the course, or for free preview lessons.

create type public.lesson_kind as enum ('video', 'reading', 'quiz', 'project');
create type public.access_status as enum ('pending', 'active', 'revoked');
create type public.progress_status as enum ('started', 'completed');

-- ---------------------------------------------------------------------------
-- Courses: mark which ones are self-paced, and add what the learn site shows.
-- ---------------------------------------------------------------------------
alter table public.courses
  add column is_self_paced boolean not null default false,
  add column summary text,
  add column thumbnail_url text,
  add column language_label text not null default 'Urdu + English',
  add column access_instructions text;

grant update (is_self_paced, summary, thumbnail_url, language_label, access_instructions) on public.courses to authenticated;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  position int not null default 0,
  title text not null check (length(trim(title)) > 0),
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index course_modules_course_idx on public.course_modules (course_id, position);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules (id) on delete cascade,
  position int not null default 0,
  title text not null check (length(trim(title)) > 0),
  kind public.lesson_kind not null default 'video',
  duration_minutes int check (duration_minutes > 0),
  is_preview boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lessons_module_idx on public.lessons (module_id, position);

-- The protected part of a lesson, kept separate so row-level security can hide it.
create table public.lesson_content (
  lesson_id uuid primary key references public.lessons (id) on delete cascade,
  youtube_video_id text check (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  notes text,
  updated_at timestamptz not null default now()
);

create table public.course_access (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  status public.access_status not null default 'pending',
  requested_by uuid references auth.users (id) on delete set null,
  requested_at timestamptz not null default now(),
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  note text,
  unique (student_id, course_id)
);
create index course_access_course_idx on public.course_access (course_id, status);

create table public.lesson_progress (
  student_id uuid not null references public.students (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  status public.progress_status not null default 'started',
  last_position_seconds int not null default 0 check (last_position_seconds >= 0),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

create trigger course_modules_set_updated_at before update on public.course_modules
  for each row execute function private.set_updated_at();
create trigger lessons_set_updated_at before update on public.lessons
  for each row execute function private.set_updated_at();
create trigger lesson_content_set_updated_at before update on public.lesson_content
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
-- The caller is a parent of the student, or is the student.
create function private.controls_student(sid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select private.is_parent_of(sid) or private.is_student_self(sid);
$$;

create function private.lesson_course(lid uuid)
returns uuid
language sql stable security definer set search_path = ''
as $$
  select m.course_id from public.lessons l join public.course_modules m on m.id = l.module_id where l.id = lid;
$$;

create function private.student_has_course(sid uuid, cid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.course_access
    where student_id = sid and course_id = cid and status = 'active'
  );
$$;

-- The lesson, its module and its course are all published.
create function private.lesson_is_live(lid uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.lessons l
    join public.course_modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    where l.id = lid and l.is_published and m.is_published and c.is_published and c.is_self_paced
  );
$$;

-- Whether the signed-in caller may open a lesson's content: an admin always; a
-- signed-in family for a free preview lesson; otherwise a family with at least
-- one child who has active access to the course.
create function private.can_view_lesson(lid uuid)
returns boolean
language plpgsql stable security definer set search_path = ''
as $$
begin
  if private.is_admin() then
    return true;
  end if;
  if (select auth.uid()) is null or not private.lesson_is_live(lid) then
    return false;
  end if;
  if (select is_preview from public.lessons where id = lid) then
    return true;
  end if;
  return exists (
    select 1
    from public.course_access a
    join public.students s on s.id = a.student_id
    where a.course_id = private.lesson_course(lid)
      and a.status = 'active'
      and (
        s.user_id = (select auth.uid())
        or exists (select 1 from public.parent_students ps where ps.student_id = s.id and ps.parent_id = (select auth.uid()))
      )
  );
end;
$$;

grant execute on function private.controls_student(uuid) to anon, authenticated, service_role;
grant execute on function private.lesson_course(uuid) to anon, authenticated, service_role;
grant execute on function private.student_has_course(uuid, uuid) to anon, authenticated, service_role;
grant execute on function private.lesson_is_live(uuid) to anon, authenticated, service_role;
grant execute on function private.can_view_lesson(uuid) to anon, authenticated, service_role;

-- Only an admin can change who has access, and the decision is recorded.
create function private.record_access_decision()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    new.decided_by := coalesce((select auth.uid()), new.decided_by);
    new.decided_at := now();
  end if;
  if tg_op = 'UPDATE' and (new.student_id <> old.student_id or new.course_id <> old.course_id) then
    raise exception 'Access cannot be moved to another student or course' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger course_access_record_decision
  before update on public.course_access
  for each row execute function private.record_access_decision();

-- ---------------------------------------------------------------------------
-- request_course_access: a parent (or a student with their own login) asks
-- for a self-paced course. Asking again after a rejection reopens the request.
-- ---------------------------------------------------------------------------
create function public.request_course_access(p_student_id uuid, p_course_id uuid)
returns public.course_access
language plpgsql security definer set search_path = ''
as $$
declare
  v_row public.course_access;
begin
  if (select auth.uid()) is null or not private.controls_student(p_student_id) then
    raise exception 'You can only request courses for your own child' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.courses where id = p_course_id and is_published and is_self_paced
  ) then
    raise exception 'Course not found' using errcode = 'P0002';
  end if;

  insert into public.course_access (student_id, course_id, status, requested_by)
  values (p_student_id, p_course_id, 'pending', (select auth.uid()))
  on conflict (student_id, course_id) do update
    set status = case when public.course_access.status = 'active' then 'active'::public.access_status else 'pending'::public.access_status end,
        requested_by = excluded.requested_by,
        requested_at = case when public.course_access.status = 'active' then public.course_access.requested_at else now() end
  returning * into v_row;

  return v_row;
end;
$$;

grant execute on function public.request_course_access(uuid, uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- record_lesson_progress: remembers where a child is in a lesson and whether
-- it is finished. A completed lesson stays completed.
-- ---------------------------------------------------------------------------
create function public.record_lesson_progress(
  p_student_id uuid,
  p_lesson_id uuid,
  p_position_seconds int default 0,
  p_completed boolean default false
)
returns public.lesson_progress
language plpgsql security definer set search_path = ''
as $$
declare
  v_row public.lesson_progress;
  v_is_preview boolean;
begin
  if (select auth.uid()) is null or not private.controls_student(p_student_id) then
    raise exception 'You can only record progress for your own child' using errcode = '42501';
  end if;
  if not private.lesson_is_live(p_lesson_id) then
    raise exception 'Lesson not found' using errcode = 'P0002';
  end if;
  select is_preview into v_is_preview from public.lessons where id = p_lesson_id;
  if not v_is_preview and not private.student_has_course(p_student_id, private.lesson_course(p_lesson_id)) then
    raise exception 'This course is locked for this child' using errcode = '42501';
  end if;

  insert into public.lesson_progress (student_id, lesson_id, status, last_position_seconds, completed_at)
  values (
    p_student_id, p_lesson_id,
    case when p_completed then 'completed'::public.progress_status else 'started'::public.progress_status end,
    greatest(coalesce(p_position_seconds, 0), 0),
    case when p_completed then now() end
  )
  on conflict (student_id, lesson_id) do update
    set last_position_seconds = greatest(coalesce(p_position_seconds, 0), 0),
        status = case when public.lesson_progress.status = 'completed' or p_completed then 'completed'::public.progress_status else 'started'::public.progress_status end,
        completed_at = coalesce(public.lesson_progress.completed_at, case when p_completed then now() end),
        updated_at = now()
  returning * into v_row;

  return v_row;
end;
$$;

grant execute on function public.record_lesson_progress(uuid, uuid, int, boolean) to authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.course_modules enable row level security;
alter table public.course_modules force row level security;
alter table public.lessons enable row level security;
alter table public.lessons force row level security;
alter table public.lesson_content enable row level security;
alter table public.lesson_content force row level security;
alter table public.course_access enable row level security;
alter table public.course_access force row level security;
alter table public.lesson_progress enable row level security;
alter table public.lesson_progress force row level security;

-- Modules and lessons: the outline of a published course is public.
grant select on public.course_modules, public.lessons to anon, authenticated;
grant insert, update, delete on public.course_modules, public.lessons to authenticated;

create policy course_modules_select on public.course_modules
  for select to anon, authenticated
  using (
    (select private.is_admin())
    or (is_published and exists (select 1 from public.courses c where c.id = course_id and c.is_published and c.is_self_paced))
  );
create policy course_modules_write on public.course_modules
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy lessons_select on public.lessons
  for select to anon, authenticated
  using ((select private.is_admin()) or private.lesson_is_live(id));
create policy lessons_write on public.lessons
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Lesson content: only families with access (or a free preview), and admins.
grant select, insert, update, delete on public.lesson_content to authenticated;

create policy lesson_content_select on public.lesson_content
  for select to authenticated
  using (private.can_view_lesson(lesson_id));
create policy lesson_content_write on public.lesson_content
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Course access: families read their own; requests go through the function;
-- only an admin approves, revokes or removes.
grant select, delete on public.course_access to authenticated;
grant update (status, note) on public.course_access to authenticated;

create policy course_access_select on public.course_access
  for select to authenticated
  using ((select private.is_admin()) or private.controls_student(student_id));
create policy course_access_update on public.course_access
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy course_access_delete on public.course_access
  for delete to authenticated
  using ((select private.is_admin()));

-- Progress: families read their own; writes go through the function.
grant select on public.lesson_progress to authenticated;

create policy lesson_progress_select on public.lesson_progress
  for select to authenticated
  using ((select private.is_admin()) or private.controls_student(student_id));

-- The edge functions act as service_role.
grant select, insert, update, delete on public.course_modules, public.lessons, public.lesson_content,
  public.course_access, public.lesson_progress to service_role;
