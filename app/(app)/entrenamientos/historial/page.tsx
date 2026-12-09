import { ChevronRight, HeartPulse, Trophy } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { LocalDate } from "@/components/local-date";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { formatCardio } from "@/lib/cardio/format";
import {
  listHistory,
  type CardioSummary,
  type WorkoutSummary,
} from "@/lib/data/history";
import { formatDuration } from "@/lib/workouts/duration";
import { cn } from "@/lib/utils";

const card =
  "flex min-h-14 items-center justify-between gap-2 rounded-xl border px-4 py-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50";

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

function WorkoutCard({ item }: { item: WorkoutSummary }) {
  const counts = [
    item.exerciseCount > 0 &&
      plural(item.exerciseCount, "ejercicio", "ejercicios"),
    item.setCount > 0 && plural(item.setCount, "set", "sets"),
    item.cardioCount > 0 && plural(item.cardioCount, "cardio", "cardios"),
  ].filter(Boolean);
  return (
    <Link href={`/entrenamientos/historial/${item.id}`} className={card}>
      <span className="flex-1">
        <span className="flex items-center gap-2 font-medium">
          {item.name ?? "Entreno libre"}
          {item.prCount > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
              <Trophy aria-hidden className="size-3" />
              {plural(item.prCount, "PR", "PRs")}
            </span>
          )}
        </span>
        <span className="block text-sm text-muted-foreground">
          <LocalDate date={item.date} /> ·{" "}
          {formatDuration(item.date, item.endedAt)}
        </span>
        <span className="block text-sm text-muted-foreground">
          {counts.join(" · ")}
        </span>
      </span>
      <ChevronRight
        aria-hidden
        className="size-5 shrink-0 text-muted-foreground"
      />
    </Link>
  );
}

function CardioCard({ item }: { item: CardioSummary }) {
  return (
    <Link href={`/entrenamientos/cardio/${item.id}`} className={card}>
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
