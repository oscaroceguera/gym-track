import { Suspense, type ReactNode } from "react";
import { requireUser } from "@/lib/auth/session";

async function Gate({ children }: { children: ReactNode }) {
  await requireUser();
  return children;
}

/** Re-checks the session on the server (proxy.ts is not the only guard). */
export function Protected({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
