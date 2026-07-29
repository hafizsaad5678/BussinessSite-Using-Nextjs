import { z } from "zod";

/**
 * Validates required environment variables once at startup instead of
 * letting missing values fail later as a confusing runtime error deep in a
 * request (e.g. a bare `undefined` passed to the Postgres client or iron-session).
 */
const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET must be at least 32 characters"),
  NEXT_PUBLIC_APP_URL: z.string().optional(),
  NEXT_PUBLIC_IMG_PLACEHOLDER: z.string().optional(),
  NEXT_PUBLIC_IMG_AVATAR: z.string().optional(),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
    throw new Error(`Invalid environment configuration — ${issues}`);
  }
  return parsed.data;
}

export const env = loadEnv();
