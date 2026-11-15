import { describe, expect, it } from "vitest";
import { buildSlots, DEFAULT_TRIAL_SETTINGS, slotInstant } from "@/lib/trialSlots";

const settings = DEFAULT_TRIAL_SETTINGS;
// The visitor picked 20 May 2026 on the calendar.
const day = new Date(2026, 4, 20);

describe("slotInstant", () => {
  it("keeps the class on the picked day in Pakistan", () => {
    expect(slotInstant(day, "13:00", "Asia/Karachi").toISOString()).toBe("2026-05-20T13:00:00.000Z"); // 6 PM PKT
  });

  it("moves to the previous UTC day when the slot would land on the next local day", () => {
    // 17:00 UTC on the 20th is 3 AM on the 21st in Sydney, so the 20th's class is 17:00 UTC on the 19th.
    expect(slotInstant(day, "17:00", "Australia/Sydney").toISOString()).toBe("2026-05-19T17:00:00.000Z");
  });

  it("keeps the same UTC day for a zone behind UTC", () => {
    expect(slotInstant(day, "13:00", "America/New_York").toISOString()).toBe("2026-05-20T13:00:00.000Z"); // 9 AM EDT
  });
});

describe("buildSlots", () => {
  const now = new Date("2026-05-19T06:00:00Z");
  const build = (booked = new Map<number, number>(), at = now) =>
    buildSlots({ day, timeZone: "Asia/Karachi", settings, booked, now: at });

  it("lists every slot time in the visitor's time zone", () => {
    const slots = build();
    expect(slots).toHaveLength(9);
    expect(slots[0]).toMatchObject({ time: "6:00 PM", startsAt: "2026-05-20T13:00:00.000Z", available: true });
    expect(slots[8].time).toBe("10:00 PM");
  });

  it("marks a slot full once it reaches capacity, and not before", () => {
    const booked = new Map([
      [Date.parse("2026-05-20T13:00:00Z"), 3],
      [Date.parse("2026-05-20T13:30:00Z"), 2],
    ]);
    const slots = build(booked);
    expect(slots[0]).toMatchObject({ available: false, reason: "full" });
    expect(slots[1]).toMatchObject({ available: true });
  });

  it("closes slots inside the notice period", () => {
    // 11:30 UTC: the 13:00 and 13:30 and 14:00 slots are less than 3 hours away; 14:30 is exactly 3 hours away.
    const slots = build(new Map(), new Date("2026-05-20T11:30:00Z"));
    expect(slots.slice(0, 3).every((slot) => slot.reason === "too-soon")).toBe(true);
    expect(slots[3].available).toBe(true);
  });

  it("closes slots that are further ahead than bookings open", () => {
    const slots = build(new Map(), new Date("2026-05-15T06:00:00Z"));
    expect(slots.every((slot) => slot.reason === "too-far")).toBe(true);
  });
});
