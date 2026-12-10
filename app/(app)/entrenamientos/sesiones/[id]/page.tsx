import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import * as z from "zod";
import { SessionView } from "@/components/session-view";
import { requireUser } from "@/lib/auth/session";
import { listExercises } from "@/lib/data/exercises";
import { getSession } from "@/lib/data/workouts";

async function ActiveSession({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { data: id } = z.uuid().safeParse((await params).id);
  if (!id) notFound();
  const [session, exercises] = await Promise.all([
    getSession(user.id, id),
    listExercises(user.id),
  ]);
  if (!session) notFound();
  // Finished workouts are read-only: show them in the history.
  if (session === "ended") redirect(`/entrenamientos/historial/${id}`);

  return (
    <>
      <h1 className="text-2xl font-semibold">
        {session.templateName ?? "Entreno libre"}
      </h1>
      <SessionView userId={user.id} session={session} exercises={exercises} />
    </>
  );
}

export default function SesionPage({
  params,
}: PageProps<"/entrenamientos/sesiones/[id]">) {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6">
      {/* params and the session are per request: await them inside Suspense. */}
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <ActiveSession params={params} />
      </Suspense>
    </section>
  );
}
