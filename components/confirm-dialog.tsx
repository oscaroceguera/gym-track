"use client";

import type { ReactElement, ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type Props = {
  /** The element that opens the dialog, e.g. a Button. */
  trigger: ReactElement;
  /** Its content (label or icon). */
  children: ReactNode;
  title: string;
  description: string;
  confirmLabel: string;
  /** Runs as the form action when confirmed. */
  action: () => void | Promise<void>;
};

/** A destructive confirmation (delete, discard): Cancel or confirm. */
export function ConfirmDialog({
  trigger,
  children,
  title,
  description,
  confirmLabel,
  action,
}: Props) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={trigger}>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <form action={action}>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-12 text-base">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              type="submit"
              variant="destructive"
              className="h-12 text-base"
            >
              {confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
