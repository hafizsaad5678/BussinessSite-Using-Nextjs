"use server";

import { createContactMessage } from "@/lib/data/messages";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(30).optional(),
  subject: z.string().trim().max(150).optional(),
  message: z.string().trim().min(10, "Tell us a bit more").max(2000),
});

export async function submitContactMessage(formData: FormData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    await createContactMessage(parsed.data);
    return { success: true };
  } catch (e) {
    return { error: "Could not send message" };
  }
}
