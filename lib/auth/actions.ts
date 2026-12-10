"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import * as z from "zod";
import { authErrorMessage } from "@/lib/auth/errors";
import { safeNextPath } from "@/lib/auth/routes";
import { upsertUser } from "@/lib/data/users";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = {
  email?: string;
  fieldErrors?: { email?: string; password?: string };
  error?: string;
  success?: string;
};

const email = z.email("Escribe un email válido.");

const loginSchema = z.object({
  email,
  password: z.string().min(1, "Escribe tu contraseña."),
});

const signupSchema = z.object({
  email,
  password: z.string().min(8, "Usa al menos 8 caracteres."),
});

function parse(schema: typeof loginSchema, formData: FormData) {
  const input = {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  };
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data };
  const { fieldErrors } = z.flattenError(result.error);
  return {
    state: {
      email: input.email,
      fieldErrors: {
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      },
    } satisfies AuthFormState,
  };
}

export async function login(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = parse(loginSchema, formData);
  if (!parsed.data) return parsed.state;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user?.email) {
    return { email: parsed.data.email, error: authErrorMessage(error?.code) };
  }

  await upsertUser({ id: data.user.id, email: data.user.email });
  const next = formData.get("next");
  redirect(safeNextPath(typeof next === "string" ? next : null));
}

export async function signup(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = parse(signupSchema, formData);
  if (!parsed.data) return parsed.state;

  const origin = (await headers()).get("origin");
  const supabase = await createClient();
  // An already registered email also succeeds here: Supabase hides which emails exist.
  const { error } = await supabase.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });
  if (error) {
    return { email: parsed.data.email, error: authErrorMessage(error.code) };
  }

  return {
    email: parsed.data.email,
    success: "Revisa tu correo y abre el enlace para confirmar tu cuenta.",
  };
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
