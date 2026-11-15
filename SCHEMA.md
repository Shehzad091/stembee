# Proposed Database Schema

Status: **built and tested locally; not yet applied to the live project.** The migrations in `supabase/migrations/` are the source of truth. Target is the Supabase project that `AuthContext` uses (`src/integrations/supabase/client.ts`). Differences from the original proposal are listed under "As built" at the end.

## Design rules

1. Every table has RLS enabled and forced. With no policy, a table returns nothing: default deny.
2. `anon` (not logged in) gets table privileges only on the public catalogue (`courses`, `batches`, `workshops`). All other tables have privileges revoked from `anon` as well as having no policy.
3. Roles live in their own table that users cannot write to. Nothing trusts a role sent by the browser.
4. Policies call small helper functions kept in a `private` schema that the API does not expose. They are `SECURITY DEFINER`, `STABLE`, with `search_path = ''`, so policies can look up roles and links without recursive RLS.
5. Writes that need a rule RLS cannot express (seat limits, "create a child and link it to me") go through `SECURITY DEFINER` functions (RPCs) with the checks inside, backed by triggers so the rule holds on every write path.
6. The browser uses only the publishable key. The service-role key exists only in Supabase edge-function secrets and in local test setup; it is never in `src/`, never in a `VITE_` variable, never committed.
7. A child is a `students` row and does not need a login. A student who does log in gets `students.user_id` set by an admin.

## Enums

| Enum | Values |
| --- | --- |
| `app_role` | `parent`, `student`, `instructor`, `admin` |
| `enrollment_status` | `pending`, `active`, `completed`, `cancelled` |
| `attendance_status` | `present`, `absent`, `late` |
| `session_status` | `scheduled`, `held`, `cancelled` |
| `batch_status` | `draft`, `open`, `running`, `completed`, `cancelled` |
| `workshop_status` | `draft`, `published`, `cancelled` |
| `registration_status` | `confirmed`, `waitlisted`, `cancelled` |
| `trial_status` | `booked`, `attended`, `no_show`, `cancelled` |

## Helper functions (schema `private`)

| Function | Returns true when |
| --- | --- |
| `has_role(r app_role)` | `user_roles` has (`auth.uid()`, `r`) |
| `is_admin()` | `has_role('admin')` |
| `is_parent_of(sid uuid)` | `parent_students` has (`auth.uid()`, `sid`) |
| `is_student_self(sid uuid)` | `students.user_id = auth.uid()` for `sid` |
| `teaches_batch(bid uuid)` | `batches.instructor_id = auth.uid()` for `bid` |
| `teaches_student(sid uuid)` | the student has an `active` or `completed` enrollment in a batch the caller teaches |
| `in_batch(bid uuid)` | the caller is the student, or a parent of a student, with an `active` or `completed` enrollment in `bid` |

## Relations

```
auth.users 1─1 profiles
auth.users 1─n user_roles
profiles(parent) n─m students          via parent_students
students 0..1─1 auth.users             (students.user_id, optional login)
courses 1─n batches n─1 profiles(instructor)
students n─m batches                   via enrollments
batches 1─n class_sessions
class_sessions n─m students            via attendance
workshops 1─n workshop_registrations n─0..1 students
```

## Tables and policies

In the policy tables, "—" means no policy exists, so the action is denied.

### `profiles`

One row per account, created by a trigger on `auth.users` insert (covers email and Google sign-up).

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | FK → `auth.users(id)` on delete cascade |
| `full_name` | text not null | |
| `email` | text not null | copied from auth; kept in sync by trigger |
| `phone` | text | |
| `avatar_url` | text | |
| `profile_completed_at` | timestamptz | null until the user completes their profile |
| `created_at`, `updated_at` | timestamptz | |

| Action | Policy |
| --- | --- |
| SELECT | `id = auth.uid() OR private.is_admin()` |
| INSERT | — (trigger only) |
| UPDATE | `id = auth.uid() OR private.is_admin()`; a trigger blocks changes to `id` and `email` |
| DELETE | — (cascade from `auth.users`) |

### `user_roles`

| Column | Type | Notes |
| --- | --- | --- |
| `user_id` | uuid | FK → `auth.users(id)` on delete cascade |
| `role` | `app_role` | |
| `granted_by` | uuid | FK → `auth.users(id)` |
| `granted_at` | timestamptz | |
| | | PK (`user_id`, `role`) |

A user may hold more than one role (for example an instructor who is also a parent). The sign-up trigger grants the default role. A trigger refuses to delete the last remaining `admin`.

| Action | Policy |
| --- | --- |
| SELECT | `user_id = auth.uid() OR private.is_admin()` |
| INSERT | `private.is_admin()` |
| UPDATE | — |
| DELETE | `private.is_admin()` |

