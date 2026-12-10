import { syncSetsAction } from "@/app/(app)/entrenamientos/sesiones/actions";
import { MAX_SYNC_OPS } from "@/lib/offline/queue";
import { getSnapshot, settleOps } from "@/lib/offline/store";

let running: Promise<void> | null = null;
let again = false;

/**
 * Sends the user's pending set ops to the server, oldest first. One send at a time: a call
 * while one runs makes it go again when done, and returns the same promise.
 */
export function flush(userId: string): Promise<void> {
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    try {
      do {
        again = false;
        await sendOnce(userId);
      } while (again);
    } finally {
      running = null;
    }
  })();
  return running;
}

async function sendOnce(userId: string) {
  if (!navigator.onLine) return;
  const batch = getSnapshot()
    .ops.filter((op) => op.userId === userId)
    .sort((a, b) => a.seq - b.seq)
    .slice(0, MAX_SYNC_OPS);
  if (!batch.length) return;

  let results;
  try {
    results = await syncSetsAction(
      batch.map((op) =>
        op.kind === "save"
          ? { kind: op.kind, set: op.set }
          : { kind: op.kind, id: op.id },
      ),
    );
  } catch {
    // No connection (or the server failed): keep everything for the next try.
    return;
  }
  await settleOps(batch, results);
}
