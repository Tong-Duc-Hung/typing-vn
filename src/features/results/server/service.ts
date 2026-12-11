import { z } from "zod";
import { TypingSession, computeStars, computeT, isPassed, round2, type Metrics } from "@/core/typing";
import { getAssessment, getAssessmentVariants, getExercise, loadAssessmentConfig } from "@/curriculum/loader";
import { buildAssessmentAttempt } from "@/curriculum/assessment-attempt";
import { prisma } from "@/server/db";
import { AppError } from "@/server/errors";
import { levelUnlocked } from "@/features/curriculum/server/progress";
import { verifyAssessmentTicket } from "./assessment-ticket";
import { hideWeaknessWords, restoreWeaknessWords, weaknessWordsFromText } from "@/features/curriculum/server/weakness-state";

                                                                                                                                   
                                                                                                       

// Chặn kết quả vượt giới hạn sinh lý hoặc thời lượng ngoài phạm vi phiên hợp lệ.
export const MAX_WPM = 300;
export const MAX_DURATION_MS = 4 * 3600 * 1000;
export const MIN_DURATION_MS = 300;

const logSchema = z.object({
  contentVersion: z.string().max(20).optional(),
  durationMs: z.number().int(),
  commitLog: z.array(z.string().max(60000)).max(5000),
  commitTimes: z.array(z.number()).max(5000).optional(),
  finalText: z.string().max(60000),
  confirmedMissing: z.boolean().optional(),
});
export const exerciseSubmitSchema = logSchema.extend({ exerciseId: z.string().regex(/^C[1-6]-B\d+-\d{2}$/) });
export const assessmentSubmitSchema = logSchema.extend({ level: z.number().int().min(1).max(6), timeUp: z.boolean().optional(), earlyFailure: z.boolean().optional(), assessmentTicket: z.string().max(1000).optional() });
export const practiceSubmitSchema = logSchema.extend({ mode: z.enum(["CUSTOM_TEXT", "WEAKNESS"]), content: z.string().min(1).max(20000) });
function plausible(body: { durationMs: number; commitTimes?: number[] }) {
  if (body.durationMs < MIN_DURATION_MS || body.durationMs > MAX_DURATION_MS) throw new AppError(422, "BAD_DURATION", "Thời gian không hợp lệ");
  const t = body.commitTimes;
  if (t) {
    for (let i = 1; i < t.length; i++) if (t[i] < t[i - 1]) throw new AppError(422, "BAD_LOG", "Nhật ký thời gian không hợp lệ");
    if (t.length && t[t.length - 1] > body.durationMs + 2000) throw new AppError(422, "BAD_LOG", "Nhật ký thời gian vượt quá thời lượng");
  }
}

                                                                                                     
/** Phát lại log commit trên máy chủ để không tin các chỉ số do client gửi lên. */
export function replay(target: string, body: z.infer<typeof logSchema>): Metrics {
  plausible(body);
  const s = new TypingSession(target);
  for (const c of body.commitLog) s.commit(c);
  const fin = s.tryFinish(body.finalText, { confirmMissing: body.confirmedMissing });
  if (!fin.ok) {
    const message = fin.reason === "NOT_REACHED_END"
      ? "Chưa gõ tới cuối bài"
      : fin.reason === "TOO_MANY_WORDS"
        ? "Số từ đã gõ vượt quá số từ của đề"
        : "Cần xác nhận các từ còn thiếu";
    throw new AppError(422, fin.reason, message);
  }
  const m = s.finalize(body.finalText, body.durationMs);
  if (m.wpm > MAX_WPM) throw new AppError(422, "IMPLAUSIBLE", "Tốc độ không hợp lý");
  return m;
}

const checkVersion = (v: string | undefined, current: string) => {
  if (v && v !== current) throw new AppError(409, "STALE_CONTENT", "Bài đã được cập nhật, vui lòng tải lại");
};

