import "dotenv/config";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL;
const FROM_NAME = process.env.FROM_NAME || "STEMbee";
const ADMIN_BOOKING_EMAIL = process.env.ADMIN_BOOKING_EMAIL;

if (!RESEND_API_KEY || !FROM_EMAIL || !ADMIN_BOOKING_EMAIL) {
  console.error("Missing required environment variables. Please set RESEND_API_KEY, FROM_EMAIL, and ADMIN_BOOKING_EMAIL in .env.");
  process.exit(1);
}

const payload = {
  from: `${FROM_NAME} <${FROM_EMAIL}>`,
  to: [ADMIN_BOOKING_EMAIL],
  subject: "Resend API Test - STEMbee",
  html: `<p>This is a direct Resend API test from STEMbee.</p><p>If you see this email, the API key and sender are working.</p>`,
  text: "This is a direct Resend API test from STEMbee. If you see this email, the API key and sender are working."
};

console.log("Sending Resend test email with:", {
  from: payload.from,
  to: payload.to,
  subject: payload.subject,
  apiKeySet: !!RESEND_API_KEY
});

const run = async () => {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const body = await response.text();
  console.log("Resend status:", response.status, response.statusText);
  console.log("Response body:", body);
  if (!response.ok) {
    process.exit(1);
  }
};

run().catch((error) => {
  console.error("Resend test failed:", error);
  process.exit(1);
});
