"use client";

import { deleteTemplateAction } from "@/app/(app)/entrenamientos/rutinas/actions";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";

export function DeleteTemplateButton({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  return (
    <ConfirmDialog
      trigger={<Button variant="destructive" className="h-12 text-base" />}
      title={`¿Eliminar «${name}»?`}
      description="No se puede deshacer."
      confirmLabel="Eliminar"
      action={deleteTemplateAction.bind(null, id)}
    >
      Eliminar rutina
    </ConfirmDialog>
  );
}
