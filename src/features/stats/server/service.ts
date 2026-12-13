import { allSlots, LEVELS } from "@/curriculum/spec";
import { prisma } from "@/server/db";
import { AppError } from "@/server/errors";
import { getProgress } from "@/features/curriculum/server/progress";
import {
  customDateBounds,
  isRange,
  isValidCustomDateRange,
  rangeDateValues,
  rangeSince,
  VN_OFFSET_MS,
  vnDay,
  vnDayStart,
} from "@/features/stats/domain/date-range";
import type { CustomDateRange, Range } from "@/features/stats/domain/date-range";

export { isRange, isValidCustomDateRange, rangeDateValues, rangeSince, vnDay, vnDayStart };
export type { CustomDateRange, Range };

export const SPEED_TEST_TYPES = ["TIMED_30", "TIMED_60", "TIMED_120", "FIXED_SHORT", "FIXED_MEDIUM", "FIXED_LONG"] as const;
export type SpeedTestTypeKey = (typeof SPEED_TEST_TYPES)[number];

export function isSpeedTestType(value: string | null | undefined): value is SpeedTestTypeKey {
  return SPEED_TEST_TYPES.includes(value as SpeedTestTypeKey);
}

/** Tổng hợp tốc độ tốt nhất, độ chính xác trung bình và thời lượng tích lũy. */
export async function getDashboardLifetimeMetrics(userId: string) {
  const [allExercises, typingExercises, assessments, practices, speedTests, games] = await Promise.all([
    prisma.exerciseResult.aggregate({
      where: { userId },
      _avg: { accuracy: true },
      _count: { _all: true },
      _sum: { durationMs: true },
    }),
    prisma.exerciseResult.aggregate({
      where: { userId, wpm: { gt: 0 } },
      _max: { wpm: true },
    }),
    prisma.assessmentResult.aggregate({
      where: { userId },
      _avg: { accuracy: true },
      _count: { _all: true },
      _max: { wpm: true },
      _sum: { durationMs: true },
    }),
    prisma.practiceResult.aggregate({
      where: { userId },
      _avg: { accuracy: true },
      _count: { _all: true },
      _max: { wpm: true },
    }),
    prisma.speedTestResult.aggregate({
      where: { userId },
      _avg: { accuracy: true },
      _count: { _all: true },
      _max: { wpm: true },
    }),
    prisma.gameResult.aggregate({
      where: { userId },
      _avg: { accuracy: true },
      _count: { _all: true },
    }),
  ]);
  const accuracyCount =
    allExercises._count._all +
    assessments._count._all +
    practices._count._all +
    speedTests._count._all +
    games._count._all;
  const accuracyTotal =
    (allExercises._avg.accuracy ?? 0) * allExercises._count._all +
    (assessments._avg.accuracy ?? 0) * assessments._count._all +
    (practices._avg.accuracy ?? 0) * practices._count._all +
    (speedTests._avg.accuracy ?? 0) * speedTests._count._all +
    (games._avg.accuracy ?? 0) * games._count._all;
  const bestWpmValues = [typingExercises._max.wpm, assessments._max.wpm, practices._max.wpm, speedTests._max.wpm]
    .filter((value): value is number => value !== null);
  return {
    bestWpm: max(bestWpmValues),
    avgAccuracy: accuracyCount ? Math.round((accuracyTotal / accuracyCount) * 100) / 100 : null,
    totalDurationMs: (allExercises._sum.durationMs ?? 0) + (assessments._sum.durationMs ?? 0),
  };
}

