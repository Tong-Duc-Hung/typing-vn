"use client";
import Link from "next/link";
import { EXAM_CONFIG, EXAM_LEVELS, MAX_LEVEL, isStandardDuration, type ExamKind } from "../domain/config";
import { examRules } from "../domain/rules";
import type { ExamProgress } from "../domain/progress";
import { EXAM_META, fmtNum, fmtSeconds } from "./exam-meta";

export interface HistoryItem { id: string; testType: string; level?: number | null; passed?: boolean | null; wpm: number; accuracy: number; errorCount: number; createdAt: string }
const when = (v: string) => new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" }).format(new Date(v));

function LevelSelector({ kind, value, onChange, best }: { kind: ExamKind; value: number; onChange: (n: number) => void; best: number }) {
  return (
    <fieldset className="ex-field">
      <legend>1 · Chọn cấp độ</legend>
      <div className="ex-level-grid">
        {EXAM_LEVELS.map((lv) => {
          const r = examRules(kind, lv.id);
          const state = lv.id <= best ? "done" : lv.id === best + 1 ? "next" : "";
          return (
            <label key={lv.id} className={`ex-level ${value === lv.id ? "is-selected" : ""} ${state ? `is-${state}` : ""}`}>
              <input type="radio" name={`level-${kind}`} value={lv.id} checked={value === lv.id} onChange={() => onChange(lv.id)} />
              <b>{lv.id}</b><strong>{lv.label}</strong><small>{"\u00a0"}</small>
              <span>≥ {r.minWpm} WPM · {r.minAccuracy}%</span>
              <em>{state === "done" ? "Đã đạt" : state === "next" ? "Nên thử" : "\u00a0"}</em>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function DurationSelector({ kind, value, onChange }: { kind: ExamKind; value: number; onChange: (ms: number) => void }) {
  const standard = EXAM_CONFIG[kind].defaultDurationMs;
  return (
    <fieldset className="ex-field">
      <legend>2 · Chọn thời gian</legend>
      <div className="ex-duration-grid" role="radiogroup" aria-label="Thời gian thi">
        {EXAM_CONFIG[kind].durationOptionsMs.map((ms) => (
          <label key={ms} className={`ex-duration ${value === ms ? "is-selected" : ""}`}>
            <input type="radio" name={`duration-${kind}`} value={ms} checked={value === ms} onChange={() => onChange(ms)} />
            <strong className="mono">{fmtSeconds(ms)}</strong>
            <em>{ms === standard ? "Mốc chuẩn · tính xét nâng cấp" : "Luyện tập · không đổi cấp"}</em>
          </label>
        ))}
      </div>
      <p className="ex-hint">{isStandardDuration(kind, value) ? `Mốc chuẩn ${standard / 1000} giây được tính xét nâng cấp.` : `Thời lượng khác mốc chuẩn ${standard / 1000} giây chỉ chấm đạt/không đạt, không cập nhật cấp bậc.`}</p>
    </fieldset>
  );
}

function Requirements({ kind, level, durationMs }: { kind: ExamKind; level: number; durationMs: number }) {
  const r = examRules(kind, level, durationMs);
  const rows: [string, string][] = [["Tốc độ tối thiểu", `${r.minWpm} net WPM`], ["Độ chính xác tối thiểu", `${r.minAccuracy}%`]];
  rows.push(["Thời lượng", fmtSeconds(r.durationMs)]);
  return (
    <section className="ex-card ex-require" aria-label="Điều kiện đạt">
      <h3>Điều kiện đạt cấp {r.level.label}</h3>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p>Phải đạt <b>đồng thời</b> tốc độ và độ chính xác. {kind === "speed" ? "Gõ nhanh nhưng sai nhiều vẫn không đạt." : "Độ ổn định chỉ để phân tích, không phải điều kiện trượt."}</p>
    </section>
  );
}

function Standing({ progress, loggedIn }: { progress?: ExamProgress; loggedIn: boolean }) {
  const best = progress?.bestLevel ?? 0;
  const cur = best ? EXAM_LEVELS[best - 1] : null;
  return (
    <section className="ex-card ex-standing" aria-label="Cấp bậc hiện tại">
      <small>CẤP BẬC HIỆN TẠI</small>
      {loggedIn ? <>
        <strong>{cur ? cur.label : "Chưa có cấp"}</strong>
        <span>{cur ? `${cur.label} · ` : ""}{best < MAX_LEVEL ? `Có thể đạt tiếp: ${EXAM_LEVELS[best].label}` : "Bạn đã đạt cấp cao nhất"}</span>
        <div className="ex-rank-track" aria-hidden="true">{EXAM_LEVELS.map((l) => <i key={l.id} className={l.id <= best ? "is-on" : ""} />)}</div>
        <em>{progress && progress.attempts > 0 ? `${progress.attempts} lượt thi · ${progress.passes} đạt · WPM tốt nhất ${fmtNum(progress.bestWpm ?? 0)}` : "Chưa có lượt thi nào"}</em>
      </> : <>
        <strong>Chưa đăng nhập</strong>
        <span>Bạn vẫn thi được; cấp bậc và lịch sử chỉ được lưu khi có tài khoản.</span>
        <div className="ex-cta"><Link href="/register" className="btn">Đăng ký</Link><Link href="/login" className="btn ghost">Đăng nhập</Link></div>
      </>}
    </section>
  );
}

function History({ kind, items }: { kind: ExamKind; items: HistoryItem[] }) {
  const rows = items.slice(0, 6);
  return (
    <section className="ex-card ex-history" aria-label="Lịch sử thành tích">
      <h3>Lịch sử {EXAM_META[kind].title.toLowerCase()}</h3>
      {rows.length === 0 ? <p className="mute">Các lượt thi đã hoàn thành sẽ hiển thị tại đây.</p> : (
        <div className="ex-table-wrap"><table><thead><tr><th>Thời gian</th><th>Cấp</th><th>Kết quả</th><th>WPM</th><th>Chính xác</th><th>Lỗi</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}><td>{when(r.createdAt)}</td><td>{r.level ? EXAM_LEVELS[r.level - 1]?.label : "—"}</td>
              <td className={r.passed ? "is-pass" : r.passed === false ? "is-fail" : ""}>{r.passed == null ? "—" : r.passed ? "Đạt" : "Không đạt"}</td>
              <td><b>{fmtNum(r.wpm)}</b></td><td>{fmtNum(r.accuracy)}%</td><td>{r.errorCount}</td></tr>
          ))}</tbody></table></div>
      )}
    </section>
  );
}

                                                                       
function Signature({ kind, durationMs }: { kind: ExamKind; durationMs: number }) {
  if (kind === "speed") return <div className="ex-sign" aria-hidden="true"><strong className="mono">{durationMs / 1000}</strong><span>giây</span></div>;
  return <div className="ex-sign" aria-hidden="true"><strong className="mono">{Math.round(durationMs / 30000)}</strong><span>khoảng 30 giây</span><div className="ex-hero-segments">{Array.from({ length: Math.round(durationMs / 30000) }, (_, i) => <i key={i} />)}</div></div>;
}

export interface IntroProps {
  kind: ExamKind; level: number; onLevel: (n: number) => void; durationMs: number; onDuration: (ms: number) => void; onStart: () => void;
  loading: boolean; error: string; loggedIn: boolean; progress?: ExamProgress; recent: HistoryItem[];
}

                                                                    
export default function ExamIntro(p: IntroProps) {
  const meta = EXAM_META[p.kind];
  const r = examRules(p.kind, p.level, p.durationMs);
  const best = p.progress?.bestLevel ?? 0;
  return (
    <div className={`ex-page ex-${p.kind}`}>
      <section className="ex-hero">
        <header className="ex-head"><span className="ex-chip">{meta.eyebrow}</span><h1>{meta.title}</h1><p>{meta.goal}</p><em>{meta.tagline}</em></header>
        <Signature kind={p.kind} durationMs={p.durationMs} />
      </section>

      <div className="ex-main">
        <div className="ex-card ex-setup">
          <LevelSelector kind={p.kind} value={p.level} onChange={p.onLevel} best={best} />
          <DurationSelector kind={p.kind} value={p.durationMs} onChange={p.onDuration} />
          <div className="ex-start">
            <button type="button" className="ex-start-btn" onClick={p.onStart} disabled={p.loading} aria-busy={p.loading}>
              {p.loading ? "Đang tải đề thi…" : `${meta.startLabel} · ${r.level.label} · ${fmtSeconds(p.durationMs)}`}
            </button>
            <small>Sau khi bấm sẽ đếm ngược 3 · 2 · 1 rồi đề được khóa. Đồng hồ chạy khi bạn gõ ký tự đầu tiên.</small>
            {p.error && <p className="ex-error" role="alert">{p.error} <button type="button" className="ex-link" onClick={p.onStart}>Thử lại</button></p>}
          </div>
        </div>
        <aside className="ex-side">
          <Standing progress={p.progress} loggedIn={p.loggedIn} />
          <Requirements kind={p.kind} level={p.level} durationMs={p.durationMs} />
        </aside>
      </div>

      <div className="ex-grid is-info">
        <section className="ex-card ex-rules" aria-label="Cách tính điểm và quy định">
          <h3><span aria-hidden="true">▤</span> Cách tính điểm &amp; Quy định</h3>
          <div className="ex-rule-chips" aria-label="Chỉ số được đánh giá">{meta.indicators.map((t) => <span key={t}>{t}</span>)}</div>
          <ul>{meta.rules(p.durationMs / 1000).map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="ex-hint">Ngưỡng đánh giá nội bộ (cấu hình thực nghiệm), được hiệu chỉnh theo dữ liệu của sản phẩm.</p>
        </section>
        <History kind={p.kind} items={p.recent} />
      </div>
    </div>
  );
}
