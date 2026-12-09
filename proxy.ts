import { NextResponse, type NextRequest } from "next/server";
import { isAuthPage, isPublicPath } from "@/lib/auth/routes";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { response, claims } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (!claims && !isPublicPath(pathname))
    return redirectTo("/login", request, response);
  if (claims && isAuthPage(pathname)) return redirectTo("/", request, response);
  return response;
}

// Keep the refreshed session cookies and no-cache headers on the redirect.
function redirectTo(
  path: string,
  request: NextRequest,
  sessionResponse: NextResponse,
) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  sessionResponse.cookies
    .getAll()
    .forEach((cookie) => redirect.cookies.set(cookie));
  ["cache-control", "expires", "pragma"].forEach((header) => {
    const value = sessionResponse.headers.get(header);
    if (value) redirect.headers.set(header, value);
  });
  return redirect;
}

export const config = {
  matcher: [
    // Everything except static assets and images.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
