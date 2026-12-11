                                                                                                                               
const TONE_MARKS: Record<string, string> = { "\u0300": "huyen", "\u0301": "sac", "\u0309": "hoi", "\u0303": "nga", "\u0323": "nang" };

/** Tách phần chữ và thanh điệu để áp dụng quy tắc âm tiết tiếng Việt. */
export function splitTone(syl: string): { base: string; tone: "ngang" | "sac" | "huyen" | "hoi" | "nga" | "nang" } {
  let tone: "ngang" | "sac" | "huyen" | "hoi" | "nga" | "nang" = "ngang";
  const nfd = syl.normalize("NFD").replace(/[\u0300\u0301\u0309\u0303\u0323]/g, (m) => {
    tone = TONE_MARKS[m] as typeof tone;
    return "";
  });
  return { base: nfd.normalize("NFC").toLowerCase(), tone };
}

const NUCLEI = ["uyê", "oeo", "uyu", "uya", "iêu", "yêu", "ươi", "ươu", "uôi", "oai", "oay", "uây", "uai", "uay", "uyê", "ieu", "iê", "yê", "ua", "uô", "ưa", "ươ", "ai", "ao", "au", "ay", "âu", "ây", "eo", "êu", "iu", "oi", "ôi", "ơi", "ui", "ưi", "ưu", "oa", "oă", "oe", "uê", "uy", "uơ", "uâ", "ia", "a", "ă", "â", "e", "ê", "i", "y", "o", "ô", "ơ", "u", "ư"].sort((a, b) => b.length - a.length);
const GLIDE_END = /(i|y|o|u)$/;
const INITIALS = ["ngh", "ng", "nh", "ph", "th", "tr", "ch", "kh", "gh", "gi", "qu", "b", "c", "d", "đ", "g", "h", "k", "l", "m", "n", "p", "r", "s", "t", "v", "x", ""];
const FINALS = ["ng", "nh", "ch", "c", "m", "n", "p", "t", ""];

function initialOk(init: string, nuc: string): boolean {
  const first = nuc[0];
  const front = /^(i|e|ê|y|iê|yê|ia|ieu|iêu|iu)/.test(nuc);
  if (init === "k") return front;
  if (init === "c") return !front;
  if (init === "gh" || init === "ngh") return front;
  if (init === "g" || init === "ng") return !front;
  if (init === "qu") return first !== "u" && first !== "o";
  return true;
}
function finalOk(nuc: string, fin: string, tone: string): boolean {
  if (fin === "") return true;
  if (GLIDE_END.test(nuc) && nuc.length > 1 && !/^(ia|ua|ưa|uê|uy|uyê|iê|yê|uô|ươ|uâ|oa|oă|oe|uơ)$/.test(nuc)) return false;                                      
  if (nuc === "ia" || nuc === "ua" || nuc === "ưa") return false;
  if ((fin === "c" || fin === "ch" || fin === "p" || fin === "t") && tone !== "sac" && tone !== "nang") return false;
  if (fin === "ch") return /^(a|ê|i|oa|uê|uy)$/.test(nuc) && nuc !== "uy";
  if (fin === "nh") return /^(a|ê|i|y|oa|uê|uy)$/.test(nuc);
  if (fin === "c") return !/^(i|ê|y|ơ)$/.test(nuc);
  if (fin === "ng") return !/^(i|y|ơ)$/.test(nuc);
  return true;
}

/** Kiểm tra một âm tiết sau chuẩn hóa theo bộ mẫu hợp lệ của tiếng Việt. */
export function syllableOk(raw: string): boolean {
  const { base, tone } = splitTone(raw);
  if (!/^[a-zăâđêôơư]+$/.test(base)) return false;
  if (base === "gi" || /^gi(n|ng|m|p|t|c)$/.test(base)) return true;                                        
  for (const init of INITIALS) {
    if (!base.startsWith(init)) continue;
    const rest = base.slice(init.length);
    if (init === "gi" && rest.startsWith("i")) continue;
    for (const nuc of NUCLEI) {
      if (!rest.startsWith(nuc)) continue;
      const fin = rest.slice(nuc.length);
      if (!FINALS.includes(fin)) continue;
      if (!initialOk(init, nuc)) continue;
      if (finalOk(nuc, fin, tone)) return true;
    }
  }
  return false;
}

const EXEMPT_TOKENS = new Set(["km", "kg", "cm", "mm", "ml", "m", "g", "l", "hs", "w", "gas", "inox", "email", "clb"]);
                                                                                       
/** Trả các âm tiết không hợp lệ duy nhất để báo lỗi nội dung nhập. */
export function invalidSyllables(text: string): string[] {
  const bad: string[] = [];
  for (const tok of text.split(/\s+/)) {
    if (/[#0-9@]/.test(tok)) continue;
    for (const run of tok.match(/\p{L}+/gu) ?? []) {
      if (EXEMPT_TOKENS.has(run.toLowerCase())) continue;
      if (!syllableOk(run)) bad.push(run);
    }
  }
  return bad;
}

const DIACS: Record<string, string> = { "ă": "ă", "â": "â", "ê": "ê", "ô": "ô", "ơ": "ơ", "ư": "ư", "đ": "đ" };
export const marksOf = (w: string): string[] => [...new Set([...w.normalize("NFC").toLowerCase().replace(/[\u0300\u0301\u0309\u0303\u0323]/g, (m) => m)].filter((c) => DIACS[splitTone(c).base] !== undefined).map((c) => splitTone(c).base))];
export const toneOf = (w: string): string => {
  const t = w.normalize("NFD").match(/[\u0300\u0301\u0309\u0303\u0323]/g);
  return t ? TONE_MARKS[t[t.length - 1]] : "ngang";
};
