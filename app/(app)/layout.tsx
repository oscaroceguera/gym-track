import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";
import { OfflineSync } from "@/components/offline-sync";
import { getCurrentUser } from "@/lib/auth/session";

/** Syncs the signed-in user's pending sets on every page of the app. */
async function PendingSync() {
  const user = await getCurrentUser();
  return user ? <OfflineSync userId={user.id} /> : null;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense>
        <PendingSync />
      </Suspense>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)]">
        {children}
      </main>
      <BottomNav />
    </>
  );
}
