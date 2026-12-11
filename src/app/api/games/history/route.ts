import { api } from "@/server/http";
import { getGameHistory } from "@/features/stats/server/service";

/** Trả về lịch sử ván chơi của người dùng hiện tại. */
export const GET = api(async (req, { user }) => {
  const gameParam = new URL(req.url).searchParams.get("game");
  const gameType = gameParam === "TYPING_DEFENSE" || gameParam === "TYPING_SURVIVAL" ? gameParam : undefined;
  return { rows: await getGameHistory(user!.id, gameType ? 300 : 30, gameType) };
});
