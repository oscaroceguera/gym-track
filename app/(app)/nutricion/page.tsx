import { Suspense } from "react";
import { NutritionTracker } from "@/components/nutrition-tracker";
import { requireUser } from "@/lib/auth/session";
import { listNutrition } from "@/lib/data/nutrition";

async function Nutrition() {
  const user = await requireUser();
  return <NutritionTracker entries={await listNutrition(user.id)} />;
}

export default function NutricionPage() {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-6">
      <h1 className="text-2xl font-semibold">Nutrición</h1>
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <Nutrition />
      </Suspense>
    </section>
  );
}
