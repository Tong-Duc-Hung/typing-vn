   
                                             
                                                                            
                                                
   
import { allSlots, isAssessmentId, lastExerciseIdOfLevel } from "./spec";

export type Tone = "ngang" | "sac" | "huyen" | "hoi" | "nga" | "nang";

const ORDER = new Map<string, number>(allSlots().map((slot, index) => [slot.id, index]));

                                                                           
/** Trả thứ tự lộ trình; bài đánh giá được đặt ngay sau bài cuối cùng của cấp. */
export function orderOf(id: string): number {
  const assessment = /^C([1-6])-AS(?:-V\d+)?$/.exec(id);
  if (assessment) return ORDER.get(lastExerciseIdOfLevel(Number(assessment[1])))! + 0.5;
  const order = ORDER.get(id);
  if (order === undefined) throw new Error(`Mã bài không tồn tại trong lộ trình: ${id}`);
  return order;
}

export const levelOf = (id: string): number => Number(/^C(\d)-/.exec(id)?.[1] ?? 0);
export const mainOf = (id: string): number => Number(/^C\d-B(\d)-/.exec(id)?.[1] ?? 0);
export const subOf = (id: string): number => Number(/^C\d-B\d-(\d\d)$/.exec(id)?.[1] ?? 0);

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const PUNCTUATION = ".,;:?!\"()'-/";
const ADVANCED_SYMBOLS = "@#%&*_+={}[]";

                                                                                
/** Trả tập chữ cái đã được giới thiệu đến bài có mã tương ứng. */
export function allowedBaseChars(id: string): Set<string> {
  const level = levelOf(id);
  const main = isAssessmentId(id) ? 5 : mainOf(id);
  const out = new Set<string>();
  const add = (value: string) => { for (const char of value) out.add(char); };

  if (level === 1) {
    add("asdfghjkl; ");
  } else if (level === 2) {
    add(`${LETTERS} ;,./ `);
    if (main >= 5) add("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  } else if (level === 3) {
    add(`${LETTERS} `);
  } else if (level === 4) {
    add(`${LETTERS} ABCDEFGHIJKLMNOPQRSTUVWXYZ${PUNCTUATION}`);
    if (main >= 4) add("0123456789");
  } else if (level === 5) {
    add(`${LETTERS} ABCDEFGHIJKLMNOPQRSTUVWXYZ${PUNCTUATION}0123456789\n`);
  } else if (level === 6) {
    add(`${LETTERS} ABCDEFGHIJKLMNOPQRSTUVWXYZ${PUNCTUATION}0123456789${ADVANCED_SYMBOLS}\n`);
  }

  return out;
}

                                                                     
/** Trả các thanh điệu đã được giới thiệu đến bài để kiểm tra nội dung. */
export function allowedTones(id: string): Set<Tone> {
  const out = new Set<Tone>(["ngang"]);
  if (levelOf(id) < 3 || (levelOf(id) === 3 && mainOf(id) === 1)) return out;
  return new Set<Tone>(["ngang", "sac", "huyen", "hoi", "nga", "nang"]);
}

/** Trả các dấu cấu tạo chữ đã được giới thiệu, tách riêng với thanh điệu. */
export function allowedMarks(id: string): Set<string> {
  return levelOf(id) >= 3 ? new Set(["ă", "â", "ê", "ô", "ơ", "ư", "đ"]) : new Set();
}

export type MultilinePolicy = "forbidden" | "optional" | "required";

                                                                                       
/** Xác định bài cấm, cho phép hoặc bắt buộc có xuống dòng theo tiến trình học. */
export function multilinePolicy(id: string): MultilinePolicy {
  const level = levelOf(id);
  const main = mainOf(id);
  if (isAssessmentId(id)) return level >= 5 ? "optional" : "forbidden";
  if (level <= 4) return "forbidden";
  if (level === 5) return main === 1 ? "forbidden" : main <= 3 ? "required" : "optional";
  return "optional";
}

export const isMultiline = (id: string): boolean => multilinePolicy(id) === "required";

                                                             
/** Liệt kê ký tự mới của bài để kiểm tra nội dung không vượt trước chương trình. */
export function newlyIntroduced(id: string): string[] {
  const level = levelOf(id);
  const main = mainOf(id);
  const sub = subOf(id);
  if (id === "C1-B1-01") return ["Space", "hàng cơ sở"];
  if (level === 2 && main === 5 && sub === 1) return ["Shift đối tay"];
  if (id === "C3-B1-01") return ["7 chữ đặc thù, thanh ngang"];
  if (id === "C3-B2-01") return ["5 dấu thanh"];
  if (id === "C4-B4-01") return ["hàng số"];
  if (id === "C5-B2-01") return ["Enter"];
  if (id === "C6-B1-01") return ["@ # % & * _ + = [ ] { }"];
  return [];
}
