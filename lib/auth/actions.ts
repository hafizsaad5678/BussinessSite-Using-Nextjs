"use server";

import { db } from "@/lib/db";
import { users, userRoles, profiles } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword } from "./password";
import { getSession, getUser, type SessionUser } from "./session";
import { redirect } from "next/navigation";

// ─── Sign Up ──────────────────────────────────────────────────────────────────

export async function signUp(
  email: string,
  password: string,
  fullName: string,
): Promise<{ error?: string }> {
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

// ─── Sign In ──────────────────────────────────────────────────────────────────

export async function signIn(
  email: string,
  password: string,
): Promise<{ error?: string }> {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase().trim()),
    with: { roles: true },
  });

  if (!user) {
    return { error: "Invalid email or password" };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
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

export async function forgotPassword(email: string): Promise<{ error?: string }> {
  // In a real app we would generate a token and send an email.
  // For Phase 2 we mock this step.
  const user = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase().trim()),
  });
  if (!user) {
    return {}; // Pretend success
  }
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  console.log(`[MOCK EMAIL] Reset link: ${appUrl}/reset-password?email=${encodeURIComponent(user.email)}`);
  return {};
}

export async function resetPasswordWithEmail(email: string, newPassword: string): Promise<{ error?: string }> {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase().trim()),
  });
  if (!user) {
    return { error: "Invalid request" };
  }
  if (newPassword.length < 8) {
    return { error: "Password must be at least 8 characters" };
  }
  const passwordHash = await hashPassword(newPassword);
  await db.update(users).set({ passwordHash }).where(eq(users.id, user.id));
  return {};
}

export async function getSessionClient(): Promise<SessionUser | null> {
  return await getUser();
}
