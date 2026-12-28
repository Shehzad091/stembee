-- The two edge functions (notify, admin-invite-user) act as `service_role`,
-- which bypasses row-level security but still needs table privileges.
-- Older and local Supabase stacks grant these by default; newer hosted projects
-- do not, so grant them explicitly. `anon` and `authenticated` are unchanged:
-- they keep only the grants the earlier migrations gave them.

grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

alter default privileges for role postgres in schema public
  grant select, insert, update, delete on tables to service_role;
alter default privileges for role postgres in schema public
  grant usage, select on sequences to service_role;
alter default privileges for role postgres in schema public
  grant execute on functions to service_role;
