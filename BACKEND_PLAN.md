# Backend Rebuild Plan

Status: **built.** All phases (0 to 11) are complete on the `parent-portal` branch and nothing has been deployed. `GO_LIVE.md` lists what remains to go live. Schema detail is in `SCHEMA.md`; the earlier findings are in `BACKEND_AUDIT.md`. Where the build differs from this plan, `SCHEMA.md` has an "As built" section.

All work happens on the `parent-portal` branch. Nothing is pushed to `main`.

## 1. Current state

### Broken

| Item | Detail |
| --- | --- |
| Dashboard after login | `src/pages/Dashboard.tsx` renders constants declared inside the component: three courses, three bookings, four badges, two certificates and a stats block (45 lessons, 2350 XP, 7-day streak, 92%). No query is made. Every user, including one who signed up a minute ago, sees the same invented data. Only the name and email come from the session. |
| Sign-up | `Signup.tsx` calls `signUp`, which `AuthContext` does not define. Submitting throws. |
| Password reset | "Forgot password?" is a dead link. |
| Roles | None exist in code. One dashboard for everyone. |
| Profiles | No profile row is created on sign-up. |
| Seat and slot limits | Shown in the UI, enforced nowhere (forms go to Formspree). |
| Quiz API | The page calls three routes that do not exist. |
| Two Supabase projects | Login is on one, courses/trial requests/BeeBot on the other. |
| Secrets | `.env` with the service-role key and Resend key is committed. |
| `/api/admin/bookings` | No authentication. |
| Auth logging | `AuthContext` logs the callback URL, which contains the access token. |

### Keep

- Supabase Auth on the current auth project, and `AuthContext` (extended).
- `ProtectedRoute` (extended with roles).
- The Resend email templates in `server/services/email.js`, moved into an edge function.
- The frontend shell, shadcn components, and the dashboard's card layout as a visual base.
- Formspree for contact and services enquiries.
- Static hosting and the existing deploy workflow.

### Rebuild

- The whole data model, as migrations (`SCHEMA.md`).
- Roles and row-level security.
- Sign-up, profile completion, add-a-child.
- Dashboards, one per role, on real queries.
- Trial booking and workshop registration, on the database.
- Admin tools.

### Remove

- `server/` (cannot run on the static host; replaced by RLS, RPCs and edge functions).
- `src/lib/supabase.ts` and the second Supabase project.
- Unused hooks `useCourses`, `useTrialRequest`.
- Unused dependencies: `mongoose`, `express`, `cors`, `bcryptjs`, `jsonwebtoken`, `dotenv`.

## 2. How this works on static hosting

The browser talks to Supabase directly with the publishable key. Row-level security decides what each logged-in user can read and write. Rules that need more than a row filter run inside the database as functions and triggers. The few jobs that need a secret (sending email, inviting users) run as Supabase edge functions. No server of ours is needed.

## 3. Moving existing data and forms

| Today | After |
| --- | --- |
| `courses` table (second project) | Recreated in the auth project and seeded from the nine live course pages. |
| `trial_requests` table (second project, unused) | Dropped; covered by trial bookings and pending enrollments. Real rows, if any, exported first. |
| `trial_bookings` table | Rows copied into the new shape; the public-read policy is removed. |
| Trial booking form → Formspree | → `book_trial()` RPC. Slot capacity enforced in the database. Admin and parent get an email from the `notify` function. |
| Workshop registration form → Formspree | → `register_for_workshop()` RPC. Seat limit enforced by trigger. Confirmation email from `notify`. |
| Contact and services forms → Formspree | Unchanged. |
| Past Formspree submissions | Exported from Formspree as CSV and imported once by an admin script, if you want the history. |

Each form is switched over only after its replacement passes its tests, so there is no gap in which registrations are lost.

## 4. Dashboard design

`/dashboard` reads the user's roles and renders the matching home. A user with several roles gets a switcher; the default is the highest of admin, instructor, parent, student.

