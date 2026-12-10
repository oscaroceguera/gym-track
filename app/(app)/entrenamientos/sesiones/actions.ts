"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod";
import { requireUser } from "@/lib/auth/session";
import { areExercisesVisible } from "@/lib/data/exercises";
import {
  addSessionExercise,
  deleteSet,
  deleteSession,
  finishSession,
  removeSessionExercise,
  saveSet,
  startSession,
} from "@/lib/data/workouts";
import { MAX_SYNC_OPS, type SyncResult } from "@/lib/offline/queue";
import { setInput } from "@/lib/workouts/schema";

export type FinishState = { error?: string };

const uuid = z.uuid();
const NOT_FOUND = "No encontramos ese entreno.";
const LIST = "/entrenamientos";

/** Starts a workout (from a routine, or free with null), or reopens the active one. */
export async function startSessionAction(templateId: string | null) {
  const user = await requireUser();
  const parsed = templateId === null ? undefined : uuid.safeParse(templateId);
  if (parsed && !parsed.success) redirect(LIST);
  const id = await startSession(user.id, parsed?.data);
  redirect(id ? `${LIST}/sesiones/${id}` : LIST);
}

export async function addExerciseAction(sessionId: string, exerciseId: string) {
  const user = await requireUser();
  const ids = z.tuple([uuid, uuid]).safeParse([sessionId, exerciseId]);
  if (!ids.success || !(await areExercisesVisible(user.id, [exerciseId]))) {
    return;
  }
  await addSessionExercise(user.id, sessionId, exerciseId);
  refresh();
}

export async function removeExerciseAction(
  sessionId: string,
  exerciseId: string,
) {
  const user = await requireUser();
  const ids = z.tuple([uuid, uuid]).safeParse([sessionId, exerciseId]);
  if (!ids.success) return;
  await removeSessionExercise(user.id, sessionId, exerciseId);
  refresh();
}

const setOp = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("save"), set: setInput }),
  z.object({ kind: z.literal("delete"), id: uuid }),
]);

/**
 * Applies the phone's pending set changes in order. Replays are safe: sets are upserted and
 * deleted by their client id. An op that is invalid or whose workout is no longer active
 * comes back "rejected"; one without a readable id is left out (the client keeps it).
 */
export async function syncSetsAction(ops: unknown[]): Promise<SyncResult[]> {
  const user = await requireUser();
  const results: SyncResult[] = [];
  for (const raw of ops.slice(0, MAX_SYNC_OPS)) {
    const op = setOp.safeParse(raw);
    if (!op.success) {
      const id = uuid.safeParse((raw as { id?: unknown } | null)?.id);
      if (id.success) results.push({ id: id.data, status: "rejected" });
      continue;
    }
    if (op.data.kind === "delete") {
      await deleteSet(user.id, op.data.id);
      results.push({ id: op.data.id, status: "ok" });
    } else {
      const saved = await saveSet(user.id, op.data.set);
      results.push({ id: op.data.set.id, status: saved ? "ok" : "rejected" });
    }
  }
  if (results.length) refresh();
  return results;
}

export async function finishSessionAction(id: string): Promise<FinishState> {
  const user = await requireUser();
  const parsed = uuid.safeParse(id);
  const result = parsed.success
    ? await finishSession(user.id, parsed.data)
    : "not-found";
  if (result === "empty") {
    return {
      error: "Registra al menos un set o cardio, o descarta el entreno.",
    };
  }
  if (result === "not-found") return { error: NOT_FOUND };
  redirect(LIST);
}

/** Discards the active workout (back to the list) or deletes a finished one (back to the history). */
export async function deleteSessionAction(
  id: string,
  from: "workout" | "history",
) {
  const user = await requireUser();
  const parsed = uuid.safeParse(id);
  if (parsed.success) await deleteSession(user.id, parsed.data);
  redirect(from === "history" ? `${LIST}/historial` : LIST);
}
