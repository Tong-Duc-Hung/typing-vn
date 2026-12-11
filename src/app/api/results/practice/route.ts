import { api } from "@/server/http";
import { submitPractice } from "@/features/results/server/service";

/** Xác thực và lưu kết quả luyện tập tự do hoặc ôn từ yếu. */
export const POST = api(async (req, { user }) => submitPractice(user!.id, await req.json()), { mutating: true });
