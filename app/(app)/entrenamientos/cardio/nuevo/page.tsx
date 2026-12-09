import { Suspense } from "react";
import { CardioForm } from "@/components/cardio-form";
import { requireUser } from "@/lib/auth/session";

async function NewCardio() {
  await requireUser();
  return <CardioForm />;
}

export default function NuevoCardioPage() {
  return (
    <section className="flex flex-1 flex-col gap-6 px-4 pt-6 pb-4">
      <h1 className="text-2xl font-semibold">Registrar cardio</h1>
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <NewCardio />
      </Suspense>
    </section>
  );
}
