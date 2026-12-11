import { api } from "@/server/http";
import { submitExercise } from "@/features/results/server/service";

/** Xác thực và lưu kết quả bài học đã hoàn thành. */
export const POST = api(async (req, { user }) => submitExercise(user!.id, await req.json()), { mutating: true });
