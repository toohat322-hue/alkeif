import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addDaysISO,
  resolveReservationInstant,
  dayNameForDateString,
  getAvailableSlotsForDate,
  getBookableSlotsForDate,
  isRestaurantOpenOnDate,
  isValidDateString,
  isValidSlotForDate,
  isWithinBookingWindow,
  maxBookableDateISO,
  meetsLeadTime,
  vegasTodayISO,
} from "@/lib/reservations";
import { site } from "@/content/site";

// Dates used below (2026): Dec 7 = Monday, Dec 11 = Friday, Dec 13 = Sunday.

describe("date parsing", () => {
  it("reads the weekday of the picked date, with no timezone shift", () => {
    expect(dayNameForDateString("2026-12-07")).toBe("Monday");
    expect(dayNameForDateString("2026-12-13")).toBe("Sunday");
  });

  it("rejects impossible or malformed dates", () => {
    expect(isValidDateString("2026-02-30")).toBe(false);
    expect(isValidDateString("2026-13-01")).toBe(false);
    expect(isValidDateString("12/07/2026")).toBe(false);
    expect(isValidDateString("2028-02-29")).toBe(true); // leap year
  });

  it("is open every day of the current schedule", () => {
    for (let d = 7; d <= 13; d++) {
      expect(isRestaurantOpenOnDate(`2026-12-${String(d).padStart(2, "0")}`)).toBe(true);
    }
  });

  it("adds days across month/year boundaries", () => {
    expect(addDaysISO("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDaysISO("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("slot generation", () => {
  it("Monday runs 6:00 PM to a last seating of 12:30 AM (closes 1 AM)", () => {
    const values = getAvailableSlotsForDate("2026-12-07").map((s) => s.value);
    expect(values[0]).toBe("18:00");
    expect(values.at(-1)).toBe("00:30");
    expect(values).toHaveLength(14); // 18:00 … 00:30, every 30 min
  });

  it("Friday also closes at 1 AM (last seating 12:30 AM)", () => {
    const values = getAvailableSlotsForDate("2026-12-11").map((s) => s.value);
    expect(values[0]).toBe("18:00");
    expect(values.at(-1)).toBe("00:30");
  });

  it("Saturday runs 6:00 PM to a last seating of 1:30 AM (closes 2 AM)", () => {
    const values = getAvailableSlotsForDate("2026-12-12").map((s) => s.value);
    expect(values[0]).toBe("18:00");
    expect(values.at(-1)).toBe("01:30");
  });

  it("Sunday is a single evening service, unlabeled", () => {
    const slots = getAvailableSlotsForDate("2026-12-13");
    expect(slots[0].value).toBe("18:00");
    expect(slots.at(-1)?.value).toBe("00:30");
    expect(slots.every((s) => s.period === undefined)).toBe(true);
  });

  it("validates a time against that date's real slots", () => {
    expect(isValidSlotForDate("2026-12-07", "00:30")).toBe(true); // Monday, post-midnight
    expect(isValidSlotForDate("2026-12-07", "17:30")).toBe(false); // before opening
    expect(isValidSlotForDate("2026-12-11", "01:30")).toBe(false); // Friday closes at 1 AM
    expect(isValidSlotForDate("2026-12-12", "01:30")).toBe(true); // Saturday runs to 2 AM
  });
});

describe("lead time and booking window", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-07T23:00:00Z")); // Mon 15:00 PST
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("knows today's date in Las Vegas", () => {
    expect(vegasTodayISO()).toBe("2026-12-07");
  });

  it(`requires ${site.reservations.leadTimeMinutesMinimum} minutes' notice`, () => {
    // 15:00 now, 90-minute minimum: 18:00 is 180 min away, fine; 16:00 isn't.
    expect(meetsLeadTime("2026-12-07", "18:00")).toBe(true);
    expect(meetsLeadTime("2026-12-07", "16:00")).toBe(false);
    // Yesterday is in the past.
    expect(meetsLeadTime("2026-12-06", "18:00")).toBe(false);
  });

  it("treats a post-midnight slot as the next calendar morning", () => {
    // Monday's 00:30 slot is really Tuesday 00:30 — 9.5 hours away, not in the past.
    expect(meetsLeadTime("2026-12-07", "00:30")).toBe(true);
  });

  it("drops today's slots that are inside the lead-time window", () => {
    vi.setSystemTime(new Date("2026-12-08T02:00:00Z")); // Mon 18:00 PST
    const values = getBookableSlotsForDate("2026-12-07").map((s) => s.value);
    expect(values[0]).toBe("19:30"); // 18:00 + 90 min
    expect(values).not.toContain("19:00");
  });

  it(`accepts dates up to ${site.reservations.maxAdvanceDays} days ahead`, () => {
    expect(maxBookableDateISO()).toBe(addDaysISO("2026-12-07", site.reservations.maxAdvanceDays));
    expect(isWithinBookingWindow(maxBookableDateISO())).toBe(true);
    expect(isWithinBookingWindow(addDaysISO(maxBookableDateISO(), 1))).toBe(false);
  });
});

describe("Las Vegas calendar exports", () => {
  it("preserves Pacific winter and summer offsets for traveling guests", () => {
    expect(resolveReservationInstant("2026-12-07", "19:00").toISOString()).toBe("2026-12-08T03:00:00.000Z");
    expect(resolveReservationInstant("2026-07-07", "19:00").toISOString()).toBe("2026-07-08T02:00:00.000Z");
  });
  it("rolls service dates across midnight and the year boundary", () => {
    expect(resolveReservationInstant("2026-12-31", "00:30").toISOString()).toBe("2027-01-01T08:30:00.000Z");
  });
});
