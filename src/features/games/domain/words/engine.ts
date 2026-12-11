   
                                                                                    
  
                
                                         
                                                                                                                          
  
                                                              
                                                                                                             
                                                                                                                      
                                                                                                             
                                                                                
                                                                                                                            
                                                                                           
                                                                                                                        
                                                                                                                    
                                                                                              
   
import { BASE_WORDS, type BankEntry } from "./bank";
import { baseKey, initialOf, normalizeWord, profileWord, wordKeyOf, type WordProfile } from "./profile";

export type GameId = "DEFENSE" | "SURVIVAL";
export type Difficulty = "EASY" | "NORMAL" | "HARD";
export const LEVEL_COUNT = 5;

                                                                         
export const SOURCE_RATIO: Record<Difficulty, { base: number; error: number }> = {
  EASY: { base: 1, error: 0 },
  NORMAL: { base: 0.75, error: 0.25 },
  HARD: { base: 0.45, error: 0.55 },
};

                                                                                                           
export interface Band {
  minLen: number;
  maxLen: number;
  minCx: number;
  maxCx: number;
}
export const LEVEL_BANDS: Record<GameId, readonly Band[]> = {
  DEFENSE: [
    { minLen: 2, maxLen: 4, minCx: 0, maxCx: 6.5 },
    { minLen: 3, maxLen: 6, minCx: 4, maxCx: 9 },
    { minLen: 5, maxLen: 8, minCx: 7, maxCx: 12 },
    { minLen: 7, maxLen: 10, minCx: 9, maxCx: 15 },
    { minLen: 8, maxLen: 13, minCx: 12, maxCx: 22 },
  ],
                                                                                                          
  SURVIVAL: [
    { minLen: 2, maxLen: 4, minCx: 0, maxCx: 6.5 },
    { minLen: 3, maxLen: 5, minCx: 4, maxCx: 8 },
    { minLen: 4, maxLen: 6, minCx: 6, maxCx: 10 },
    { minLen: 5, maxLen: 7, minCx: 8, maxCx: 13 },
    { minLen: 6, maxLen: 8, minCx: 10, maxCx: 17 },
  ],
};

                                                                                                
export const DIFFICULTY_TILT: Record<Difficulty, number> = { EASY: -1, NORMAL: 0, HARD: 1 };
                                                                                             
export const TILT_STRENGTH = 0.6;
                                                                                                   
export const WIDEN_STEPS = 4;
   
                                                                                                                      
                                                                                                                                       
                                                                                        
   
                                                                        
export const ERROR_FLOOR_LEVELS_BACK = 1;
                                                                                                                                              
export const ERROR_MAX_FLOOR_LEN = 6;
export const ERROR_MAX_FLOOR_CX = 8;
/** Tính dải độ dài từ dựa trên cấp độ và cấu hình riêng của trò chơi. */
export function errorBand(game: GameId, level: number): Band {
  const lv = Math.min(LEVEL_COUNT - 1, Math.max(0, level));
  const cur = LEVEL_BANDS[game][lv];
  const prev = LEVEL_BANDS[game][Math.max(0, lv - ERROR_FLOOR_LEVELS_BACK)];
  return {
    minLen: Math.min(cur.minLen, prev.minLen, ERROR_MAX_FLOOR_LEN),
    maxLen: cur.maxLen + WIDEN_LEN,
    minCx: Math.min(cur.minCx, prev.minCx, ERROR_MAX_FLOOR_CX),
    maxCx: cur.maxCx + WIDEN_CX,
  };
}
const WIDEN_LEN = 1;
const WIDEN_CX = 1.5;
                                                                                                                
export const HARD_CAP_LEN = 13;
                                                                                   
export const RECENT_GUARD = 8;

                                                                                                        
export type ErrorWeightFn = (errorCount: number) => number;
export const errorWeight: ErrorWeightFn = (c) => Math.sqrt(Math.max(0, c));
                                     

export interface ErrorWord {
  word: string;
                                               
  count: number;
}

export type Source = "BASE" | "ERROR";
export interface Pick extends WordProfile {
  source: Source;
}

export interface NextOptions {
                                                                                         
  active?: readonly string[];
                                                                                               
