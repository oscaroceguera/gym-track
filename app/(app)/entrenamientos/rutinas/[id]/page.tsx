import { notFound } from "next/navigation";
import { Suspense } from "react";
import * as z from "zod";
import { DeleteTemplateButton } from "@/components/delete-template-button";
import { ShareTemplate } from "@/components/share-template";
import { TemplateEditor } from "@/components/template-editor";
import { requireUser } from "@/lib/auth/session";
import { listExercises } from "@/lib/data/exercises";
import { getTemplate } from "@/lib/data/templates";

async function EditTemplate({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { data: id } = z.uuid().safeParse((await params).id);
  if (!id) notFound();
  const [template, exercises] = await Promise.all([
    getTemplate(user.id, id),
    listExercises(user.id),
  ]);
  if (!template) notFound();

  return (
    <>
      <TemplateEditor exercises={exercises} template={template} />
      <ShareTemplate
        id={template.id}
        name={template.name}
        initiallyShared={template.visibility === "PUBLIC"}
      />
      <DeleteTemplateButton id={template.id} name={template.name} />
    </>
  );
}

export default function RutinaPage({
  params,
}: PageProps<"/entrenamientos/rutinas/[id]">) {
  return (
    <section className="flex flex-1 flex-col gap-6 px-4 pt-6">
      <h1 className="text-2xl font-semibold">Editar rutina</h1>
      {/* params and the session are per request: await them inside Suspense. */}
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <EditTemplate params={params} />
      </Suspense>
    </section>
  );
}
