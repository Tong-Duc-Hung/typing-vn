import fs from "node:fs";
import path from "node:path";
import type { ExerciseContent, ExerciseKind } from "./types";
import { LEVELS, exerciseId } from "./spec";

                                                                                     
export const CONTENT_VERSION = "v2";
const CONTENT_DIRECTORY = "v1";
const root = () => path.resolve(process.env.CURRICULUM_DIR ?? path.join(process.cwd(), "curriculum"));

let cache: { exercises: Map<string, ExerciseContent>; assessments: Map<number, ExerciseContent>; assessmentVariants: Map<number, ExerciseContent[]> } | null = null;
let releasesCache: Release[] | null = null;

function readJson<T>(...p: string[]): T | null {
  const f = path.join(root(), ...p);
  return fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, "utf8")) as T) : null;
}

function readRequiredJson<T>(...p: string[]): T {
  const f = path.join(root(), ...p);
  if (!fs.existsSync(f)) throw new Error(`Missing required curriculum data: ${path.relative(root(), f)}`);
  return JSON.parse(fs.readFileSync(f, "utf8")) as T;
}

/** Tải và kiểm tra ngân hàng bài học một lần, sau đó dùng lại cache trong tiến trình. */
export function loadCurriculum() {
  if (cache) return cache;
  const exercises = new Map<string, ExerciseContent>();
  const assessments = new Map<number, ExerciseContent>();
  const assessmentVariants = new Map<number, ExerciseContent[]>();
  for (let l = 1; l <= LEVELS.length; l++) {
    for (const e of readRequiredJson<ExerciseContent[]>("content", CONTENT_DIRECTORY, `c${l}.json`)) exercises.set(e.id, e);
  }
  const assessmentItems = readRequiredJson<ExerciseContent[]>("assessments", "v1.json");
  for (const e of assessmentItems) {
    const level = Number(/^C([1-6])-AS$/.exec(e.id)?.[1]);
    if (level) assessments.set(level, e);
    const variantLevel = Number(/^C([4-6])-AS-.+$/.exec(e.id)?.[1]);
    if (variantLevel) {
      const variants = assessmentVariants.get(variantLevel) ?? [];
      variants.push(e);
      assessmentVariants.set(variantLevel, variants);
    }
  }
  cache = { exercises, assessments, assessmentVariants };
  return cache;
}
/** Xóa cache để các công cụ kiểm tra có thể nạp lại dữ liệu khóa học. */
export const resetCurriculumCache = () => {
  cache = null;
  releasesCache = null;
};

export const getExercise = (id: string) => loadCurriculum().exercises.get(id) ?? null;
export const getAssessment = (level: number) => loadCurriculum().assessments.get(level) ?? null;
export const getAssessmentVariants = (level: number) => loadCurriculum().assessmentVariants.get(level) ?? [];

export interface AssessmentTimeConfig {
  configVersion: number;
  status: string;
  tMinSec: number;
  passAccuracy: number;
  levels: Record<string, { targetWpm: number }>;
}
export const loadAssessmentConfig = (): AssessmentTimeConfig => readJson<AssessmentTimeConfig>("config", "assessment-time.json")!;

export interface Release {
  version: string;
  publishedAt: string;
  summary?: string;
  changes: { exerciseId: string; progress: "KEEP" | "RESET"; reason?: string }[];
}
export const loadReleases = (): Release[] => {
  if (!releasesCache) {
    releasesCache = readJson<{ releases: Release[] }>("releases.json")?.releases ?? [];
  }
  return releasesCache;
};

                                                                                                                         
/** Trả mốc phát hành nội dung để xác định kết quả nào cần tính lại. */
export function progressSince(exerciseId: string): Date | null {
  let since: Date | null = null;
  for (const r of loadReleases()) for (const c of r.changes) if (c.exerciseId === exerciseId && c.progress === "RESET") {
    const d = new Date(r.publishedAt);
    if (!since || d > since) since = d;
  }
  return since;
}

