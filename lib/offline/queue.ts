import type { SessionSet } from "@/lib/data/workouts";
import type { SetInput } from "@/lib/workouts/schema";

/** A change to one set: save it (create or edit) or delete it. */
export type SetChange = {
  /** The set's client-generated id. */
  id: string;
  /** Only to send each account its own ops on a shared phone; the server uses its own user. */
  userId: string;
  sessionId: string;
  exerciseId: string;
} & ({ kind: "save"; set: SetInput } | { kind: "delete" });

/**
 * A change kept on the phone until the server confirms it.
 * One op per set id: a later change to the same set replaces it.
 */
export type SetOp = SetChange & {
  /** Send order; kept when the set is edited so it keeps its place. */
  seq: number;
  /** Bumped on every change, so a change made while sending is not dropped. */
  rev: number;
};

/** Most ops one sync sends; the rest go in the next one. */
export const MAX_SYNC_OPS = 100;

export type SyncResult = { id: string; status: "ok" | "rejected" };

/** The ops with `change` added, or replacing the pending op of the same set. */
export function upsertOp(ops: readonly SetOp[], change: SetChange): SetOp[] {
  const current = ops.find((op) => op.id === change.id);
  const op: SetOp = {
    ...change,
    seq: current?.seq ?? Math.max(0, ...ops.map((o) => o.seq)) + 1,
    rev: (current?.rev ?? 0) + 1,
  };
  return current ? ops.map((o) => (o === current ? op : o)) : [...ops, op];
}

/**
 * The ops left after a send: confirmed ops go unless they changed since they were sent
 * (their rev moved on); rejected ones go too and are returned to warn the user.
 */
export function settle(
  ops: readonly SetOp[],
  sent: readonly Pick<SetOp, "id" | "rev">[],
  results: readonly SyncResult[],
): { ops: SetOp[]; rejected: number } {
  const sentRev = new Map(sent.map((s) => [s.id, s.rev]));
  const status = new Map(results.map((r) => [r.id, r.status]));
  let rejected = 0;
  const left = ops.filter((op) => {
    const done = status.get(op.id);
    if (!done || sentRev.get(op.id) !== op.rev) return true;
    if (done === "rejected") rejected++;
    return false;
  });
  return { ops: left, rejected };
}

export type MergedSet = SessionSet & {
  /** Saved on the phone, not yet on the server. */
  pending: boolean;
};

const fromOp = (set: SetInput): MergedSet => ({
  id: set.id,
  weightKg: set.weightKg,
  reps: set.reps,
  rpe: set.rpe ?? null,
  rir: set.rir ?? null,
  notes: set.notes ?? null,
  // PRs are computed on the server: a pending set shows none until it syncs.
  pr: null,
  pending: true,
});

/**
 * The exercise's sets as the user sees them: the server's, with pending edits applied,
 * pending deletes removed and pending new sets after them in the order they were logged.
 */
export function mergeSets(
  serverSets: readonly SessionSet[],
  ops: readonly SetOp[],
  sessionId: string,
  exerciseId: string,
): MergedSet[] {
  const mine = ops
    .filter((op) => op.sessionId === sessionId && op.exerciseId === exerciseId)
    .sort((a, b) => a.seq - b.seq);
  const byId = new Map(mine.map((op) => [op.id, op]));

  const merged = serverSets.flatMap((set): MergedSet[] => {
    const op = byId.get(set.id);
    if (!op) return [{ ...set, pending: false }];
    return op.kind === "save" ? [fromOp(op.set)] : [];
  });
  const onServer = new Set(serverSets.map((s) => s.id));
  for (const op of mine) {
    if (op.kind === "save" && !onServer.has(op.id)) merged.push(fromOp(op.set));
  }
  return merged;
}
