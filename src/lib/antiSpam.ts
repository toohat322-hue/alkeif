/**
 * Shared abuse protection for the form API routes: client-IP resolution, a
 * small per-IP rate limiter, and the honeypot check.
 *
 * LIMITATION — read before scaling: the rate-limit counters live in this
 * server process's memory. They are NOT shared between instances (Vercel
 * runs many serverless instances, and each cold start begins empty), so the
 * effective limit is "N per minute per instance", not global. The permanent
 * fix is a shared store such as Upstash Redis (@upstash/ratelimit), and/or a
 * bot challenge such as Cloudflare Turnstile on the forms. Deliberately not
 * added yet — both need accounts/keys.
 */

// Only trust a header explicitly overwritten by the deployment proxy.
// Without one, share a conservative bucket rather than accept arbitrary IPs.
export function getClientIp(request: Request): string {
  const header = process.env.TRUSTED_IP_HEADER;
  if (header !== "x-real-ip" && header !== "x-forwarded-for" && header !== "cf-connecting-ip") return "unknown";
  const value = request.headers.get(header)?.split(",").at(-1)?.trim();
  return value && /^[a-f0-9:.]{3,45}$/i.test(value) ? value : "unknown";
}

interface Limiter {
  /** true when this call pushes `key` over the limit. */
  hit(key: string): boolean;
}

/** In-memory sliding-window limiter (see LIMITATION above). */
export function createRateLimiter(limit: number, windowMs: number): Limiter {
  const hits = new Map<string, number[]>();
  return {
    hit(key) {
      const now = Date.now();
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) return true;
      recent.push(now);
      // Drop idle keys so a long-lived process doesn't grow one entry per
      // caller forever.
      for (const [k, stamps] of hits) {
        if (k !== key && stamps.every((t) => now - t >= windowMs)) hits.delete(k);
      }
      hits.set(key, recent);
      return false;
    },
  };
}

/**
 * Name of the hidden honeypot input every form renders. Humans never see or
 * reach it (off-screen, aria-hidden, tabIndex -1, autocomplete off); naive
 * bots fill every field they find.
 */
export const HONEYPOT_FIELD = "website";

export function isHoneypotTripped(body: Record<string, unknown>): boolean {
  const v = body[HONEYPOT_FIELD];
  return typeof v === "string" ? v.trim() !== "" : v !== undefined && v !== null;
}