| Role | Sees |
| --- | --- |
| Parent | Each child with enrolled courses, next classes, attendance summary and class counts; registered workshops; trial bookings. |
| Student | Own courses, upcoming classes, attendance, class counts, workshops. |
| Instructor | Own batches, today's and upcoming sessions, an attendance sheet per session. |
| Admin | Students, parents, link parent to child, roles, courses, batches, sessions, enrollment requests, workshops and registrations, trial bookings. |

**New user, no records:** a welcome state with four actions: complete profile, add a child, browse courses, register for a free workshop. Each action disappears or is ticked once done. Sections with no data show an empty state with the next step, never sample rows.

Badges, certificates, XP and streaks are removed, because nothing in the required data model produces them.

## 5. Build phases

Each phase ends in something that can be checked without the later phases. Database tests run against a local Supabase stack in Docker, never against the live project.

### Phase 0 — Safety and access

- Rotate the service-role key and Resend key; remove `.env` from git; add it to `.gitignore`.
- Record the live schema of the auth project read-only (`supabase db pull`) so the migrations start from what is really there.

Done when: the old keys no longer work, and the baseline schema file is in the repo.

### Phase 1 — Tooling

- Add the Supabase CLI config, `supabase/migrations/`, `supabase/seed.sql`.
- Add Vitest with two projects: `unit` (jsdom, React Testing Library) and `db` (integration tests against local Supabase).
- Test helpers: create users with given roles, sign in as each, reset the database between files.
- Scripts: `npm test`, `npm run test:db`, `npm run typecheck`. Add a CI job for lint, typecheck and tests on pull requests; the deploy job stays untouched.

Done when: `npm test` runs one passing sample test in each project against an empty local database.

### Phase 2 — Identity and roles

- Migration: `profiles`, `user_roles`, enums, `private` helpers, sign-up trigger, last-admin guard.
- Frontend: add `signUp` and password reset to `AuthContext`; expose `roles`; stop logging the callback URL; `ProtectedRoute` takes allowed roles; regenerate `types.ts`.

Tests: sign-up creates a profile and the default role; a user cannot read another profile; a user cannot insert, change or delete any role, including their own; an admin can; the last admin cannot be removed.

### Phase 3 — Students and parent links

- Migration: `students`, `parent_students`, `add_child()`, protected-column triggers.

Tests (the headline set):

- Parent A selects `students` and gets only A's children; B's child is absent.
- Parent A selecting B's child by id gets zero rows.
- Parent A updating or deleting B's child affects zero rows.
- Parent A cannot insert a `parent_students` row for B's child.
- `add_child()` cannot attach to an existing student.
- A student login sees only its own row; a logged-out client sees nothing; an admin sees all.

### Phase 4 — Courses, batches, enrollments

- Migration: `courses`, `batches`, `batch_catalog`, `enrollments`, capacity trigger, `cancel_enrollment()`. Seed the nine courses.

Tests: logged-out users read only published courses and open batches; a parent can request a pending enrollment for their own child only; a parent cannot set status `active`; batch capacity holds; parent A cannot see B's enrollments; an instructor sees enrollments only in their own batches.

### Phase 5 — Sessions, attendance, class counts

- Migration: `class_sessions`, `generate_sessions()`, `attendance`, enrollment-check trigger, `student_course_progress` view.

Tests: an instructor marks attendance in their own batch and is refused in another; a second record for the same student and session is refused; a student not enrolled in the batch is refused; parents and students cannot write attendance; parent A cannot read B's attendance; held, attended and remaining counts match a known fixture.

### Phase 6 — Workshops and seat limits

- Migration: `workshops`, `workshop_registrations`, seat trigger, `register_for_workshop()`, `cancel_workshop_registration()`, `workshop_seats_left()`.

Tests: with 5 seats, 20 simultaneous registrations produce exactly 5 confirmed; a direct insert from the browser is refused; a duplicate registration is refused; registration after closing is refused; cancelling frees a seat; a user reads only their own registrations.

