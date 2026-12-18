import type { Locale } from "@/i18n/config";
import { formatLeadTime } from "@/lib/reservations";

/**
 * API routes live outside `app/[locale]/`, so they don't get a `locale`
 * route param — the client includes its current locale in the request body
 * instead, and every validation/error string the server can send back is
 * looked up here. Kept small and flat (not the full site dictionary):
 * these are the only strings the three form API routes ever return.
 */

/** English-only site: every API response is in English. Kept as a function
 *  so the route handlers stay locale-agnostic. */
export function resolveApiLocale(_value: unknown): Locale {
  void _value;
  return "en";
}

export const apiMessages = {
  en: {
    tooManyRequests: "Too many requests. Please try again in a minute or call us directly.",
    tooManyRequestsShort: "Too many requests. Please try again shortly.",
    invalidBody: "Invalid request body.",
    badRequest: "We couldn't process this request. Please check the form and try again, or call us directly.",
    sendFailed: (phone: string) =>
      `We couldn't send your request right now. Please call us at ${phone} — we're sorry for the trouble.`,
    dateRequired: "Please select a date.",
    timeRequired: "Please select a time.",
    partySizeRequired: "Please select a party size.",
    nameRequired: "Name is required.",
    fullNameRequired: "Full name is required.",
    phoneRequired: "Enter a phone number with 7 to 15 digits.",
    emailRequired: "A valid email is required.",
    subjectRequired: "Please select a subject.",
    messageRequired: "Message is required.",
    dateInvalid: "Please select a valid date.",
    closedThatDay: "We're closed that day. Please choose another date.",
    dateTooFar: (days: number) =>
      `We take reservations up to ${days} days in advance. Please choose an earlier date.`,
    invalidTimeForDate: "Please select a valid time for that date.",
    leadTime: (minutes: number) =>
      `Reservations need at least ${formatLeadTime(minutes, "en")} notice — please choose a later time.`,
    eventTypeRequired: "Please select an event type.",
    preferredDateRequired: "Choose today or a future date, or select flexible.",
    guestCountRequired: "Estimated guest count is required.",
  },
} as const;
