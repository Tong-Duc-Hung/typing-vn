import { api } from "@/server/http";
import { curriculumOutline } from "@/curriculum/loader";
import { getProgress } from "@/features/curriculum/server/progress";

/** Trả về đề cương khóa học cùng tiến độ của người dùng. */
export const GET = api(async (_req, { user }) => ({ levels: curriculumOutline(), progress: await getProgress(user!.id) }));
