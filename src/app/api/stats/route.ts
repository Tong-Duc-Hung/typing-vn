import { api } from "@/server/http";
import { getRecentActivity, getStats, isRange } from "@/features/stats/server/service";

/** Tổng hợp thống kê luyện tập theo khoảng thời gian được yêu cầu. */
export const GET = api(async (req, { user }) => {
  const params = new URL(req.url).searchParams;
  if (params.get("recent") === "1") return { items: await getRecentActivity(user!.id, 8) };
  const requestedRange = params.get("range");
  const range = isRange(requestedRange) ? requestedRange : "30d";
  const custom = { from: params.get("from") ?? "", to: params.get("to") ?? "" };
  return getStats(user!.id, range, new Date(), range === "custom" ? custom : undefined);
});
