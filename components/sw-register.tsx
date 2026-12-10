"use client";

import { useEffect } from "react";

/** Registers public/sw.js in production builds only (a SW gets in the way of HMR in dev). */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error) =>
        console.error("Service worker registration failed", error),
      );
  }, []);
  return null;
}
