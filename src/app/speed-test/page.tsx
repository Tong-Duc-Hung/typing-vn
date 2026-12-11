import SpeedClient from "@/features/speed-test/ui/SpeedClient";
import { getUserOrNull } from "@/server/http";
import { getExamProgress, getSpeedTestRecentResults } from "@/features/speed-test/server/service";

                                                                                                           
export default async function Page() {
  const user = await getUserOrNull();
  const [recentResults, progress] = user ? await Promise.all([getSpeedTestRecentResults(user.id), getExamProgress(user.id)]) : [[], undefined];
  return <SpeedClient loggedIn={!!user} screen="speed" recentResults={recentResults} progress={progress?.speed} />;
}
