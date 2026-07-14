"use client";

import { createContext, useContext } from "react";

export const SettingsContext = createContext<any>(null);

export function SettingsProvider({ settings, children }: { settings: any, children: React.ReactNode }) {
  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSiteSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    // Fallback if used outside provider (shouldn't happen)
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
  return context;
}