/** Tóm tắt hoạt động từ đầu tuần theo lịch Việt Nam đến thời điểm hiện tại. */
export async function getDashboardWeekSummary(userId: string, now = new Date()) {
  const todayStart = vnDayStart(now);
  const weekday = new Date(todayStart.getTime() + VN_OFFSET_MS).getUTCDay();
  const weekStart = new Date(todayStart.getTime() - ((weekday + 6) % 7) * 86400000);
  const [exercises, assessments, practices, speedTests] = await Promise.all([
    prisma.exerciseResult.findMany({ where: { userId, createdAt: { gte: weekStart } }, select: { exerciseId: true, durationMs: true, wpm: true, accuracy: true } }),
    prisma.assessmentResult.findMany({ where: { userId, createdAt: { gte: weekStart } }, select: { durationMs: true, wpm: true, accuracy: true } }),
    prisma.practiceResult.findMany({ where: { userId, createdAt: { gte: weekStart } }, select: { wpm: true, accuracy: true } }),
    prisma.speedTestResult.findMany({ where: { userId, createdAt: { gte: weekStart } }, select: { wpm: true, accuracy: true } }),
  ]);
  const typingExercises = exercises.filter((row) => row.wpm > 0);
  const wpmValues = [...typingExercises, ...assessments, ...practices, ...speedTests].map((row) => row.wpm);
  const accuracyValues = [...exercises, ...assessments, ...practices, ...speedTests].map((row) => row.accuracy);
  return {
    sessions: exercises.length + assessments.length + practices.length + speedTests.length,
    durationMs: exercises.reduce((total, row) => total + row.durationMs, 0) + assessments.reduce((total, row) => total + row.durationMs, 0),
    avgWpm: avg(wpmValues) ?? 0,
    avgAccuracy: avg(accuracyValues) ?? 0,
  };
}

/** Kiểm tra khoảng ngày tùy chọn rồi trả biên thời gian nửa mở để truy vấn. */
export function customRangeBounds(dates: CustomDateRange): { since: Date; until: Date } {
  if (!isValidCustomDateRange(dates)) {
    throw new AppError(400, "BAD_DATE_RANGE", "Vui lòng chọn khoảng ngày hợp lệ.");
  }
  return customDateBounds(dates);
}

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null);
const max = (xs: number[]) => (xs.length ? Math.max(...xs) : null);

function series(rows: { createdAt: Date; wpm?: number; accuracy: number }[]) {
  const by = new Map<string, { wpm: number[]; acc: number[]; attempts: number }>();
  for (const r of rows) {
    const k = vnDay(r.createdAt);
    const e = by.get(k) ?? { wpm: [], acc: [], attempts: 0 };
    e.attempts += 1;
    if (r.wpm !== undefined) e.wpm.push(r.wpm);
    e.acc.push(r.accuracy);
    by.set(k, e);
  }
  const days = [...by.keys()].sort();
                                                                
  return { enough: days.length >= 2, points: days.map((d) => ({ day: d, attempts: by.get(d)!.attempts, avgWpm: avg(by.get(d)!.wpm), avgAccuracy: avg(by.get(d)!.acc) })) };
}

/** Nhóm điểm tốc độ theo loại bài và sắp xếp thành chuỗi ngày để vẽ biểu đồ. */
export function seriesBySpeedType(rows: { testType: string; createdAt: Date; wpm: number; accuracy: number }[]) {
  return SPEED_TEST_TYPES.flatMap((testType) => {
    const matches = rows.filter((row) => row.testType === testType);
    return matches.length ? [{ testType, ...series(matches) }] : [];
  });
}

/** Tính tổng lượt, tốc độ, độ chính xác và lỗi riêng cho từng loại kiểm tra. */
export function speedTestSummaries(rows: { testType: string; createdAt: Date; wpm: number; accuracy: number; errorCount: number }[]) {
  return SPEED_TEST_TYPES.map((testType) => {
    const matches = rows.filter((row) => row.testType === testType);
    return {
      key: testType,
      attempts: matches.length,
      maxWpm: max(matches.map((row) => row.wpm)),
      avgWpm: avg(matches.map((row) => row.wpm)),
      avgAccuracy: avg(matches.map((row) => row.accuracy)),
      totalErrors: matches.reduce((total, row) => total + row.errorCount, 0),
      series: series(matches),
    };
  });
}

