   
                                                    
                                                                      
                                                                                         
   
const TONES = "\u0300\u0301\u0309\u0303\u0323";

export const nfc = (s: string): string => s.normalize("NFC");

let segmenter: Intl.Segmenter | null = null;
/** Tách chuỗi theo grapheme để dấu kết hợp không bị tính thành ký tự riêng. */
export function graphemes(s: string): string[] {
  const t = nfc(s);
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    segmenter ??= new Intl.Segmenter("vi", { granularity: "grapheme" });
    return Array.from(segmenter.segment(t), (x) => x.segment);
  }
  return Array.from(t);
}
export const glen = (s: string): number => graphemes(s).length;

                                     
/** Bỏ dấu thanh và dấu cấu tạo để so sánh phần chữ gốc khi nhập tiếng Việt. */
export function stripMarks(s: string): string {
  return s
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .normalize("NFC");
}

                                                                                                                         
const CLUSTER = new RegExp(`(?:([oO])([${TONES}])([aAeE])|([uU])([${TONES}])([yY]))(?![\\u0302\\u031B\\u0306])`, "g");

                                                                                   
const canonCache = new Map<string, string>();
/** Chuẩn hóa chữ hoa, Unicode và dấu để so sánh các trạng thái nhập tương đương. */
export function canon(s: string): string {
  const cacheable = s.length <= 48;
  if (cacheable) {
    const hit = canonCache.get(s);
    if (hit !== undefined) return hit;
  }
  const out = s
    .normalize("NFD")
    .replace(CLUSTER, (_m, o1?: string, ot?: string, o2?: string, u1?: string, ut?: string, u2?: string) =>
      o1 ? `${o1}${o2}${ot}` : `${u1}${u2}${ut}`,
    )
    .normalize("NFC");
  if (cacheable) {
    if (canonCache.size > 20000) canonCache.clear();
    canonCache.set(s, out);
  }
  return out;
}

export const round2 = (x: number): number => Math.round((x + Number.EPSILON) * 100) / 100;
