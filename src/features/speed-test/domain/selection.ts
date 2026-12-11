   
                                                                                                    
                                                                                                                
   
import { CONTENT_MAX_RATIO, EXAM_CONFIG, clampLevel, requiredContentChars, type ExamKind } from "./config";
import { glen } from "@/core/typing/normalize";

export interface BankUnit { id: string; text: string }
export interface ExamBank {
  version: string;
  paragraphSeparator: string;
  kinds: Record<ExamKind, Record<string, BankUnit[]>>;
}
export interface ComposedExam { ids: string[]; text: string; chars: number }

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const sameSet = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");

/** Lấy các mục đề ở cấp độ đã chặn trong ngân hàng tương ứng loại bài. */
export function unitsFor(bank: ExamBank, kind: ExamKind, level: number): BankUnit[] {
  return bank.kinds[kind]?.[String(clampLevel(level))] ?? [];
}

/** Ghép mục đề; bài tốc độ loại từ trùng, còn bài văn bản giữ nguyên đoạn. */
export function joinUnits(kind: ExamKind, units: BankUnit[]): string {
  if (kind === "speed") {
    const seen = new Set<string>();
    const words = units.flatMap((unit) => unit.text.trim().split(/\s+/u)).filter(Boolean);
    return words.filter((word) => {
      const key = word.normalize("NFC").toLocaleLowerCase("vi");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).join(EXAM_CONFIG[kind].joiner);
  }
  return units.map((u) => u.text).join(EXAM_CONFIG[kind].joiner);
}

                                                                                                                                       
/** Tái dựng đề từ ID đã ký; trả null nếu ID trùng hoặc không thuộc ngân hàng cấp độ. */
export function textFromIds(bank: ExamBank, kind: ExamKind, level: number, ids: string[]): string | null {
  const pool = new Map(unitsFor(bank, kind, level).map((u) => [u.id, u]));
  if (new Set(ids).size !== ids.length) return null;
  const picked: BankUnit[] = [];
  for (const id of ids) {
    const u = pool.get(id);
    if (!u) return null;
    picked.push(u);
  }
  return joinUnits(kind, picked);
}

                                                                                    
const lenCache = new Map<string, number>();
const unitLen = (text: string) => {
  let n = lenCache.get(text);
  if (n === undefined) {
    if (lenCache.size >= 5000) lenCache.clear();
    lenCache.set(text, (n = glen(text)));
  }
  return n;
};
export const composedLength = (kind: ExamKind, units: BankUnit[]) =>
  unitLen(joinUnits(kind, units));

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function greedy(kind: ExamKind, order: BankUnit[], need: number): BankUnit[] {
  const out: BankUnit[] = [];
  const unitCap = kind === "text" ? 5 : Number.POSITIVE_INFINITY;
  for (const u of order) {
    if (out.length >= unitCap) break;
    out.push(u);
    if (composedLength(kind, out) >= need) break;
  }
  return kind === "text" ? out.slice(0, 5) : out;
}

   
                                                                                                                 
                                                                                                                                     
   
/** Ghép đề đủ độ dài và ưu tiên tránh lặp ID gần đây trong giới hạn ngân hàng. */
export function composeExam(bank: ExamBank, kind: ExamKind, level: number, rand: () => number = Math.random, avoidIds: string[] = [], durationMs?: number): ComposedExam {
  const pool = unitsFor(bank, kind, level);
  if (!pool.length) throw new Error(`Ngân hàng đề trống: ${kind} cấp ${level}`);
  const need = requiredContentChars(kind, level, durationMs);
                                                                                                                                        
  const longest = Math.max(...pool.map((u) => composedLength(kind, [u])));
  const cap = Math.max(Math.ceil(need * CONTENT_MAX_RATIO), need + longest);
  const tiers: Array<(ids: string[], len: number) => boolean> = [
    (ids, len) => len <= cap && !ids.some((id) => avoidIds.includes(id)),
    (ids, len) => len <= cap && !sameSet(ids, avoidIds),
    (ids) => !sameSet(ids, avoidIds),
    () => true,
  ];
  const fresh = pool.filter((u) => !avoidIds.includes(u.id));
  const maxUnits = kind === "text" ? 5 : pool.length;
  for (const [tier, ok] of tiers.entries()) {
    for (let attempt = 0; attempt < 120; attempt++) {
                                                                                                                    
      const order = tier <= 1 ? [...shuffle(fresh, rand), ...shuffle(pool.filter((u) => avoidIds.includes(u.id)), rand)] : shuffle(pool, rand);
      const units = greedy(kind, order, need).slice(0, maxUnits);
      const chars = composedLength(kind, units);
      if (chars < need) continue;
      const ids = units.map((u) => u.id);
      if (ok(ids, chars)) return { ids, text: joinUnits(kind, units), chars };
    }
  }
                                                          
  const units = pool.slice(0, maxUnits);
  const chars = composedLength(kind, units);
  if (chars < need) throw new Error(`Ngân hàng nội dung không đủ độ dài tối thiểu: ${kind} cấp ${level}`);
  return { ids: units.map((u) => u.id), text: joinUnits(kind, units), chars };
}

export { same as sameIds };
