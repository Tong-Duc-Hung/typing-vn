import { api } from "@/server/http";
import { getExercise } from "@/curriculum/loader";
import { AppError } from "@/server/errors";
import { levelUnlocked } from "@/features/curriculum/server/progress";

/** Tải bài học theo mã sau khi kiểm tra quyền truy cập tiến độ. */
export const GET = api(async (_req, { user, params }) => {
  const ex = getExercise(params.id);
  if (!ex) throw new AppError(404, "NOT_FOUND", "Không tìm thấy bài luyện");
  if (!(await levelUnlocked(user!.id, Number(ex.id[1])))) throw new AppError(403, "LEVEL_LOCKED", "Cấp độ này chưa được mở");
  const { accentedSource: _a, ...pub } = ex;
  return { exercise: pub };
});
