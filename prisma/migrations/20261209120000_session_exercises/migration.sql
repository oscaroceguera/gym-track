-- CreateTable
CREATE TABLE "SessionExercise" (
    "id" UUID NOT NULL,
    "sessionId" UUID NOT NULL,
    "exerciseId" UUID NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "SessionExercise_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SessionExercise_sessionId_position_idx" ON "SessionExercise"("sessionId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "SessionExercise_sessionId_exerciseId_key" ON "SessionExercise"("sessionId", "exerciseId");

-- AddForeignKey
ALTER TABLE "SessionExercise" ADD CONSTRAINT "SessionExercise_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "WorkoutSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessionExercise" ADD CONSTRAINT "SessionExercise_exerciseId_fkey" FOREIGN KEY ("exerciseId") REFERENCES "Exercise"("id") ON DELETE NO ACTION ON UPDATE CASCADE;


-- Defense in depth, as in 20261208120100_enable_rls: RLS on, no policies (Prisma bypasses it).
ALTER TABLE "SessionExercise" ENABLE ROW LEVEL SECURITY;

-- At most one active (not ended) workout per user. Prisma can't express partial indexes;
-- `migrate diff` ignores this one, like "Exercise_catalog_name_key".
CREATE UNIQUE INDEX "WorkoutSession_active_key" ON "WorkoutSession"("userId") WHERE "endedAt" IS NULL;
