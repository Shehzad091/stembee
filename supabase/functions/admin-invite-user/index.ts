// Invites a new account (instructor, student login, parent or admin) by email.
// Creating accounts needs the service-role key, which lives only here, as a
// function secret. The caller must be a signed-in admin.
import { auth, db } from "../_shared/supabase.ts";
import { corsHeaders, isUuid, json } from "../_shared/http.ts";

const ROLES = ["parent", "student", "instructor", "admin"];
const env = (name: string) => Deno.env.get(name) ?? "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });

  // Who is calling? Verify their token, then check the role in the database.
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const caller = await auth.userFromToken(token);
  if (!caller) return json(401, { error: "Sign in first" });

  const adminRole = await db.selectOne("user_roles", { user_id: `eq.${caller.id}`, role: "eq.admin" }, "role");
  if (!adminRole) return json(403, { error: "Only an admin can invite users" });

  let body: { email?: unknown; full_name?: unknown; role?: unknown; student_id?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { error: "Invalid request" });
  }

  const email = String(body.email ?? "").trim().toLowerCase();
  const fullName = String(body.full_name ?? "").trim();
  const role = String(body.role ?? "");
  const studentId = body.student_id ?? null;

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !fullName || !ROLES.includes(role)) {
    return json(400, { error: "Give a valid email, a name and a role" });
  }
  if (studentId !== null && (role !== "student" || !isUuid(studentId))) {
    return json(400, { error: "A student record can only be linked to a student login" });
  }

  try {
    const invited = await auth.invite(
      email,
      { full_name: fullName },
      env("SITE_URL") ? `${env("SITE_URL")}/reset-password` : undefined,
    );
    const userId = invited.id;

    // Sign-up gives every account the parent role; replace it with the chosen one.
    if (role !== "parent") {
      await db.remove("user_roles", { user_id: `eq.${userId}`, role: "eq.parent" });
      await db.insert("user_roles", { user_id: userId, role, granted_by: caller.id });
    }

    if (studentId) {
      await db.update("students", { id: `eq.${studentId}` }, { user_id: userId });
    }

    return json(200, { user_id: userId, email, role });
  } catch (error) {
    return json(400, { error: error instanceof Error ? error.message : "The invitation could not be sent" });
  }
});
