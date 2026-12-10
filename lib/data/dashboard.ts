import "server-only";
import { getLastWorkout } from "@/lib/data/history";
import { listNutrition } from "@/lib/data/nutrition";
import { getPRs, listRecentPRs } from "@/lib/data/prs";
import { getLatestWeight } from "@/lib/data/weight";

/** Everything the dashboard shows; "today" for nutrition is picked in the browser. */
export async function getDashboard(userId: string) {
  const [prs, weight, nutrition] = await Promise.all([
    getPRs(userId),
    getLatestWeight(userId),
    listNutrition(userId, 1),
  ]);
  const [lastWorkout, recentPRs] = await Promise.all([
    getLastWorkout(userId, prs),
    listRecentPRs(userId, prs),
  ]);
  return { lastWorkout, weight, nutrition, recentPRs };
}
