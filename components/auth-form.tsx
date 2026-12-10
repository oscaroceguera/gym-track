"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { login, signup, type AuthFormState } from "@/lib/auth/actions";

const MODES = {
  login: {
    action: login,
    submit: "Iniciar sesión",
    pending: "Entrando…",
    autoComplete: "current-password",
    switchText: "¿No tienes cuenta?",
    switchLink: { href: "/registro", label: "Regístrate" },
  },
  registro: {
    action: signup,
    submit: "Crear cuenta",
    pending: "Creando cuenta…",
    autoComplete: "new-password",
    switchText: "¿Ya tienes cuenta?",
    switchLink: { href: "/login", label: "Inicia sesión" },
  },
} as const;

export function AuthForm({
  mode,
  next,
}: {
  mode: keyof typeof MODES;
  /** Where to go after login (validated on the server). */
  next?: string;
}) {
  const config = MODES[mode];
  const [state, formAction, pending] = useActionState<AuthFormState, FormData>(
    config.action,
    {},
  );
  const { fieldErrors } = state;

  return (
    <form action={formAction} noValidate className="flex flex-col gap-6">
      {next && <input type="hidden" name="next" value={next} />}
      <FieldGroup>
        <Field data-invalid={!!fieldErrors?.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            defaultValue={state.email}
            aria-invalid={!!fieldErrors?.email}
            className="h-12"
          />
          <FieldError>{fieldErrors?.email}</FieldError>
        </Field>
        <Field data-invalid={!!fieldErrors?.password}>
          <FieldLabel htmlFor="password">Contraseña</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={config.autoComplete}
            required
            aria-invalid={!!fieldErrors?.password}
            className="h-12"
          />
          <FieldError>{fieldErrors?.password}</FieldError>
        </Field>
      </FieldGroup>

      <div aria-live="polite" className="text-sm empty:hidden">
        {state.error && <p className="text-destructive">{state.error}</p>}
        {state.success && <p>{state.success}</p>}
      </div>

      <Button type="submit" disabled={pending} className="h-12 text-base">
        {pending ? config.pending : config.submit}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {config.switchText}{" "}
        <Link
          href={config.switchLink.href}
          className="inline-flex min-h-11 items-center font-medium text-foreground underline underline-offset-4"
        >
          {config.switchLink.label}
        </Link>
      </p>
    </form>
  );
}
