-- Defense in depth: RLS on with no policies, so the anon/authenticated roles see no rows
-- through the Supabase Data API. The app reaches these tables only via Prisma (role with bypassrls).
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Exercise" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WorkoutTemplate" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TemplateExercise" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WorkoutSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Set" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CardioSession" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "WeightLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "NutritionLog" ENABLE ROW LEVEL SECURITY;
