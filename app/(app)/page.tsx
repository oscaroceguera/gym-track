import { Suspense } from "react";
import { AccountBar } from "@/components/account-bar";
import { Dashboard } from "@/components/dashboard";
import { Protected } from "@/components/protected";
import { requireUser } from "@/lib/auth/session";
import { getDashboard } from "@/lib/data/dashboard";

async function DashboardData() {
  const user = await requireUser();
  return <Dashboard {...await getDashboard(user.id)} />;
}

export default function DashboardPage() {
  return (
    <Protected>
      <AccountBar />
      <section className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
          <DashboardData />
        </Suspense>
      </section>
    </Protected>
  );
}
