import { headers } from "next/headers";

const API_URL = process.env.API_URL || "http://localhost:4000";

export async function getTenantSlug() {
  const headerStore = await headers();
  return headerStore.get("x-tenant-slug");
}

export async function getCustomDomain() {
  const headerStore = await headers();
  return headerStore.get("x-custom-domain");
}

export async function getCurrentTenant() {
  const slug = await getTenantSlug();
  const customDomain = await getCustomDomain();

  if (slug) {
    try {
      const response = await fetch(
        `${API_URL}/api/tenants/${encodeURIComponent(slug)}`,
        { cache: "no-store" }
      );
      if (response.ok) {
        return response.json();
      }
    } catch (e) {
      console.error("Fetch tenant by slug failed:", e);
    }
  }

  if (customDomain) {
    try {
      const response = await fetch(
        `${API_URL}/api/tenants/resolve?host=${encodeURIComponent(customDomain)}`,
        { cache: "no-store" }
      );
      if (response.ok) {
        return response.json();
      }
    } catch (e) {
      console.error("Fetch tenant by custom domain failed:", e);
    }
  }

  return null;
}

export async function submitTenantForm(tenantSlug: string, formData: Record<string, any>) {
  const response = await fetch(`${API_URL}/api/tenants/${encodeURIComponent(tenantSlug)}/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to submit form");
  }
  return data;
}