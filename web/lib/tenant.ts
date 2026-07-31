import { headers } from "next/headers";

const API_URL =
  process.env.API_URL || "http://localhost:4000";

export async function getTenantSlug() {
  const headerStore = await headers();

  return headerStore.get("x-tenant-slug");
}

export async function getCurrentTenant() {
  const slug = await getTenantSlug();

  if (!slug) {
    return null;
  }

  const response = await fetch(
    `${API_URL}/api/tenants/${encodeURIComponent(slug)}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return null;
  }

  return response.json();
}