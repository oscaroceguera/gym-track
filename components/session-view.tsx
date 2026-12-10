"use client";

import { HeartPulse, Plus, X } from "lucide-react";
import {
  useActionState,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import {
  addExerciseAction,
  deleteSessionAction,
  finishSessionAction,
  removeExerciseAction,
  type FinishState,
} from "@/app/(app)/entrenamientos/sesiones/actions";
import { BottomSheet } from "@/components/bottom-sheet";
import { CardioForm } from "@/components/cardio-form";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ExercisePickerSheet } from "@/components/exercise-picker-sheet";
import { SetForm } from "@/components/set-form";
import { SetSummary } from "@/components/set-summary";
import { Button } from "@/components/ui/button";
import { formatCardio } from "@/lib/cardio/format";
import { mergeSets } from "@/lib/offline/queue";
import {
  dropOps,
  getServerSnapshot,
  getSnapshot,
  subscribe,
} from "@/lib/offline/store";
import { flush } from "@/lib/offline/sync";
import type { CardioItem } from "@/lib/data/cardio";
import type { SessionDetail } from "@/lib/data/workouts";
import { muscleGroupLabels } from "@/lib/exercises/muscle-groups";
import type { ExerciseItem } from "@/lib/exercises/search";
import { formatSet } from "@/lib/workouts/format";
import { prefillSet } from "@/lib/workouts/prefill";
import { cn } from "@/lib/utils";

type Props = {
  userId: string;
  session: SessionDetail;
  /** Catalog plus the user's own exercises, to add from. */
  exercises: ExerciseItem[];
};

const setsLabel = (n: number) => (n === 1 ? "1 set" : `${n} sets`);

