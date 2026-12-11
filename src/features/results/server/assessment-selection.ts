import { randomInt } from "node:crypto";

/** Chọn biến thể chưa làm gần đây để giảm lặp đề giữa các lượt đánh giá. */
export function selectAssessmentVariantId(
  ids: readonly string[],
  counts: ReadonlyMap<string, number>,
  lastCompletedId: string | null,
  chooseIndex: (max: number) => number = randomInt,
): string {
  if (ids.length === 0) throw new Error("Không có bản tổng kết để chọn");
  if (ids.length === 1) return ids[0];

  const candidates = ids.filter((id) => id !== lastCompletedId);
  const leastAttempts = Math.min(...candidates.map((id) => counts.get(id) ?? 0));
  const leastAttempted = candidates.filter((id) => (counts.get(id) ?? 0) === leastAttempts);
  return leastAttempted[chooseIndex(leastAttempted.length)];
}
