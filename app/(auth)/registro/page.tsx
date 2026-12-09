import { AuthForm } from "@/components/auth-form";

export default function RegistroPage() {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Crea tu cuenta</h1>
      <AuthForm mode="registro" />
    </section>
  );
}
