   
                                                                                                            
                                                                                              
   
import { AppError } from "./errors";

const MAX_BUCKETS = 5000;
const buckets = new Map<string, { expiresAt: number; n: number }>();

/** Tạo khóa giới hạn theo IP chuyển tiếp để gom các yêu cầu từ cùng client. */
export function clientKey(req: Request): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const parts = fwd.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length) return parts[0];
  }
  return "local";
}

function pruneBuckets(now: number) {
  for (const [k, b] of buckets) {
    if (now >= b.expiresAt) buckets.delete(k);
  }
  if (buckets.size >= MAX_BUCKETS) {
                                                         
    const toRemove = buckets.size - Math.floor(MAX_BUCKETS * 0.75);
    let removed = 0;
    for (const k of buckets.keys()) {
      buckets.delete(k);
      removed += 1;
      if (removed >= toRemove) break;
    }
  }
}

                                                                     
/** Áp dụng cửa sổ trượt và trả false khi khóa đã dùng hết hạn mức. */
export function allow(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  if (buckets.size >= MAX_BUCKETS) pruneBuckets(now);
  const b = buckets.get(key);
  if (!b || now >= b.expiresAt) {
    buckets.set(key, { expiresAt: now + windowMs, n: 1 });
    return true;
  }
  b.n += 1;
  return b.n <= limit;
}

/** Giới hạn yêu cầu khách theo IP và phạm vi; ném lỗi 429 khi vượt ngưỡng. */
export function limitGuest(req: Request, scope: string, limit: number, windowMs = 60_000): void {
  if (!allow(`${scope}:${clientKey(req)}`, limit, windowMs)) {
    throw new AppError(429, "RATE_LIMITED", "Bạn thao tác quá nhanh. Vui lòng chờ một chút rồi thử lại.");
  }
}

/** Giới hạn yêu cầu đã đăng nhập riêng theo người dùng và phạm vi. */
export function limitUser(userId: string, scope: string, limit: number, windowMs = 60_000): void {
  if (!allow(`${scope}:u:${userId}`, limit, windowMs)) {
    throw new AppError(429, "RATE_LIMITED", "Bạn thao tác quá nhanh. Vui lòng chờ một chút rồi thử lại.");
  }
}

export function _resetRateLimit() {
  buckets.clear();
}
