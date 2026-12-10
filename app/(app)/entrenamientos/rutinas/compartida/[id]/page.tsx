import Link from "next/link";
import { Suspense } from "react";
import * as z from "zod";
import { CopyTemplateButton } from "@/components/copy-template-button";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { getSharedTemplate } from "@/lib/data/templates";
import { muscleGroupLabels } from "@/lib/exercises/muscle-groups";
import { formatDays } from "@/lib/templates/days";

async function SharedTemplate({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { data: id } = z.uuid().safeParse((await params).id);
  const template = id ? await getSharedTemplate(user.id, id) : null;
  if (!template) {
    return (
      <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
        Esta rutina no existe o ya no está compartida.
      </p>
    );
  }

  return (
    <>
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-medium">{template.name}</h2>
        <p className="text-sm text-muted-foreground">
          {formatDays(template.daysOfWeek)}
        </p>
      </div>
      <ol className="flex flex-col gap-2">
        {template.exercises.map((exercise, index) => (
          <li
            key={exercise.id}
            className="flex min-h-12 items-center gap-3 rounded-xl border px-4 py-2"
          >
            <span className="text-sm text-muted-foreground tabular-nums">
              {index + 1}
            </span>
            <span>
              <span className="block">{exercise.name}</span>
              <span className="block text-sm text-muted-foreground">
                {muscleGroupLabels[exercise.muscleGroup]}
              </span>
            </span>
          </li>
        ))}
      </ol>
      {template.mine ? (
        <Link
          href={`/entrenamientos/rutinas/${template.id}`}
          className={buttonVariants({ className: "h-12 text-base" })}
        >
          Es tu rutina · Editar
        </Link>
      ) : (
        <CopyTemplateButton id={template.id} />
      )}
    </>
  );
}

export default function RutinaCompartidaPage({
  params,
}: PageProps<"/entrenamientos/rutinas/compartida/[id]">) {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-6">
      <h1 className="text-2xl font-semibold">Rutina compartida</h1>
      {/* params and the session are per request: await them inside Suspense. */}
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <SharedTemplate params={params} />
      </Suspense>
    </section>
  );
}
