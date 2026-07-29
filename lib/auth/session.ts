import { getIronSession, IronSession } from "iron-session";
import { cookies } from "next/headers";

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
  password: process.env.SESSION_SECRET!,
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
 */
export async function requireAdminAction(): Promise<{ error: string } | null> {
  const user = await getUser();
  if (!user || user.role !== "admin") {
    return { error: "Unauthorized" };
  }
  return null;
}
