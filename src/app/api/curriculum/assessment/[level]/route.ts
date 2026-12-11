import { api } from "@/server/http";
import { buildAssessmentAttempt } from "@/curriculum/assessment-attempt";
import { AppError } from "@/server/errors";
import { levelUnlocked } from "@/features/curriculum/server/progress";
import { assessmentTMs } from "@/features/results/server/service";
import { getOrStartAssessmentVariant } from "@/features/results/server/assessment-progress";
import { createAssessmentSeed, issueAssessmentTicket, issueAssessmentVariantTicket } from "@/features/results/server/assessment-ticket";

/** Chọn biến thể bài đánh giá phù hợp cho cấp độ và lượt làm hiện tại. */
export const GET = api(async (_req, { user, params }) => {
  const level = Number(params.level);
  if (!Number.isInteger(level) || level < 1 || level > 6) throw new AppError(404, "NOT_FOUND", "Chưa có bài tổng kết cho cấp này");
  if (!(await levelUnlocked(user!.id, level))) throw new AppError(403, "LEVEL_LOCKED", "Cấp độ này chưa được mở");
  const seed = level <= 3 ? createAssessmentSeed() : undefined;
  const ex = seed
    ? buildAssessmentAttempt(level, seed).exercise
    : await getOrStartAssessmentVariant(user!.id, level);
  return {
    exercise: { id: ex.id, title: ex.title, promptText: ex.promptText, contentVersion: ex.contentVersion },
    assessmentTicket: seed ? issueAssessmentTicket(level, seed) : issueAssessmentVariantTicket(level, ex.id),
    tMs: assessmentTMs(level, ex.estimatedCharacters),
  };
});
