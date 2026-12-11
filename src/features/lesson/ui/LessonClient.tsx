"use client";
import { useState } from "react";
import { api } from "@/lib/client";
import ResultPanel, { LinkBtn, type ResultData } from "@/features/typing/ui/ResultPanel";
import TypingSurface, { type FinishPayload } from "@/features/typing/ui/TypingSurface";

interface Props {
  mode: "exercise" | "assessment";
  id: string;
  level?: number;
  title: string;
  target: string;
  contentVersion: string;
  assessmentTicket?: string;
  multiline?: boolean;
  displayMode?: "paragraph" | "arc";
  nextHref?: string;
  hint?: string;
  tMs?: number;
}

export default function LessonClient(p: Props) {
  const [run, setRun] = useState(0);
  const [res, setRes] = useState<ResultData | null>(null);
  const [err, setErr] = useState("");
  const [target, setTarget] = useState(p.target);
  const [contentVersion, setContentVersion] = useState(p.contentVersion);
  const [assessmentTicket, setAssessmentTicket] = useState(p.assessmentTicket);
  const [timeLimitMs, setTimeLimitMs] = useState(p.tMs);
  const [multiline, setMultiline] = useState(p.multiline);
  const [restarting, setRestarting] = useState(false);
  const [failedPayload, setFailedPayload] = useState<FinishPayload | null>(null);
  const [retrying, setRetrying] = useState(false);
  const roadmapHref = p.mode === "assessment" ? `/roadmap?level=${p.level ?? 1}` : "/roadmap";

  async function restart() {
    setErr("");
    setFailedPayload(null);
    if (p.mode === "assessment" && p.level) {
      setRestarting(true);
      try {
        const next = await api<{ exercise: { promptText: string; contentVersion: string }; assessmentTicket: string; tMs: number }>(`/api/curriculum/assessment/${p.level}`);
        setTarget(next.exercise.promptText);
        setContentVersion(next.exercise.contentVersion);
        setAssessmentTicket(next.assessmentTicket);
        setTimeLimitMs(next.tMs);
        setMultiline(next.exercise.promptText.includes("\n"));
      } catch (e) {
        setErr((e as Error).message);
        setRestarting(false);
        return;
      }
      setRestarting(false);
    }
    setRes(null);
    setRun((n) => n + 1);
  }

  async function onFinish(f: FinishPayload) {
    setErr("");
    setFailedPayload(null);
    try {
      const body = { contentVersion, durationMs: f.durationMs, commitLog: f.commitLog, commitTimes: f.commitTimes, finalText: f.finalText, confirmedMissing: f.confirmedMissing, ...(p.mode === "assessment" ? { timeUp: f.timeUp, earlyFailure: f.earlyFailure, assessmentTicket } : {}) };
      const data = await api<ResultData>(p.mode === "assessment" ? "/api/results/assessments" : "/api/results/exercises", { body: p.mode === "assessment" ? { ...body, level: p.level } : { ...body, exerciseId: p.id } });
      setRes(data);
    } catch (e) {
      setFailedPayload(f);
      setErr((e as Error).message);
    }
  }

  async function retrySubmit() {
    if (!failedPayload || retrying) return;
    setRetrying(true);
    try {
      await onFinish(failedPayload);
    } finally {
      setRetrying(false);
    }
  }

  return (
    <div className="grid gap-4">
      {!res && (
        <TypingSurface
          key={run}
          target={target}
          multiline={multiline}
          limitMs={p.mode === "assessment" ? timeLimitMs ?? undefined : undefined}
          stopOnErrorRate={p.mode === "assessment" ? 0.3 : undefined}
          allowPause={p.mode === "exercise"}
          title={`${p.mode === "assessment" ? "Bài tổng kết · " : p.id + " · "}${p.title}`}
          intro={[p.hint, p.mode === "assessment" && timeLimitMs ? `Thời gian quy định ${Math.round(timeLimitMs / 1000)} giây. Không thể tạm dừng.` : null, p.mode === "assessment" && timeLimitMs ? "Đồng hồ bắt đầu đếm ngược khi bạn gõ." : "Bắt đầu gõ để tính giờ."].filter(Boolean).join(" ")}
          backHref={p.mode === "exercise" ? "/roadmap" : undefined}
          displayMode={p.mode === "assessment" ? (p.level && p.level <= 3 ? "arc" : "paragraph") : p.displayMode}
          onFinish={onFinish}
        />
      )}
      {err && (
        <div role="alert" className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <p style={{ color: "var(--coral)", margin: 0 }}>{err}</p>
          <div className="flex flex-wrap gap-2">
            {failedPayload && (
              <button className="btn" type="button" onClick={retrySubmit} disabled={retrying}>
                {retrying ? "Đang gửi lại…" : "Thử gửi lại"}
              </button>
            )}
            <button className="btn ghost" type="button" onClick={restart} disabled={restarting}>
              {restarting ? "Đang tạo đề mới…" : "Làm lại"}
            </button>
          </div>
        </div>
      )}
      {res && (
        <ResultPanel
          r={res}
          title={p.mode === "assessment" ? "Kết quả bài tổng kết" : "Kết quả luyện tập"}
          context={p.mode === "assessment" ? `Bài tổng kết · Cấp ${p.level}` : p.title}
          note={p.mode === "assessment"
            ? "Số sao được tính theo độ chính xác, thời gian hoàn thành và số lỗi của bài tổng kết."
            : "Lỗi được tính khi chốt từ; những lỗi sửa trước khi chốt sẽ không ảnh hưởng kết quả."}
          actions={
            <>
              <button className="btn" onClick={restart} disabled={restarting}>{restarting ? "Đang tạo đề mới…" : "Làm lại"}</button>
              {p.nextHref && <LinkBtn href={p.nextHref} ghost>Bài tiếp theo</LinkBtn>}
              <LinkBtn href={roadmapHref} ghost>Về lộ trình</LinkBtn>
            </>
          }
        />
      )}
    </div>
  );
}
