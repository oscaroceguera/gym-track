import { ChevronRight, Play } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { startSessionAction } from "@/app/(app)/entrenamientos/sesiones/actions";
import { LocalDate } from "@/components/local-date";
import { Button, buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { formatCardio } from "@/lib/cardio/format";
import { listRecentCardio } from "@/lib/data/cardio";
import { listTemplates } from "@/lib/data/templates";
import { getActiveSessionId } from "@/lib/data/workouts";
import { formatDays } from "@/lib/templates/days";
import { cn } from "@/lib/utils";

const card =
  "flex min-h-14 items-center justify-between gap-2 rounded-xl border px-4 py-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50";

async function ActiveSessionBanner() {
  const user = await requireUser();
  const activeId = await getActiveSessionId(user.id);
  if (!activeId) return null;
  return (
    <Link
      href={`/entrenamientos/sesiones/${activeId}`}
      className={cn(card, "border-primary bg-primary/10 font-medium")}
    >
      Entreno en curso · Continuar
      <ChevronRight aria-hidden className="size-5" />
    </Link>
  );
}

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
        <li key={template.id} className="flex items-stretch gap-2">
          <Link
            href={`/entrenamientos/rutinas/${template.id}`}
            className={cn(card, "flex-1")}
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
          <form action={startSessionAction.bind(null, template.id)}>
            <Button
              type="submit"
              className="h-full min-h-14 px-4 text-base"
              aria-label={`Empezar ${template.name}`}
            >
              <Play className="size-5" />
              Empezar
            </Button>
          </form>
        </li>
      ))}
    </ul>
  );
}

async function RecentCardio() {
  const user = await requireUser();
  const cardio = await listRecentCardio(user.id);
  if (cardio.length === 0) return null;
  return (
    <>
      <h2 className="text-sm font-semibold text-muted-foreground">
        Cardio reciente
      </h2>
      <ul className="flex flex-col gap-2">
        {cardio.map((item) => (
          <li key={item.id}>
            <Link href={`/entrenamientos/cardio/${item.id}`} className={card}>
              <span>
                <span className="block font-medium">{formatCardio(item)}</span>
                <span className="block text-sm text-muted-foreground">
                  <LocalDate date={item.performedAt} />
                </span>
              </span>
              <ChevronRight
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground"
              />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function EntrenamientosPage() {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6">
      <h1 className="text-2xl font-semibold">Entrenamientos</h1>
      <Suspense fallback={null}>
        <ActiveSessionBanner />
      </Suspense>
      <h2 className="text-sm font-semibold text-muted-foreground">Rutinas</h2>
      <Suspense
        fallback={<p className="text-muted-foreground">Cargando rutinas…</p>}
      >
        <TemplateList />
      </Suspense>
      <Link
        href="/entrenamientos/rutinas/nueva"
        className={cn(card, "font-medium")}
      >
        Nueva rutina
        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
      </Link>
      <Suspense fallback={null}>
        <RecentCardio />
      </Suspense>
      <Link
        href="/entrenamientos/historial"
        className={cn(card, "font-medium")}
      >
        Historial
        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
      </Link>
      <Link
        href="/entrenamientos/ejercicios"
        className={cn(card, "font-medium")}
      >
        Ejercicios
        <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
      </Link>
      <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)] mt-auto grid grid-cols-2 gap-2">
        <Link
          href="/entrenamientos/cardio/nuevo"
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-12 bg-background text-base shadow-lg",
          )}
        >
          Registrar cardio
        </Link>
        <form action={startSessionAction.bind(null, null)} className="flex">
          <Button type="submit" className="h-12 flex-1 text-base shadow-lg">
            Entreno libre
          </Button>
        </form>
      </div>
    </section>
  );
}
