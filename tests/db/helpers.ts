import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { inject } from "vitest";

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };
const PASSWORD = "Test-password-1!";

/** Service-role client: bypasses RLS. Test setup and teardown only. */
export const adminClient = (): SupabaseClient =>
  createClient(inject("supabaseUrl"), inject("serviceRoleKey"), noSession);

/** What a visitor who is not logged in gets. */
export const anonClient = (): SupabaseClient =>
  createClient(inject("supabaseUrl"), inject("anonKey"), noSession);

export type AppRole = "parent" | "student" | "instructor" | "admin";
export type TestUser = { id: string; email: string; client: SupabaseClient };

const createdUserIds: string[] = [];

/**
 * Creates a confirmed user and returns a client signed in as them. Every new
 * account gets the `parent` role from the sign-up trigger; `extraRoles` are
 * granted on top with the service role.
 */
export const createUser = async (label: string, extraRoles: AppRole[] = []): Promise<TestUser> => {
  const email = `${label}-${randomUUID()}@test.stembee.local`;
  const { data, error } = await adminClient().auth.admin.createUser({
    email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: `Test ${label}` },
  });
  if (error || !data.user) throw new Error(`createUser failed: ${error?.message}`);
  createdUserIds.push(data.user.id);

  if (extraRoles.length > 0) {
    const grant = await adminClient()
      .from("user_roles")
      .insert(extraRoles.map((role) => ({ user_id: data.user.id, role })));
    if (grant.error) throw new Error(`granting roles failed: ${grant.error.message}`);
  }

  const client = createClient(inject("supabaseUrl"), inject("anonKey"), noSession);
  const signIn = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (signIn.error) throw new Error(`signIn failed: ${signIn.error.message}`);

  return { id: data.user.id, email, client };
};

/** Deletes every user created through createUser in this test file. */
export const deleteCreatedUsers = async () => {
  const admin = adminClient();
  for (const id of createdUserIds.splice(0)) {
    await admin.auth.admin.deleteUser(id);
  }
};
