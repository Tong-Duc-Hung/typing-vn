   
                                                          
             
                                                                                                                                                   
                                                                                                         
                                                                                                                                          
   
import type { ExerciseContent } from "./types";
import { levelOf, mainOf } from "./progression";
import {
  isFullSentence, jaccardSets, metricsOf, ngramsOf, overlapCoefficient, paragraphsOf, sentenceKey, sentencesOf, skeletonOf, wordSimilarity,
  wordTokens, type Metrics,
} from "./text";

export type Severity = "error" | "warn" | "info";
export interface Finding {
  severity: Severity;
  code: string;
  ids: string[];
  message: string;
}

export type Style = "drill" | "list" | "wordlist" | "prose";
export interface Item {
  id: string;
  style: Style;
  text: string;
  ex: ExerciseContent;
}

export const styleOf = (e: ExerciseContent): Style => {
  const lv = levelOf(e.id);
  if (e.structured) return "drill";
  if (lv === 2 && mainOf(e.id) === 5) return "list";
  return lv <= 2 ? "drill" : lv === 3 ? "wordlist" : "prose";
};
/** Chuyển nội dung khóa học sang dạng nhẹ dùng chung cho các bước audit. */
export function toItems(all: ExerciseContent[]): Item[] {
  return all.map((e) => ({ id: e.id, style: styleOf(e), text: e.promptText, ex: e }));
}

export interface AuditOptions {
                                                                                   
  allowSentences?: Set<string>;
  chainError?: number;                                                     
  chainWarn?: number;
  sentenceSimError?: number;
  sentenceSimWarn?: number;
  speedBank?: { id: string; text: string }[];
}
const DEF: Required<Omit<AuditOptions, "speedBank" | "allowSentences">> = { chainError: 8, chainWarn: 6, sentenceSimError: 0.8, sentenceSimWarn: 0.65 };

export interface AuditResult {
  findings: Finding[];
  counts: {
    lessons: number;
    byLevel: Record<number, number>;
    exactTextDup: number;
    sentenceDupGroups: number;
    sentenceDupOccurrences: number;
    paragraphDupGroups: number;
    skeletonDupGroups: number;
    chainErrors: number;
    chainWarnings: number;
    nearSentencePairs: number;
    nearLessonPairs: number;
    wordlistReusedWords: number;
    wordlistReusePairs: number;
    drillChainErrors: number;
  };
  metrics: Map<string, Metrics>;
  sentenceTotals: { total: number; unique: number; fullTotal: number; fullUnique: number };
}

