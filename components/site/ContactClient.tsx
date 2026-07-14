"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Mail, Phone, MapPin, MessageSquare } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { submitContactMessage } from "@/app/contact/actions";
import { useSiteSettings as useSettings } from "@/hooks/use-settings";

export function ContactClient() {
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const brand = useSettings();

  useEffect(() => {
    const timer = setTimeout(() => setShowMap(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const res = await submitContactMessage(formData);
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Message sent we'll reply within one business day.");
      (e.target as HTMLFormElement).reset();
    }
  }

  return (
    <SiteLayout>
      <section className="container-page py-12 md:py-16">
        <div className="max-w-2xl">
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Contact
          </div>
          <h1 className="text-display text-4xl md:text-5xl mb-3">Let's talk hot water.</h1>
          <p className="text-muted-foreground">
            Sales, installation quotes, warranty service our team replies within one business day.
          </p>
        </div>

        <div className="mt-12 grid lg:grid-cols-[1fr_400px] gap-10">
          <form onSubmit={submit} className="surface-card p-6 md:p-8 space-y-5">
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Your name" name="name" required />
              <Field label="Email" name="email" type="email" required />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Phone" name="phone" />
              <Field label="Subject" name="subject" />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
                Message
              </label>
              <textarea
                name="message"
                rows={6}
                required
                className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <button
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-3 text-sm font-medium disabled:opacity-60"
            >
              <MessageSquare className="h-4 w-4" /> {loading ? "Sending..." : "Send message"}
            </button>
          </form>

          <aside className="space-y-4">
            <Info
              icon={Phone}
              title="Call us"
              body={
                <a href={`tel:${brand.phone}`} className="hover:text-copper">
                  {brand.phone}
                </a>
              }
            />
            <Info
              icon={Mail}
              title="Email"
              body={
                <a href={`mailto:${brand.email}`} className="hover:text-copper">
                  {brand.email}
                </a>
              }
            />
            <Info icon={MapPin} title="Head office" body={brand.address} />
            <div className="surface-card overflow-hidden h-64 relative bg-accent/30 flex items-center justify-center text-sm text-muted-foreground">
              {showMap && brand.mapUrl ? (
                <iframe
                  title="Location map"
                  src={brand.mapUrl}
                  className="w-full h-full border-0 absolute inset-0"
                  loading="lazy"
                  allowFullScreen
                />
              ) : showMap ? (
                <span>Map URL not configured in settings.</span>
              ) : (
                <span>Loading map...</span>
              )}
            </div>
          </aside>
        </div>
      </section>
    </SiteLayout>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">
        {label}
        {required && <span className="text-copper"> *</span>}
      </label>
      <input
        type={type}
        name={name}
        required={required}
        className="w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}
function Info({ icon: Icon, title, body }: { icon: any; title: string; body: React.ReactNode }) {
  return (
    <div className="surface-card p-5 flex gap-4">
      <div className="grid h-10 w-10 place-items-center rounded-md bg-accent text-copper shrink-0">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{title}</div>
        <div className="text-sm mt-1">{body}</div>
      </div>
    </div>
  );
}
