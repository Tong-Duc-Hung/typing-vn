import { api, setSessionCookie } from "@/server/http";
import { limitUser } from "@/server/rate-limit";
import { changePasswordSchema } from "@/features/auth/server/schemas";
import { changePassword } from "@/features/auth/server/service";

/** Đổi mật khẩu sau khi xác minh thông tin xác thực hiện tại. */
export const POST = api(async (req, { user }) => {
  limitUser(user!.id, "profile-password", 10, 15 * 60_000);
  const newToken = await changePassword(user!.id, user!.token, changePasswordSchema.parse(await req.json()));
  await setSessionCookie(newToken);
}, { mutating: true });
