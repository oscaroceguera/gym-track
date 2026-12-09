import Link from "next/link";
import { Suspense } from "react";
import { ExercisePicker } from "@/components/exercise-picker";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { listExercises } from "@/lib/data/exercises";
import { cn } from "@/lib/utils";

async function ExerciseList() {
  const user = await requireUser();
  const exercises = await listExercises(user.id);
  return <ExercisePicker exercises={exercises} />;
}

export default function EjerciciosPage() {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6">
      <h1 className="text-2xl font-semibold">Ejercicios</h1>
      <Suspense
        fallback={<p className="text-muted-foreground">Cargando ejercicios…</p>}
      >
        <ExerciseList />
      </Suspense>
      <Link
        href="/entrenamientos/ejercicios/nuevo"
        className={cn(
          buttonVariants(),
          "sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)] mt-auto h-12 text-base shadow-lg",
        )}
      >
        Nuevo ejercicio
      </Link>
    </section>
  );
}
