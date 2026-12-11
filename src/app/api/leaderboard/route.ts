import { api } from "@/server/http";
import { getLeaderboard, type LeaderboardDifficultyFilter, type LeaderboardGameFilter } from "@/features/stats/server/service";
import { AppError } from "@/server/errors";

const VALID_GAMES = new Set<LeaderboardGameFilter>(["TYPING_DEFENSE", "TYPING_SURVIVAL", "ALL"]);
const VALID_DIFFS = new Set<LeaderboardDifficultyFilter>(["EASY", "NORMAL", "HARD", "ALL"]);

/** Lấy bảng xếp hạng theo trò chơi, độ khó và cấp độ. */
export const GET = api(async (req, { user }) => {
  const sp = new URL(req.url).searchParams;
  const gameType = (sp.get("gameType") ?? "ALL") as LeaderboardGameFilter;
  const difficulty = (sp.get("difficulty") ?? "ALL") as LeaderboardDifficultyFilter;
  const rawLevel = sp.get("level");
  const level = rawLevel === null || rawLevel === "" || rawLevel === "ALL" ? 0 : Number(rawLevel);
  if (!VALID_GAMES.has(gameType) || !VALID_DIFFS.has(difficulty) || !Number.isInteger(level) || level < 0 || level > 5) {
    throw new AppError(400, "INVALID", "Tham số không hợp lệ");
  }
  return getLeaderboard(gameType, difficulty, level, user?.id);
});
