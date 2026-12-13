import { prisma } from "@/server/db";
import { getExercise } from "@/curriculum/loader";
import { LEVELS } from "@/curriculum/spec";
import { ERROR_CODE_LABELS, type ErrorCode } from "@/features/curriculum/server/error-history";
import type { ExportRangeKey, ExportSectionKey } from "../export-sections";

export interface ProfileExportAccount {
  email: string;
  displayName: string;
  createdAt: Date;
}

export interface ProfileExportOverview {
  totalSessions: number;
  typingSessions: number;
  avgWpm: number;
  bestWpm: number;
  avgAccuracy: number;
  passedExercisesCount: number;
  uniquePassedExercisesCount: number;
  totalDurationMs: number;
  bestGameScore: number;
  counts: {
    exercises: number;
    assessments: number;
    practice: number;
    speedTests: number;
    games: number;
  };
}

export interface ProfileExportLevelSummary {
  level: number;
  name: string;
  attempts: number;
  passedCount: number;
  avgWpm: number;
  avgAccuracy: number;
}

export interface ProfileExportExerciseRow {
  exerciseId: string;
  title: string;
  durationMs: number;
  wpm: number;
  accuracy: number;
  errorCount: number;
  isPassed: boolean;
  createdAt: Date;
}

export interface ProfileExportAssessmentRow {
  levelId: number;
  assessmentId: string | null;
  durationMs: number;
  wpm: number;
  accuracy: number;
  errorCount: number;
  stars: number;
  createdAt: Date;
}

export interface ProfileExportPracticeRow {
  mode: string;
  contentPreview: string;
  wpm: number;
  accuracy: number;
  errorCount: number;
  createdAt: Date;
}

export interface ProfileExportSpeedTestRow {
  testType: string;
  testLabel: string;
  level: number | null;
  passed: boolean | null;
  wpm: number;
  accuracy: number;
  errorCount: number;
  createdAt: Date;
}

export interface ProfileExportGameRow {
  gameType: string;
  gameLabel: string;
  difficulty: string;
  difficultyLabel: string;
  level: number;
  accuracy: number;
  score: number;
  won: boolean;
  createdAt: Date;
}

export interface ProfileExportErrorBreakdown {
  code: ErrorCode;
  label: string;
  count: number;
  share: number;
}

export interface ProfileExportWeakWord {
  expectedWord: string;
  topActualWord: string;
  count: number;
}

export interface ProfileExportData {
  exportedAt: Date;
  range: ExportRangeKey;
  sections: ExportSectionKey[];
  account: ProfileExportAccount;
  overview: ProfileExportOverview;
  levelSummaries: ProfileExportLevelSummary[];
  exercises: ProfileExportExerciseRow[];
  assessments: ProfileExportAssessmentRow[];
  practice: ProfileExportPracticeRow[];
  speedTests: ProfileExportSpeedTestRow[];
  games: ProfileExportGameRow[];
  errors: {
    totalCount: number;
    byCode: ProfileExportErrorBreakdown[];
    topWords: ProfileExportWeakWord[];
  };
}

const SPEED_TEST_LABELS: Record<string, string> = {
  TIMED_30: "Gõ từ · 30 giây",
  TIMED_60: "Kiểm tra gõ từ",
  TIMED_120: "Gõ từ · 120 giây",
  FIXED_SHORT: "Gõ văn bản · Đoạn ngắn",
  FIXED_MEDIUM: "Gõ văn bản · Đoạn vừa",
  FIXED_LONG: "Kiểm tra gõ văn bản",
};

const PRACTICE_MODE_LABELS: Record<string, string> = {
  CUSTOM_TEXT: "Văn bản tự chọn",
  WEAKNESS: "Luyện từ yếu",
};

const GAME_TYPE_LABELS: Record<string, string> = {
  TYPING_DEFENSE: "Phòng thủ thành",
  TYPING_SURVIVAL: "Lái xe vượt ải",
};

const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "Dễ",
  NORMAL: "Trung bình",
  HARD: "Khó",
};

const ALL_ERROR_CODES: ErrorCode[] = ["E01", "E02", "E03", "E04", "E05", "E06"];

function rangeStartDate(range: ExportRangeKey, now: Date): Date | null {
  if (range === "all") return null;
  const days = range === "30d" ? 30 : range === "90d" ? 90 : 365;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
}

function summarizeContent(content: string): string {
  const normalized = content.replace(/\s+/g, " ").trim();
  if (!normalized) return "—";
  return normalized.length > 56 ? `${normalized.slice(0, 55)}…` : normalized;
}

