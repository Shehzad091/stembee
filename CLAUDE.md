# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Marketing and student site for STEMbee (kids' coding/robotics school). Vite + React 18 + TypeScript SPA scaffolded by Lovable, using shadcn-ui, Tailwind and Supabase. A small Node API lives in `server/`.

## Commands

```bash
npm install --legacy-peer-deps   # the flag CI uses
npm run dev                      # Vite dev server on port 8080; proxies /api to 127.0.0.1:4000
npm run server                   # API server (server/index.js) on port 4000
npm run build                    # production build to dist/
npm run lint                     # eslint (only *.ts / *.tsx are linted)
node server/test-resend-email.js # manual Resend email check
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

## Backend rebuild in progress

The backend is being rebuilt on Supabase in phases; `BACKEND_PLAN.md` is the plan and `SCHEMA.md` the target schema. Schema changes go in `supabase/migrations/` as SQL, each with tests in `tests/db/`. Rules that hold throughout: RLS on every table with default deny, roles read only from `user_roles` via the `private.*` helper functions, and the service-role key never in `src/` or a `VITE_` variable. Never push to `main`; never apply migrations to the live project without the owner's approval.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and FTP-uploads `dist/` to the live shared host's web root. Any push to `main` goes to production, and only the static frontend is deployed — the `server/` API is not.

Because the host is static, SPA routing depends on rewrite files: `public/.htaccess` (the live host; also emitted by a custom plugin in `vite.config.ts`), plus `public/_redirects`, `netlify.toml` and `vercel.json` for other hosts.

## Architecture

### Frontend

- `src/App.tsx` is the single route table. Provider order: `QueryClientProvider` > `ThemeProvider` > `AuthProvider` > `Router`. A new page needs an import and a `<Route>` here; there is no file-based routing and no shared layout — each page renders `Navigation` and `Footer` itself.
- Pages are large, self-contained files with content hardcoded inline (course pages in `src/pages/courses/`, blog posts, testimonials, workshops). There is no CMS; content edits are code edits.
- `src/components/ui/` is generated shadcn-ui (config in `components.json`). Import with the `@/` alias, which maps to `src/`.
- Design tokens are HSL CSS variables in `src/index.css` (brand tokens plus shadcn semantic tokens, with a `.dark` variant), surfaced through `tailwind.config.ts`. Dark mode is class-based and toggled by `src/contexts/ThemeContext.tsx` (persisted in `localStorage`).

### Dashboards

`/dashboard` (`src/pages/Dashboard.tsx`) picks a dashboard from the user's roles (admin, then instructor, parent, student; `?view=` switches when several are held) and renders one of `src/pages/dashboard/{Parent,Student,Instructor}Dashboard.tsx`, or the admin overview. All data comes from `src/lib/dashboard.ts` under the `["dashboard", ...]` React Query prefix. Nothing is hardcoded: a section with no data shows an empty state, and a parent with no records at all sees only the getting-started checklist. Queries filter by the user's own id as well as relying on RLS, so an admin who is also a parent sees only their own children on the parent view.

### Admin console

`/admin/*` (pages in `src/pages/admin/`, data access in `src/lib/admin.ts`) is nested under one `ProtectedRoute allowedRoles={['admin']}` in `App.tsx`. It uses the ordinary browser client; it works only because RLS recognises the signed-in user as an admin. Lists share the `["admin", ...]` React Query key prefix, and `useAction` in `shared.tsx` runs a mutation, shows a toast and invalidates that prefix.

### Two Supabase clients, two projects

- `src/integrations/supabase/client.ts` — used by `AuthContext` for auth (email/password and Google OAuth). `ProtectedRoute` gates `/dashboard` on it.
- `src/lib/supabase.ts` — a different Supabase project, used by `useCourses`, `useTrialRequest` and `useBeeBot` (tables `courses`, `trial_requests`; edge functions `send-trial-email`, `beebot-chat`).

Check which client a file imports before changing data or auth code. `SUPABASE_SETUP.md` documents the table schemas, RLS policies and edge functions.

### Forms

- Trial booking (`BookTrial.tsx`) and workshop registration (`WorkshopRegistrationForm`, used by `AiKidsWorkshop.tsx` and the generic `WorkshopDetail.tsx`) call database functions (`book_trial`, `register_for_workshop`) through `src/lib/trialSlots.ts` and `src/lib/workshops.ts`. Slot capacity, seat limits, the waiting list and closing times are enforced in the database; the pages only display what it reports. After a successful write the page calls the `notify` edge function to send the confirmation email.
- Contact and services enquiries still post directly to Formspree.
- `/workshops` lists workshops from the `workshops` table. A workshop without its own designed page is served by `/workshops/:slug`.

### `server/` API

`server/index.js` is a plain `node:http` server (Express is a dependency but unused) with hand-rolled routing: `/api/health`, `/api/book-demo`, `/api/bookings/trial` (a duplicate of book-demo), and `/api/admin/bookings` (unauthenticated). It writes to the Supabase `trial_bookings` table with the service-role key and sends email via Resend (`server/services/email.js`). It needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` or it exits on start; other variables are listed in `.env.example`.

Parts of `server/` are not wired up: `routes/booking.js` and `services1/*` are empty, and `auth/studentTokens.js`, `data/students.js` and `data/quizzes.js` are not imported by `index.js`.

### Quizzes

`src/pages/Quizzes.tsx` calls `/api/quizzes*`, which the server does not implement, so it always falls back to "offline mode": it loads `public/data/quizzes.json` and scores in the browser. Edit quiz content in that JSON file (`server/data/quizzes.js` is an unused copy).

## Repo notes

- `.env` is no longer tracked, but it is still in git history with real server credentials. Do not print or copy its values; `.env.example` shows the variable names.
- `dist.zip` (about 80 MB) is a committed build artifact; do not read or regenerate it.
- Both `package-lock.json` and `bun.lockb` exist; CI uses npm.
