import { prisma } from "@/server/db";

export const MAX_FAILURES = 5;
export const WINDOW_MS = 15 * 60 * 1000;
export const LOCK_MS = 15 * 60 * 1000;
const keyOf = (email: string) => `login:${email.trim().toLowerCase()}`;

/** Kiểm tra email còn trong thời gian khóa do đăng nhập sai liên tiếp hay không. */
export async function isLocked(email: string, now = new Date()): Promise<boolean> {
  const t = await prisma.authThrottle.findUnique({ where: { key: keyOf(email) } });
  return !!t?.lockedUntil && t.lockedUntil > now;
}

/** Ghi nhận lần đăng nhập thất bại và khóa email khi vượt ngưỡng cho phép. */
export async function recordFailure(email: string, now = new Date()): Promise<void> {
  const key = keyOf(email);
  const t = await prisma.authThrottle.findUnique({ where: { key } });
  const fresh = !t || now.getTime() - t.windowStartedAt.getTime() > WINDOW_MS;
  const failureCount = fresh ? 1 : t.failureCount + 1;
  const lockedUntil = failureCount >= MAX_FAILURES ? new Date(now.getTime() + LOCK_MS) : null;
  await prisma.authThrottle.upsert({
    where: { key },
    create: { key, failureCount, windowStartedAt: now, lockedUntil },
    update: { failureCount, windowStartedAt: fresh ? now : t.windowStartedAt, lockedUntil },
  });
}

/** Xóa bộ đếm thất bại sau khi xác thực thành công. */
export async function recordSuccess(email: string): Promise<void> {
  await prisma.authThrottle.deleteMany({ where: { key: keyOf(email) } });
}
