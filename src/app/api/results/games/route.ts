import { api } from "@/server/http";
import { submitGame } from "@/features/results/server/service";

/** Xác thực và lưu điểm, độ chính xác cùng trạng thái thắng của ván chơi. */
export const POST = api(async (req, { user }) => submitGame(user!.id, await req.json()), { mutating: true });
