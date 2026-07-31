import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "";

  const hostnameWithoutPort = hostname.split(":")[0];

  const parts = hostnameWithoutPort.split(".");

  let tenantSlug: string | null = null;

  if (hostnameWithoutPort.endsWith(".localhost")) {
    tenantSlug = parts[0];
  }

  if (!tenantSlug) {
    return NextResponse.next();
  }

  const requestHeaders = new Headers(request.headers);

  requestHeaders.set("x-tenant-slug", tenantSlug);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};