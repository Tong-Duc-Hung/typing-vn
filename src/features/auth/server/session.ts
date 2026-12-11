import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/server/db";

export const SESSION_ABSOLUTE_MS = 30 * 24 * 3600 * 1000;
export const SESSION_IDLE_MS = 7 * 24 * 3600 * 1000;
const TOUCH_EVERY_MS = 60 * 1000;

/** Băm token để cơ sở dữ liệu không cần lưu credential phiên ở dạng thô. */
export const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  theme: "LIGHT" | "DARK" | "SYSTEM";
}

/** Tạo phiên mới và trả token thô để lưu trong cookie; cơ sở dữ liệu chỉ giữ hash. */
export async function createSession(userId: string, now = new Date()): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await prisma.authSession.create({
    data: { userId, tokenHash: hashToken(token), expiresAt: new Date(now.getTime() + SESSION_ABSOLUTE_MS), lastSeenAt: now },
  });
  return token;
}

/** Kiểm tra hạn tuyệt đối và hạn nhàn rỗi, trả null nếu token không còn hợp lệ. */
export async function validateSession(token: string | undefined, now = new Date()): Promise<SessionUser | null> {
  if (!token) return null;
  const s = await prisma.authSession.findUnique({ where: { tokenHash: hashToken(token) }, include: { user: true } });
  if (!s) return null;
  if (s.expiresAt <= now || now.getTime() - s.lastSeenAt.getTime() > SESSION_IDLE_MS) {
    await prisma.authSession.delete({ where: { id: s.id } }).catch(() => undefined);
    return null;
  }
  if (now.getTime() - s.lastSeenAt.getTime() > TOUCH_EVERY_MS) {
    await prisma.authSession.update({ where: { id: s.id }, data: { lastSeenAt: now } }).catch(() => undefined);
  }
  const u = s.user;
  return { id: u.id, email: u.email, displayName: u.displayName, avatarUrl: u.avatarUrl, theme: u.theme };
}

/** Thu hồi phiên tương ứng với token đã gửi bởi client. */
export async function deleteSession(token: string): Promise<void> {
  await prisma.authSession.deleteMany({ where: { tokenHash: hashToken(token) } });
}

                                                                           
/** Thu hồi mọi phiên của người dùng ngoại trừ token vừa được tạo. */
export async function deleteOtherSessions(userId: string, keepToken: string): Promise<void> {
  await prisma.authSession.deleteMany({ where: { userId, NOT: { tokenHash: hashToken(keepToken) } } });
}
