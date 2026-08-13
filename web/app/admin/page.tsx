"use client";

import { useEffect, useState } from "react";

import ThemeToggle from "../ThemeToggle";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type Field = {
  name: string;
  label: string;
  type: string;
  required: boolean;
};

type Feature = {
  title: string;
  description: string;
  icon?: string;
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
  features?: Feature[];
  socialLinks?: { twitter?: string; github?: string; linkedin?: string };
  styling?: {
    primaryColor?: string;
    secondaryColor?: string;
    textColor?: string;
    borderRadius?: string;
    fontStyle?: string;
  };
  form?: {
    enabled?: boolean;
    title?: string;
    description?: string;
    fields?: Field[];
  };
  submissionCount?: number;
};

type Submission = {
  _id: string;
  tenantSlug: string;
  data: Record<string, any>;
  status: "new" | "read" | "archived";
  createdAt: string;
};

type Stats = {
  totalTenants: number;
  activeTenants: number;
  totalSubmissions: number;
};

export default function AdminPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [stats, setStats] = useState<Stats>({ totalTenants: 0, activeTenants: 0, totalSubmissions: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [viewingLeadsTenant, setViewingLeadsTenant] = useState<Tenant | null>(null);

  async function loadData() {
    try {
      setLoading(true);
      const [tenantsRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/api/tenants`),
        fetch(`${API_URL}/api/tenants/stats`),
      ]);

      if (tenantsRes.ok) {
        const tenantsData = await tenantsRes.json();
        setTenants(tenantsData);
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (error) {
      console.error("Failed to load admin data:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function deleteTenant(slug: string) {
    if (!window.confirm(`Delete tenant "${slug}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/tenants/${slug}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete tenant");
      }

      await loadData();
    } catch (error) {
      console.error(error);
      alert("Failed to delete tenant");
    }
  }

  const filteredTenants = tenants.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.slug.toLowerCase().includes(search.toLowerCase()) ||
      (t.customDomain && t.customDomain.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans selection:bg-slate-200 dark:selection:bg-slate-800 transition-colors duration-200">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-slate-800 dark:bg-slate-200 flex items-center justify-center font-bold text-white dark:text-slate-950 text-xs">
              M
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">Admin Console</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Multi-Tenant Management</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={() => {
                setIsCreating(true);
                setEditingTenant(null);
              }}
              className="rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 transition hover:opacity-90 shadow-xs"
            >
              + Create Tenant
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8 space-y-8">
        {/* Overview Stats Cards */}
        <div className="grid gap-5 sm:grid-cols-3">
          <StatCard title="Total Tenants" value={stats.totalTenants} sub="Registered Client Sites" />
          <StatCard title="Active Sites" value={stats.activeTenants} sub="Live Sites" />
          <StatCard title="Total Submissions" value={stats.totalSubmissions} sub="Captured Form Submissions" />
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Filter by name, slug, domain..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none focus:border-slate-400 dark:focus:border-slate-700"
            />
          </div>

          <div className="flex gap-1.5 w-full sm:w-auto">
            {["all", "active", "draft", "maintenance"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition ${
                  statusFilter === st
                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950 shadow-xs"
                    : "bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 border border-slate-200 dark:border-slate-800"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Tenant Cards Grid */}
        {loading ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center text-xs text-slate-500">
            Loading tenants...
          </div>
        ) : filteredTenants.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">No Tenants Found</h3>
            <p className="mt-1 text-xs text-slate-500">Adjust search or filter query.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredTenants.map((t) => (
              <div
                key={t._id}
                className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition"
              >
                {/* Cover Header */}
                <div className="relative h-28 bg-slate-100 dark:bg-slate-950 overflow-hidden">
                  {t.imageUrl ? (
                    <img src={t.imageUrl} alt={t.name} className="h-full w-full object-cover opacity-75 dark:opacity-60" />
                  ) : (
                    <div
                      className="h-full w-full opacity-30"
                      style={{ backgroundColor: t.styling?.primaryColor || "#546E7A" }}
                    />
                  )}
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={t.status} />
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.name}</h3>

                    <p className="mt-1 text-xs text-slate-500 font-mono">
                      {t.slug}.example.local:3000
                    </p>

                    {t.customDomain && (
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400 font-mono">
                        Domain: {t.customDomain}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>Submissions</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                        {t.submissionCount || 0}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <a
                        href={`http://${t.slug}.example.local:3000`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 rounded-md bg-slate-100 dark:bg-slate-800 py-1.5 text-center text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      >
                        View Site
                      </a>

                      <button
                        onClick={() => {
                          setEditingTenant(t);
                          setIsCreating(false);
                        }}
                        className="rounded-md border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => setViewingLeadsTenant(t)}
                        className="rounded-md bg-slate-200 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700"
                      >
                        Leads ({t.submissionCount || 0})
                      </button>

                      <button
                        onClick={() => deleteTenant(t.slug)}
                        className="rounded-md border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 px-2.5 py-1.5 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tenant Modal Builder */}
      {(isCreating || editingTenant) && (
        <TenantBuilderModal
          tenant={editingTenant}
          onClose={() => {
            setIsCreating(false);
            setEditingTenant(null);
          }}
          onSave={() => {
            setIsCreating(false);
            setEditingTenant(null);
            loadData();
          }}
        />
      )}

      {/* Leads Viewer Modal */}
      {viewingLeadsTenant && (
        <LeadsViewerModal
          tenant={viewingLeadsTenant}
          onClose={() => setViewingLeadsTenant(null)}
          onRefresh={loadData}
        />
      )}
    </main>
  );
}

function StatCard({ title, value, sub }: { title: string; value: number; sub: string }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs">
      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{title}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{sub}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: "active" | "draft" | "maintenance" }) {
  const styles = {
    active: "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    draft: "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800",
    maintenance: "bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800",
  };
  return (
    <span className={`px-2 py-0.5 text-xs font-semibold uppercase tracking-wider rounded-md border ${styles[status]}`}>
      {status}
    </span>
  );
}

// Modal for Creating & Editing Tenant
function TenantBuilderModal({
  tenant,
  onClose,
  onSave,
}: {
  tenant: Tenant | null;
  onClose: () => void;
  onSave: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"general" | "branding" | "content" | "form">("general");
  const [loading, setLoading] = useState(false);

  const [formState, setFormState] = useState<Partial<Tenant>>({
    slug: tenant?.slug || "",
    name: tenant?.name || "",
    customDomain: tenant?.customDomain || "",
    status: tenant?.status || "active",
    logoUrl: tenant?.logoUrl || "",
    imageUrl: tenant?.imageUrl || "",
    hero: tenant?.hero || {
      title: "",
      subtitle: "",
      ctaText: "Contact Us",
      ctaUrl: "#contact",
    },
    features: tenant?.features || [
      { title: "Capability 1", description: "Service overview 1" },
      { title: "Capability 2", description: "Service overview 2" },
    ],
    styling: tenant?.styling || {
      primaryColor: "#546E7A",
      secondaryColor: "#F8FAFC",
      textColor: "#1E293B",
      borderRadius: "12px",
    },
    form: tenant?.form || {
      enabled: true,
      title: "Contact Us",
      description: "Send us a message.",
      fields: [
        { name: "name", label: "Full Name", type: "text", required: true },
        { name: "email", label: "Email Address", type: "email", required: true },
        { name: "message", label: "Your Message", type: "textarea", required: true },
      ],
    },
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = tenant
        ? `${API_URL}/api/tenants/${tenant.slug}`
        : `${API_URL}/api/tenants`;
      const method = tenant ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formState),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to save tenant");
      }

      onSave();
    } catch (err: any) {
      alert(err.message || "Failed to save tenant");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-6 overflow-y-auto">
      <div className="w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {tenant ? `Edit Tenant: ${tenant.name}` : "Create New Tenant"}
            </h2>
            <p className="text-xs text-slate-500">Configure tenant parameters, styling, and content</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-lg font-bold">
            Close
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-6 gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {[
            { id: "general", label: "General & Domain" },
            { id: "branding", label: "Branding & Theme" },
            { id: "content", label: "Hero & Content" },
            { id: "form", label: "Contact Form" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-3 border-b-2 transition ${
                activeTab === tab.id
                  ? "border-slate-900 dark:border-slate-100 text-slate-900 dark:text-slate-100 font-bold"
                  : "border-transparent hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4 flex-1">
          {activeTab === "general" && (
            <div className="space-y-4">
              <InputField
                label="Tenant Name"
                value={formState.name || ""}
                onChange={(v) => setFormState({ ...formState, name: v })}
                placeholder="Acme Corporation"
                required
              />
              <InputField
                label="Subdomain Slug (*.example.local)"
                value={formState.slug || ""}
                onChange={(v) => setFormState({ ...formState, slug: v })}
                placeholder="acme"
                disabled={!!tenant}
                required
              />
              <InputField
                label="Custom Domain (Optional)"
                value={formState.customDomain || ""}
                onChange={(v) => setFormState({ ...formState, customDomain: v })}
                placeholder="acme.local"
              />
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Status
                </label>
                <select
                  value={formState.status || "active"}
                  onChange={(e) => setFormState({ ...formState, status: e.target.value as any })}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-slate-500"
                >
                  <option value="active">Active (Published)</option>
                  <option value="draft">Draft (Private)</option>
                  <option value="maintenance">Maintenance Mode</option>
                </select>
              </div>
            </div>
          )}

          {activeTab === "branding" && (
            <div className="space-y-4">
              <InputField
                label="Logo Image URL"
                value={formState.logoUrl || ""}
                onChange={(v) => setFormState({ ...formState, logoUrl: v })}
                placeholder="https://..."
              />
              <InputField
                label="Cover Image URL"
                value={formState.imageUrl || ""}
                onChange={(v) => setFormState({ ...formState, imageUrl: v })}
                placeholder="https://..."
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Primary Brand Color
                  </label>
                  <input
                    type="color"
                    value={formState.styling?.primaryColor || "#546E7A"}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        styling: { ...formState.styling, primaryColor: e.target.value },
                      })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-1 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Background Color
                  </label>
                  <input
                    type="color"
                    value={formState.styling?.secondaryColor || "#F8FAFC"}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        styling: { ...formState.styling, secondaryColor: e.target.value },
                      })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-1 cursor-pointer"
                  />
                </div>
              </div>
              <InputField
                label="Border Radius"
                value={formState.styling?.borderRadius || "12px"}
                onChange={(v) =>
                  setFormState({
                    ...formState,
                    styling: { ...formState.styling, borderRadius: v },
                  })
                }
                placeholder="12px"
              />
            </div>
          )}

          {activeTab === "content" && (
            <div className="space-y-4">
              <InputField
                label="Hero Title Headline"
                value={formState.hero?.title || ""}
                onChange={(v) =>
                  setFormState({
                    ...formState,
                    hero: { ...formState.hero, title: v },
                  })
                }
                placeholder="Welcome to Acme"
              />
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Hero Subtitle
                </label>
                <textarea
                  value={formState.hero?.subtitle || ""}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      hero: { ...formState.hero, subtitle: e.target.value },
                    })
                  }
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-slate-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="CTA Button Text"
                  value={formState.hero?.ctaText || "Contact Us"}
                  onChange={(v) =>
                    setFormState({
                      ...formState,
                      hero: { ...formState.hero, ctaText: v },
                    })
                  }
                />
                <InputField
                  label="CTA Target Link"
                  value={formState.hero?.ctaUrl || "#contact"}
                  onChange={(v) =>
                    setFormState({
                      ...formState,
                      hero: { ...formState.hero, ctaUrl: v },
                    })
                  }
                />
              </div>
            </div>
          )}

          {activeTab === "form" && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="formEnabled"
                  checked={formState.form?.enabled ?? true}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      form: { ...formState.form, enabled: e.target.checked },
                    })
                  }
                  className="h-4 w-4 rounded border-slate-300 dark:border-slate-700"
                />
                <label htmlFor="formEnabled" className="text-xs font-semibold text-slate-900 dark:text-white">
                  Enable Contact Form
                </label>
              </div>

              <InputField
                label="Form Title"
                value={formState.form?.title || ""}
                onChange={(v) =>
                  setFormState({
                    ...formState,
                    form: { ...formState.form, title: v },
                  })
                }
                placeholder="Contact Acme"
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                  Form Description
                </label>
                <textarea
                  value={formState.form?.description || ""}
                  onChange={(e) =>
                    setFormState({
                      ...formState,
                      form: { ...formState.form, description: e.target.value },
                    })
                  }
                  rows={2}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-white outline-none focus:border-slate-500"
                />
              </div>
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-xs font-semibold text-white dark:text-slate-950 hover:opacity-90 disabled:opacity-50 shadow-xs"
            >
              {loading ? "Saving..." : tenant ? "Save Changes" : "Create Tenant"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Modal for Viewing Tenant Submissions
function LeadsViewerModal({
  tenant,
  onClose,
  onRefresh,
}: {
  tenant: Tenant;
  onClose: () => void;
  onRefresh: () => void;
}) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchLeads() {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/tenants/${tenant.slug}/submissions`);
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data);
      }
    } catch (err) {
      console.error("Failed to load leads:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLeads();
  }, [tenant.slug]);

  async function deleteLead(id: string) {
    if (!window.confirm("Delete lead submission?")) return;
    try {
      await fetch(`${API_URL}/api/submissions/${id}`, { method: "DELETE" });
      await fetchLeads();
      onRefresh();
    } catch (err) {
      alert("Failed to delete lead");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-6 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Form Submissions: {tenant.name}</h2>
            <p className="text-xs text-slate-500">{tenant.slug}.example.local</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm font-bold">
            Close
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-3">
          {loading ? (
            <div className="py-8 text-center text-xs text-slate-500">Loading submissions...</div>
          ) : submissions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-500">No form submissions received yet for this tenant.</div>
          ) : (
            submissions.map((sub) => (
              <div key={sub._id} className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono">{new Date(sub.createdAt).toLocaleString()}</span>
                  <button
                    onClick={() => deleteLead(sub._id)}
                    className="text-red-600 dark:text-red-400 hover:underline text-xs"
                  >
                    Delete Entry
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 text-xs">
                  {Object.entries(sub.data).map(([k, v]) => (
                    <div key={k} className="bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">{k}</span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium whitespace-pre-wrap">{String(v)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function InputField({
  label,
  value,
  onChange,
  placeholder,
  disabled,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:border-slate-500 disabled:opacity-50"
      />
    </div>
  );
}