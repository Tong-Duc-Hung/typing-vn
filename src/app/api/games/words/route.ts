import { api } from "@/server/http";
import { getGameErrorWords } from "@/features/games/server/words";

                                                                                                               
/** Cung cấp từ từng nhập sai để trò chơi điều chỉnh kho từ. */
export const GET = api(async (_req, { user }) => getGameErrorWords(user!.id));
