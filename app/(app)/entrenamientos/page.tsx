import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { listTemplates } from "@/lib/data/templates";
import { formatDays } from "@/lib/templates/days";
import { cn } from "@/lib/utils";

const card =
  "flex min-h-14 items-center justify-between gap-2 rounded-xl border px-4 py-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50";

async function TemplateList() {
  const user = await requireUser();
  const templates = await listTemplates(user.id);
  if (templates.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
        Aún no tienes rutinas.
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {templates.map((template) => (
        <li key={template.id}>
          <Link
            href={`/entrenamientos/rutinas/${template.id}`}
            className={card}
          >
            <span>
              <span className="block font-medium">{template.name}</span>
              <span className="block text-sm text-muted-foreground">
                {formatDays(template.daysOfWeek)} ·{" "}
                {template.exerciseCount === 1
                  ? "1 ejercicio"
                  : `${template.exerciseCount} ejercicios`}
              </span>
            </span>
            <ChevronRight
              aria-hidden
              className="size-5 text-muted-foreground"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function EntrenamientosPage() {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6">
      <h1 className="text-2xl font-semibold">Entrenamientos</h1>
      <h2 className="text-sm font-semibold text-muted-foreground">Rutinas</h2>
      <Suspense
        fallback={<p className="text-muted-foreground">Cargando rutinas…</p>}
      >
        <TemplateList />
      </Suspense>
      <Link
        href="/entrenamientos/ejercicios"
        className={cn(card, "font-medium")}
      >
        Ejercicios
        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
      </Link>
      <Link
        href="/entrenamientos/rutinas/nueva"
        className={cn(
          buttonVariants(),
          "sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)] mt-auto h-12 text-base shadow-lg",
        )}
      >
        Nueva rutina
      </Link>
    </section>
  );
}
