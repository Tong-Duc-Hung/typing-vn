import { canon, glen, nfc } from "./normalize";
import { TypingSession } from "./session";

   
                                                                                                                         
                                                                                                               
                                                                                                    
   
export type TrackerEvent =
  | { type: "beforeinput"; inputType: string; data?: string | null; selectionStart?: number | null; selectionEnd?: number | null; t: number }
  | { type: "input"; value: string; t: number }
  | { type: "compositionstart"; t: number }
  | { type: "compositionend"; value: string; t: number }
  | { type: "keydown"; key: string; ctrlKey?: boolean; metaKey?: boolean; isComposing?: boolean; t: number };

export type TrackerAction =
  | { kind: "started"; t: number }
  | { kind: "commit"; text: string; t: number }
  | { kind: "autoFinish"; text: string; t: number }
  | { kind: "autoFinishRequest"; t: number }
  | { kind: "finishRequest"; t: number }
  | { kind: "rejectInput"; value: string }
  | { kind: "preventDefault" };

const BLOCKED_INPUT_TYPES = new Set([
  "insertFromPaste",
  "insertFromPasteAsQuotation",
  "insertFromDrop",
  "insertFromYank",
  "deleteByCut",
  "historyUndo",
  "historyRedo",
]);

/** Chuẩn hóa sự kiện bàn phím, paste và IME thành các thao tác phiên gõ có thứ tự. */
export class InputTracker {
  private composing = false;
  private value = "";
  startedAt: number | null = null;
  private readonly canonTarget: string;
  private readonly targetLength: number;
  private readonly targetUnitCount: number;
  private readonly lastTargetUnitLength: number;

  constructor(private readonly opts: { target: string; multiline: boolean }) {
    this.canonTarget = canon(nfc(opts.target));
    this.targetLength = nfc(opts.target).length;
    const targetUnits = nfc(opts.target).match(/\S+/gu) ?? [];
    this.targetUnitCount = targetUnits.length;
    this.lastTargetUnitLength = glen(targetUnits[targetUnits.length - 1] ?? "");
  }

  currentValue(): string {
    return this.value;
  }

  canAcceptValue(value: string): boolean {
    const typedUnits = nfc(value).match(/\S+/gu) ?? [];
    const maxUnits = this.targetUnitCount + Math.min(6, Math.max(2, Math.ceil(this.targetUnitCount * 0.15)));
    return typedUnits.length <= maxUnits;
  }

  /** Chuyển một sự kiện nhập thành hành động; composition chỉ được commit khi IME kết thúc. */
  handle(ev: TrackerEvent): TrackerAction[] {
    switch (ev.type) {
      case "beforeinput": {
        if (BLOCKED_INPUT_TYPES.has(ev.inputType)) return [{ kind: "preventDefault" }];
        if (ev.inputType.startsWith("insert") && ev.data != null) {
          const start = ev.selectionStart ?? this.value.length;
          const end = ev.selectionEnd ?? start;
          const next = `${this.value.slice(0, start)}${ev.data}${this.value.slice(end)}`;
          if (!this.canAcceptValue(next)) {
            return [{ kind: "preventDefault" }, { kind: "rejectInput", value: this.value }];
          }
        }
        return [];
      }
      case "compositionstart":
        this.composing = true;
        return [];
      case "compositionend":
        this.composing = false;
        return this.onValue(ev.value, ev.t);
      case "input":
        if (this.composing) {
          if (!this.canAcceptValue(ev.value)) return [{ kind: "rejectInput", value: this.value }];
          this.value = nfc(ev.value);
          return this.markStarted(ev.t);
        }
        return this.onValue(ev.value, ev.t);
      case "keydown": {
        if (ev.key !== "Enter") return [];
        if (this.composing || ev.isComposing) return [];                        
        if (!this.opts.multiline) return [{ kind: "preventDefault" }, { kind: "finishRequest", t: ev.t }];
        if (ev.ctrlKey || ev.metaKey) return [{ kind: "preventDefault" }, { kind: "finishRequest", t: ev.t }];
        return [];
      }
    }
  }

  private markStarted(t: number): TrackerAction[] {
    if (this.startedAt === null && /\S/u.test(this.value)) {
      this.startedAt = t;
      return [{ kind: "started", t }];
    }
    return [];
  }

  private onValue(raw: string, t: number): TrackerAction[] {
    const v = nfc(raw);
    if (!this.canAcceptValue(v)) return [{ kind: "rejectInput", value: this.value }];
    const prev = this.value;
    this.value = v;
    const actions: TrackerAction[] = this.markStarted(t);
    if (v.length > prev.length && /\S\s$/u.test(v)) actions.push({ kind: "commit", text: v, t });
    if (v.length === this.targetLength && canon(v) === this.canonTarget) {
      actions.push({ kind: "autoFinish", text: v, t });
      return actions;
    }
    if (v !== prev) {
      const typedUnits = v.match(/\S+/gu) ?? [];
      const lastTyped = typedUnits[typedUnits.length - 1] ?? "";
      const minimumUnitCount = Math.max(1, this.targetUnitCount - 2);
      if (typedUnits.length >= minimumUnitCount && glen(lastTyped) >= this.lastTargetUnitLength) {
        const session = new TypingSession(this.opts.target);
        if (session.reachedEnd(v)) {
          const finish = session.tryFinish(v);
          if (finish.ok || finish.reason === "NEEDS_CONFIRM") actions.push({ kind: "autoFinishRequest", t });
        }
      }
    }
    return actions;
  }
}
