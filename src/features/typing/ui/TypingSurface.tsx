"use client";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { InputTracker, TypingSession, displayState, glen, type TrackerAction } from "@/core/typing";
import { canon, graphemes, nfc, stripMarks } from "@/core/typing/normalize";
import KeyboardGuide, { keyFromCode } from "./KeyboardGuide";

/** Kết quả phiên gõ để caller lưu và phân loại trạng thái kết thúc. */
export interface FinishPayload {
  durationMs: number;
  commitLog: string[];
  commitTimes: number[];
  finalText: string;
  confirmedMissing?: boolean;
                                        
  timeUp?: boolean;
                                                     
  earlyFailure?: boolean;
                                                                              
  corrections?: number;
}

/** Trạng thái cần thiết để caller hiển thị HUD đồng bộ với phiên gõ. */
export interface HudState {
  phase: "idle" | "running" | "paused" | "confirm" | "done";
  elapsedMs: number;
  remainingMs: number | null;
                                                         
  timeProgress: number;
                                 
  textProgress: number;
                                                           
  live: { wpm: number; accuracy: number; errorCount: number;                                                                   matchedChars: number };
  composing: boolean;
}
type Phase = "idle" | "running" | "paused" | "confirm" | "done";

interface Props {
  target: string;
  multiline?: boolean;
                                                                                           
  allowPause?: boolean;
                                       
  limitMs?: number;
                                                             
  stopOnErrorRate?: number;
                                                                
  title?: string;
  intro?: string;
  backHref?: string;
  displayMode?: "paragraph" | "arc";
                                                                                                       
  /** Tự chuyển sang từ kế tiếp; mặc định bật ở chế độ arc. */
  autoAdvance?: boolean;
                                                                                        
  renderHud?: (s: HudState) => React.ReactNode;
                                                    
  referenceBadge?: string;
                                                         
  footerHint?: string;
                                                                       
  keyboardDefault?: boolean;
  /** Nhận kết quả sau khi phiên kết thúc; mỗi phiên chỉ gọi một lần. */
  onFinish: (p: FinishPayload) => void | Promise<void>;
}

