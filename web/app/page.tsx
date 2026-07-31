
import { getCurrentTenant } from "@/lib/tenant";

export default async function HomePage() {
  const tenant = await getCurrentTenant();

  // No tenant means we're on the master/root domain.
  if (!tenant) {
    return (
      <main className="min-h-screen bg-slate-950 text-white">
        <div className="mx-auto flex min-h-screen max-w-6xl items-center px-6">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300">
              Multi-Tenant Platform POC
            </div>

            <h1 className="text-5xl font-bold tracking-tight sm:text-6xl">
              One platform.
              <br />
              Multiple websites.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
              This is the master platform. Each customer gets their own
              website while everything runs from the same Next.js codebase.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="/admin"
                className="rounded-xl bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-200"
              >
                Open Admin
              </a>

              <a
                href="http://customer1.example.local:3000"
                className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-white transition hover:bg-slate-900"
              >
                Customer 1
              </a>

              <a
                href="http://customer2.example.local:3000"
                className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-white transition hover:bg-slate-900"
              >
                Customer 2
              </a>
            </div>

            <div className="mt-16 grid gap-4 sm:grid-cols-3">
              <Feature
                title="Shared Codebase"
                description="All customer websites run from the same Next.js application."
              />

              <Feature
                title="MongoDB Driven"
                description="Customer branding and configuration come from MongoDB."
              />

              <Feature
                title="Wildcard Ready"
                description="The architecture is designed for *.example.com."
              />
            </div>
          </div>
        </div>
      </main>
    );
  }

  const styling = tenant.styling ?? {};

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: styling.secondaryColor || "#f8fafc",
        color: styling.textColor || "#111827",
      }}
    >
      <div className="mx-auto max-w-6xl px-6 py-10">
        {/* Header */}
        <header className="flex items-center justify-between">
          <img
            src={tenant.logoUrl}
            alt={`${tenant.name} logo`}
            className="h-14 w-auto object-contain"
          />

          <div className="rounded-full bg-white/80 px-4 py-2 text-sm shadow-sm">
            {tenant.slug}
          </div>
        </header>

        {/* Hero */}
        <section className="mt-10 overflow-hidden bg-white shadow-xl">
          <img
            src={tenant.imageUrl}
            alt={tenant.name}
            className="h-[360px] w-full object-cover"
          />

          <div className="p-8 sm:p-12">
            <p
              className="text-sm font-semibold uppercase tracking-widest"
              style={{
                color: styling.primaryColor || "#2563eb",
              }}
            >
              Welcome
            </p>

            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              {tenant.name}
            </h1>

            <p className="mt-5 max-w-2xl text-lg text-gray-600">
              This customer website is being served by the shared
              multi-tenant Next.js application.
            </p>
          </div>
        </section>

        {/* Form */}
        {tenant.form?.enabled && (
          <section className="mt-10 bg-white p-8 shadow-xl sm:p-12">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold">
                {tenant.form.title}
              </h2>

              {tenant.form.description && (
                <p className="mt-3 text-gray-600">
                  {tenant.form.description}
                </p>
              )}

              <form className="mt-8 space-y-5">
                {tenant.form.fields?.map(
                  (field: {
                    name: string;
                    label: string;
                    type: string;
                    required: boolean;
                  }) => (
                    <div key={field.name}>
                      <label
                        htmlFor={field.name}
                        className="mb-2 block text-sm font-semibold"
                      >
                        {field.label}
                        {field.required && (
                          <span className="ml-1 text-red-500">
                            *
                          </span>
                        )}
                      </label>

                      {field.type === "textarea" ? (
                        <textarea
                          id={field.name}
                          name={field.name}
                          required={field.required}
                          rows={5}
                          className="w-full border border-gray-200 bg-white p-3 outline-none transition focus:ring-2"
                          style={{
                            borderRadius:
                              styling.borderRadius || "12px",
                          }}
                        />
                      ) : (
                        <input
                          id={field.name}
                          name={field.name}
                          type={field.type}
                          required={field.required}
                          className="w-full border border-gray-200 bg-white p-3 outline-none transition focus:ring-2"
                          style={{
                            borderRadius:
                              styling.borderRadius || "12px",
                          }}
                        />
                      )}
                    </div>
                  )
                )}

                <button
                  type="button"
                  className="px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor:
                      styling.primaryColor || "#2563eb",
                    borderRadius:
                      styling.borderRadius || "12px",
                  }}
                >
                  Submit
                </button>
              </form>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="py-10 text-center text-sm text-gray-500">
          Powered by the Multi-Tenant Platform
        </footer>
      </div>
    </main>
  );
}

function Feature({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <h2 className="font-semibold text-white">{title}</h2>

      <p className="mt-2 text-sm leading-6 text-slate-400">
        {description}
      </p>
    </div>
  );
}
