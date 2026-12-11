import { cookies } from "next/headers";
import { ZodError } from "zod";
import { SESSION_ABSOLUTE_MS, validateSession, type SessionUser } from "@/features/auth/server/session";
import { AppError } from "./errors";
import { describeDbError, parseDatabaseUrl } from "./db-errors";

const secure = (process.env.COOKIE_SECURE ?? (process.env.NODE_ENV === "production" ? "true" : "false")) === "true";
export const COOKIE_NAME = secure ? "__Host-sid" : "sid";

/** Ghi token phiên bằng cookie HttpOnly với thuộc tính bảo mật theo môi trường. */
export async function setSessionCookie(token: string) {
  (await cookies()).set(COOKIE_NAME, token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: SESSION_ABSOLUTE_MS / 1000 });
}
/** Xóa cookie phiên bằng cùng phạm vi và thuộc tính đã dùng khi tạo cookie. */
export async function clearSessionCookie() {
  (await cookies()).set(COOKIE_NAME, "", { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 0 });
}
/** Đọc token phiên từ cookie của request hiện tại. */
export async function currentToken(): Promise<string | undefined> {
  return (await cookies()).get(COOKIE_NAME)?.value;
}
/** Đọc phiên hiện tại; trả null cho yêu cầu chưa đăng nhập hoặc phiên hết hạn. */
export async function getUserOrNull(): Promise<(SessionUser & { token: string }) | null> {
  const token = await currentToken();
  const u = await validateSession(token);
  return u && token ? { ...u, token } : null;
}
/** Trả người dùng đã xác thực hoặc ném lỗi 401 để route dùng chung. */
export async function requireUser() {
  const u = await getUserOrNull();
  if (!u) throw new AppError(401, "UNAUTHENTICATED", "Bạn cần đăng nhập");
  return u;
}

                                                                               
/** Chặn yêu cầu thay đổi dữ liệu nếu Origin không khớp nguồn của ứng dụng. */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let oh: string;
  try {
    oh = new URL(origin).host;
  } catch {
    throw new AppError(403, "BAD_ORIGIN", "Yêu cầu không hợp lệ");
  }
  if (oh !== host) throw new AppError(403, "BAD_ORIGIN", "Yêu cầu không hợp lệ");
}

/** Chuẩn hóa lỗi ứng dụng và lỗi không xác định thành phản hồi JSON an toàn. */
export function errorResponse(e: unknown): Response {
  if (e instanceof AppError) return Response.json({ error: { code: e.code, message: e.message } }, { status: e.status });
  if (e instanceof ZodError) return Response.json({ error: { code: "INVALID", message: e.issues[0]?.message ?? "Dữ liệu không hợp lệ" } }, { status: 400 });
  if (e instanceof SyntaxError) return Response.json({ error: { code: "INVALID", message: "Dữ liệu JSON không hợp lệ" } }, { status: 400 });
                                                                                              
  const parsed = parseDatabaseUrl(process.env.DATABASE_URL);
  const found = describeDbError(e, parsed.ok ? parsed.value : undefined);
  const db = found ? (parsed.ok ? found : parsed.problem) : null;
  if (db) {
    console.error(`[DB] ${db.code}: ${db.message}`);
    const message = process.env.NODE_ENV === "production"
      ? "Hệ thống tạm thời gián đoạn, vui lòng thử lại sau."
      : db.message;
    return Response.json({ error: { code: "DB_UNAVAILABLE", message } }, { status: 503 });
  }
  console.error(e);
  return Response.json({ error: { code: "SERVER", message: "Lỗi máy chủ" } }, { status: 500 });
}

type Ctx = { user: (SessionUser & { token: string }) | null; params: Record<string, string> };
/** Bọc handler để áp dụng xác thực, kiểm tra nguồn và chuẩn hóa lỗi nhất quán. */
export const api =
  (fn: (req: Request, ctx: Ctx) => Promise<unknown>, opts: { auth?: boolean; mutating?: boolean } = {}) =>
  async (req: Request, context: { params: Promise<Record<string, string>> }) => {
    try {
      if (opts.mutating) assertSameOrigin(req);
      const user = opts.auth === false ? null : await requireUser();
      const params = (await context.params) ?? {};
      return Response.json((await fn(req, { user, params })) ?? { ok: true });
    } catch (e) {
      return errorResponse(e);
    }
  };

/** Chỉ chọn các trường hồ sơ được phép gửi về client, loại bỏ dữ liệu nội bộ. */
export const publicUser = (u: { id: string; email: string; displayName: string; avatarUrl: string | null; theme: string }) => ({
  id: u.id, email: u.email, displayName: u.displayName, avatarUrl: u.avatarUrl, theme: u.theme,
});