/** Tổng hợp kết quả game theo loại, độ khó và màn để hiển thị bảng thống kê. */
export function gameBreakdown(rows: { gameType: string; difficulty: string; level: number; score: number; accuracy: number; won: boolean; createdAt: Date }[]) {
  const gameTypes = ["TYPING_DEFENSE", "TYPING_SURVIVAL"] as const;
  const difficulties = ["EASY", "NORMAL", "HARD"] as const;
  return gameTypes.map((gameType) => {
    const matches = rows.filter((row) => row.gameType === gameType);
    const lastPlayedAt = matches.reduce<Date | null>((latest, row) => !latest || row.createdAt > latest ? row.createdAt : latest, null);
    return {
      gameType,
      attempts: matches.length,
      bestScore: max(matches.map((row) => row.score)),
      lastPlayedAt: lastPlayedAt?.toISOString() ?? null,
      levels: difficulties.flatMap((difficulty) => Array.from({ length: 5 }, (_, index) => {
        const level = index + 1;
        const levelMatches = matches.filter((row) => row.difficulty === difficulty && row.level === level);
        return {
          difficulty,
          level,
          attempts: levelMatches.length,
          won: levelMatches.some((row) => row.won),
          avgAccuracy: avg(levelMatches.map((row) => row.accuracy)),
          bestScore: max(levelMatches.map((row) => row.score)),
        };
      })),
    };
  });
}

/** Đếm số ván mỗi ngày theo loại game, kể cả ngày chỉ có một loại hoạt động. */
export function gameDailySeries(rows: { gameType: string; createdAt: Date }[]) {
  const days = new Map<string, { day: string; defense: number; survival: number }>();
  for (const row of rows) {
    const day = vnDay(row.createdAt);
    const value = days.get(day) ?? { day, defense: 0, survival: 0 };
    if (row.gameType === "TYPING_DEFENSE") value.defense += 1;
    if (row.gameType === "TYPING_SURVIVAL") value.survival += 1;
    days.set(day, value);
  }
  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
}

                                                                             
/** Chuẩn hóa từ lỗi bỏ dấu câu hai đầu để gộp các biến thể cùng một từ. */
export function wordKey(w: string): string | null {
  const t = w.normalize("NFC").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  return /[\p{L}\p{N}]/u.test(t) ? t : null;
}

