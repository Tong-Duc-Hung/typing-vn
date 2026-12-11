import { alignUnits, type Alignment } from "./align";
import { classify, type ErrorCode } from "./classify";
import { sid } from "./levenshtein";
import { canon, glen, nfc, round2 } from "./normalize";

                                                         
export interface ErrorRecord {
  key: string;
                                                                                   
  ti: number;
  code: ErrorCode;
  expectedWord: string;
  actualWord: string;
  S: number;
  D: number;
  I: number;
}

export interface Metrics {
                                                              
  n: number;
  S: number;
  D: number;
  I: number;
                                       
  matched: number;
                  
  mistakeUnits: number;
  errorCount: number;
  errors: ErrorRecord[];
                                                           
  accuracy: number;
                                                 
  wpm: number;
                                                                         
  noInput: boolean;
}

export type FinishCheck =
  | { ok: true; kind: "auto" | "manual" }
  | { ok: false; reason: "NOT_REACHED_END"; missingTail: number }
  | { ok: false; reason: "TOO_MANY_WORDS" }
  | { ok: false; reason: "NEEDS_CONFIRM"; missing: number };

export interface Parsed {
  units: string[];
                                                                 
  seps: string[];
                                     
  trail: string;
}

                                                                                                             
/** Tách nội dung thành từ và dấu phân cách để căn chỉnh mà vẫn giữ nguyên khoảng trắng. */
export function tokenize(text: string): Parsed {
  const units: string[] = [];
  const seps: string[] = [];
  let pending = "";
  for (const m of text.matchAll(/\S+|\s+/gu)) {
    const s = m[0];
    if (/^\s/u.test(s)) {
      if (units.length > 0) pending = s;
    } else {
      if (units.length > 0) seps.push(pending);
      units.push(s);
      pending = "";
    }
  }
  return { units, seps, trail: pending };
}

                                                                                                                        
/** Đếm độ dài đã xử lý đến vị trí từ, gồm dấu phân cách nằm giữa các từ. */
export function processedLength(tp: Parsed, endT: number): number {
  let n = 0;
  for (let t = 0; t < endT; t++) {
    n += glen(tp.units[t]);
    if (t < tp.units.length - 1) n += glen(tp.seps[t]);
  }
  return n;
}

function collect(tp: Parsed, xp: Parsed, al: Alignment, mode: "freeTail" | "anchorEnd"): ErrorRecord[] {
  const out: ErrorRecord[] = [];
  const m = tp.units.length;
  const n = xp.units.length;
  const T = tp.units;
  const X = xp.units;
  const add = (key: string, ti: number, expectedWord: string, actualWord: string, parts: { S: number; D: number; I: number }, code?: ErrorCode | null) => {
    const c = code ?? classify(expectedWord, actualWord);
    if (!c) return;
    out.push({ key, ti, code: c, expectedWord, actualWord, ...parts });
  };
  const ops = al.ops;
  for (let k = 0; k < ops.length; k++) {
    const op = ops[k];
    if (op.kind === "match") continue;
    if (op.kind === "sub") {
      add(`u${op.t}`, op.t, T[op.t], X[op.x], sid(canon(T[op.t]), canon(X[op.x])));
    } else if (op.kind === "del") {
      add(`u${op.t}`, op.t, T[op.t], "", { S: 0, D: glen(T[op.t]) + (m > 1 ? 1 : 0), I: 0 }, "E01");
    } else if (op.kind === "ins") {
      add(`i${op.t}:${X[op.x]}`, op.t, "", X[op.x], { S: 0, D: 0, I: glen(X[op.x]) + (n > 1 ? 1 : 0) }, "E02");
    } else if (op.kind === "merge") {
      const sep = tp.seps[op.t] ?? "";
      add(`u${op.t}`, op.t, `${T[op.t]}${sep}${T[op.t + 1]}`, X[op.x], { S: 0, D: glen(sep), I: 0 }, "E06");
    } else if (op.kind === "split") {
      const tsep = xp.seps[op.x] ?? "";
      add(`u${op.t}`, op.t, T[op.t], `${X[op.x]}${tsep}${X[op.x + 1]}`, { S: 0, D: 0, I: glen(tsep) }, "E06");
    }
  }
                                                                
  for (let k = 0; k + 1 < ops.length; k++) {
    const a = ops[k];
    const b = ops[k + 1];
    const pa = a.kind === "match" || a.kind === "sub";
    const pb = b.kind === "match" || b.kind === "sub";
    if (pa && pb && b.t === a.t + 1 && b.x === a.x + 1) {
      const es = tp.seps[a.t] ?? "";
      const ts = xp.seps[a.x] ?? "";
      if (es !== ts) {
        add(`s${a.t}`, a.t, `${T[a.t]}${es}${T[b.t]}`, `${X[a.x]}${ts}${X[b.x]}`, sid(es, ts), "E06");
      }
    }
  }
                                                                                                       
                                                                                                   
  const last = ops[ops.length - 1];
  if (mode === "freeTail" && last && (last.kind === "match" || last.kind === "sub") && last.t < m - 1 && xp.trail !== "") {
    const es = tp.seps[last.t] ?? "";
    if (es !== xp.trail && !es.startsWith(xp.trail)) {
      add(`s${last.t}`, last.t, `${T[last.t]}${es}`, `${X[last.x]}${xp.trail}`, sid(es, xp.trail), "E06");
    }
  }
  return out;
}

