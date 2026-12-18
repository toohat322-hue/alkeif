"use client";

import { recordLead } from "@/lib/conversions";

import { Honeypot } from "@/components/forms/Honeypot";
import { HONEYPOT_FIELD } from "@/lib/antiSpam";
import { LIMITS } from "@/lib/validation";
import { useId, useRef, useState } from "react";
import { FormField as Field, inputClass } from "@/components/forms/FormField";
import { Button } from "@/components/ui/Button";
import { site } from "@/content/site";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";

type Status = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const dict = useDictionary();
  const locale = useLocale();
  const t = dict.forms.contact;
  const formId = useId();
  const [limited, setLimited] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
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
      email: fd.get("email"),
      phone: fd.get("phone"),
      subject: fd.get("subject"),
      message: fd.get("message"),
      [HONEYPOT_FIELD]: fd.get(HONEYPOT_FIELD),
      locale,
    };

    try {
      const res = await fetch("/api/contact", {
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
      recordLead("contact_request");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div tabIndex={-1} ref={(node) => { node?.focus(); }} role="status" className="rounded-lg border border-accent bg-surface p-8 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">{t.successTitle}</p>
        <h2 className="mt-3 text-2xl">{t.successHeading}</h2>
        <p className="mt-3 text-sm text-text-secondary">{t.successBody}</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      <Honeypot />
      {status === "error" && (
        <div tabIndex={-1} ref={(node) => { node?.focus(); }} role="alert" className="rounded-md border border-error bg-error/10 p-4 text-sm text-text-primary">
          {limited ? "Too many attempts. Please wait a minute before trying again." : t.genericError(site.contact.phoneDisplay, site.contact.email)}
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
        <Field id={`${formId}-name`} label={t.name} error={fieldErrors.name}>
          <input id={`${formId}-name`} name="name" maxLength={LIMITS.name} required aria-invalid={!!fieldErrors.name} className={inputClass(!!fieldErrors.name)} />
        </Field>
        <Field id={`${formId}-email`} label={t.email} error={fieldErrors.email}>
          <input id={`${formId}-email`} name="email" maxLength={LIMITS.email} type="email" inputMode="email" dir="ltr" required aria-invalid={!!fieldErrors.email} className={inputClass(!!fieldErrors.email)} />
        </Field>
        <Field id={`${formId}-phone`} label={t.phone} optional optionalLabel={dict.common.optional}>
          <input id={`${formId}-phone`} name="phone" maxLength={LIMITS.phone} type="tel" inputMode="tel" dir="ltr" aria-invalid={!!fieldErrors.phone} className={inputClass(!!fieldErrors.phone)} />
        </Field>
        <Field id={`${formId}-subject`} label={t.subject} error={fieldErrors.subject}>
          <select id={`${formId}-subject`} name="subject" required defaultValue="" aria-invalid={!!fieldErrors.subject} className={inputClass(!!fieldErrors.subject)}>
            <option value="" disabled>{t.selectOne}</option>
            <option value="general">{t.generalInquiry}</option>
            <option value="feedback">{t.feedback}</option>
            <option value="press">{t.pressMedia}</option>
            <option value="other">{t.other}</option>
          </select>
        </Field>
        <div className="sm:col-span-2">
          <Field id={`${formId}-message`} label={t.message} error={fieldErrors.message}>
            <textarea id={`${formId}-message`} name="message" maxLength={LIMITS.longText} rows={5} required aria-invalid={!!fieldErrors.message} className={inputClass(!!fieldErrors.message)} />
          </Field>
        </div>
      </div>

      <Button type="submit" loading={status === "submitting"} className="w-full px-8 py-3.5 sm:w-auto">
        {status === "submitting" ? t.submitting : t.submit}
      </Button>
    </form>
  );
}
