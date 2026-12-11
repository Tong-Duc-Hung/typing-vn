"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/client";
import TypingSurface, { type FinishPayload } from "@/features/typing/ui/TypingSurface";
import { EXAM_CONFIG, EXAM_LEVELS, EXAM_TEST_TYPE, MAX_LEVEL, type ExamKind } from "../domain/config";
import type { ExamRules } from "../domain/rules";
import type { ExamProgress } from "../domain/progress";
import ExamHud from "./ExamHud";
import ExamIntro, { type HistoryItem } from "./ExamIntro";
import ExamResult, { type ExamResultData } from "./ExamResult";
import { EXAM_META } from "./exam-meta";

type Stage = "intro" | "loading" | "countdown" | "running" | "submitting" | "result";

interface Prep {
  kind: ExamKind;
  textIds: string[];
  text: string;
  limitMs: number;
  level: number;
  rules: ExamRules;
  ticket: string;
}

interface SpeedResult extends ExamResultData {
  id?: string;
  wpm: number;
  accuracy: number;
  errorCount: number;
}

const storageKey = (kind: ExamKind, level: number) => `typing-vn-exam-last-${kind}-${level}`;

function readLast(kind: ExamKind, level: number): string[] {
  try {
    return JSON.parse(localStorage.getItem(storageKey(kind, level)) ?? "[]") as string[];
  } catch {
    return [];
  }
}

function writeLast(kind: ExamKind, level: number, ids: string[]) {
  try {
    localStorage.setItem(storageKey(kind, level), JSON.stringify(ids));
  } catch {
    // Không để chính sách chặn bộ nhớ trình duyệt làm gián đoạn lượt thi.
  }
}

