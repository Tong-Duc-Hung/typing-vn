import { glen, graphemes, stripMarks } from "@/core/typing/normalize";
import { sha256 } from "./rng";
import type { ExerciseContent } from "./types";
import { invalidSyllables, marksOf, toneOf } from "./syllable";
import { allowedBaseChars, allowedMarks, allowedTones, levelOf, multilinePolicy } from "./progression";
import { focusFindings } from "./focus";
import { isAssessmentId, isAssessmentVariantId } from "./spec";

export const LENGTH_RANGE: Record<number, [number, number]> = { 1: [80, 110], 2: [80, 140], 3: [130, 190], 4: [80, 250], 5: [300, 650], 6: [300, 1500] };
                                                                                                     
export const ASSESS_RANGE: Record<number, [number, number]> = { 1: [80, 130], 2: [96, 156], 3: [180, 240], 4: [160, 260], 5: [240, 390], 6: [360, 585] };

export const normalizeForHash = (s: string): string => s.normalize("NFC").trim().replace(/[ \t]+/g, " ");
export const hashOf = (e: Pick<ExerciseContent, "promptText">): string =>
  sha256(normalizeForHash(e.promptText));

export interface Report {
  errors: string[];
  warnings: string[];
}

const BAD_CHARS = /[\p{Cc}​-‍⁠﻿]/u;
export const unaccent = (s: string): string => stripMarks(s.normalize("NFC"));

                                                                                     
/** Tìm ký tự xuất hiện trước thời điểm được giới thiệu trong lộ trình. */
export function prematureChars(id: string, text: string): string[] {
  const base = allowedBaseChars(id);
  const tones = allowedTones(id);
  const marks = allowedMarks(id);
  const lv = levelOf(id);
  const bad = new Set<string>();
  for (const ch of graphemes(text)) {
    if (base.has(ch)) continue;
    if (lv <= 2 || ch === "\n") { bad.add(ch); continue; }
    const lower = ch.toLowerCase();
    const isUpper = lower !== ch;
    if (isUpper && lv < 4) { bad.add(ch); continue; }
    if (!/^[a-z]$/.test(stripMarks(lower))) { bad.add(ch); continue; }
    if (lv === 3 && lower === stripMarks(lower) && !isUpper) continue;
    const t = toneOf(lower);
    if (!tones.has(t as never)) { bad.add(`${ch}(thanh ${t})`); continue; }
    const mk = marksOf(lower);
    if (mk.some((m) => !marks.has(m))) bad.add(`${ch}(chữ ${mk.join("")})`);
  }
  return [...bad];
}

export interface ValidateOptions {
                                                                  
  multiline?: (id: string) => boolean;
                                                                                         
