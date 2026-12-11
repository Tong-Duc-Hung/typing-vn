"use client";
import Link from "next/link";
import AccuracyRing from "@/features/typing/ui/AccuracyRing";
import { EXAM_LEVELS, type ExamKind } from "../domain/config";
import { describeNext, examComment } from "../domain/feedback";
import type { Criterion, NextStep } from "../domain/rules";
import type { ExamMetrics } from "../domain/scoring";
import type { ExamProgress } from "../domain/progress";
import { EXAM_META, fmtClock, fmtNum, fmtSeconds } from "./exam-meta";

export interface ExamResultData {
  saved: boolean; level?: number; isPassed?: boolean; minWpm?: number; minAccuracy?: number;
  exam?: { kind: ExamKind; limitMs: number; rankEligible: boolean; metrics: ExamMetrics; criteria: Criterion[]; achievedLevel: number | null; next: NextStep };
  progress?: Record<ExamKind, ExamProgress>;
}
const HREF: Record<ExamKind, string> = { speed: "/speed-test/time", text: "/speed-test/text" };
const levelName = (l: number) => EXAM_LEVELS[l - 1]?.label ?? String(l);

function CriterionRow({ c }: { c: Criterion }) {
  const ratio = c.comparator === "≥" ? Math.min(1, c.required ? c.actual / c.required : 1) : c.comparator === "≤" ? Math.min(1, c.actual ? c.required / c.actual : 1) : c.passed ? 1 : 0;
  const text = `${fmtNum(c.actual, 2)}${c.unit === "%" ? "%" : ` ${c.unit}`} (yêu cầu ${c.comparator} ${fmtNum(c.required, 2)}${c.unit === "%" ? "%" : ` ${c.unit}`})`;
  const gap = c.passed ? "" : c.comparator === "≥" ? `Thiếu ${fmtNum(c.required - c.actual, 2)}${c.unit === "%" ? " điểm" : ` ${c.unit}`}` : c.comparator === "≤" ? `Vượt ${c.actual - c.required} ${c.unit}` : "";
  return (
    <li className={`ex-crit ${c.passed ? "is-pass" : "is-fail"}`}>
      <span className="ex-crit-mark" aria-hidden="true">{c.passed ? "✓" : "✕"}</span>
      <div>
        <strong>{c.label}</strong>
        <small>{text}{gap ? ` · ${gap}` : ""}</small>
        <div className="ex-track" aria-hidden="true"><span style={{ width: `${ratio * 100}%` }} /></div>
      </div>
      <b className="sr-only">{c.passed ? "Đạt" : "Chưa đạt"}</b>
    </li>
  );
}

