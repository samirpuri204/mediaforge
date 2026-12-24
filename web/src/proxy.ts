import { NextResponse, type NextRequest } from "next/server";

/** Legacy Vercel hostnames that should consolidate onto the custom domain. */
const LEGACY_HOSTS = new Set(["mediaforge-pied.vercel.app"]);
const CANONICAL_ORIGIN = "https://www.mediaforge.bond";

export default function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  if (!LEGACY_HOSTS.has(host)) return NextResponse.next();

  const url = request.nextUrl;
  return NextResponse.redirect(`${CANONICAL_ORIGIN}${url.pathname}${url.search}`, 301);
}

export const config = {
  // Skip Next internals and static assets so the redirect only covers page URLs.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
