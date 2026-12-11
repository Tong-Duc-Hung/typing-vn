import { api } from "@/server/http";
import { submitAssessment } from "@/features/results/server/service";

/** Xác thực và lưu kết quả đánh giá, đồng thời cập nhật tiến độ cấp độ. */
export const POST = api(async (req, { user }) => submitAssessment(user!.id, await req.json()), { mutating: true });
