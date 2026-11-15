import { supabase } from "@/integrations/supabase/client";

export type TrialSettings = {
  slotCapacity: number;
  /** Slot start times as "HH:MM" in UTC. */
  slotTimesUtc: string[];
  minNoticeHours: number;
  maxDaysAhead: number;
};

/** Used only if the settings cannot be loaded; the database still has the final say. */
export const DEFAULT_TRIAL_SETTINGS: TrialSettings = {
  slotCapacity: 3,
  slotTimesUtc: ["13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00"],
  minNoticeHours: 3,
  maxDaysAhead: 3,
};

export type TrialSlot = {
  /** The exact start of the class, as an ISO timestamp. This is what gets booked. */
  startsAt: string;
  /** The start time as shown to the visitor, in their chosen time zone. */
  time: string;
  available: boolean;
  /** Why the slot cannot be chosen, when it cannot. */
  reason?: "full" | "too-soon" | "too-far";
};

const dateKeyIn = (instant: Date, timeZone: string) =>
  new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone }).format(instant);

const localDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/**
 * The instant of a UTC slot time on the calendar day the visitor picked.
 * A 17:00 UTC slot is already "tomorrow" in Sydney, so the UTC day is chosen
 * to make the class fall on the picked day in the visitor's time zone.
 */
export const slotInstant = (pickedDay: Date, timeUtc: string, timeZone: string): Date => {
  const [hour, minute] = timeUtc.split(":").map(Number);
  const wanted = localDateKey(pickedDay);
  const candidates = [0, -1, 1].map(
    (offset) => new Date(Date.UTC(pickedDay.getFullYear(), pickedDay.getMonth(), pickedDay.getDate() + offset, hour, minute)),
  );
  return candidates.find((candidate) => dateKeyIn(candidate, timeZone) === wanted) ?? candidates[0];
};

export const buildSlots = (options: {
  day: Date;
  timeZone: string;
  settings: TrialSettings;
  /** Bookings already taken, keyed by slot start in epoch milliseconds. */
  booked: Map<number, number>;
  now?: Date;
}): TrialSlot[] => {
  const { day, timeZone, settings, booked } = options;
  const now = (options.now ?? new Date()).getTime();
  const earliest = now + settings.minNoticeHours * 3_600_000;
  const latest = now + settings.maxDaysAhead * 86_400_000;

  const seen = new Set<string>();
  const slots: TrialSlot[] = [];

  for (const timeUtc of settings.slotTimesUtc) {
    const instant = slotInstant(day, timeUtc, timeZone);
    const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true, timeZone })
      .format(instant)
      .replace(/\s/g, " ");
    if (seen.has(time)) continue;
    seen.add(time);

    const reason =
      instant.getTime() < earliest
        ? "too-soon"
        : instant.getTime() > latest
          ? "too-far"
          : (booked.get(instant.getTime()) ?? 0) >= settings.slotCapacity
            ? "full"
            : undefined;

    slots.push({ startsAt: instant.toISOString(), time, available: !reason, reason });
  }

  return slots;
};

export const fetchTrialSettings = async (): Promise<TrialSettings> => {
  const { data, error } = await supabase.from("trial_settings").select("*").maybeSingle();
  if (error || !data) return DEFAULT_TRIAL_SETTINGS;
  return {
    slotCapacity: data.slot_capacity,
    slotTimesUtc: data.slot_times_utc.map((time) => time.slice(0, 5)),
    minNoticeHours: data.min_notice_hours,
    maxDaysAhead: data.max_days_ahead,
  };
};

export const fetchBookedCounts = async (): Promise<Map<number, number>> => {
  const { data, error } = await supabase.rpc("trial_slot_availability");
  const counts = new Map<number, number>();
  if (error || !data) return counts;
  for (const row of data) counts.set(new Date(row.slot_start).getTime(), row.booked);
  return counts;
};

export const bookTrial = async (input: {
  name: string;
  email: string;
  phone: string;
  grade: string;
  slotStart: string;
  timeZone: string;
}): Promise<{ id: string }> => {
  const { data, error } = await supabase.rpc("book_trial", {
    p_parent_name: input.name,
    p_email: input.email,
    p_phone: input.phone,
    p_slot_start: input.slotStart,
    p_child_grade: input.grade,
    p_time_zone: input.timeZone,
  });
  if (error) throw new Error(error.message);
  return data as { id: string };
};
