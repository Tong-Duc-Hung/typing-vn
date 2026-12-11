   
                                                                                                                    
                                                                                                                 
                                                                    
   
import { prisma } from "@/server/db";
import { normalizeErrorWords, type ErrorWord } from "@/features/games/domain/words/engine";
import { wordKeyOf } from "@/features/games/domain/words/profile";
import { acceptErrorWord } from "./words-lexicon";

                                                                
export const MAX_GROUPS = 600;
export const MAX_WORDS = 250;

/** Lấy các từ sai gần đây và giới hạn số nhóm để kho từ game không phình lớn. */
export async function getGameErrorWords(userId: string): Promise<{ words: ErrorWord[]; total: number }> {
  const [groups, hiddenRows] = await Promise.all([
    prisma.typingError.groupBy({
      by: ["expectedWord"],
      where: {
        OR: [
          { exerciseResult: { userId } },
          { assessmentResult: { userId } },
          { practiceResult: { userId } },
          { speedTestResult: { userId } },
        ],
      },
      _count: { _all: true },
      orderBy: { _count: { expectedWord: "desc" } },
      take: MAX_GROUPS,
    }),
    prisma.weaknessWordState.findMany({
      where: { userId, hidden: true },
      select: { word: true },
    }),
  ]);
  const hidden = new Set(hiddenRows.map((row) => wordKeyOf(row.word)));
  const all = normalizeErrorWords(
    groups.map((g) => ({ word: g.expectedWord, count: g._count._all })),
    (w) => !hidden.has(wordKeyOf(w)) && acceptErrorWord(w),
  );
  return { words: all.slice(0, MAX_WORDS), total: all.length };
}