### `students`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `full_name` | text not null | |
| `date_of_birth` | date | |
| `grade` | text | |
| `school` | text | |
| `city`, `country` | text | |
| `user_id` | uuid unique, nullable | FK → `auth.users(id)` on delete set null; the student's own login, if any |
| `created_by` | uuid | FK → `auth.users(id)` |
| `created_at`, `updated_at` | timestamptz | |

| Action | Policy |
| --- | --- |
| SELECT | `private.is_admin() OR private.is_parent_of(id) OR user_id = auth.uid() OR private.teaches_student(id)` |
| INSERT | `private.is_admin()`. Parents use the `add_child()` RPC. |
| UPDATE | `private.is_admin() OR private.is_parent_of(id)`; a trigger lets only an admin change `user_id` and `created_by` |
| DELETE | `private.is_admin()` |

### `parent_students`

| Column | Type | Notes |
| --- | --- | --- |
| `parent_id` | uuid | FK → `profiles(id)` on delete cascade |
| `student_id` | uuid | FK → `students(id)` on delete cascade |
| `relationship` | text | mother, father, guardian |
| `created_by` | uuid | |
| `created_at` | timestamptz | |
| | | PK (`parent_id`, `student_id`) |

| Action | Policy |
| --- | --- |
| SELECT | `parent_id = auth.uid() OR private.is_admin()` |
| INSERT | `private.is_admin()` |
| UPDATE | — |
| DELETE | `private.is_admin()` |

`add_child(full_name, date_of_birth, grade, school, relationship)` RPC: requires the `parent` role; creates a **new** `students` row and links it to the caller in one transaction. It can never attach the caller to an existing student, so linking to an existing record stays admin-only.

### `courses`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `slug` | text unique not null | matches the existing page URLs, e.g. `beginner-bee` |
| `title`, `description` | text | |
| `age_group`, `level` | text | |
| `default_total_classes` | int | copied to a new batch |
| `is_published` | boolean default false | |
| `created_at`, `updated_at` | timestamptz | |

| Action | Policy |
| --- | --- |
| SELECT | `is_published OR private.is_admin()` (granted to `anon` and `authenticated`) |
| INSERT / UPDATE / DELETE | `private.is_admin()` |

### `batches`

A scheduled run of a course. Holds nothing secret; meeting links live on `class_sessions`.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `course_id` | uuid not null | FK → `courses(id)` |
| `name` | text not null | e.g. "Sat/Sun 4 PM" |
| `instructor_id` | uuid | FK → `profiles(id)`; a trigger requires that user to hold the `instructor` role |
| `start_date`, `end_date` | date | |
| `days_of_week` | smallint[] | 0–6 |
| `start_time` | time | |
| `duration_minutes` | int | |
| `time_zone` | text default `'Asia/Karachi'` | |
| `total_classes` | int not null check > 0 | |
| `capacity` | int check > 0 | |
| `status` | `batch_status` default `'draft'` | |
| `created_at`, `updated_at` | timestamptz | |

| Action | Policy |
| --- | --- |
| SELECT | `status IN ('open','running') OR private.is_admin() OR instructor_id = auth.uid() OR private.in_batch(id)` (granted to `anon` and `authenticated`) |
| INSERT / UPDATE / DELETE | `private.is_admin()` |

View `batch_catalog` exposes open batches with the instructor's display name and `seats_left`, so the public pages never read `profiles`.

### `enrollments`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `student_id` | uuid not null | FK → `students(id)` |
| `batch_id` | uuid not null | FK → `batches(id)` |
| `status` | `enrollment_status` default `'pending'` | |
| `requested_by` | uuid | FK → `auth.users(id)` |
| `requested_at` | timestamptz default now() | when they enrolled |
| `activated_at`, `completed_at`, `cancelled_at` | timestamptz | set by trigger on status change |
| `note` | text | |
| | | unique (`student_id`, `batch_id`) |

A trigger refuses to move an enrollment to `active` when the batch already has `capacity` active enrollments (it locks the batch row first).

| Action | Policy |
| --- | --- |
| SELECT | `private.is_admin() OR private.is_parent_of(student_id) OR private.is_student_self(student_id) OR private.teaches_batch(batch_id)` |
| INSERT | `private.is_admin() OR (private.is_parent_of(student_id) AND status = 'pending' AND requested_by = auth.uid())` |
| UPDATE | `private.is_admin()`. A parent cancels a still-pending request through the `cancel_enrollment()` RPC. |
| DELETE | `private.is_admin()` |

### `class_sessions`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `batch_id` | uuid not null | FK → `batches(id)` on delete cascade |
| `session_number` | int not null | |
| `starts_at` | timestamptz not null | |
| `duration_minutes` | int | |
| `status` | `session_status` default `'scheduled'` | |
| `topic` | text | |
| `meeting_url` | text | |
| | | unique (`batch_id`, `session_number`); `session_number <= batches.total_classes` by trigger |