  strict?: boolean;
}

                                                                                                 
/** Kiểm tra độ dài, ký tự, cấu trúc và chính sách xuống dòng của ngân hàng bài. */
export function validate(items: ExerciseContent[], opts: ValidateOptions = {}): Report {
  const strict = opts.strict ?? true;
  const errors: string[] = [];
  const warnings: string[] = [];
  const hashes = new Map<string, string>();
  const versions = new Set(items.map((e) => e.contentVersion));
  if (versions.size > 1) errors.push(`*: nhiều contentVersion trong cùng một bản phát hành: ${[...versions].join(", ")}`);
  for (const e of items) {
    const where = e.id;
    if (!/^C[1-6]-(B\d+-\d{2}|AS(?:-V\d+)?)$/.test(e.id)) errors.push(`${where}: mã bài sai định dạng`);
    if (e.locale !== "vi-VN") errors.push(`${where}: locale`);
    if (!e.title?.trim()) errors.push(`${where}: thiếu tiêu đề`);
    if (!Array.isArray(e.objectives) || e.objectives.length === 0 || e.objectives.some((o) => !o?.trim())) errors.push(`${where}: thiếu mục tiêu bài`);
    if (hashOf(e) !== e.contentHash) errors.push(`${where}: contentHash không khớp`);
    const dupOf = hashes.get(e.contentHash);
    if (dupOf) errors.push(`${where}: trùng hash với ${dupOf}`);
    else hashes.set(e.contentHash, e.id);
    const t = e.promptText;
    if (t !== t.normalize("NFC")) errors.push(`${where}: không phải NFC`);
    if (BAD_CHARS.test(t.replace(/\n/g, ""))) errors.push(`${where}: có ký tự điều khiển/zero-width`);
    if (t !== t.trim()) errors.push(`${where}: khoảng trắng đầu/cuối`);
    if (/ {2,}/.test(t)) errors.push(`${where}: nhiều dấu cách liên tiếp`);
    if (/\n{3,}/.test(t)) errors.push(`${where}: quá hai dòng trống liên tiếp`);
    if (!t) errors.push(`${where}: văn bản rỗng`);
    const allowed = new Set([...e.allowedChars]);
    const outside = [...new Set([...t].filter((c) => c !== "\n" && !allowed.has(c)))];
    if (outside.length) errors.push(`${where}: ký tự ngoài tập cho phép: ${outside.join("")}`);
    const L = glen(t);
    if (L !== e.estimatedCharacters) errors.push(`${where}: estimatedCharacters sai`);
    const [lo, hi] = isAssessmentId(e.id) ? ASSESS_RANGE[levelOf(e.id)] : LENGTH_RANGE[levelOf(e.id)];
    const isVariant = isAssessmentVariantId(e.id);
    if (L < lo) errors.push(`${where}: độ dài ${L} thấp hơn mức tối thiểu ${lo}`);
    // Bài biến thể lấy thời lượng theo độ dài thực tế nên không áp dụng giới hạn trên cố định.
    else if (!isVariant && L > hi) errors.push(`${where}: độ dài ${L} vượt mức tối đa ${hi}`);
    if (/[ \t]+$/m.test(t)) errors.push(`${where}: khoảng trắng cuối dòng`);
    if (!strict) continue;

    const policy = opts.multiline ? (opts.multiline(e.id) ? "required" : multilinePolicy(e.id)) : multilinePolicy(e.id);
    if (policy === "forbidden" && /\n/.test(t)) errors.push(`${where}: bài không được có xuống dòng`);
    if (policy === "required" && !t.includes("\n")) errors.push(`${where}: bài nhiều dòng nhưng không có xuống dòng`);
    if (e.accentedSource !== undefined && unaccent(e.accentedSource) !== t) errors.push(`${where}: bản bỏ dấu không khớp nguồn có dấu`);
    const pre = prematureChars(e.id, t);
    if (pre.length) errors.push(`${where}: dùng ký tự/kỹ năng chưa được giới thiệu: ${pre.slice(0, 8).join(" ")}`);
    if (levelOf(e.id) === 3) {
      const bad = invalidSyllables(e.accentedSource ?? t);
      if (bad.length) errors.push(`${where}: âm tiết không hợp lệ: ${[...new Set(bad)].slice(0, 6).join(", ")}`);
    }
    for (const f of focusFindings(e)) (f.severity === "error" ? errors : warnings).push(`${where}: ${f.message}`);
  }
  return { errors, warnings };
}

                                                          
/** Đếm độ phủ chữ ở cấp 1 và chỉ ra ký tự còn thiếu trong bài học hoặc đánh giá. */
export function c1Coverage(items: ExerciseContent[]): { counts: Record<string, number>; missing: string[]; assessmentMissing: string[] } {
  const keys = "asdfghjkl;".split("");
  const counts: Record<string, number> = Object.fromEntries(keys.map((k) => [k, 0]));
  const asCounts: Record<string, number> = Object.fromEntries(keys.map((k) => [k, 0]));
  for (const e of items) {
    if (levelOf(e.id) !== 1 || e.kind !== "TEXT") continue;
    for (const c of e.promptText) {
      if (isAssessmentId(e.id)) asCounts[c] !== undefined && asCounts[c]++;
      else if (counts[c] !== undefined) counts[c]++;
    }
  }
  return { counts, missing: keys.filter((k) => counts[k] < 30), assessmentMissing: keys.filter((k) => asCounts[k] < 3) };
}
