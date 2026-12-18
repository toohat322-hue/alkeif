import "server-only";
import nodemailer from "nodemailer";
import { site } from "@/content/site";

/**
 * Staff notification email for the three forms (reservation, contact,
 * private dining), sent over plain SMTP — works with any mail provider
 * (Gmail/Google Workspace with an App Password, Outlook/Microsoft 365, Zoho,
 * the host's own mailbox…). No third-party email API.
 *
 * Configuration — all required, see .env.example:
 *   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS  how to reach the mail server
 *   EMAIL_FROM                                  sender address (for Gmail: the same account as SMTP_USER)
 *   NOTIFY_EMAIL                                where the restaurant receives requests
 * Optional:
 *   SMTP_SECURE  "true" for implicit TLS (port 465), "false" for STARTTLS (587).
 *                Defaults to true only when SMTP_PORT is 465.
 *
 * Contract: `sendNotification` resolves only when the SMTP server accepted
 * the message. Callers must treat any throw as "not sent" and must never
 * report success to the guest in that case.
 */

export class EmailConfigError extends Error {
  constructor(missing: string[]) {
    super(`Email is not configured: missing environment variable(s) ${missing.join(", ")}. See .env.example.`);
    this.name = "EmailConfigError";
  }
}

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
}

const REQUIRED = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "EMAIL_FROM", "NOTIFY_EMAIL"] as const;

function readConfig(): EmailConfig {
  const missing = REQUIRED.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) throw new EmailConfigError(missing);

  const port = Number(process.env.SMTP_PORT);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) throw new EmailConfigError(["SMTP_PORT (must be a number)"]);

  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  if (secureEnv && !["true", "false"].includes(secureEnv)) throw new EmailConfigError(["SMTP_SECURE (true or false)"]);
  const secure = secureEnv === undefined || secureEnv === "" ? port === 465 : secureEnv === "true";

  return {
    host: process.env.SMTP_HOST!.trim(),
    port,
    secure,
    user: process.env.SMTP_USER!.trim(),
    pass: process.env.SMTP_PASS!,
    from: process.env.EMAIL_FROM!.trim(),
    to: process.env.NOTIFY_EMAIL!.trim(),
  };
}

/** Escapes a value for safe inclusion in HTML text or attribute context. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Strips CR/LF so guest input can never inject extra mail headers via the subject. */
function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export interface NotificationField {
  label: string;
  value: string;
}

export interface Notification {
  /** Shown in the inbox, e.g. "New reservation request — Fri, Dec 12, 7:00 PM, party of 4". */
  subject: string;
  /** Heading inside the email body. */
  heading: string;
  fields: NotificationField[];
  /** The guest's address — staff can simply hit Reply. */
  replyTo: string;
}

function renderHtml(n: Notification): string {
  const rows = n.fields
    .map(
      (f) => `
        <tr>
          <th align="left" valign="top" style="padding:8px 16px 8px 0;color:#555;font-weight:600;white-space:nowrap;">${escapeHtml(f.label)}</th>
          <td valign="top" style="padding:8px 0;color:#111;white-space:pre-wrap;">${f.value ? escapeHtml(f.value) : '<span style="color:#999;">—</span>'}</td>
        </tr>`
    )
    .join("");

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f4f5f7;font-family:-apple-system,'Segoe UI',Arial,sans-serif;font-size:15px;line-height:1.5;">
    <div style="max-width:620px;margin:0 auto;background:#fff;border-radius:8px;padding:24px 28px;">
      <h1 style="margin:0 0 16px;font-size:20px;color:#1b2a5e;">${escapeHtml(n.heading)}</h1>
      <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;">${rows}
      </table>
      <p style="margin:24px 0 0;color:#777;font-size:13px;">Sent from the ${escapeHtml(site.name.en)} website form. Reply to this email to answer the guest directly.</p>
    </div>
  </body>
</html>`;
}

function renderText(n: Notification): string {
  const lines = n.fields.map((f) => `${f.label}: ${f.value || "—"}`);
  return `${n.heading}\n\n${lines.join("\n")}\n\n— Sent from the ${site.name.en} website form. Reply to answer the guest directly.\n`;
}

/**
 * Sends one notification to NOTIFY_EMAIL. Throws EmailConfigError when the
 * environment is incomplete, or the transport's error when the SMTP server
 * rejects/fails — in both cases nothing was delivered.
 */
export async function sendNotification(n: Notification): Promise<void> {
  const config = readConfig();
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    // Only the isolated loopback SMTP catcher may use plaintext.
    requireTLS: !config.secure && !["127.0.0.1", "::1"].includes(config.host),
    disableFileAccess: true,
    disableUrlAccess: true,
    auth: { user: config.user, pass: config.pass },
    // Fail fast inside a serverless request instead of hanging.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const result = await transporter.sendMail({
    from: config.from,
    to: config.to,
    replyTo: oneLine(n.replyTo),
    subject: oneLine(n.subject),
    text: renderText(n),
    html: renderHtml(n),
  });
  if (!result.accepted.length || result.rejected.length) throw new Error("Incomplete recipient acceptance");
}

/**
 * Logs a send failure for the server logs (Vercel → Logs, or the process
 * output). Configuration problems are called out explicitly so a missing
 * variable is obvious; SMTP errors log only numeric status and error code, never the
 * password.
 */
export function logEmailFailure(form: string, error: unknown): void {
  if (error instanceof EmailConfigError) {
    console.error(`[email] ${form}: NOT SENT — ${error.message}`);
    return;
  }
  const e = error as { code?: string; responseCode?: number; response?: string; message?: string };
  console.error(
    `[email] ${form}: NOT SENT — SMTP error`,
    JSON.stringify({ code: e?.code, responseCode: e?.responseCode })
  );
}