/** Tổng hợp tiến độ, lỗi và hiệu suất theo khoảng thời gian đã chọn. */
export async function getStats(userId: string, range: Range, now = new Date(), custom?: CustomDateRange) {
  const customBounds = range === "custom" ? customRangeBounds(custom ?? { from: "", to: "" }) : undefined;
  const since = customBounds?.since ?? rangeSince(range, now);
  const until = customBounds?.until;
  const dateFilter = since || until ? { ...(since ? { gte: since } : {}), ...(until ? { lt: until } : {}) } : undefined;
  const levelByExerciseId = new Map(allSlots().map((slot) => [slot.id, slot.level] as const));

  const [ex, asmt, errs, pr, sp, gm, progress] = await Promise.all([
    prisma.exerciseResult.findMany({ where: { userId, createdAt: dateFilter }, select: { exerciseId: true, durationMs: true, wpm: true, accuracy: true, createdAt: true } }),
    prisma.assessmentResult.findMany({ where: { userId, createdAt: dateFilter }, select: { levelId: true, durationMs: true, wpm: true, accuracy: true, createdAt: true } }),
    prisma.typingError.findMany({
      where: {
        createdAt: dateFilter,
        OR: [
          { exerciseResult: { userId } },
          { assessmentResult: { userId } },
          { practiceResult: { userId } },
          { speedTestResult: { userId } },
        ],
      },
      select: {
        errorCode: true,
        expectedWord: true,
        exerciseResult: { select: { exerciseId: true } },
        assessmentResult: { select: { levelId: true } },
      },
    }),
    prisma.practiceResult.findMany({ where: { userId, createdAt: dateFilter }, select: { mode: true, wpm: true, accuracy: true, createdAt: true } }),
    prisma.speedTestResult.findMany({ where: { userId, createdAt: dateFilter }, select: { testType: true, wpm: true, accuracy: true, errorCount: true, createdAt: true } }),
    prisma.gameResult.findMany({ where: { userId, createdAt: dateFilter }, select: { gameType: true, difficulty: true, level: true, score: true, accuracy: true, won: true, createdAt: true } }),
    getProgress(userId),
  ]);

  const roadmapRuns = [
    ...ex.map((r) => ({ level: levelByExerciseId.get(r.exerciseId), durationMs: r.durationMs, wpm: r.wpm, accuracy: r.accuracy, createdAt: r.createdAt })),
    ...asmt.map((r) => ({ level: r.levelId, durationMs: r.durationMs, wpm: r.wpm, accuracy: r.accuracy, createdAt: r.createdAt })),
  ];
  const exWpm = roadmapRuns.filter((r) => r.wpm > 0);
  const byCode: Record<string, number> = {};
  const byWord = new Map<string, number>();
  const errorsByLevel = new Map<number, number>();
  for (const e of errs) {
    byCode[e.errorCode] = (byCode[e.errorCode] ?? 0) + 1;
    const level = e.exerciseResult ? levelByExerciseId.get(e.exerciseResult.exerciseId) : e.assessmentResult?.levelId;
    if (level !== undefined) errorsByLevel.set(level, (errorsByLevel.get(level) ?? 0) + 1);
    for (const part of e.expectedWord.split(/\s+/)) {
      const k = wordKey(part);
      if (k) byWord.set(k, (byWord.get(k) ?? 0) + 1);
    }

  }
  const group = <T extends { createdAt: Date; wpm: number; accuracy: number }>(rows: T[], key: (r: T) => string) => {
    const m = new Map<string, T[]>();
    for (const r of rows) m.set(key(r), [...(m.get(key(r)) ?? []), r]);
    return [...m.entries()].map(([k, v]) => ({ key: k, attempts: v.length, maxWpm: max(v.map((x) => x.wpm)), avgWpm: avg(v.map((x) => x.wpm)), avgAccuracy: avg(v.map((x) => x.accuracy)) }));
  };
  const best = new Map<string, number>();
  for (const g of gm) {
    const k = `${g.gameType}|${g.difficulty}|${g.level}`;
    best.set(k, Math.max(best.get(k) ?? 0, g.score));
  }
  const practiceByMode = (["CUSTOM_TEXT", "WEAKNESS"] as const).map((key) => {
    const matches = pr.filter((row) => row.mode === key);
    const summary = group(matches, (row) => row.mode)[0];
    return {
      key,
      attempts: summary?.attempts ?? 0,
      maxWpm: summary?.maxWpm ?? null,
      avgWpm: summary?.avgWpm ?? null,
      avgAccuracy: summary?.avgAccuracy ?? null,
      series: series(matches),
    };
  });
  const exercisesByLevel = LEVELS.map((level, index) => {
    const levelNumber = index + 1;
    const matches = roadmapRuns.filter((row) => row.level === levelNumber);
    const typingMatches = matches.filter((row) => row.wpm > 0);
    return {
      key: `LEVEL_${levelNumber}`,
      label: level.name,
      attempts: matches.length,
      series: series(typingMatches),
    };
  });
  const speedByPurpose = [
    { key: "SPEED", label: "Kiểm tra gõ từ", types: ["TIMED_30", "TIMED_60", "TIMED_120"] },
    { key: "TEXT", label: "Kiểm tra Văn bản", types: ["FIXED_SHORT", "FIXED_MEDIUM", "FIXED_LONG"] },
  ].map(({ key, label, types }) => {
    const matches = sp.filter((row) => types.includes(row.testType));
    return {
      key,
      label,
      attempts: matches.length,
      series: series(matches),
    };
  });

  return {
    range,
    progress: { passedByLevel: progress.passedByLevel, mainDone: progress.mainDone, maxStars: progress.maxStars, unlocked: progress.unlocked, passedTotal: Object.values(progress.statusById).filter((s) => s === "PASSED").length },
    exercises: {
      attempts: roadmapRuns.length,
      byLevel: exercisesByLevel,
      distinctExercises: new Set(ex.map((r) => r.exerciseId)).size,
      bestWpm: max(exWpm.map((r) => r.wpm)),
      avgWpm: avg(exWpm.map((r) => r.wpm)),
      avgAccuracyPerAttempt: avg(roadmapRuns.map((r) => r.accuracy)), // Mỗi lượt có trọng số như nhau để bài dài không lấn át bài ngắn.
      totalDurationMsCompleted: roadmapRuns.reduce((a, r) => a + r.durationMs, 0), // Loại thời gian tạm dừng để phản ánh thời gian gõ thực tế.
      series: series(exWpm),
    },
    errors: {
      wrongWords: errs.length,
      byCode,
      byLevel: LEVELS.map((level, index) => ({
        level: index + 1,
        label: level.name,
        errors: errorsByLevel.get(index + 1) ?? 0,
      })),
      topWords: [...byWord.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50).map(([word, count]) => ({ word, count })),
    },
    practice: {
      attempts: pr.length,
      avgWpm: avg(pr.map((r) => r.wpm)),
      avgAccuracy: avg(pr.map((r) => r.accuracy)),
      byMode: practiceByMode,
      byModeBreakdown: practiceByMode.map((mode) => ({
        key: mode.key,
        label: mode.key === "CUSTOM_TEXT" ? "Văn bản tự chọn" : "Ôn từ hay sai",
        attempts: mode.attempts,
        series: mode.series,
      })),
      series: series(pr),
    },
    speed: {
      attempts: sp.length,
      avgWpm: avg(sp.map((r) => r.wpm)),
      avgAccuracy: avg(sp.map((r) => r.accuracy)),
      byPurpose: speedByPurpose,
      byType: speedTestSummaries(sp),
      series: series(sp),
      trendsByType: seriesBySpeedType(sp),
    },
    games: {
      attempts: gm.length,
      daily: gameDailySeries(gm),
      records: [...best.entries()].map(([k, score]) => { const [gameType, difficulty, level] = k.split("|"); return { gameType, difficulty, level: Number(level), score }; }),
      byGame: gameBreakdown(gm),
    },
  };
}

