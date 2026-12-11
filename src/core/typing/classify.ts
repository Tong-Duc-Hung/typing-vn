import { canon, stripMarks } from "./normalize";

export type ErrorCode = "E01" | "E02" | "E03" | "E04" | "E05" | "E06";

const ws = (x: string) => x.replace(/\s+/gu, "");

function isProperSubsequence(x: string, y: string): boolean {
  if (x === y) return false;
  let k = 0;
  for (const c of y) if (k < x.length && x[k] === c) k++;
  return k === x.length && x.length < y.length;
}

   
                                                                                                                    
                                                                                       
   
/** Phân loại khác biệt giữa từ mong đợi và từ đã gõ; trả null nếu hai từ tương đương. */
export function classify(aRaw: string, bRaw: string): ErrorCode | null {
  const a = canon(aRaw);
  const b = canon(bRaw);
  if (a === b) return null;
  const la = ws(a).toLowerCase();
  const lb = ws(b).toLowerCase();
  if (stripMarks(la) === stripMarks(lb) && la !== lb) return "E04";
  if (la === lb && ws(a) !== ws(b)) return "E05";
  if (ws(a) === ws(b)) return "E06";
  if (isProperSubsequence(b, a)) return "E01";
  if (isProperSubsequence(a, b)) return "E02";
  return "E03";
}
