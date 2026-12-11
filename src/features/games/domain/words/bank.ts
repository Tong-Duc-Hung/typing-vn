   
                                                                        
                                                                                                        
                                                                            
   
import raw from "./base-words.json";
import { profileWord, wordKeyOf, type WordProfile } from "./profile";

export interface BankEntry extends WordProfile {
  theme: string;
                                                                     
  key: string;
}

export const BANK_VERSION: string = raw.version;

                                                                                                   
/** Tách dữ liệu gốc thành từng đoạn kèm chủ đề trước khi chuẩn hóa thành kho từ. */
export function rawEntries(src: { themes: Record<string, string> } = raw): { theme: string; text: string }[] {
  const out: { theme: string; text: string }[] = [];
  for (const [theme, s] of Object.entries(src.themes)) {
    for (const part of s.split(",")) {
      const text = part.normalize("NFC").trim();
      if (text) out.push({ theme, text });
    }
  }
  return out;
}

                                                                                      
/** Tách kho văn bản theo chủ đề thành các mục từ đã chuẩn hóa để chọn trong game. */
export function buildBank(src: { themes: Record<string, string> } = raw): BankEntry[] {
  const seen = new Set<string>();
  const out: BankEntry[] = [];
  for (const { theme, text } of rawEntries(src)) {
    const key = wordKeyOf(text);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ...profileWord(text), theme, key });
  }
  return out;
}

export const BASE_WORDS: readonly BankEntry[] = buildBank();
