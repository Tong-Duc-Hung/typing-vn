   
                                                                            
                                                               
   
import type { ExerciseContent } from "./types";
import { levelOf, mainOf, subOf } from "./progression";
import { LEVELS } from "./spec";
import { toneOf } from "./syllable";
import { wordTokens } from "./text";
import { proseRules } from "./focus-prose";

export interface FocusRule {
  desc: string;
  severity: "error" | "warn";
  check: (exercise: ExerciseContent) => string | null;
}
export interface FocusFinding { severity: "error" | "warn"; message: string }

const rule = (desc: string, check: FocusRule["check"], severity: FocusRule["severity"] = "error"): FocusRule => ({ desc, severity, check });
const norm = (word: string) => word.normalize("NFC");

function metadataRules(exercise: ExerciseContent): FocusRule[] {
  const level = levelOf(exercise.id);
  const main = mainOf(exercise.id);
  const mainSpec = LEVELS[level - 1]?.mains[main - 1];
  if (!mainSpec) return [];
  const expectedPrefix = `${mainSpec.title}: `;
  return [
    rule("tiêu đề bài bắt đầu bằng đúng tên bài lớn trong lộ trình", (e) =>
      e.title.startsWith(expectedPrefix) ? null : `tiêu đề phải bắt đầu bằng "${expectedPrefix}"`),
    rule("mục tiêu đầu tiên khớp tiêu điểm trong tiêu đề", (e) => {
      const focus = e.title.startsWith(expectedPrefix) ? e.title.slice(expectedPrefix.length) : "";
      return focus && e.objectives[0] === focus ? null : "objectives[0] không khớp phần tiêu điểm trong title";
    }),
    rule("structured chỉ nhận giá trị boolean", (e) =>
      e.structured === undefined || typeof e.structured === "boolean" ? null : "structured không phải boolean"),
  ];
}

function c3Rules(exercise: ExerciseContent): FocusRule[] {
  const main = mainOf(exercise.id);
  const sub = subOf(exercise.id);
  const tokens = wordTokens(exercise.promptText).map(norm);
  const out: FocusRule[] = [];

  if (main === 1) {
    out.push(rule("C3-B1 chỉ dùng thanh ngang", () => {
      const marked = tokens.filter((word) => toneOf(word) !== "ngang");
      return marked.length ? `có âm tiết mang dấu thanh: ${marked.slice(0, 5).join(", ")}` : null;
    }));
    const targetBySub = [
      ["â"], ["ê"], ["ô"], ["đ"], ["ă"], ["ơ"], ["ư"], ["ươ"],
      ["ă", "â", "ê", "ô", "ơ", "ư", "đ"],
    ];
    const targets = targetBySub[sub - 1];
    if (targets) out.push(rule(`nội dung có trọng tâm ${targets.join("/")}`, () => {
      const missing = targets.filter((target) => !exercise.promptText.normalize("NFC").includes(target));
      return missing.length ? `không thấy trọng tâm ${missing.join("/")}` : null;
    }));
  }

  if (main === 2 && sub <= 5) {
    const tones = ["sac", "huyen", "hoi", "nga", "nang"];
    const expected = tones[sub - 1];
    out.push(rule(`có âm tiết mang dấu thanh ${expected}`, () =>
      tokens.some((word) => toneOf(word) === expected) ? null : `không thấy dấu thanh ${expected}`, "warn"));
  }

  if (main === 3) {
    const focusLetters = [
      ["â", "ê", "ô"],
      ["đ"],
      ["ă", "ơ", "ư"],
      ["ươ"],
    ][sub - 1];
    if (focusLetters) out.push(rule(`nội dung có chữ trọng tâm ${focusLetters.join("/")}`, () => {
      const missing = focusLetters.filter((letter) => !exercise.promptText.normalize("NFC").includes(letter));
      return missing.length ? `không thấy chữ ${missing.join("/")}` : null;
    }, "warn"));
  }

  if (main === 4) {
    out.push(rule("bài xử lý chuỗi tiếng Việt có nội dung", (e) =>
      wordTokens(e.promptText).length >= 12 ? null : "quá ít âm tiết để luyện chuỗi đa phím"));
  }

  return out;
}

function focusRules(exercise: ExerciseContent): FocusRule[] {
  const level = levelOf(exercise.id);
  if (level === 3) return c3Rules(exercise);
  if (level >= 4) return proseRules(exercise.id);
  if (level === 2 && mainOf(exercise.id) === 5) {
    return [rule("bài Shift đối tay có chữ hoa", (e) =>
      /\p{Lu}/u.test(e.promptText) ? null : "không có chữ hoa để luyện Shift")];
  }
  return [];
}

/** Đối chiếu bài tập với trọng tâm kỹ năng và trả các sai lệch cần biên tập. */
export function focusFindings(exercise: ExerciseContent): FocusFinding[] {
  if (exercise.kind !== "TEXT") return [];
  const rules = [...metadataRules(exercise), ...focusRules(exercise)];
  const out: FocusFinding[] = [];
  for (const current of rules) {
    const message = current.check(exercise);
    if (message) out.push({ severity: current.severity, message });
  }
  return out;
}