  avoidInitials?: readonly string[];
                                                                                                      
  tilt?: number;
                                                                                   
  maxKeys?: number;
}

                                                                                      
const VI_LETTERS = "a-zàáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ";
const WORD_RE = new RegExp(`^[${VI_LETTERS}]+( [${VI_LETTERS}]+){0,2}$`);
/** Loại từ không thể nhập hoặc không phù hợp với giới hạn bàn phím của game. */
export function isPlayableWord(w: string): boolean {
  const n = normalizeWord(w);
  return WORD_RE.test(n) && profileWord(n).len >= 2 && profileWord(n).len <= HARD_CAP_LEN;
}

   
                                                                                                                           
                                                                                                                    
   
/** Chuẩn hóa, lọc và gộp từ sai lặp lại trước khi đưa vào kho từ trò chơi. */
export function normalizeErrorWords(rows: readonly { word: string; count: number }[], accept: (w: string) => boolean = () => true): ErrorWord[] {
  const agg = new Map<string, ErrorWord>();
  for (const r of rows) {
    if (!(r.count > 0)) continue;
    for (const part of String(r.word ?? "").split(/\s+/)) {
      const w = normalizeWord(part.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""));
      if (!w || !isPlayableWord(w) || !accept(w)) continue;
      const k = wordKeyOf(w);
      const e = agg.get(k);
      if (e) e.count += r.count;
      else agg.set(k, { word: w, count: r.count });
    }
  }
  return [...agg.values()].sort((a, b) => b.count - a.count || a.word.localeCompare(b.word, "vi"));
}

const inBand = (p: WordProfile, b: Band) => p.len >= b.minLen && p.len <= b.maxLen && p.cx >= b.minCx && p.cx <= b.maxCx;

/** Nới dải từ theo từng bước khi bộ lọc hiện tại không đủ ứng viên hợp lệ. */
export function widenBand(b: Band, step: number, capLen: number): Band {
  return {
    minLen: Math.max(2, b.minLen - WIDEN_LEN * step),
    maxLen: Math.min(capLen, b.maxLen + WIDEN_LEN * step),
    minCx: Math.max(0, b.minCx - WIDEN_CX * step),
    maxCx: b.maxCx + WIDEN_CX * step,
  };
}

                                                                                      
/** Tính trọng số chọn từ theo độ dài, cấp độ và thiên hướng của loại xe. */
export function bandWeight(p: WordProfile, b: Band, tilt: number): number {
  const span = Math.max(0.0001, b.maxCx - b.minCx);
  const pos = Math.min(1, Math.max(0, (p.cx - b.minCx) / span));
  return Math.max(0.15, 1 + TILT_STRENGTH * tilt * (pos - 0.5) * 2);
}

/** Chọn phần tử theo trọng số dương; trả undefined khi không có ứng viên hợp lệ. */
export function pickWeighted<T>(items: readonly T[], weight: (t: T) => number, rng: () => number): T | undefined {
  if (!items.length) return undefined;
  let total = 0;
  const ws = items.map((t) => {
    const w = Math.max(0, weight(t));
    total += w;
    return w;
  });
  if (total <= 0) return items[Math.floor(rng() * items.length)];
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= ws[i];
    if (r < 0) return items[i];
  }
  return items[items.length - 1];
}

export interface SessionConfig {
  game: GameId;
  difficulty: Difficulty;
                         
  level: number;
  base?: readonly BankEntry[];
  errors?: readonly ErrorWord[];
  rng?: () => number;
                                                                                           
  avoid?: ReadonlySet<string>;
  weightFn?: ErrorWeightFn;
}

export interface SessionStats {
  total: number;
  fromBase: number;
  fromError: number;
                                                                  
  reused: number;
                                                             
  widened: number;
}

interface Cand extends WordProfile {
  key: string;
  base: string;
  source: Source;
  count: number;
}

