import { notFound } from "next/navigation";
import LessonClient from "@/features/lesson/ui/LessonClient";
import { getExercise } from "@/curriculum/loader";
import { allSlots } from "@/curriculum/spec";
import { requirePageUser } from "@/features/auth/server/page-session";
import { maxStarsByLevel } from "@/features/curriculum/server/progress";
import { isLevelUnlocked } from "@/core/typing/stars";

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requirePageUser();
  const ex = getExercise(id);
  if (!ex) notFound();
  const maxStars = await maxStarsByLevel(user.id);
  if (!isLevelUnlocked(Number(id[1]), maxStars)) return <p className="card p-6">Cấp độ này chưa được mở. Hãy đạt từ 2 sao ở bài tổng kết cấp trước.</p>;
  const slots = allSlots();
  const slot = slots.find((s) => s.id === id);
  if (!slot) notFound();
  const next = slots.slice(slots.indexOf(slot) + 1).find((s) => getExercise(s.id) && isLevelUnlocked(s.level, maxStars));
  const nextHref = next ? `/lesson/${next.id}` : undefined;
  const title = ex.title || slot.mainTitle;
  const hint = ex.id[1] <= "2" ? "Hãy tắt bộ gõ tiếng Việt (chế độ EN) khi luyện cấp 1–2 để các phím không bị biến đổi." : ex.note;
  const displayMode = ex.structured || ex.wordOrigin || ex.id.startsWith("C3-") ? "arc" : "paragraph";
  return <LessonClient mode="exercise" id={ex.id} title={title} target={ex.promptText} contentVersion={ex.contentVersion} multiline={ex.promptText.includes("\n")} displayMode={displayMode} nextHref={nextHref} hint={hint} />;
}
