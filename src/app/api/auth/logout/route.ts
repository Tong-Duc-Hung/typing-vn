import { api, clearSessionCookie, currentToken } from "@/server/http";
import { deleteSession } from "@/features/auth/server/session";

/** Thu hồi phiên hiện tại và xóa cookie xác thực. */
export const POST = api(async () => {
  const t = await currentToken();
  if (t) await deleteSession(t);
  await clearSessionCookie();
}, { auth: false, mutating: true });
