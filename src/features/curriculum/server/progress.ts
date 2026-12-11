import { hasAssessmentStarAccuracy, isLevelUnlocked } from "@/core/typing/stars";
import { allSlots, LEVELS } from "@/curriculum/spec";
import { progressSince } from "@/curriculum/loader";
import { prisma } from "@/server/db";

export type MiniStatus = "NEW" | "TRIED" | "PASSED";

export interface Progress {
  statusById: Record<string, MiniStatus>;
  attemptsById: Record<string, number>;
  passedByLevel: Record<number, number>;
  mainDone: Record<string, boolean>;
  maxStars: Record<number, number>;
  unlocked: Record<number, boolean>;
}

/** Lấy số sao cao nhất đã đạt ở mỗi cấp để tính điều kiện mở khóa. */
export async function maxStarsByLevel(userId: string): Promise<Record<number, number>> {
  const rows = await prisma.assessmentResult.findMany({
    where: { userId },
    select: { levelId: true, stars: true, accuracy: true, errorCount: true },
  });
  const maxStars: Record<number, number> = {};
  for (const row of rows) {
    const effectiveStars = row.stars >= 2 && !hasAssessmentStarAccuracy(row.levelId, row.accuracy, row.errorCount)
      ? 1
      : row.stars;
    if (effectiveStars <= 0) continue;
    maxStars[row.levelId] = Math.max(maxStars[row.levelId] ?? 0, effectiveStars);
  }
  return maxStars;
}

/** Kiểm tra người dùng đã đủ tiến độ để truy cập cấp độ yêu cầu hay chưa. */
export async function levelUnlocked(userId: string, level: number): Promise<boolean> {
  return isLevelUnlocked(level, await maxStarsByLevel(userId));
}

                                                                                                 
/** Tổng hợp sao, bài đã đạt và cấp độ mở khóa từ kết quả đã lưu. */
export async function getProgress(userId: string): Promise<Progress> {
  const slots = allSlots();
  const slotIds = new Set(slots.map((s) => s.id));
  const rows = await prisma.exerciseResult.findMany({ where: { userId }, select: { exerciseId: true, isPassed: true, createdAt: true } });
  const statusById: Record<string, MiniStatus> = {};
  const attemptsById: Record<string, number> = {};
  for (const r of rows) {
    if (!slotIds.has(r.exerciseId)) continue;
    const since = progressSince(r.exerciseId);
    if (since && r.createdAt < since) continue;
    attemptsById[r.exerciseId] = (attemptsById[r.exerciseId] ?? 0) + 1;
    if (r.isPassed) statusById[r.exerciseId] = "PASSED";
    else if (statusById[r.exerciseId] !== "PASSED") statusById[r.exerciseId] = "TRIED";
  }
  const passedByLevel: Record<number, number> = {};
  const mainCount: Record<string, number> = {};
  const mainTotal: Record<string, number> = {};
  for (const s of slots) {
    const k = `${s.level}-${s.main}`;
    mainTotal[k] = (mainTotal[k] ?? 0) + 1;
    if (statusById[s.id] === "PASSED") {
      passedByLevel[s.level] = (passedByLevel[s.level] ?? 0) + 1;
      mainCount[k] = (mainCount[k] ?? 0) + 1;
    } else if (!statusById[s.id]) statusById[s.id] = "NEW";
  }
  const maxStars = await maxStarsByLevel(userId);
  const unlocked: Record<number, boolean> = {};
  for (let l = 1; l <= LEVELS.length; l++) unlocked[l] = isLevelUnlocked(l, maxStars);
  return {
    statusById,
    attemptsById,
    passedByLevel,
    mainDone: Object.fromEntries(Object.entries(mainTotal).map(([k, total]) => [k, (mainCount[k] ?? 0) === total])),
    maxStars,
    unlocked,
  };
}
