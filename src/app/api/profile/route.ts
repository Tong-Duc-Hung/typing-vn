import { api, clearSessionCookie, publicUser } from "@/server/http";
import { limitUser } from "@/server/rate-limit";
import { deleteAccountSchema, profileSchema } from "@/features/auth/server/schemas";
import { deleteAccount, updateProfile } from "@/features/auth/server/service";

/** Trả về dữ liệu hồ sơ được phép công khai cho người dùng. */
export const GET = api(async (_req, { user }) => ({ user: publicUser(user!) }));
/** Kiểm tra và cập nhật các trường hồ sơ được hỗ trợ. */
export const PATCH = api(async (req, { user }) => ({ user: publicUser(await updateProfile(user!.id, profileSchema.parse(await req.json()))) }), { mutating: true });
/** Xác nhận mật khẩu, xóa tài khoản và kết thúc phiên hiện tại. */
export const DELETE = api(async (req, { user }) => {
  limitUser(user!.id, "profile-delete", 5, 15 * 60_000);
  await deleteAccount(user!.id, deleteAccountSchema.parse(await req.json()).password);
  await clearSessionCookie();
}, { mutating: true });
