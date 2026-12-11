import { getAssessmentVariants } from "@/curriculum/loader";
import type { ExerciseContent } from "@/curriculum/types";
import { prisma } from "@/server/db";
import { AppError } from "@/server/errors";
import { selectAssessmentVariantId } from "./assessment-selection";

const missingData = (level: number) =>
  new AppError(500, "ASSESSMENT_DATA_MISSING", `Không tìm thấy dữ liệu bài tổng kết cấp ${level}`);

function isUniqueConstraintError(error: unknown): boolean {
  return !!error && typeof error === "object" && "code" in error && error.code === "P2002";
}

/** Tiếp tục biến thể đang làm hoặc chọn biến thể chưa hoàn thành gần nhất cho cấp độ. */
export async function getOrStartAssessmentVariant(userId: string, level: number): Promise<ExerciseContent> {
  const variants = getAssessmentVariants(level);
  if (!variants.length) throw missingData(level);
  const where = { userId_levelId: { userId, levelId: level } };
  const current = await prisma.assessmentProgress.findUnique({ where });
  if (current?.status === "IN_PROGRESS") {
    const active = variants.find((variant) => variant.id === current.assessmentId);
    if (active) return active;
    // Không thể tiếp tục biến thể đã bị gỡ; chọn đề còn khả dụng bên dưới.
  }

  const ids = variants.map((variant) => variant.id);
  const [results, lastResult] = await Promise.all([
    prisma.assessmentResult.findMany({
      where: { userId, levelId: level, assessmentId: { in: ids } },
      select: { assessmentId: true },
    }),
    prisma.assessmentResult.findFirst({
      where: { userId, levelId: level, assessmentId: { in: ids } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { assessmentId: true },
    }),
  ]);
  const counts = new Map(ids.map((id) => [id, 0]));
  for (const result of results) {
    if (result.assessmentId) counts.set(result.assessmentId, (counts.get(result.assessmentId) ?? 0) + 1);
  }
  const assessmentId = selectAssessmentVariantId(ids, counts, lastResult?.assessmentId ?? null);
  const selected = variants.find((variant) => variant.id === assessmentId);
  if (!selected) throw missingData(level);

  if (current) {
    const currentStillValid = current.status === "IN_PROGRESS" && variants.some((v) => v.id === current.assessmentId);
    const updated = await prisma.assessmentProgress.updateMany({
      where: currentStillValid ? { userId, levelId: level, status: "COMPLETED" } : { userId, levelId: level },
      data: { assessmentId, status: "IN_PROGRESS" },
    });
    const latest = await prisma.assessmentProgress.findUniqueOrThrow({ where });
    if (updated.count === 0) {
      const active = variants.find((variant) => variant.id === latest.assessmentId);
      if (latest.status !== "IN_PROGRESS" || !active) throw missingData(level);
      return active;
    }
    return selected;
  }

  try {
    await prisma.assessmentProgress.create({
      data: { userId, levelId: level, assessmentId, status: "IN_PROGRESS" },
    });
    return selected;
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw error;
    const latest = await prisma.assessmentProgress.findUniqueOrThrow({ where });
    const active = variants.find((variant) => variant.id === latest.assessmentId);
    if (latest.status !== "IN_PROGRESS" || !active) throw missingData(level);
    return active;
  }
}
