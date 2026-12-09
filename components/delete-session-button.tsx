"use client";

import { deleteSessionAction } from "@/app/(app)/entrenamientos/sesiones/actions";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

/** Deletes a finished workout from the history, after confirming. */
export function DeleteSessionButton({ id }: { id: string }) {
  return (
    <ConfirmDialog
      trigger={
        <Button variant="destructive" className="h-12 w-full text-base" />
      }
      title="¿Borrar este entreno?"
      description="Se borran sus sets y cardio, y sus PRs dejan de contar. No se puede deshacer."
      confirmLabel="Borrar"
      action={deleteSessionAction.bind(null, id, "history")}
    >
      Borrar entreno
    </ConfirmDialog>
  );
}
