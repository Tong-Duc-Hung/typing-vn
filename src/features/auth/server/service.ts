import { prisma } from "@/server/db";
import { AppError } from "@/server/errors";
import { burnPasswordCheck, hashPassword, verifyPassword } from "./password";
import { createSession, deleteOtherSessions } from "./session";
import { isLocked, recordFailure, recordSuccess } from "./throttle";

const normEmail = (e: string) => e.trim().toLowerCase();

/** Tạo tài khoản và phiên đăng nhập; báo lỗi nếu email đã được sử dụng. */
export async function register(raw: { email: string; password: string; displayName: string }) {
  const input = { ...raw, email: normEmail(raw.email) };
  const exists = await prisma.user.findUnique({ where: { email: input.email } });
  if (exists) throw new AppError(409, "EMAIL_TAKEN", "Email này đã được đăng ký");
  try {
    const user = await prisma.user.create({
      data: { email: input.email, passwordHash: await hashPassword(input.password), displayName: input.displayName },
    });
    return { user, token: await createSession(user.id) };
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && (err as { code?: string }).code === "P2002") {
      throw new AppError(409, "EMAIL_TAKEN", "Email này đã được đăng ký");
    }
    throw err;
  }
}

/** Xác thực thông tin đăng nhập, cập nhật bộ đếm thử sai và tạo phiên mới. */
export async function login(raw: { email: string; password: string }) {
  const input = { ...raw, email: normEmail(raw.email) };
  if (await isLocked(input.email)) throw new AppError(429, "LOCKED", "Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút");
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  const ok = user ? await verifyPassword(user.passwordHash, input.password) : (await burnPasswordCheck(input.password), false);
  if (!user || !ok) {
    await recordFailure(input.email);
    throw new AppError(401, "BAD_CREDENTIALS", "Email hoặc mật khẩu không đúng");
  }
  await recordSuccess(input.email);
  return { user, token: await createSession(user.id) };
}

                                                                                               
/** Đổi mật khẩu sau khi xác minh mật khẩu hiện tại và thu hồi các phiên cũ. */
export async function changePassword(userId: string, _currentToken: string, input: { currentPassword: string; newPassword: string }): Promise<string> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(401, "UNAUTHENTICATED", "Tài khoản không tồn tại");
  if (!(await verifyPassword(user.passwordHash, input.currentPassword))) throw new AppError(403, "BAD_PASSWORD", "Mật khẩu hiện tại không đúng");
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(input.newPassword) } });
  const newToken = await createSession(userId);
  await deleteOtherSessions(userId, newToken);
  return newToken;
}

                                                                             
/** Xóa tài khoản sau khi xác minh lại mật khẩu của người dùng. */
export async function deleteAccount(userId: string, password: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError(401, "UNAUTHENTICATED", "Tài khoản không tồn tại");
  if (!(await verifyPassword(user.passwordHash, password))) throw new AppError(403, "BAD_PASSWORD", "Mật khẩu không đúng");
  await prisma.user.delete({ where: { id: userId } });
}

/** Cập nhật riêng các trường hồ sơ được cung cấp mà không ghi đè trường còn thiếu. */
export async function updateProfile(userId: string, data: { displayName?: string; avatarUrl?: string | null; theme?: "LIGHT" | "DARK" | "SYSTEM" }) {
  return prisma.user.update({
    where: { id: userId },
    data: { ...(data.displayName !== undefined && { displayName: data.displayName }), ...(data.avatarUrl !== undefined && { avatarUrl: data.avatarUrl || null }), ...(data.theme && { theme: data.theme }) },
  });
}
