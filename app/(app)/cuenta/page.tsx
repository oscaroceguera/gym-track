import { Download } from "lucide-react";
import { Suspense } from "react";
import { Protected } from "@/components/protected";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

const downloads = [
  { file: "datos.json", label: "Todo (JSON)" },
  { file: "sets.csv", label: "Sets (CSV)" },
  { file: "cardio.csv", label: "Cardio (CSV)" },
  { file: "peso.csv", label: "Peso (CSV)" },
  { file: "nutricion.csv", label: "Nutrición (CSV)" },
];

async function Email() {
  const user = await requireUser();
  return <p className="truncate text-muted-foreground">{user.email}</p>;
}

export default function CuentaPage() {
  return (
    <Protected>
      <section className="flex flex-1 flex-col gap-6 px-4 pt-6 pb-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Cuenta</h1>
          <Suspense fallback={<p className="text-muted-foreground">…</p>}>
            <Email />
          </Suspense>
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">Exportar datos</h2>
          <p className="text-sm text-muted-foreground">
            Descarga tus entrenos, cardio, peso y nutrición. El JSON trae todo;
            cada CSV se abre en una hoja de cálculo. Necesitas conexión.
          </p>
          <ul className="flex flex-col gap-2">
            {downloads.map(({ file, label }) => (
              <li key={file}>
                <a
                  href={`/exportar/${file}`}
                  download={`gymtrack-${file}`}
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "h-12 w-full justify-start",
                  )}
                >
                  <Download aria-hidden />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </Protected>
  );
}
