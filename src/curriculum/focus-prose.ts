   
                                                                            
                                                                        
   
import type { FocusRule } from "./focus";
import { mainOf, subOf } from "./progression";
import { wordCount } from "./text";
import { isAssessmentId } from "./spec";

const rule = (desc: string, check: FocusRule["check"], severity: FocusRule["severity"] = "error"): FocusRule => ({ desc, severity, check });

function c4(id: string): FocusRule[] {
  const main = mainOf(id);
  const out: FocusRule[] = [
    rule("C4 là câu/văn bản một dòng", (e) =>
      e.promptText.includes("\n") ? "không được xuống dòng ở Cấp 4" : null),
  ];
  if (main <= 3) {
    out.push(rule("C4-B1..B3 chưa dùng chữ số", (e) =>
      /\d/.test(e.promptText) ? "chưa được dùng chữ số trước bài hàng số C4-B4" : null));
  }
  if (main === 4) {
    out.push(rule("C4-B4 giới thiệu hàng phím số", (e) =>
      /\d/.test(e.promptText) ? null : "bài hàng số chưa có chữ số"));
  }
  return out;
}

function c5(id: string): FocusRule[] {
  const main = mainOf(id);
  if (main === 1) {
    return [rule("C5-B1 là đoạn văn liền mạch", (e) =>
      e.promptText.includes("\n") ? "đoạn văn liền mạch không được xuống dòng" : null)];
  }
  if (main === 2 || main === 3) {
    return [rule("bài luyện Enter có bố cục nhiều dòng", (e) =>
      e.promptText.includes("\n") ? null : "thiếu xuống dòng để luyện Enter")];
  }
  if (main === 5) {
    return [rule("C5-B5 xây dựng sức bền 100–160 từ", (e) => {
      const count = wordCount(e.promptText);
      return count >= 100 && count <= 160 ? null : `có ${count} từ, cần trong khoảng 100–160`;
    }, "warn")];
  }
  return [];
}

function c6(id: string): FocusRule[] {
  if (mainOf(id) === 1 && subOf(id) === 9) {
    const symbols = "@#%&*_+={}[]";
    return [rule("C6-B1 tổng hợp đủ 12 ký hiệu tầm vươn xa", (e) => {
      const missing = [...symbols].filter((symbol) => !e.promptText.includes(symbol));
      return missing.length ? `thiếu ký hiệu: ${missing.join(" ")}` : null;
    })];
  }
  if (mainOf(id) === 5) {
    return [rule("C6-B5 rèn sức bền 160–300 từ", (e) => {
      const count = wordCount(e.promptText);
      return count >= 160 && count <= 300 ? null : `có ${count} từ, cần trong khoảng 160–300`;
    }, "warn")];
  }
  return [];
}

/** Chọn bộ quy tắc nội dung đoạn văn theo bài và cấp độ trong lộ trình. */
export function proseRules(id: string): FocusRule[] {
  if (isAssessmentId(id)) return [];
  const level = Number(/^C(\d)-/.exec(id)?.[1] ?? 0);
  return level === 4 ? c4(id) : level === 5 ? c5(id) : level === 6 ? c6(id) : [];
}
