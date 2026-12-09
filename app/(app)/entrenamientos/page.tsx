import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { ComingSoon } from "@/components/coming-soon";
import { Protected } from "@/components/protected";

export default function EntrenamientosPage() {
  return (
    <Protected>
      <ComingSoon title="Entrenamientos" />
      <div className="px-4 pt-4">
        <Link
          href="/entrenamientos/ejercicios"
          className="flex min-h-14 items-center justify-between rounded-xl border px-4 text-base font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Ejercicios
          <ChevronRight aria-hidden className="size-5 text-muted-foreground" />
        </Link>
      </div>
    </Protected>
  );
}
