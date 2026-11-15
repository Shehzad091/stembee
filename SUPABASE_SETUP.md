# Supabase setup

The backend is defined entirely by files in this repository:

| What | Where |
| --- | --- |
| Tables, policies, functions, triggers, seed data | `supabase/migrations/*.sql` |
| Edge functions (`notify`, `admin-invite-user`) | `supabase/functions/` |
| Design and the security policy of every table | `SCHEMA.md` |
| Steps to deploy to the live project | `GO_LIVE.md` |

Do not create or change tables, policies or functions in the Supabase dashboard. Make a new migration instead, with tests in `tests/db/`, so the repository stays the single description of the database.

## Working locally

You need Docker and Node.

```bash
npm install --legacy-peer-deps
```

```bash
npm run db:start
```

```bash
npm test
```

`npm run db:start` runs a complete Supabase stack on your machine and applies every migration. `npm run db:reset` wipes it and applies them again. The tests refuse to run against anything but this local stack.

To use the site against the local stack, copy the API URL and anon key printed by `npx supabase status` into `.env.local`:

```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_PUBLISHABLE_KEY=<anon key>
```

Emails sent locally (sign-up confirmation, password reset, invitations) are caught by the local mailbox at http://127.0.0.1:54324 and never leave your machine.

## Authentication settings on the live project

These are set in the Supabase dashboard, under Authentication:

- Email sign-in enabled, with **email confirmation required**. Guest bookings are matched to an account only once its email is confirmed.
- Google sign-in enabled, if you use it.
- Site URL set to the live site address, with `<site>/dashboard` and `<site>/reset-password` in the allowed redirect URLs.

## The older Supabase project

A second, older Supabase project is still referenced by `src/lib/supabase.ts`, for BeeBot only. Nothing else uses it.
