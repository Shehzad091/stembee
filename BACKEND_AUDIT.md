# Backend Audit

> **Historical.** This describes the backend as it was *before* the rebuild. The problems listed here have since been addressed on the `parent-portal` branch; see `SCHEMA.md` for the current design and `GO_LIVE.md` for deployment. One item is still open and needs the owner: rotating the two keys that were committed in `.env`.

Audit of the backend as it exists in this repository on branch `parent-portal`. No code was changed.

**Scope limit:** this is a read of the repository only. The repo contains no migrations, no SQL files and no edge-function source, so the live Supabase schema, RLS policies and deployed functions could not be inspected. Everything about tables and policies below comes from `SUPABASE_SETUP.md` and from what the code queries; whether the live projects match is unverified.

## Summary

There is almost no backend. The site is a static SPA whose forms post to Formspree. Supabase is used for login only. The student dashboard shows hardcoded mock data. There is no concept of parent, instructor or admin anywhere in the code, no role checks, and no per-user data to protect yet. A parent portal is a new build on top of Supabase Auth, not an extension of existing backend code.

## 1. Database

| Item | Finding |
| --- | --- |
| Provider | Supabase (Postgres) |
| ORM | None. Queries go through `@supabase/supabase-js`. `mongoose` is in `package.json` but never imported. |
| Migrations | None in the repo. `supabase/` holds only `config.toml`. |
| Generated types | `src/integrations/supabase/types.ts` declares zero tables, so queries are untyped. |

### Two Supabase projects

| Project | Used by | Purpose |
| --- | --- | --- |
| A: `hlnhtytyoltxdmyubelr` | `src/integrations/supabase/client.ts` (auth), `server/index.js` (service-role key) | Login; `trial_bookings` |
| B: `lclggkkicajsdfoelqmp` | `src/lib/supabase.ts`, `supabase/config.toml` | `courses`, `trial_requests`, two edge functions |

A user logged in on project A has no session on project B, so project B can never apply per-user RLS to them.

### Tables

Documented in `SUPABASE_SETUP.md`; the "Used" column is what the code actually touches.

| Table | Columns | Relations | Documented RLS | Used |
| --- | --- | --- | --- | --- |
| `users` | `id`, `email`, `name`, `role` (default `'student'`), `age`, `created_at` | `id` → `auth.users(id)` | Select/update own row only | Never read or written by any code |
| `courses` | `id`, `title`, `description`, `difficulty`, `age_group`, `teacher_name` (text), `created_at` | None | Public read | `useCourses` hook, which no page imports |
| `trial_requests` | `id`, `email`, `name`, `course_id` (text), `course_name`, `phone`, `message`, `status`, `created_at` | None (`course_id` is plain text, not a foreign key) | Public insert | `useTrialRequest` hook, which no page imports |
| `trial_bookings` | `id` (text), `name`, `email`, `phone`, `grade`, `date` (text), `time_slot`, `time_zone`, `zoom_link`, `created_at` | None | Public insert **and public select** | `server/index.js` only |

The only relation in the whole schema is `users.id` → `auth.users.id`. There are no tables for children, parent–child links, enrollments, classes, attendance, progress, payments or instructors.

### Non-database data

- `server/data/students.js`: three seeded students in an in-memory array, lost on restart, not imported by the server.
- `public/data/quizzes.json` and `server/data/quizzes.js`: static quiz content.
- `src/pages/Dashboard.tsx`: courses, bookings, badges, certificates and stats are hardcoded constants.

## 2. Authentication

| Item | Finding |
| --- | --- |
| Library | Supabase Auth via `supabase-js`, wrapped by `src/contexts/AuthContext.tsx` |
| Login methods | Email + password (`signInWithPassword`), Google OAuth (`signInWithOAuth`, redirects to site root) |
| Session | Stored in `localStorage`, auto-refreshed |
| Route guard | `ProtectedRoute` checks only that a user exists. It guards one route, `/dashboard`. |
| Roles | None in code. `AuthContext` exposes `id`, `email`, `name`, `avatarUrl`. The `users.role` column exists only in the setup doc and is never read. |

Problems:

- **Sign-up is broken.** `src/pages/Signup.tsx` calls `signUp` from `useAuth()`, but `AuthContext` does not define it, so submitting the form throws. The only ways to get an account are Google sign-in or creation in the Supabase dashboard.
- "Forgot password?" on the login page is a dead link; there is no reset flow.
- No profile row is created on sign-up (no trigger or insert for `users`).
- `AuthContext` logs the full URL to the console during the OAuth callback, which includes the access token in the hash.
- A second, unused auth system sits in `server/auth/studentTokens.js` and `server/data/students.js` (HMAC tokens, scrypt hashes, roll-number login). The token secret falls back to a hardcoded default, and the seed file contains plaintext passwords. `bcryptjs` and `jsonwebtoken` are installed but unused.

## 3. API routes and server actions

There are no server actions (this is a Vite SPA, not Next.js).

### Node API (`server/index.js`, plain `node:http`)

| Method | Path | What it does | Auth check | Role check |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Health ping | None | None |
| POST | `/api/book-demo` | Inserts a trial booking, sends Resend emails | None | None |
| POST | `/api/bookings/trial` | Identical copy of the above | None | None |
| GET | `/api/admin/bookings` | Returns every row of `trial_bookings` | **None** | **None** |

No route checks a user's identity or role. All routes use the service-role key, which bypasses RLS. CORS is `*`.

This server is not deployed (the workflow uploads only the static build) and no frontend page calls it any more: `BookTrial.tsx` posts to Formspree.

### Routes the frontend calls that do not exist

