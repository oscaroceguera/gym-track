"use client";

import { CloudOff, CloudUpload } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import {
  dismissRejected,
  getServerSnapshot,
  getSnapshot,
  loadOps,
  subscribe,
} from "@/lib/offline/store";
import { flush } from "@/lib/offline/sync";

function subscribeOnline(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

const setsLabel = (n: number) => (n === 1 ? "1 set" : `${n} sets`);

/**
 * Syncs the sets saved on the phone (on start, when the connection returns, when the app
 * comes back to the front and after each change) and shows the offline/pending state.
 */
export function OfflineSync({ userId }: { userId: string }) {
  const online = useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true,
  );
  const { ops, rejected } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const pending = ops.filter((op) => op.userId === userId).length;

  useEffect(() => {
    const reload = () => {
      // Another tab may have changed the queue meanwhile.
      if (document.visibilityState === "visible") {
        void loadOps().then(() => flush(userId));
      }
    };
    reload();
    document.addEventListener("visibilitychange", reload);
    return () => document.removeEventListener("visibilitychange", reload);
  }, [userId]);

  useEffect(() => {
    if (online && pending) void flush(userId);
  }, [online, ops, pending, userId]);

  // Online, a save syncs in a moment: only mention pending sets that linger (flaky wifi).
  const [lingering, setLingering] = useState(false);
  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setLingering(true), 3000);
    return () => {
      clearTimeout(timer);
      setLingering(false);
    };
  }, [pending]);
  const showPending = pending > 0 && (!online || lingering);

  if (online && !showPending && !rejected) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-10 flex flex-col gap-1 border-b bg-muted px-4 py-2 text-sm"
    >
      {!online && (
        <p className="flex items-center gap-2 font-medium">
          <CloudOff aria-hidden className="size-4 shrink-0" />
          Sin conexión. Los sets se guardan en este teléfono.
        </p>
      )}
      {showPending && (
        <p className="flex items-center gap-2 text-muted-foreground">
          <CloudUpload aria-hidden className="size-4 shrink-0" />
          {online
            ? `Sincronizando ${setsLabel(pending)}…`
            : `${setsLabel(pending)} ${pending === 1 ? "pendiente" : "pendientes"} de sincronizar`}
        </p>
      )}
      {rejected > 0 && (
        <div className="flex items-center gap-2 text-destructive">
          <p className="flex-1">
            {rejected === 1
              ? "1 set no se pudo guardar: su entreno ya no está activo."
              : `${rejected} sets no se pudieron guardar: su entreno ya no está activo.`}
          </p>
          <Button
            type="button"
            variant="ghost"
            className="h-11"
            onClick={dismissRejected}
          >
            Entendido
          </Button>
        </div>
      )}
    </div>
  );
}