/** Trả các lượt kiểm tra tốc độ theo bộ lọc thời gian và loại bài. */
export async function getSpeedTestHistory(
  userId: string,
  options: { range: Range; page: number; testType?: SpeedTestTypeKey; testTypes?: readonly SpeedTestTypeKey[]; now?: Date; custom?: CustomDateRange },
) {
  const { range, page, testType, testTypes, now = new Date(), custom } = options;
  const customBounds = range === "custom" ? customRangeBounds(custom ?? { from: "", to: "" }) : undefined;
  const since = customBounds?.since ?? rangeSince(range, now);
  const until = customBounds?.until;
  const where = {
    userId,
    ...(testType ? { testType } : testTypes ? { testType: { in: [...testTypes] } } : {}),
    ...(since || until ? { createdAt: { ...(since ? { gte: since } : {}), ...(until ? { lt: until } : {}) } } : {}),
  };
  const pageSize = 10;
  const [total, rows] = await Promise.all([
    prisma.speedTestResult.count({ where }),
    prisma.speedTestResult.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: { id: true, testType: true, wpm: true, accuracy: true, errorCount: true, createdAt: true },
    }),
  ]);
  return {
    rows: rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "Dễ",
  NORMAL: "Thường",
  HARD: "Khó",
};

const SPEED_DETAIL_LABELS: Record<string, string> = {
  TIMED_30: "30 giây",
  TIMED_60: "Theo cấp bậc",
  TIMED_120: "120 giây",
  FIXED_SHORT: "Đoạn ngắn",
  FIXED_MEDIUM: "Đoạn vừa",
  FIXED_LONG: "Theo cấp bậc",
};

export type RecentActivity = {
  id: string;
  kind: "exercise" | "practice" | "speed" | "game";
  label: string;
  detail: string;
  wpm: number | null;
  accuracy: number;
  createdAt: string;
};