export interface LessonInfo { id: string; sub: number; focus: string; kind: ExerciseKind; available: boolean; estimatedCharacters: number; structured: boolean }
export interface MainInfo { main: number; title: string; objective: string; lessons: LessonInfo[] }
export interface LevelInfo { level: number; name: string; description: string; totalLessons: number; assessmentAvailable: boolean; mains: MainInfo[] }

                                                                 
/** Tạo đề cương cấp độ từ cấu hình và trạng thái sẵn có của nội dung. */
export function curriculumOutline(): LevelInfo[] {
  const { exercises, assessments, assessmentVariants } = loadCurriculum();
  return LEVELS.map((lv, li) => {
    const level = li + 1;
    const mains = lv.mains.map((mn, mi) => {
      const main = mi + 1;
      const lessons = Array.from({ length: mn.lessonCount }, (_, si) => {
        const sub = si + 1;
        const id = exerciseId(level, main, sub);
        const e = exercises.get(id);
        return {
          id,
          sub,
          focus: e?.objectives?.[0] ?? "",
          kind: e?.kind ?? "TEXT",
          available: !!e,
          estimatedCharacters: e?.estimatedCharacters ?? 0,
          structured: e?.structured ?? false,
        };
      });
      return { main, title: mn.title, objective: mn.objective, lessons };
    });
    const totalLessons = mains.reduce((sum, mn) => sum + mn.lessons.length, 0);
    return {
      level,
      name: lv.name,
      description: lv.description,
      totalLessons,
      assessmentAvailable: assessments.has(level) || (assessmentVariants.get(level)?.length ?? 0) > 0,
      mains,
    };
  });
}

                                                                   
import type { BankUnit, ExamBank } from "@/features/speed-test/domain/selection";
import type { ExamKind } from "@/features/speed-test/domain/config";

export interface ExamKindBankFile {
  version: string;
  kind: ExamKind;
  joiner: string;
  levels: Record<string, BankUnit[]>;
}

let wordSpeedBank: { mtimeMs: number; data: ExamKindBankFile } | null = null;
let textSpeedBank: { mtimeMs: number; data: ExamKindBankFile } | null = null;

function fileMtime(...p: string[]): number {
  const f = path.join(root(), ...p);
  return fs.existsSync(f) ? fs.statSync(f).mtimeMs : 0;
}

/** Nạp và kiểm tra ngân hàng từ dùng cho bài kiểm tra tốc độ. */
export function loadWordSpeedBank(): ExamKindBankFile {
  const mtimeMs = fileMtime("speedtest", "v1-words.json");
  if (!wordSpeedBank || wordSpeedBank.mtimeMs !== mtimeMs) {
    const data = readJson<ExamKindBankFile>("speedtest", "v1-words.json");
    if (!data) throw new Error("Missing required curriculum data: speedtest/v1-words.json");
    if (data.kind !== "speed") throw new Error("Invalid curriculum data: speedtest/v1-words.json must have kind 'speed'");
    wordSpeedBank = { mtimeMs, data };
  }
  return wordSpeedBank.data;
}

/** Nạp và kiểm tra ngân hàng đoạn văn dùng cho bài kiểm tra văn bản. */
export function loadTextSpeedBank(): ExamKindBankFile {
  const mtimeMs = fileMtime("speedtest", "v1-text.json");
  if (!textSpeedBank || textSpeedBank.mtimeMs !== mtimeMs) {
    const data = readJson<ExamKindBankFile>("speedtest", "v1-text.json");
    if (!data) throw new Error("Missing required curriculum data: speedtest/v1-text.json");
    if (data.kind !== "text") throw new Error("Invalid curriculum data: speedtest/v1-text.json must have kind 'text'");
    textSpeedBank = { mtimeMs, data };
  }
  return textSpeedBank.data;
}

/** Nạp ngân hàng kiểm tra và kiểm tra phiên bản trước khi ghép đề. */
export function loadExamBank(): ExamBank {
  const words = loadWordSpeedBank();
  const text = loadTextSpeedBank();
  if (words.version !== text.version) {
    throw new Error(`Speed-test bank version mismatch: words=${words.version}, text=${text.version}`);
  }
  return {
    version: words.version,
    paragraphSeparator: text.joiner || "\n\n",
    kinds: {
      speed: words.levels,
      text: text.levels,
    },
  };
}
