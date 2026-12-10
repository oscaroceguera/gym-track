import { Suspense } from "react";
import { WeightTracker } from "@/components/weight-tracker";
import { requireUser } from "@/lib/auth/session";
import { listWeight } from "@/lib/data/weight";

async function Weight() {
  const user = await requireUser();
  return <WeightTracker entries={await listWeight(user.id)} />;
}

export default function ProgresoPage() {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-6">
      <h1 className="text-2xl font-semibold">Progreso</h1>
      <h2 className="text-lg font-semibold">Peso corporal</h2>
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <Weight />
      </Suspense>
    </section>
  );
}
