   
                                                                                                               
                                                                           
   
import { BASE_WORDS } from "@/features/games/domain/words/bank";
import { wordKeyOf } from "@/features/games/domain/words/profile";
import { loadCurriculum, loadExamBank } from "@/curriculum/loader";
import { syllableOk } from "@/curriculum/syllable";

let lexicon: Set<string> | null = null;
                                                                                                
/** Nạp tập âm tiết hợp lệ dùng chung để lọc từ lỗi trước khi đưa vào game. */
export function knownSyllables(): Set<string> {
  if (lexicon) return lexicon;
  const set = new Set<string>();
  const add = (t: string) => {
    for (const w of t.normalize("NFC").toLowerCase().match(/\p{L}+/gu) ?? []) set.add(wordKeyOf(w));
  };
  for (const e of BASE_WORDS) add(e.word);
  const cur = loadCurriculum();
  for (const e of [...cur.exercises.values(), ...cur.assessments.values(), ...[...cur.assessmentVariants.values()].flat()]) {
    if (e.kind === "TEXT" && Number(e.id[1]) >= 3) add(e.promptText);
  }
  const eb = loadExamBank();
  for (const levels of Object.values(eb.kinds)) {
    for (const units of Object.values(levels)) {
      for (const u of units) add(u.text);
    }
  }
  lexicon = set;
  return set;
}

                                                                                                        
/** Chỉ nhận từ sai có âm tiết hợp lệ để tránh biến lỗi nhập thành từ rác. */
export function acceptErrorWord(w: string, known: Set<string> = knownSyllables()): boolean {
  return w.split(" ").every((s) => syllableOk(s) && known.has(wordKeyOf(s)));
}
