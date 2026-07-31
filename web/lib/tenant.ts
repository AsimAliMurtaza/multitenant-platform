import { headers } from "next/headers";

const API_URL =
  process.env.API_URL || "http://localhost:4000";

export async function getCurrentTenant() {
  const headerStore = await headers();

  const tenantSlug = headerStore.get("x-tenant-slug");

  if (!tenantSlug) {
    return null;
  }

  const response = await fetch(
    `${API_URL}/api/tenants/${tenantSlug}`,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return null;
  }

  return response.json();
}