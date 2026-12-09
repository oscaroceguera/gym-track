import "server-only";
import { Prisma } from "@/lib/generated/prisma/client";

export const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

/** True if the workout is the user's and not finished: every write to it needs this. */
export async function isActiveSession(
  tx: Prisma.TransactionClient,
  userId: string,
  sessionId: string,
) {
  const session = await tx.workoutSession.findFirst({
    where: { id: sessionId, userId, endedAt: null },
    select: { id: true },
  });
  return session !== null;
}