/** Gộp các hoạt động gần nhất từ bài học, luyện tập, kiểm tra và trò chơi. */
export async function getRecentActivity(userId: string, limit = 6): Promise<RecentActivity[]> {
  const [exercises, assessments, practices, speedTests, games] = await Promise.all([
    prisma.exerciseResult.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: limit, select: { id: true, exerciseId: true, wpm: true, accuracy: true, createdAt: true } }),
    prisma.assessmentResult.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: limit, select: { id: true, levelId: true, stars: true, wpm: true, accuracy: true, createdAt: true } }),
    prisma.practiceResult.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: limit, select: { id: true, mode: true, wpm: true, accuracy: true, createdAt: true } }),
    prisma.speedTestResult.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: limit, select: { id: true, testType: true, level: true, wpm: true, accuracy: true, createdAt: true } }),
    prisma.gameResult.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: limit, select: { id: true, gameType: true, difficulty: true, level: true, accuracy: true, won: true, createdAt: true } }),
  ]);
  return [
    ...exercises.map((r) => ({ id: r.id, kind: "exercise" as const, label: "Hoàn thành bài luyện", detail: r.exerciseId, wpm: r.wpm, accuracy: r.accuracy, createdAt: r.createdAt.toISOString() })),
    ...assessments.map((r) => ({ id: r.id, kind: "exercise" as const, label: "Bài tổng kết cấp", detail: `Cấp ${r.levelId} · ${r.stars}/3 sao`, wpm: r.wpm, accuracy: r.accuracy, createdAt: r.createdAt.toISOString() })),
    ...practices.map((r) => ({ id: r.id, kind: "practice" as const, label: "Luyện tập tự do", detail: r.mode === "CUSTOM_TEXT" ? "Văn bản tự chọn" : "Ôn lại từ hay sai", wpm: r.wpm, accuracy: r.accuracy, createdAt: r.createdAt.toISOString() })),
    ...speedTests.map((r) => ({
      id: r.id,
      kind: "speed" as const,
      label: r.testType.startsWith("FIXED_") ? "Kiểm tra văn bản" : "Kiểm tra gõ từ",
      detail: r.level ? `Cấp ${r.level}` : (SPEED_DETAIL_LABELS[r.testType] ?? r.testType),
      wpm: r.wpm,
      accuracy: r.accuracy,
      createdAt: r.createdAt.toISOString(),
    })),
    ...games.map((r) => ({
      id: r.id,
      kind: "game" as const,
      label: r.won ? "Thắng trò chơi" : "Chưa vượt qua màn chơi",
      detail: `${r.gameType === "TYPING_DEFENSE" ? "Phòng thủ thành" : "Lái xe vượt ải"} · Màn ${r.level} · ${DIFFICULTY_LABELS[r.difficulty] ?? r.difficulty}`,
      wpm: null,
      accuracy: r.accuracy,
      createdAt: r.createdAt.toISOString(),
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

                                                                      
/** Xếp hạng từ sai theo tần suất, có áp dụng trạng thái ẩn của người dùng. */
export async function getWeakWords(
  userId: string,
  page = 1,
  pageSize = 30,
  now = new Date(),
  filters: { group?: string; query?: string } = {},
) {
  const [rows, hiddenRows] = await Promise.all([
    prisma.typingError.findMany({
    where: {
      OR: [
        { exerciseResult: { userId } },
        { assessmentResult: { userId } },
        { practiceResult: { userId } },
        { speedTestResult: { userId } },
      ],
    },
    select: { expectedWord: true, errorCode: true, createdAt: true },
    }),
    prisma.weaknessWordState.findMany({
      where: { userId, hidden: true },
      select: { word: true },
    }),
  ]);
  const hidden = new Set(hiddenRows.map((row) => row.word));
  const agg = new Map<string, { count: number; last: number; codes: Map<string, number> }>();
  for (const r of rows) {
    for (const part of r.expectedWord.split(/\s+/)) {
      const k = wordKey(part);
      if (!k || hidden.has(k)) continue;
      const e = agg.get(k) ?? { count: 0, last: 0, codes: new Map<string, number>() };
      e.count++;
      e.last = Math.max(e.last, r.createdAt.getTime());
      e.codes.set(r.errorCode, (e.codes.get(r.errorCode) ?? 0) + 1);
      agg.set(k, e);
    }
  }
  const recentCut = now.getTime() - 7 * 86400000;
  const all = [...agg.entries()]
    .map(([word, v]) => ({ word, count: v.count, errorCode: [...v.codes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "E03", lastAt: new Date(v.last), score: v.count + (v.last >= recentCut ? 2 : 0) }))
    .sort((a, b) => b.score - a.score || b.lastAt.getTime() - a.lastAt.getTime() || a.word.localeCompare(b.word, "vi"));
  const groupCounts = all.reduce<Record<string, number>>((counts, word) => {
    counts[word.errorCode] = (counts[word.errorCode] ?? 0) + 1;
    return counts;
  }, {});
  const q = filters.query?.trim().toLocaleLowerCase() ?? "";
  const group = filters.group && filters.group !== "all" && filters.group !== "hidden" ? filters.group : null;
  const filtered = all.filter((item) => (!group || item.errorCode === group) && (!q || item.word.toLocaleLowerCase().includes(q)));
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  return {
    total: filtered.length,
    allTotal: all.length,
    page: safePage,
    pageSize,
    groupCounts,
    words: filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
  };
}

export type LeaderboardGameFilter = "TYPING_DEFENSE" | "TYPING_SURVIVAL" | "ALL";
export type LeaderboardDifficultyFilter = "EASY" | "NORMAL" | "HARD" | "ALL";

export interface LeaderboardRow {
  rank: number;
  displayName: string;
  score: number;
  accuracy: number;
  stagesCleared: number;
  isMe: boolean;
}

export interface LeaderboardResult {
  rows: LeaderboardRow[];
  totalPlayers: number;
  myRank: LeaderboardRow | null;
}

   
                                          
                                                                                                                     
                                                                                  
                                                                                                          
   
/** Lấy thứ hạng và điểm của một nhóm trò chơi, cấp độ và độ khó. */
export async function getLeaderboard(
  gameType: LeaderboardGameFilter,
  difficulty: LeaderboardDifficultyFilter,
  level: number,
  currentUserId?: string,
  limit = 20,
): Promise<LeaderboardResult> {
  const levelFilter = level >= 1 && level <= 5 ? level : 0;

  const aggregated = await prisma.$queryRaw<{
    userId: string;
    displayName: string;
    score: number;
    accuracy: number;
    stagesCleared: number;
  }[]>`
    WITH slot_best AS (
      SELECT
        "userId",
        "gameType",
        difficulty,
        level,
        MAX(score) AS best_score,
        BOOL_OR(won) AS slot_won
      FROM "GameResult"
      WHERE (${gameType} = 'ALL' OR "gameType"::text = ${gameType})
        AND (${difficulty} = 'ALL' OR difficulty::text = ${difficulty})
        AND (${levelFilter}::integer = 0 OR level = ${levelFilter})
      GROUP BY "userId", "gameType", difficulty, level
    ),
    slot_acc AS (
      SELECT
        sb."userId",
        sb.best_score,
        sb.slot_won,
        MAX(gr.accuracy) AS best_acc
      FROM slot_best sb
      JOIN "GameResult" gr
        ON gr."userId" = sb."userId"
       AND gr."gameType" = sb."gameType"
       AND gr.difficulty = sb.difficulty
       AND gr.level = sb.level
       AND gr.score = sb.best_score
      GROUP BY sb."userId", sb."gameType", sb.difficulty, sb.level, sb.best_score, sb.slot_won
    )
    SELECT
      sa."userId"::text AS "userId",
      COALESCE(u."displayName", 'Người chơi') AS "displayName",
      SUM(sa.best_score)::integer AS score,
      ROUND(AVG(sa.best_acc)::numeric, 1)::float8 AS accuracy,
      COUNT(*) FILTER (WHERE sa.slot_won)::integer AS "stagesCleared"
    FROM slot_acc sa
    LEFT JOIN "User" u ON u.id = sa."userId"
    GROUP BY sa."userId", u."displayName"
    ORDER BY score DESC, accuracy DESC, "stagesCleared" DESC, "displayName" ASC
  `;

  if (aggregated.length === 0) return { rows: [], totalPlayers: 0, myRank: null };

  const ranked = aggregated
    .sort((a, b) =>
      b.score - a.score ||
      b.accuracy - a.accuracy ||
      b.stagesCleared - a.stagesCleared ||
      a.displayName.localeCompare(b.displayName, "vi"),
    )
    .map((entry, idx) => ({
      rank: idx + 1,
      displayName: entry.displayName,
      score: entry.score,
      accuracy: entry.accuracy,
      stagesCleared: entry.stagesCleared,
      isMe: !!currentUserId && entry.userId === currentUserId,
    }));

  const myRank = currentUserId ? ranked.find((r) => r.isMe) ?? null : null;
  return {
    rows: ranked.slice(0, limit),
    totalPlayers: ranked.length,
    myRank,
  };
}

                                                                  
/** Trả lịch sử chơi mới nhất, tùy chọn giới hạn theo loại game. */
export async function getGameHistory(userId: string, limit = 30, gameType?: "TYPING_DEFENSE" | "TYPING_SURVIVAL") {
  const rows = await prisma.gameResult.findMany({
    where: { userId, ...(gameType ? { gameType } : {}) },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { id: true, gameType: true, difficulty: true, level: true, accuracy: true, score: true, won: true, createdAt: true },
  });
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}
