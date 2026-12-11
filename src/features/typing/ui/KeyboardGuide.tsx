"use client";
import type { CSSProperties } from "react";

                                                                                    
const ROWS = [
  [["1"], ["2"], ["3"], ["4"], ["5"], ["6"], ["7"], ["8"], ["9"], ["0"], ["-"], ["="], ["Backspace", "wide"]],
  [["Tab", "modifier"], ["q"], ["w"], ["e"], ["r"], ["t"], ["y"], ["u"], ["i"], ["o"], ["p"], ["["], ["]"], ["\\"]],
  [["Caps", "modifier"], ["a"], ["s"], ["d"], ["f"], ["g"], ["h"], ["j"], ["k"], ["l"], [";"], ["'"], ["Enter", "wide"]],
  [["Shift", "wide"], ["z"], ["x"], ["c"], ["v"], ["b"], ["n"], ["m"], [","], ["."], ["/"], ["Shift", "wide"]],
] as const;
const FINGER: Record<string, number> = {};
[["1qaz", 0], ["2wsx", 1], ["3edc", 2], ["4rfv5tgb", 3], ["6yhn7ujm", 4], ["8ik,", 5], ["9ol.", 6], ["0p;/-[]'=", 7]].forEach(([keys, f]) => [...(keys as string)].forEach((k) => (FINGER[k] = f as number)));
const COLORS = ["#e0768a", "#e59a5b", "#d9c35a", "#6fc28a", "#4fb6c9", "#6c8de0", "#9a7be0", "#c76fc2"];
const SHIFTED: Record<string, string> = { "!": "1", "@": "2", "#": "3", $: "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", _: "-", "+": "=", "{": "[", "}": "]", ":": ";", '"': "'", "<": ",", ">": ".", "?": "/" };
const UNSHIFTED_DIRECT = new Set(["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "-", "=", "[", "]", "\\", ";", "'", ",", ".", "/"]);
export function keyFor(ch: string | null): { key: string | null; shift: boolean } {
  if (!ch) return { key: null, shift: false };
  if (ch === " ") return { key: " ", shift: false };
  if (ch === "\n") return { key: "Enter", shift: false };
  if (SHIFTED[ch]) return { key: SHIFTED[ch], shift: true };
  if (UNSHIFTED_DIRECT.has(ch)) return { key: ch, shift: false };
  if (!/^[a-z]$/i.test(ch)) return { key: null, shift: false };
  const lower = ch.toLowerCase();
  return { key: lower, shift: ch !== lower };
}

export function keyFromCode(code: string): string | null {
  if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase();
  if (/^Digit[0-9]$/.test(code)) return code.slice(5);
  const keys: Record<string, string> = {
    Space: " ",
    Enter: "Enter",
    NumpadEnter: "Enter",
    Backspace: "Backspace",
    Minus: "-",
    Equal: "=",
    BracketLeft: "[",
    BracketRight: "]",
    Backslash: "\\",
    Semicolon: ";",
    Quote: "'",
    Comma: ",",
    Period: ".",
    Slash: "/",
    Backquote: "`",
  };
  return keys[code] ?? null;
}

export default function KeyboardGuide({
  next,
  specialKey,
  composing = false,
  feedback,
  showHint = true,
}: {
  next: string | null;
  specialKey?: string | null;
  composing?: boolean;
  feedback?: { key: string; correct: boolean; shift: boolean } | null;
  showHint?: boolean;
}) {
  const { key, shift: expectedShift } = keyFor(composing ? null : next);
  const shift = showHint && expectedShift;
  const activeKey = showHint && !composing ? specialKey ?? key : null;
  const cell = (k: string, type = "", id = k) => {
    const on = activeKey === k.toLowerCase() || (k === "Shift" && shift);
    const pressed = feedback?.key === k.toLowerCase() || (k === "Shift" && feedback?.shift);
    const fingerColor = COLORS[FINGER[k.toLowerCase()] ?? 0];
    return (
      <span key={id} className={`typing-key ${type ? `typing-key-${type}` : ""} ${on ? "is-active" : ""} ${pressed ? feedback?.correct ? "is-pressed-correct" : "is-pressed-wrong" : ""}`}
        style={{ "--key-finger": fingerColor } as CSSProperties}>
        {k}
      </span>
    );
  };
  return (
    <div className="typing-keyboard" aria-label="Bàn phím ảo">
      {ROWS.map((row, i) => (
        <div key={i} className={`typing-key-row typing-key-row-${i + 1}`}>{row.map(([label, type], j) => cell(label, type, `${i}-${j}-${label}`))}</div>
      ))}
      <div className="typing-key-row typing-key-row-bottom">
        {cell("Ctrl", "modifier", "ctrl-left")}{cell("Win", "modifier", "win-left")}{cell("Alt", "modifier", "alt-left")}
        <span className={`typing-key typing-key-space ${activeKey === " " ? "is-active" : ""} ${feedback?.key === " " ? feedback.correct ? "is-pressed-correct" : "is-pressed-wrong" : ""}`} />
        {cell("Alt", "modifier", "alt-right")}{cell("Win", "modifier", "win-right")}{cell("Ctrl", "modifier", "ctrl-right")}
      </div>
      <div className="typing-keyboard-hints">
        <span>
          {composing ? "Đang ghép chữ bằng bộ gõ tiếng Việt" : feedback
            ? `Phím vừa nhấn: ${feedback.key === " " ? "Cách" : feedback.key.toUpperCase()} · ${feedback.correct ? "đúng" : "sai"}`
            : showHint
              ? activeKey ? `Phím tiếp theo: ${activeKey === " " ? "Cách" : activeKey}` : next === null ? "Đã hoàn thành văn bản" : "Ký tự này phụ thuộc bộ gõ hoặc bố cục bàn phím"
              : "Nhấn phím để xem phản hồi"}
        </span>
        {showHint && shift && <span className="typing-shift-hint">Giữ Shift</span>}
      </div>
    </div>
  );
}