/** Kiểm tra bài, chấm lại log và lưu kết quả cùng các lỗi phát sinh. */
export async function submitExercise(userId: string, raw: unknown) {
  const body = exerciseSubmitSchema.parse(raw);
  const ex = getExercise(body.exerciseId);
  if (!ex || ex.kind !== "TEXT") throw new AppError(404, "NOT_FOUND", "Không tìm thấy bài luyện");
  checkVersion(body.contentVersion, ex.contentVersion);
  const level = Number(body.exerciseId[1]);
  if (!(await levelUnlocked(userId, level))) throw new AppError(403, "LEVEL_LOCKED", "Cấp độ này chưa được mở");
  const m = replay(ex.promptText, body);
  const passed = isPassed(m.accuracy, true, loadAssessmentConfig().passAccuracy);
                                                
  const saved = await prisma.$transaction(async (tx) => {
    const r = await tx.exerciseResult.create({
      data: { userId, exerciseId: ex.id, durationMs: body.durationMs, wpm: m.wpm, accuracy: m.accuracy, errorCount: m.errorCount, isPassed: passed },
    });
    if (m.errors.length) {
      await tx.typingError.createMany({
        data: m.errors.map((e, position) => ({ exerciseResultId: r.id, errorCode: e.code, expectedWord: e.expectedWord, actualWord: e.actualWord, position })),
      });
    }
    return r;
  });
  await restoreWeaknessWords(userId, m.errors.flatMap((error) => [...weaknessWordsFromText(error.expectedWord)]));
  return { id: saved.id, wpm: m.wpm, accuracy: m.accuracy, errorCount: m.errorCount, mistakeUnits: m.mistakeUnits, isPassed: passed, errors: m.errors.map(({ code, expectedWord, actualWord }) => ({ code, expectedWord, actualWord })) };
}

/** Tính thời lượng bài đánh giá theo độ dài và tốc độ mục tiêu của cấp độ. */
export function assessmentTMs(level: number, length: number): number {
  const cfg = loadAssessmentConfig();
  return computeT(length, cfg.levels[String(level)].targetWpm, cfg.tMinSec);
}

/** Xác thực vé đánh giá, chấm kết quả và cập nhật trạng thái cấp độ trong giao dịch. */
export async function submitAssessment(userId: string, raw: unknown) {
  const body = assessmentSubmitSchema.parse(raw);
  let ex = getAssessment(body.level);
  let assessmentId: string | null = null;
  let hasVariantAttempt = false;
  if (body.assessmentTicket) {
    try {
      const ticket = verifyAssessmentTicket(body.assessmentTicket, body.level);
      if (ticket.seed) {
        if (body.level > 3) throw new Error("Vé bài tổng kết không khớp cấp độ");
        ex = buildAssessmentAttempt(body.level, ticket.seed).exercise;
      } else if (ticket.assessmentId) {
        if (body.level < 4) throw new Error("Vé bài tổng kết không khớp cấp độ");
        ex = getAssessmentVariants(body.level).find((variant) => variant.id === ticket.assessmentId) ?? null;
        assessmentId = ticket.assessmentId;
        hasVariantAttempt = true;
      }
    } catch (error) {
      throw new AppError(422, "BAD_ASSESSMENT_TICKET", error instanceof Error ? error.message : "Vé bài tổng kết không hợp lệ");
    }
  }
  if (body.level >= 4 && !hasVariantAttempt) throw new AppError(422, "BAD_ASSESSMENT_TICKET", "Vé bài tổng kết không hợp lệ");
  if (!ex) throw new AppError(404, "NOT_FOUND", "Chưa có bài tổng kết cho cấp này");
  checkVersion(body.contentVersion, ex.contentVersion);
  if (!(await levelUnlocked(userId, body.level))) throw new AppError(403, "LEVEL_LOCKED", "Cấp độ này chưa được mở");
  const tMs = assessmentTMs(body.level, ex.estimatedCharacters);
  if (body.timeUp && body.earlyFailure) throw new AppError(422, "BAD_LOG", "Trạng thái kết thúc bài không hợp lệ");
  const session = new TypingSession(ex.promptText);
  let m: Metrics;
  if (body.earlyFailure) {
    plausible(body);
    for (const commit of body.commitLog) session.commit(commit);
    if (!session.hasExceededErrorRate(0.3)) throw new AppError(422, "BAD_LOG", "Chưa vượt ngưỡng lỗi để kết thúc bài");
    m = session.finalizeCommitted(body.durationMs);
  } else if (body.timeUp) {
    if (body.durationMs !== tMs) throw new AppError(422, "BAD_DURATION", "Thời gian không hợp lệ");
    plausible(body);
    for (const commit of body.commitLog) session.commit(commit);
    m = session.finalizeTimed(tMs);
  } else {
    m = replay(ex.promptText, body);
  }
  const errorThresholdExceeded = session.targetLength > 0 && m.mistakeUnits > session.targetLength * 0.3;
  const config = loadAssessmentConfig();
  const finished = !body.timeUp && !body.earlyFailure && !errorThresholdExceeded;
  const targetWpm = config.levels[String(body.level)].targetWpm;
  const st = computeStars({
    level: body.level,
    accuracy: m.accuracy,
    errorCount: m.errorCount,
    durationMs: body.durationMs,
    tMs,
    finished,
    wpm: m.wpm,
    targetWpm,
  });
  const r = await prisma.$transaction(async (tx) => {
    if (assessmentId) {
      const completed = await tx.assessmentProgress.updateMany({
        where: { userId, levelId: body.level, assessmentId, status: "IN_PROGRESS" },
        data: { status: "COMPLETED" },
      });
      if (completed.count !== 1) throw new AppError(409, "ASSESSMENT_NOT_ACTIVE", "Bài tổng kết này không còn là lượt đang làm");
    }
    return tx.assessmentResult.create({
      data: {
        userId, levelId: body.level, assessmentId, durationMs: body.durationMs,
        wpm: m.wpm, accuracy: m.accuracy, errorCount: m.errorCount, stars: st.stars,
        ...(m.errors.length ? {
          errors: {
            createMany: {
              data: m.errors.map((e, position) => ({ errorCode: e.code, expectedWord: e.expectedWord, actualWord: e.actualWord, position })),
            },
          },
        } : {}),
      },
    });
  });
  await restoreWeaknessWords(userId, m.errors.flatMap((error) => [...weaknessWordsFromText(error.expectedWord)]));
  const conditions = {
    kind: "assessment" as const,
    completed: finished,
    accuracyGate: st.accuracyGate,
    precision: st.s1,
    precisionRequirement: body.level >= 5
      ? "Độ chính xác từ 99,5% hoặc tối đa 2 lỗi"
      : "Không lỗi hoặc độ chính xác từ 99,5%",
    targetSpeed: st.s2,
    advancedSpeed: st.s3,
  };
  return { id: r.id, stars: st.stars, conditions, tMs, wpm: m.wpm, accuracy: m.accuracy, errorCount: m.errorCount, errors: m.errors, ...(errorThresholdExceeded ? { isPassed: false, failureReason: "ERROR_THRESHOLD" as const } : {}) };
}

