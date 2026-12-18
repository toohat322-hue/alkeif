"use client";

import { recordLead } from "@/lib/conversions";

import { Honeypot } from "@/components/forms/Honeypot";
import { HONEYPOT_FIELD } from "@/lib/antiSpam";
import { LIMITS } from "@/lib/validation";
import { Link } from "@/i18n/Link";
import { useCallback, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { FormField as Field, inputClass } from "@/components/forms/FormField";
import { Button } from "@/components/ui/Button";
import {
  addDaysISO,
  getAvailableSlotsForDate,
  maxBookableDateISO,
  meetsLeadTime,
  reservationDate,
  resolveReservationInstant,
  vegasTodayISO,
  type TimeSlot,
} from "@/lib/reservations";
import { formatTime12 } from "@/lib/hours";
import { formatDateLong } from "@/lib/date";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";

// Parties this size or larger are steered toward Private Dining inline
// (site.reservations.partySizeMax still allows booking directly up to the
// max — this is guidance, not a hard block, so it never contradicts the
// reservations page copy by silently letting guests do the opposite of what
// it says).
const LARGE_PARTY_THRESHOLD = site.reservations.privateDiningSuggestion;

const subscribeNever = () => () => {};

/** Today (and the last bookable day) in Las Vegas time. Read only on the
 *  client — the page is statically generated, so computing it during the
 *  server render would freeze the build-time date into the HTML (a stale
 *  default date and `min`, which React never repairs in production). The
 *  server snapshot is empty, so the first client render matches it exactly. */
function useBookingWindow() {
  const today = useSyncExternalStore(subscribeNever, vegasTodayISO, () => "");
  const max = useSyncExternalStore(subscribeNever, maxBookableDateISO, () => "");
  return { today, max };
}

/** Slots grouped by their (optional) service-period label, in order — a
 *  single group with no label for most days, two groups ("Brunch"/"Dinner")
 *  for a day like Sunday. */
function groupSlots(slots: TimeSlot[]): { period?: string; slots: TimeSlot[] }[] {
  const groups: { period?: string; slots: TimeSlot[] }[] = [];
  for (const slot of slots) {
    const current = groups[groups.length - 1];
    if (current && current.period === slot.period) current.slots.push(slot);
    else groups.push({ period: slot.period, slots: [slot] });
  }
  return groups;
}

function buildIcs(opts: {
  date: string;
  time: string;
  partySize: number;
  confirmationNumber: string;
  summary: string;
  description: string;
}) {
  // Resolved rather than naively parsed from `opts.date` + `opts.time`: a
  // post-midnight slot (e.g. "00:30" closing out a Monday-night service) is
  // really the next calendar day, and the .ics event must land there too.
  const start = resolveReservationInstant(opts.date, opts.time);
  const end = new Date(start.getTime() + site.reservations.calendarDurationMinutes * 60 * 1000);
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Alkeif//Table Request//EN",
    "BEGIN:VEVENT",
    // A web request is only a request until staff confirm it.
    "STATUS:TENTATIVE",
    `UID:${opts.confirmationNumber}@${new URL(site.url).hostname}`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${opts.summary}`,
    `DESCRIPTION:${opts.description}`,
    `LOCATION:${[site.address.line1, site.address.line2, `${site.address.city}, ${site.address.state} ${site.address.zip}`]
      .filter(Boolean)
      .join(", ").replaceAll(",", "\\,")}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

type Status = "idle" | "submitting" | "success" | "error";

interface Confirmation {
  confirmationNumber: string;
  name: string;
  date: string;
  time: string;
  partySize: number;
}

const sectionLabel = "mb-4 text-[11px] font-medium uppercase tracking-[0.2em] text-text-muted";

function chipClass(active: boolean) {
  return `min-h-11 rounded-md border px-4 text-sm font-medium tabular-nums transition-colors duration-150 active:scale-[0.97] ${
    active
      ? "border-accent bg-accent text-accent-contrast"
      : "border-border bg-background text-text-primary hover:border-accent hover:text-accent"
  }`;
}

export function ReservationForm() {
  const dict = useDictionary();
  const locale = useLocale();
  const t = dict.forms.reservation;
  const formId = useId();
  const [limited, setLimited] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  // Shared by the field-errors summary and the generic error alert — only one is ever mounted at a time, and focusing it
  // both announces it to a screen reader and scrolls it into view, which
  // matters because the guest is usually scrolled down at the submit button
  // when one of these appears.
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  // The success card replaces the (much taller) form in place; without this,
  // a guest who submitted from near the bottom of the form would land
  // looking at blank space below the now-short card instead of their
  // confirmation. A stable ref callback (not re-created every render) so it
  // fires once, right when the card actually mounts.
  const scrollIntoViewOnMount = useCallback((node: HTMLElement | null) => {
    node?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const { today, max } = useBookingWindow();
  const mounted = today !== "";
  const tomorrow = mounted ? addDaysISO(today, 1) : "";

  const [pickedDate, setDate] = useState<string | null>(null);
  const date = pickedDate ?? today;
  const [time, setTime] = useState("");
  const [partySize, setPartySize] = useState(2);

  // Slots are derived from site.hours for the selected date — never a fixed
  // list — so a closed day (or a day with different hours, like Fri/Sat
  // closing later) is always correctly reflected without hardcoding per-day
  // logic here. `slots` additionally drops anything that no longer clears
  // the lead-time window (e.g. it's 9:40pm and the kitchen needs 90 minutes'
  // notice) — without this, picking "today" could offer a time the API would
  // then reject.
  const rawSlots = useMemo(() => getAvailableSlotsForDate(date, locale), [date, locale]);
  const slots = useMemo(() => rawSlots.filter((s) => meetsLeadTime(date, s.value)), [rawSlots, date]);
  const groupedSlots = useMemo(() => groupSlots(slots), [slots]);
  const closedThatDay = date !== "" && rawSlots.length === 0;
  const noTimesLeftToday = date !== "" && !closedThatDay && slots.length === 0;

  function handleDateChange(next: string) {
    setDate(next);
    const stillValid = time !== "" && getAvailableSlotsForDate(next).some((s) => s.value === time) && meetsLeadTime(next, time);
    if (!stillValid) setTime("");
    setFieldErrors((prev) => {
      if (!prev.date && !prev.time) return prev;
      const rest = { ...prev };
      delete rest.date;
      delete rest.time;
      return rest;
    });
    if (status === "error") setStatus("idle");
  }

  function selectTime(value: string) {
    setTime(value);
    setFieldErrors((prev) => (prev.time ? { ...prev, time: "" } : prev));
  }

  async function submit(formData: FormData) {
    setLimited(false);
    setStatus("submitting");
    setFieldErrors({});

    const name = String(formData.get("name") || "");
    const payload = {
      date,
      time,
      partySize,
      name,
      phone: String(formData.get("phone") || ""),
      email: String(formData.get("email") || ""),
      notes: String(formData.get("notes") || ""),
      [HONEYPOT_FIELD]: String(formData.get(HONEYPOT_FIELD) || ""),
      locale,
    };

    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.status === 422) {
        setFieldErrors(data.errors ?? {});
        setStatus("idle");
        requestAnimationFrame(() => errorSummaryRef.current?.focus());
        return;
      }
      // Any other non-2xx (400 malformed, 429 rate-limited, 5xx) is an error —
      // never fall through to the success screen with an empty payload.
      if (!res.ok) {
        setLimited(res.status === 429);
        setStatus("error");
        requestAnimationFrame(() => errorSummaryRef.current?.focus());
        return;
      }
      setConfirmation({
        confirmationNumber: data.confirmationNumber,
        name,
        date: data.date,
        time: data.time,
        partySize: data.partySize,
      });
      recordLead("reservation_request");
      setStatus("success");
    } catch {
      setStatus("error");
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
    }
  }

  if (status === "success" && confirmation) {
    const icsHref = `data:text/calendar;charset=utf-8,${encodeURIComponent(
      buildIcs({
        ...confirmation,
        summary: t.icsSummary(site.name[locale]),
        description: t.icsDescription(confirmation.partySize, confirmation.confirmationNumber),
      })
    )}`;
    return (
      <div
        ref={scrollIntoViewOnMount}
        role="status"
        className="mx-auto max-w-md rounded-xl border border-accent/40 bg-surface p-8 text-center animate-fade-in sm:p-10"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-contrast"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">{t.confirmed}</p>
        <h2 className="mt-2 text-2xl font-display text-text-primary">{t.allSet}</h2>
        {confirmation.name && (
          <p className="mt-5 font-display text-xl text-text-primary">{confirmation.name}</p>
        )}
        <dl className="mx-auto mt-5 max-w-xs space-y-2 text-start text-sm">
          <div className="flex justify-between border-b border-border py-2">
            <dt className="text-text-secondary">{t.dateLabel}</dt>
            <dd className="text-detail">{formatDateLong(reservationDate(confirmation.date, confirmation.time), locale)}</dd>
          </div>
          <div className="flex justify-between border-b border-border py-2">
            <dt className="text-text-secondary">{t.timeLabel}</dt>
            <dd className="text-detail">{formatTime12(confirmation.time, locale)}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-text-secondary">{t.partySizeLabel}</dt>
            <dd className="text-detail">{confirmation.partySize}</dd>
          </div>
        </dl>
        <p className="mt-5 text-xs text-text-muted" dir="ltr">
          {t.confirmationNumber}: {confirmation.confirmationNumber}
        </p>
        <p className="mt-3 text-sm text-text-secondary">{t.emailConfirmationNote}</p>
        <a
          href={icsHref}
          download="alkeif-reservation.ics"
          className="mt-6 inline-block text-sm font-medium text-text-primary underline underline-offset-4 decoration-border hover:text-accent hover:decoration-accent"
        >
          {t.addToCalendar}
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-border bg-surface p-6 sm:p-8 md:p-10">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (status === "submitting") return;
          if (closedThatDay) {
            setFieldErrors({ date: t.closedDayError });
            requestAnimationFrame(() => errorSummaryRef.current?.focus());
            return;
          }
          if (!time) {
            setFieldErrors({ time: t.timeRequiredError });
            requestAnimationFrame(() => errorSummaryRef.current?.focus());
            return;
          }
          submit(new FormData(e.currentTarget));
        }}
        className="space-y-8"
      >
        <Honeypot />
        {status === "error" && (
          <div
            ref={errorSummaryRef}
            tabIndex={-1}
            role="alert"
            className="rounded-lg border border-error bg-error/10 p-4 text-sm text-text-primary"
          >
            {limited ? "Too many attempts. Please wait a minute before trying again." : t.genericError(site.contact.reservationsPhoneDisplay)}
          </div>
        )}

        {Object.keys(fieldErrors).length > 0 && (
          <div
            ref={errorSummaryRef}
            tabIndex={-1}
            role="alert"
            aria-live="assertive"
            className="rounded-lg border border-error bg-error/10 p-4 text-sm text-text-primary"
          >
            {t.correctFields}
          </div>
        )}

        {/* Reservation Details: Date → Time → Guests. */}
        <fieldset>
          <legend className={sectionLabel}>{t.sectionDetails}</legend>

          {!mounted ? (
            <div aria-hidden="true" className="space-y-5">
              <div className="h-11 w-full max-w-xs animate-pulse rounded-md bg-background" />
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="h-11 w-20 animate-pulse rounded-md bg-background" />
                ))}
              </div>
              <div className="h-11 w-40 animate-pulse rounded-md bg-background" />
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <label htmlFor={`${formId}-date`} className="mb-1.5 block text-sm text-text-secondary">
                  {t.date}
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" aria-pressed={date === today} onClick={() => handleDateChange(today)} className={chipClass(date === today)}>
                    {t.today}
                  </button>
                  <button
                    type="button"
                    aria-pressed={date === tomorrow}
                    onClick={() => handleDateChange(tomorrow)}
                    className={chipClass(date === tomorrow)}
                  >
                    {t.tomorrow}
                  </button>
                  <div className="min-w-0 flex-1 basis-40">
                    <input
                      id={`${formId}-date`}
                      name="date"
                      type="date"
                      required
                      dir="ltr"
                      min={today}
                      max={max}
                      value={date}
                      onChange={(e) => handleDateChange(e.target.value)}
                      aria-invalid={!!fieldErrors.date || closedThatDay}
                      aria-describedby={fieldErrors.date || closedThatDay ? `${formId}-date-error` : undefined}
                      className={inputClass(!!fieldErrors.date || closedThatDay)}
                    />
                  </div>
                </div>
                {(fieldErrors.date || closedThatDay) && (
                  <p id={`${formId}-date-error`} className="mt-1.5 text-xs text-error">
                    {fieldErrors.date || t.closedDayError}
                  </p>
                )}
              </div>

              <div>
                <span id={`${formId}-time-label`} className="mb-1.5 block text-sm text-text-secondary">
                  {t.time}
                </span>
                {closedThatDay ? (
                  <p className="rounded-md border border-border bg-background px-4 py-3 text-sm text-text-secondary">
                    {t.closedThatDay}
                  </p>
                ) : noTimesLeftToday ? (
                  <p className="rounded-md border border-border bg-background px-4 py-3 text-sm text-text-secondary">
                    {t.noTimesToday}{" "}
                    <button
                      type="button"
                      onClick={() => handleDateChange(tomorrow)}
                      className="font-medium text-accent underline underline-offset-4"
                    >
                      {t.tomorrow}
                    </button>
                  </p>
                ) : (
                  <div
                    role="group"
                    aria-labelledby={`${formId}-time-label`}
                    aria-describedby={fieldErrors.time ? `${formId}-time-error` : undefined}
                    className="space-y-4"
                  >
                    {groupedSlots.map((group, gi) => (
                      <div key={group.period ?? gi}>
                        {group.period && (
                          <p className="mb-2 text-xs font-medium uppercase tracking-[0.15em] text-text-muted">
                            {group.period}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          {group.slots.map((s) => (
                            <button
                              key={s.value}
                              type="button"
                              aria-pressed={time === s.value}
                              onClick={() => selectTime(s.value)}
                              className={chipClass(time === s.value)}
                            >
                              {s.label}{reservationDate(date, s.value) !== date && " (+1 day)"}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {fieldErrors.time && (
                  <p id={`${formId}-time-error`} className="mt-1.5 text-xs text-error">
                    {fieldErrors.time}
                  </p>
                )}
              </div>

              <div>
                <span id={`${formId}-guests-label`} className="mb-1.5 block text-sm text-text-secondary">
                  {t.guests}
                </span>
                <div
                  role="group"
                  aria-labelledby={`${formId}-guests-label`}
                  className="inline-flex items-center gap-1 rounded-md border border-border bg-background p-1"
                >
                  <button
                    type="button"
                    aria-label={t.decreaseGuests}
                    disabled={partySize <= site.reservations.partySizeMin}
                    onClick={() => setPartySize((n) => Math.max(site.reservations.partySizeMin, n - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded text-lg leading-none text-text-primary transition-colors hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-30"
                  >
                    −
                  </button>
                  <span aria-live="polite" className="min-w-32 text-center text-sm font-medium text-text-primary">
                    {partySize} {partySize === 1 ? t.guest : t.guestsPlural}
                  </span>
                  <button
                    type="button"
                    aria-label={t.increaseGuests}
                    disabled={partySize >= site.reservations.partySizeMax}
                    onClick={() => setPartySize((n) => Math.min(site.reservations.partySizeMax, n + 1))}
                    className="flex h-9 w-9 items-center justify-center rounded text-lg leading-none text-text-primary transition-colors hover:bg-surface-hover disabled:pointer-events-none disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>

              {partySize >= LARGE_PARTY_THRESHOLD && (
                <div className="rounded-lg border border-accent bg-background p-4 text-sm text-text-primary">
                  {t.largePartyBanner(LARGE_PARTY_THRESHOLD)}{" "}
                  <Link href="/private-dining" className="underline underline-offset-4 hover:text-accent">
                    {t.largePartyLink}
                  </Link>{" "}
                  {t.largePartyContinue}
                </div>
              )}
            </div>
          )}
        </fieldset>

        {/* Contact Information. */}
        <fieldset className="space-y-5">
          <legend className={sectionLabel}>{t.sectionContact}</legend>
          <Field id={`${formId}-name`} label={t.fullName} error={fieldErrors.name}>
            <input
              id={`${formId}-name`}
              name="name" maxLength={LIMITS.name}
              type="text"
              autoComplete="name"
              required
              aria-invalid={!!fieldErrors.name}
              aria-describedby={fieldErrors.name ? `${formId}-name-error` : undefined}
              className={inputClass(!!fieldErrors.name)}
            />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={`${formId}-phone`} label={t.phone} error={fieldErrors.phone}>
              <input
                id={`${formId}-phone`}
                name="phone" maxLength={LIMITS.phone}
                type="tel"
                inputMode="tel"
                dir="ltr"
                autoComplete="tel"
                required
                aria-invalid={!!fieldErrors.phone}
                aria-describedby={fieldErrors.phone ? `${formId}-phone-error` : undefined}
                className={inputClass(!!fieldErrors.phone)}
              />
            </Field>
            <Field id={`${formId}-email`} label={t.email} error={fieldErrors.email}>
              <input
                id={`${formId}-email`}
                name="email" maxLength={LIMITS.email}
                type="email"
                inputMode="email"
                dir="ltr"
                autoComplete="email"
                required
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? `${formId}-email-error` : undefined}
                className={inputClass(!!fieldErrors.email)}
              />
            </Field>
          </div>
        </fieldset>

        {/* Special Request — optional. */}
        <fieldset>
          <legend className={sectionLabel}>
            {t.sectionRequest} <span className="normal-case text-text-muted">{dict.common.optional}</span>
          </legend>
          <textarea
            id={`${formId}-notes`}
            name="notes" maxLength={LIMITS.longText}
            rows={2}
            aria-label={t.specialRequestsLabel}
            placeholder={t.specialRequestsLabel}
            className={inputClass(false)}
          />
        </fieldset>

        <Button type="submit" loading={status === "submitting"} className="w-full py-3.5">
          {status === "submitting" ? t.submitting : t.submit}
        </Button>
      </form>
    </div>
  );
}
