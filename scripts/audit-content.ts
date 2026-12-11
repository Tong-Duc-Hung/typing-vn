   
                                                                                                             
                                                                                                                                   
                                                                                                                              
                                                                             
   
import fs from "node:fs";
import path from "node:path";
import type { ExerciseContent } from "../src/curriculum/types";
import { runAudit, toItems, type Finding } from "../src/curriculum/audit";
import { validate } from "../src/curriculum/validate";
import { isMultiline, levelOf } from "../src/curriculum/progression";
import { isAssessmentId, isAssessmentVariantId, LEVELS, MINI_LESSONS_PER_MAIN } from "../src/curriculum/spec";

const root = path.resolve(import.meta.dirname, "..", "curriculum");
const args = process.argv.slice(2);
const flag = (n: string) => args.includes(n);
const val = (n: string, d: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : d);
const version = val("--version", "v1");
const load = (...p: string[]) => JSON.parse(fs.readFileSync(path.join(root, ...p), "utf8")) as ExerciseContent[];

export function loadCourse(ver: string): ExerciseContent[] {
  const assessmentFile = path.join(root, "assessments", `${ver}.json`);
  const assessments = fs.existsSync(assessmentFile) ? load("assessments", `${ver}.json`) : load("assessments", "v1.json");
  return [...[1, 2, 3, 4, 5, 6].flatMap((l) => load("content", ver, `c${l}.json`)), ...assessments];
}

const all = loadCourse(version);
const lessons = all.filter((e) => !isAssessmentId(e.id));
const assessmentCount = all.length - lessons.length;
const isCurrentContent = all.some((e) => e.contentVersion === "v2");
const speedText = JSON.parse(fs.readFileSync(path.join(root, "speedtest", "v1-text.json"), "utf8")) as { levels: Record<string, { id: string; text: string }[]> };
const speedBank = Object.values(speedText.levels).flat();
const allowFile = path.join(root, "audit-allowlist.json");
const allow: { sentences?: { text: string; reason: string }[] } = fs.existsSync(allowFile) ? JSON.parse(fs.readFileSync(allowFile, "utf8")) : {};

const structureErrors: string[] = [];
if (isCurrentContent) {
  const expectedSymbols = "@#%&*_+={}[]";
  if (lessons.length !== 270) structureErrors.push(`*: cần 270 bài luyện, có ${lessons.length}`);
  for (let level = 1; level <= 6; level++) {
    const levelItems = lessons.filter((e) => levelOf(e.id) === level);
    if (levelItems.length !== 45) structureErrors.push(`C${level}: cần 45 bài luyện, có ${levelItems.length}`);
    for (let main = 1; main <= 5; main++) {
      const mainItems = levelItems.filter((e) => e.id.startsWith(`C${level}-B${main}-`));
      if (mainItems.length !== MINI_LESSONS_PER_MAIN) structureErrors.push(`C${level}-B${main}: cần ${MINI_LESSONS_PER_MAIN} bài nhỏ, có ${mainItems.length}`);
      const expectedTitle = LEVELS[level - 1].mains[main - 1].title;
      for (const e of mainItems) {
        if (e.kind !== "TEXT") structureErrors.push(`${e.id}: kind phải là TEXT`);
        if ("actionSteps" in e) structureErrors.push(`${e.id}: không được có actionSteps`);
        if (e.contentVersion !== "v2") structureErrors.push(`${e.id}: contentVersion phải là v2`);
        if (!e.title.startsWith(`${expectedTitle}: `)) structureErrors.push(`${e.id}: title không khớp tên bài chính "${expectedTitle}"`);
        const objective = e.title.slice(expectedTitle.length + 2);
        if (e.objectives[0] !== objective) structureErrors.push(`${e.id}: objectives[0] không khớp title`);
        if (e.structured !== undefined && typeof e.structured !== "boolean") structureErrors.push(`${e.id}: structured không phải boolean`);
        if (level <= 5 && [...expectedSymbols].some((symbol) => e.promptText.includes(symbol))) {
          structureErrors.push(`${e.id}: dùng ký hiệu chỉ được mở khóa ở Cấp 6`);
        }
        if (level === 1 && [...e.promptText].some((char) => char !== " " && !"asdfghjkl;".includes(char))) {
          structureErrors.push(`${e.id}: Cấp 1 chỉ được dùng hàng cơ sở và Space`);
        }
        if (level === 2 && (/\d/.test(e.promptText) || /[^\x00-\x7F]/.test(e.promptText))) {
          structureErrors.push(`${e.id}: Cấp 2 không được có chữ số hoặc dấu tiếng Việt`);
        }
        if (level === 4 && (e.promptText.includes("\n") || (main <= 3 && /\d/.test(e.promptText)))) {
          structureErrors.push(`${e.id}: Cấp 4 phải một dòng và B1–B3 không được có chữ số`);
        }
        if (level === 5 && main === 1 && e.promptText.includes("\n")) {
          structureErrors.push(`${e.id}: C5-B1 phải là đoạn văn liền mạch`);
        }
        if (level === 5 && (main === 2 || main === 3) && !e.promptText.includes("\n")) {
          structureErrors.push(`${e.id}: C5-B${main} phải có bố cục nhiều dòng`);
        }
      }
    }
  }
  const firstLesson = lessons.find((e) => e.id === "C1-B1-01");
  if (!firstLesson?.promptText.includes(" ")) structureErrors.push("C1-B1-01: Space phải có ngay từ bài đầu tiên");
  const c6b1 = lessons.filter((e) => e.id.startsWith("C6-B1-")).map((e) => e.promptText).join("");
  const missingSymbols = [...expectedSymbols].filter((symbol) => !c6b1.includes(symbol));
  if (missingSymbols.length) structureErrors.push(`C6-B1: thiếu ký hiệu ${missingSymbols.join(" ")}`);
  const expectedAssessments = [
    "C1-AS", "C2-AS", "C3-AS",
    ...[4, 5, 6].flatMap((level) => [1, 2, 3, 4, 5].map((variant) => `C${level}-AS-V${variant}`)),
  ];
  const actualAssessments = all.filter((e) => isAssessmentId(e.id)).map((e) => e.id).sort();
  if (assessmentCount !== 18 || expectedAssessments.some((id) => !actualAssessments.includes(id)) || actualAssessments.some((id) => !expectedAssessments.includes(id))) {
    structureErrors.push(`*: danh sách đề tổng kết không khớp 18 mã: ${actualAssessments.join(", ")}`);
  }
}
const structural = validate(all, { multiline: isMultiline, strict: isCurrentContent });
structural.errors.unshift(...structureErrors);
const audit = runAudit(toItems(lessons), {
  speedBank,
  allowSentences: new Set((allow.sentences ?? []).map((s) => s.text)),
});

