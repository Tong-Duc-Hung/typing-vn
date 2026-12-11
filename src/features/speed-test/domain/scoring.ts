   
                                                                                        
                                                                                      
  
                                                
                                                                                                         
                                                                          
                              
                                                                                                           
                                                                                                                     
                                                                                                                              
                                                                                                                         
                                                                                         
                                                                                                                           
                                                                                                                              
                                                                                                                                 
   
import { TypingSession, round2 } from "@/core/typing";
import type { Metrics } from "@/core/typing/session";
import { MAX_PLAUSIBLE_WPM, SEGMENT_MS, EXAM_CONFIG, type ExamKind } from "./config";

export type EndReason = "time" | "completed";

/** Lỗi dữ liệu lượt thi không thể chấm, kèm mã để route trả phản hồi ổn định. */
export class ExamRejected extends Error {
  constructor(readonly code: string, message: string) { super(message); }
}

export interface ExamInput {
  kind: ExamKind;
  level: number;
  target: string;
  commitLog: string[];
  commitTimes?: number[];
  endReason: EndReason;
  durationMs?: number;
  finalText?: string;
  confirmedMissing?: boolean;
  corrections?: number;
                                                                       
  limitMs?: number;
}

export interface ExamMetrics {
  endReason: EndReason;
  durationMs: number;
  charsProcessed: number;
  grossWpm: number;
  netWpm: number;
  cpm: number;
  accuracy: number;
  errorCount: number;
  uncorrectedErrors: number;
  correctedErrors: null;
  mistakeUnits: number;
  corrections: number;
  noInput: boolean;
                                         
  segments: number[];
                                                                                
  consistency: number | null;
                                                                              
  sustain: number | null;
}

const SLACK_MS = 1000;

function checkTimes(commitLog: string[], times: number[] | undefined, durationMs: number) {
  if (!times) return;
  if (times.length !== commitLog.length) throw new ExamRejected("BAD_LOG", "Nhật ký thời gian không khớp nhật ký chốt từ");
  for (let i = 0; i < times.length; i++) {
    if (!Number.isFinite(times[i]) || times[i] < 0 || (i > 0 && times[i] < times[i - 1])) throw new ExamRejected("BAD_LOG", "Nhật ký thời gian không hợp lệ");
  }
  if (times.length && times[times.length - 1] > durationMs + 2000) throw new ExamRejected("BAD_LOG", "Nhật ký thời gian vượt quá thời lượng");
}

                                                           
/** Tính WPM theo từng đoạn thời gian để đo độ ổn định và duy trì tốc độ. */
export function segmentSpeeds(matchedAfter: number[], times: number[], durationMs: number): number[] {
  const at = (t: number) => {
    let m = 0;
    for (let i = 0; i < times.length && times[i] <= t; i++) m = matchedAfter[i];
    return m;
  };
  const out: number[] = [];
  const full = Math.floor(durationMs / SEGMENT_MS);
  for (let k = 0; k < full; k++) out.push(round2(((at((k + 1) * SEGMENT_MS) - at(k * SEGMENT_MS)) / 5) / (SEGMENT_MS / 60000)));
  const rest = durationMs - full * SEGMENT_MS;
  if (rest >= 10_000) out.push(round2(((at(durationMs) - at(full * SEGMENT_MS)) / 5) / (rest / 60000)));
  return out;
}

/** Đo độ ổn định và khả năng duy trì từ các WPM theo đoạn; thiếu dữ liệu trả null. */
export function stability(segments: number[]): { consistency: number | null; sustain: number | null } {
  if (segments.length < 2) return { consistency: null, sustain: null };
  const mean = segments.reduce((a, b) => a + b, 0) / segments.length;
  if (mean <= 0) return { consistency: 0, sustain: null };
  const sd = Math.sqrt(segments.reduce((a, b) => a + (b - mean) ** 2, 0) / segments.length);
  const consistency = Math.max(0, Math.min(100, Math.round(100 * (1 - sd / mean))));
  const half = Math.floor(segments.length / 2);
  const first = segments.slice(0, half).reduce((a, b) => a + b, 0) / half;
  const second = segments.slice(segments.length - half).reduce((a, b) => a + b, 0) / half;
  return { consistency, sustain: first > 0 ? Math.round((100 * second) / first) : null };
}

/** Chấm kết quả kiểm tra và trả cả danh sách lỗi để lưu vào lịch sử. */
export function scoreExamWithErrors(input: ExamInput): { metrics: ExamMetrics; errors: Metrics["errors"] } {
  const limit = input.limitMs ?? EXAM_CONFIG[input.kind].defaultDurationMs;
  const session = new TypingSession(input.target);
  const matchedAfter: number[] = [];
  for (const text of input.commitLog) {
    session.commit(text);
    matchedAfter.push(session.finalizeCommitted(1).matched);
  }

  let durationMs: number;
  let m;
  if (input.endReason === "time") {
    durationMs = limit;
    m = session.finalizeCommitted(limit);
  } else {
    if (input.durationMs === undefined || input.finalText === undefined) throw new ExamRejected("BAD_LOG", "Thiếu dữ liệu kết thúc bài");
    durationMs = Math.round(input.durationMs);
    if (durationMs < 300 || durationMs > limit + SLACK_MS) throw new ExamRejected("BAD_DURATION", "Thời gian không hợp lệ");
    const fin = session.tryFinish(input.finalText, { confirmMissing: input.confirmedMissing });
    if (!fin.ok) {
      const message = fin.reason === "NOT_REACHED_END"
        ? "Chưa gõ tới cuối bài"
        : fin.reason === "TOO_MANY_WORDS"
          ? "Số từ đã gõ vượt quá số từ của đề"
          : "Cần xác nhận các từ còn thiếu";
      throw new ExamRejected(fin.reason, message);
    }
    m = session.finalize(input.finalText, Math.min(durationMs, limit));
    durationMs = Math.min(durationMs, limit);
  }
  checkTimes(input.commitLog, input.commitTimes, durationMs);
  if (m.wpm > MAX_PLAUSIBLE_WPM) throw new ExamRejected("IMPLAUSIBLE", "Tốc độ không hợp lý");

  const minutes = durationMs / 60000;
  const noInput = m.noInput;
  const segments = input.commitTimes && !noInput ? segmentSpeeds(matchedAfter, input.commitTimes, durationMs) : [];
  const { consistency, sustain } = stability(segments);
  const metrics: ExamMetrics = {
    endReason: input.endReason,
    durationMs,
    charsProcessed: m.n,
    grossWpm: noInput ? 0 : round2(m.n / 5 / minutes),
    netWpm: round2(Math.max(0, m.wpm)),
    cpm: noInput ? 0 : round2(m.n / minutes),
    accuracy: Math.max(0, Math.min(100, m.accuracy)),
    errorCount: m.errorCount,
    uncorrectedErrors: m.errorCount,
    correctedErrors: null,
    mistakeUnits: m.mistakeUnits,
    corrections: Math.max(0, Math.min(5000, Math.floor(input.corrections ?? 0))),
    noInput,
    segments,
    consistency,
    sustain,
  };
  return { metrics, errors: m.errors };
}

/** Tính các chỉ số kiểm tra mà không trả danh sách lỗi chi tiết. */
export function scoreExam(input: ExamInput): ExamMetrics {
  return scoreExamWithErrors(input).metrics;
}
