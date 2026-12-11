   
                                                                               
   
import { EXAM_CONFIG, EXAM_LEVELS, clampLevel, levelInfo, MAX_LEVEL, type ExamKind } from "./config";

export interface ExamRules {
  kind: ExamKind;
  level: (typeof EXAM_LEVELS)[number];
  minWpm: number;
  minAccuracy: number;
  durationMs: number;
}

/** Lấy ngưỡng tốc độ và độ chính xác sau khi chặn cấp độ về phạm vi hợp lệ. */
export function examRules(kind: ExamKind, level: number, durationMs: number = EXAM_CONFIG[kind].defaultDurationMs): ExamRules {
  const lv = clampLevel(level);
  const c = EXAM_CONFIG[kind];
  return { kind, level: levelInfo(lv), minWpm: c.minWpm[lv - 1], minAccuracy: c.minAccuracy[lv - 1], durationMs };
}

export interface ExamAttempt {
                
  wpm: number;
  accuracy: number;
  errorCount: number;
  noInput?: boolean;
}

export type CriterionKey = "speed" | "accuracy";
export interface Criterion {
  key: CriterionKey;
  label: string;
                     
  comparator: "≥" | "≤" | "=";
  required: number;
  actual: number;
  unit: string;
  passed: boolean;
}

export interface ExamVerdict {
  passed: boolean;
                                                                  
  achievedLevel: number | null;
  criteria: Criterion[];
                              
  failed: Criterion[];
  rules: ExamRules;
}

   
                                                                                                    
   
/** Chấm độc lập từng tiêu chí; lượt không có ký tự nhập không thể đạt bài. */
export function judgeExam(kind: ExamKind, level: number, a: ExamAttempt, durationMs?: number): ExamVerdict {
  const rules = examRules(kind, level, durationMs);
  const empty = !!a.noInput;
  const criteria: Criterion[] = [
    { key: "speed", label: "Tốc độ (net WPM)", comparator: "≥", required: rules.minWpm, actual: a.wpm, unit: "WPM", passed: !empty && a.wpm >= rules.minWpm },
    { key: "accuracy", label: "Độ chính xác", comparator: "≥", required: rules.minAccuracy, actual: a.accuracy, unit: "%", passed: !empty && a.accuracy >= rules.minAccuracy },
  ];
  const failed = criteria.filter((c) => !c.passed);
  const passed = failed.length === 0;
  return { passed, achievedLevel: passed ? clampLevel(level) : null, criteria, failed, rules };
}

export type NextStep =
  | { type: "advance"; level: number }
  | { type: "retry"; level: number; reason: "close" }
  | { type: "step-down"; level: number; reason: "far" }
  | { type: "master" };

                                                                                                    
/** Chọn tiến cấp, làm lại hoặc lùi cấp theo khoảng cách tới các ngưỡng đạt. */
export function suggestNext(level: number, v: ExamVerdict, a: ExamAttempt): NextStep {
  const lv = clampLevel(level);
  if (v.passed) {
    if (lv >= MAX_LEVEL) return { type: "master" };
    return { type: "advance", level: lv + 1 };
  }
  const speed = v.rules.minWpm > 0 ? a.wpm / v.rules.minWpm : 1;
  const acc = v.rules.minAccuracy > 0 ? a.accuracy / v.rules.minAccuracy : 1;
  const far = !a.noInput && (speed < 0.7 || acc < 0.85) || !!a.noInput;
  if (far && lv > 1) return { type: "step-down", level: lv - 1, reason: "far" };
  return { type: "retry", level: lv, reason: "close" };
}