export default function SpeedClient({
  loggedIn,
  screen,
  recentResults = [],
  progress,
}: {
  loggedIn: boolean;
  screen: ExamKind;
  recentResults?: HistoryItem[];
  progress?: ExamProgress;
}) {
  const kind = screen;
  const meta = EXAM_META[kind];
  const [stage, setStage] = useState<Stage>("intro");
  const [level, setLevel] = useState(() => Math.min(MAX_LEVEL, (progress?.bestLevel ?? 0) + 1));
  const [durationMs, setDurationMs] = useState(EXAM_CONFIG[kind].defaultDurationMs);
  const [prep, setPrep] = useState<Prep | null>(null);
  const [count, setCount] = useState(3);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [result, setResult] = useState<SpeedResult | null>(null);
  const [liveProgress, setLiveProgress] = useState(progress);
  const [recent, setRecent] = useState(() => recentResults.filter((item) => item.testType === EXAM_TEST_TYPE[kind]));
  const pending = useRef<FinishPayload | null>(null);

  const start = useCallback(async (selectedLevel = level, selectedDuration = durationMs) => {
    setError("");
    setSaveError("");
    setStage("loading");
    try {
      const previous = readLast(kind, selectedLevel).join(",");
      const params = new URLSearchParams({
        type: EXAM_TEST_TYPE[kind],
        assessment: kind,
        level: String(selectedLevel),
        duration: String(selectedDuration / 1000),
      });
      if (previous) params.set("previous", previous);
      const prepared = await api<Prep>(`/api/speed/prepare?${params.toString()}`);
      writeLast(kind, selectedLevel, prepared.textIds);
      setPrep(prepared);
      setLevel(selectedLevel);
      setDurationMs(selectedDuration);
      setCount(3);
      setStage("countdown");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Không tải được đề thi. Vui lòng kiểm tra kết nối rồi thử lại.");
      setStage("intro");
    }
  }, [durationMs, kind, level]);

  useEffect(() => {
    if (stage !== "countdown") return;
    if (count === 0) {
      setStage("running");
      return;
    }
    const timer = window.setTimeout(() => setCount((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [stage, count]);

  const submit = useCallback(async (attempt: FinishPayload) => {
    if (!prep) return;
    setStage("submitting");
    setSaveError("");
    pending.current = attempt;
    try {
      const saved = await api<SpeedResult>("/api/results/speed", {
        body: {
          testType: EXAM_TEST_TYPE[kind],
          level: prep.level,
          textIds: prep.textIds,
          ticket: prep.ticket,
          commitLog: attempt.commitLog,
          commitTimes: attempt.commitTimes,
          durationMs: attempt.durationMs,
          finalText: attempt.finalText,
          confirmedMissing: attempt.confirmedMissing,
          timeUp: attempt.timeUp,
          corrections: attempt.corrections,
        },
      });
      pending.current = null;
      setResult(saved);
      if (saved.progress) setLiveProgress(saved.progress[kind]);
      if (saved.saved && saved.exam) {
        setRecent((items) => [{
          id: saved.id ?? String(Date.now()),
          testType: EXAM_TEST_TYPE[kind],
          level: prep.level,
          passed: saved.exam!.rankEligible ? (saved.isPassed ?? null) : null,
          wpm: saved.exam!.metrics.netWpm,
          accuracy: saved.exam!.metrics.accuracy,
          errorCount: saved.exam!.metrics.errorCount,
          createdAt: new Date().toISOString(),
        }, ...items].slice(0, 10));
      }
      setStage("result");
    } catch (e) {
      setSaveError(e instanceof ApiError ? e.message : "Mất kết nối khi gửi kết quả. Hãy thử lưu lại.");
      setStage("result");
    }
  }, [kind, prep]);

  const retrySave = () => {
    if (pending.current) void submit(pending.current);
  };
  const retryExam = (selectedLevel: number) => {
    setResult(null);
    void start(selectedLevel);
  };
  const backToIntro = () => {
    pending.current = null;
    setPrep(null);
    setResult(null);
    setSaveError("");
    setStage("intro");
  };
  const leave = () => {
    if (window.confirm("Thoát sẽ hủy lượt thi này và không lưu kết quả. Bạn có chắc không?")) {
      backToIntro();
    }
  };

  if (stage === "countdown" && prep) {
    return (
      <div className={`ex-page ex-${kind}`}>
        <section className="ex-countdown" aria-live="assertive" aria-label="Chuẩn bị thi">
          <small>{meta.eyebrow} · {EXAM_LEVELS[prep.level - 1]?.label}</small>
          <strong className="mono" key={count}>{count || "BẮT ĐẦU"}</strong>
          <p>Đặt tay lên bàn phím. Đề đã được khóa; đồng hồ bắt đầu khi bạn gõ ký tự đầu tiên.</p>
          <button type="button" className="ex-link" onClick={() => { setStage("intro"); setPrep(null); }}>Hủy</button>
        </section>
      </div>
    );
  }

  if ((stage === "running" || stage === "submitting") && prep) {
    return (
      <div className={`ex-page ex-${kind} ex-live-page`}>
        <TypingSurface
          key={prep.ticket}
          target={prep.text}
          multiline={kind === "text"}
          displayMode={kind === "speed" ? "arc" : "paragraph"}
          limitMs={prep.limitMs}
          keyboardDefault={false}
          title={meta.title}
          referenceBadge={`${meta.eyebrow} · ${prep.rules.level.label}`}
          footerHint={kind === "speed" ? "Hết giờ bài tự kết thúc · không thể tạm dừng" : "Bài tự kết thúc khi hết giờ · không thể tạm dừng"}
          renderHud={(state) => <ExamHud kind={kind} rules={prep.rules} state={state} />}
          onFinish={submit}
        />
        <div className="ex-live-foot">
          <button type="button" className="ex-link" onClick={leave} disabled={stage === "submitting"}>Thoát bài thi</button>
        </div>
        {stage === "submitting" && <div className="ex-overlay" role="status"><div><strong>Đang xử lý</strong><span>Đang chấm và lưu kết quả…</span></div></div>}
      </div>
    );
  }

  if (stage === "result" && prep) {
    if (result?.exam) {
      return (
        <div className={`ex-page ex-${kind} ex-result-page`}>
          <ExamResult
            kind={kind}
            level={prep.level}
            r={result}
            loggedIn={loggedIn}
            saveError={saveError}
            onRetry={() => retryExam(prep.level)}
            onLevel={retryExam}
            onChangeConfig={backToIntro}
            onRetrySave={retrySave}
          />
        </div>
      );
    }
    return (
      <div className={`ex-page ex-${kind}`}>
        <section className="ex-card ex-fatal" role="alert">
          <h2>Không thể chấm hoặc lưu kết quả</h2>
          <p>{saveError || "Đã xảy ra lỗi không xác định."}</p>
          <div className="ex-cta">
            {pending.current && <button className="btn" onClick={retrySave}>Gửi lại kết quả</button>}
            <button className="btn ghost" onClick={() => retryExam(prep.level)}>Thi lại với đề khác</button>
            <button type="button" className="btn ghost" onClick={backToIntro}>Về màn chọn bài</button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <ExamIntro
      kind={kind}
      level={level}
      onLevel={setLevel}
      durationMs={durationMs}
      onDuration={setDurationMs}
      onStart={() => void start(level, durationMs)}
      loading={stage === "loading"}
      error={error}
      loggedIn={loggedIn}
      progress={liveProgress}
      recent={recent}
    />
  );
}
