import { api } from "@/server/http";
import { getWeakWords } from "@/features/stats/server/service";
import { getHiddenWeaknessWords, hideWeaknessWords, restoreWeaknessWords } from "@/features/curriculum/server/weakness-state";
import { z } from "zod";

/** Lấy danh sách từ yếu và trạng thái ôn tập của người dùng. */
export const GET = api(async (req, { user }) => {
  const sp = new URL(req.url).searchParams;
  const group = sp.get("group") ?? undefined;
  const query = sp.get("q") ?? undefined;
  const weak = await getWeakWords(
    user!.id,
    Math.max(1, Number(sp.get("page")) || 1),
    Math.min(100, Math.max(1, Number(sp.get("pageSize")) || 30)),
    new Date(),
    { group, query },
  );
  const hiddenWords = await getHiddenWeaknessWords(user!.id);
  return { ...weak, hiddenWords };
});

const restoreSchema = z.object({
  words: z.union([z.array(z.string().max(200)).max(1000), z.null()]),
  hidden: z.boolean().optional(),
});

/** Cập nhật trạng thái ôn tập của một từ yếu đã chọn. */
export const PATCH = api(async (req, { user }) => {
  const { words, hidden } = restoreSchema.parse(await req.json());
  if (hidden) {
    await hideWeaknessWords(user!.id, words ?? []);
    return { hidden: true };
  }
  await restoreWeaknessWords(user!.id, words);
  return { restored: true };
}, { mutating: true });
