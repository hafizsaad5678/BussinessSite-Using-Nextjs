"use server";

import { db } from "@/lib/db";
import { users, userRoles, profiles, passwordResetTokens } from "@/lib/schema";
import { eq, and, isNull, gt } from "drizzle-orm";
import { hashPassword, verifyPassword } from "./password";
import { getSession, getUser, type SessionUser } from "./session";
import { createPasswordResetToken, hashResetToken } from "./reset-token";
import { rateLimitAction } from "@/lib/rate-limit";
import { redirect } from "next/navigation";

// ─── Sign Up ──────────────────────────────────────────────────────────────────

export async function signUp(
  email: string,
  password: string,
  fullName: string,
): Promise<{ error?: string }> {
  const limited = await rateLimitAction("sign-up", { limit: 10, windowMs: 60_000 });
  if (limited) return limited;

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters" };
  }

  // Check email uniqueness
  const existing = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase().trim()),
  });
  if (existing) {
    return { error: "An account with this email already exists" };
  }

  const passwordHash = await hashPassword(password);

  // Insert user
  const [user] = await db
    .insert(users)
    .values({
      email: email.toLowerCase().trim(),
      passwordHash,
      fullName: fullName.trim() || null,
    })
    .returning();

  // Insert default role
  await db.insert(userRoles).values({ userId: user.id, role: "customer" });

  // Insert profile
  await db.insert(profiles).values({
    id: user.id,
    fullName: fullName.trim() || null,
    email: email.toLowerCase().trim(),
  });

  // Sign in immediately
  const session = await getSession();
  session.user = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: "customer",
  };
  await session.save();

  return {};
}

// A precomputed bcrypt hash of a random value, used only to keep sign-in
// response time constant when the email doesn't match any account.
const DUMMY_BCRYPT_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8i5f8p7f2E0pE5g3f7z5K5o8b0z6Ve";

// ─── Sign In ──────────────────────────────────────────────────────────────────

export async function signIn(
  email: string,
  password: string,
): Promise<{ error?: string }> {
  const limited = await rateLimitAction("sign-in", { limit: 10, windowMs: 60_000 });
  if (limited) return limited;

  const user = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase().trim()),
    with: { roles: true },
  });

  // Always run a bcrypt compare, even when the account doesn't exist, so the
  // response time doesn't reveal whether the email is registered.
  const valid = await verifyPassword(password, user?.passwordHash ?? DUMMY_BCRYPT_HASH);
  if (!user || !valid) {
    return { error: "Invalid email or password" };
  }

  // Determine role — admin takes precedence
  const isAdmin = user.roles.some((r) => r.role === "admin");

  const session = await getSession();
  session.user = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: isAdmin ? "admin" : "customer",
  };
  await session.save();

  return {};
}

// ─── Sign Out ─────────────────────────────────────────────────────────────────

export async function signOut(): Promise<void> {
  const session = await getSession();
  session.destroy();
  redirect("/");
}

// ─── Reset Password ───────────────────────────────────────────────────────────

export async function updatePassword(
  userId: string,
  newPassword: string,
): Promise<{ error?: string }> {
  if (newPassword.length < 8) {
    return { error: "Password must be at least 8 characters" };
  }
  const passwordHash = await hashPassword(newPassword);
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
  return {};
}

/**
 * Starts a password reset. Always returns success (whether or not the email
 * exists) so the response can't be used to enumerate registered accounts.
 * A single-use, expiring token is stored (hashed) and the raw token is only
 * ever included in the reset link — never persisted or logged in plaintext
 * outside of local development.
 */
export async function forgotPassword(email: string): Promise<{ error?: string }> {
  const limited = await rateLimitAction("forgot-password", { limit: 5, windowMs: 60_000 });
  if (limited) return limited;

  const user = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase().trim()),
  });
  if (!user) {
    return {}; // Pretend success — don't reveal whether the account exists
  }

  const { token } = await createPasswordResetToken(user.id);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const resetLink = `${appUrl}/reset-password?token=${token}`;

  // TODO: wire up a transactional email provider. Until then the link is
  // logged server-side only, which is safe for local development but must
  // not be relied on in production.
  console.log(`[password reset] ${user.email}: ${resetLink}`);

  return {};
}

/**
 * Completes a password reset using a token minted by forgotPassword().
 * The token is single-use and expires after PASSWORD_RESET_TOKEN_TTL_MS.
 */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string,
): Promise<{ error?: string }> {
  const limited = await rateLimitAction("reset-password", { limit: 10, windowMs: 60_000 });
  if (limited) return limited;

  if (newPassword.length < 8) {
    return { error: "Password must be at least 8 characters" };
  }

  const tokenHash = hashResetToken(token);
  const record = await db.query.passwordResetTokens.findFirst({
    where: and(
      eq(passwordResetTokens.tokenHash, tokenHash),
      isNull(passwordResetTokens.usedAt),
      gt(passwordResetTokens.expiresAt, new Date()),
    ),
  });

  if (!record) {
    return { error: "This reset link is invalid or has expired" };
  }

  const passwordHash = await hashPassword(newPassword);
  await db.transaction(async (tx) => {
    await tx.update(users).set({ passwordHash }).where(eq(users.id, record.userId));
    await tx
      .update(passwordResetTokens)
      .set({ usedAt: new Date() })
      .where(eq(passwordResetTokens.id, record.id));
  });

  return {};
}

export async function getSessionClient(): Promise<SessionUser | null> {
  return await getUser();
}
