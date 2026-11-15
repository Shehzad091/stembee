import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import pg from "pg";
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

/**
 * Runs one SQL statement as a given user, the way the API would (role
 * `authenticated`, with that user's id in the JWT claims). For the few cases
 * that cannot be reached by signing in, such as an unconfirmed account.
 */
export const sqlAsUser = async <T = Record<string, unknown>>(userId: string, sql: string): Promise<T[]> => {
  const client = new pg.Client({ connectionString: inject("dbUrl") });
  await client.connect();
  try {
    await client.query("begin");
    await client.query("select set_config('request.jwt.claims', $1, true)", [
      JSON.stringify({ sub: userId, role: "authenticated" }),
    ]);
    await client.query("set local role authenticated");
    const result = await client.query(sql);
    await client.query("commit");
    return result.rows as T[];
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    await client.end();
  }
};

/** Runs SQL as the database owner. For building fixtures the API cannot create. */
export const sqlAsOwner = async <T = Record<string, unknown>>(sql: string): Promise<T[]> => {
  const client = new pg.Client({ connectionString: inject("dbUrl") });
  await client.connect();
  try {
    const result = await client.query(sql);
    const last = Array.isArray(result) ? result[result.length - 1] : result;
    return last.rows as T[];
  } finally {
    await client.end();
  }
};

/** Calls an edge function on the local stack and returns status and JSON body. */
export const callFunction = async (name: string, body: unknown, token?: string) => {
  const response = await fetch(`${inject("supabaseUrl")}/functions/v1/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: inject("anonKey"),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: (await response.json()) as Record<string, unknown> };
};
