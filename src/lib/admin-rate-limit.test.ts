import { describe, expect, it } from "vitest";

import {
  RATE_LIMITS,
  buildAttemptKeys,
  isRateLimited,
  isStaleRateLimitRecord,
  nextFailureState,
  normalizeRateLimitEmail,
  resolveClientIp,
} from "@/lib/admin-rate-limit";

const now = 1_700_000_000_000;

describe("login rate-limit keys", () => {
  it("normalizes email and builds ip, email, and combined keys", () => {
    expect(normalizeRateLimitEmail("  Admin@Example.COM ")).toBe("admin@example.com");
    expect(buildAttemptKeys("203.0.113.10", "Admin@Example.COM")).toEqual({
      ip: "203.0.113.10",
      email: "admin@example.com",
      ip_email: "203.0.113.10|admin@example.com",
    });
  });
});

describe("rate-limit evaluation", () => {
  it("locks ip+email after the strict short-term limit", () => {
    let record = undefined as ReturnType<typeof nextFailureState> | undefined;
    for (let i = 0; i < RATE_LIMITS.ip_email.maxFailures; i++) {
      record = nextFailureState(record, now + i, RATE_LIMITS.ip_email);
    }
    expect(isRateLimited(record, now + 1_000)).toBe(true);
    expect(isRateLimited(record, (record?.lockedUntil ?? 0) + 1)).toBe(false);
  });

  it("requires more failures before locking a whole IP", () => {
    let record = undefined as ReturnType<typeof nextFailureState> | undefined;
    for (let i = 0; i < RATE_LIMITS.ip.maxFailures - 1; i++) {
      record = nextFailureState(record, now, RATE_LIMITS.ip);
    }
    expect(isRateLimited(record, now)).toBe(false);
    record = nextFailureState(record, now, RATE_LIMITS.ip);
    expect(isRateLimited(record, now + 1)).toBe(true);
  });

  it("uses a higher, slower threshold for email-only lockouts", () => {
    expect(RATE_LIMITS.email.maxFailures).toBeGreaterThan(RATE_LIMITS.ip_email.maxFailures);
    expect(RATE_LIMITS.email.windowMs).toBeGreaterThan(RATE_LIMITS.ip_email.windowMs);
  });

  it("resets the window after it expires", () => {
    let record = nextFailureState(undefined, now, RATE_LIMITS.ip_email);
    record = nextFailureState(
      record,
      now + RATE_LIMITS.ip_email.windowMs + 1,
      RATE_LIMITS.ip_email,
    );
    expect(record.failureCount).toBe(1);
    expect(record.lockedUntil).toBeNull();
  });

  it("identifies stale unlocked records for cleanup", () => {
    const record = { failureCount: 1, windowStartedAt: now, lockedUntil: null };
    expect(isStaleRateLimitRecord(record, now + 2 * 60 * 60 * 1000, 2 * 60 * 60 * 1000)).toBe(true);
    expect(isStaleRateLimitRecord(record, now + 1_000, 2 * 60 * 60 * 1000)).toBe(false);
  });
});

describe("resolveClientIp", () => {
  it("takes the hop added by the trusted proxy, not the client-supplied one", () => {
    expect(
      resolveClientIp({
        forwardedFor: "1.2.3.4, 203.0.113.8",
        socketIp: "10.0.0.1",
        trustedHops: 1,
      }),
    ).toBe("203.0.113.8");
  });

  it("supports more than one trusted proxy", () => {
    expect(
      resolveClientIp({
        forwardedFor: "1.2.3.4, 203.0.113.8, 10.0.0.2",
        socketIp: "10.0.0.1",
        trustedHops: 2,
      }),
    ).toBe("203.0.113.8");
  });

  it("ignores the header when no proxy is trusted", () => {
    expect(
      resolveClientIp({ forwardedFor: "1.2.3.4", socketIp: "198.51.100.4", trustedHops: 0 }),
    ).toBe("198.51.100.4");
  });

  it("falls back to the socket address and then unknown", () => {
    expect(resolveClientIp({ forwardedFor: null, socketIp: "198.51.100.4", trustedHops: 1 })).toBe(
      "198.51.100.4",
    );
    expect(resolveClientIp({ forwardedFor: undefined, socketIp: undefined, trustedHops: 1 })).toBe(
      "unknown",
    );
  });
});
