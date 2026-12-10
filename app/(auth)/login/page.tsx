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

async function LoginForm({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <AuthForm mode="login" next={typeof next === "string" ? next : undefined} />
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Inicia sesión</h1>
      <Suspense>
        <ConfirmedNotice {...props} />
      </Suspense>
      {/* searchParams are per request; the plain form shows meanwhile. */}
      <Suspense fallback={<AuthForm mode="login" />}>
        <LoginForm {...props} />
      </Suspense>
    </section>
  );
}
