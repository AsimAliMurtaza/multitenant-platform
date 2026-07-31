import { NextRequest, NextResponse } from "next/server";

const ROOT_DOMAIN = "example.local";

export function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "";

  const hostnameWithoutPort = hostname
    .split(":")[0]
    .toLowerCase();

  let tenantSlug: string | null = null;

  if (
    hostnameWithoutPort.endsWith(`.${ROOT_DOMAIN}`)
  ) {
    const subdomain = hostnameWithoutPort.slice(
      0,
      -(ROOT_DOMAIN.length + 1)
    );

    if (
      subdomain &&
      !subdomain.includes(".")
    ) {
      tenantSlug = subdomain;
    }
  }

  const requestHeaders = new Headers(
    request.headers
  );

  if (tenantSlug) {
    requestHeaders.set(
      "x-tenant-slug",
      tenantSlug
    );
  }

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