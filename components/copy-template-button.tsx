"use client";

import { Copy } from "lucide-react";
import { useState, useTransition } from "react";
import { copySharedTemplateAction } from "@/app/(app)/entrenamientos/rutinas/actions";
import { Button } from "@/components/ui/button";

export function CopyTemplateButton({ id }: { id: string }) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        className="h-12 text-base"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            // On success the action redirects to the copy.
            setError((await copySharedTemplateAction(id)).error);
          })
        }
      >
        <Copy aria-hidden />
        {pending ? "Copiando…" : "Copiar a mi cuenta"}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
