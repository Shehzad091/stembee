# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Marketing site and student record system for STEMbee (kids' coding/robotics school). Vite + React 18 + TypeScript SPA scaffolded by Lovable, using shadcn-ui and Tailwind. The backend is Supabase only: Postgres with row-level security, database functions, and two edge functions. There is no server of our own; the site is deployed as static files.

## Commands

```bash
npm install --legacy-peer-deps   # the flag CI uses
npm run dev                      # Vite dev server on port 8080
npm run build                    # production build to dist/
npm run dev:learn                # learn.thestembee.com dev server on port 8081
npm run build:learn              # learn site build to dist-learn/
npm run lint                     # eslint (only *.ts / *.tsx are linted)
npm run typecheck                # tsc over src/
npm run db:start                 # local Supabase stack in Docker (start dockerd first if it is not running)
npm run db:reset                 # re-apply every migration to the local database
npm run db:types                 # regenerate src/integrations/supabase/types.ts from the local database
npm test                         # all tests
npm run test:unit                # jsdom component tests (tests/unit, src/**/*.test.tsx)
npm run test:db                  # RLS/integration tests against the local stack (tests/db)
npx vitest run tests/db/identity.test.ts   # a single file
```

`npm run lint` has about 30 pre-existing errors in older files; keep new code clean. `vite build` does not typecheck. TypeScript is loose (`strict: false`, `noImplicitAny: false`, `strictNullChecks: false`).

Edge functions live in `supabase/functions/` and are served by the local stack. They are dependency-free (plain `fetch`, helpers in `_shared/`). After editing one, run `docker restart supabase_edge_runtime_stembee`; the runtime caches the old code otherwise. `supabase/functions/.env` is tracked on purpose and holds fake local test values only (it points email at a fake provider the tests start); real secrets go in the Supabase project's function secrets.

