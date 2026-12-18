import { site } from "@/content/site";
import { closeMinutesExtended, minutesOfTime, nowInVegas, TIMEZONE, type DayHours } from "@/lib/hours";
import type { Locale } from "@/i18n/config";

/**
 * Single source of truth for "which reservation times are actually bookable"
 * — read by both ReservationForm (to render the time <select>) and the
 * reservations API route (to reject anything the client didn't, or
 * couldn't, enforce). Built entirely from site.hours / site.reservations,
 * so a change to the restaurant's schedule never has to be duplicated into a
 * hardcoded slot list again.
 */

export interface TimeSlot {
  /** 24h "HH:MM", suitable for a <select> value and the API payload. Always
   *  wrapped to a real 0-23 hour even for a slot past midnight (a Monday
   *  17:00->01:00 service's last slot is value "00:30", not "24:30"). */
  value: string;
  /** "6:00 PM", for display. */
  label: string;
  /** Which of that date's service periods this slot belongs to ("Brunch",
   *  "Dinner"…) — only set when the date has more than one *labeled* period
   *  (currently just Sunday), so the UI can group slots under that period's
   *  own heading instead of one flat list. */
  period?: string;
}

const MINUTES_PER_DAY = 24 * 60;
const SLOT_INTERVAL_MINUTES = site.reservations.slotMinutes;
// The last bookable slot must start early enough to be worth seating before
// close. 30 minutes reproduces the site's original Tue–Thu/Sun cutoffs
// exactly (e.g. a 22:00 close still offers a 21:30 slot, unchanged), while
// correctly *extending* Friday/Saturday's slots later than before, since
// those two nights close later than the rest of the week.
const LAST_SEATING_BUFFER_MINUTES = site.reservations.lastSeatingBufferMinutes;

function valueOf(extendedMinutes: number): string {
  const wrapped = extendedMinutes % MINUTES_PER_DAY;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

function labelOf(extendedMinutes: number, locale: Locale): string {
  const h24 = Math.floor(extendedMinutes / 60) % 24;
  const m = extendedMinutes % 60;
  const isPm = h24 >= 12;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const minuteStr = m.toString().padStart(2, "0");
  void locale; // English-only; kept for a stable signature.
  return `${h12}:${minuteStr} ${isPm ? "PM" : "AM"}`;
}

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Reads a "YYYY-MM-DD" string (as produced by <input type="date">) as a
 * plain calendar date — no timezone conversion — so the day-of-week lookup
 * matches the date the guest actually picked, regardless of server/browser
 * timezone.
 */
export function dayNameForDateString(dateStr: string): string | null {
  const match = DATE_RE.exec(dateStr);
  if (!match) return null;
  const [, y, mo, d] = match;
  const date = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d)));
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
}

export function isValidDateString(dateStr: string): boolean {
  if (!DATE_RE.test(dateStr)) return false;
  const [, y, mo, d] = DATE_RE.exec(dateStr)!;
  const date = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d)));
  return (
    date.getUTCFullYear() === Number(y) &&
    date.getUTCMonth() === Number(mo) - 1 &&
    date.getUTCDate() === Number(d)
  );
}

export function hoursForDate(dateStr: string): DayHours | null {
  const dayName = dayNameForDateString(dateStr);
  if (!dayName) return null;
  return site.hours.find((h) => h.day === dayName) ?? null;
}

export function isRestaurantOpenOnDate(dateStr: string): boolean {
  const hours = hoursForDate(dateStr);
  return !!hours && hours.periods.length > 0;
}

/** All bookable slots for a given date, across every one of that day's
 *  service periods (e.g. Sunday's brunch and dinner both contribute slots),
 *  in chronological order. Empty on a closed day. `locale` only affects
 *  `.label` — server-side validation callers that never read the label can
 *  omit it. */
export function getAvailableSlotsForDate(dateStr: string, locale: Locale = "en"): TimeSlot[] {
  const hours = hoursForDate(dateStr);
  if (!hours) return [];

  // Only worth labeling a slot with its period when the day actually has more
  // than one (Sunday's brunch + dinner) — a single-period day's slots stay
  // unlabeled so the UI renders them as one flat list, not a group of one.
  const multiplePeriods = hours.periods.length > 1;
  const slots: TimeSlot[] = [];
  for (const period of hours.periods) {
    const openMin = minutesOfTime(period.open);
    const lastSlotMin = closeMinutesExtended(period) - LAST_SEATING_BUFFER_MINUTES;
    const periodLabel = multiplePeriods ? period.label?.[locale] : undefined;
    for (let m = openMin; m <= lastSlotMin; m += SLOT_INTERVAL_MINUTES) {
      slots.push({ value: valueOf(m), label: labelOf(m, locale), period: periodLabel });
    }
  }
  return slots;
}

