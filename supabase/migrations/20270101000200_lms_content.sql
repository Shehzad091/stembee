-- LMS phases 2-6: worksheets, quizzes, projects, certificates and the
-- bookkeeping for access emails.

-- ---------------------------------------------------------------------------
-- Project instructions are lesson content, so they are protected like notes.
-- ---------------------------------------------------------------------------
alter table public.lesson_content add column project_instructions text;

-- Each access email is sent once.
alter table public.course_access
  add column request_notified_at timestamptz,
  add column approval_notified_at timestamptz;

-- ---------------------------------------------------------------------------
-- Worksheets and starter files: a private storage bucket. Files are stored at
-- "<lesson id>/<file name>", and only families who can open the lesson can
-- download them.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('lesson-materials', 'lesson-materials', false, 26214400) -- 25 MB per file
on conflict (id) do nothing;

create table public.lesson_materials (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  storage_path text not null unique,
  size_bytes bigint,
  created_at timestamptz not null default now()
);
create index lesson_materials_lesson_idx on public.lesson_materials (lesson_id);

create function private.material_lesson(object_name text)
returns uuid
language plpgsql immutable
as $$
begin
  return split_part(object_name, '/', 1)::uuid;
exception when others then
  return null;
end;
$$;
grant execute on function private.material_lesson(text) to authenticated, service_role;

create policy lesson_materials_read on storage.objects
  for select to authenticated
  using (bucket_id = 'lesson-materials' and private.can_view_lesson(private.material_lesson(name)));
create policy lesson_materials_admin_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'lesson-materials' and (select private.is_admin()));
create policy lesson_materials_admin_update on storage.objects
  for update to authenticated
  using (bucket_id = 'lesson-materials' and (select private.is_admin()));
create policy lesson_materials_admin_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'lesson-materials' and (select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Quizzes. The correct answers live in their own table that only admins can
-- read; families get their score back from submit_quiz.
-- ---------------------------------------------------------------------------
create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  position int not null default 0,
  question text not null check (length(trim(question)) > 0),
  options text[] not null check (cardinality(options) between 2 and 6),
  created_at timestamptz not null default now()
);
create index quiz_questions_lesson_idx on public.quiz_questions (lesson_id, position);

create table public.quiz_answers (
  question_id uuid primary key references public.quiz_questions (id) on delete cascade,
  answer_index int not null check (answer_index >= 0),
  explanation text
);

create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  answers int[] not null,
  score int not null,
  total int not null,
  created_at timestamptz not null default now()
);
create index quiz_attempts_student_idx on public.quiz_attempts (student_id, lesson_id);

-- ---------------------------------------------------------------------------
-- Projects: a child submits a link (for example a Scratch project) and a note;
-- a teacher or admin leaves feedback.
-- ---------------------------------------------------------------------------
create type public.submission_status as enum ('submitted', 'reviewed');

create table public.project_submissions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  link_url text check (link_url is null or link_url ~* '^https?://'),
  note text,
  status public.submission_status not null default 'submitted',
  feedback text,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now(),
  unique (student_id, lesson_id)
);

-- ---------------------------------------------------------------------------
-- Certificates: recorded automatically when a child completes every published
-- lesson of a course.
-- ---------------------------------------------------------------------------
create table public.course_completions (
  student_id uuid not null references public.students (id) on delete cascade,
  course_id uuid not null references public.courses (id) on delete cascade,
  completed_at timestamptz not null default now(),
  certificate_code text not null unique,
  primary key (student_id, course_id)
);

-- ---------------------------------------------------------------------------
-- Completing a lesson (used by quizzes and projects). Keeps the video position.
-- ---------------------------------------------------------------------------
create function private.complete_lesson(sid uuid, lid uuid)
returns void
language sql security definer set search_path = ''
as $$
  insert into public.lesson_progress (student_id, lesson_id, status, completed_at)
  values (sid, lid, 'completed', now())
  on conflict (student_id, lesson_id) do update
    set status = 'completed',
        completed_at = coalesce(public.lesson_progress.completed_at, now()),
        updated_at = now();
