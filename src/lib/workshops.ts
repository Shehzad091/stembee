import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Workshop = Database["public"]["Tables"]["workshops"]["Row"];
export type WorkshopWithSeats = Workshop & { seatsLeft: number | null };

/** Workshops are run on Pakistan time; shown that way to everyone, as on the rest of the site. */
export const WORKSHOP_TIME_ZONE = "Asia/Karachi";

export type RegistrationState = "open" | "full" | "closed" | "cancelled";

/**
 * What the registration form should offer. "full" still accepts registrations,
 * which the database places on the waiting list.
 */
export const registrationState = (workshop: WorkshopWithSeats, now: Date = new Date()): RegistrationState => {
  if (workshop.status === "cancelled") return "cancelled";
  const closesAt = new Date(workshop.registration_closes_at ?? workshop.starts_at);
  if (workshop.status !== "published" || now >= closesAt) return "closed";
  if (workshop.seatsLeft === 0) return "full";
  return "open";
};

export const formatWorkshopDate = (workshop: Pick<Workshop, "starts_at">) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: WORKSHOP_TIME_ZONE,
  }).format(new Date(workshop.starts_at));

const formatTime = (date: Date) =>
  new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: WORKSHOP_TIME_ZONE })
    .format(date)
    .replace(/\s/g, " ");

export const formatWorkshopTime = (workshop: Pick<Workshop, "starts_at" | "duration_minutes">) => {
  const start = new Date(workshop.starts_at);
  if (!workshop.duration_minutes) return `${formatTime(start)} Pakistan Time`;
  const end = new Date(start.getTime() + workshop.duration_minutes * 60_000);
  return `${formatTime(start)} – ${formatTime(end)} Pakistan Time`;
};

export const formatAgeGroup = (workshop: Pick<Workshop, "age_min" | "age_max">) => {
  if (workshop.age_min != null && workshop.age_max != null) return `Ages ${workshop.age_min}–${workshop.age_max}`;
  if (workshop.age_min != null) return `Ages ${workshop.age_min}+`;
  if (workshop.age_max != null) return `Up to age ${workshop.age_max}`;
  return "All ages";
};

const withSeats = async (workshop: Workshop): Promise<WorkshopWithSeats> => {
  const { data, error } = await supabase.rpc("workshop_seats_left", { p_workshop_id: workshop.id });
  return { ...workshop, seatsLeft: error ? null : data };
};

export const fetchWorkshops = async (): Promise<WorkshopWithSeats[]> => {
  const { data, error } = await supabase.from("workshops").select("*").order("starts_at", { ascending: true });
  if (error) throw new Error(error.message);
  return Promise.all(data.map(withSeats));
};

export const fetchWorkshopBySlug = async (slug: string): Promise<WorkshopWithSeats | null> => {
  const { data, error } = await supabase.from("workshops").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? withSeats(data) : null;
};

export type WorkshopRegistrationInput = {
  workshopId: string;
  studentName: string;
  studentAge: number;
  studentGrade: string;
  city: string;
  country: string;
  codingExperience: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  guardianConsent: boolean;
};

export type WorkshopRegistrationResult = { id: string; status: "confirmed" | "waitlisted" };

export const registerForWorkshop = async (input: WorkshopRegistrationInput): Promise<WorkshopRegistrationResult> => {
  const { data, error } = await supabase.rpc("register_for_workshop", {
    p_workshop_id: input.workshopId,
    p_student_name: input.studentName,
    p_student_age: input.studentAge,
    p_student_grade: input.studentGrade,
    p_city: input.city,
    p_country: input.country,
    p_coding_experience: input.codingExperience,
    p_guardian_name: input.guardianName,
    p_guardian_email: input.guardianEmail,
    p_guardian_phone: input.guardianPhone,
    p_guardian_consent: input.guardianConsent,
  });
  if (error) throw new Error(error.message);

  const result = data as WorkshopRegistrationResult;
  // The confirmation email is best-effort: the registration is already saved.
  void sendNotification("workshop_registration", result.id);
  return result;
};

export type NotificationKind =
  | "trial_booking"
  | "workshop_registration"
  | "enrollment_requested"
  | "enrollment_activated"
  | "access_requested"
  | "access_approved";

/** Asks the server to send the confirmation email for a record. Never throws. */
export const sendNotification = async (kind: NotificationKind, id: string) => {
  try {
    await supabase.functions.invoke("notify", { body: { kind, id } });
  } catch (error) {
    console.error("Confirmation email could not be requested:", error);
  }
};