/** Of that date's slots, only the ones a reservation could still actually be
 *  made for right now — i.e. that also clear the restaurant's lead-time
 *  requirement. For any date beyond today this is normally identical to
 *  `getAvailableSlotsForDate`; for today it trims the early slots that have
 *  already passed or fall inside the lead-time window, so the booking UI
 *  never offers a time the API would then reject. */
export function getBookableSlotsForDate(dateStr: string, locale: Locale = "en"): TimeSlot[] {
  return getAvailableSlotsForDate(dateStr, locale).filter((s) => meetsLeadTime(dateStr, s.value));
}

/** Server-side source of truth: is `time` one of that date's real slots? */
export function isValidSlotForDate(dateStr: string, time: string): boolean {
  return getAvailableSlotsForDate(dateStr).some((s) => s.value === time);
}

/**
 * Where `time` falls within `dateStr`'s own service periods, expressed as
 * "minutes since that date's own midnight" — so a post-midnight slot (e.g.
 * "00:30" closing out a Monday-night service) comes back as 1470, not 30.
 * Returns null if `time` doesn't match any period that date (shouldn't
 * happen for a time the client got from getAvailableSlotsForDate/the API
 * already validated with isValidSlotForDate).
 */
function resolvePeriodMinutes(dateStr: string, time: string): number | null {
  const hours = hoursForDate(dateStr);
  if (!hours) return null;
  const rawMinutes = minutesOfTime(time);
  for (const period of hours.periods) {
    const openMinutes = minutesOfTime(period.open);
    const closeMinutes = closeMinutesExtended(period);
    if (rawMinutes >= openMinutes && rawMinutes < closeMinutes) return rawMinutes;
    const wrapped = rawMinutes + MINUTES_PER_DAY;
    if (wrapped >= openMinutes && wrapped < closeMinutes) return wrapped;
  }
  return null;
}

export function reservationDate(dateStr: string, time: string): string {
  const minutes = resolvePeriodMinutes(dateStr, time);
  return minutes !== null && minutes >= MINUTES_PER_DAY ? addDaysISO(dateStr, 1) : dateStr;
}

const vegasOffset = new Intl.DateTimeFormat("en-US", {
  timeZone: TIMEZONE,
  timeZoneName: "longOffset",
});

// Use the venue's offset at the requested time, regardless of the guest's zone.
// During the autumn overlap the first occurrence is used.
export function resolveReservationInstant(dateStr: string, time: string): Date {
  if (!isValidDateString(dateStr) || resolvePeriodMinutes(dateStr, time) === null) return new Date(NaN);
  const wall = reservationDate(dateStr, time) + "T" + time + ":00";
  let instant = new Date(wall + "Z");
  for (let pass = 0; pass < 2; pass++) {
    const zone = vegasOffset.formatToParts(instant).find(part => part.type === "timeZoneName");
    const offset = zone?.value.replace("GMT", "");
    if (!offset) return new Date(NaN);
    instant = new Date(wall + offset);
  }
  return instant;
}

export function minutesUntil(dateStr: string, time: string): number {
  const target = resolveReservationInstant(dateStr, time);
  if (Number.isNaN(target.getTime())) return Number.NEGATIVE_INFINITY;
  return Math.floor((target.getTime() - Date.now()) / 60_000);
}

/** Today's calendar date in Las Vegas, "YYYY-MM-DD". Not `new Date().toISOString()`
 *  — that is the UTC date, which from ~5pm Pacific onward is already
 *  "tomorrow", so the form would refuse to book tonight. */
export function vegasTodayISO(): string {
  const now = nowInVegas();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** `dateISO` shifted by `days` (may be negative), "YYYY-MM-DD" — plain
 *  calendar arithmetic, no timezone conversion, so it agrees with
 *  `vegasTodayISO()` regardless of what timezone the caller's clock runs in. */
export function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** The furthest-out bookable date, "YYYY-MM-DD". */
export function maxBookableDateISO(): string {
  return addDaysISO(vegasTodayISO(), site.reservations.maxAdvanceDays);
}

export function isWithinBookingWindow(dateStr: string): boolean {
  return dateStr <= maxBookableDateISO();
}

export function meetsLeadTime(dateStr: string, time: string): boolean {
  return minutesUntil(dateStr, time) >= site.reservations.leadTimeMinutesMinimum;
}

/** e.g. "90 minutes" / "2 hours" — for user-facing copy (the caller's
 *  sentence supplies the surrounding grammar, e.g. "at least {this} notice"). */
export function formatLeadTime(minutes: number, locale: Locale): string {
  void locale; // English-only; kept for a stable signature.
  const isHours = minutes % 60 === 0 && minutes >= 60;
  const value = isHours ? minutes / 60 : minutes;

  if (isHours) return `${value} hour${value === 1 ? "" : "s"}`;
  return `${value} minute${value === 1 ? "" : "s"}`;
}
