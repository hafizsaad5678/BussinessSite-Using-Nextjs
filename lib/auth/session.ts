import { getIronSession, IronSession } from "iron-session";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { userRoles } from "@/lib/schema";
import { and, eq } from "drizzle-orm";
import { env } from "@/lib/env";

export type SessionUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: "admin" | "customer";
};

export type SessionData = {
  user?: SessionUser;
};

const sessionOptions = {
  password: env.SESSION_SECRET,
  cookieName: "gyzer_session",
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 24 * 30, // 30 days
  },
};

export async function getSession(): Promise<IronSession<SessionData>> {
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

export async function getUser(): Promise<SessionUser | null> {
  const session = await getSession();
  return session.user ?? null;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "admin") {
    throw new Error("FORBIDDEN");
  }
  return user;
}

/**
 * Shared guard for admin Server Actions. Returns an `{ error }` result when the
 * caller is not an admin, or `null` when the check passes — callers do
 * `const authError = await requireAdminAction(); if (authError) return authError;`
 * so every admin action enforces the same check the same way.
 *
 * The admin role is re-verified against the database rather than trusted
 * from the session cookie alone: the cookie can carry a role for up to 30
 * days, so trusting it here would let a revoked admin keep acting as one
 * until the cookie expires.
 */
export async function requireAdminAction(): Promise<{ error: string } | null> {
  const user = await getUser();
  if (!user) {
    return { error: "Unauthorized" };
  }

  const stillAdmin = await db.query.userRoles.findFirst({
    where: and(eq(userRoles.userId, user.id), eq(userRoles.role, "admin")),
  });
  if (!stillAdmin) {
    return { error: "Unauthorized" };
  }

  return null;
}
