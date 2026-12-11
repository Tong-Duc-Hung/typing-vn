   
                                                                                                               
                                                                                                                
                      
   
import { BASE_WORDS } from "../src/features/games/domain/words/bank";
import { createWordSession, normalizeErrorWords, LEVEL_BANDS, type Difficulty, type GameId } from "../src/features/games/domain/words/engine";
import { wordKeyOf } from "../src/features/games/domain/words/profile";

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const syl = [...new Set(BASE_WORDS.flatMap((w) => w.word.split(" ")))].sort((a, b) => a.localeCompare(b, "vi"));
const r0 = rng(12345);
const picked = [...syl].sort(() => r0() - 0.5).slice(0, 300);
const errors = normalizeErrorWords(picked.map((w, i) => ({ word: w, count: Math.max(1, Math.round(80 / (i + 1))) })));

const N = 60, RUNS = 20;
console.log(`Lịch sử lỗi giả lập: ${errors.length} từ đơn (đếm kiểu Zipf). Mỗi ô: ${RUNS} lượt × ${N} từ.\n`);
console.log("| Game | Độ khó | Màn | Dải độ dài | Độ dài TB | Phức tạp TB | Số phím TB | % từ lỗi | Từ trùng |");
console.log("|---|---|---:|---|---:|---:|---:|---:|---:|");
for (const game of ["DEFENSE", "SURVIVAL"] as GameId[]) for (const d of ["EASY", "NORMAL", "HARD"] as Difficulty[]) for (let l = 0; l < 5; l++) {
  let len = 0, cx = 0, keys = 0, e = 0, n = 0, dup = 0;
  for (let k = 0; k < RUNS; k++) {
    const s = createWordSession({ game, difficulty: d, level: l, errors: d === "EASY" ? [] : errors, rng: rng(k + 1) });
    const seen = new Set<string>();
    for (let i = 0; i < N; i++) {
      const p = s.next();
      len += p.len; cx += p.cx; keys += p.keys; n++;
      if (p.source === "ERROR") e++;
      const key = wordKeyOf(p.word);
      if (seen.has(key)) dup++; else seen.add(key);
    }
  }
  const b = LEVEL_BANDS[game][l];
  console.log(`| ${game} | ${d} | ${l + 1} | ${b.minLen}–${b.maxLen} | ${(len / n).toFixed(2)} | ${(cx / n).toFixed(1)} | ${(keys / n).toFixed(1)} | ${((e / n) * 100).toFixed(0)}% | ${dup} |`);
}
