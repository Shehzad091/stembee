import crypto from "node:crypto";

const TOKEN_SECRET = process.env.STUDENT_AUTH_SECRET ?? "change-this-student-auth-secret";
const TOKEN_TTL_SECONDS = 60 * 60 * 24;

const toBase64Url = (input) => Buffer.from(input).toString("base64url");
const fromBase64Url = (input) => Buffer.from(input, "base64url").toString("utf8");

const sign = (payloadSegment) =>
  crypto.createHmac("sha256", TOKEN_SECRET).update(payloadSegment).digest("base64url");

export const createStudentToken = (studentId) => {
  const payload = {
    studentId,
    exp: Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS
  };
  const payloadSegment = toBase64Url(JSON.stringify(payload));
  const signature = sign(payloadSegment);
  return `${payloadSegment}.${signature}`;
};

export const verifyStudentToken = (token) => {
  if (!token || !token.includes(".")) return null;
  const [payloadSegment, signature] = token.split(".");
  if (!payloadSegment || !signature) return null;

  const expectedSignature = sign(payloadSegment);
  if (signature.length !== expectedSignature.length) return null;
  const isValidSignature = crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
  if (!isValidSignature) return null;

  try {
    const payload = JSON.parse(fromBase64Url(payloadSegment));
    if (!payload.studentId || !payload.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
};
