import { NextResponse } from "next/server";
import { site } from "@/content/site";
import { apiMessages, resolveApiLocale } from "@/lib/apiMessages";
import {
  isRestaurantOpenOnDate,
  isValidSlotForDate,
  isWithinBookingWindow,
  meetsLeadTime,
  reservationDate,
} from "@/lib/reservations";
import { formatDateLong } from "@/lib/date";
import { formatTime12 } from "@/lib/hours";
import { logEmailFailure, sendNotification } from "@/lib/email";
import { readJsonBody, validateReservation } from "@/lib/validation";
import { createRateLimiter, getClientIp, isHoneypotTripped } from "@/lib/antiSpam";

/**
 * Reservation *request* endpoint. Validates the request against the real
 * hours/lead-time rules, then emails it to the restaurant (lib/email.ts).
 * Nothing is booked automatically: staff confirm with the guest by phone or
 * email, and the success copy says so. There is no availability inventory —
 * swap this for a booking platform's API (OpenTable/Resy/…) if one is
 * adopted later.
 */

// 5 submissions per minute per IP — per server instance; see lib/antiSpam.ts.
const limiter = createRateLimiter(5, 60_000);

function newConfirmationNumber() {
  return `AK-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);

  if (limiter.hit(ip)) {
    const t = apiMessages[resolveApiLocale(undefined)];
    return NextResponse.json({ error: t.tooManyRequests }, { status: 429, headers: { "Retry-After": "60" } });
  }

  const body = await readJsonBody(request);
  if (!body) {
    const t = apiMessages[resolveApiLocale(undefined)];
    return NextResponse.json({ error: t.badRequest }, { status: 400 });
  }

  const t = apiMessages[resolveApiLocale(body.locale)];

  if (isHoneypotTripped(body)) {
    return NextResponse.json({
      status: "pending",
      confirmationNumber: newConfirmationNumber(),
      date: typeof body.date === "string" ? body.date : "",
      time: typeof body.time === "string" ? body.time : "",
      partySize: typeof body.partySize === "number" ? body.partySize : 0,
    });
  }

  const result = validateReservation(body, t);
  if (result.kind === "bad") {
    return NextResponse.json({ error: t.badRequest }, { status: 400 });
  }
  if (result.kind === "fields") {
    return NextResponse.json({ errors: result.errors }, { status: 422 });
  }

  // Server-side is the only source of truth for hours/lead-time — the
  // frontend restricts the date/time <select> to valid values as a UX nicety,
  // but a request can always bypass it (a replayed/hand-crafted payload), so
  // every rule is re-checked here from scratch. (Date/time *shape* was
  // already checked by validateReservation.)
  const { date, time, partySize } = result.data;
  if (!isWithinBookingWindow(date)) {
    return NextResponse.json(
      { errors: { date: t.dateTooFar(site.reservations.maxAdvanceDays) } },
      { status: 422 }
    );
  }
  if (!isRestaurantOpenOnDate(date)) {
    return NextResponse.json({ errors: { date: t.closedThatDay } }, { status: 422 });
  }
  if (!isValidSlotForDate(date, time)) {
    return NextResponse.json({ errors: { time: t.invalidTimeForDate } }, { status: 422 });
  }
  if (!meetsLeadTime(date, time)) {
    return NextResponse.json(
      { errors: { time: t.leadTime(site.reservations.leadTimeMinutesMinimum) } },
      { status: 422 }
    );
  }

  const confirmationNumber = newConfirmationNumber();
  const { name, phone, email, notes } = result.data;

  // A post-midnight slot (e.g. Monday's 00:30) is really the next morning —
  // spell that out for staff so nobody reads it as the start of the day.
  const actualDate = reservationDate(date, time);
  const crossesMidnight = actualDate !== date;
  const whenText = `${formatDateLong(actualDate, "en")}, ${formatTime12(time, "en")}${
    crossesMidnight ? " (after midnight, Las Vegas time)" : ""
  }`;

  // The guest only sees success if the restaurant actually received it.
  try {
    await sendNotification({
      subject: `Reservation request ${confirmationNumber}: ${whenText}, party of ${partySize} — ${name}`,
      heading: "New reservation request (not yet confirmed)",
      replyTo: email,
      fields: [
        { label: "Request #", value: confirmationNumber },
        { label: "Date & time", value: whenText },
        { label: "Party size", value: String(partySize) },
        { label: "Name", value: name },
        { label: "Phone", value: phone },
        { label: "Email", value: email },
        { label: "Notes", value: notes },
      ],
    });
  } catch (error) {
    logEmailFailure("reservation", error);
    return NextResponse.json({ error: t.sendFailed(site.contact.reservationsPhoneDisplay) }, { status: 500 });
  }

  return NextResponse.json({
    status: "pending",
    confirmationNumber,
    date,
    time,
    partySize,
  });
}
