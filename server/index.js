import "dotenv/config";
import http from "node:http";
import { URL } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { getDefaultZoomLink, sendTrialBookingEmails } from "./services/email.js";

/* ================= ENV VALIDATION ================= */

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error("❌ Missing Supabase environment variables.");
  process.exit(1);
}

/* ================= CONFIG ================= */

const PORT = Number(process.env.PORT) || 4000;

console.log("✅ Server ENV loaded:", {
  SUPABASE_URL: process.env.SUPABASE_URL ? "set" : "missing",
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? "set" : "missing",
  EMAIL_PROVIDER: process.env.EMAIL_PROVIDER || "missing",
  RESEND_API_KEY: process.env.RESEND_API_KEY ? `set (${process.env.RESEND_API_KEY.slice(0, 4)}…${process.env.RESEND_API_KEY.slice(-4)})` : "missing",
  FROM_EMAIL: process.env.FROM_EMAIL || "missing"
});

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

/* ================= HELPERS ================= */

const sendJson = (res, statusCode, data) => {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type,Authorization"
  });
  res.end(JSON.stringify(data));
};

const readRequestBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error("Payload too large"));
    });

    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });

/* ================= SERVER ================= */

const server = http.createServer(async (req, res) => {
  const method = req.method ?? "GET";
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  const path = url.pathname;

  /* ================= CORS ================= */
  if (method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  /* ================= HEALTH CHECK ================= */
  if (method === "GET" && path === "/api/health") {
    sendJson(res, 200, { ok: true, service: "STEMbee API" });
    return;
  }

  /* ================= BOOK FREE TRIAL ================= */
  if (method === "POST" && path === "/api/book-demo") {
    try {
      const body = await readRequestBody(req);

      const booking = {
        id: `bk-${Date.now()}`,
        name: String(body?.name ?? "").trim(),
        email: String(body?.email ?? "").trim().toLowerCase(),
        phone: String(body?.phone ?? "").trim(),
        grade: String(body?.grade ?? "").trim(),
        date: String(body?.date ?? "").trim(),
        time_slot: String(body?.timeSlot ?? "").trim(),
        time_zone: String(body?.timeZone ?? "").trim() || "UTC",
        zoom_link: getDefaultZoomLink(),
        created_at: new Date().toISOString()
      };

      /* ---- VALIDATION ---- */
      if (!booking.name || !booking.email || !booking.phone ||
          !booking.grade || !booking.date || !booking.time_slot) {
        sendJson(res, 400, { message: "All fields are required." });
        return;
      }

      /* ---- SLOT CAPACITY CHECK ---- */
      const { data: existing, error: fetchError } = await supabase
        .from("trial_bookings")
        .select("id")
        .eq("date", booking.date)
        .eq("time_slot", booking.time_slot);

      if (fetchError) throw new Error(fetchError.message);

      const MAX_CAPACITY = 3;

      if (existing.length >= MAX_CAPACITY) {
        sendJson(res, 400, { message: "This slot is fully booked." });
        return;
      }

      /* ---- INSERT BOOKING ---- */
      const { error: insertError } = await supabase
        .from("trial_bookings")
        .insert([booking]);

      if (insertError) throw new Error(insertError.message);

      /* ---- SEND EMAILS ---- */
      const emailStatus = await sendTrialBookingEmails(booking);

      sendJson(res, 201, {
        success: true,
        booking,
        email: emailStatus
      });

    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error instanceof Error ? error.message : "Booking failed"
      });
    }
    return;
  }

  /* ================= BOOK TRIAL (Frontend Route) ================= */
  if (method === "POST" && path === "/api/bookings/trial") {
    try {
      const body = await readRequestBody(req);

      const booking = {
        id: `bk-${Date.now()}`,
        name: String(body?.name ?? "").trim(),
        email: String(body?.email ?? "").trim().toLowerCase(),
        phone: String(body?.phone ?? "").trim(),
        grade: String(body?.grade ?? "").trim(),
        date: String(body?.date ?? "").trim(),
        time_slot: String(body?.timeSlot ?? "").trim(),
        time_zone: String(body?.timeZone ?? "").trim() || "UTC",
        zoom_link: getDefaultZoomLink(),
        created_at: new Date().toISOString()
      };

      /* ---- VALIDATION ---- */
      if (!booking.name || !booking.email || !booking.phone ||
          !booking.grade || !booking.date || !booking.time_slot) {
        sendJson(res, 400, { message: "All fields are required." });
        return;
      }

      /* ---- SLOT CAPACITY CHECK ---- */
      const { data: existing, error: fetchError } = await supabase
        .from("trial_bookings")
        .select("id")
        .eq("date", booking.date)
        .eq("time_slot", booking.time_slot);

      if (fetchError) throw new Error(fetchError.message);

      const MAX_CAPACITY = 3;

      if (existing.length >= MAX_CAPACITY) {
        sendJson(res, 400, { message: "This slot is fully booked." });
        return;
      }

      /* ---- INSERT BOOKING ---- */
      const { error: insertError } = await supabase
        .from("trial_bookings")
        .insert([booking]);

      if (insertError) throw new Error(insertError.message);

      /* ---- SEND EMAILS ---- */
      const emailStatus = await sendTrialBookingEmails(booking);

      sendJson(res, 201, {
        success: true,
        booking,
        email: emailStatus
      });

    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error instanceof Error ? error.message : "Booking failed"
      });
    }
    return;
  }

  /* ================= ADMIN: GET ALL BOOKINGS ================= */
  if (method === "GET" && path === "/api/admin/bookings") {
    try {
      const { data, error } = await supabase
        .from("trial_bookings")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw new Error(error.message);

      sendJson(res, 200, { success: true, bookings: data });

    } catch (error) {
      sendJson(res, 500, {
        success: false,
        message: error instanceof Error ? error.message : "Failed to fetch bookings"
      });
    }
    return;
  }

  /* ================= 404 ================= */
  sendJson(res, 404, { message: "Route not found" });
});

/* ================= START SERVER ================= */

server.listen(PORT, () => {
  console.log(`🚀 STEMbee API running on http://localhost:${PORT}`);
});
