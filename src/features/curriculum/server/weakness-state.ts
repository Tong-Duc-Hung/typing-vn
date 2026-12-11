import { prisma } from "@/server/db";

/** Chuẩn hóa từ thành khóa ổn định; trả null nếu chuỗi không có chữ hoặc số. */
export function weaknessWordKey(value: string): string | null {
  const word = value.normalize("NFC").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
  return /[\p{L}\p{N}]/u.test(word) ? word : null;
}

/** Trích từ duy nhất từ lỗi nhập để cập nhật danh sách ôn tập mà không lặp. */
export function weaknessWordsFromText(text: string): Set<string> {
  const words = new Set<string>();
  for (const part of text.split(/\s+/)) {
    const word = weaknessWordKey(part);
    if (word) words.add(word);
  }
  return words;
}

/** Lấy các từ người dùng đã ẩn để loại chúng khỏi danh sách từ yếu đang ôn. */
export async function getHiddenWeaknessWords(userId: string): Promise<string[]> {
  const rows = await prisma.weaknessWordState.findMany({
    where: { userId, hidden: true },
    orderBy: { updatedAt: "desc" },
    select: { word: true },
  });
  return rows.map((row) => row.word);
}

/** Ẩn các từ đã chọn khỏi danh sách ôn tập mà vẫn giữ lịch sử lỗi gốc. */
export async function hideWeaknessWords(userId: string, words: Iterable<string>) {
  const unique = [...new Set([...words].map(weaknessWordKey).filter((word): word is string => !!word))];
  if (!unique.length) return;
  await prisma.weaknessWordState.createMany({
    data: unique.map((word) => ({ userId, word, hidden: true })),
    skipDuplicates: true,
  });
  await prisma.weaknessWordState.updateMany({
    where: { userId, word: { in: unique } },
    data: { hidden: true },
  });
}

/** Bỏ trạng thái ẩn cho các từ chỉ định hoặc khôi phục toàn bộ danh sách. */
export async function restoreWeaknessWords(userId: string, words: Iterable<string> | null) {
  if (words === null) {
    await prisma.weaknessWordState.updateMany({
      where: { userId, hidden: true },
      data: { hidden: false },
    });
    return;
  }
  const unique = [...new Set([...words].map(weaknessWordKey).filter((word): word is string => !!word))];
  if (!unique.length) return;
  await prisma.weaknessWordState.updateMany({
    where: { userId, hidden: true, word: { in: unique } },
    data: { hidden: false },
  });
}
