import { notFound } from "next/navigation";
import LessonClient from "@/features/lesson/ui/LessonClient";
import { buildAssessmentAttempt } from "@/curriculum/assessment-attempt";
import { LEVELS } from "@/curriculum/spec";
import { requirePageUser } from "@/features/auth/server/page-session";
import { levelUnlocked } from "@/features/curriculum/server/progress";
import { assessmentTMs } from "@/features/results/server/service";
import { getOrStartAssessmentVariant } from "@/features/results/server/assessment-progress";
import { createAssessmentSeed, issueAssessmentTicket, issueAssessmentVariantTicket } from "@/features/results/server/assessment-ticket";

export default async function AssessmentPage({ params }: { params: Promise<{ level: string }> }) {
  const level = Number((await params).level);
  const user = await requirePageUser();
  if (!Number.isInteger(level) || level < 1 || level > LEVELS.length) notFound();
  if (!(await levelUnlocked(user.id, level))) return <p className="card p-6">Cấp độ này chưa được mở.</p>;
  const seed = level <= 3 ? createAssessmentSeed() : undefined;
  const ex = seed
    ? buildAssessmentAttempt(level, seed).exercise
    : await getOrStartAssessmentVariant(user.id, level);
  const assessmentTicket = seed ? issueAssessmentTicket(level, seed) : issueAssessmentVariantTicket(level, ex.id);
  const hints = [
    level <= 3 ? "Đề lấy ngẫu nhiên 1 mẫu từ mỗi bài con cùng cấp; bấm Làm lại để tạo bộ mới." : null,
    level <= 2 ? "Hãy tắt bộ gõ tiếng Việt (chế độ EN) khi luyện cấp 1–2." : null,
  ].filter(Boolean).join(" ");
  return <LessonClient mode="assessment" id={ex.id} level={level} title={`Tổng kết cấp ${level}: ${LEVELS[level - 1].name}`} target={ex.promptText} contentVersion={ex.contentVersion} assessmentTicket={assessmentTicket} multiline={ex.promptText.includes("\n")} tMs={assessmentTMs(level, ex.estimatedCharacters)} hint={hints} />;
}