`Quizzes.tsx` calls `GET /api/quizzes`, `GET /api/quizzes/:id` and `POST /api/quizzes/:id/submit`. None are implemented, so the page always falls back to `public/data/quizzes.json`.

### Supabase edge functions (project B)

| Function | Called from | Auth / role check |
| --- | --- | --- |
| `send-trial-email` (SendGrid) | `useTrialRequest` (unused) | None in the documented source |
| `beebot-chat` (Gemini) | `useBeeBot` → `/beebot` page | None in the documented source |

Source for both exists only as snippets in `SUPABASE_SETUP.md`, still branded "CodeVerse". Whether they are deployed is unverified.

### Third-party endpoints

Trial booking, contact, services enquiry and workshop registration post straight from the browser to Formspree. Slot and seat limits shown in the UI are not enforced.

## 4. What exists per audience

| Audience | Exists today |
| --- | --- |
| Parents | Nothing. No parent account type, no child records, no parent–child link. Parents appear only as the person filling in the trial booking form. |
| Students | Login (email/password, Google). `/dashboard`, which shows the same mock data to every user. Quizzes, scored in the browser with no saved results. An unused in-memory student module on the server. |
| Instructors | Nothing. `courses.teacher_name` is a text field; instructor names in the dashboard are mock strings. |
| Admins | No admin UI, no admin role. One unauthenticated endpoint, `/api/admin/bookings`. Bookings are managed through Formspree's inbox. |

## 5. Security gaps

### One user can read another's data

| # | Where | Gap |
| --- | --- | --- |
| 1 | `GET /api/admin/bookings` | No authentication. If the server is ever hosted, anyone can download every booking's name, email, phone and grade. |
| 2 | `trial_bookings` RLS (as documented) | The `SELECT USING (true)` policy lets anyone holding the public key, which ships in the browser bundle, read every booking directly from Supabase. This applies only if the policy was created as documented; unverified. |

These are the only places personal data is exposed across users, because nothing else stores per-user data yet.

### Other gaps

| # | Where | Gap |
| --- | --- | --- |
| 3 | `.env` (tracked in git) | Contains the project A service-role key and the Resend API key. The service-role key gives full read/write to that project's database and auth users, bypassing all RLS. Both should be rotated and the file untracked. |
| 4 | `users` RLS (as documented) | Users may update their own row with no column restriction, so a user could set their own `role`. Harmless today because nothing reads `role`; a privilege-escalation hole the moment roles are enforced. |
| 5 | `POST /api/book-demo`, `/api/bookings/trial` | No auth, rate limit or captcha; each call sends email to an arbitrary address. The capacity check and insert are not atomic, so slots can be overbooked. |
| 6 | `trial_requests`, `trial_bookings` insert policies | Public insert with no limits allows spam rows. |
| 7 | Edge functions | No auth or rate limit; `beebot-chat` can be called by anyone to spend the Gemini quota, and user text is concatenated straight into the prompt. `send-trial-email` puts user-supplied `name` into HTML unescaped and can be used to send mail to any address. |
| 8 | `server/services/email.js` | Booking fields are interpolated into email HTML unescaped. |
| 9 | `public/data/quizzes.json` | Contains the answer key; scoring is client-side. Acceptable for practice quizzes, not for anything graded. |
| 10 | Route guard | `ProtectedRoute` is client-side only. That is fine as UX, but it protects nothing by itself; real protection must be RLS or server checks, and none exist. |

## Keep versus rebuild

### Keep

- **Supabase as the platform, on project A.** It already holds the auth users and the service-role setup.
- **Supabase Auth and `AuthContext`** (email/password and Google sign-in work). Extend it with `signUp`, password reset and a role/profile lookup.
- **`ProtectedRoute`**, extended to accept an allowed-roles list.
- **`server/services/email.js`** (Resend sending works and is reusable for parent notifications), after escaping the interpolated values.
- **The `trial_bookings` table shape and slot-capacity idea**, if bookings move back off Formspree.
- **The frontend shell**: routing, shadcn components, the dashboard layout as a visual starting point.
- **Formspree forms** for public marketing enquiries, where no login is involved.

### Rebuild

- **The data model.** Create it as versioned migrations in `supabase/migrations/`: `profiles` (with role), `students`, `parent_students` link, `courses`, `enrollments`, `class_sessions`, `attendance`, `progress`, and whatever billing needs. Regenerate `types.ts` from it.
- **Roles and RLS, from scratch.** Role must be stored where users cannot edit it, and every table needs policies written per role (a parent sees only their linked children; an instructor only their classes; admin all).
- **Sign-up and onboarding**, including profile creation by database trigger and a way to link a parent to a child.
- **The dashboard data layer.** Replace mock constants with real queries; add parent, instructor and admin views.
- **Admin access.** Replace `/api/admin/bookings` with an authenticated, admin-only path.
- **Edge functions**, as real source in `supabase/functions/` with auth checks, on project A.

### Remove

- Project B and `src/lib/supabase.ts`, after moving anything still wanted to project A. `useCourses` and `useTrialRequest` are already unused; only BeeBot depends on it.
- `server/auth/studentTokens.js`, `server/data/students.js`, `server/data/quizzes.js`, `server/routes/booking.js`, `server/services1/`.
- The duplicate `/api/bookings/trial` handler.
- Unused dependencies: `mongoose`, `express`, `cors`, `bcryptjs`, `jsonwebtoken`.
- `.env` from git, with both keys rotated.

### Decision needed: the Node server

The live host is static FTP hosting, so `server/` cannot run there. Either build the portal entirely on Supabase (RLS plus edge functions), which fits the current hosting, or keep a Node API and add a host for it. The first option is the smaller change and is what the "Rebuild" list above assumes.
