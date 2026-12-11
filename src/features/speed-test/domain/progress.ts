import { EXAM_TEST_TYPE, type ExamKind } from "./config";

export interface ExamProgress { bestLevel: number; attempts: number; passes: number; bestWpm: number | null; lastAt: string | null }
export interface HistoryRow { testType: string; level: number | null; passed: boolean | null; wpm: number; createdAt: Date }

                                                                                                       
/** Tổng hợp số lượt, số lần đạt và cấp cao nhất riêng cho từng loại đánh giá. */
export function summarizeExamProgress(rows: HistoryRow[]): Record<ExamKind, ExamProgress> {
  const out = {} as Record<ExamKind, ExamProgress>;
  for (const kind of Object.keys(EXAM_TEST_TYPE) as ExamKind[]) {
    const mine = rows.filter((r) => r.testType === EXAM_TEST_TYPE[kind] && r.level !== null);
    const passed = mine.filter((r) => r.passed);
    out[kind] = {
      bestLevel: passed.reduce((m, r) => Math.max(m, r.level ?? 0), 0),
      attempts: mine.length, passes: passed.length,
      bestWpm: mine.length ? Math.max(...mine.map((r) => r.wpm)) : null,
      lastAt: mine.length ? new Date(Math.max(...mine.map((r) => r.createdAt.getTime()))).toISOString() : null,
    };
  }
  return out;
}
