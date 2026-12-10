import { ChevronRight, HeartPulse } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { LocalDate } from "@/components/local-date";
import { WorkoutCard, historyCard } from "@/components/workout-card";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { formatCardio } from "@/lib/cardio/format";
import { listHistory, type CardioSummary } from "@/lib/data/history";
import { cn } from "@/lib/utils";

function CardioCard({ item }: { item: CardioSummary }) {
  return (
    <Link href={`/entrenamientos/cardio/${item.id}`} className={historyCard}>
      <HeartPulse
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground"
      />
      <span className="flex-1">
        <span className="block font-medium">{formatCardio(item)}</span>
        <span className="block text-sm text-muted-foreground">
          <LocalDate date={item.date} />
        </span>
      </span>
      <ChevronRight
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground"
      />
    </Link>
  );
}

async function HistoryList({
  searchParams,
}: {
  searchParams: Promise<{ pagina?: string | string[] }>;
}) {
  const user = await requireUser();
  const raw = Number((await searchParams).pagina);
  const page = Number.isInteger(raw) && raw >= 1 ? raw : 1;
  // Every page up to the current one, so "Ver más" keeps what was already shown.
  const { items, hasMore } = await listHistory(user.id, page);

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
        Aún no tienes entrenos terminados.
      </p>
    );
  }
  return (
    <>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={`${item.kind}-${item.id}`}>
            {item.kind === "workout" ? (
              <WorkoutCard item={item} />
            ) : (
              <CardioCard item={item} />
            )}
          </li>
        ))}
      </ul>
      {hasMore && (
        <Link
          href={`/entrenamientos/historial?pagina=${page + 1}`}
          scroll={false}
          className={cn(
            buttonVariants({ variant: "outline" }),
            "h-12 text-base",
          )}
        >
          Ver más
        </Link>
      )}
    </>
  );
}

export default function HistorialPage({
  searchParams,
}: PageProps<"/entrenamientos/historial">) {
  return (
    <section className="flex flex-1 flex-col gap-4 px-4 pt-6 pb-4">
      <h1 className="text-2xl font-semibold">Historial</h1>
      {/* searchParams and the session are per request: await them inside Suspense. */}
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <HistoryList searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
