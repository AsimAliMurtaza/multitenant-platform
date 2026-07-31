"use client";

import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000";

type Tenant = {
  _id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  imageUrl?: string;
  styling?: {
    primaryColor?: string;
    secondaryColor?: string;
    textColor?: string;
    borderRadius?: string;
  };
};

export default function AdminPage() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreateForm, setShowCreateForm] =
    useState(false);

  async function loadTenants() {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/tenants`
      );

      if (!response.ok) {
        throw new Error("Failed to load tenants");
      }

      const data = await response.json();

      setTenants(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTenants();
  }, []);

  async function deleteTenant(slug: string) {
    const confirmed = window.confirm(
      `Delete ${slug}? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/tenants/${slug}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete tenant");
      }

      await loadTenants();
    } catch (error) {
      console.error(error);
      alert("Failed to delete tenant");
    }
  }

  return (
    <main className="min-h-screen bg-slate-100">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Master Platform
            </h1>

            <p className="text-sm text-slate-500">
              Tenant Management
            </p>
          </div>

          <button
            onClick={() => setShowCreateForm(true)}
            className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
          >
            + Create Tenant
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">
            Tenants
          </h2>

          <p className="mt-2 text-slate-500">
            Manage all customer websites from one place.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            Loading tenants...
          </div>
        ) : tenants.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
            <h3 className="text-lg font-semibold">
              No tenants yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Create your first customer website.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {tenants.map((tenant) => (
              <div
                key={tenant._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm"
              >
                {tenant.imageUrl && (
                  <img
                    src={tenant.imageUrl}
                    alt={tenant.name}
                    className="h-40 w-full object-cover"
                  />
                )}

                <div className="p-6">
                  {tenant.logoUrl && (
                    <img
                      src={tenant.logoUrl}
                      alt={`${tenant.name} logo`}
                      className="mb-5 h-10 max-w-[180px] object-contain"
                    />
                  )}

                  <h3 className="text-xl font-bold">
                    {tenant.name}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {tenant.slug}.example.local
                  </p>

                  <div className="mt-5 flex gap-2">
                    <a
                      href={`http://${tenant.slug}.example.local:3000`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 rounded-lg border px-4 py-2 text-center text-sm font-medium hover:bg-slate-50"
                    >
                      View
                    </a>

                    <button
                      onClick={() =>
                        deleteTenant(tenant.slug)
                      }
                      className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {showCreateForm && (
          <CreateTenantModal
            onClose={() => setShowCreateForm(false)}
            onCreated={() => {
              setShowCreateForm(false);
              loadTenants();
            }}
          />
        )}
      </div>
    </main>
  );
}

function CreateTenantModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    slug: "",
    name: "",
    logoUrl: "",
    imageUrl: "",
    primaryColor: "#2563eb",
    secondaryColor: "#eff6ff",
    textColor: "#111827",
    borderRadius: "16px",
  });

  function update(
    field: keyof typeof form,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function createTenant(
    event: React.FormEvent
  ) {
    event.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/tenants`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            slug: form.slug,
            name: form.name,
            logoUrl: form.logoUrl,
            imageUrl: form.imageUrl,

            styling: {
              primaryColor: form.primaryColor,
              secondaryColor: form.secondaryColor,
              textColor: form.textColor,
              borderRadius: form.borderRadius,
            },

            form: {
              enabled: true,
              title: `Contact ${form.name}`,
              description:
                "Send us a message.",
              fields: [
                {
                  name: "name",
                  label: "Name",
                  type: "text",
                  required: true,
                },
                {
                  name: "email",
                  label: "Email",
                  type: "email",
                  required: true,
                },
                {
                  name: "message",
                  label: "Message",
                  type: "textarea",
                  required: true,
                },
              ],
            },
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Failed to create tenant"
        );
      }

      onCreated();
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : "Failed to create tenant"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              Create Tenant
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Create a new customer website.
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-2xl text-slate-400 hover:text-slate-900"
          >
            ×
          </button>
        </div>

        <form
          onSubmit={createTenant}
          className="mt-8 space-y-5"
        >
          <Field
            label="Tenant Slug"
            value={form.slug}
            placeholder="customer3"
            onChange={(value) =>
              update("slug", value)
            }
          />

          <Field
            label="Customer Name"
            value={form.name}
            placeholder="Acme Corporation"
            onChange={(value) =>
              update("name", value)
            }
          />

          <Field
            label="Logo URL"
            value={form.logoUrl}
            placeholder="https://..."
            onChange={(value) =>
              update("logoUrl", value)
            }
          />

          <Field
            label="Image URL"
            value={form.imageUrl}
            placeholder="https://..."
            onChange={(value) =>
              update("imageUrl", value)
            }
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Primary Color"
              value={form.primaryColor}
              type="color"
              onChange={(value) =>
                update("primaryColor", value)
              }
            />

            <Field
              label="Secondary Color"
              value={form.secondaryColor}
              type="color"
              onChange={(value) =>
                update("secondaryColor", value)
              }
            />

            <Field
              label="Text Color"
              value={form.textColor}
              type="color"
              onChange={(value) =>
                update("textColor", value)
              }
            />

            <Field
              label="Border Radius"
              value={form.borderRadius}
              placeholder="16px"
              onChange={(value) =>
                update("borderRadius", value)
              }
            />
          </div>

          <div className="flex justify-end gap-3 border-t pt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-5 py-2.5 font-medium"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-slate-900 px-5 py-2.5 font-semibold text-white disabled:opacity-50"
            >
              {loading
                ? "Creating..."
                : "Create Tenant"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  placeholder,
  type = "text",
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  type?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold">
        {label}
      </label>

      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        required
        className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-slate-400"
      />
    </div>
  );
}