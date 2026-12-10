"use client";

import { Link2, Share2 } from "lucide-react";
import { useState, useSyncExternalStore, useTransition } from "react";
import { setTemplateSharedAction } from "@/app/(app)/entrenamientos/rutinas/actions";
import { Button } from "@/components/ui/button";

const noSubscribe = () => () => {};

export function ShareTemplate({
  id,
  name,
  initiallyShared,
}: {
  id: string;
  name: string;
  initiallyShared: boolean;
}) {
  const [shared, setShared] = useState(initiallyShared);
  const [message, setMessage] = useState<string>();
  const [pending, startTransition] = useTransition();
  // The origin only exists in the browser; render nothing for it on the server.
  const origin = useSyncExternalStore(
    noSubscribe,
    () => location.origin,
    () => "",
  );
  const url = `${origin}/entrenamientos/rutinas/compartida/${id}`;

  function toggle() {
    startTransition(async () => {
      const { error } = await setTemplateSharedAction(id, !shared);
      if (error) return setMessage(error);
      setShared(!shared);
      setMessage(undefined);
    });
  }

  async function copyLink() {
    if (navigator.share) {
      try {
        await navigator.share({ title: name, url });
        return;
      } catch (error) {
        // Closing the share sheet is not an error; anything else falls back to copying.
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Enlace copiado.");
    } catch {
      setMessage("No se pudo copiar. Copia el enlace a mano.");
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border p-4">
      <div className="flex flex-col gap-1">
        <h2 className="font-medium">Compartir</h2>
        <p className="text-sm text-muted-foreground">
          {shared
            ? "Quien tenga el enlace y una cuenta puede verla y copiarla."
            : "Comparte un enlace para que otros copien esta rutina."}
        </p>
      </div>
      {shared && origin && (
        <p className="rounded-md bg-muted px-3 py-2 text-sm break-all select-all">
          {url}
        </p>
      )}
      <div className="flex flex-col gap-2">
        {shared && (
          <Button type="button" className="h-12 text-base" onClick={copyLink}>
            <Link2 aria-hidden />
            Copiar enlace
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          className="h-12 text-base"
          disabled={pending}
          onClick={toggle}
        >
          {!shared && <Share2 aria-hidden />}
          {shared ? "Dejar de compartir" : "Compartir"}
        </Button>
      </div>
      {message && (
        <p role="status" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}
    </div>
  );
}