Admin RPC `generate_sessions(batch_id)` creates the rows from the batch schedule.

| Action | Policy |
| --- | --- |
| SELECT | `private.is_admin() OR private.teaches_batch(batch_id) OR private.in_batch(batch_id)` |
| INSERT | `private.is_admin()` |
| UPDATE | `private.is_admin() OR private.teaches_batch(batch_id)`; a trigger lets only an admin change `batch_id` and `session_number` |
| DELETE | `private.is_admin()` |

### `attendance`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `session_id` | uuid not null | FK → `class_sessions(id)` on delete cascade |
| `student_id` | uuid not null | FK → `students(id)` |
| `status` | `attendance_status` not null | |
| `note` | text | |
| `marked_by` | uuid not null | set to `auth.uid()` by trigger |
| `marked_at` | timestamptz | |
| | | unique (`session_id`, `student_id`): one record per student per class |

A trigger rejects a row unless the student has an `active` or `completed` enrollment in the session's batch. Marking attendance also sets the session to `held`.

In the policies, `sb(session_id)` stands for the session's `batch_id`.

| Action | Policy |
| --- | --- |
| SELECT | `private.is_admin() OR private.teaches_batch(sb(session_id)) OR private.is_parent_of(student_id) OR private.is_student_self(student_id)` |
| INSERT | `private.is_admin() OR private.teaches_batch(sb(session_id))` |
| UPDATE | same as INSERT, in both `USING` and `WITH CHECK` |
| DELETE | `private.is_admin()` |

### `student_course_progress` (view)

Class counts per student per course. Defined with `security_invoker = true`, so it returns only rows the caller could already read from `enrollments`.

| Column | Definition |
| --- | --- |
| `enrollment_id`, `student_id`, `batch_id`, `course_id`, `status` | from `enrollments` / `batches` |
| `total_classes` | `batches.total_classes` |
| `classes_held` | sessions in the batch with status `held` |
| `classes_attended` | attendance rows for the student with status `present` or `late` |
| `classes_absent` | attendance rows with status `absent` |
| `classes_remaining` | `total_classes - classes_held` |

### `workshops`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `slug` | text unique not null | |
| `title`, `description` | text | |
| `starts_at` | timestamptz not null | |
| `duration_minutes` | int | |
| `age_min`, `age_max` | int | |
| `format` | text | online / in person |
| `is_free` | boolean default true | |
| `price` | numeric | null when free |
| `seat_limit` | int not null check > 0 | |
| `registration_closes_at` | timestamptz | |
| `instructor_id` | uuid | FK → `profiles(id)` |
| `status` | `workshop_status` default `'draft'` | |
| `created_at`, `updated_at` | timestamptz | |

| Action | Policy |
| --- | --- |
| SELECT | `status = 'published' OR private.is_admin()` (granted to `anon` and `authenticated`) |
| INSERT / UPDATE / DELETE | `private.is_admin()` |

Function `workshop_seats_left(workshop_id)` returns a number only, for the public page.

### `workshop_registrations`

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `workshop_id` | uuid not null | FK → `workshops(id)` |
| `user_id` | uuid | the registering account; null for a guest |
| `student_id` | uuid | FK → `students(id)`; set when a parent registers a linked child |
| `student_name`, `student_age`, `student_grade` | text / int / text | |
| `guardian_name`, `guardian_email`, `guardian_phone` | text | |
| `city`, `country`, `coding_experience` | text | |
| `guardian_consent` | boolean not null check (true) | |
| `status` | `registration_status` default `'confirmed'` | |
| `created_at` | timestamptz | |
| | | unique (`workshop_id`, `student_id`); unique (`workshop_id`, lower(`guardian_email`), lower(`student_name`)) |

**Seat limit enforcement.** A `BEFORE INSERT OR UPDATE` trigger locks the workshop row (`SELECT … FOR UPDATE`), counts `confirmed` registrations, and raises an error if the new row would exceed `seat_limit`, if the workshop is not `published`, or if registration has closed. Because it is a trigger, it applies to every write path, including admins and the service role. Two simultaneous requests for the last seat are serialised by the row lock, so exactly one succeeds.

All registrations go through the `register_for_workshop(…)` RPC. There is no INSERT policy, so the table cannot be written directly from the browser.

| Action | Policy |
| --- | --- |
| SELECT | `private.is_admin() OR user_id = auth.uid() OR private.is_parent_of(student_id) OR private.is_student_self(student_id)` |
| INSERT | — (RPC only) |
| UPDATE | `private.is_admin()`. The owner cancels through `cancel_workshop_registration()`. |
| DELETE | `private.is_admin()` |

