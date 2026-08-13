import { NextRequest, NextResponse } from "next/server";

const ROOT_DOMAIN = "example.local";

export function proxy(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  const hostnameWithoutPort = hostname.split(":")[0].toLowerCase();

  let tenantSlug: string | null = null;
  let customDomain: string | null = null;

  if (hostnameWithoutPort.endsWith(`.${ROOT_DOMAIN}`)) {
    const subdomain = hostnameWithoutPort.slice(0, -(ROOT_DOMAIN.length + 1));
    if (subdomain && !subdomain.includes(".")) {
      tenantSlug = subdomain;
    }
  } else if (
    hostnameWithoutPort !== ROOT_DOMAIN &&
    hostnameWithoutPort !== "localhost" &&
    hostnameWithoutPort !== "127.0.0.1"
  ) {
    customDomain = hostnameWithoutPort;
  }

  const requestHeaders = new Headers(request.headers);

  if (tenantSlug) {
    requestHeaders.set("x-tenant-slug", tenantSlug);
  } else if (customDomain) {
    requestHeaders.set("x-custom-domain", customDomain);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
