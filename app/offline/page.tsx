import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { ReloadButton } from "@/components/reload-button";

export const metadata: Metadata = { title: "Sin conexión · GymTrack" };

// Precached by public/sw.js and shown when a navigation fails offline.
export default function OfflinePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-6 py-10 text-center">
      <WifiOff aria-hidden className="mx-auto size-10 text-muted-foreground" />
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Sin conexión</h1>
        <p className="text-muted-foreground">
          Revisa tu señal y vuelve a intentarlo.
        </p>
      </div>
      <ReloadButton />
    </main>
  );
}