export default function ExamResult({ kind, level, r, loggedIn, onRetry, onLevel, onChangeConfig, saveError, onRetrySave }: {
  kind: ExamKind; level: number; r: ExamResultData; loggedIn: boolean; onRetry: () => void; onLevel: (l: number) => void; onChangeConfig: () => void; saveError?: string; onRetrySave?: () => void;
}) {
  const ex = r.exam; const meta = EXAM_META[kind];
  if (!ex) return null;
  const m = ex.metrics; const passed = !!r.isPassed;
  const rules = { level: EXAM_LEVELS[level - 1], minWpm: r.minWpm ?? 0, minAccuracy: r.minAccuracy ?? 0 };
  const comment = examComment(kind, { passed, achievedLevel: ex.achievedLevel, criteria: ex.criteria, failed: ex.criteria.filter((c) => !c.passed), rules: { kind, durationMs: m.durationMs, ...rules } }, m);
  const best = r.progress?.[kind]?.bestLevel;
  const next = ex.next;
  const rankNote = ex.rankEligible ? null : `Thời gian ${fmtSeconds(ex.limitMs)} khác thời gian chuẩn, nên lượt này không thay đổi cấp bậc của bạn.`;
  const accTone = m.accuracy >= 95 ? "mint" : m.accuracy >= 85 ? "amber" : "coral";

  return (
    <section className={`ex-res-bento ex-${kind} ${passed ? "is-passed" : "is-failed"}`} aria-live="polite" aria-label="Kết quả bài kiểm tra">
      
      <article className={`ex-spot ${passed ? "is-pass" : "is-fail"}`}>
        <div className="ex-spot-top">
          <span className="ex-spot-chip">{meta.eyebrow}</span>
          <span className="ex-spot-lv">Cấp {level} · {levelName(level)}</span>
          <span className={`ex-spot-save${r.saved ? "" : " is-unsaved"}`}>
            <i aria-hidden="true" />
            {r.saved ? "Đã lưu" : "Chưa lưu"}
          </span>
        </div>

        <div className="ex-spot-head">
          <div className="ex-verdict-row">
            <span className={`ex-verdict-pill ${passed ? "is-pass" : "is-fail"}`}>{passed ? "ĐẠT CẤP ĐỘ" : "CHƯA ĐẠT"}</span>
            <span className="ex-spot-dur mono">{fmtSeconds(ex.limitMs)}</span>
          </div>
          <h1>{passed ? `Chinh phục cấp ${levelName(level)}` : `Chưa đạt cấp ${levelName(level)}`}</h1>
          <p>{passed ? `Cấp ${levelName(level)} đã được công nhận cho ${meta.title.toLowerCase()}.` : "Chưa đủ toàn bộ tiêu chí của cấp này. Bạn có thể thi lại ngay với đề mới."}</p>
        </div>

        <div className="ex-spot-stage">
          <div className="ex-spot-wpm">
            <small>TỐC ĐỘ THỰC (NET WPM)</small>
            <div className="ex-spot-wpm-val">
              <strong className="mono">{fmtNum(m.netWpm, 1)}</strong>
              <span>WPM</span>
            </div>
            <div className="ex-spot-wpm-sub">
              <span className="ex-tier-pill">Mục tiêu ≥ {rules.minWpm}</span>
              <span className="mono">CPM {fmtNum(m.cpm, 0)}</span>
            </div>
          </div>
          <AccuracyRing value={m.accuracy} size={134} tone={accTone} />
        </div>

        {(loggedIn && best !== undefined) || rankNote ? (
          <div className="ex-spot-chips">
            {loggedIn && best !== undefined && <span className="ex-spot-lv">Cấp cao nhất: <b>{best ? levelName(best) : "chưa có"}</b></span>}
            {rankNote && <span className="ex-spot-lv">Không tính cấp bậc</span>}
          </div>
        ) : null}

        <div className="ex-spot-dock">
          <div className="ex-spot-actions">
            {next.type === "advance" && <button className="btn" onClick={() => onLevel(next.level)}>{describeNext(next, levelName)}</button>}
            {next.type === "step-down" && <button className="btn" onClick={() => onLevel(next.level)}>{describeNext(next, levelName)}</button>}
            <button className={next.type === "retry" ? "btn" : "btn ghost"} onClick={onRetry}>Thi lại cấp {levelName(level)}</button>
            <button type="button" className="btn ghost" onClick={onChangeConfig}>Đổi cấp / thời gian</button>
            {(["speed", "text"] as ExamKind[]).filter((k) => k !== kind).map((k) => (
              <Link key={k} href={HREF[k]} className="btn ghost">{EXAM_META[k].title} →</Link>
            ))}
          </div>
        </div>
      </article>

      
      <div className="ex-res-analytics">
        <div className="ex-res-strip">
          <article className="ex-res-tile is-accent">
            <small>Gross WPM</small>
            <strong className="mono">{fmtNum(m.grossWpm, 1)}</strong>
            <span>CPM {fmtNum(m.cpm, 0)}</span>
          </article>
          <article className="ex-res-tile is-blue">
            <small>Thời gian</small>
            <strong className="mono">{fmtClock(m.durationMs)}</strong>
            <span>{m.endReason === "time" ? "Hết giờ" : m.endReason === "completed" ? "Hoàn thành đề" : "Dừng sớm"}</span>
          </article>
          <article className="ex-res-tile is-mint">
            <small>Ký tự xử lý</small>
            <strong className="mono">{m.charsProcessed}</strong>
            <span>{m.mistakeUnits} từ sai</span>
          </article>
          <article className={`ex-res-tile ${m.uncorrectedErrors === 0 ? "is-mint" : "is-coral"}`}>
            <small>Lỗi chốt · Sửa</small>
            <strong className="mono">{m.uncorrectedErrors} <em>/ {m.corrections}</em></strong>
            <span>Lỗi chưa sửa / Backspace</span>
          </article>
        </div>

        <section className="ex-bento-card" aria-label="Tiêu chí đánh giá">
          <div className="ex-bento-head">
            <h2>Tiêu chí đánh giá cấp {levelName(level)}</h2>
            <span className="ex-bento-tag">{ex.criteria.filter((c) => c.passed).length}/{ex.criteria.length} tiêu chí đạt</span>
          </div>
          <ul className="ex-crits">{ex.criteria.map((c) => <CriterionRow key={c.key} c={c} />)}</ul>
        </section>

        <section className="ex-bento-card is-grow" aria-label="Nhận xét & độ ổn định">
          <div className="ex-bento-head">
            <h2>Nhận xét &amp; phân tích nhịp gõ</h2>
            {m.consistency !== null && <span className="ex-bento-tag">Ổn định {m.consistency}%</span>}
          </div>
          <p className="ex-bento-comment">{comment}</p>
          {rankNote && <p className="ex-bento-sub">{rankNote}</p>}

          {kind === "text" && m.segments.length > 0 && (
            <div className="ex-stability">
              <div className="ex-bars-head">
                <span>Net WPM theo từng 30 giây</span>
                <strong>{m.sustain !== null ? `Giữ tốc độ ${m.sustain}%` : ""}</strong>
              </div>
              <div className="ex-spark" role="img" aria-label={`Tốc độ các khoảng: ${m.segments.map((s) => fmtNum(s, 0)).join(", ")} WPM`}>
                {(() => {
                  const top = Math.max(1, ...m.segments, rules.minWpm);
                  return m.segments.map((s, i) => (
                    <i key={i} style={{ height: `${Math.max(8, (s / top) * 100)}%` }} className={s >= rules.minWpm ? "is-ok" : ""}>
                      <b>{fmtNum(s, 0)}</b>
                    </i>
                  ));
                })()}
              </div>
            </div>
          )}

          {!r.saved && !loggedIn && (
            <aside className="ex-bento-note">
              Kết quả này <b>chưa được lưu</b> vì bạn chưa đăng nhập. <Link href="/register">Đăng ký</Link> hoặc <Link href="/login">đăng nhập</Link> để lưu lịch sử và cấp bậc.
            </aside>
          )}
          {saveError && (
            <aside className="ex-bento-note is-error" role="alert">
              Không lưu được kết quả: {saveError} {onRetrySave && <button type="button" className="ex-link" onClick={onRetrySave}>Lưu lại</button>}
            </aside>
          )}
        </section>
      </div>
    </section>
  );
}
