"use client";
import type { HudState } from "@/features/typing/ui/TypingSurface";
import { SEGMENT_MS, WARNING_REMAINING_MS, type ExamKind } from "../domain/config";
import type { ExamRules } from "../domain/rules";
import { EXAM_META, fmtClock, fmtNum } from "./exam-meta";

                                                                    
export default function ExamHud({ kind, rules, state }: { kind: ExamKind; rules: ExamRules; state: HudState }) {
  const meta = EXAM_META[kind];
  const remaining = state.remainingMs ?? 0;
  const warning = state.phase !== "idle" && remaining > 0 && remaining <= WARNING_REMAINING_MS;
  const secs = Math.ceil(remaining / 1000);
  const announce = state.phase === "idle" ? "" : remaining <= WARNING_REMAINING_MS ? `Còn ${secs} giây` : remaining <= 30_000 ? "Còn dưới 30 giây" : "";
  const pace = state.elapsedMs >= 3000 ? state.live.matchedChars / 5 / (state.elapsedMs / 60000) : 0;
  const liveAcc = Math.round(state.live.accuracy);
  const accCls = liveAcc >= 95 ? "is-mint" : liveAcc >= 85 ? "is-amber" : "is-coral";
  const pct = Math.round(state.textProgress * 100);
  const statusLabel = state.phase === "idle" ? "Sẵn sàng" : state.phase === "confirm" ? "Chốt bài" : warning ? "Sắp hết giờ" : "Đang thi";
  const segs = Math.max(1, Math.round(rules.durationMs / SEGMENT_MS));

  return (
    <section className={`ex-hud-bar ex-${kind}${warning ? " is-warning" : ""}`} aria-label={`${meta.title} · cấp ${rules.level.label}`}>
      <div className="ex-hud-bar-inner">
        <div className="ex-hud-id">
          <span className="ex-hud-mode">{meta.eyebrow}</span>
          <span className="ex-hud-lv">{rules.level.label}</span>
          <span className={`ex-hud-live${state.phase === "running" ? " is-active" : ""}${warning ? " is-warn" : ""}`}>
            <i aria-hidden="true" />
            {statusLabel}
          </span>
        </div>

        <div className="ex-hud-stats">
          <div className={`ex-hud-stat is-timer${warning ? " is-warn" : ""}${state.phase === "idle" ? " is-idle" : ""}`} role="timer" aria-label="Thời gian còn lại">
            <small>Còn lại</small>
            <strong className="mono">{fmtClock(Math.max(0, remaining))}</strong>
          </div>

          <div className="ex-hud-stat">
            <small>Tốc độ</small>
            <strong className="mono is-accent">{fmtNum(pace, 0)} <em>WPM</em></strong>
          </div>

          <div className="ex-hud-stat">
            <small>Chính xác</small>
            <strong className={`mono ${accCls}`}>{liveAcc}%</strong>
          </div>

          <div className="ex-hud-stat">
            <small>Tiến độ</small>
            <strong className="mono">{pct}%</strong>
          </div>
        </div>
      </div>

      {kind === "text" && segs > 1 ? (
        <div className="ex-hud-seg-rail" aria-hidden="true">
          {Array.from({ length: segs }, (_, i) => (
            <i key={i}><b style={{ width: `${Math.max(0, Math.min(1, (state.elapsedMs - i * SEGMENT_MS) / SEGMENT_MS)) * 100}%` }} /></i>
          ))}
        </div>
      ) : (
        <div className="ex-hud-rail" role="progressbar" aria-label="Tiến độ bài thi" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <span style={{ width: `${pct}%` }} />
        </div>
      )}

      <span className="sr-only" aria-live="assertive">{announce}</span>
    </section>
  );
}
