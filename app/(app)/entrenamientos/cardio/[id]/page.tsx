import { notFound } from "next/navigation";
import { Suspense } from "react";
import * as z from "zod";
import { CardioForm } from "@/components/cardio-form";
import { requireUser } from "@/lib/auth/session";
import { getCardio } from "@/lib/data/cardio";

async function EditCardio({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { data: id } = z.uuid().safeParse((await params).id);
  if (!id) notFound();
  const cardio = await getCardio(user.id, id);
  if (!cardio) notFound();
  return <CardioForm cardio={cardio} />;
}

export default function CardioPage({
  params,
}: PageProps<"/entrenamientos/cardio/[id]">) {
  return (
    <section className="flex flex-1 flex-col gap-6 px-4 pt-6 pb-4">
      <h1 className="text-2xl font-semibold">Editar cardio</h1>
      {/* params and the session are per request: await them inside Suspense. */}
      <Suspense fallback={<p className="text-muted-foreground">Cargando…</p>}>
        <EditCardio params={params} />
      </Suspense>
    </section>
  );
}
