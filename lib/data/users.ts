import "server-only";
import { db } from "@/lib/data/db";

/** Creates or refreshes the app's User row for a Supabase Auth user. */
export async function upsertUser({ id, email }: { id: string; email: string }) {
  await db.user.upsert({
    where: { id },
    create: { id, email },
    update: { email },
  });
}