### Phase 7 — Trial bookings and notifications

- Migration: new `trial_bookings`, `book_trial()`, `trial_slot_availability()`, data copy from the old table.
- Edge functions: `notify` (Resend), `admin-invite-user`.

Tests: slot capacity holds under simultaneous bookings; availability returns counts with no personal data; bookings are unreadable by other users; `admin-invite-user` rejects a non-admin caller.

### Phase 8 — Switch the public forms

- `BookTrial.tsx` and `AiKidsWorkshop.tsx` call the RPCs; `WorkshopsIndex` and the workshop page read from `workshops` and show live seats left.

Done when: unit tests cover success, full, and closed states, and a manual run on the preview build books a trial and registers for a workshop end to end.

### Phase 9 — Admin console

- Screens for: users and roles, students, link parent to child, courses, batches and session generation, enrollment approval, workshops and registrations, trial bookings.

Done when: an admin can set up a course, batch, student, parent link and enrollment using only the UI; unit tests confirm non-admins are redirected away.

### Phase 10 — Role dashboards

- Replace `Dashboard.tsx` with the role router, the four dashboards and the welcome state. Data hooks use React Query.

Tests: a user with no records sees the four welcome actions and no data cards; a parent with fixture data sees only their own children; the dashboard files contain no hardcoded records.

### Phase 11 — Clean-up

- Delete `server/`, `src/lib/supabase.ts`, unused hooks and dependencies; move BeeBot to the auth project or remove it; point `/quizzes` at the JSON file directly.
- Update `CLAUDE.md` and `SUPABASE_SETUP.md`; delete `BACKEND_AUDIT.md` once superseded.

Done when: lint, typecheck, all tests and the production build pass, and a search of `src/` and `dist/` finds no service-role key.

### Going live

Migrations are applied to the live project only when you approve each one, after it has passed locally. The frontend reaches production only when you merge to `main` yourself.

## 6. Decisions needed

| # | Decision | Recommendation |
| --- | --- | --- |
| 1 | Key rotation: will you rotate the Supabase service-role key and Resend key before real student data goes in? | Yes, before Phase 2. Only you can do this in the dashboards. |
| 2 | How do I apply migrations to the live project? | You run `supabase db push` yourself after reviewing each migration, or give me a database connection for this session. I recommend the first. |
| 3 | "Add a child" versus "only an admin links a parent to a child". | A parent may create a new child record, linked to themselves. Only an admin may link a parent to an existing student. Alternative: parent-added children wait for admin approval. |
| 4 | Default role for a new sign-up. | `parent`. Student, instructor and admin are assigned by an admin. |
| 5 | Do students get their own logins? | Optional per student, created by an admin. Young children are managed through the parent account. |
| 6 | Who is the first admin? | Give me the email; it is set once by SQL. |
| 7 | May guests register for a free workshop or book a trial without an account? | Yes for both, as now, to avoid losing sign-ups; the record attaches to their account if they later sign up with the same verified email. Alternative: require an account. |
| 8 | When a workshop is full: reject or waitlist? | Waitlist, with admin promotion. |
| 9 | Meaning of "remaining classes". | Batch total minus classes held so far. Alternative: a per-student purchased-classes balance, which needs a payments model. |
| 10 | Does "late" count as attended? | Yes. |
| 11 | Can an instructor edit attendance after the class? | Yes, for 7 days; after that only an admin. |
| 12 | Contact and services forms. | Leave on Formspree. |
| 13 | Import past Formspree submissions and old bookings? | Import trial bookings; skip Formspree history unless you want it. |
| 14 | BeeBot. | Move to the auth project and require login, or remove it. Your call. |
| 15 | Fees and payments. | Out of scope for this rebuild; confirm. |
| 16 | The second Supabase project. | Delete after Phase 11; confirm nothing else uses it. |
| 17 | Email confirmation on sign-up. | Require it, so guest records can be matched safely to verified emails. |
