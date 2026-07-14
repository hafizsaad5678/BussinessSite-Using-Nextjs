import { db } from "@/lib/db";

export async function getSiteSettings() {
  const settings = await db.query.siteSettings.findFirst();
  
  if (!settings) {
    return {
      companyName: "Gyzer",
      phone: "",
      tagline: "",
      whatsapp: "",
      email: "",
      address: "",
      mapUrl: "",
    };
  }

  return settings;
}
