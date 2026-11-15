import { describe, expect, it } from "vitest";
import {
  enrollmentEmail,
  escapeHtml,
  formatDateTime,
  trialBookingEmail,
  workshopRegistrationEmail,
} from "../../supabase/functions/_shared/emails";

describe("email wording", () => {
  it("escapes HTML special characters", () => {
    expect(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; &#39;Jerry&#39;&lt;/a&gt;",
    );
    expect(escapeHtml(null)).toBe("");
  });

  it("formats a time in the requested time zone, and falls back to UTC for an unknown one", () => {
    expect(formatDateTime("2026-10-24T09:00:00Z", "Asia/Karachi")).toBe("Saturday, 24 Oct 2026, 2:00 PM");
    expect(formatDateTime("2026-10-24T09:00:00Z", "Not/AZone")).toBe("Saturday, 24 Oct 2026, 9:00 AM UTC");
  });

  it("writes a trial booking confirmation with the Zoom link", () => {
    const email = trialBookingEmail({
      parent_name: "Sara",
      slot_start: "2026-10-24T09:00:00Z",
      time_zone: "Asia/Karachi",
      child_grade: "Grade 4",
      zoomLink: "https://zoom.example/j/1",
    });
    expect(email.subject).toBe("Your STEMbee trial class is booked");
    expect(email.text).toContain("Dear Sara,");
    expect(email.text).toContain("Grade: Grade 4");
    expect(email.html).toContain('<a href="https://zoom.example/j/1"');
  });

  it("leaves out the Zoom line when no link is configured", () => {
    const email = trialBookingEmail({
      parent_name: "",
      slot_start: "2026-10-24T09:00:00Z",
      time_zone: "UTC",
      child_grade: null,
      zoomLink: "",
    });
    expect(email.text).toContain("Dear Parent,");
    expect(email.text).not.toContain("Zoom");
    expect(email.text).not.toContain("Grade:");
  });

  it("words a waitlisted workshop registration differently from a confirmed one", () => {
    const base = {
      guardian_name: "Omar",
      student_name: "Zara",
      workshop_title: "AI for Kids",
      workshop_starts_at: "2026-10-24T09:00:00Z",
      workshop_time_zone: "Asia/Karachi",
    };
    expect(workshopRegistrationEmail({ ...base, status: "confirmed" }).subject).toBe("Your seat is confirmed: AI for Kids");
    const waitlisted = workshopRegistrationEmail({ ...base, status: "waitlisted" });
    expect(waitlisted.subject).toBe("You are on the waiting list: AI for Kids");
    expect(waitlisted.text).toContain("waiting list");
  });

  it("words an enrollment request differently from an approval", () => {
    const base = { parent_name: "Omar", student_name: "Zara", course_title: "Scratch Basics", batch_name: "Weekend" };
    expect(enrollmentEmail({ ...base, event: "requested" }).subject).toBe("We received your enrollment request: Scratch Basics");
    expect(enrollmentEmail({ ...base, event: "activated" }).subject).toBe("Enrollment confirmed: Scratch Basics");
  });
});
