import { db } from "@/lib/db";
import { BRAND } from "@/lib/config";

export async function getSiteSettings() {
  const settings = await db.query.siteSettings.findFirst();

  if (!settings) {
    return {
      companyName: BRAND.name,
      phone: BRAND.phone,
      tagline: BRAND.tagline,
      whatsapp: BRAND.whatsapp,
      email: BRAND.email,
      address: BRAND.address,
      mapUrl: "",
    };
  }

  return settings;
}
