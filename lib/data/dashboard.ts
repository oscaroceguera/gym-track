import "server-only";
import { getLastWorkout } from "@/lib/data/history";
import { listNutrition } from "@/lib/data/nutrition";
import { getPRs, listRecentPRs } from "@/lib/data/prs";
import { getLatestWeight } from "@/lib/data/weight";

/** Everything the dashboard shows; "today" for nutrition is picked in the browser. */
export async function getDashboard(userId: string) {
  const prs = getPRs(userId);
  const [lastWorkout, recentPRs, weight, nutrition] = await Promise.all([
    getLastWorkout(userId, prs),
    prs.then((all) => listRecentPRs(userId, all)),
    getLatestWeight(userId),
    listNutrition(userId, 1),
  ]);
  return { lastWorkout, weight, nutrition, recentPRs };
}
