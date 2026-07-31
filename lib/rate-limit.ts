import { headers } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { rateLimitEntries } from "@/lib/schema";

type RateLimitOptions = {
  /** Max requests allowed inside the window. */
  limit: number;
  /** Window size in milliseconds. */
  windowMs: number;
};

/**
 * Fixed-window rate limiter backed by `rate_limit_entries`. Safe under
 * concurrent requests: the upsert's ON CONFLICT branch does the
 * increment-or-reset decision in a single statement rather than a
 * read-then-write round trip.
 */
export async function checkRateLimit(key: string, { limit, windowMs }: RateLimitOptions): Promise<{ allowed: boolean }> {
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  const rows = await db
    .insert(rateLimitEntries)
    .values({ key, count: 1, resetAt })
    .onConflictDoUpdate({
      target: rateLimitEntries.key,
      set: {
        count: sql`case when ${rateLimitEntries.resetAt} < ${now.toISOString()}::timestamptz
          then 1
          else ${rateLimitEntries.count} + 1
        end`,
        resetAt: sql`case when ${rateLimitEntries.resetAt} < ${now.toISOString()}::timestamptz
          then ${resetAt.toISOString()}::timestamptz
          else ${rateLimitEntries.resetAt}
        end`,
      },
    })
    .returning({ count: rateLimitEntries.count });

  const count = rows[0]?.count ?? 1;
  return { allowed: count <= limit };
}

/** Best-effort client IP from standard proxy headers; falls back to a shared bucket if unavailable. */
export async function getClientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return h.get("x-real-ip") ?? "unknown";
}

/**
 * Throws-free helper for Server Actions: returns an `{ error }` result when
 * the caller has exceeded the limit for `action`, or `null` when it's fine.
 * `const limited = await rateLimitAction("sign-in", { limit: 10, windowMs: 60_000 }); if (limited) return limited;`
 */
export async function rateLimitAction(
  action: string,
  options: RateLimitOptions,
): Promise<{ error: string } | null> {
  const ip = await getClientIp();
  const { allowed } = await checkRateLimit(`${action}:${ip}`, options);
  if (!allowed) {
    return { error: "Too many attempts. Please try again in a minute." };
  }
  return null;
}
