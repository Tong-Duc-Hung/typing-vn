export const CUSTOM_MAX_CHARS = 20000;
export const CUSTOM_WARN_SHORT = 10;

export interface Sanitized {
  text: string;
  error: "EMPTY" | "TOO_LONG" | null;
  warnShort: boolean;
}

   
                                                                                                               
                                                               
   
/** Chuẩn hóa văn bản tự chọn, loại ký tự không hỗ trợ và áp dụng giới hạn độ dài. */
export function sanitizeCustomText(raw: string): Sanitized {
  const text = raw
    .normalize("NFC")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
    .replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000\t]/g, " ")
    .replace(/[\p{Cc}]/gu, (c) => (c === "\n" ? c : ""))
    .split("\n")
    .map((l) => l.replace(/ {2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const len = [...text].length;
  return { text, error: len === 0 ? "EMPTY" : len > CUSTOM_MAX_CHARS ? "TOO_LONG" : null, warnShort: len > 0 && len < CUSTOM_WARN_SHORT };
}
