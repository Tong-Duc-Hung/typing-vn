export const ASSESSMENT_STAR_MIN_ACCURACY = 95;
export const ASSESSMENT_STAR_QUALITY_ACCURACY = 99.5;
export const ASSESSMENT_STAR_MAX_QUALITY_ERRORS_BY_LEVEL = [0, 0, 0, 0, 2, 2] as const;

/** Kiểm tra điều kiện độ chính xác và số lỗi để nhận sao đánh giá bổ sung. */
export function hasAssessmentStarAccuracy(level: number, accuracy: number, errorCount: number): boolean {
  const maxQualityErrors = ASSESSMENT_STAR_MAX_QUALITY_ERRORS_BY_LEVEL[level - 1] ?? 0;
  return accuracy >= ASSESSMENT_STAR_MIN_ACCURACY
    && (accuracy >= ASSESSMENT_STAR_QUALITY_ACCURACY || errorCount <= maxQualityErrors);
}

                                                                                 
/** Tính số sao từ kết quả bài tập, giới hạn số sao theo loại bài và cấp độ. */
export function computeStars(input: {
  accuracy: number;
  errorCount: number;
  level: number;
  durationMs: number;
  tMs: number;
  finished: boolean;
  wpm?: number;
  targetWpm?: number;
}) {
  const accuracyGate = input.finished && input.accuracy >= ASSESSMENT_STAR_MIN_ACCURACY;
  const precision = accuracyGate && hasAssessmentStarAccuracy(input.level, input.accuracy, input.errorCount);
  const targetSpeed = accuracyGate && (
    input.durationMs <= input.tMs
    || (input.wpm !== undefined && input.targetWpm !== undefined && input.wpm >= input.targetWpm)
  );
  const advancedSpeed = precision && (
    input.durationMs * 3 <= 2 * input.tMs
    || (input.wpm !== undefined && input.targetWpm !== undefined && input.wpm >= input.targetWpm * 1.5)
  );
  return {
    stars: Number(precision) + Number(targetSpeed) + Number(advancedSpeed),
    accuracyGate,
    s1: precision,
    s2: targetSpeed,
    s3: advancedSpeed,
  };
}

                                                                 
/** Ước tính thời lượng tối thiểu theo độ dài bài và tốc độ mục tiêu. */
export function computeT(lengthChars: number, targetWpm: number, tMinSec: number): number {
  return Math.max(tMinSec, Math.ceil((lengthChars / 5 / targetWpm) * 60)) * 1000;
}

export const PASS_ACCURACY = 90;
/** Xác định bài đạt khi đã hoàn tất và độ chính xác đạt ngưỡng yêu cầu. */
export const isPassed = (accuracy: number, finished: boolean, threshold = PASS_ACCURACY) => finished && accuracy >= threshold;

                                                                                                                           
/** Kiểm tra cấp độ mở khóa dựa trên số sao tích lũy ở các cấp trước. */
export function isLevelUnlocked(level: number, maxStarsByLevel: Record<number, number>): boolean {
  if (level < 1 || level > 6) return false;
  if (level === 1) return true;
  for (let l = 1; l < level; l++) if ((maxStarsByLevel[l] ?? 0) < 2) return false;
  return true;
}
