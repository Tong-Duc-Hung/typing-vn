   
                                                                       
                                                                               
   
import { glen, stripMarks } from "@/core/typing/normalize";

export const nfc = (s: string): string => s.normalize("NFC");
export const collapseSpaces = (s: string): string => nfc(s).replace(/[ \t\u00a0]+/g, " ").trim();

const EDGE = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu;
const BULLET = /^\s*(?:[-*+•]|\d{1,2}[.)])\s+/;

                                                                                       
/** Tách từ đã chuẩn hóa và loại dấu câu để so sánh nội dung ngôn ngữ. */
export function wordTokens(text: string): string[] {
  return nfc(text).toLowerCase().split(/\s+/u).map((word) => word.replace(EDGE, "")).filter(Boolean);
}

                                                                   
/** Tách token nhưng giữ nguyên dấu câu để các phép đo cấu trúc không mất dữ liệu. */
export function rawTokens(text: string): string[] {
  return nfc(text).split(/\s+/u).map((word) => word.replace(EDGE, "")).filter(Boolean);
}

                                                                                     
export const sentenceKey = (sentence: string): string => wordTokens(sentence).join(" ");

                                             
export const linesOf = (text: string): string[] => nfc(text).split("\n").map((line) => line.trim()).filter(Boolean);

                                               
/** Tách các đoạn không rỗng theo dòng trống sau khi chuẩn hóa xuống dòng. */
export function paragraphsOf(text: string): string[] {
  return nfc(text).split(/\n\s*\n/u).map((block) => block.trim()).filter(Boolean);
}

                                                                                    
/** Tách câu theo dấu kết thúc nhưng giữ dấu câu gắn với từng câu. */
export function sentencesOf(text: string): string[] {
  const out: string[] = [];
  for (const raw of linesOf(text)) {
    const line = raw.replace(BULLET, "");
    const parts = line.split(/(?<=[.?!]["')\]]?)\s+(?=[\p{Lu}\d"(\[])/u);
    for (const part of parts) {
      const sentence = part.trim();
      if (sentence) out.push(sentence);
    }
  }
  return out;
}

export const wordCount = (text: string): number => wordTokens(text).length;

                                                  
/** Kiểm tra câu có cấu trúc kết thúc hoàn chỉnh theo quy tắc nội dung khóa học. */
export function isFullSentence(sentence: string): boolean {
  const count = wordCount(sentence);
  return count >= 4 || (count >= 3 && /[.?!]["')\]]?$/u.test(sentence.trim()));
}

                                                                 
/** Tạo các cửa sổ n từ liên tiếp để phát hiện chuỗi nội dung trùng lặp. */
export function ngramsOf(words: string[], n: number): string[] {
  if (!Number.isInteger(n) || n <= 0) return [];
  const out: string[] = [];
  for (let i = 0; i + n <= words.length; i++) out.push(words.slice(i, i + n).join(" "));
  return out;
}

                                                                     
/** Tạo dạng so sánh bỏ dấu và dấu câu để phát hiện câu gần trùng. */
export function skeletonOf(sentence: string): string {
  const tokens = nfc(sentence).split(/\s+/u).filter(Boolean);
  const out: string[] = [];
  for (let i = 0; i < tokens.length; i++) {
    const core = tokens[i].replace(EDGE, "");
    if (!core) continue;
    if (/@/u.test(core)) {
      if (out[out.length - 1] !== "<E>") out.push("<E>");
      continue;
    }
    if (/\d/u.test(core)) {
      if (out[out.length - 1] !== "<#>") out.push("<#>");
      continue;
    }
    const capitalized = /^\p{Lu}/u.test(core) && core !== core.toUpperCase();
    const nextCapitalized = i + 1 < tokens.length && /^\p{Lu}/u.test(tokens[i + 1].replace(EDGE, ""));
    if (capitalized && (i > 0 || nextCapitalized)) {
      if (out[out.length - 1] !== "<N>") out.push("<N>");
      continue;
    }
    out.push(core.toLowerCase());
  }
  return out.join(" ");
}

                                                  
/** Tính số chỉnh sửa tối thiểu giữa hai chuỗi từ bằng quy hoạch động. */
export function editDistance(a: string[], b: string[]): number {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length];
}

                                                  
/** Đo độ giống nhau của hai đoạn theo khoảng cách chỉnh sửa đã chuẩn hóa. */
export function wordSimilarity(a: string[], b: string[]): number {
  const length = Math.max(a.length, b.length);
  return length === 0 ? 1 : 1 - editDistance(a, b) / length;
}

/** Tính tỷ lệ giao trên hợp để đo mức tương đồng giữa hai tập từ. */
export function jaccardSets<T>(a: Set<T>, b: Set<T>): number {
  const union = new Set([...a, ...b]).size;
  if (union === 0) return 1;
  let intersection = 0;
  for (const value of a) if (b.has(value)) intersection++;
  return intersection / union;
}

                                              
/** Đo phần giao so với tập nhỏ hơn để phát hiện một đoạn nằm trong đoạn khác. */
export function overlapCoefficient<T>(a: Set<T>, b: Set<T>): number {
  const denominator = Math.min(a.size, b.size);
  if (denominator === 0) return 0;
  let intersection = 0;
  for (const value of a) if (b.has(value)) intersection++;
  return intersection / denominator;
}

export interface Metrics {
  chars: number;
  words: number;
  avgWordLen: number;
  toneDensity: number;
  upper: number;
  digits: number;
  symbols: number;
  complexity: number;
  sustain: number;
  difficulty: number;
}

                                                                                       
/** Trích số liệu cấu trúc và độ dài để so sánh mức độ của các bài đọc. */
export function metricsOf(text: string): Metrics {
  const normalized = nfc(text);
  const chars = glen(normalized);
  const words = wordTokens(normalized);
  const denominator = Math.max(chars, 1);
  const perHundred = (count: number) => (count / denominator) * 100;
  const upperCount = [...normalized].filter((c) => /\p{Lu}/u.test(c)).length;
  const digitCount = [...normalized].filter((c) => /\p{N}/u.test(c)).length;
  const symbolCount = [...normalized].filter((c) => /[^\p{L}\p{N}\s]/u.test(c)).length;
  const toneWords = words.filter((word) => /[\u0300\u0301\u0309\u0303\u0323]/u.test(word.normalize("NFD"))).length;
  const avgWordLen = words.length ? words.reduce((sum, word) => sum + glen(word), 0) / words.length : 0;
  const toneDensity = words.length ? toneWords / words.length : 0;
  const upper = perHundred(upperCount);
  const digits = perHundred(digitCount);
  const symbols = perHundred(symbolCount);
  const accented = perHundred([...normalized].filter((c) => /\p{L}/u.test(c) && stripMarks(c) !== c).length);
  const complexity = upper * 0.12 + digits * 0.28 + symbols * 0.45 + accented * 0.08 + toneDensity * 2 + Math.max(0, avgWordLen - 3) * 0.25;
  const lines = linesOf(normalized);
  const sentenceCount = Math.max(1, sentencesOf(normalized).length);
  const sustain = Math.log2(1 + chars / 40) * 1.5 + Math.max(0, lines.length - 1) * 0.25 + Math.log2(1 + words.length / sentenceCount) * 0.5;
  return { chars, words: words.length, avgWordLen, toneDensity, upper, digits, symbols, complexity, sustain, difficulty: complexity + sustain };
}
