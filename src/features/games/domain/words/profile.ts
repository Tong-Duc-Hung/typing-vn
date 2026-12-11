   
                                                                                                              
                                                                                                           
                              
   
import { canon, stripMarks } from "@/core/typing/normalize";

const TONE_MARKS = /[\u0300\u0301\u0309\u0303\u0323]/g;
const HAS_TONE = /[\u0300\u0301\u0309\u0303\u0323]/;
                                                                                                    
const MODIFIED = new Set(["ă", "â", "ê", "ô", "ơ", "ư", "đ"]);
                                                                                           
const CLUSTERS = ["ngh", "ng", "nh", "ph", "th", "tr", "ch", "kh", "gh", "gi", "qu"];

export const normalizeWord = (s: string): string => s.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

                                                                                                         
export const wordKeyOf = (s: string): string => canon(normalizeWord(s));

                                                                               
export const baseKey = (s: string): string => stripMarks(normalizeWord(s));

export interface WordProfile {
                                      
  word: string;
                                                            
  len: number;
                            
  syllables: number;
                                                 
  marks: number;
                                                            
  tones: number;
                                                                                                       
  keys: number;
                                                                           
  cx: number;
}

   
                                                                           
                                                                                                           
                                                                                                                             
                                                                                                            
                                                                                                    
   
/** Tạo đặc trưng độ dài, âm tiết và dấu để chọn từ phù hợp với màn chơi. */
export function profileWord(raw: string): WordProfile {
  const word = normalizeWord(raw);
  const sylls = word.split(" ").filter(Boolean);
  let marks = 0;
  let tones = 0;
  let clusters = 0;
  for (const s of sylls) {
    if (HAS_TONE.test(s.normalize("NFD"))) tones++;
    for (const ch of s) {
      const base = ch.normalize("NFD").replace(TONE_MARKS, "").normalize("NFC");
      if (MODIFIED.has(base)) marks++;
    }
    const b = baseKey(s);
    for (let i = 0; i < b.length; ) {
      const c = CLUSTERS.find((k) => b.startsWith(k, i));
      if (c) {
        clusters++;
        i += c.length;
      } else i++;
    }
  }
  const letters = [...word.replace(/ /g, "")].length;
  const spaces = Math.max(0, sylls.length - 1);
  const keys = letters + marks + tones + spaces;
  const cx = Math.round((keys + 0.5 * marks + 0.5 * tones + 0.5 * clusters) * 10) / 10;
  return { word, len: letters + spaces, syllables: sylls.length, marks, tones, keys, cx };
}

export type MatchState = "ok" | "complete" | "pending" | "bad";
export interface MatchResult {
  state: MatchState;
                                                                           
  prog: number;
}

   
                                                                                                          
                                                                        
                                                                                                      
                                                                                              
                                                                                               
                                                                                       
                                                      
   
/** So khớp đầu vào IME theo chữ gốc để trạng thái dấu trung gian chưa thành lỗi. */
export function matchTyped(target: string, typedRaw: string): MatchResult {
  let typed = typedRaw.normalize("NFC").toLowerCase().replace(/\s+/g, " ").replace(/^ /, "");
  const tb = baseKey(target);
                                                                                                                       
  if (typed.endsWith(" ")) {
    const core = typed.replace(/ +$/, "");
    typed = tb[stripMarks(core).length] === " " ? core + " " : core;
  }
  const yb = stripMarks(typed);
  if (!yb) return { state: "ok", prog: 0 };
  if (!tb.startsWith(yb)) {
    let m = 0;
    while (m < yb.length && m < tb.length && yb[m] === tb[m]) m++;
    return { state: "bad", prog: m };
  }
  if (yb.length < tb.length) return { state: "ok", prog: yb.length };
  return { state: canon(typed) === canon(normalizeWord(target)) ? "complete" : "pending", prog: yb.length };
}

                                                                                                                  
export const initialOf = (w: string): string => baseKey(w)[0] ?? "";
