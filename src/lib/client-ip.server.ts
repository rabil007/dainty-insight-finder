import { getRequestHeader, getRequestIP } from "@tanstack/react-start/server";

import { resolveClientIp } from "@/lib/admin-rate-limit";
import { getServerConfig } from "@/lib/config.server";

/** Client IP for rate limiting. See resolveClientIp for the trust rules. */
export function getTrustedClientIp() {
  try {
    return resolveClientIp({
      forwardedFor: getRequestHeader("x-forwarded-for"),
      socketIp: getRequestIP(),
      trustedHops: getServerConfig().trustedProxyHops,
    });
  } catch {
    return "unknown";
  }
}
