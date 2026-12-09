import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

async function ConfirmedNotice({ searchParams }: PageProps<"/login">) {
  const { mensaje } = await searchParams;
  if (mensaje !== "confirmado") return null;
  return (
    <p role="status" className="rounded-lg border p-3 text-sm">
      Tu correo está confirmado. Inicia sesión.
    </p>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Inicia sesión</h1>
      <Suspense>
        <ConfirmedNotice {...props} />
      </Suspense>
      <AuthForm mode="login" />
    </section>
  );
}
