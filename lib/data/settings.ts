import { db } from "@/lib/db";
import { siteSettings } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

const DEFAULT_SETTINGS = {
  id: 1,
  companyName: "Asif Brothers",
  tagline: "Engineering Hot Water for Pakistan",
  phone: "+92 309 8663850",
  whatsapp: "923098663850",
  email: "ghamzahmza123@gmail.com",
  address: "Industrial Area, Gujranwala, Pakistan",
  updatedAt: new Date(),
};

export const getSiteSettings = unstable_cache(
  async () => {
    try {
      const row = await db.query.siteSettings.findFirst({
        where: eq(siteSettings.id, 1),
      });
      return row ?? DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },
  ["site_settings"],
  { revalidate: 3600 },
);
