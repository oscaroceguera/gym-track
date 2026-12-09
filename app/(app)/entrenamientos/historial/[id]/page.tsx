import { ChevronRight, HeartPulse } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import * as z from "zod";
import { DeleteSessionButton } from "@/components/delete-session-button";
import { LocalDate } from "@/components/local-date";
import { SetSummary } from "@/components/set-summary";
import { requireUser } from "@/lib/auth/session";
import { formatCardio } from "@/lib/cardio/format";
import { getFinishedSession } from "@/lib/data/workouts";
import { muscleGroupLabels } from "@/lib/exercises/muscle-groups";
import { formatDuration } from "@/lib/workouts/duration";

async function WorkoutDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { data: id } = z.uuid().safeParse((await params).id);
  if (!id) notFound();
  const session = await getFinishedSession(user.id, id);
  if (!session) notFound();
  // Still open: it lives on its workout screen.
  if (session === "active") redirect(`/entrenamientos/sesiones/${id}`);

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold">
          {session.templateName ?? "Entreno libre"}
        </h1>
        <p className="text-sm text-muted-foreground">
          <LocalDate date={session.startedAt} /> ·{" "}
          {formatDuration(session.startedAt, session.endedAt)}
        </p>
      </header>

      {session.exercises.map(({ exercise, sets }) => (
        <section key={exercise.id} className="rounded-xl border px-4 py-3">
          <h2 className="font-medium">{exercise.name}</h2>
          <p className="text-sm text-muted-foreground">
            {muscleGroupLabels[exercise.muscleGroup]}
          </p>
          <ol className="mt-2 flex flex-col">
            {sets.map((set, index) => (
              <li key={set.id} className="flex min-h-10 items-center gap-3">
                <SetSummary set={set} index={index} />
              </li>
            ))}
          </ol>
        </section>
      ))}

      {session.cardio.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Cardio
          </h2>
          <ul className="flex flex-col gap-2">
            {session.cardio.map((cardio) => (
              <li key={cardio.id}>
                <Link
                  href={`/entrenamientos/cardio/${cardio.id}`}
                  className="flex min-h-14 items-center gap-3 rounded-xl border px-4 py-2 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <HeartPulse
                    aria-hidden
                    className="size-5 shrink-0 text-muted-foreground"
                  />
                  <span className="flex-1">{formatCardio(cardio)}</span>
                  <ChevronRight
                    aria-hidden
                    className="size-5 shrink-0 text-muted-foreground"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-auto">
        <DeleteSessionButton id={session.id} />
      </div>
    </>
  );
}

export default function HistorialEntrenoPage({
  params,
}: PageProps<"/entrenamientos/historial/[id]">) {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-4">
      {/* params and the session are per request: await them inside Suspense. */}
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <WorkoutDetail params={params} />
      </Suspense>
    </section>
  );
}
