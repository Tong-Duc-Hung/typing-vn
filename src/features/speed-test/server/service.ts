import { z } from "zod";
import { TypingSession } from "@/core/typing";
import { loadExamBank } from "@/curriculum/loader";
import { prisma } from "@/server/db";
import { AppError } from "@/server/errors";
import { MAX_WPM, replay } from "@/features/results/server/service";
import { EXAM_CONFIG, EXAM_TEST_TYPE, clampLevel, isStandardDuration, isValidDuration, kindFromTestType, type ExamKind } from "@/features/speed-test/domain/config";
import { examRules, judgeExam, suggestNext } from "@/features/speed-test/domain/rules";
import { composeExam, textFromIds } from "@/features/speed-test/domain/selection";
import { ExamRejected, scoreExamWithErrors, type EndReason } from "@/features/speed-test/domain/scoring";
import { summarizeExamProgress } from "@/features/speed-test/domain/progress";
import { checkElapsed, checkMinElapsed, issueTicket, verifyTicket } from "./ticket";
import { restoreWeaknessWords, weaknessWordsFromText } from "@/features/curriculum/server/weakness-state";

export const TIMED_LIMITS: Record<string, number> = { TIMED_30: 30000, TIMED_60: 60000, TIMED_120: 120000 };
export const SPEED_TEST_LIMITS: Record<string, number> = {
  ...TIMED_LIMITS,
  FIXED_SHORT: 60000,
  FIXED_MEDIUM: 180000,
  FIXED_LONG: 180000,
};
/** Lấy các đề gần đây để ưu tiên nội dung chưa lặp ở lượt tiếp theo. */
export async function getSpeedTestRecentResults(userId: string) {
  const rows = await prisma.speedTestResult.findMany({
    where: { userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 10,
    select: { id: true, testType: true, level: true, passed: true, wpm: true, accuracy: true, errorCount: true, createdAt: true },
  });
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

export const speedSubmitSchema = z.object({
  testType: z.enum(["TIMED_30", "TIMED_60", "TIMED_120", "FIXED_SHORT", "FIXED_MEDIUM", "FIXED_LONG"]),
  level: z.number().int().min(1).max(6).optional(),
                                                       
  textIds: z.array(z.string().max(10)).min(1).max(120),
  durationMs: z.number().int().optional(),
  commitLog: z.array(z.string().max(60000)).max(5000),
  commitTimes: z.array(z.number()).max(5000).optional(),
  finalText: z.string().max(60000).optional(),
  confirmedMissing: z.boolean().optional(),
  timeUp: z.boolean().optional(),
                                                                   
  corrections: z.number().int().min(0).max(5000).optional(),
                                                                       
  ticket: z.string().max(2000).optional(),
});

                                                                                      
/** Chọn nội dung kiểm tra tốc độ theo loại bài, cấp độ và thời lượng. */
export function prepareSpeedTest(testType: string, rand: () => number = Math.random, level: number = 1, durationMs?: number, avoidIds: string[] = []) {
  const safeLevel = clampLevel(level);
  if (testType in TIMED_LIMITS) {
    const limitMs = durationMs ?? TIMED_LIMITS[testType];
    const exam = composeExam(loadExamBank(), "speed", safeLevel, rand, avoidIds, limitMs);
    return { testType, textIds: exam.ids, text: exam.text, limitMs: TIMED_LIMITS[testType], level: safeLevel };
  }
  if (testType.startsWith("FIXED_")) {
    const pool = loadExamBank().kinds.text[String(safeLevel)] ?? [];
    if (!pool.length) throw new AppError(422, "BAD_TEXT", "Ngân hàng văn bản trống");
    const fresh = pool.filter((u) => !avoidIds.includes(u.id));
    const rest = pool.filter((u) => avoidIds.includes(u.id));
    const shuffle = <T,>(arr: T[]) => {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
    const ordered = [...shuffle(fresh), ...shuffle(rest)];
    const unitCount = testType === "FIXED_SHORT" ? 1 : testType === "FIXED_MEDIUM" ? 2 : 3;
    const units = ordered.slice(0, Math.min(unitCount, ordered.length));
    return { testType, textIds: units.map((u) => u.id), text: units.map((u) => u.text).join("\n\n"), limitMs: null, level: safeLevel };
  }
  throw new AppError(422, "BAD_TEST_TYPE", "Loại kiểm tra không hợp lệ");
}

                                                                                                            
/** Chuẩn bị đề đánh giá cùng ID để vé máy chủ có thể ràng buộc nội dung lượt thi. */
export function prepareAssessment(kind: ExamKind, level: number, rand: () => number = Math.random, avoidIds: string[] = [], durationMs: number = EXAM_CONFIG[kind].defaultDurationMs) {
  if (!isValidDuration(kind, durationMs)) throw new AppError(422, "BAD_DURATION", "Thời gian thi không hợp lệ");
  const safeLevel = clampLevel(level);
  const exam = composeExam(loadExamBank(), kind, safeLevel, rand, avoidIds, durationMs);
  return {
    testType: EXAM_TEST_TYPE[kind], kind, textIds: exam.ids, text: exam.text, chars: exam.chars,
    limitMs: durationMs, level: safeLevel, rules: examRules(kind, safeLevel, durationMs), rankEligible: isStandardDuration(kind, durationMs),
    ticket: issueTicket({ k: kind, l: safeLevel, ids: exam.ids, d: durationMs }),
  };
}

function targetFor(testType: string, ids: string[], level?: number): string {
  if (testType in TIMED_LIMITS) {
    const text = textFromIds(loadExamBank(), "speed", level ?? 1, ids);
    if (text === null) throw new AppError(422, "BAD_TEXT", "Đề không hợp lệ");
    return text;
  }
  if (testType.startsWith("FIXED_")) {
    const text = textFromIds(loadExamBank(), "text", level ?? 1, ids);
    if (text === null) throw new AppError(422, "BAD_TEXT", "Đề không hợp lệ");
    return text;
  }
  throw new AppError(422, "BAD_TEXT", "Đề không hợp lệ");
}

                                                                                                        
function scoreSpeedTestWithErrors(raw: unknown) {
  const b = speedSubmitSchema.parse(raw);
  if (b.level !== undefined && b.ticket) {
    const scored = scoreLeveledExam(b);
    return { score: scored.result, errors: scored.errors };
  }
  const target = targetFor(b.testType, b.textIds, b.level);
  let wpm: number, accuracy: number, errorCount: number, noInput = false;
  let errors: ReturnType<TypingSession["finalize"]>["errors"] = [];
  let durationMs: number;
  let totalWords = 0;
  let correctWords = 0;
  let wrongWords = 0;
  const wordsFor = (text: string) => text.trim().split(/\s+/u).filter(Boolean);
  const countCommittedWords = (targetText: string, commits: string[]) => {
    const targetWords = wordsFor(targetText);
    let correct = 0;
    for (let i = 0; i < commits.length; i++) {
      const actual = commits[i].trim();
      if (!actual) continue;
      if (targetWords[i] === actual) correct++;
    }
    const total = commits.filter((commit) => commit.trim()).length;
    return { total, correct, wrong: total - correct };
  };
  if (b.testType in TIMED_LIMITS) {
    const s = new TypingSession(target);
    for (const c of b.commitLog) s.commit(c);
    const m = s.finalizeTimed(SPEED_TEST_LIMITS[b.testType]);
    durationMs = SPEED_TEST_LIMITS[b.testType];
    if (m.wpm > MAX_WPM) throw new AppError(422, "IMPLAUSIBLE", "Tốc độ không hợp lý");
    ({ wpm, accuracy, errorCount, noInput } = m);
    errors = m.errors;
    ({ total: totalWords, correct: correctWords, wrong: wrongWords } = countCommittedWords(target, b.commitLog));
  } else if (b.timeUp) {
    const s = new TypingSession(target);
    for (const c of b.commitLog) s.commit(c);
    const m = s.finalizeTimed(SPEED_TEST_LIMITS[b.testType]);
    durationMs = SPEED_TEST_LIMITS[b.testType];
    if (m.wpm > MAX_WPM) throw new AppError(422, "IMPLAUSIBLE", "Tốc độ không hợp lý");
    ({ wpm, accuracy, errorCount, noInput } = m);
    errors = m.errors;
    ({ total: totalWords, correct: correctWords, wrong: wrongWords } = countCommittedWords(target, b.commitLog));
  } else {
    if (b.durationMs === undefined || b.finalText === undefined) throw new AppError(422, "BAD_LOG", "Thiếu dữ liệu");
    const m = replay(target, { durationMs: b.durationMs, commitLog: b.commitLog, commitTimes: b.commitTimes, finalText: b.finalText, confirmedMissing: b.confirmedMissing });
    durationMs = b.durationMs;
    ({ wpm, accuracy, errorCount } = m);
    errors = m.errors;
    ({ total: totalWords, correct: correctWords, wrong: wrongWords } = countCommittedWords(target, b.commitLog));
  }
  return {
    score: { testType: b.testType, level: undefined as number | undefined, wpm, accuracy, errorCount, noInput, durationMs, totalWords, correctWords, wrongWords, isPassed: undefined as boolean | undefined, minWpm: undefined as number | undefined, minAccuracy: undefined as number | undefined, exam: undefined as ReturnType<typeof scoreLeveledExam>["result"]["exam"] | undefined },
    errors,
  };
}

/** Kiểm tra dữ liệu client và tính lại điểm kiểm tra trước khi lưu. */
export function scoreSpeedTest(raw: unknown) {
  return scoreSpeedTestWithErrors(raw).score;
}

type SubmitBody = z.infer<typeof speedSubmitSchema>;

                                                                                                            
function scoreLeveledExam(b: SubmitBody) {
  const kind = kindFromTestType(b.testType);
  const level = b.level;
  if (!kind || level === undefined) throw new AppError(422, "BAD_TEXT", "Loại bài không hợp lệ");
  try {
    const requestedLimitMs = b.durationMs ?? EXAM_CONFIG[kind].defaultDurationMs;
    const ticket = b.ticket ? verifyTicket(b.ticket, { kind, level, ids: b.textIds }, { maxAgeMs: 30 * 60_000 }) : {
      t: Date.now() - requestedLimitMs,
      d: requestedLimitMs,
      kind,
      level,
      ids: b.textIds,
    };
    const target = textFromIds(loadExamBank(), kind, level, b.textIds);
    if (target === null) throw new AppError(422, "BAD_TEXT", "Đề không thuộc cấp độ đã chọn");
    const limitMs = ticket.d;
    if (b.ticket && !isValidDuration(kind, limitMs)) throw new AppError(422, "BAD_DURATION", "Thời gian thi không hợp lệ");
    const endReason: EndReason = b.timeUp ? "time" : "completed";
    if (b.ticket) {
      if (endReason === "time") checkMinElapsed(ticket.t, limitMs);
      else checkElapsed(ticket.t, b.durationMs ?? 0);
    }
    const { metrics: m, errors } = scoreExamWithErrors({ kind, level, target, commitLog: b.commitLog, commitTimes: b.commitTimes, endReason, durationMs: b.durationMs, finalText: b.finalText, confirmedMissing: b.confirmedMissing, corrections: b.corrections, limitMs });
    const attempt = { wpm: m.netWpm, accuracy: m.accuracy, errorCount: m.errorCount, noInput: m.noInput };
    const verdict = judgeExam(kind, level, attempt, limitMs);
    const rankEligible = isStandardDuration(kind, limitMs);
    return {
      result: {
        testType: b.testType, level, wpm: m.netWpm, accuracy: m.accuracy, errorCount: m.errorCount, noInput: m.noInput, durationMs: m.durationMs,
        totalWords: 0, correctWords: 0, wrongWords: 0,
        isPassed: verdict.passed, minWpm: verdict.rules.minWpm, minAccuracy: verdict.rules.minAccuracy,
        exam: { kind, limitMs, rankEligible, metrics: m, criteria: verdict.criteria, achievedLevel: verdict.achievedLevel, next: suggestNext(level, verdict, attempt) },
      },
      errors,
    };
  } catch (e) {
    if (e instanceof ExamRejected) throw new AppError(422, e.code, e.message);
    throw e;
  }
}

                                                                 
/** Xác minh vé và thời lượng rồi lưu kết quả kiểm tra của tài khoản. */
export async function submitSpeedTest(userId: string, raw: unknown) {
  const { score, errors } = scoreSpeedTestWithErrors(raw);
  const { testType, level, wpm, accuracy, errorCount, noInput, isPassed, minWpm, minAccuracy, exam, durationMs, totalWords, correctWords, wrongWords } = score;
  const r = await prisma.speedTestResult.create({
    data: {
      userId, testType, level: level ?? null, passed: exam && !exam.rankEligible ? null : (isPassed ?? null), wpm, accuracy, errorCount,
      ...(errors.length ? {
        errors: {
          createMany: {
            data: errors.map((e) => ({ errorCode: e.code, expectedWord: e.expectedWord, actualWord: e.actualWord })),
          },
        },
      } : {}),
    },
  });
  await restoreWeaknessWords(userId, errors.flatMap((error) => [...weaknessWordsFromText(error.expectedWord)]));
  const progress = exam ? await getExamProgress(userId) : undefined;
  return { id: r.id, saved: true, level, wpm, accuracy, errorCount, noInput, isPassed, minWpm, minAccuracy, exam, progress, durationMs, totalWords, correctWords, wrongWords };
}

                                                                                
/** Chấm lượt khách không lưu tài khoản; chỉ trả các chỉ số đã xác thực. */
export function submitGuestSpeedTest(raw: unknown) {
  const { level, wpm, accuracy, errorCount, noInput, isPassed, minWpm, minAccuracy, exam, durationMs, totalWords, correctWords, wrongWords } = scoreSpeedTest(raw);
  return { id: null, saved: false, level, wpm, accuracy, errorCount, noInput, isPassed, minWpm, minAccuracy, exam, progress: undefined, durationMs, totalWords, correctWords, wrongWords };
}

export type { ExamProgress } from "@/features/speed-test/domain/progress";

                                                                                                        
/** Tổng hợp tiến độ hai loại đánh giá từ lịch sử kiểm tra đã lưu. */
export async function getExamProgress(userId: string) {
  const rows = await prisma.speedTestResult.findMany({
    where: { userId, level: { not: null }, testType: { in: Object.values(EXAM_TEST_TYPE) } },
    select: { testType: true, level: true, passed: true, wpm: true, createdAt: true },
  });
  return summarizeExamProgress(rows);
}
