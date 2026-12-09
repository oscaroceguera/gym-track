import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = { id: string; email: string };

/** The signed-in user from verified JWT claims, or null. Never trusts getSession(). Once per request. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // The session is per request: never prerender past this point (getClaims reads the clock).
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub || !claims.email) return null;
  return { id: claims.sub, email: claims.email };
});

/** Use in every protected page and action: proxy.ts is not the only guard. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
