import { ContactClient } from "@/components/site/ContactClient";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Asif Brothers Sales & Support",
  description:
    "Get in touch with Asif Brothers for sales, installation quotes, or warranty service. Lahore, Karachi, Islamabad and more.",
};

export default function ContactPage() {
  return <ContactClient />;
}
