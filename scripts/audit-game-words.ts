   
                                                                               
                        
                                                       
   
import fs from "node:fs";
import path from "node:path";
import { auditBank } from "../src/features/games/domain/words/audit";
import { BANK_VERSION, BASE_WORDS } from "../src/features/games/domain/words/bank";
import { LEVEL_BANDS, SOURCE_RATIO } from "../src/features/games/domain/words/engine";
import { wordKeyOf } from "../src/features/games/domain/words/profile";
import { loadCurriculum, loadExamBank } from "../src/curriculum/loader";
import { syllableOk } from "../src/curriculum/syllable";

const corpus = new Set<string>();
const add = (t: string) => {
  for (const w of t.normalize("NFC").toLowerCase().match(/\p{L}+/gu) ?? []) corpus.add(wordKeyOf(w));
};
const cur = loadCurriculum();
for (const e of [...cur.exercises.values(), ...cur.assessments.values()]) if (e.kind === "TEXT" && Number(e.id[1]) >= 3) add(e.promptText);
const examBank = loadExamBank();
for (const levels of Object.values(examBank.kinds)) {
  for (const units of Object.values(levels)) {
    for (const unit of units) add(unit.text);
  }
}

const r = auditBank(undefined, { syllableOk, knownSyllable: (s) => corpus.has(wordKeyOf(s)) });
const errors = r.issues.filter((i) => i.level === "error");
const warns = r.issues.filter((i) => i.level === "warn");

const lines: string[] = [];
lines.push(`# Kiểm định kho từ dùng chung (BASE_WORDS) — phiên bản ${BANK_VERSION}`, "");
lines.push("Sinh tự động bởi `npm run audit:words`. Không sửa tay.", "");
lines.push(`- Mục thô: **${r.rawTotal}**, mục hợp lệ sau khử trùng: **${r.total}** (yêu cầu 1.000–2.000)`);
lines.push(`- Lỗi: **${errors.length}**, cảnh báo: **${warns.length}** (cảnh báo = tiếng chưa gặp trong văn bản khóa học, cần người đọc rà lại)`, "");
lines.push("## Theo chủ đề", "", "| Chủ đề | Số từ |", "|---|---:|");
for (const [t, n] of Object.entries(r.byTheme)) lines.push(`| ${t} | ${n} |`);
lines.push("", "## Theo độ dài (ký tự, tính cả dấu cách)", "", "| Độ dài | Số từ |", "|---:|---:|");
for (const [l, n] of Object.entries(r.byLen)) lines.push(`| ${l} | ${n} |`);
lines.push("", "## Theo số tiếng", "", "| Số tiếng | Số từ |", "|---:|---:|");
for (const [l, n] of Object.entries(r.bySyllables)) lines.push(`| ${l} | ${n} |`);
for (const game of ["DEFENSE", "SURVIVAL"] as const) {
  lines.push("", `## Dải từ theo màn — ${game === "DEFENSE" ? "Typing Defense" : "Typing Survival"}`, "", "| Màn | Độ dài | Điểm phức tạp | Số từ trong dải | Độ dài TB | Phức tạp TB | Số phím TB |", "|---:|---|---|---:|---:|---:|---:|");
  r.pools[game].forEach((p, i) => {
    const b = LEVEL_BANDS[game][i];
    lines.push(`| ${p.level} | ${b.minLen}–${b.maxLen} | ${b.minCx}–${b.maxCx} | ${p.pool} | ${p.meanLen} | ${p.meanCx} | ${p.meanKeys} |`);
  });
}
lines.push("", "## Tỷ lệ nguồn từ theo độ khó (BASE/ERROR)", "", "| Độ khó | BASE | ERROR |", "|---|---:|---:|");
for (const d of ["EASY", "NORMAL", "HARD"] as const) lines.push(`| ${d} | ${SOURCE_RATIO[d].base * 100}% | ${SOURCE_RATIO[d].error * 100}% |`);
if (errors.length) {
  lines.push("", "## Lỗi", "");
  for (const i of errors) lines.push(`- \`${i.code}\` ${i.detail}`);
}
if (warns.length) {
  lines.push("", "## Cảnh báo (rà soát bằng mắt)", "");
  for (const i of warns.slice(0, 300)) lines.push(`- \`${i.code}\` ${i.detail}`);
  if (warns.length > 300) lines.push(`- … và ${warns.length - 300} cảnh báo nữa`);
}
const out = path.join(process.cwd(), "src", "features", "games", "domain", "words", "AUDIT.md");
fs.writeFileSync(out, lines.join("\n") + "\n", "utf8");
console.log(`Kho từ: ${r.total} mục hợp lệ (${BASE_WORDS.length}); lỗi ${errors.length}; cảnh báo ${warns.length}. Báo cáo: ${path.relative(process.cwd(), out)}`);
for (const i of errors.slice(0, 40)) console.error(`✗ ${i.code} ${i.detail}`);
process.exit(errors.length ? 1 : 0);
