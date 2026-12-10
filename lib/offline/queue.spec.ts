import { describe, expect, it } from "vitest";
import type { SessionSet } from "@/lib/data/workouts";
import {
  mergeSets,
  settle,
  upsertOp,
  type SetChange,
  type SetOp,
} from "@/lib/offline/queue";

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const USER = id(100);
const SESSION = id(200);
const BENCH = id(300);
const SQUAT = id(301);

const save = (n: number, weightKg = 60, exerciseId = BENCH): SetChange => ({
  kind: "save",
  id: id(n),
  userId: USER,
  sessionId: SESSION,
  exerciseId,
  set: { id: id(n), sessionId: SESSION, exerciseId, weightKg, reps: 8 },
});
const remove = (n: number, exerciseId = BENCH): SetChange => ({
  kind: "delete",
  id: id(n),
  userId: USER,
  sessionId: SESSION,
  exerciseId,
});
const queue = (...changes: SetChange[]) =>
  changes.reduce<SetOp[]>(upsertOp, []);

const serverSet = (n: number, weightKg = 60): SessionSet => ({
  id: id(n),
  weightKg,
  reps: 8,
  rpe: null,
  rir: null,
  notes: null,
  pr: "weight",
});

describe("upsertOp", () => {
  it("adds new sets in the order they were logged", () => {
    const ops = queue(save(1), save(2), save(3));
    expect(ops.map((op) => [op.id, op.seq])).toEqual([
      [id(1), 1],
      [id(2), 2],
      [id(3), 3],
    ]);
  });

  it("keeps one op per set: an edit replaces it, keeps its place and bumps rev", () => {
    const ops = queue(save(1), save(2), save(1, 70));
    expect(ops).toHaveLength(2);
    expect(ops[0]).toMatchObject({ id: id(1), seq: 1, rev: 2 });
    expect(ops[0].kind === "save" && ops[0].set.weightKg).toBe(70);
  });

  it("turns a pending save into a delete (the save may already be on the server)", () => {
    const ops = queue(save(1), remove(1));
    expect(ops).toEqual([expect.objectContaining({ kind: "delete", seq: 1 })]);
  });

  it("does not change the given array", () => {
    const ops = queue(save(1));
    upsertOp(ops, save(2));
    expect(ops).toHaveLength(1);
  });
});

describe("settle", () => {
  it("drops confirmed ops and keeps the ones not in the response", () => {
    const ops = queue(save(1), save(2));
    const sent = ops.map(({ id, rev }) => ({ id, rev }));
    const left = settle(ops, sent, [{ id: id(1), status: "ok" }]);
    expect(left).toEqual({ ops: [ops[1]], rejected: 0 });
  });

  it("keeps an op edited while it was being sent", () => {
    const ops = queue(save(1));
    const sent = ops.map(({ id, rev }) => ({ id, rev }));
    const edited = upsertOp(ops, save(1, 80));
    const left = settle(edited, sent, [{ id: id(1), status: "ok" }]);
    expect(left.ops).toEqual(edited);
  });

  it("drops and counts rejected ops", () => {
    const ops = queue(save(1), save(2));
    const sent = ops.map(({ id, rev }) => ({ id, rev }));
    const left = settle(ops, sent, [
      { id: id(1), status: "rejected" },
      { id: id(2), status: "ok" },
    ]);
    expect(left).toEqual({ ops: [], rejected: 1 });
  });
});

describe("mergeSets", () => {
  it("returns the server sets as synced when nothing is pending", () => {
    expect(mergeSets([serverSet(1)], [], SESSION, BENCH)).toEqual([
      { ...serverSet(1), pending: false },
    ]);
  });

  it("appends pending new sets in the order they were logged", () => {
    const ops = queue(save(3), save(2));
    const merged = mergeSets([serverSet(1)], ops, SESSION, BENCH);
    expect(merged.map((s) => [s.id, s.pending])).toEqual([
      [id(1), false],
      [id(3), true],
      [id(2), true],
    ]);
  });

  it("applies a pending edit in place, without the old PR", () => {
    const ops = queue(save(1, 90));
    const [set] = mergeSets([serverSet(1), serverSet(2)], ops, SESSION, BENCH);
    expect(set).toMatchObject({
      id: id(1),
      weightKg: 90,
      pr: null,
      pending: true,
    });
  });

  it("hides pending deletes, on the server or not", () => {
    const ops = queue(remove(1), save(2), remove(2));
    expect(mergeSets([serverSet(1)], ops, SESSION, BENCH)).toEqual([]);
  });

  it("only uses ops for this session and exercise", () => {
    const ops = queue(save(2, 60, SQUAT));
    expect(mergeSets([], ops, SESSION, BENCH)).toEqual([]);
    expect(mergeSets([], ops, id(999), SQUAT)).toEqual([]);
  });
});
