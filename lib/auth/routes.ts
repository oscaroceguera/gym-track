const AUTH_PAGES = ["/login", "/registro"];

function matches(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

/** Login and sign-up pages: signed-in users are sent away from them. */
export function isAuthPage(pathname: string) {
  return AUTH_PAGES.some((page) => matches(pathname, page));
}

/** Routes reachable without a session. */
export function isPublicPath(pathname: string) {
  return (
    isAuthPage(pathname) ||
    matches(pathname, "/auth") ||
    matches(pathname, "/offline")
  );
}

/** Only same-origin relative paths; anything else falls back to "/" (no open redirects). */
export function safeNextPath(value: string | null | undefined) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  ) {
    return "/";
  }
  return value;
}
