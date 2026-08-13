"use client";

import { useState } from "react";
import ThemeToggle from "./ThemeToggle";

type Field = {
  name: string;
  label: string;
  type: string;
  required: boolean;
  options?: string[];
};

type Tenant = {
  _id: string;
  slug: string;
  name: string;
  customDomain?: string;
  status: "active" | "draft" | "maintenance";
  logoUrl?: string;
  imageUrl?: string;
  hero?: {
    title?: string;
    subtitle?: string;
    ctaText?: string;
    ctaUrl?: string;
  };
  navLinks?: { label: string; href: string }[];
  features?: { title: string; description: string; icon?: string }[];
  socialLinks?: { twitter?: string; github?: string; linkedin?: string };
  styling?: {
    primaryColor?: string;
    secondaryColor?: string;
    textColor?: string;
    borderRadius?: string;
  };
  form?: {
    enabled?: boolean;
    title?: string;
    description?: string;
    fields?: Field[];
  };
};

export default function TenantClientPage({ tenant }: { tenant: Tenant }) {
  const styling = tenant.styling ?? {};
  const primaryColor = styling.primaryColor || "#546E7A"; // Pantone Pastel Slate
  const borderRadius = styling.borderRadius || "12px";

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleInputChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(false);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
      const response = await fetch(
        `${API_URL}/api/tenants/${encodeURIComponent(tenant.slug)}/submissions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        }
      );

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || "Failed to submit form");
      }

      setSubmitSuccess(true);
      setFormData({});
    } catch (err: any) {
      setSubmitError(err.message || "An error occurred while submitting.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen font-sans transition-colors duration-200 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Maintenance or Draft Status Banner */}
      {tenant.status !== "active" && (
        <div className="bg-amber-100 dark:bg-amber-950/80 py-2 px-4 text-center text-xs font-medium text-amber-900 dark:text-amber-200 border-b border-amber-200 dark:border-amber-900">
          Status Notice: This website is currently in{" "}
          <span className="uppercase font-semibold">{tenant.status}</span> mode.
        </div>
      )}

      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            {tenant.logoUrl ? (
              <img
                src={tenant.logoUrl}
                alt={tenant.name}
                className="h-8 max-w-[180px] object-contain"
              />
            ) : (
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {tenant.name}
              </span>
            )}
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            {tenant.navLinks && tenant.navLinks.length > 0 ? (
              tenant.navLinks.map((link, idx) => (
                <a key={idx} href={link.href} className="transition hover:text-slate-900 dark:hover:text-white">
                  {link.label}
                </a>
              ))
            ) : (
              <>
                <a href="#hero" className="transition hover:text-slate-900 dark:hover:text-white">
                  Overview
                </a>
                <a href="#features" className="transition hover:text-slate-900 dark:hover:text-white">
                  Services
                </a>
                <a href="#contact" className="transition hover:text-slate-900 dark:hover:text-white">
                  Contact
                </a>
              </>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a
              href="#contact"
              className="rounded-lg px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 shadow-xs"
              style={{
                backgroundColor: primaryColor,
                borderRadius: borderRadius,
              }}
            >
              Get in Touch
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10 space-y-12">
        {/* Hero Section */}
        <section id="hero" className="relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs" style={{ borderRadius }}>
          {tenant.imageUrl && (
            <div className="relative h-[320px] sm:h-[400px] w-full overflow-hidden">
              <img
                src={tenant.imageUrl}
                alt={tenant.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-slate-950/40" />
              <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 text-white">
                <span className="inline-block px-2.5 py-1 text-xs font-medium uppercase tracking-wider rounded-md bg-white/20 backdrop-blur-md mb-2">
                  {tenant.slug}
                </span>
                <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
                  {tenant.hero?.title || tenant.name}
                </h1>
              </div>
            </div>
          )}

          <div className="p-8 sm:p-10">
            {!tenant.imageUrl && (
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
                {tenant.hero?.title || tenant.name}
              </h1>
            )}

            <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {tenant.hero?.subtitle ||
                "Providing specialized enterprise solutions and technical services tailored for your requirements."}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={tenant.hero?.ctaUrl || "#contact"}
                className="px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:opacity-90"
                style={{
                  backgroundColor: primaryColor,
                  borderRadius: borderRadius,
                }}
              >
                {tenant.hero?.ctaText || "Contact Us"}
              </a>

              <a
                href="#features"
                className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 transition hover:bg-slate-200 dark:hover:bg-slate-700"
                style={{ borderRadius }}
              >
                View Services
              </a>
            </div>
          </div>
        </section>

        {/* Feature & Capabilities Showcase */}
        {tenant.features && tenant.features.length > 0 && (
          <section id="features" className="space-y-6">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Services & Solutions
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Core technical capabilities designed to support operations.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tenant.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 p-6 border border-slate-200/80 dark:border-slate-800/80 shadow-xs"
                  style={{ borderRadius }}
                >
                  <div
                    className="mb-4 h-2 w-8 rounded-full"
                    style={{ backgroundColor: primaryColor }}
                  />
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{feat.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Dynamic Contact Form Section */}
        {tenant.form?.enabled && (
          <section id="contact" className="bg-white dark:bg-slate-900 p-8 sm:p-10 border border-slate-200/80 dark:border-slate-800/80 shadow-xs" style={{ borderRadius }}>
            <div className="max-w-xl">
              <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {tenant.form.title || `Contact ${tenant.name}`}
                </h2>
                {tenant.form.description && (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{tenant.form.description}</p>
                )}
              </div>

              {submitSuccess ? (
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 p-6 text-emerald-900 dark:text-emerald-200">
                  <h3 className="text-lg font-semibold">Message Received</h3>
                  <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                    Thank you. Your submission has been logged and received by {tenant.name}.
                  </p>
                  <button
                    onClick={() => setSubmitSuccess(false)}
                    className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    Submit Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {submitError && (
                    <div className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 p-3 text-xs font-medium text-red-700 dark:text-red-300">
                      {submitError}
                    </div>
                  )}

                  {tenant.form.fields?.map((field) => (
                    <div key={field.name}>
                      <label htmlFor={field.name} className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {field.label}
                        {field.required && <span className="ml-1 text-red-500">*</span>}
                      </label>

                      {field.type === "textarea" ? (
                        <textarea
                          id={field.name}
                          name={field.name}
                          required={field.required}
                          rows={4}
                          value={formData[field.name] || ""}
                          onChange={(e) => handleInputChange(field.name, e.target.value)}
                          className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-3 text-sm outline-none focus:border-slate-500"
                          style={{ borderRadius }}
                        />
                      ) : (
                        <input
                          id={field.name}
                          name={field.name}
                          type={field.type}
                          required={field.required}
                          value={formData[field.name] || ""}
                          onChange={(e) => handleInputChange(field.name, e.target.value)}
                          className="w-full border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-3 text-sm outline-none focus:border-slate-500"
                          style={{ borderRadius }}
                        />
                      )}
                    </div>
                  ))}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 shadow-xs"
                    style={{
                      backgroundColor: primaryColor,
                      borderRadius: borderRadius,
                    }}
                  >
                    {submitting ? "Submitting..." : "Send Message"}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="pt-8 pb-12 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 flex flex-col items-center gap-3">
          {tenant.socialLinks && (
            <div className="flex gap-4 font-medium text-slate-600 dark:text-slate-400">
              {tenant.socialLinks.twitter && (
                <a href={tenant.socialLinks.twitter} target="_blank" rel="noreferrer" className="hover:text-slate-900 dark:hover:text-white">
                  Twitter
                </a>
              )}
              {tenant.socialLinks.github && (
                <a href={tenant.socialLinks.github} target="_blank" rel="noreferrer" className="hover:text-slate-900 dark:hover:text-white">
                  GitHub
                </a>
              )}
              {tenant.socialLinks.linkedin && (
                <a href={tenant.socialLinks.linkedin} target="_blank" rel="noreferrer" className="hover:text-slate-900 dark:hover:text-white">
                  LinkedIn
                </a>
              )}
            </div>
          )}
          <p>© {new Date().getFullYear()} {tenant.name}. MultiTenant Platform.</p>
        </footer>
      </div>
    </div>
  );
}