Database tests only ever run against the local stack (`tests/db/global-setup.ts` refuses any other host). To run the app against the local stack, put `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (from `npx supabase status`) in `.env.local`.

## Backend rules

The schema lives in `supabase/migrations/` as SQL; `SCHEMA.md` describes it and `GO_LIVE.md` is the deployment checklist. Every schema change is a new migration with tests in `tests/db/`. Rules that hold throughout:

- RLS is enabled and forced on every table, with default deny. New tables get no privileges for `anon`/`authenticated` until a migration grants them.
- Roles (`parent`, `student`, `instructor`, `admin`) are read only from `user_roles`, through the `private.*` helper functions (`is_admin`, `is_parent_of`, `teaches_batch`, ...). Nothing trusts a role sent by the browser.
- Limits (workshop seats, trial slot capacity, batch capacity, one attendance record per student per session) are enforced by triggers, so they hold on every write path. Tables that must only be written through a function (`workshop_registrations`, `trial_bookings`) have no INSERT grant.
- The service-role key never appears in `src/` or a `VITE_` variable. It exists only as an edge-function secret and in local test setup.
- Never push to `main`; never apply migrations to the live project without the owner's approval.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and FTP-uploads `dist/` to the live shared host's web root. Any push to `main` goes to production. Only the static frontend is deployed this way; migrations and edge functions are deployed separately with the Supabase CLI (see `GO_LIVE.md`).

Because the host is static, SPA routing depends on rewrite files: `public/.htaccess` (the live host; also emitted by a custom plugin in `vite.config.ts`), plus `public/_redirects`, `netlify.toml` and `vercel.json` for other hosts.

## Architecture

### Frontend

- `src/App.tsx` is the single route table. Provider order: `QueryClientProvider` > `ThemeProvider` > `AuthProvider` > `Router`. A new page needs an import and a `<Route>` here; there is no file-based routing and no shared layout — each page renders `Navigation` and `Footer` itself.
- Pages are large, self-contained files with content hardcoded inline (course pages in `src/pages/courses/`, blog posts, testimonials, workshops). There is no CMS; content edits are code edits.
- `src/components/ui/` is generated shadcn-ui (config in `components.json`). Import with the `@/` alias, which maps to `src/`.
- Design tokens are HSL CSS variables in `src/index.css` (brand tokens plus shadcn semantic tokens, with a `.dark` variant), surfaced through `tailwind.config.ts`. Dark mode is class-based and toggled by `src/contexts/ThemeContext.tsx` (persisted in `localStorage`).

### Learn site (learn.thestembee.com)

A second site built from the same code: entry `learn/index.html` → `learn/entry.tsx` → `src/learn/` (pages, layout, `LearnerContext` for the chosen child), data in `src/lib/learn.ts`, build config `vite.learn.config.ts` (root `learn/`, own small `learn/public/`). `LMS_PLAN.md` is the plan. Course outlines are public; lesson content (`lesson_content`: YouTube id, notes) is readable only for families whose child has active `course_access`, or for free previews. Access is requested with `request_course_access` and approved by an admin; progress goes through `record_lesson_progress`. The sign-in session is kept in cookies on `.thestembee.com` (`src/integrations/supabase/authStorage.ts`), so one login covers both sites; elsewhere it stays in localStorage. The learn site sends people to the main site's `/login?next=...`, which only returns to `*.thestembee.com` (`src/lib/returnTo.ts`). Lessons: `lesson_content` also holds project instructions; worksheets are in the private `lesson-materials` storage bucket at `<lesson id>/<file>` (table `lesson_materials`); quiz answers live in the admin-only `quiz_answers` table and quizzes are marked by `submit_quiz` (pass at 60%); projects go through `submit_project`; a `course_completions` row (certificate) is created by a trigger when every published lesson is complete, and `verify_certificate` checks a code publicly (first name only). Badges are computed in `src/lib/badges.ts`, not stored. Admin screens: `src/pages/admin/AdminLearn*.tsx` and `LessonEditor.tsx`, data in `src/lib/adminLearn.ts`. The parent dashboard shows Learn progress via `fetchLearnSummary` in `src/lib/dashboard.ts`. The deploy workflow uploads `dist-learn/` to `/learn.thestembee.com/` on the FTP account; the FTP account's root is the main site's `public_html`, so that folder is `public_html/learn.thestembee.com`, which must be the subdomain's document root.

### Dashboards

`/dashboard` (`src/pages/Dashboard.tsx`) picks a dashboard from the user's roles (admin, then instructor, parent, student; `?view=` switches when several are held) and renders one of `src/pages/dashboard/{Parent,Student,Instructor}Dashboard.tsx`, or the admin overview. All data comes from `src/lib/dashboard.ts` under the `["dashboard", ...]` React Query prefix. Nothing is hardcoded: a section with no data shows an empty state, and a parent with no records at all sees only the getting-started checklist. Queries filter by the user's own id as well as relying on RLS, so an admin who is also a parent sees only their own children on the parent view.

### Admin console

`/admin/*` (pages in `src/pages/admin/`, data access in `src/lib/admin.ts`) is nested under one `ProtectedRoute allowedRoles={['admin']}` in `App.tsx`. It uses the ordinary browser client; it works only because RLS recognises the signed-in user as an admin. Lists share the `["admin", ...]` React Query key prefix, and `useAction` in `shared.tsx` runs a mutation, shows a toast and invalidates that prefix.

### Supabase clients

- `src/integrations/supabase/client.ts` is the client for everything: auth (`AuthContext`), data, RPCs and edge functions. `types.ts` beside it is generated (`npm run db:types`).
- `src/lib/supabase.ts` is a legacy client for a second, older Supabase project. Only BeeBot (`useBeeBot`, the `/beebot` page) still uses it. Do not add new uses.

`AuthContext` exposes `user`, `roles`, `hasRole`, `signIn`, `signUp`, `signInWithGoogle`, `sendPasswordReset`, `updatePassword`, `signOut`. `ProtectedRoute` takes an optional `allowedRoles`; it is navigation only, since access is decided by RLS.

### Data access

Pages do not call Supabase directly; they go through `src/lib/`: `dashboard.ts` (the signed-in user's own data), `admin.ts` (admin console), `workshops.ts` (public workshops, registration, `sendNotification`), `trialSlots.ts` (trial slots and booking).

### Edge functions

- `notify` sends the confirmation email (parent plus an admin copy) for a trial booking, workshop registration, enrollment request or enrollment approval. The browser calls it with only a kind and a record id after a successful write; content and recipient come from the database, and each email is sent once (`*_notified_at` columns).
- `admin-invite-user` creates an account by email invitation; it verifies the caller's token and admin role itself.

### Forms

- Trial booking (`BookTrial.tsx`) and workshop registration (`WorkshopRegistrationForm`, used by `AiKidsWorkshop.tsx` and the generic `WorkshopDetail.tsx`) call database functions (`book_trial`, `register_for_workshop`) through `src/lib/trialSlots.ts` and `src/lib/workshops.ts`. Slot capacity, seat limits, the waiting list and closing times are enforced in the database; the pages only display what it reports. After a successful write the page calls the `notify` edge function to send the confirmation email.
- Contact and services enquiries still post directly to Formspree.
- `/workshops` lists workshops from the `workshops` table. A workshop without its own designed page is served by `/workshops/:slug`.

### Quizzes

`src/pages/Quizzes.tsx` loads `public/data/quizzes.json` (which includes the answers) and scores in the browser. Nothing is recorded. Edit quiz content in that JSON file.

## Repo notes

- `.env` is no longer tracked, but it is still in git history with real server credentials. Do not print or copy its values. The keys in it must be rotated before go-live.
- `dist.zip` (about 80 MB) is a committed build artifact; do not read or regenerate it.
- Both `package-lock.json` and `bun.lockb` exist; CI uses npm.
