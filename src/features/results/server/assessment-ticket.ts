import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

interface AssessmentTicketPayload { level: number; seed?: string; assessmentId?: string; issuedAt: number }

const globalForSecret = globalThis as typeof globalThis & { __typingVnAssessmentSecret?: string };
const secret = () => {
  if (process.env.ASSESSMENT_TICKET_SECRET) return process.env.ASSESSMENT_TICKET_SECRET;
  const sharedEnv = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
  if (sharedEnv) {
    return createHash("sha256").update(`typing-vn:assessment-ticket:${sharedEnv}`).digest("hex");
  }
  globalForSecret.__typingVnAssessmentSecret ??= randomBytes(32).toString("hex");
  return globalForSecret.__typingVnAssessmentSecret;
};
const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

/** Ký vé cho lượt đánh giá sinh từ seed để máy chủ xác thực đề được chấm. */
export function issueAssessmentTicket(level: number, seed: string, now = Date.now()): string {
  const payload: AssessmentTicketPayload = { level, seed, issuedAt: now };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

/** Ký vé gắn cấp độ với biến thể bài đánh giá đã chọn. */
export function issueAssessmentVariantTicket(level: number, assessmentId: string, now = Date.now()): string {
  const payload: AssessmentTicketPayload = { level, assessmentId, issuedAt: now };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

/** Tạo seed khó đoán để mỗi lượt đánh giá có thể tái tạo nhưng không đoán trước. */
export function createAssessmentSeed(): string {
  return randomBytes(12).toString("base64url");
}

/** Xác minh chữ ký, cấp độ và thời hạn của vé; ném lỗi nếu vé không hợp lệ. */
export function verifyAssessmentTicket(ticket: string, expectedLevel: number, now = Date.now()): AssessmentTicketPayload {
  const [body, signature] = ticket.split(".");
  if (!body || !signature) throw new Error("Vé bài tổng kết không hợp lệ");
  const expected = Buffer.from(sign(body));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) throw new Error("Vé bài tổng kết không hợp lệ");

  let payload: AssessmentTicketPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as AssessmentTicketPayload;
  } catch {
    throw new Error("Vé bài tổng kết không hợp lệ");
  }
  const hasSeed = typeof payload.seed === "string" && payload.seed.length > 0;
  const hasVariant = typeof payload.assessmentId === "string" && new RegExp(`^C${expectedLevel}-AS-.+$`).test(payload.assessmentId);
  if (payload.level !== expectedLevel || hasSeed === hasVariant || !Number.isFinite(payload.issuedAt)) throw new Error("Vé bài tổng kết không khớp cấp độ");
  if (payload.issuedAt > now + 30_000 || now - payload.issuedAt > 6 * 60 * 60 * 1000) throw new Error("Bài tổng kết đã hết hạn, vui lòng tải lại");
  return payload;
}
