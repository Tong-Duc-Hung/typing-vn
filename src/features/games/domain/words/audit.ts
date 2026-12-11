   
                                                                                                                     
                                                                                
   
import { isPlayableWord, LEVEL_BANDS, LEVEL_COUNT, type GameId } from "./engine";
import { buildBank, rawEntries, type BankEntry } from "./bank";
import { wordKeyOf } from "./profile";

export const MIN_WORDS = 1000;
export const MAX_WORDS_TOTAL = 2000;
                                                                                                                      
export const MIN_POOL: Record<GameId, number> = { DEFENSE: 120, SURVIVAL: 100 };
                                                                                                               
export const SYLLABLE_EXCEPTIONS = new Set(["khuỷu"]);

export interface AuditIssue {
  level: "error" | "warn";
  code: string;
  detail: string;
}

export interface AuditResult {
  total: number;
  rawTotal: number;
  issues: AuditIssue[];
  byTheme: Record<string, number>;
  byLen: Record<number, number>;
  bySyllables: Record<number, number>;
  pools: Record<GameId, { level: number; pool: number; meanLen: number; meanCx: number; meanKeys: number }[]>;
}

/** Kiểm tra độ phủ, trùng lặp và âm tiết bất thường trong kho từ game. */
export function auditBank(
  src?: { themes: Record<string, string> },
  opts: { syllableOk?: (s: string) => boolean; knownSyllable?: (s: string) => boolean } = {},
): AuditResult {
  const issues: AuditIssue[] = [];
  const raw = rawEntries(src);
  const seen = new Map<string, string>();
  for (const e of raw) {
    const k = wordKeyOf(e.text);
    if (seen.has(k)) issues.push({ level: "error", code: "DUP", detail: `"${e.text}" trùng với mục ở chủ đề ${seen.get(k)} (sau chuẩn hóa NFC/dấu thanh)` });
    else seen.set(k, e.theme);
    if (e.text !== e.text.normalize("NFC")) issues.push({ level: "error", code: "NOT_NFC", detail: `"${e.text}"` });
    if (e.text !== e.text.toLowerCase()) issues.push({ level: "error", code: "NOT_LOWER", detail: `"${e.text}"` });
    if (!isPlayableWord(e.text)) issues.push({ level: "error", code: "UNPLAYABLE", detail: `"${e.text}": chỉ chữ cái tiếng Việt, 1-3 tiếng, 2-13 ký tự` });
    if (opts.syllableOk) {
      for (const s of e.text.split(" ")) {
        if (!SYLLABLE_EXCEPTIONS.has(s) && !opts.syllableOk(s)) issues.push({ level: "error", code: "BAD_SYLLABLE", detail: `"${e.text}": tiếng "${s}" không hợp lệ (có thể sai chính tả hoặc từ nước ngoài)` });
        if (opts.knownSyllable && !opts.knownSyllable(s)) issues.push({ level: "warn", code: "UNSEEN_SYLLABLE", detail: `"${e.text}": tiếng "${s}" chưa xuất hiện trong văn bản của khóa học (cần người rà soát)` });
      }
    }
  }
  const bank = buildBank(src);
  if (bank.length < MIN_WORDS) issues.push({ level: "error", code: "TOO_FEW", detail: `${bank.length} < ${MIN_WORDS}` });
  if (bank.length > MAX_WORDS_TOTAL) issues.push({ level: "error", code: "TOO_MANY", detail: `${bank.length} > ${MAX_WORDS_TOTAL}` });

  const byTheme: Record<string, number> = {};
  const byLen: Record<number, number> = {};
  const bySyllables: Record<number, number> = {};
  for (const e of bank) {
    byTheme[e.theme] = (byTheme[e.theme] ?? 0) + 1;
    byLen[e.len] = (byLen[e.len] ?? 0) + 1;
    bySyllables[e.syllables] = (bySyllables[e.syllables] ?? 0) + 1;
  }
  const pools = { DEFENSE: [], SURVIVAL: [] } as AuditResult["pools"];
  for (const game of ["DEFENSE", "SURVIVAL"] as const) {
    for (let l = 0; l < LEVEL_COUNT; l++) {
      const b = LEVEL_BANDS[game][l];
      const pool: BankEntry[] = bank.filter((e) => e.len >= b.minLen && e.len <= b.maxLen && e.cx >= b.minCx && e.cx <= b.maxCx);
      const mean = (f: (e: BankEntry) => number) => (pool.length ? Math.round((pool.reduce((a, e) => a + f(e), 0) / pool.length) * 100) / 100 : 0);
      pools[game].push({ level: l + 1, pool: pool.length, meanLen: mean((e) => e.len), meanCx: mean((e) => e.cx), meanKeys: mean((e) => e.keys) });
      if (pool.length < MIN_POOL[game]) issues.push({ level: "error", code: "THIN_POOL", detail: `${game} màn ${l + 1}: chỉ ${pool.length} từ trong dải (< ${MIN_POOL[game]})` });
      if (l > 0) {
        const prev = pools[game][l - 1];
        const cur = pools[game][l];
        if (!(cur.meanLen > prev.meanLen && cur.meanCx > prev.meanCx)) issues.push({ level: "error", code: "NOT_INCREASING", detail: `${game}: màn ${l + 1} không khó hơn màn ${l}` });
      }
    }
  }
  return { total: bank.length, rawTotal: raw.length, issues, byTheme, byLen, bySyllables, pools };
}
