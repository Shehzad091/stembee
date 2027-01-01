import { createClient } from "@supabase/supabase-js";
import { execFileSync } from "node:child_process";
const st = JSON.parse(execFileSync("npx", ["supabase", "status", "-o", "json"], { encoding: "utf8" }).replace(/^[^{]*/, ""));
const db = createClient(st.API_URL, st.SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const ok = (r) => { if (r.error) throw new Error(r.error.message); return r.data; };
const mk = async (email, name, roles) => {
  const u = ok(await db.auth.admin.createUser({ email, password: "Demo-pass-123", email_confirm: true, user_metadata: { full_name: name } })).user;
  if (roles) ok(await db.from("user_roles").insert(roles.map((role) => ({ user_id: u.id, role }))));
  return u.id;
};
await mk("admin@demo.stembee", "Ayesha (Admin)", ["admin"]);
const parent = await mk("parent@demo.stembee", "Nadia Khan");
const kids = ok(await db.from("students").insert([{ full_name: "Zara Khan", grade: "Grade 5" }, { full_name: "Ali Khan", grade: "Grade 2" }]).select("id"));
ok(await db.from("parent_students").insert(kids.map((k) => ({ parent_id: parent, student_id: k.id, relationship: "mother" }))));
console.log("seeded");
