import { NextResponse } from "next/server";
import { apiMessages, resolveApiLocale } from "@/lib/apiMessages";
import { createRateLimiter, getClientIp, isHoneypotTripped } from "@/lib/antiSpam";
import { readJsonBody, validateContact } from "@/lib/validation";
import { logEmailFailure, sendNotification } from "@/lib/email";
import { site } from "@/content/site";

/** Contact form endpoint: validates, then emails the message to the restaurant (lib/email.ts). */

// 5 submissions per minute per IP — per server instance; see lib/antiSpam.ts.
const limiter = createRateLimiter(5, 60_000);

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
    return NextResponse.json({ ok: true });
  }

  const result = validateContact(body, t);
  if (result.kind === "bad") {
    return NextResponse.json({ error: t.badRequest }, { status: 400 });
  }
  if (result.kind === "fields") {
    return NextResponse.json({ errors: result.errors }, { status: 422 });
  }

  const { name, email, phone, subject, message } = result.data;
  try {
    await sendNotification({
      subject: `Website message: ${subject} — ${name}`,
      heading: "New message from the website contact form",
      replyTo: email,
      fields: [
        { label: "Subject", value: subject },
        { label: "Name", value: name },
        { label: "Email", value: email },
        { label: "Phone", value: phone },
        { label: "Message", value: message },
      ],
    });
  } catch (error) {
    logEmailFailure("contact", error);
    return NextResponse.json({ error: t.sendFailed(site.contact.phoneDisplay) }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
