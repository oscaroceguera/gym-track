import { Suspense } from "react";
import { TemplateEditor } from "@/components/template-editor";
import { requireUser } from "@/lib/auth/session";
import { listExercises } from "@/lib/data/exercises";

async function NewTemplate() {
  const user = await requireUser();
  return <TemplateEditor exercises={await listExercises(user.id)} />;
}

export default function NuevaRutinaPage() {
  return (
    <section className="flex flex-1 flex-col gap-6 px-4 pt-6">
      <h1 className="text-2xl font-semibold">Nueva rutina</h1>
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <NewTemplate />
      </Suspense>
    </section>
  );
}
