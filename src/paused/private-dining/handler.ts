import { NextResponse } from "next/server";
import { apiMessages, resolveApiLocale } from "@/lib/apiMessages";
import { createRateLimiter, getClientIp, isHoneypotTripped } from "@/lib/antiSpam";
import { FLEXIBLE_DATE, readJsonBody, validatePrivateDining } from "@/lib/validation";
import { logEmailFailure, sendNotification } from "@/lib/email";
import { formatDateLong } from "@/lib/date";
import { site } from "@/content/site";

/** Private dining / events inquiry endpoint: validates, then emails it to the restaurant (lib/email.ts). */

// 5 submissions per minute per IP — per server instance; see lib/antiSpam.ts.
const limiter = createRateLimiter(5, 60_000);

function newReferenceNumber() {
  return `PD-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);

  if (limiter.hit(ip)) {
    const t = apiMessages[resolveApiLocale(undefined)];
    return NextResponse.json({ error: t.tooManyRequestsShort }, { status: 429, headers: { "Retry-After": "60" } });
  }

  const body = await readJsonBody(request);
  if (!body) {
    const t = apiMessages[resolveApiLocale(undefined)];
    return NextResponse.json({ error: t.badRequest }, { status: 400 });
  }

  const t = apiMessages[resolveApiLocale(body.locale)];

  if (isHoneypotTripped(body)) {
    return NextResponse.json({ referenceNumber: newReferenceNumber() });
  }

  const result = validatePrivateDining(body, t);
  if (result.kind === "bad") {
    return NextResponse.json({ error: t.badRequest }, { status: 400 });
  }
  if (result.kind === "fields") {
    return NextResponse.json({ errors: result.errors }, { status: 422 });
  }

  const d = result.data;
  const referenceNumber = newReferenceNumber();
  const when = d.preferredDate === FLEXIBLE_DATE ? "Flexible" : formatDateLong(d.preferredDate, "en");
  try {
    await sendNotification({
      subject: `Private event inquiry ${referenceNumber}: ${d.eventType}, ${d.guestCount} guests, ${when} — ${d.name}`,
      heading: "New private dining / event inquiry",
      replyTo: d.email,
      fields: [
        { label: "Request #", value: referenceNumber },
        { label: "Event type", value: d.eventType },
        { label: "Preferred date", value: when },
        { label: "Estimated guests", value: String(d.guestCount) },
        { label: "Budget", value: d.budget },
        { label: "Name", value: d.name },
        { label: "Company", value: d.company },
        { label: "Email", value: d.email },
        { label: "Phone", value: d.phone },
        { label: "Preferred contact method", value: d.contactMethod },
        { label: "Details", value: d.details },
      ],
    });
  } catch (error) {
    logEmailFailure("private-dining", error);
    return NextResponse.json({ error: t.sendFailed(site.contact.phoneDisplay) }, { status: 500 });
  }

  return NextResponse.json({ referenceNumber });
}
