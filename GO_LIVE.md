# Go-live checklist

> **Progress (28 December 2026).** Because the original Supabase account could not be recovered, the backend was set up in a new project, `qisubiofbwwlagzabwuv`, through the Supabase Management API rather than the CLI. Done: all migrations applied and recorded, both functions deployed, function secrets and login settings configured, Resend connected for booking emails and for sign-up and password-reset emails. Remaining: Resend domain verification (DNS records added at HostFast, waiting on cache expiry), the first admin (`thestembee@gmail.com`, after signing up on the published site), a Zoom link (later), and the merge to `main`. Google sign-in is hidden until a Google OAuth client is configured.

Everything on the `parent-portal` branch is built and tested against a local database only. Nothing has been applied to the live Supabase project and nothing has been merged to `main`.

**Do the steps in this order.** The trial booking page, the workshop pages and the dashboard on this branch depend on the new database. If the branch is merged before steps 1 to 7 are done, those pages will show "unavailable" on the live site.

## Before you start

- You need Node, and the project checked out on the `parent-portal` branch with `npm install --legacy-peer-deps` done.
- Pick a quiet time. Steps 3 to 8 take about half an hour.
- The live project is the one `src/integrations/supabase/client.ts` points at (reference `qisubiofbwwlagzabwuv`, created December 2026 to replace the original project, whose account could not be recovered).

## 1. Rotate the two leaked keys

The old `.env` file is still in the repository's history with a Supabase service-role key and a Resend API key. The leaked Supabase key is an old-style (JWT) key. Those cannot be revoked one at a time; they are switched off as a group. The website uses the newer publishable key, so switching them off does not affect it.

In the Supabase dashboard, Project Settings → API Keys:

1. Check that a publishable key (`sb_publishable_...`) exists. The website already uses it.
2. Create a new secret key named `edge-functions`. Keep it for step 5.
3. On the Legacy API keys tab, disable the JWT-based API keys. This kills the leaked key.

In the Resend dashboard, API Keys: create a new key with sending access (keep it for step 5) and delete the old one.

Do not put either new key in any file in this repository.

## 2. Back up the live database

Supabase dashboard → Database → Backups, and confirm a recent backup exists (or take one). The migrations only add things, and rename one old table, but a backup costs nothing.

## 3. Connect the CLI to the live project

```bash
npx supabase login
```

```bash
npx supabase link --project-ref qisubiofbwwlagzabwuv
```

If it warns that the database version differs from `supabase/config.toml`, change `major_version` there to match and tell whoever maintains the code.

## 4. Apply the migrations

See what would run, without changing anything:

```bash
npx supabase db push --dry-run
```

It should list eight migrations, `20261114000100` to `20261228000100`. Then apply them:

```bash
npx supabase db push
```

If it stops with "already exists" for a table such as `profiles` or `courses`, the live project already has a table of that name that this repository does not know about. Stop and get help; do not delete anything.

What this does to existing data:

- Every existing account gets a profile and the `parent` role.
- The old `trial_bookings` table is renamed `trial_bookings_legacy`, closed to the public, and kept. Rows whose date and time can be read are copied into the new table.
- Nothing is deleted.

## 5. Set the email secrets

```bash
npx supabase secrets set STEMBEE_SECRET_KEY=<new Supabase secret key from step 1> RESEND_API_KEY=<new Resend key> FROM_EMAIL=<sender address> FROM_NAME=STEMbee ADMIN_NOTIFY_EMAIL=<where admin copies go> ZOOM_LINK=<trial class Zoom link> SITE_URL=https://thestembee.com
```

`STEMBEE_SECRET_KEY` is what lets the two functions read the database now that the old keys are off; without it, emails and invitations fail. `FROM_EMAIL` must be on a domain you have verified in Resend. Until the domain is verified, Resend delivers only to your own address and parents will not receive anything.

## 6. Deploy the two functions

```bash
npx supabase functions deploy notify
```

```bash
npx supabase functions deploy admin-invite-user
```

## 7. Authentication settings and the first admin

In the Supabase dashboard, under Authentication:

- URL Configuration: Site URL `https://thestembee.com`; add `https://thestembee.com/dashboard` and `https://thestembee.com/reset-password` to the redirect URLs.
- Sign In / Providers → Email: turn on "Confirm email".

Then make yourself an admin. The account must already exist (sign up on the site first if it does not). In the dashboard's SQL Editor, with your own email in place of the example:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'you@example.com';
```

It should report one row inserted. Every later admin can be added from the Users & roles screen.

## 8. Try it before merging

Run the branch on your own computer. With no `.env.local` file present, it talks to the live project:

```bash
npm run dev
```

Open http://localhost:8080 and check:

- [ ] Sign in. The account menu shows "Admin", and `/admin` opens.
- [ ] `/admin/courses` lists the six published courses.
- [ ] `/workshops` loads (the October workshop appears under "Past workshops").
- [ ] `/book-trial` shows time slots. Book one with your own email; the confirmation email arrives, and the booking appears in `/admin/trials`. Mark it cancelled afterwards.
- [ ] Sign up with a second email address. After confirming it, the dashboard shows the four getting-started steps.

## 9. Merge

Only when step 8 passes: open a pull request from `parent-portal` into `main` and merge it. The existing workflow builds the site and uploads it to the host.

Then repeat the checks from step 8 on https://thestembee.com.

## If something goes wrong after merging

Revert the merge commit on `main`; the workflow redeploys the previous site, whose forms post to Formspree and do not need the new database. The migrations can stay applied: the old site does not use the new tables.

## Still open

| Item | Detail |
| --- | --- |
| BeeBot | Still uses the second, older Supabase project through `src/lib/supabase.ts`. Decide whether to move it to the main project (it would need login and a Gemini key) or remove it; then that project can be deleted. |
| Formspree | The trial and workshop forms no longer post to Formspree. The contact and services forms still do. The two unused Formspree forms can be archived. |
| Three hidden courses | `web-development`, `game-development` and `ai-machine-learning` were added unpublished. Publish them from `/admin/courses` if they should be offered. |
| Old bookings | After go-live, check `trial_bookings_legacy` against `/admin/trials`. Rows that could not be copied remain in the legacy table. |
| Design | The dashboards and admin screens are functional and plain; visual design was deferred until the backend was done. |
| Lint | About 30 lint errors in older files are untouched, so lint is not part of the pull-request checks. |
| `dist.zip` | An 80 MB build artifact is still committed in the repository. |
