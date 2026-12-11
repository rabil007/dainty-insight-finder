export const RATE_LIMIT_MESSAGE = "Too many login attempts. Please wait 15 minutes and try again.";

export type RateLimitScope = "ip" | "email" | "ip_email";

export type RateLimitRecord = {
  failureCount: number;
  windowStartedAt: number;
  lockedUntil: number | null;
};

export type RateLimitConfig = {
  maxFailures: number;
  windowMs: number;
  lockMs: number;
};

export const RATE_LIMITS: Record<RateLimitScope, RateLimitConfig> = {
  ip_email: { maxFailures: 5, windowMs: 15 * 60 * 1000, lockMs: 15 * 60 * 1000 },
  ip: { maxFailures: 25, windowMs: 15 * 60 * 1000, lockMs: 15 * 60 * 1000 },
  email: { maxFailures: 20, windowMs: 60 * 60 * 1000, lockMs: 15 * 60 * 1000 },
};

export function normalizeRateLimitEmail(email: string) {
  return email.toLowerCase().trim();
}

export function buildAttemptKeys(ip: string, email: string) {
  const normalizedEmail = normalizeRateLimitEmail(email);
  const normalizedIp = ip.trim() || "unknown";
  return {
    ip: normalizedIp,
    email: normalizedEmail,
    ip_email: `${normalizedIp}|${normalizedEmail}`,
  } as const;
}

export function isRateLimited(record: RateLimitRecord | undefined, now: number) {
  return Boolean(record?.lockedUntil && now < record.lockedUntil);
}

export function nextFailureState(
  record: RateLimitRecord | undefined,
  now: number,
  config: RateLimitConfig,
): RateLimitRecord {
  const windowExpired = !record || now - record.windowStartedAt >= config.windowMs;
  const base: RateLimitRecord = windowExpired
    ? { failureCount: 0, windowStartedAt: now, lockedUntil: null }
    : {
        failureCount: record.failureCount,
        windowStartedAt: record.windowStartedAt,
        lockedUntil: record.lockedUntil && now < record.lockedUntil ? record.lockedUntil : null,
      };

  const failureCount = base.failureCount + 1;
  if (failureCount >= config.maxFailures) {
    return {
      failureCount: 0,
      windowStartedAt: now,
      lockedUntil: now + config.lockMs,
    };
  }

  return {
    failureCount,
    windowStartedAt: base.windowStartedAt,
    lockedUntil: null,
  };
}

/**
 * Resolve the client IP without trusting values the client can set.
 *
 * Each trusted reverse proxy appends the address it received the request from
 * to X-Forwarded-For, so only the right-most `trustedHops` entries are reliable.
 * Anything to the left can be forged by the client and is ignored. With no
 * trusted proxies (or no header) the socket address is used.
 */
export function resolveClientIp({
  forwardedFor,
  socketIp,
  trustedHops,
}: {
  forwardedFor: string | null | undefined;
  socketIp: string | null | undefined;
  trustedHops: number;
}) {
  if (trustedHops > 0 && forwardedFor) {
    const hops = forwardedFor
      .split(",")
      .map((hop) => hop.trim())
      .filter(Boolean);
    const candidate = hops.length >= trustedHops ? hops[hops.length - trustedHops] : hops[0];
    if (candidate) return candidate.slice(0, 128);
  }

  const socket = socketIp?.trim();
  if (socket) return socket.slice(0, 128);

  return "unknown";
}

export function isStaleRateLimitRecord(record: RateLimitRecord, now: number, maxAgeMs: number) {
  const unlocked = !record.lockedUntil || now >= record.lockedUntil;
  return unlocked && now - record.windowStartedAt >= maxAgeMs;
}