function average(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Thu thập dữ liệu tài khoản theo phạm vi đã chọn để tạo bản xuất cá nhân. */
export async function getProfileExportData(
  userId: string,
  sections: ExportSectionKey[],
  range: ExportRangeKey,
): Promise<ProfileExportData> {
  const exportedAt = new Date();
  const since = rangeStartDate(range, exportedAt);
  const dateFilter = since ? { gte: since } : undefined;
  const sectionSet = new Set(sections);

  const needOverview = sectionSet.has("overview");
  const needExercises = needOverview || sectionSet.has("exercises");
  const needAssessments = needOverview || sectionSet.has("assessments");
  const needPractice = needOverview || sectionSet.has("practice");
  const needSpeedTests = needOverview || sectionSet.has("speedTests");
  const needGames = needOverview || sectionSet.has("games");
  const needErrors = sectionSet.has("errors");

  const [account, rawExercises, rawAssessments, rawPractice, rawSpeedTests, rawGames, rawErrors] = await Promise.all([
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { email: true, displayName: true, createdAt: true },
    }),
    needExercises
      ? prisma.exerciseResult.findMany({
          where: { userId, ...(dateFilter ? { createdAt: dateFilter } : {}) },
          orderBy: { createdAt: "desc" },
          select: {
            exerciseId: true,
            durationMs: true,
            wpm: true,
            accuracy: true,
            errorCount: true,
            isPassed: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    needAssessments
      ? prisma.assessmentResult.findMany({
          where: { userId, ...(dateFilter ? { createdAt: dateFilter } : {}) },
          orderBy: { createdAt: "desc" },
          select: {
            levelId: true,
            assessmentId: true,
            durationMs: true,
            wpm: true,
            accuracy: true,
            errorCount: true,
            stars: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    needPractice
      ? prisma.practiceResult.findMany({
          where: { userId, ...(dateFilter ? { createdAt: dateFilter } : {}) },
          orderBy: { createdAt: "desc" },
          select: {
            mode: true,
            content: true,
            wpm: true,
            accuracy: true,
            errorCount: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    needSpeedTests
      ? prisma.speedTestResult.findMany({
          where: { userId, ...(dateFilter ? { createdAt: dateFilter } : {}) },
          orderBy: { createdAt: "desc" },
          select: {
            testType: true,
            level: true,
            passed: true,
            wpm: true,
            accuracy: true,
            errorCount: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    needGames
      ? prisma.gameResult.findMany({
          where: { userId, ...(dateFilter ? { createdAt: dateFilter } : {}) },
          orderBy: { createdAt: "desc" },
          select: {
            gameType: true,
            difficulty: true,
            level: true,
            accuracy: true,
            score: true,
            won: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    needErrors
      ? prisma.typingError.findMany({
          where: {
            ...(dateFilter ? { createdAt: dateFilter } : {}),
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
            actualWord: true,
          },
        })
      : Promise.resolve([]),
  ]);

  const exercises: ProfileExportExerciseRow[] = rawExercises.map((row) => {
    const info = getExercise(row.exerciseId);
    return {
      exerciseId: row.exerciseId,
      title: info?.title ? `${row.exerciseId} · ${info.title}` : row.exerciseId,
      durationMs: row.durationMs,
      wpm: row.wpm,
      accuracy: row.accuracy,
      errorCount: row.errorCount,
      isPassed: row.isPassed,
      createdAt: row.createdAt,
    };
  });

  const levelSummaries: ProfileExportLevelSummary[] = LEVELS.map((levelSpec, index) => {
    const level = index + 1;
    const prefix = `C${level}-`;
    const rows = rawExercises.filter((row) => row.exerciseId.startsWith(prefix));
    const passedUnique = new Set(rows.filter((row) => row.isPassed).map((row) => row.exerciseId));
    return {
      level,
      name: levelSpec.name,
      attempts: rows.length,
      passedCount: passedUnique.size,
      avgWpm: average(rows.map((row) => row.wpm)),
      avgAccuracy: average(rows.map((row) => row.accuracy)),
    };
  }).filter((summary) => summary.attempts > 0);

  const assessments: ProfileExportAssessmentRow[] = rawAssessments.map((row) => ({
    levelId: row.levelId,
    assessmentId: row.assessmentId,
    durationMs: row.durationMs,
    wpm: row.wpm,
    accuracy: row.accuracy,
    errorCount: row.errorCount,
    stars: row.stars,
    createdAt: row.createdAt,
  }));

  const practice: ProfileExportPracticeRow[] = rawPractice.map((row) => ({
    mode: PRACTICE_MODE_LABELS[row.mode] ?? row.mode,
    contentPreview: summarizeContent(row.content),
    wpm: row.wpm,
    accuracy: row.accuracy,
    errorCount: row.errorCount,
    createdAt: row.createdAt,
  }));

  const speedTests: ProfileExportSpeedTestRow[] = rawSpeedTests.map((row) => ({
    testType: row.testType,
    testLabel: SPEED_TEST_LABELS[row.testType] ?? row.testType,
    level: row.level,
    passed: row.passed,
    wpm: row.wpm,
    accuracy: row.accuracy,
    errorCount: row.errorCount,
    createdAt: row.createdAt,
  }));

  const games: ProfileExportGameRow[] = rawGames.map((row) => ({
    gameType: row.gameType,
    gameLabel: GAME_TYPE_LABELS[row.gameType] ?? row.gameType,
    difficulty: row.difficulty,
    difficultyLabel: DIFFICULTY_LABELS[row.difficulty] ?? row.difficulty,
    level: row.level,
    accuracy: row.accuracy,
    score: row.score,
    won: row.won,
    createdAt: row.createdAt,
  }));

  const typingWpmValues = [
    ...rawExercises.map((r) => r.wpm),
    ...rawAssessments.map((r) => r.wpm),
    ...rawPractice.map((r) => r.wpm),
    ...rawSpeedTests.map((r) => r.wpm),
  ];
  const allAccuracyValues = [
    ...rawExercises.map((r) => r.accuracy),
    ...rawAssessments.map((r) => r.accuracy),
    ...rawPractice.map((r) => r.accuracy),
    ...rawSpeedTests.map((r) => r.accuracy),
    ...rawGames.map((r) => r.accuracy),
  ];

  const uniquePassedExercises = new Set(rawExercises.filter((r) => r.isPassed).map((r) => r.exerciseId));
  const totalDurationMs =
    rawExercises.reduce((sum, r) => sum + r.durationMs, 0) +
    rawAssessments.reduce((sum, r) => sum + r.durationMs, 0);

  const overview: ProfileExportOverview = {
    totalSessions:
      rawExercises.length +
      rawAssessments.length +
      rawPractice.length +
      rawSpeedTests.length +
      rawGames.length,
    typingSessions: typingWpmValues.length,
    avgWpm: average(typingWpmValues),
    bestWpm: typingWpmValues.reduce((max, value) => (value > max ? value : max), 0),
    avgAccuracy: average(allAccuracyValues),
    passedExercisesCount: rawExercises.filter((r) => r.isPassed).length,
    uniquePassedExercisesCount: uniquePassedExercises.size,
    totalDurationMs,
    bestGameScore: rawGames.reduce((max, row) => (row.score > max ? row.score : max), 0),
    counts: {
      exercises: rawExercises.length,
      assessments: rawAssessments.length,
      practice: rawPractice.length,
      speedTests: rawSpeedTests.length,
      games: rawGames.length,
    },
  };

                    
  const codeCounts = new Map<ErrorCode, number>();
  const wordMap = new Map<string, { total: number; actuals: Map<string, number> }>();

  for (const err of rawErrors) {
    codeCounts.set(err.errorCode, (codeCounts.get(err.errorCode) ?? 0) + 1);
    const expected = err.expectedWord.trim();
    if (!expected) continue;
    const entry = wordMap.get(expected) ?? { total: 0, actuals: new Map<string, number>() };
    entry.total += 1;
    const actual = err.actualWord.trim() || "(bỏ trống)";
    entry.actuals.set(actual, (entry.actuals.get(actual) ?? 0) + 1);
    wordMap.set(expected, entry);
  }

  const totalErrorCount = rawErrors.length;
  const byCode: ProfileExportErrorBreakdown[] = ALL_ERROR_CODES.map((code) => {
    const count = codeCounts.get(code) ?? 0;
    return {
      code,
      label: ERROR_CODE_LABELS[code],
      count,
      share: totalErrorCount > 0 ? (count / totalErrorCount) * 100 : 0,
    };
  });

  const topWords: ProfileExportWeakWord[] = [...wordMap.entries()]
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 20)
    .map(([expectedWord, stats]) => {
      let topActualWord = "(bỏ trống)";
      let topActualCount = -1;
      for (const [actual, count] of stats.actuals.entries()) {
        if (count > topActualCount) {
          topActualCount = count;
          topActualWord = actual;
        }
      }
      return {
        expectedWord,
        topActualWord,
        count: stats.total,
      };
    });

  return {
    exportedAt,
    range,
    sections,
    account,
    overview,
    levelSummaries,
    exercises,
    assessments,
    practice,
    speedTests,
    games,
    errors: {
      totalCount: totalErrorCount,
      byCode,
      topWords,
    },
  };
}
