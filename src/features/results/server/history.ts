import { prisma } from "@/server/db";
import {
  customRangeBounds,
  rangeSince,
  type CustomDateRange,
  type Range,
} from "@/features/stats/server/service";

export const HISTORY_PAGE_SIZE = 12;
export const HISTORY_CATEGORIES = ["all", "roadmap", "speed", "practice"] as const;
export type HistoryCategory = (typeof HISTORY_CATEGORIES)[number];

export type HistoryMistake = {
  errorCode: string;
  expectedWord: string;
  actualWord: string;
};

export type HistoryEntry = {
  id: string;
  category: Exclude<HistoryCategory, "all">;
  kind: "exercise" | "assessment" | "practice" | "speed";
  label: string;
  createdAt: Date;
  wpm: number;
  accuracy: number;
  errorCount: number;
  passed: boolean | null;
  stars: number | null;
  content: string | null;
  mode: string | null;
  speedType: string | null;
  exerciseId: string | null;
  level: number | null;
  errors: HistoryMistake[];
};

/** Gộp kết quả từ các chế độ thành một trang lịch sử có phân trang ổn định. */
export async function getUnifiedHistory(
  userId: string,
  category: HistoryCategory,
  page: number,
  range: Range,
  custom?: CustomDateRange,
) {
  const customBounds = range === "custom" ? customRangeBounds(custom ?? { from: "", to: "" }) : undefined;
  const since = customBounds?.since ?? rangeSince(range);
  const until = customBounds?.until ?? null;
  const sinceParam = since ?? null;
  const createdAt = since || until ? { ...(since ? { gte: since } : {}), ...(until ? { lt: until } : {}) } : undefined;
  const resultWhere = { userId, ...(createdAt ? { createdAt } : {}) };
  const [exerciseCount, assessmentCount, speedCount, practiceCount, rows] = await Promise.all([
    prisma.exerciseResult.count({ where: resultWhere }),
    prisma.assessmentResult.count({ where: resultWhere }),
    prisma.speedTestResult.count({ where: resultWhere }),
    prisma.practiceResult.count({ where: resultWhere }),
    prisma.$queryRaw<HistoryEntry[]>`
      SELECT * FROM (
        SELECT
          id::text AS id, 'roadmap'::text AS category, 'exercise'::text AS kind,
          "exerciseId"::text AS label, "createdAt", wpm, accuracy, "errorCount",
          "isPassed" AS passed, NULL::integer AS stars, NULL::text AS content,
          NULL::text AS mode, NULL::text AS "speedType", "exerciseId"::text AS "exerciseId",
          substring("exerciseId" from 2 for 1)::integer AS level,
          COALESCE((
            SELECT jsonb_agg(
              jsonb_build_object(
                'errorCode', mistake."errorCode",
                'expectedWord', mistake."expectedWord",
                'actualWord', mistake."actualWord"
              ) ORDER BY mistake."position"
            )
            FROM "TypingError" AS mistake
            WHERE mistake."exerciseResultId" = result.id
          ), '[]'::jsonb) AS errors
        FROM "ExerciseResult" AS result
        WHERE result."userId" = ${userId}::uuid AND ${category} IN ('all', 'roadmap')
          AND (${sinceParam}::timestamptz IS NULL OR result."createdAt" >= ${sinceParam})
          AND (${until}::timestamptz IS NULL OR result."createdAt" < ${until})
        UNION ALL
        SELECT
          id::text, 'roadmap'::text, 'assessment'::text,
          'Bài tổng kết · Cấp ' || "levelId"::text, "createdAt", wpm, accuracy, "errorCount",
          NULL::boolean, stars, NULL::text, NULL::text, NULL::text, NULL::text, "levelId",
          COALESCE((
            SELECT jsonb_agg(
              jsonb_build_object(
                'errorCode', mistake."errorCode",
                'expectedWord', mistake."expectedWord",
                'actualWord', mistake."actualWord"
              ) ORDER BY mistake."position"
            )
            FROM "TypingError" AS mistake
            WHERE mistake."assessmentResultId" = result.id
          ), '[]'::jsonb)
        FROM "AssessmentResult" AS result
        WHERE "userId" = ${userId}::uuid AND ${category} IN ('all', 'roadmap')
          AND (${sinceParam}::timestamptz IS NULL OR "createdAt" >= ${sinceParam})
          AND (${until}::timestamptz IS NULL OR "createdAt" < ${until})
        UNION ALL
        SELECT
          id::text, 'practice'::text, 'practice'::text,
          CASE mode WHEN 'WEAKNESS' THEN 'Luyện tập lỗi sai' ELSE 'Văn bản tùy chọn' END,
          "createdAt", wpm, accuracy, "errorCount", NULL::boolean, NULL::integer, content,
          mode::text, NULL::text, NULL::text, NULL::integer,
          COALESCE((
            SELECT jsonb_agg(
              jsonb_build_object(
                'errorCode', mistake."errorCode",
                'expectedWord', mistake."expectedWord",
                'actualWord', mistake."actualWord"
              ) ORDER BY mistake."position"
            )
            FROM "TypingError" AS mistake
            WHERE mistake."practiceResultId" = result.id
          ), '[]'::jsonb)
        FROM "PracticeResult" AS result
        WHERE "userId" = ${userId}::uuid AND ${category} IN ('all', 'practice')
          AND (${sinceParam}::timestamptz IS NULL OR "createdAt" >= ${sinceParam})
          AND (${until}::timestamptz IS NULL OR "createdAt" < ${until})
        UNION ALL
        SELECT
          id::text, 'speed'::text, 'speed'::text, "testType"::text,
          "createdAt", wpm, accuracy, "errorCount", "passed", "level", NULL::text,
          NULL::text, "testType"::text, NULL::text, NULL::integer,
          COALESCE((
            SELECT jsonb_agg(
              jsonb_build_object(
                'errorCode', mistake."errorCode",
                'expectedWord', mistake."expectedWord",
                'actualWord', mistake."actualWord"
              ) ORDER BY mistake."position"
            )
            FROM "TypingError" AS mistake
            WHERE mistake."speedTestResultId" = result.id
          ), '[]'::jsonb)
        FROM "SpeedTestResult" AS result
        WHERE "userId" = ${userId}::uuid AND ${category} IN ('all', 'speed')
          AND (${sinceParam}::timestamptz IS NULL OR "createdAt" >= ${sinceParam})
          AND (${until}::timestamptz IS NULL OR "createdAt" < ${until})
      ) AS history
      ORDER BY "createdAt" DESC, id DESC
      LIMIT ${HISTORY_PAGE_SIZE} OFFSET ${(page - 1) * HISTORY_PAGE_SIZE}
    `,
  ]);
  const counts = {
    all: exerciseCount + assessmentCount + speedCount + practiceCount,
    roadmap: exerciseCount + assessmentCount,
    speed: speedCount,
    practice: practiceCount,
  };
  return { rows, counts, total: counts[category], pageSize: HISTORY_PAGE_SIZE };
}
