import {
  DashboardSection,
  EmptyCard,
  LinkCard,
} from "@/components/dashboard-cards";
import { LocalDate } from "@/components/local-date";
import { NutritionTodayCard } from "@/components/nutrition-today-card";
import { PRBadge } from "@/components/pr-badge";
import { WorkoutCard } from "@/components/workout-card";
import type { getDashboard } from "@/lib/data/dashboard";
import { formatDay } from "@/lib/dates";

type Props = Awaited<ReturnType<typeof getDashboard>>;

/** Last workout, latest weight, today's nutrition and recent PRs. */
export function Dashboard({
  lastWorkout,
  weight,
  nutrition,
  recentPRs,
}: Props) {
  return (
    <div className="flex flex-col gap-6">
      <DashboardSection title="Último entreno">
        {lastWorkout ? (
          <WorkoutCard item={lastWorkout} />
        ) : (
          <EmptyCard
            message="Aún no terminas ningún entreno."
            action="Empezar entreno"
            href="/entrenamientos"
          />
        )}
      </DashboardSection>

      <DashboardSection title="Peso">
        {weight ? (
          <LinkCard href="/progreso">
            <span className="block text-2xl font-semibold tabular-nums">
              {weight.weightKg} kg
            </span>
            <span className="block text-sm text-muted-foreground">
              {formatDay(weight.day)}
            </span>
          </LinkCard>
        ) : (
          <EmptyCard
            message="Aún no registras tu peso."
            action="Registrar peso"
            href="/progreso"
          />
        )}
      </DashboardSection>

      <DashboardSection title="Nutrición de hoy">
        <NutritionTodayCard entries={nutrition} />
      </DashboardSection>

      <DashboardSection title="PRs recientes">
        {recentPRs.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {recentPRs.map((pr) => (
              <li key={pr.id}>
                <LinkCard href={`/entrenamientos/historial/${pr.sessionId}`}>
                  <span className="flex items-center gap-2 font-medium">
                    {pr.exerciseName}
                    <PRBadge kind={pr.kind} />
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {pr.weightKg} kg × {pr.reps} · <LocalDate date={pr.date} />
                  </span>
                </LinkCard>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyCard
            message="Cuando superes un set anterior, tus récords aparecerán aquí."
            action="Empezar entreno"
            href="/entrenamientos"
          />
        )}
      </DashboardSection>
    </div>
  );
}
