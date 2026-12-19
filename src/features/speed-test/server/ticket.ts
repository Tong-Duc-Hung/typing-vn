   
                                                                                                                           
                                                                                                                                         
                                                                                                                          
   
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { ExamKind } from "../domain/config";
import { ExamRejected } from "../domain/scoring";

export interface TicketPayload { k: ExamKind; l: number; ids: string[]; d: number; t: number }

const globalForSecret = globalThis as typeof globalThis & { __typingVnExamSecret?: string };
const secret = () => {
  if (process.env.EXAM_TICKET_SECRET) return process.env.EXAM_TICKET_SECRET;
  const sharedEnv = process.env.DATABASE_URL ?? process.env.DIRECT_URL;
  if (sharedEnv) {
    return createHash("sha256").update(`typing-vn:exam-ticket:${sharedEnv}`).digest("hex");
  }
  globalForSecret.__typingVnExamSecret ??= randomBytes(32).toString("hex");
  return globalForSecret.__typingVnExamSecret;
};
const sign = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");

/** Ký vé gắn loại bài, cấp độ và ID đề với thời điểm phát hành. */
export function issueTicket(p: Omit<TicketPayload, "t">, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ ...p, t: now })).toString("base64url");
  return `${body}.${sign(body)}`;
}

/** Xác minh chữ ký, nội dung và tuổi vé; ném lỗi khi dữ liệu lượt thi không khớp. */
export function verifyTicket(ticket: string | undefined, expect: { kind: ExamKind; level: number; ids: string[] }, opts: { now?: number; maxAgeMs: number }): TicketPayload {
  if (!ticket) throw new ExamRejected("NO_TICKET", "Thiếu vé thi, hãy bắt đầu lại bài kiểm tra");
  const [body, sig] = ticket.split(".");
  if (!body || !sig) throw new ExamRejected("BAD_TICKET", "Vé thi không hợp lệ");
  const good = Buffer.from(sign(body));
  const got = Buffer.from(sig);
  if (good.length !== got.length || !timingSafeEqual(good, got)) throw new ExamRejected("BAD_TICKET", "Vé thi không hợp lệ");
  let p: TicketPayload;
  try { p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as TicketPayload; } catch { throw new ExamRejected("BAD_TICKET", "Vé thi không hợp lệ"); }
  if (p.k !== expect.kind || p.l !== expect.level || p.ids.join(",") !== expect.ids.join(",")) throw new ExamRejected("BAD_TICKET", "Đề nộp không khớp đề đã cấp");
  if ((opts.now ?? Date.now()) - p.t > opts.maxAgeMs) throw new ExamRejected("EXPIRED", "Vé thi đã hết hạn, hãy thi lại");
  return p;
}

                                                                                                            
/** Kiểm tra thời lượng gửi lên có khớp thời gian thực kể từ lúc phát vé hay không. */
export function checkElapsed(issuedAt: number, durationMs: number, now = Date.now(), slackMs = 2500) {
  if (durationMs > now - issuedAt + slackMs) throw new ExamRejected("BAD_DURATION", "Thời lượng khai báo vượt thời gian thực đã trôi qua");
}

                                                                                                                  
/** Từ chối lượt hoàn thành sớm hơn mức tối thiểu có thể xảy ra trong thực tế. */
export function checkMinElapsed(issuedAt: number, limitMs: number, now = Date.now(), slackMs = 2500) {
  if (now - issuedAt < limitMs - slackMs) throw new ExamRejected("BAD_DURATION", "Nộp bài quá sớm so với thời lượng quy định");
}
