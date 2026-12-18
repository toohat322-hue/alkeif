import { afterEach, describe, expect, it, vi } from "vitest";
import { createRateLimiter, getClientIp } from "./antiSpam";
import { readJsonBody } from "./validation";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("form safeguards", () => {
  it("ignores caller-provided addresses unless a trusted proxy is configured", () => {
    const request = new Request("https://example.org", {
      headers: { "x-real-ip": "192.0.2.1", "x-forwarded-for": "192.0.2.3, 192.0.2.2" },
    });
    vi.stubEnv("TRUSTED_IP_HEADER", "");
    expect(getClientIp(request)).toBe("unknown");
    vi.stubEnv("TRUSTED_IP_HEADER", "x-forwarded-for");
    expect(getClientIp(request)).toBe("192.0.2.2");
  });
  it("isolates buckets and resets after the window", () => {
    vi.useFakeTimers();
    const limiter = createRateLimiter(1, 60000);
    expect(limiter.hit("first")).toBe(false);
    expect(limiter.hit("first")).toBe(true);
    expect(limiter.hit("second")).toBe(false);
    vi.advanceTimersByTime(60000);
    expect(limiter.hit("first")).toBe(false);
  });
  it("bounds UTF-8 bodies without a declared length", async () => {
    const request = new Request("https://example.org", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ msg: "é".repeat(12000) }),
    });
    expect(await readJsonBody(request)).toBeNull();
  });
});