### `trial_bookings` (rebuilt)

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `user_id` | uuid | null for a guest |
| `parent_name`, `email`, `phone` | text | |
| `child_grade` | text | |
| `slot_start` | timestamptz not null | replaces the text `date` + `time_slot` |
| `time_zone` | text | |
| `status` | `trial_status` default `'booked'` | |
| `created_at` | timestamptz | |

A trigger enforces the per-slot capacity (currently 3) with an advisory lock on `slot_start`. Bookings go through the `book_trial(…)` RPC. `trial_slot_availability(day)` returns counts per slot and no personal data.

| Action | Policy |
| --- | --- |
| SELECT | `private.is_admin() OR user_id = auth.uid()` |
| INSERT | — (RPC only) |
| UPDATE / DELETE | `private.is_admin()` |

This removes the documented "anyone can view trial bookings" policy.

## What each role can do

| Table | Parent | Student | Instructor | Admin | Not logged in |
| --- | --- | --- | --- | --- | --- |
| `profiles` | own | own | own | all | none |
| `user_roles` | read own | read own | read own | all | none |
| `students` | own children: read, edit; add new | read self | read students in own batches | all | none |
| `parent_students` | read own links | none | none | all | none |
| `courses`, `batches` | read published | read published | read published + own | all | read published |
| `enrollments` | own children: read, request | read own | read own batches | all | none |
| `class_sessions` | children's batches: read | own batches: read | own batches: read, update | all | none |
| `attendance` | own children: read | read own | own batches: read, mark | all | none |
| `workshops` | read published | read published | read published | all | read published |
| `workshop_registrations` | own: read, register, cancel | read own | none | all | register only, if guests are allowed |
| `trial_bookings` | own: read, book | none | none | all | book only, if guests are allowed |

## Edge functions

These hold the only copies of secret keys, as Supabase function secrets.

| Function | Purpose | Caller check |
| --- | --- | --- |
| `notify` | Sends email through Resend when a registration, enrollment request or trial booking is created (invoked by database webhook) | webhook secret |
| `admin-invite-user` | Creates or invites an account (instructor, student login) with the service-role key | verifies the caller's JWT and `admin` role |
| `beebot-chat` | Existing chatbot, moved to this project | requires a logged-in user, or rate-limited |

## Migration of existing tables

| Existing | Action |
| --- | --- |
| `users` (documented, unused) | Not carried over. Replaced by `profiles` + `user_roles`. |
| `courses` (other project) | Recreated here with `slug`, `is_published`, `default_total_classes`. Seeded from the nine live course pages, not the old sample rows. `teacher_name` moves to `batches.instructor_id`. |
| `trial_requests` (other project, unused) | Dropped. Its purpose is covered by `trial_bookings` (trial class) and `enrollments` with status `pending` (course interest). Any real rows are exported for the admin first. |
| `trial_bookings` (this project) | Existing rows copied into the new shape (`date` + `time_slot` text parsed into `slot_start`), then the old table and its public-select policy are dropped. |

## As built

Differences between this document's original proposal and the migrations:

- **`trial_settings`** (new table, one row): slot times (UTC), capacity per slot, minimum notice hours and how many days ahead bookings open. Readable by everyone, editable by an admin. `book_trial()` validates against it.
- **`trial_bookings`**: the booking limit per email (two upcoming) is enforced in `book_trial()`. The old table is renamed `trial_bookings_legacy`, closed to the browser, and kept; readable rows are copied across by `private.import_legacy_trial_bookings()`.
- **Notification columns**: `trial_bookings.notified_at`, `workshop_registrations.notified_at`, `enrollments.request_notified_at` and `enrollments.approval_notified_at` record that an email was sent, so each goes out once.
- **`notify` is called by the browser**, not by a database webhook. It accepts only a record kind and id.
- **`claim_guest_records()`** attaches workshop registrations and trial bookings made as a guest to an account with the same confirmed email. The dashboard calls it on load.
- **`workshop_registrations`**: uniqueness applies to live registrations only (a cancelled one can be re-registered), and one guardian email is limited to five registrations per workshop. Instructors have no access to registrations.
- **`attendance`**: an instructor can mark from one hour before the class until 7 days after; outside that only an admin can. `marked_by` is set by the database.
- **`enrollments`**: a non-admin can request a place only in a batch whose status is `open`.
- **`student_course_progress`** also has `course_title`, `batch_name` and `classes_late`.
- **`profiles`** and **`students`**: editable columns are limited by column grants rather than triggers, except `students.user_id`, which a trigger reserves for admins.
- **`add_child()`** limits a parent to 10 children.
- **`beebot-chat`** was not moved; BeeBot still uses the older Supabase project.
