import {
  settle,
  upsertOp,
  type SetChange,
  type SetOp,
  type SyncResult,
} from "@/lib/offline/queue";

/**
 * The pending set ops, kept in IndexedDB (they survive a reload or a closed tab) and mirrored
 * in memory for useSyncExternalStore. Browser only: call it from event handlers and effects.
 */
export type QueueSnapshot = {
  ops: readonly SetOp[];
  /** Ops the server refused since the user last dismissed the warning. */
  rejected: number;
};

const DB_NAME = "gymtrack";
const STORE = "set-ops";
const EMPTY: QueueSnapshot = { ops: [], rejected: 0 };

let snapshot = EMPTY;
const listeners = new Set<() => void>();

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getSnapshot = () => snapshot;
export const getServerSnapshot = () => EMPTY;

/** Publishes a new snapshot only if something changed, so a sync with nothing to do stops. */
function publish(ops: readonly SetOp[], rejected = 0) {
  if (!rejected && JSON.stringify(ops) === JSON.stringify(snapshot.ops)) return;
  snapshot = { ops, rejected: snapshot.rejected + rejected };
  listeners.forEach((listener) => listener());
}

let db: Promise<IDBDatabase> | undefined;
function openDb() {
  db ??= new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return db;
}

/** Reads every op and writes `change(ops)` back in one transaction (atomic across tabs). */
async function update(
  change: (ops: SetOp[]) => { ops: SetOp[]; rejected?: number },
) {
  const database = await openDb();
  const { ops, rejected } = await new Promise<ReturnType<typeof change>>(
    (resolve, reject) => {
      const tx = database.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      let next: ReturnType<typeof change>;
      const read = store.getAll();
      read.onsuccess = () => {
        const current = read.result as SetOp[];
        next = change(current);
        const same =
          next.ops.length === current.length &&
          next.ops.every((op, i) => op === current[i]);
        if (!same) {
          store.clear();
          next.ops.forEach((op) => store.put(op));
        }
      };
      tx.oncomplete = () => resolve(next);
      tx.onerror = () => reject(tx.error);
    },
  );
  publish(ops, rejected);
  return rejected ?? 0;
}

/** Loads the ops from IndexedDB (on start, and when another tab may have changed them). */
export const loadOps = () => update((ops) => ({ ops }));

/** Saves a change to a set on the phone; the sync sends it. */
export const queueChange = (change: SetChange) =>
  update((ops) => ({ ops: upsertOp(ops, change) }));

/** Forgets pending ops, e.g. for a discarded workout. */
export const dropOps = (drop: (op: SetOp) => boolean) =>
  update((ops) => ({ ops: ops.filter((op) => !drop(op)) }));

/** Applies the server's answer to a send; returns how many ops it rejected. */
export const settleOps = (
  sent: readonly Pick<SetOp, "id" | "rev">[],
  results: readonly SyncResult[],
) => update((ops) => settle(ops, sent, results));

export function dismissRejected() {
  snapshot = { ...snapshot, rejected: 0 };
  listeners.forEach((listener) => listener());
}