/** Quản lý kho từ của một ván, gồm tránh lặp và ưu tiên từ người chơi hay sai. */
export class WordSession {
  readonly game: GameId;
  readonly difficulty: Difficulty;
  readonly level: number;
  readonly band: Band;
  readonly capLen: number;
  readonly errBand: Band;
  readonly used = new Set<string>();
  private readonly rng: () => number;
  private readonly avoid: ReadonlySet<string>;
  private readonly weightFn: ErrorWeightFn;
  private readonly basePool: Cand[];
  private readonly errPool: Cand[];
  private readonly phase: number;
  private recent: string[] = [];
  private s: SessionStats = { total: 0, fromBase: 0, fromError: 0, reused: 0, widened: 0 };

  constructor(cfg: SessionConfig) {
    this.game = cfg.game;
    this.difficulty = cfg.difficulty;
    this.level = Math.min(LEVEL_COUNT - 1, Math.max(0, Math.floor(cfg.level)));
    this.band = LEVEL_BANDS[cfg.game][this.level];
    this.capLen = cfg.game === "SURVIVAL" ? this.band.maxLen : HARD_CAP_LEN;
    this.errBand = errorBand(cfg.game, this.level);
    if (cfg.game === "SURVIVAL") this.errBand.maxLen = Math.min(this.errBand.maxLen, this.capLen);
    this.rng = cfg.rng ?? Math.random;
    this.avoid = cfg.avoid ?? new Set();
    this.weightFn = cfg.weightFn ?? errorWeight;
    this.phase = this.rng();
    const errors = cfg.errors ?? [];
                                                                                                               
    const errPool: Cand[] = [];
    const errKeys = new Set<string>();
    for (const e of normalizeErrorWords(errors)) {
      const k = wordKeyOf(e.word);
      if (errKeys.has(k)) continue;
      errKeys.add(k);
      errPool.push({ ...profileWord(e.word), key: k, base: baseKey(e.word), source: "ERROR", count: e.count });
    }
    this.errPool = errPool;
    const bank = cfg.base ?? BASE_WORDS;
    this.basePool = bank.filter((b) => !errKeys.has(b.key)).map((b) => ({ ...b, base: baseKey(b.word), source: "BASE" as Source, count: 0 }));
  }

  stats(): SessionStats {
    return { ...this.s };
  }

                                                                                                          
  eligibleErrorCount(): number {
    return this.errPool.filter((c) => inBand(c, this.band)).length;
  }

