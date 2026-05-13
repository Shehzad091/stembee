const EMAIL_PROVIDER = (process.env.EMAIL_PROVIDER ?? "").toLowerCase();
const RESEND_API_KEY = process.env.RESEND_API_KEY ?? "";
const FROM_EMAIL = process.env.FROM_EMAIL ?? "";
const FROM_NAME = process.env.FROM_NAME ?? "STEMbee";
const ADMIN_BOOKING_EMAIL = process.env.ADMIN_BOOKING_EMAIL ?? "";
const ZOOM_LINK = process.env.ZOOM_LINK ?? "https://zoom.us/j/1234567890?pwd=example";
const BOOKING_EMAIL_SUBJECT = process.env.BOOKING_EMAIL_SUBJECT ?? "STEMbee Demo Booking Confirmation";

const formatDateLabel = (dateValue) => {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);
  return date.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });
};

const bookingHtml = ({ date, timeSlot, zoomLink }) => `
  <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.6;">
    <p>Dear Parent,</p>
    <p>Thank you for booking a demo session with STEMbee.</p>
    <p><strong>Date:</strong> ${formatDateLabel(date)}</p>
    <p><strong>Time:</strong> ${timeSlot}</p>
    <p><strong>Zoom Link:</strong> <a href="${zoomLink}" target="_blank" rel="noopener noreferrer">${zoomLink}</a></p>
    <p>We look forward to meeting you and your child.</p>
    <p>Best regards,<br/>STEMbee Team</p>
  </div>
`;

const bookingText = ({ date, timeSlot, zoomLink }) =>
  [
    "Dear Parent,",
    "",
    "Thank you for booking a demo session with STEMbee.",
    "",
    `Date: ${formatDateLabel(date)}`,
    `Time: ${timeSlot}`,
    `Zoom Link: ${zoomLink}`,
    "",
    "We look forward to meeting you and your child.",
    "",
    "Best regards,",
    "STEMbee Team"
  ].join("\n");

const sendResendEmail = async ({ to, subject, html, text }) => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text
    })
  });

  if (!response.ok) {
    const body = await response.text();
    console.error("Resend request failed", {
      status: response.status,
      statusText: response.statusText,
      body
    });
    if (response.status === 401) {
      throw new Error(`Resend error (401): invalid API key`);
    }
    throw new Error(`Resend error (${response.status}): ${body}`);
  }
};

export const sendTrialBookingEmails = async (booking) => {
  const payload = {
    ...booking,
    zoomLink: ZOOM_LINK
  };

  if (EMAIL_PROVIDER !== "resend") {
    return {
      success: false,
      skipped: true,
      reason: "EMAIL_PROVIDER is not configured to 'resend'"
    };
  }

  if (!RESEND_API_KEY || !FROM_EMAIL) {
    return {
      success: false,
      skipped: true,
      reason: "RESEND_API_KEY or FROM_EMAIL is missing"
    };
  }

  const subject = BOOKING_EMAIL_SUBJECT;
  const html = bookingHtml(payload);
  const text = bookingText(payload);

  try {
    await sendResendEmail({
      to: payload.email,
      subject,
      html,
      text
    });

    if (ADMIN_BOOKING_EMAIL) {
      await sendResendEmail({
        to: ADMIN_BOOKING_EMAIL,
        subject: `New Trial Booking - ${payload.name}`,
        html,
        text
      });
    }

    return { success: true, zoomLink: ZOOM_LINK };
  } catch (error) {
    return {
      success: false,
      skipped: false,
      reason: error instanceof Error ? error.message : String(error)
    };
  }
};

export const getDefaultZoomLink = () => ZOOM_LINK;