$$;

-- Shared checks for anything a family does inside a lesson.
create function private.assert_can_learn(sid uuid, lid uuid)
returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null or not private.controls_student(sid) then
    raise exception 'You can only do this for your own child' using errcode = '42501';
  end if;
  if not private.lesson_is_live(lid) then
    raise exception 'Lesson not found' using errcode = 'P0002';
  end if;
  if not (select is_preview from public.lessons where id = lid)
     and not private.student_has_course(sid, private.lesson_course(lid))
  then
    raise exception 'This course is locked for this child' using errcode = '42501';
  end if;
end;
$$;

-- Award the certificate when the last lesson is done.
create function private.award_certificate()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_course uuid;
  v_total int;
  v_done int;
begin
  if new.status <> 'completed' then
    return new;
  end if;
  v_course := private.lesson_course(new.lesson_id);

  select count(*) into v_total
  from public.lessons l join public.course_modules m on m.id = l.module_id
  where m.course_id = v_course and l.is_published and m.is_published;

  select count(*) into v_done
  from public.lesson_progress p
  join public.lessons l on l.id = p.lesson_id
  join public.course_modules m on m.id = l.module_id
  where p.student_id = new.student_id and p.status = 'completed'
    and m.course_id = v_course and l.is_published and m.is_published;

  if v_total > 0 and v_done >= v_total then
    insert into public.course_completions (student_id, course_id, certificate_code)
    values (new.student_id, v_course, upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)))
    on conflict (student_id, course_id) do nothing;
  end if;
  return new;
end;
$$;

create trigger lesson_progress_award_certificate
  after insert or update of status on public.lesson_progress
  for each row execute function private.award_certificate();

-- ---------------------------------------------------------------------------
-- submit_quiz: marks the answers, saves the attempt, and completes the lesson
-- at 60% or more. Returns the score and, for each question, whether it was
-- right, the right answer and the explanation.
-- ---------------------------------------------------------------------------
create function public.submit_quiz(p_student_id uuid, p_lesson_id uuid, p_answers int[])
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_total int := 0;
  v_score int := 0;
  v_results jsonb := '[]'::jsonb;
  v_row record;
  v_given int;
  v_passed boolean;
begin
  perform private.assert_can_learn(p_student_id, p_lesson_id);

  for v_row in
    select q.id, q.position, a.answer_index, a.explanation, row_number() over (order by q.position, q.id) as n
    from public.quiz_questions q
    left join public.quiz_answers a on a.question_id = q.id
    where q.lesson_id = p_lesson_id
    order by q.position, q.id
  loop
    v_total := v_total + 1;
    v_given := p_answers[v_row.n];
    if v_given is not null and v_given = v_row.answer_index then
      v_score := v_score + 1;
    end if;
    v_results := v_results || jsonb_build_object(
      'question_id', v_row.id,
      'correct', v_given is not null and v_given = v_row.answer_index,
      'correct_index', v_row.answer_index,
      'explanation', v_row.explanation
    );
  end loop;

  if v_total = 0 then
    raise exception 'This lesson has no quiz' using errcode = 'P0001';
  end if;

  insert into public.quiz_attempts (student_id, lesson_id, answers, score, total)
  values (p_student_id, p_lesson_id, coalesce(p_answers, '{}'), v_score, v_total);

  v_passed := v_score * 100 >= v_total * 60;
  if v_passed then
    perform private.complete_lesson(p_student_id, p_lesson_id);
  end if;

  return jsonb_build_object('score', v_score, 'total', v_total, 'passed', v_passed, 'results', v_results);
end;
$$;

-- ---------------------------------------------------------------------------
-- submit_project: one submission per child per lesson; resubmitting replaces
-- it and asks for a fresh review. Completes the lesson.
-- ---------------------------------------------------------------------------
create function public.submit_project(p_student_id uuid, p_lesson_id uuid, p_link_url text, p_note text default null)
returns public.project_submissions
language plpgsql security definer set search_path = ''
as $$
declare
  v_row public.project_submissions;
  v_link text := nullif(trim(coalesce(p_link_url, '')), '');
  v_note text := nullif(trim(coalesce(p_note, '')), '');
