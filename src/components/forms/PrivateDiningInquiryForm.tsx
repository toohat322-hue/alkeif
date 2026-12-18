"use client";

import { recordLead } from "@/lib/conversions";

import { Honeypot } from "@/components/forms/Honeypot";
import { HONEYPOT_FIELD } from "@/lib/antiSpam";
import { GUEST_COUNT_MAX, LIMITS } from "@/lib/validation";
import { useId, useRef, useState } from "react";
import { FormField as Field, inputClass } from "@/components/forms/FormField";
import { Button } from "@/components/ui/Button";
import { site } from "@/content/site";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";

type Status = "idle" | "submitting" | "success" | "error";

export function PrivateDiningInquiryForm() {
  const dict = useDictionary();
  const locale = useLocale();
  const t = dict.forms.privateDining;
  const formId = useId();
  const [limited, setLimited] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [reference, setReference] = useState("");
  const [flexible, setFlexible] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    setLimited(false);
    setStatus("submitting");
    setFieldErrors({});
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: fd.get("name"),
      company: fd.get("company"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      eventType: fd.get("eventType"),
      preferredDate: flexible ? "Flexible" : fd.get("preferredDate"),
      guestCount: fd.get("guestCount"),
      budget: fd.get("budget"),
      details: fd.get("details"),
      contactMethod: fd.get("contactMethod"),
      [HONEYPOT_FIELD]: fd.get(HONEYPOT_FIELD),
      locale,
    };

    try {
      const res = await fetch("/api/private-dining", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 422) {
        setFieldErrors(data.errors ?? {});
        setStatus("idle");
        requestAnimationFrame(() => errorRef.current?.focus());
        return;
      }
      if (!res.ok) {
        setLimited(res.status === 429);
        setStatus("error");
        return;
      }
      setReference(data.referenceNumber);
      recordLead("private_event_inquiry");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div tabIndex={-1} ref={(node) => { node?.focus(); }} role="status" className="rounded-lg border border-accent bg-surface p-8 text-center md:p-12">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">{t.successTitle}</p>
        <h2 className="mt-3 text-2xl md:text-3xl">{t.successHeading}</h2>
        <p className="mt-4 text-sm text-text-secondary">
          {t.successBody(reference)}
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      <Honeypot />
      {status === "error" && (
        <div tabIndex={-1} ref={(node) => { node?.focus(); }} role="alert" className="rounded-md border border-error bg-error/10 p-4 text-sm text-text-primary">
          {limited ? "Too many attempts. Please wait a minute before trying again." : t.genericError(site.contact.phoneDisplay, site.contact.privateDiningEmail)}
        </div>
      )}
      {Object.keys(fieldErrors).length > 0 && (
        <div
          ref={errorRef}
          tabIndex={-1}
          role="alert"
          aria-live="assertive"
          className="rounded-md border border-error bg-error/10 p-4 text-sm text-text-primary"
        >
          {t.correctFields}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Field id={`${formId}-name`} label={t.fullName} error={fieldErrors.name}>
          <input id={`${formId}-name`} name="name" maxLength={LIMITS.name} required aria-invalid={!!fieldErrors.name} className={inputClass(!!fieldErrors.name)} />
        </Field>
        <Field id={`${formId}-company`} label={t.company} optional optionalLabel={dict.common.optional}>
          <input id={`${formId}-company`} name="company" maxLength={LIMITS.shortText} className={inputClass(false)} />
        </Field>
        <Field id={`${formId}-email`} label={t.email} error={fieldErrors.email}>
          <input id={`${formId}-email`} name="email" maxLength={LIMITS.email} type="email" inputMode="email" dir="ltr" required aria-invalid={!!fieldErrors.email} className={inputClass(!!fieldErrors.email)} />
        </Field>
        <Field id={`${formId}-phone`} label={t.phone} error={fieldErrors.phone}>
          <input id={`${formId}-phone`} name="phone" maxLength={LIMITS.phone} type="tel" inputMode="tel" dir="ltr" required aria-invalid={!!fieldErrors.phone} className={inputClass(!!fieldErrors.phone)} />
        </Field>
        <Field id={`${formId}-eventType`} label={t.eventType} error={fieldErrors.eventType}>
          <select id={`${formId}-eventType`} name="eventType" required defaultValue="" aria-invalid={!!fieldErrors.eventType} className={inputClass(!!fieldErrors.eventType)}>
            <option value="" disabled>{t.selectOne}</option>
            <option value="corporate">{t.corporate}</option>
            <option value="birthday">{t.birthday}</option>
            <option value="wedding-adjacent">{t.weddingAdjacent}</option>
            <option value="holiday-party">{t.holidayParty}</option>
            <option value="other">{t.other}</option>
          </select>
        </Field>
        <Field id={`${formId}-guestCount`} label={t.guestCount} error={fieldErrors.guestCount}>
          <input id={`${formId}-guestCount`} name="guestCount" type="number" min={1} max={GUEST_COUNT_MAX} step={1} required aria-invalid={!!fieldErrors.guestCount} className={inputClass(!!fieldErrors.guestCount)} />
        </Field>

        <div className="sm:col-span-2">
          <Field id={`${formId}-preferredDate`} label={t.preferredDate} error={fieldErrors.preferredDate}>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                id={`${formId}-preferredDate`}
                name="preferredDate"
                type="date"
                dir="ltr"
                disabled={flexible}
                aria-invalid={!!fieldErrors.preferredDate}
                className={`${inputClass(!!fieldErrors.preferredDate)} sm:max-w-xs`}
              />
              <label className="flex items-center gap-2 text-sm text-text-secondary">
                <input
                  type="checkbox"
                  checked={flexible}
                  onChange={(e) => setFlexible(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-accent)]"
                />
                {t.flexibleDates}
              </label>
            </div>
          </Field>
        </div>

        <Field id={`${formId}-budget`} label={t.budget} optional optionalLabel={dict.common.optional}>
          <select id={`${formId}-budget`} name="budget" defaultValue="" className={inputClass(false)}>
            <option value="">{t.preferNotToSay}</option>
            <option value="under-2500">{t.under2500}</option>
            <option value="2500-5000">{t.range2500to5000}</option>
            <option value="5000-10000">{t.range5000to10000}</option>
            <option value="10000-plus">{t.over10000}</option>
          </select>
        </Field>
        <Field id={`${formId}-contactMethod`} label={t.contactMethod} optional optionalLabel={dict.common.optional}>
          <select id={`${formId}-contactMethod`} name="contactMethod" defaultValue="email" className={inputClass(false)}>
            <option value="email">{t.contactEmail}</option>
            <option value="phone">{t.contactPhone}</option>
          </select>
        </Field>

        <div className="sm:col-span-2">
          <Field id={`${formId}-details`} label={t.additionalDetails} optional optionalLabel={dict.common.optional}>
            <textarea id={`${formId}-details`} name="details" maxLength={LIMITS.longText} rows={4} className={inputClass(false)} />
          </Field>
        </div>
      </div>

      <Button type="submit" loading={status === "submitting"} className="w-full px-8 py-3.5 sm:w-auto">
        {status === "submitting" ? t.submitting : t.submit}
      </Button>
    </form>
  );
}
