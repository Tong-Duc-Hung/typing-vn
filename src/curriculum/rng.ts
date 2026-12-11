import { createHash } from "node:crypto";

/** Tạo seed ổn định từ chuỗi để cùng đầu vào luôn sinh cùng thứ tự ngẫu nhiên. */
export function seedFrom(s: string): number {
  return createHash("sha256").update(s).digest().readUInt32LE(0);
}

                                                                                 
/** Tạo bộ sinh giả ngẫu nhiên xác định để đề có thể tái tạo khi chấm lại. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rand = () => number;
export const pick = <T>(r: Rand, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];
export const int = (r: Rand, lo: number, hi: number): number => lo + Math.floor(r() * (hi - lo + 1));
/** Xáo trộn bản sao của mảng bằng Fisher–Yates và bộ sinh được truyền vào. */
export function shuffle<T>(r: Rand, arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Tạo hash SHA-256 ổn định để so sánh nội dung mà không lưu văn bản gốc. */
export function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}
