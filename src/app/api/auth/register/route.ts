import { api, publicUser, setSessionCookie } from "@/server/http";
import { limitGuest } from "@/server/rate-limit";
import { registerSchema } from "@/features/auth/server/schemas";
import { register } from "@/features/auth/server/service";

/** Tạo tài khoản mới sau khi kiểm tra dữ liệu và chính sách đăng ký. */
export const POST = api(async (req) => {
  limitGuest(req, "auth-register", 10, 15 * 60_000);
  const { user, token } = await register(registerSchema.parse(await req.json()));
  await setSessionCookie(token);
  return { user: publicUser(user) };
}, { auth: false, mutating: true });
