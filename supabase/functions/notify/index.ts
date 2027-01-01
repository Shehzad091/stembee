// Sends the confirmation email for one record, once.
//
// The browser calls this after a booking, registration or enrollment request
// succeeds, passing only the record's kind and id. Everything in the email is
// read from the database with the service role, and it goes to the address
// stored on the record, so a caller cannot choose the recipient or the
// content. A record is claimed (its *_notified_at set) before sending, so
// calling again does nothing.
import { db } from "../_shared/supabase.ts";
import { corsHeaders, isUuid, json } from "../_shared/http.ts";
import {
  courseAccessEmail,
  type Email,
  enrollmentEmail,
  trialBookingEmail,
  workshopRegistrationEmail,
} from "../_shared/emails.ts";

const KINDS = [
  "trial_booking",
  "workshop_registration",
  "enrollment_requested",
  "enrollment_activated",
  "access_requested",
  "access_approved",
] as const;
type Kind = (typeof KINDS)[number];

const env = (name: string) => Deno.env.get(name) ?? "";

type Claim = { table: string; column: string; to: string; email: Email } | null;

// Marks the record as notified, only if it has not been already. Returns the
// record when this call won the claim, or null.
const claim = async (table: string, column: string, id: string, extra: Record<string, string> = {}) => {
  const rows = await db.update(
    table,
    { id: `eq.${id}`, [column]: "is.null", ...extra },
    { [column]: new Date().toISOString() },
  );
  return rows[0] ?? null;
};

const build = async (kind: Kind, id: string): Promise<Claim> => {
  if (kind === "trial_booking") {
    const row = await claim("trial_bookings", "notified_at", id);
    if (!row) return null;
    return {
      table: "trial_bookings",
      column: "notified_at",
      to: row.email,
      email: trialBookingEmail({
        parent_name: row.parent_name,
        slot_start: row.slot_start,
        time_zone: row.time_zone,
        child_grade: row.child_grade,
        zoomLink: env("ZOOM_LINK"),
      }),
    };
  }

  if (kind === "workshop_registration") {
    const row = await claim("workshop_registrations", "notified_at", id);
    if (!row) return null;
    const workshop = await db.selectOne("workshops", { id: `eq.${row.workshop_id}` }, "title,starts_at");
    return {
      table: "workshop_registrations",
      column: "notified_at",
      to: row.guardian_email,
      email: workshopRegistrationEmail({
        guardian_name: row.guardian_name,
        student_name: row.student_name,
        status: row.status,
        workshop_title: workshop?.title ?? "STEMbee workshop",
        workshop_starts_at: workshop?.starts_at ?? row.created_at,
        workshop_time_zone: env("DEFAULT_TIME_ZONE") || "Asia/Karachi",
      }),
    };
  }

  if (kind === "access_requested" || kind === "access_approved") {
    const approved = kind === "access_approved";
    const column = approved ? "approval_notified_at" : "request_notified_at";
    const row = await claim("course_access", column, id, approved ? { status: "eq.active" } : {});
    if (!row) return null;
    const [student, course, parent] = await Promise.all([
      db.selectOne("students", { id: `eq.${row.student_id}` }, "full_name"),
      db.selectOne("courses", { id: `eq.${row.course_id}` }, "title,slug,access_instructions"),
      row.requested_by ? db.selectOne("profiles", { id: `eq.${row.requested_by}` }, "full_name,email") : null,
    ]);
    const learnUrl = env("LEARN_URL") || "https://learn.thestembee.com";
    return {
      table: "course_access",
      column,
      to: parent?.email ?? "",
      email: courseAccessEmail({
        parent_name: parent?.full_name ?? "",
        student_name: student?.full_name ?? "",
        course_title: course?.title ?? "STEMbee course",
        course_url: `${learnUrl}/courses/${course?.slug ?? ""}`,
        event: approved ? "approved" : "requested",
        instructions: course?.access_instructions ?? null,
      }),
    };
  }

  const activated = kind === "enrollment_activated";
  const column = activated ? "approval_notified_at" : "request_notified_at";
  const row = await claim("enrollments", column, id, activated ? { status: "eq.active" } : {});
  if (!row) return null;

  const [student, batch, parent] = await Promise.all([
    db.selectOne("students", { id: `eq.${row.student_id}` }, "full_name"),
    db.selectOne("batches", { id: `eq.${row.batch_id}` }, "name,courses(title)"),
    row.requested_by ? db.selectOne("profiles", { id: `eq.${row.requested_by}` }, "full_name,email") : null,
  ]);

  return {
    table: "enrollments",
    column,
    to: parent?.email ?? "",
    email: enrollmentEmail({
      parent_name: parent?.full_name ?? "",
      student_name: student?.full_name ?? "",
      course_title: batch?.courses?.title ?? "STEMbee course",
      batch_name: batch?.name ?? "",
      event: activated ? "activated" : "requested",
    }),
  };
};

const send = async (to: string, email: Email) => {
  const response = await fetch(env("RESEND_API_URL") || "https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `${env("FROM_NAME") || "STEMbee"} <${env("FROM_EMAIL")}>`,
      to: [to],
      subject: email.subject,
      html: email.html,
      text: email.text,
    }),
  });
  if (!response.ok) throw new Error(`Email provider answered ${response.status}`);
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { sent: false, reason: "Method not allowed" });

  let body: { kind?: unknown; id?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { sent: false, reason: "Invalid request" });
  }
  const kind = body.kind as Kind;
  if (!KINDS.includes(kind) || !isUuid(body.id)) return json(400, { sent: false, reason: "Invalid request" });

  // Without a mail provider nothing is claimed, so the email can still be sent once one is configured.
  if (!env("RESEND_API_KEY") || !env("FROM_EMAIL")) {
    return json(200, { sent: false, reason: "Email is not configured" });
  }

  let claimed: Claim;
  try {
    claimed = await build(kind, body.id);
  } catch (error) {
    console.error("notify: could not read the record", error);
    return json(500, { sent: false, reason: "Could not read the record" });
  }
  // Deliberately the same answer for "already sent" and "no such record".
  if (!claimed) return json(200, { sent: false, reason: "Nothing to send" });

  try {
    if (claimed.to) await send(claimed.to, claimed.email);
  } catch (error) {
    console.error("notify: sending failed", error);
    await db.update(claimed.table, { id: `eq.${body.id}` }, { [claimed.column]: null });
    return json(502, { sent: false, reason: "The email could not be sent" });
  }

  // The admin copy is best-effort: the parent already has their confirmation.
  const adminEmail = env("ADMIN_NOTIFY_EMAIL");
  if (adminEmail) {
    try {
      await send(adminEmail, { ...claimed.email, subject: `[STEMbee admin] ${claimed.email.subject}` });
    } catch (error) {
      console.error("notify: admin copy failed", error);
    }
  }

  return json(200, { sent: true });
});