const errors: Finding[] = [...structural.errors.map<Finding>((m) => ({ severity: "error", code: "STRUCT", ids: [m.split(":")[0]], message: m })), ...audit.findings.filter((f) => f.severity === "error")];
const warns: Finding[] = [...structural.warnings.map<Finding>((m) => ({ severity: "warn", code: "STRUCT", ids: [m.split(":")[0]], message: m })), ...audit.findings.filter((f) => f.severity === "warn")];

const byCode = (list: Finding[]) => {
  const m = new Map<string, number>();
  for (const f of list) m.set(f.code, (m.get(f.code) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

const c = audit.counts;
const st = audit.sentenceTotals;
const lines: string[] = [];
lines.push(`# Kiểm toán nội dung — phiên bản ${version} (tự sinh bằng scripts/audit-content.ts)`);
lines.push("");
lines.push(`Số bài học: **${c.lessons}** (${Object.entries(c.byLevel).map(([l, n]) => `C${l}: ${n}`).join(", ")}); kiểm định cấu trúc ${assessmentCount} đề tổng kết/biến thể${all.some((e) => isAssessmentVariantId(e.id)) ? " (độ dài biến thể được tính theo thời lượng thi)" : ""}.`);
lines.push("");
lines.push("## Kết quả");
lines.push("");
lines.push("| Hạng mục | Số lượng |");
lines.push("|---|---|");
lines.push(`| Lỗi bắt buộc phải sửa (error) | **${errors.length}** |`);
lines.push(`| Cảnh báo cần người đọc xem (warn) | **${warns.length}** |`);
lines.push(`| Cặp bài trùng toàn văn bản | ${c.exactTextDup} |`);
lines.push(`| Câu hoàn chỉnh trùng nguyên văn giữa các bài (nhóm / lượt xuất hiện) | ${c.sentenceDupGroups} / ${c.sentenceDupOccurrences} |`);
lines.push(`| Đoạn trùng nguyên văn | ${c.paragraphDupGroups} |`);
lines.push(`| Nhóm câu chỉ khác tên riêng/số (cùng khung câu) | ${c.skeletonDupGroups} |`);
lines.push(`| Chuỗi từ dài bị sao chép (≥ 8 từ liên tiếp) | ${c.chainErrors} |`);
lines.push(`| Chuỗi từ giống nhau 6–7 từ (xem lại) | ${c.chainWarnings} |`);
lines.push(`| Cặp câu gần giống (xem lại / sửa) | ${c.nearSentencePairs} |`);
lines.push(`| Cặp bài gần giống ở mức bài | ${c.nearLessonPairs} |`);
lines.push(`| Từ dùng chung giữa các bài từ vựng C3 (số từ / số cặp bài) | ${c.wordlistReusedWords} / ${c.wordlistReusePairs} |`);
lines.push(`| Chuỗi nhóm phím C1–C2 trùng giữa hai bài | ${c.drillChainErrors} |`);
lines.push("");
lines.push(`Câu trong văn bản cấp 4–6: ${st.total} câu, ${st.unique} câu khác nhau; câu hoàn chỉnh (≥ 4 từ, hoặc ≥ 3 từ có dấu kết câu): ${st.fullTotal}, khác nhau: ${st.fullUnique}.`);
lines.push("");
lines.push("### Phân loại theo mã");
lines.push("");
lines.push("| Mức | Mã | Số lượng |");
lines.push("|---|---|---|");
for (const [k, n] of byCode(errors)) lines.push(`| error | ${k} | ${n} |`);
for (const [k, n] of byCode(warns)) lines.push(`| warn | ${k} | ${n} |`);
if (!errors.length && !warns.length) lines.push("| — | không có phát hiện | 0 |");
lines.push("");
lines.push("Phạm vi so sánh trùng lặp: **các bài học** (mọi cấp với nhau). Đề tổng kết/biến thể được kiểm định cấu trúc riêng; không đưa vào so sánh trùng với bài học vì chúng là ngân hàng đề thay thế. Các phép so sánh gồm văn bản, câu, đoạn, khung câu, chuỗi từ liên tiếp, thứ tự từ, danh sách từ và chuỗi phím. Jaccard không được dùng riêng để kết luận.");
lines.push("");

const sample = (list: Finding[], n = 25) => list.slice(0, n).map((f) => `- [${f.code}] ${f.ids.join(", ")} — ${f.message}`);
if (errors.length) { lines.push("## Lỗi bắt buộc (mẫu)", "", ...sample(errors, 40), ""); }
if (warns.length) { lines.push("## Cảnh báo (mẫu)", "", ...sample(warns, 40), ""); }

                             
lines.push("## Độ khó theo bài chính (trung bình các bài nhỏ)");
lines.push("");
lines.push("| Cấp-Bài chính | Số ký tự TB | Số từ TB | Độ dài từ TB | Mật độ dấu thanh | Chữ hoa | Chữ số | Ký hiệu | Phức tạp nội dung | Gõ liên tục | Độ khó |");
lines.push("|---|---|---|---|---|---|---|---|---|---|---|");
const groups = new Map<string, string[]>();
for (const e of all) if (e.kind === "TEXT" && !isAssessmentId(e.id)) { const g = e.id.slice(0, 5); groups.set(g, [...(groups.get(g) ?? []), e.id]); }
const mean = (ids: string[], f: (m: ReturnType<typeof audit.metrics.get> & object) => number) => ids.reduce((a, id) => a + f(audit.metrics.get(id)!), 0) / ids.length;
let prevLevelMean = 0;
const levelMeans: Record<number, number[]> = {};
for (const [g, ids] of groups) {
  const d = mean(ids, (m) => m.difficulty);
  (levelMeans[levelOf(g)] ??= []).push(d);
  lines.push(`| ${g} | ${mean(ids, (m) => m.chars).toFixed(0)} | ${mean(ids, (m) => m.words).toFixed(0)} | ${mean(ids, (m) => m.avgWordLen).toFixed(2)} | ${mean(ids, (m) => m.toneDensity).toFixed(2)} | ${mean(ids, (m) => m.upper).toFixed(1)} | ${mean(ids, (m) => m.digits).toFixed(1)} | ${mean(ids, (m) => m.symbols).toFixed(1)} | ${mean(ids, (m) => m.complexity).toFixed(2)} | ${mean(ids, (m) => m.sustain).toFixed(2)} | ${d.toFixed(2)} |`);
}
lines.push("");
lines.push("Độ khó = **phức tạp nội dung** (mật độ chữ hoa, chữ số, ký hiệu, dấu thanh, chữ có dấu phụ, độ dài từ; tính theo 100 ký tự, nên văn bản dài không tự nhiên bị tính khó hơn) + **gánh nặng gõ liên tục** (độ dài theo log, nhiều dòng, độ dài câu). Chỉ số dùng để phát hiện bài lệch khỏi lộ trình, không thay thế đánh giá sư phạm. Chuỗi phím C1–C2 chỉ so sánh trong nội bộ cấp.");
lines.push("");
for (const [l, arr] of Object.entries(levelMeans)) { const m = arr.reduce((a, b) => a + b, 0) / arr.length; if (Number(l) >= 3 && prevLevelMean && m < prevLevelMean) lines.push(`- ⚠ độ khó trung bình cấp ${l} (${m.toFixed(2)}) thấp hơn cấp trước (${prevLevelMean.toFixed(2)})`); if (Number(l) >= 3) prevLevelMean = m; }

const md = lines.join("\n") + "\n";
if (flag("--write")) fs.writeFileSync(path.join(root, "AUDIT.md"), md);
if (flag("--json")) fs.writeFileSync(path.resolve(val("--json", "audit.json")), JSON.stringify({ version, counts: c, sentenceTotals: st, errors: errors.length, warnings: warns.length, byCodeErrors: byCode(errors), byCodeWarnings: byCode(warns), errorSamples: errors.slice(0, 200), warnSamples: warns.slice(0, 200) }, null, 1));
console.log(md.split("\n").slice(0, 60).join("\n"));
console.log(`\nTổng: ${errors.length} lỗi, ${warns.length} cảnh báo`);
if (errors.length && !flag("--no-fail")) process.exit(1);
