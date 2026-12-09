import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { safeNextPath } from "@/lib/auth/routes";
import { upsertUser } from "@/lib/data/users";
import { createClient } from "@/lib/supabase/server";

// The confirmation email links here with a PKCE `code` once Supabase has confirmed the address.
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user?.email) {
      await upsertUser({ id: data.user.id, email: data.user.email });
      redirect(safeNextPath(searchParams.get("next")));
    }
    console.error(
      "auth/confirm: code exchange failed:",
      error?.code ?? "no user",
    );
  }

  // No session here (e.g. link opened in another browser), but the email is already confirmed.
  redirect("/login?mensaje=confirmado");
}