begin
  perform private.assert_can_learn(p_student_id, p_lesson_id);
  if v_link is null and v_note is null then
    raise exception 'Add a link to your project or a short note' using errcode = 'P0001';
  end if;
  if v_link is not null and v_link !~* '^https?://' then
    raise exception 'The project link must start with https://' using errcode = 'P0001';
  end if;

  insert into public.project_submissions (student_id, lesson_id, link_url, note)
  values (p_student_id, p_lesson_id, v_link, v_note)
  on conflict (student_id, lesson_id) do update
    set link_url = excluded.link_url, note = excluded.note, status = 'submitted',
        feedback = null, reviewed_by = null, reviewed_at = null, submitted_at = now()
  returning * into v_row;

  perform private.complete_lesson(p_student_id, p_lesson_id);
  return v_row;
end;
$$;

-- Reviewing records who reviewed and when.
create function private.record_review()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.feedback is distinct from old.feedback or new.status is distinct from old.status then
    new.reviewed_by := coalesce((select auth.uid()), new.reviewed_by);
    new.reviewed_at := now();
  end if;
  return new;
end;
$$;
create trigger project_submissions_record_review
  before update on public.project_submissions
  for each row execute function private.record_review();

-- ---------------------------------------------------------------------------
-- verify_certificate: anyone can check a certificate code. Returns only the
-- child's first name, the course and the date.
-- ---------------------------------------------------------------------------
create function public.verify_certificate(p_code text)
returns jsonb
language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'first_name', split_part(s.full_name, ' ', 1),
    'course_title', c.title,
    'completed_at', cc.completed_at
  )
  from public.course_completions cc
  join public.students s on s.id = cc.student_id
  join public.courses c on c.id = cc.course_id
  where cc.certificate_code = upper(trim(p_code));
$$;

grant execute on function public.submit_quiz(uuid, uuid, int[]) to authenticated;
grant execute on function public.submit_project(uuid, uuid, text, text) to authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.lesson_materials enable row level security;
alter table public.lesson_materials force row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_questions force row level security;
alter table public.quiz_answers enable row level security;
alter table public.quiz_answers force row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_attempts force row level security;
alter table public.project_submissions enable row level security;
alter table public.project_submissions force row level security;
alter table public.course_completions enable row level security;
alter table public.course_completions force row level security;

grant select, insert, update, delete on public.lesson_materials, public.quiz_questions, public.quiz_answers to authenticated;

create policy lesson_materials_select on public.lesson_materials
  for select to authenticated using (private.can_view_lesson(lesson_id));
create policy lesson_materials_write on public.lesson_materials
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy quiz_questions_select on public.quiz_questions
  for select to authenticated using (private.can_view_lesson(lesson_id));
create policy quiz_questions_write on public.quiz_questions
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

create policy quiz_answers_admin on public.quiz_answers
  for all to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

grant select on public.quiz_attempts to authenticated;
create policy quiz_attempts_select on public.quiz_attempts
  for select to authenticated using ((select private.is_admin()) or private.controls_student(student_id));

grant select, delete on public.project_submissions to authenticated;
grant update (status, feedback) on public.project_submissions to authenticated;
create policy project_submissions_select on public.project_submissions
  for select to authenticated using ((select private.is_admin()) or private.controls_student(student_id));
create policy project_submissions_review on public.project_submissions
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy project_submissions_delete on public.project_submissions
  for delete to authenticated using ((select private.is_admin()));

grant select on public.course_completions to authenticated;
create policy course_completions_select on public.course_completions
  for select to authenticated using ((select private.is_admin()) or private.controls_student(student_id));

grant select, insert, update, delete on public.lesson_materials, public.quiz_questions, public.quiz_answers,
  public.quiz_attempts, public.project_submissions, public.course_completions to service_role;