  next(opts: NextOptions = {}): Pick {
    const active = (opts.active ?? []).map((w) => wordKeyOf(w));
    const activeBase = new Set((opts.active ?? []).map((w) => baseKey(w)));
    const avoidInit = new Set((opts.avoidInitials ?? []).map((c) => c.toLowerCase()));
    const tilt = Math.max(-1, Math.min(1, DIFFICULTY_TILT[this.difficulty] + (opts.tilt ?? 0)));
    const maxKeys = opts.maxKeys ?? Infinity;
    const ratio = SOURCE_RATIO[this.difficulty].error;
                                                                                                             
    const wantError = this.errPool.length > 0 && this.s.fromError < Math.floor(ratio * (this.s.total + 1) + this.phase);

    const common = (c: Cand) => c.keys <= maxKeys && !active.includes(c.key) && !activeBase.has(c.base);
    const fresh = (c: Cand) => !this.used.has(c.key);

                                                                                                                            
    const tryError = (): Cand | undefined => {
      for (const band of [this.band, this.errBand]) {
        const pool = this.errPool.filter((c) => common(c) && fresh(c) && inBand(c, band));
        if (!pool.length) continue;
        const pref = pool.filter((c) => !avoidInit.has(initialOf(c.word)));
        return pickWeighted(pref.length ? pref : pool, (c) => this.weightFn(c.count), this.rng);
      }
      return undefined;
    };
    const tryBase = (): Cand | undefined => {
      for (let step = 0; step <= WIDEN_STEPS; step++) {
        const band = step === 0 ? this.band : widenBand(this.band, step, this.capLen);
        const pool = this.basePool.filter((c) => common(c) && fresh(c) && inBand(c, band));
        const noAvoid = pool.filter((c) => !this.avoid.has(c.key));
        const noInit = noAvoid.filter((c) => !avoidInit.has(initialOf(c.word)));
        const pick = noInit.length ? noInit : noAvoid.length ? noAvoid : null;
        if (pick) {
          if (step > 0) this.s.widened++;
          return pickWeighted(pick, (c) => bandWeight(c, this.band, tilt), this.rng);
        }
                                                                                                                              
        if (step === WIDEN_STEPS && pool.length) {
          const pref = pool.filter((c) => !avoidInit.has(initialOf(c.word)));
          this.s.widened++;
          return pickWeighted(pref.length ? pref : pool, (c) => bandWeight(c, this.band, tilt), this.rng);
        }
      }
      return undefined;
    };

    let chosen: Cand | undefined;
    if (wantError) chosen = tryError() ?? tryBase();
    else chosen = tryBase() ?? tryError();
    if (!chosen) chosen = this.recycle(common, avoidInit, tilt);
    if (!chosen) throw new Error("Không còn từ phù hợp để chọn (kho từ quá nhỏ so với ràng buộc).");

    this.used.add(chosen.key);
    this.recent.push(chosen.key);
    if (this.recent.length > RECENT_GUARD) this.recent.shift();
    this.s.total++;
    if (chosen.source === "ERROR") this.s.fromError++;
    else this.s.fromBase++;
    const { word, len, syllables, marks, tones, keys, cx } = chosen;
    return { word, len, syllables, marks, tones, keys, cx, source: chosen.source };
  }

                                                                                                                                  
  private recycle(common: (c: Cand) => boolean, avoidInit: Set<string>, tilt: number): Cand | undefined {
    const widest = widenBand(this.band, WIDEN_STEPS, this.capLen);
    const guard = new Set(this.recent);
    const all = [...this.basePool, ...this.errPool].filter((c) => common(c) && inBand(c, widest));
    let pool = all.filter((c) => !guard.has(c.key));
    if (!pool.length) pool = all.filter((c) => c.key !== this.recent[this.recent.length - 1]);
    if (!pool.length) pool = all;
    const pref = pool.filter((c) => !avoidInit.has(initialOf(c.word)));
    const pick = pickWeighted(pref.length ? pref : pool, (c) => (c.source === "ERROR" ? this.weightFn(c.count) : bandWeight(c, this.band, tilt)), this.rng);
    if (pick) this.s.reused++;
    return pick;
  }
}

export const createWordSession = (cfg: SessionConfig): WordSession => new WordSession(cfg);

                                                                                    

export const ACTIONS = ["ATTACK", "SHIELD", "UP", "DOWN"] as const;
export type Action = (typeof ACTIONS)[number];
export const SURVIVAL_COMMANDS: Record<Action, string> = {
  ATTACK: "công",
  SHIELD: "thủ",
  UP: "lên",
  DOWN: "xuống",
};

   
                                                                                                    
   
/** Sinh và kiểm tra các lệnh gõ theo hành động, độ khó và ngữ cảnh ván chơi. */
export class CommandSet {
                                             
  words(): Record<Action, string> {
    return { ...SURVIVAL_COMMANDS };
  }
                                                                                                                     
  resolve(input: string): Action | null {
    const k = wordKeyOf(input);
    if (!k) return null;
    for (const a of ACTIONS) if (wordKeyOf(SURVIVAL_COMMANDS[a]) === k) return a;
    return null;
  }
}

   
                                                                                                                  
                                                                                  
   
export const APPROACH_BASE_SEC = 3.7;
export const SECONDS_PER_KEY: Record<Difficulty, number> = { EASY: 0.55, NORMAL: 0.45, HARD: 0.38 };
export const REACTION_SEC = 0.7;
export const MIN_SPEED_SCALE = 0.6;

/** Cân tốc độ vật cản theo độ khó và số phím cần nhập để người chơi đủ thời gian phản ứng. */
export function survivalPacing(difficulty: Difficulty, diffSpeed: number): { maxKeys: number; needSec: number; approachSec: number; speedScale: number } {
  const maxKeys = Math.max(...Object.values(SURVIVAL_COMMANDS).map((word) => profileWord(word).keys));
  const needSec = REACTION_SEC + maxKeys * SECONDS_PER_KEY[difficulty];
  const approachSec = APPROACH_BASE_SEC / diffSpeed;
  const speedScale = Math.max(MIN_SPEED_SCALE, Math.min(1, approachSec / needSec));
  return { maxKeys, needSec, approachSec, speedScale };
}
