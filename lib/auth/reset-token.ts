import crypto from "crypto";
import { db } from "@/lib/db";
import { passwordResetTokens } from "@/lib/schema";
import { eq } from "drizzle-orm";

export const PASSWORD_RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

/** SHA-256 hex digest — used so only a hash of the reset token ever touches the database. */
export function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Creates a single-use password reset token for a user. The raw token is
 * returned once (to be emailed/logged) and never stored — only its hash is
 * persisted, alongside an expiry.
 */
export async function createPasswordResetToken(
  userId: string,
): Promise<{ token: string; expiresAt: Date }> {
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashResetToken(token);
  const expiresAt = new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS);

  // Invalidate any previous outstanding tokens for this user first.
  await db.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));

  await db.insert(passwordResetTokens).values({ userId, tokenHash, expiresAt });

  return { token, expiresAt };
}