/** Tổng hợp tốc độ, độ chính xác và lỗi từ bản ghi căn chỉnh trong thời lượng đã cho. */
export function buildMetrics(n: number, recs: ErrorRecord[], elapsedMs: number): Metrics {
  let S = 0;
  let D = 0;
  let I = 0;
  for (const r of recs) {
    S += r.S;
    D += r.D;
    I += r.I;
  }
  const mistakeUnits = S + D + I;
  const matched = Math.max(0, n - S - D);
  const noInput = n === 0;
  const accuracy = noInput ? 0 : round2((100 * Math.max(0, n - mistakeUnits)) / n);
  const wpm = elapsedMs > 0 && !noInput ? round2(matched / 5 / (elapsedMs / 60000)) : 0;
  return { n, S, D, I, matched, mistakeUnits, errorCount: recs.length, errors: recs, accuracy, wpm, noInput };
}

   
                                                                
                                                                                                                            
                                                                                                                   
   
/** Quản lý các lần commit và chấm kết quả cuối theo cùng một luồng trạng thái. */
export class TypingSession {
  readonly target: string;
  readonly tp: Parsed;
  private recs = new Map<string, ErrorRecord>();
  private lastCommit: { endT: number } | null = null;

  constructor(target: string) {
    this.target = nfc(target);
    this.tp = tokenize(this.target);
  }

  get targetLength(): number {
    return processedLength(this.tp, this.tp.units.length);
  }

  hasExceededErrorRate(maxRate: number): boolean {
    const mistakeUnits = [...this.recs.values()].reduce((total, record) => total + record.S + record.D + record.I, 0);
    return mistakeUnits > this.targetLength * maxRate;
  }

  private merge(list: ErrorRecord[]): void {
    for (const r of list) if (!this.recs.has(r.key)) this.recs.set(r.key, r);
  }

                                                                                                     
  commit(text: string): void {
    const xp = tokenize(nfc(text));
    const finish = this.tryFinish(text);
    const mode = finish.ok || finish.reason === "NEEDS_CONFIRM" ? "anchorEnd" : "freeTail";
    const al = alignUnits(this.tp.units, xp.units, mode);
    this.merge(collect(this.tp, xp, al, mode));
    this.lastCommit = { endT: al.endT };
  }

                                                             
  isExact(text: string): boolean {
    return canon(nfc(text)) === canon(this.target);
  }

                                                                                                    
  reachedEnd(text: string): boolean {
    const xp = tokenize(nfc(text));
    if (!xp.units.length || !this.tp.units.length) return false;
    const lastTyped = xp.units[xp.units.length - 1];
    const lastTarget = this.tp.units[this.tp.units.length - 1];
    if (glen(lastTyped) < glen(lastTarget)) return false;
    const finish = this.tryFinish(text);
    return finish.ok || finish.reason === "NEEDS_CONFIRM";
  }

                                                                                 
  tryFinish(text: string, opts: { confirmMissing?: boolean } = {}): FinishCheck {
    if (this.isExact(text)) return { ok: true, kind: "auto" };
    const xp = tokenize(nfc(text));
    const m = this.tp.units.length;
    if (xp.units.length === 0 || m === 0) return { ok: false, reason: "NOT_REACHED_END", missingTail: m };
    const al = alignUnits(this.tp.units, xp.units, "anchorEnd");
    const splitCount = al.ops.filter((o) => o.kind === "split").length;
    if (xp.units.length > m + splitCount) return { ok: false, reason: "TOO_MANY_WORDS" };
    let missingTail = 0;
    for (let t = m - 1; t >= 0; t--) {
      if (al.ops.some((o) => o.kind === "del" && o.t === t)) missingTail++;
      else break;
    }
    if (missingTail > 0) return { ok: false, reason: "NOT_REACHED_END", missingTail };
    const missing = al.ops.filter((o) => o.kind === "del").length;
    if (missing > 0 && canon(xp.units[xp.units.length - 1]) !== canon(this.tp.units[m - 1])) {
      return { ok: false, reason: "NOT_REACHED_END", missingTail: 1 };
    }
    if (missing > 0 && !opts.confirmMissing) return { ok: false, reason: "NEEDS_CONFIRM", missing };
    return { ok: true, kind: "manual" };
  }

                                                    
  finalize(text: string, durationMs: number): Metrics {
    const xp = tokenize(nfc(text));
    const al = alignUnits(this.tp.units, xp.units, "anchorEnd");
    this.merge(collect(this.tp, xp, al, "anchorEnd"));
    const n = processedLength(this.tp, this.tp.units.length);
    return buildMetrics(n, [...this.recs.values()], durationMs);
  }

                                                                                                                  
  finalizeTimed(limitMs: number): Metrics {
    return this.finalizeCommitted(limitMs);
  }

                                                                                         
  finalizeCommitted(durationMs: number): Metrics {
    const endT = this.lastCommit?.endT ?? 0;
    const recs = [...this.recs.values()].filter((r) => r.ti < endT || (r.key.startsWith("i") && r.ti <= endT));
    return buildMetrics(processedLength(this.tp, endT), recs, durationMs);
  }
}

                                                                                                     
/** Chấm trực tiếp một cặp văn bản khi không cần theo dõi sự kiện nhập theo thời gian. */
export function scoreFinal(target: string, typed: string, durationMs: number): Metrics {
  return new TypingSession(target).finalize(typed, durationMs);
}
