import { NextResponse, type NextRequest } from "next/server";
import { isAuthPage, isPublicPath } from "@/lib/auth/routes";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { response, claims } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (!claims && !isPublicPath(pathname)) {
    // A download must not save the login page as the file.
    if (pathname.startsWith("/exportar/"))
      return new NextResponse("Inicia sesión", { status: 401 });
    // Keep deep links (e.g. a shared routine) across login.
    const next = encodeURIComponent(pathname + request.nextUrl.search);
    return redirectTo(`/login?next=${next}`, request, response);
  }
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
    // Everything except static assets, images and the PWA files (manifest,
    // service worker, generated icons), which must load without a session.
    "/((?!_next/static|_next/image|favicon.ico|sw\\.js$|manifest\\.webmanifest$|icon/|apple-icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
