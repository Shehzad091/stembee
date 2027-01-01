// Email wording for parent and admin notifications.
// Plain TypeScript with no runtime-specific APIs, so it is unit-tested in
// Vitest (tests/unit/emails.test.ts) and imported by the edge functions.

export type Email = { subject: string; html: string; text: string };

export const escapeHtml = (value: unknown): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * "Saturday, 24 Oct 2026, 2:00 PM" in the given IANA time zone. Built from
 * parts so the result is identical in every JavaScript runtime.
 */
export const formatDateTime = (iso: string, timeZone: string): string => {
  const format = (zone: string) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: zone,
    }).formatToParts(new Date(iso));
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
    return `${get("weekday")}, ${get("day")} ${get("month")} ${get("year")}, ${get("hour")}:${get("minute")} ${get("dayPeriod").toUpperCase()}`;
  };

  try {
    return format(timeZone);
  } catch {
    // Unknown time zone name: fall back to UTC rather than failing the email.
    return `${format("UTC")} UTC`;
  }
};

type Line = { label: string; value: string; href?: string };

const layout = (greeting: string, intro: string, lines: Line[], outro: string): { html: string; text: string } => {
  const rows = lines
    .map(({ label, value, href }) => {
      const shown = href
        ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(value)}</a>`
        : escapeHtml(value);
      return `<p><strong>${escapeHtml(label)}:</strong> ${shown}</p>`;
    })
    .join("\n    ");

  const html = `
  <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
    <p>${escapeHtml(greeting)}</p>
    <p>${escapeHtml(intro)}</p>
    ${rows}
    <p>${escapeHtml(outro)}</p>
    <p>Best regards,<br/>STEMbee Team</p>
  </div>`;

  const text = [
    greeting,
    "",
    intro,
    "",
    ...lines.map(({ label, value }) => `${label}: ${value}`),
    "",
    outro,
    "",
    "Best regards,",
    "STEMbee Team",
  ].join("\n");

  return { html, text };
};

const greet = (name: string) => (name.trim() ? `Dear ${name.trim()},` : "Dear Parent,");

export const trialBookingEmail = (booking: {
  parent_name: string;
  slot_start: string;
  time_zone: string;
  child_grade: string | null;
  zoomLink: string;
}): Email => {
  const lines: Line[] = [
    { label: "Date and time", value: `${formatDateTime(booking.slot_start, booking.time_zone)} (${booking.time_zone})` },
  ];
  if (booking.child_grade) lines.push({ label: "Grade", value: booking.child_grade });
  if (booking.zoomLink) lines.push({ label: "Zoom link", value: booking.zoomLink, href: booking.zoomLink });

  return {
    subject: "Your STEMbee trial class is booked",
    ...layout(
      greet(booking.parent_name),
      "Thank you for booking a free trial class with STEMbee.",
      lines,
      "We look forward to meeting you and your child.",
    ),
  };
};

export const workshopRegistrationEmail = (registration: {
  guardian_name: string;
  student_name: string;
  status: "confirmed" | "waitlisted" | "cancelled";
  workshop_title: string;
  workshop_starts_at: string;
  workshop_time_zone: string;
}): Email => {
  const waitlisted = registration.status === "waitlisted";
  const when = `${formatDateTime(registration.workshop_starts_at, registration.workshop_time_zone)} (${registration.workshop_time_zone})`;

  return {
    subject: waitlisted
      ? `You are on the waiting list: ${registration.workshop_title}`
      : `Your seat is confirmed: ${registration.workshop_title}`,
    ...layout(
      greet(registration.guardian_name),
      waitlisted
        ? "The workshop is full, so we have added your child to the waiting list. We will email you if a seat becomes free."
        : "Your child's seat is confirmed. We will send the joining details before the workshop.",
      [
        { label: "Workshop", value: registration.workshop_title },
        { label: "Student", value: registration.student_name },
        { label: "Date and time", value: when },
      ],
      "Thank you for registering with STEMbee.",
    ),
  };
};

export const enrollmentEmail = (enrollment: {
  parent_name: string;
  student_name: string;
  course_title: string;
  batch_name: string;
  event: "requested" | "activated";
}): Email => {
  const activated = enrollment.event === "activated";

  return {
    subject: activated
      ? `Enrollment confirmed: ${enrollment.course_title}`
      : `We received your enrollment request: ${enrollment.course_title}`,
    ...layout(
      greet(enrollment.parent_name),
      activated
        ? "Your child's enrollment is confirmed. The class schedule is in your STEMbee dashboard."
        : "We have received your enrollment request and will confirm it shortly.",
      [
        { label: "Student", value: enrollment.student_name },
        { label: "Course", value: enrollment.course_title },
        { label: "Batch", value: enrollment.batch_name },
      ],
      "Thank you for choosing STEMbee.",
    ),
  };
};

export const courseAccessEmail = (access: {
  parent_name: string;
  student_name: string;
  course_title: string;
  course_url: string;
  event: "requested" | "approved";
  instructions: string | null;
}): Email => {
  const approved = access.event === "approved";
  const lines: Line[] = [
    { label: "Student", value: access.student_name },
    { label: "Course", value: access.course_title },
  ];
  if (!approved && access.instructions) lines.push({ label: "How to pay", value: access.instructions });
  lines.push({ label: approved ? "Start learning" : "Course page", value: access.course_url, href: access.course_url });

  return {
    subject: approved
      ? `${access.course_title} is unlocked for ${access.student_name.split(" ")[0] || "your child"}`
      : `We received your request: ${access.course_title}`,
    ...layout(
      greet(access.parent_name),
      approved
        ? "Good news: the course is now unlocked. Your child can start learning straight away on STEMbee Learn."
        : "Thank you for your request. We will unlock the course as soon as your payment is confirmed.",
      lines,
      "Happy learning from the STEMbee team.",
    ),
  };
};
