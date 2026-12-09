import { ExerciseForm } from "@/components/exercise-form";
import { Protected } from "@/components/protected";

export default function NuevoEjercicioPage() {
  return (
    <section className="flex flex-1 flex-col gap-6 px-4 pt-6">
      <h1 className="text-2xl font-semibold">Nuevo ejercicio</h1>
      <Protected>
        <ExerciseForm />
      </Protected>
    </section>
  );
}