/** Chấm và lưu lượt luyện tập tự do hoặc ôn từ yếu theo nội dung đã gửi. */
export async function submitPractice(userId: string, raw: unknown) {
  const body = practiceSubmitSchema.parse(raw);
  const content = body.content.normalize("NFC").replace(/\r\n?/g, "\n");
  const m = replay(content, body);
  const r = await prisma.practiceResult.create({
    data: {
      userId, mode: body.mode, content, wpm: m.wpm, accuracy: m.accuracy, errorCount: m.errorCount,
      ...(m.errors.length ? {
        errors: {
          createMany: {
            data: m.errors.map((e, position) => ({ errorCode: e.code, expectedWord: e.expectedWord, actualWord: e.actualWord, position })),
          },
        },
      } : {}),
    },
  });
  if (body.mode === "WEAKNESS") {
    const mistaken = new Set(m.errors.flatMap((error) => [...weaknessWordsFromText(error.expectedWord)]));
    const correct = [...weaknessWordsFromText(content)].filter((word) => !mistaken.has(word));
    await hideWeaknessWords(userId, correct);
  } else {
    await restoreWeaknessWords(userId, m.errors.flatMap((error) => [...weaknessWordsFromText(error.expectedWord)]));
  }
  return { id: r.id, wpm: m.wpm, accuracy: m.accuracy, errorCount: m.errorCount };
}

export const gameSubmitSchema = z.object({
  game: z.enum(["TYPING_DEFENSE", "TYPING_SURVIVAL"]),
  difficulty: z.enum(["EASY", "NORMAL", "HARD"]),
  stage: z.number().int().min(1).max(5),
  accuracy: z.number().min(0).max(100),
  score: z.number().int().min(0),
  won: z.boolean(),
}).superRefine((body, ctx) => {
  const difficultyMultiplier = { EASY: 1, NORMAL: 1.5, HARD: 2 }[body.difficulty];
  const gameBase = body.game === "TYPING_DEFENSE" ? 30_000 : 25_000;
  const maxScore = Math.floor((gameBase + body.stage * 10_000) * difficultyMultiplier);
  if (body.score > maxScore) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["score"], message: "Điểm số vượt giới hạn hợp lệ của màn chơi" });
  }
});
/** Kiểm tra giới hạn kết quả trò chơi trước khi lưu vào lịch sử người dùng. */
export async function submitGame(userId: string, raw: unknown) {
  const b = gameSubmitSchema.parse(raw);
  const r = await prisma.gameResult.create({
    data: {
      userId,
      gameType: b.game,
      difficulty: b.difficulty,
      level: b.stage,
      accuracy: round2(b.accuracy),
      score: b.score,
      won: b.won,
    },
  });
  return { id: r.id };
}
