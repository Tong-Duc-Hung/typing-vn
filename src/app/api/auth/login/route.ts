import { api, publicUser, setSessionCookie } from "@/server/http";
import { limitGuest } from "@/server/rate-limit";
import { loginSchema } from "@/features/auth/server/schemas";
import { login } from "@/features/auth/server/service";

/** Xác thực thông tin đăng nhập và tạo phiên sau khi vượt qua giới hạn thử sai. */
export const POST = api(async (req) => {
  limitGuest(req, "auth-login", 20, 15 * 60_000);
  const { user, token } = await login(loginSchema.parse(await req.json()));
  await setSessionCookie(token);
  return { user: publicUser(user) };
}, { auth: false, mutating: true });