/** The active workout: one exercise open at a time, with its sets and the next-set form. */
export function SessionView({ userId, session, exercises }: Props) {
  const [selectedId, setSelectedId] = useState(
    session.exercises[0]?.exercise.id,
  );
  const [editingSetId, setEditingSetId] = useState<string>();
  const [pickerOpen, setPickerOpen] = useState(false);
  // undefined = closed; "new" = logging; otherwise the cardio being edited.
  const [cardioSheet, setCardioSheet] = useState<"new" | CardioItem>();
  const [, startTransition] = useTransition();
  const { ops } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  // The server's sets plus the changes still on the phone.
  const sessionExercises = session.exercises.map((e) => {
    const sets = mergeSets(e.sets, ops, session.id, e.exercise.id);
    return {
      ...e,
      sets,
      prefill: sets.length ? prefillSet(sets, null) : e.prefill,
    };
  });

  // Falls back to the first exercise when the open one is removed.
  const openId = session.exercises.some((e) => e.exercise.id === selectedId)
    ? selectedId
    : session.exercises[0]?.exercise.id;

  const select = (id: string) => {
    setSelectedId(id);
    setEditingSetId(undefined);
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      {session.exercises.length === 0 && session.cardio.length === 0 && (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          Agrega un ejercicio o cardio.
        </p>
      )}

      <ol className="flex flex-col gap-3">
        {sessionExercises.map(({ exercise, sets, prefill }) => {
          const open = exercise.id === openId;
          const editing = open
            ? sets.find((s) => s.id === editingSetId)
            : undefined;
          const remove = async () => {
            await removeExerciseAction(session.id, exercise.id);
            await dropOps(
              (op) =>
                op.sessionId === session.id && op.exerciseId === exercise.id,
            );
          };
          return (
            <li
              key={exercise.id}
              className={cn("rounded-xl border", open && "border-primary")}
            >
              <div className="flex items-center">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => select(exercise.id)}
                  className="flex min-h-14 flex-1 flex-col justify-center rounded-xl px-4 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <span className="font-medium">{exercise.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {muscleGroupLabels[exercise.muscleGroup]}
                    {sets.length > 0 && ` · ${setsLabel(sets.length)}`}
                  </span>
                </button>
                {sets.length > 0 ? (
                  <ConfirmDialog
                    trigger={
                      <Button
                        variant="ghost"
                        className="size-12"
                        aria-label={`Quitar ${exercise.name}`}
                      />
                    }
                    title={`¿Quitar «${exercise.name}»?`}
                    description={
                      sets.length === 1
                        ? "Se borra su set."
                        : `Se borran sus ${sets.length} sets.`
                    }
                    confirmLabel="Quitar"
                    action={remove}
                  >
                    <X className="size-5" />
                  </ConfirmDialog>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    className="size-12"
                    aria-label={`Quitar ${exercise.name}`}
                    onClick={() => startTransition(remove)}
                  >
                    <X className="size-5" />
                  </Button>
                )}
              </div>

              {open && (
                <div className="flex flex-col gap-4 px-4 pb-4">
                  {sets.length > 0 && (
                    <ol className="flex flex-col gap-1">
                      {sets.map((set, index) => (
                        <li key={set.id}>
                          <button
                            type="button"
                            aria-pressed={set.id === editingSetId}
                            aria-label={`Editar set ${index + 1}: ${formatSet(set)}${set.pr ? ", récord personal" : ""}${set.pending ? ", pendiente de sincronizar" : ""}`}
                            onClick={() => setEditingSetId(set.id)}
                            className={cn(
                              "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50",
                              set.id === editingSetId && "bg-muted",
                            )}
                          >
                            <SetSummary set={set} index={index} />
                          </button>
                        </li>
                      ))}
                    </ol>
                  )}
                  <SetForm
                    // Remount after each save so the form starts from the new prefill.
                    key={editing ? `edit-${editing.id}` : `new-${sets.length}`}
                    userId={userId}
                    sessionId={session.id}
                    exerciseId={exercise.id}
                    initial={editing ?? prefill}
                    editing={editing}
                    onDone={
                      editing ? () => setEditingSetId(undefined) : undefined
                    }
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <Button
        type="button"
        variant="outline"
        className="h-12 text-base"
        onClick={() => setPickerOpen(true)}
      >
        <Plus className="size-5" />
        Agregar ejercicio
      </Button>

      {session.cardio.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Cardio
          </h2>
          <ul className="flex flex-col gap-2">
            {session.cardio.map((cardio) => (
              <li key={cardio.id}>
                <button
                  type="button"
                  aria-label={`Editar cardio: ${formatCardio(cardio)}`}
                  onClick={() => setCardioSheet(cardio)}
                  className="flex min-h-14 w-full items-center gap-3 rounded-xl border px-4 py-2 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <HeartPulse
                    aria-hidden
                    className="size-5 shrink-0 text-muted-foreground"
                  />
                  {formatCardio(cardio)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Button
        type="button"
        variant="outline"
        className="h-12 text-base"
        onClick={() => setCardioSheet("new")}
      >
        <HeartPulse className="size-5" />
        Agregar cardio
      </Button>

      <ConfirmDialog
        trigger={
          <Button variant="ghost" className="h-12 text-base text-destructive" />
        }
        title="¿Descartar el entreno?"
        description="Se borran todos sus sets y cardio. No se puede deshacer."
        confirmLabel="Descartar"
        action={async () => {
          await dropOps((op) => op.sessionId === session.id);
          await deleteSessionAction(session.id, "workout");
        }}
      >
        Descartar entreno
      </ConfirmDialog>

      <FinishButton
        // Remount when sets or cardio change so a stale "empty" error goes away.
        key={sessionExercises.reduce(
          (n, e) => n + e.sets.length,
          session.cardio.length,
        )}
        userId={userId}
        sessionId={session.id}
      />

      <ExercisePickerSheet
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        exercises={exercises}
        excludeIds={session.exercises.map((e) => e.exercise.id)}
        onSelect={(exercise) => {
          setPickerOpen(false);
          select(exercise.id);
          startTransition(() => addExerciseAction(session.id, exercise.id));
        }}
      />

      <BottomSheet
        open={cardioSheet !== undefined}
        onOpenChange={(open) => !open && setCardioSheet(undefined)}
        title={cardioSheet === "new" ? "Agregar cardio" : "Editar cardio"}
      >
        {cardioSheet && (
          <CardioForm
            key={cardioSheet === "new" ? "new" : cardioSheet.id}
            sessionId={session.id}
            cardio={cardioSheet === "new" ? undefined : cardioSheet}
            onDone={() => setCardioSheet(undefined)}
          />
        )}
      </BottomSheet>
    </div>
  );
}

function FinishButton({
  userId,
  sessionId,
}: {
  userId: string;
  sessionId: string;
}) {
  const [state, action, pending] = useActionState<FinishState>(async () => {
    if (!navigator.onLine) return { error: "Conéctate para finalizar." };
    await flush(userId);
    if (getSnapshot().ops.some((op) => op.sessionId === sessionId)) {
      return {
        error: "Hay sets sin sincronizar. Conéctate para finalizar.",
      };
    }
    return finishSessionAction(sessionId);
  }, {});
  return (
    <form
      action={action}
      className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom)+1rem)] mt-auto flex flex-col gap-2"
    >
      <div aria-live="polite" className="text-sm empty:hidden">
        {state.error && (
          <p className="rounded-lg bg-background p-2 text-destructive">
            {state.error}
          </p>
        )}
      </div>
      <Button
        type="submit"
        variant="secondary"
        disabled={pending}
        className="h-12 text-base shadow-lg"
      >
        {pending ? "Finalizando…" : "Finalizar entreno"}
      </Button>
    </form>
  );
}