const fmt = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}`;
// Đối chiếu dấu tổ hợp để không phụ thuộc cách IME hiển thị dấu tiếng Việt.
const IME_TONES: Record<string, string> = {
  s: "\u0301", "1": "\u0301",
  f: "\u0300", "2": "\u0300",
  r: "\u0309", "3": "\u0309",
  x: "\u0303", "4": "\u0303",
  j: "\u0323", "5": "\u0323",
};

/** Nhận diện phím Telex/VNI hợp lệ khi IME sửa dấu của ký tự trước đó. */
function isExpectedPhysicalKey(key: string, value: string, target: string): boolean {
  const actualBase = graphemes(stripMarks(value));
  const targetBase = graphemes(stripMarks(target));
  const actual = graphemes(value);
  const expected = graphemes(target);
  const position = actualBase.length;
  const expectedKey = targetBase[position]?.toLowerCase();
  const pressedKey = key === "\n" ? "\n" : key.toLowerCase();

  if (pressedKey === expectedKey) return true;

  const lastIndex = position - 1;
  if (lastIndex >= 0 && lastIndex < expected.length) {
    const wanted = expected[lastIndex].normalize("NFD");
    const typed = actual[lastIndex]?.normalize("NFD") ?? "";
    if (typed && !typed.includes("\u0302") && wanted.includes("\u0302") && (pressedKey === targetBase[lastIndex]?.toLowerCase() || pressedKey === "6")) return true;
    if (typed && !typed.includes("\u0306") && wanted.includes("\u0306") && (pressedKey === "w" || pressedKey === "8")) return true;
    if (typed && !typed.includes("\u031b") && wanted.includes("\u031b") && (pressedKey === "w" || pressedKey === "7")) return true;
    if (typed.toLowerCase() === "d" && expected[lastIndex].toLowerCase() === "đ" && (pressedKey === "d" || pressedKey === "9")) return true;
  }

  const tone = IME_TONES[pressedKey];
  if (!tone) return false;
  const targetBaseText = targetBase.join("");
  const actualBaseText = actualBase.join("");
  const wordIndex = actualBaseText.slice(0, position).split(/\s+/u).length - 1;
  const expectedWord = targetBaseText.split(/\s+/u)[wordIndex] ?? "";
  const actualWord = actualBaseText.split(/\s+/u)[wordIndex] ?? "";
  if (!expectedWord.startsWith(actualWord) || !actualWord) return false;

  const targetWords = target.split(/\s+/u);
  const actualWords = value.split(/\s+/u);
  const expectedWordChars = graphemes(targetWords[wordIndex] ?? "");
  const actualWordChars = graphemes(actualWords[wordIndex] ?? "");
  const toneIndex = expectedWordChars.findIndex((character) => character.normalize("NFD").includes(tone));
  return toneIndex >= 0
    && actualWord.length > toneIndex
    && !actualWordChars.some((character) => character.normalize("NFD").includes(tone));
}

export default function TypingSurface({ target, multiline = false, allowPause = false, limitMs, stopOnErrorRate, renderHud, referenceBadge, footerHint, title, intro, backHref, displayMode = "paragraph", autoAdvance, keyboardDefault, onFinish }: Props) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLSpanElement>(null);
  const lockedPrefixRef = useRef("");
  const fullTextRef = useRef("");
  const resettingImeRef = useRef(false);
  const tracker = useRef(new InputTracker({ target, multiline }));
  const session = useRef(new TypingSession(target));
  const log = useRef<{ texts: string[]; times: number[] }>({ texts: [], times: [] });
  const t0 = useRef<number | null>(null);
  const paused = useRef({ acc: 0, at: 0 });
  const phaseRef = useRef<Phase>("idle");
  const feedbackId = useRef(0);
  const feedbackTimeout = useRef<number | null>(null);
  const autoFinishTimeout = useRef<number | null>(null);
  const composingRef = useRef(false);
  const correctionsRef = useRef(0);
  const hasHud = !!renderHud;
  const shouldAutoAdvance = autoAdvance ?? displayMode === "arc";
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [value, setValue] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [msg, setMsg] = useState("");
  const [missing, setMissing] = useState(0);
  const [kb, setKb] = useState(keyboardDefault ?? true);
  const [composing, setComposing] = useState(false);
  const [wordInputKey, setWordInputKey] = useState(0);
  const [live, setLive] = useState({ wpm: 0, accuracy: 100, errorCount: 0, matchedChars: 0 });
  const [keyFeedback, setKeyFeedback] = useState<{ key: string; correct: boolean; shift: boolean } | null>(null);
  const setPhase = (p: Phase) => {
    // Timer và event handler chạy trước render kế tiếp nên cần đọc phase mới qua ref.
    phaseRef.current = p;
    setPhaseState(p);
  };
  // Không tính thời gian tạm dừng vào tốc độ gõ.
  const nowMs = () => (t0.current === null ? 0 : performance.now() - t0.current - paused.current.acc);
  const showKeyFeedback = (key: string, shift: boolean, correct: boolean) => {
    const id = ++feedbackId.current;
    setKeyFeedback({ key, correct, shift });
    if (feedbackTimeout.current !== null) window.clearTimeout(feedbackTimeout.current);
    feedbackTimeout.current = window.setTimeout(() => {
      // Chỉ timeout mới nhất được phép xóa phản hồi phím hiện tại.
      if (feedbackId.current === id) setKeyFeedback(null);
      feedbackTimeout.current = null;
    }, 450);
  };

  useEffect(() => {
    // Không để chính sách chặn localStorage làm gián đoạn phiên gõ.
    try {
      const s = localStorage.getItem("kbGuide");
      if (s !== null) setKb(s === "1");
    } catch {}
  }, []);
  const toggleKb = () => {
    setKb((v) => {
      try { localStorage.setItem("kbGuide", v ? "0" : "1"); } catch {}
      return !v;
    });
    taRef.current?.focus();
  };

  const getCurrentFullText = useCallback(
    () => (shouldAutoAdvance ? fullTextRef.current : (taRef.current?.value ?? "")),
    [shouldAutoAdvance],
  );

  const finish = useCallback(
    (extra: { confirmedMissing?: boolean; timeUp?: boolean; earlyFailure?: boolean; durationMsOverride?: number } = {}) => {
      // Timer và Enter có thể gọi kết thúc cùng lúc.
      if (phaseRef.current === "done") return;
      const text = getCurrentFullText();
      const { durationMsOverride, ...rest } = extra;
      // Dùng thời lượng cấu hình để tránh sai số từ nhịp interval.
      const durationMs = rest.timeUp && limitMs
        ? limitMs
        : Math.max(1, Math.round(durationMsOverride ?? nowMs()));
      setPhase("done");
      void onFinish({ durationMs, commitLog: log.current.texts, commitTimes: log.current.times, finalText: text, corrections: correctionsRef.current, ...rest });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getCurrentFullText, limitMs, onFinish],
  );

  const cancelAutoFinish = () => {
    if (autoFinishTimeout.current !== null) {
      window.clearTimeout(autoFinishTimeout.current);
      autoFinishTimeout.current = null;
    }
  };

  // Chờ IME ổn định; nội dung đổi trong lúc chờ sẽ hủy tự động chốt.
  const scheduleAutoFinish = useCallback((expectedText: string, capturedMs: number) => {
    cancelAutoFinish();
    autoFinishTimeout.current = window.setTimeout(() => {
      autoFinishTimeout.current = null;
      if (phaseRef.current !== "running" || composingRef.current) return;
      const text = getCurrentFullText();
      if (text !== expectedText) return;
      const result = session.current.tryFinish(text);
      if (result.ok) finish({ durationMsOverride: capturedMs });
      else if (result.reason === "NEEDS_CONFIRM") {
        setMissing(result.missing);
        setPhase("confirm");
      }
    }, 1000);
  }, [finish, getCurrentFullText]);

  const run = useCallback(
    (actions: TrackerAction[], ev?: { preventDefault: () => void }) => {
      // Giữ thứ tự commit và ghi log nhất quán với mọi loại sự kiện nhập.
      for (const a of actions) {
        if (a.kind === "preventDefault") ev?.preventDefault();
        else if (a.kind === "rejectInput") {
          const input = taRef.current;
          if (input) {
            const visible = shouldAutoAdvance ? a.value.slice(lockedPrefixRef.current.length) : a.value;
            input.value = visible;
            input.setSelectionRange(visible.length, visible.length);
          }
          fullTextRef.current = a.value;
          setValue(a.value);
          setMsg("Đã đủ số từ của đề.");
        }
        else if (a.kind === "started") {
          t0.current = performance.now();
          setPhase("running");
        } else if (a.kind === "commit") {
          session.current.commit(a.text);
          lockedPrefixRef.current = a.text;
          log.current.texts.push(a.text);
          log.current.times.push(Math.round(nowMs()));
          if (stopOnErrorRate !== undefined && session.current.hasExceededErrorRate(stopOnErrorRate)) {
            finish({ earlyFailure: true });
            break;
          }
          if (hasHud) {
            const m = session.current.finalizeCommitted(Math.max(1, nowMs()));
            setLive({ wpm: m.noInput ? 0 : m.wpm, accuracy: m.noInput ? 100 : m.accuracy, errorCount: m.errorCount, matchedChars: m.matched });
          }
        } else if (a.kind === "autoFinish") scheduleAutoFinish(a.text, a.t);
        else if (a.kind === "autoFinishRequest") {
          scheduleAutoFinish(getCurrentFullText(), a.t);
        }
        else if (a.kind === "finishRequest") {
          if (limitMs) continue;
          const r = session.current.tryFinish(getCurrentFullText());
          if (r.ok) finish();
          else if (r.reason === "NOT_REACHED_END") setMsg(`Chưa gõ tới cuối bài (còn ${r.missingTail} từ cuối).`);
          else if (r.reason === "TOO_MANY_WORDS") setMsg("Số từ đã gõ vượt quá số từ của đề.");
          else {
            setMissing(r.missing);
            setPhase("confirm");
          }
        }
      }
    },
    [finish, getCurrentFullText, hasHud, limitMs, scheduleAutoFinish, shouldAutoAdvance, stopOnErrorRate],
  );

  const clearWordInput = useCallback((isComposingNow = false) => {
    const el = taRef.current;
    if (composingRef.current || isComposingNow) {
      // Gán value không hủy composition; remount textarea để bỏ trạng thái IME cũ.
      resettingImeRef.current = true;
      if (el) {
        el.value = "";
        el.blur();
      }
      composingRef.current = false;
      setComposing(false);
      setWordInputKey((k) => k + 1);
      resettingImeRef.current = false;
      return;
    }
    if (el) {
      el.value = "";
      el.setSelectionRange(0, 0);
    }
  }, []);

  const commitAutoAdvanceWord = useCallback(
    (rawWord: string, isComposingNow = false) => {
      if (!shouldAutoAdvance || phaseRef.current === "done" || phaseRef.current === "paused") return;
      const normalizedWord = nfc(rawWord).trim();
      if (!normalizedWord) {
        clearWordInput(isComposingNow);
        return;
      }
      const candidateFull = `${lockedPrefixRef.current}${normalizedWord}`;
      const currentUnits = displayState(target, candidateFull);
      const activeUnit = currentUnits.find((unit) => unit.state === "active");

      if (activeUnit && activeUnit.sep) {
        // Giữ nguyên dấu phân cách để prefix đã commit khớp đề bài.
        const committedValue = `${candidateFull}${activeUnit.sep}`;
        if (!tracker.current.canAcceptValue(committedValue)) {
          setMsg("Đã đủ số từ của đề.");
          return;
        }
        clearWordInput(isComposingNow);
        fullTextRef.current = committedValue;
        setMsg("");
        setValue(committedValue);
        cancelAutoFinish();
        run(tracker.current.handle({ type: "compositionend", value: committedValue, t: nowMs() }));
        return;
      }

      if (!tracker.current.canAcceptValue(candidateFull)) {
        setMsg("Đã đủ số từ của đề.");
        return;
      }
      clearWordInput(isComposingNow);
      fullTextRef.current = candidateFull;
      setMsg("");
      setValue(candidateFull);
      cancelAutoFinish();
      run(tracker.current.handle({ type: "compositionend", value: candidateFull, t: nowMs() }));

      const result = session.current.tryFinish(candidateFull);
      if (result.ok) {
        // Đảm bảo lượt gõ siêu nhanh vẫn có thời lượng đo tối thiểu.
        const minWait = Math.max(0, 350 - nowMs());
        if (minWait === 0) {
          finish();
        } else {
          autoFinishTimeout.current = window.setTimeout(() => {
            autoFinishTimeout.current = null;
            if (phaseRef.current !== "running") return;
            if (fullTextRef.current !== candidateFull) return;
            finish();
          }, Math.ceil(minWait));
        }
      } else if (result.reason === "NEEDS_CONFIRM") {
        setMissing(result.missing);
        setPhase("confirm");
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clearWordInput, finish, run, shouldAutoAdvance, target],
  );

  const handleWordInput = useCallback(
    (rawDraft: string, isComposingNow = false) => {
      if (!shouldAutoAdvance || resettingImeRef.current || phaseRef.current === "done" || phaseRef.current === "paused") return;
      if (/^\s+$/u.test(rawDraft)) {
        clearWordInput(isComposingNow);
        return;
      }
      if (/\s/u.test(rawDraft)) {
        // Commit tuần tự để tracker giữ đúng thứ tự của nội dung đã dán.
        const trimmed = rawDraft.trim();
        if (!trimmed) {
          clearWordInput(isComposingNow);
          return;
        }
        for (const part of trimmed.split(/\s+/u)) {
          if ((phaseRef.current as Phase) === "done") break;
          commitAutoAdvanceWord(part, isComposingNow);
        }
        return;
      }

      const normalizedDraft = nfc(rawDraft);
      const nextFull = `${lockedPrefixRef.current}${normalizedDraft}`;
      if (!tracker.current.canAcceptValue(nextFull)) {
        const el = taRef.current;
        if (el) {
          const prevDraft = fullTextRef.current.slice(lockedPrefixRef.current.length);
          el.value = prevDraft;
          el.setSelectionRange(prevDraft.length, prevDraft.length);
        }
        setMsg("Đã đủ số từ của đề.");
        return;
      }

      fullTextRef.current = nextFull;
      setMsg("");
      setValue(nextFull);
      cancelAutoFinish();
      run(tracker.current.handle({ type: "input", value: nextFull, t: nowMs() }));

      if (normalizedDraft) {
        const currentUnits = displayState(target, nextFull);
        const activeUnit = currentUnits.find((unit) => unit.state === "active");
        if (activeUnit && canon(normalizedDraft) === canon(nfc(activeUnit.text))) {
          commitAutoAdvanceWord(normalizedDraft, isComposingNow);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [clearWordInput, commitAutoAdvanceWord, run, shouldAutoAdvance, target],
  );

  useEffect(() => {
    const el = taRef.current;
    if (!el) return;
    const h = (e: Event) => {
      const input = e as InputEvent;
      if (shouldAutoAdvance) {
        // Bỏ khoảng trắng đầu vào để không tạo tiền tố rỗng khi tự chuyển từ.
        if (
          !composingRef.current &&
          !input.isComposing &&
          el.value === "" &&
          (input.inputType === "insertLineBreak" ||
            (input.inputType.startsWith("insert") && input.data != null && /^\s+$/u.test(input.data)))
        ) {
          e.preventDefault();
          return;
        }
        if (input.inputType.startsWith("delete") && !composingRef.current && !input.isComposing) correctionsRef.current += 1;
        run(tracker.current.handle({
          type: "beforeinput",
          inputType: input.inputType,
          data: input.data,
          selectionStart: lockedPrefixRef.current.length + el.selectionStart,
          selectionEnd: lockedPrefixRef.current.length + el.selectionEnd,
          t: nowMs(),
        }), e);
        return;
      }

      const start = el.selectionStart;
      const end = el.selectionEnd;
      const boundary = lockedPrefixRef.current.length;
      if (
        start < boundary ||
        end < boundary ||
        (input.inputType === "deleteContentBackward" && start === boundary && end === boundary)
      ) {
        e.preventDefault();
        return;
      }
      if (input.inputType.startsWith("delete") && !composingRef.current && !input.isComposing) correctionsRef.current += 1;
      run(tracker.current.handle({
        type: "beforeinput",
        inputType: input.inputType,
        data: input.data,
        selectionStart: start,
        selectionEnd: end,
        t: nowMs(),
      }), e);
    };
    el.addEventListener("beforeinput", h);
    return () => el.removeEventListener("beforeinput", h);
  }, [run, shouldAutoAdvance, wordInputKey]);

  useLayoutEffect(() => {
    if (shouldAutoAdvance && wordInputKey > 0 && phaseRef.current !== "done" && phaseRef.current !== "paused") {
      taRef.current?.focus();
    }
  }, [shouldAutoAdvance, wordInputKey]);

  useEffect(() => {
    if (phase !== "running" && !(limitMs && phase === "confirm")) return;
    // HUD không cần cập nhật theo từng frame; 150 ms vẫn đủ mượt khi hiển thị.
    const id = setInterval(() => {
      const n = nowMs();
      setElapsed(n);
      if (limitMs && n >= limitMs) finish({ timeUp: true });
    }, 150);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, limitMs, finish]);

  useEffect(() => { taRef.current?.focus(); }, []);
  useEffect(() => () => {
    if (feedbackTimeout.current !== null) window.clearTimeout(feedbackTimeout.current);
    if (autoFinishTimeout.current !== null) window.clearTimeout(autoFinishTimeout.current);
  }, []);

  const togglePause = () => {
    if (!allowPause) return;
    if (phaseRef.current === "running") {
      paused.current.at = performance.now();
      setPhase("paused");
    } else if (phaseRef.current === "paused") {
      paused.current.acc += performance.now() - paused.current.at;
      setPhase("running");
      setTimeout(() => taRef.current?.focus(), 0);
    }
  };

  const units = useMemo(() => displayState(target, value), [target, value]);
  // Grapheme giữ dấu tiếng Việt trong cùng ký tự khi tính tiến độ.
  const totalG = useMemo(() => glen(target.replace(/\s+/g, "")), [target]);
  const doneG = useMemo(() => units.reduce((a, u) => a + (u.state === "ok" || u.state === "bad" || u.state === "missing" ? glen(u.text) : u.state === "active" ? u.prefix : 0), 0), [units]);
  const textProgress = totalG ? Math.min(1, doneG / totalG) : 0;
  const progress = limitMs ? Math.min(1, elapsed / limitMs) : textProgress;
  const activeIndex = units.findIndex((unit) => unit.state === "active");
  const focusIndex = activeIndex >= 0 ? activeIndex : Math.max(0, units.length - 1);
  // Giới hạn số node hiển thị để bài dài không làm DOM phình to.
  const visibleUnits = units
    .map((unit, index) => ({ unit, index, offset: index - focusIndex }))
    .filter(({ offset }) => Math.abs(offset) <= 5);
  const typedWord = value.match(/\S+$/u)?.[0] ?? "";
  const typedWordChars = graphemes(typedWord);
  const next = useMemo(() => {
    const i = units.findIndex((u) => u.state === "active");
    if (i < 0) return null;
    const chars = [...units[i].text.normalize("NFC")];
    return units[i].prefix < chars.length ? chars[units[i].prefix] : (units[i].sep[0] ?? null);
  }, [units]);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const el = activeRef.current;
    if (!box || !el || displayMode !== "paragraph") return;
    // Cuộn sau khi cập nhật DOM để từ hiện hành không bị khuất.
    const boxTop = box.getBoundingClientRect().top;
    const activeTop = el.getBoundingClientRect().top;
    const paddingTop = Number.parseFloat(window.getComputedStyle(box).paddingTop) || 0;
    box.scrollTop = Math.max(0, box.scrollTop + activeTop - boxTop - paddingTop);
  }, [units, displayMode]);

  const locked = phase === "done" || phase === "paused";
  const remaining = limitMs ? Math.max(0, limitMs - elapsed) : null;

  return (
    <div className="typing-practice-shell">
      {renderHud ? renderHud({ phase, elapsedMs: elapsed, remainingMs: limitMs ? Math.max(0, limitMs - elapsed) : null, timeProgress: limitMs ? Math.min(1, elapsed / limitMs) : 0, textProgress, live, composing }) : <>
      <header className="typing-practice-header">
        {backHref && <Link href={backHref} className="typing-back-link" aria-label="Quay lại lộ trình">←</Link>}
        <span className="typing-header-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 5.5v15M8 7h8M8 11h5" /></svg>
        </span>
        <div className="typing-heading-copy">
          {title && <h1>{title}</h1>}
          <p>{phase === "idle" ? intro ?? "Bắt đầu gõ để tính giờ." : phase === "paused" ? "Đã tạm dừng. Nhấn Esc hoặc Tiếp tục để tiếp tục bài." : "Tập trung nhìn văn bản, giữ nhịp gõ thoải mái và chính xác."}</p>
        </div>
        <div className="typing-header-actions">
          {allowPause && (phase === "running" || phase === "paused") && <button className="btn ghost" onClick={togglePause}>{phase === "paused" ? "Tiếp tục" : "Tạm dừng"}</button>}
          <button className="btn ghost typing-keyboard-toggle" aria-pressed={kb} onClick={toggleKb}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 9h.01M10 9h.01M13 9h.01M16 9h.01M7 12h.01M10 12h.01M13 12h.01M16 12h.01M8 15h8" /></svg>
            Bàn phím: {kb ? "Bật" : "Tắt"}
            <span className={`typing-toggle-state ${kb ? "is-on" : ""}`} />
          </button>
        </div>
      </header>

      <section className="typing-status-card" aria-label="Tiến độ luyện tập">
        <div className="typing-timer">
          <span className="typing-status-icon" aria-hidden="true">◷</span>
          <span><small>{remaining !== null ? "Còn lại" : "Thời gian"}</small><strong className="mono">{remaining !== null ? fmt(remaining) : fmt(elapsed)}</strong></span>
        </div>
        <div className="typing-progress">
          <div className="typing-progress-label"><span>Tiến độ bài học</span><strong><b>{Math.round(progress * 100)}%</b></strong></div>
          <div className="typing-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label="Tiến độ">
            <span style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
        <div className="typing-goal"><span className="typing-status-icon" aria-hidden="true">◎</span><span><small>Mục tiêu</small><strong>Gõ chính xác, giữ nhịp ổn định</strong></span></div>
      </section>
      </>}

      <section className="typing-reference-card" aria-label="Văn bản mẫu">
        <div className="typing-panel-heading">
          <span className="typing-panel-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 5.5v15M8 7h8M8 11h5" /></svg>
          </span>
          <strong>Văn bản mẫu</strong>
          <span className="typing-panel-hint">{displayMode === "paragraph" ? "Văn bản giữ nguyên bố cục dòng; từ đúng có màu xanh, từ sai có màu đỏ." : "Các từ đã gõ nằm bên trái; từ cần nhập được làm nổi bật ở đỉnh."}</span>
          <span className="typing-level-badge">{referenceBadge ?? "Bài luyện tập"}</span>
        </div>
        {displayMode === "paragraph" ? (
          <div ref={boxRef} className="typing-paragraph-text mono" aria-label="Đoạn văn cần gõ" lang="vi">
            {units.map((unit, index) => {
              const isCurrent = index === activeIndex;
              const targetChars = graphemes(unit.text);
              const typedChars = isCurrent ? typedWordChars : [];
              const isWrong = unit.state === "bad" || unit.state === "missing";
              return (
                <span key={index}>
                  <span
                    ref={isCurrent ? activeRef : undefined}
                    className={`typing-paragraph-word ${unit.state === "ok" ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""} ${isCurrent ? "is-current" : ""} ${unit.state === "pending" ? "is-pending" : ""}`}
                    aria-current={isCurrent ? "true" : undefined}
                  >
                    {isCurrent ? targetChars.map((targetChar, charIndex) => {
                      const typedChar = typedChars[charIndex];
                      const className = typedChar === undefined
                        ? "typing-word-untyped"
                        : canon(typedChar) === canon(targetChar)
                          ? "typing-word-correct"
                          : "typing-word-incorrect";
                      return <span key={charIndex} className={className}>{targetChar}</span>;
                    }) : unit.text}
                  </span>
                  {unit.sep}
                </span>
              );
            })}
            <span className="sr-only" aria-live="polite">
              {activeIndex >= 0 ? `Từ cần nhập: ${units[activeIndex].text}` : "Đã hoàn thành văn bản"}
            </span>
          </div>
        ) : (
          <div ref={boxRef} className="typing-word-arc" aria-label="Văn bản cần gõ" lang="vi">
            <svg className="typing-word-arc-line" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M1 96 Q50 -18 99 96" />
            </svg>
            {visibleUnits.map(({ unit, index, offset }) => {
              const isCurrent = index === activeIndex;
              const currentTyped = typedWordChars;
              const targetChars = graphemes(unit.text);
              const rise = 8 + Math.abs(offset) ** 2 * 3.2;
              const scale = isCurrent ? 1.28 : Math.max(0.68, 0.96 - Math.abs(offset) * 0.055);
              return (
                <span
                  key={index}
                  ref={isCurrent ? activeRef : undefined}
                  className={`typing-word-node ${unit.state === "ok" ? "is-correct" : ""} ${unit.state === "bad" || unit.state === "missing" ? "is-wrong" : ""} ${isCurrent ? "is-current" : ""} ${unit.state === "pending" ? "is-pending" : ""}`}
                  style={{
                    left: `${50 + offset * 9}%`,
                    top: `${rise}px`,
                    transform: `translateX(-50%) scale(${scale}) rotate(${offset * 1.2}deg)`,
                  }}
                  data-offset={offset}
                  aria-current={isCurrent ? "true" : undefined}
                >
                  {isCurrent ? targetChars.map((targetChar, charIndex) => {
                    const typedChar = currentTyped[charIndex];
                    const className = typedChar === undefined
                      ? "typing-word-untyped"
                      : canon(typedChar) === canon(targetChar)
                        ? "typing-word-correct"
                        : "typing-word-incorrect";
                    return <span key={charIndex} className={className}>{targetChar}</span>;
                  }) : unit.text}
                </span>
              );
            })}
            <span className="typing-word-pointer" aria-hidden="true" />
            <span className="sr-only" aria-live="polite">
              {activeIndex >= 0 ? `Từ cần nhập: ${units[activeIndex].text}` : "Đã hoàn thành văn bản"}
            </span>
          </div>
        )}
      </section>

      <section className="typing-input-card">
        <div className="typing-panel-heading">
          <span className="typing-panel-icon typing-edit-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z" /></svg>
          </span>
          <strong>Ô nhập luyện gõ</strong>
          <span className="typing-panel-hint">Gõ đúng để tiếp tục. Phím đúng hiển thị xanh, phím sai hiển thị đỏ.</span>
          <span className="typing-input-tip">
            ⓘ {shouldAutoAdvance
              ? "Gõ đúng từ sẽ tự động qua từ mới; Space/Enter để bỏ qua từ sai."
              : multiline
                ? "Enter để xuống dòng; ngừng gõ 1 giây ở từ cuối để tự chốt."
                : "Khi đến từ cuối, ngừng gõ 1 giây để tự chốt; Enter để chốt ngay."}
          </span>
        </div>
        {shouldAutoAdvance ? (
          <textarea
            key={wordInputKey}
            ref={taRef}
            rows={1}
            className="typing-entry mono"
            style={{ resize: "none" }}
            defaultValue=""
            disabled={locked}
            lang="vi"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Ô nhập văn bản"
            placeholder="Gõ từ hiện tại..."
            onInput={(e) => {
              const native = e.nativeEvent as InputEvent;
              handleWordInput(e.currentTarget.value, Boolean(native?.isComposing));
            }}
            onCompositionStart={() => {
              if (resettingImeRef.current) return;
              cancelAutoFinish();
              composingRef.current = true;
              setComposing(true);
              run(tracker.current.handle({ type: "compositionstart", t: nowMs() }));
            }}
            onCompositionEnd={(e) => {
              if (resettingImeRef.current) return;
              cancelAutoFinish();
              composingRef.current = false;
              setComposing(false);
              handleWordInput(e.currentTarget.value, false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") { togglePause(); return; }
              const rawDraft = e.currentTarget.value;
              if (!e.nativeEvent.isComposing && (e.key === " " || e.key === "Enter")) {
                e.preventDefault();
                if (rawDraft.trim()) {
                  commitAutoAdvanceWord(rawDraft, false);
                }
                return;
              }
              const physicalKey = keyFromCode(e.code);
              if (physicalKey && physicalKey !== "Backspace" && physicalKey !== "Enter") {
                showKeyFeedback(physicalKey, e.shiftKey, isExpectedPhysicalKey(physicalKey, fullTextRef.current, target));
              }
            }}
          />
        ) : (
          <textarea
            ref={taRef}
            className="typing-entry mono"
            value={value}
            disabled={locked}
            lang="vi"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label="Ô nhập văn bản"
            placeholder="Bắt đầu gõ tại đây..."
            onChange={(e) => {
              const nextValue = e.target.value;
              if (!nextValue.startsWith(lockedPrefixRef.current)) {
                e.currentTarget.value = value;
                e.currentTarget.setSelectionRange(value.length, value.length);
                return;
              }
              if (!tracker.current.canAcceptValue(nextValue)) {
                e.currentTarget.value = value;
                e.currentTarget.setSelectionRange(value.length, value.length);
                setMsg("Đã đủ số từ của đề.");
                return;
              }
              fullTextRef.current = nextValue;
              setMsg("");
              setValue(nextValue);
            }}
            onInput={(e) => {
              cancelAutoFinish();
              run(tracker.current.handle({ type: "input", value: e.currentTarget.value, t: nowMs() }));
            }}
            onCompositionStart={() => {
              cancelAutoFinish();
              composingRef.current = true;
              setComposing(true);
              run(tracker.current.handle({ type: "compositionstart", t: nowMs() }));
            }}
            onCompositionEnd={(e) => {
              cancelAutoFinish();
              composingRef.current = false;
              setComposing(false);
              run(tracker.current.handle({ type: "compositionend", value: e.currentTarget.value, t: nowMs() }));
            }}
            onKeyDown={(e) => {
              const physicalKey = keyFromCode(e.code);
              if (physicalKey && physicalKey !== "Backspace" && physicalKey !== "Enter") {
                showKeyFeedback(physicalKey, e.shiftKey, isExpectedPhysicalKey(physicalKey, value, target));
              } else if (physicalKey === "Enter" && multiline) {
                showKeyFeedback(physicalKey, e.shiftKey, isExpectedPhysicalKey("\n", value, target));
              }
              if (e.key === "Escape") { togglePause(); return; }
              if (
                e.key === "Backspace" &&
                e.currentTarget.selectionStart === e.currentTarget.selectionEnd &&
                e.currentTarget.selectionStart <= lockedPrefixRef.current.length &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                return;
              }
              if (e.key === "Enter" && !multiline && !e.nativeEvent.isComposing) {
                const currentValue = e.currentTarget.value;
                if (/\S$/u.test(currentValue)) {
                  e.preventDefault();
                  const committedValue = `${currentValue} `;
                  e.currentTarget.value = committedValue;
                  e.currentTarget.setSelectionRange(committedValue.length, committedValue.length);
                  showKeyFeedback("Enter", e.shiftKey, isExpectedPhysicalKey(" ", currentValue, target));
                  fullTextRef.current = committedValue;
                  setValue(committedValue);
                  run(tracker.current.handle({ type: "input", value: committedValue, t: nowMs() }));
                  run(tracker.current.handle({ type: "keydown", key: "Enter", t: nowMs() }));
                  return;
                }
              }
              run(tracker.current.handle({ type: "keydown", key: e.key, ctrlKey: e.ctrlKey, metaKey: e.metaKey, isComposing: e.nativeEvent.isComposing, t: nowMs() }), e);
            }}
          />
        )}
      </section>

      <p className="typing-feedback" aria-live="polite">
        {msg
          ? <span role="alert" style={{ color: "var(--amber)" }}>{msg}</span>
          : footerHint
            ? footerHint
            : limitMs
              ? "Hết giờ sẽ tự kết thúc."
              : shouldAutoAdvance
                ? "Gõ đúng từ sẽ tự động chuyển sang từ tiếp theo; hoàn thành từ cuối bài tự chốt."
                : multiline
                  ? "Enter để xuống dòng; Ctrl+Enter để chốt thủ công."
                  : "Khi đến từ cuối, ngừng gõ 1 giây để tự chốt; Enter để chốt ngay."}
      </p>

      {kb && <KeyboardGuide next={phase === "done" ? null : next} composing={composing} feedback={keyFeedback} showHint={false} />}

      {phase === "confirm" && (
        <div className="card grid gap-3 p-4" role="alertdialog" aria-label="Xác nhận chốt bài">
          <p>Còn {missing} từ chưa gõ ở giữa bài. Chốt bài và tính các từ thiếu là lỗi?</p>
          <div className="flex gap-3">
            <button className="btn" onClick={() => finish({ confirmedMissing: true })}>Chốt bài</button>
            <button className="btn ghost" onClick={() => { setPhase("running"); taRef.current?.focus(); }}>Gõ tiếp</button>
          </div>
        </div>
      )}
    </div>
  );
}