/** Rà trùng lặp và phân bố nội dung để phát hiện vấn đề trong ngân hàng bài học. */
export function runAudit(items: Item[], opts: AuditOptions = {}): AuditResult {
  const o = { ...DEF, ...opts };
  const findings: Finding[] = [];
  const push = (severity: Severity, code: string, ids: string[], message: string) => findings.push({ severity, code, ids, message });
  const counts: AuditResult["counts"] = {
    lessons: items.length, byLevel: {}, exactTextDup: 0, sentenceDupGroups: 0, sentenceDupOccurrences: 0, paragraphDupGroups: 0, skeletonDupGroups: 0,
    chainErrors: 0, chainWarnings: 0, nearSentencePairs: 0, nearLessonPairs: 0, wordlistReusedWords: 0, wordlistReusePairs: 0, drillChainErrors: 0,
  };
  for (const it of items) counts.byLevel[levelOf(it.id)] = (counts.byLevel[levelOf(it.id)] ?? 0) + 1;

  const text = items;

                                                                                   
  const byFull = new Map<string, string[]>();
  for (const it of text) {
    const k = it.style === "drill" ? it.text.normalize("NFC").replace(/\s+/g, " ").trim() : wordTokens(it.text).join(" ");
    byFull.set(k, [...(byFull.get(k) ?? []), it.id]);
  }
  for (const ids of byFull.values()) if (ids.length > 1) { counts.exactTextDup++; push("error", "TEXT_DUP", ids, `trùng toàn văn bản: ${ids.join(", ")}`); }

                                                             
  const byMulti = new Map<string, Item[]>();
  for (const it of text) {
    const k = [...(it.style === "drill" ? it.text.split(/\s+/) : wordTokens(it.text))].sort().join(" ");
    byMulti.set(k, [...(byMulti.get(k) ?? []), it]);
  }
  for (const list of byMulti.values()) {
    if (list.length < 2) continue;
    const orders = new Set(list.map((i) => i.text.normalize("NFC").replace(/\s+/g, " ").trim()));
    if (orders.size > 1) push("error", "REORDER_DUP", list.map((i) => i.id), `cùng một tập từ, chỉ khác thứ tự: ${list.map((i) => i.id).join(", ")}`);
  }

                                                              
  const prose = text.filter((i) => i.style === "prose");
  type Sent = { id: string; s: string; key: string; words: string[]; skel: string };
  const sents: Sent[] = [];
  for (const it of prose) for (const s of sentencesOf(it.text)) sents.push({ id: it.id, s, key: sentenceKey(s), words: wordTokens(s), skel: skeletonOf(s) });
  const full = sents.filter((x) => isFullSentence(x.s) && !opts.allowSentences?.has(x.key));
  const sentenceTotals = { total: sents.length, unique: new Set(sents.map((x) => x.key)).size, fullTotal: full.length, fullUnique: new Set(full.map((x) => x.key)).size };

  const bySent = new Map<string, Sent[]>();
  for (const x of full) bySent.set(x.key, [...(bySent.get(x.key) ?? []), x]);
  for (const [k, list] of bySent) {
    if (list.length < 2) continue;
    counts.sentenceDupGroups++;
    counts.sentenceDupOccurrences += list.length;
    const ids = [...new Set(list.map((x) => x.id))];
    push("error", "SENTENCE_DUP", ids, `câu trùng nguyên văn (${list.length} lần${ids.length === 1 ? ", trong cùng một bài" : ""}): "${list[0].s.slice(0, 90)}"`);
    void k;
  }

  const byPara = new Map<string, string[]>();
  for (const it of prose) for (const p of paragraphsOf(it.text)) {
    if (wordTokens(p).length < 6) continue;
    const k = wordTokens(p).join(" ");
    byPara.set(k, [...(byPara.get(k) ?? []), it.id]);
  }
  for (const [k, ids] of byPara) if (ids.length > 1) { counts.paragraphDupGroups++; push("error", "PARAGRAPH_DUP", [...new Set(ids)], `đoạn trùng nguyên văn: "${k.slice(0, 80)}…"`); }

                                                                                   
  const bySkel = new Map<string, Sent[]>();
  for (const x of full) if (x.words.length >= 4) bySkel.set(x.skel, [...(bySkel.get(x.skel) ?? []), x]);
  for (const list of bySkel.values()) {
    const keys = new Set(list.map((x) => x.key));
    if (keys.size < 2) continue;
    if (!/<[N#E]>/.test(list[0].skel)) continue;
    counts.skeletonDupGroups++;
    push("error", "SKELETON_DUP", [...new Set(list.map((x) => x.id))], `các câu chỉ khác tên riêng/số: "${list[0].s.slice(0, 60)}" ~ "${list[1].s.slice(0, 60)}"`);
  }

                                     
  const idx = full.filter((x) => x.words.length >= 5);
  const inv = new Map<string, number[]>();
  idx.forEach((x, i) => { for (const w of new Set(x.words)) inv.set(w, [...(inv.get(w) ?? []), i]); });
  const seenPairs = new Set<string>();
  for (let i = 0; i < idx.length; i++) {
    const cand = new Map<number, number>();
    for (const w of new Set(idx[i].words)) {
      const l = inv.get(w)!;
      if (l.length > 40) continue;                             
      for (const j of l) if (j > i) cand.set(j, (cand.get(j) ?? 0) + 1);
    }
    for (const [j, shared] of cand) {
      if (shared < Math.min(idx[i].words.length, idx[j].words.length) * 0.4) continue;
      if (idx[i].key === idx[j].key) continue;
      const sim = wordSimilarity(idx[i].words, idx[j].words);
      if (sim < o.sentenceSimWarn) continue;
      const pk = `${i}|${j}`;
      if (seenPairs.has(pk)) continue;
      seenPairs.add(pk);
      counts.nearSentencePairs++;
      const sev: Severity = sim >= o.sentenceSimError ? "error" : "warn";
      push(sev, "SENTENCE_NEAR", [...new Set([idx[i].id, idx[j].id])], `câu gần giống (${sim.toFixed(2)}): "${idx[i].s.slice(0, 70)}" ~ "${idx[j].s.slice(0, 70)}"`);
    }
  }

                                          
  const chainHits = sharedChains(prose.map((p) => ({ id: p.id, words: wordTokens(p.text) })), o.chainWarn);
  for (const h of chainHits) {
    if (h.len >= o.chainError) { counts.chainErrors++; push("error", "CHAIN_COPY", [h.a, h.b], `chuỗi ${h.len} từ giống nhau: "${h.sample}"`); }
    else { counts.chainWarnings++; push("warn", "CHAIN_SHARED", [h.a, h.b], `chuỗi ${h.len} từ giống nhau: "${h.sample}"`); }
  }

                                                  
  const lessonData = prose.map((p) => {
    const w = wordTokens(p.text);
    return { id: p.id, set: new Set(w), sh: new Set(ngramsOf(w, 3)), sentKeys: new Set(sentencesOf(p.text).filter(isFullSentence).map(sentenceKey)) };
  });
  for (let i = 0; i < lessonData.length; i++) for (let j = i + 1; j < lessonData.length; j++) {
    const a = lessonData[i], b = lessonData[j];
    const sh = jaccardSets(a.sh, b.sh);
    const ws = jaccardSets(a.set, b.set);
    const sk = overlapCoefficient(a.sentKeys, b.sentKeys);
    if (sh >= 0.4 || ws >= 0.6 || sk >= 0.5) { counts.nearLessonPairs++; push("error", "LESSON_NEAR", [a.id, b.id], `hai bài quá giống (shingle-3 ${sh.toFixed(2)}, tập từ ${ws.toFixed(2)}, câu chung ${sk.toFixed(2)})`); }
    else if (sh >= 0.15 || ws >= 0.45) { counts.nearLessonPairs++; push("warn", "LESSON_SIMILAR", [a.id, b.id], `hai bài khá giống (shingle-3 ${sh.toFixed(2)}, tập từ ${ws.toFixed(2)})`); }
  }

                                          
  const wl = text.filter((i) => i.style === "wordlist");
  const wlWords = new Map<string, string[]>();
  for (const it of wl) {
    const words = wordTokens(it.text);
    const dupInside = words.filter((w, i) => words.indexOf(w) !== i);
    if (dupInside.length) {
                                                                                                                                    
      const uniq = [...new Set(dupInside)];
      const heavy = uniq.length > 4 || words.some((w) => words.filter((x) => x === w).length >= 3) || dupInside.length / words.length > 0.15;
      push(it.style === "wordlist" ? "warn" : heavy ? "error" : "warn", "WORD_REPEAT_INSIDE", [it.id], `từ lặp trong cùng bài: ${uniq.join(", ")}`);
    }
    for (const w of new Set(words)) wlWords.set(w, [...(wlWords.get(w) ?? []), it.id]);
  }
  const pairShared = new Map<string, string[]>();
  for (const [w, ids] of wlWords) if (ids.length > 1) {
    counts.wordlistReusedWords++;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) pairShared.set(`${ids[i]}|${ids[j]}`, [...(pairShared.get(`${ids[i]}|${ids[j]}`) ?? []), w]);
  }
  for (const [pair, words] of pairShared) {
    counts.wordlistReusePairs++;
    const [a, b] = pair.split("|");
    const A = new Set(wordTokens(wl.find((x) => x.id === a)!.text)), B = new Set(wordTokens(wl.find((x) => x.id === b)!.text));
    const jac = jaccardSets(A, B);
                                                                                                                                              
    if (jac >= 0.3) push("error", "WORD_SHARED", [a, b], `dùng chung ${words.length} từ (Jaccard ${jac.toFixed(2)}): ${words.slice(0, 8).join(", ")}`);
    else if (words.length >= 3) push("warn", "WORD_SHARED", [a, b], `dùng chung ${words.length} từ (Jaccard ${jac.toFixed(2)}): ${words.slice(0, 8).join(", ")}`);
  }

                                                               
  const drills = text.filter((i) => i.style === "drill" && levelOf(i.id) <= 2);
  const drillHits = sharedChains(drills.map((d) => ({ id: d.id, words: d.text.split(/\s+/).filter(Boolean) })), 4, (chain) => new Set(chain.split(" ")).size >= 3);
  const itemById = new Map(items.map((item) => [item.id, item]));
  for (const h of drillHits) {
    const intentional = itemById.get(h.a)?.ex.structured && itemById.get(h.b)?.ex.structured;
    if (intentional) push("warn", "STRUCTURED_DRILL_CHAIN", [h.a, h.b], `${h.len} nhóm phím có cấu trúc giống nhau: "${h.sample}"`);
    else { counts.drillChainErrors++; push("error", "DRILL_CHAIN_COPY", [h.a, h.b], `${h.len} nhóm phím liên tiếp giống nhau: "${h.sample}"`); }
  }

                                         
  for (const it of prose) {
    const ss = sentencesOf(it.text).filter(isFullSentence);
    if (ss.length < 5) continue;
    const first = new Map<string, number>();
    for (const s of ss) { const w = wordTokens(s)[0]; first.set(w, (first.get(w) ?? 0) + 1); }
    const [w, n] = [...first.entries()].sort((a, b) => b[1] - a[1])[0];
    if (n / ss.length > 0.4 && n >= 3) push("warn", "MONOTONE_OPENING", [it.id], `${n}/${ss.length} câu mở bằng "${w}"`);
  }
  const opener = new Map<string, number>();
  let totalFull = 0;
  for (const x of full) { const w = x.words.slice(0, 2).join(" "); opener.set(w, (opener.get(w) ?? 0) + 1); totalFull++; }
  for (const [w, n] of opener) if (totalFull > 100 && n / totalFull > 0.05 && n >= 12) push("warn", "TEMPLATE_OPENER", [], `cụm mở câu "${w}" chiếm ${(100 * n / totalFull).toFixed(1)}% số câu (${n}/${totalFull})`);

                        
  const metrics = new Map<string, Metrics>();
  for (const it of text) metrics.set(it.id, metricsOf(it.text));

                                                                              
  if (opts.speedBank) {
    const bankKeys = new Map<string, string>();
    for (const b of opts.speedBank) for (const s of sentencesOf(b.text)) if (isFullSentence(s)) bankKeys.set(sentenceKey(s), b.id);
    for (const x of full) if (bankKeys.has(x.key)) push("warn", "SPEEDBANK_SENTENCE", [x.id], `câu trùng kho kiểm tra tốc độ (${bankKeys.get(x.key)}): "${x.s.slice(0, 70)}"`);
  }

  return { findings, counts, metrics, sentenceTotals };
}

interface Hit { a: string; b: string; len: number; sample: string }
                                                                                                                  
/** Tìm chuỗi từ dùng chung giữa tài liệu để phát hiện nội dung lặp có ngữ cảnh. */
export function sharedChains(docs: { id: string; words: string[] }[], n: number, accept: (chain: string) => boolean = () => true): Hit[] {
  const index = new Map<string, [number, number][]>();
  docs.forEach((d, di) => ngramsOf(d.words, n).forEach((g, pos) => { const l = index.get(g); if (l) l.push([di, pos]); else index.set(g, [[di, pos]]); }));
  const groups = new Map<string, number[]>();                                       
  for (const [g, list] of index) {
    if (list.length < 2 || !accept(g)) continue;
    for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
      const [i, pi] = list[x], [j, pj] = list[y];
      if (i === j) continue;
      const [a, pa, b, pb] = i < j ? [i, pi, j, pj] : [j, pj, i, pi];
      const k = `${a}|${b}|${pb - pa}`;
      const arr = groups.get(k);
      if (arr) arr.push(pa); else groups.set(k, [pa]);
    }
  }
  const hits: Hit[] = [];
  for (const [k, ps] of groups) {
    const [a, b] = k.split("|").map(Number);
    ps.sort((x, y) => x - y);
    let start = ps[0], prev = ps[0];
    const flush = () => hits.push({ a: docs[a].id, b: docs[b].id, len: prev - start + n, sample: docs[a].words.slice(start, prev + n).join(" ") });
    for (let t = 1; t < ps.length; t++) {
      if (ps[t] === prev + 1) prev = ps[t];
      else { flush(); start = prev = ps[t]; }
    }
    flush();
  }
  return hits.sort((x, y) => y.len - x.len);
}
