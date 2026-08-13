import { getCurrentTenant } from "@/lib/tenant";
import TenantClientPage from "./TenantClientPage";
import ThemeToggle from "./ThemeToggle";

export default async function HomePage() {
  const tenant = await getCurrentTenant();

  // Master Platform Landing Page
  if (!tenant) {
    return (
      <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-slate-200 dark:selection:bg-slate-800 transition-colors duration-200">
        {/* Navigation */}
        <header className="border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-slate-800 dark:bg-slate-200 flex items-center justify-center font-semibold text-white dark:text-slate-950 text-sm">
                M
              </div>
              <span className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                MultiTenant Platform
              </span>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <a
                href="/admin"
                className="rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-medium text-white dark:text-slate-950 transition hover:opacity-90 shadow-xs"
              >
                Admin Panel
              </a>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 px-3.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-500"></span>
              Enterprise Architecture
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-slate-900 dark:text-white leading-tight">
              Multi-Tenant Site Management.
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-400 max-w-2xl">
              Power isolated, custom-styled client websites from a single application codebase and shared database structure.
            </p>

            <div className="mt-8 flex flex-wrap gap-3 items-center">
              <a
                href="/admin"
                className="rounded-lg bg-slate-900 dark:bg-slate-100 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 transition hover:opacity-90 shadow-xs"
              >
                Open Admin Dashboard
              </a>

              <a
                href="http://customer1.example.local:3000"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 transition hover:border-slate-400 dark:hover:border-slate-700"
              >
                Customer 1 Site
              </a>

              <a
                href="http://customer2.example.local:3000"
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 transition hover:border-slate-400 dark:hover:border-slate-700"
              >
                Customer 2 Site
              </a>
            </div>
          </div>

          {/* Feature Highlights Grid */}
          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              title="Host Header Proxy"
              description="Routes requests seamlessly based on incoming subdomain or custom domain header."
            />
            <FeatureCard
              title="Lead Management"
              description="Capture and isolate customer form submissions directly per tenant in MongoDB."
            />
            <FeatureCard
              title="Custom Styling Engine"
              description="Configure brand palettes, typography, hero content, and dynamic form fields."
            />
          </div>
        </div>

        <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-8 text-center text-xs text-slate-500">
          MultiTenant Platform
        </footer>
      </main>
    );
  }

  // Render tenant client website template
  return <TenantClientPage tenant={tenant} />;
}

function FeatureCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900 p-5 shadow-xs transition hover:border-slate-300 dark:hover:border-slate-700">
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>
    </div>
  );
}
