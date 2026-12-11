   
                                                                                          
  
                                                                                                         
                                                                                                    
                                                 
   
export type ExamKind = "speed" | "text";
export const EXAM_KINDS: readonly ExamKind[] = ["speed", "text"];

export const EXAM_LEVELS = [
  { id: 1, name: "Beginner", label: "Mới bắt đầu", wpm: 12 },
  { id: 2, name: "Novice", label: "Sơ cấp", wpm: 19 },
  { id: 3, name: "Intermediate", label: "Trung cấp", wpm: 27 },
  { id: 4, name: "Advanced", label: "Nâng cao", wpm: 35 },
  { id: 5, name: "Expert", label: "Chuyên gia", wpm: 42 },
  { id: 6, name: "Master", label: "Bậc thầy", wpm: 52 },
] as const;
export const MAX_LEVEL = EXAM_LEVELS.length;

   
                                                                                
                                                                                                 
                                                                              
                                                                                    
                                                       
                                                                                                            
                                                                                    
   
export const ENGLISH_WPM_ANCHORS = [15, 25, 35, 45, 55, 68] as const;

export const PROVENANCE = {
     
                                                                                                     
                                                                                        
     
  vietnameseFactor: 0.77,
                                                                                                                                
  textSustainFactor: 0.85,
} as const;

const roundTo = (anchors: readonly number[], factor: number) => anchors.map((v) => Math.round(v * PROVENANCE.vietnameseFactor * factor));

export interface ExamKindConfig {
                                                                                                                
  defaultDurationMs: number;
                                                                        
  durationOptionsMs: readonly number[];
                                                         
  minWpm: readonly number[];
                                            
  minAccuracy: readonly number[];
                                                                              
  safetyFactor: number;
                                                                                                        
  contentFloorWpm: number;
                                         
  joiner: string;
}

export const EXAM_CONFIG: Record<ExamKind, ExamKindConfig> = {
  speed: {
    defaultDurationMs: 60_000, durationOptionsMs: [30_000, 60_000, 90_000],
    minWpm: EXAM_LEVELS.map((level) => level.wpm),
    minAccuracy: [90, 92, 94, 96, 97, 98],
    safetyFactor: 1.5,
    contentFloorWpm: 120,
    joiner: " ",
  },
  text: {
    defaultDurationMs: 180_000, durationOptionsMs: [120_000, 180_000, 240_000],
    minWpm: roundTo(ENGLISH_WPM_ANCHORS, PROVENANCE.textSustainFactor),
    minAccuracy: [90, 92, 94, 96, 97, 98],
    safetyFactor: 1.5,
    contentFloorWpm: 85,
    joiner: "\n\n",
  },
};

                                                                                                  
/** Tính độ dài đề tối thiểu để đủ nội dung cho cấp độ và thời lượng đã chọn. */
export function requiredContentChars(kind: ExamKind, level: number, durationMs: number = EXAM_CONFIG[kind].defaultDurationMs): number {
  const c = EXAM_CONFIG[kind];
  const minutes = durationMs / 60_000;
  const byFormula = Math.ceil(c.minWpm[clampLevel(level) - 1] * 5 * minutes * c.safetyFactor);
  const byFloor = c.contentFloorWpm * 5 * minutes;
  return Math.max(byFormula, byFloor);
}
                                                                         
export const CONTENT_MAX_RATIO = 1.45;

export const isValidDuration = (kind: ExamKind, ms: number) => EXAM_CONFIG[kind].durationOptionsMs.includes(ms);
                                                                                                
export const isStandardDuration = (kind: ExamKind, ms: number) => ms === EXAM_CONFIG[kind].defaultDurationMs;

/** Chặn cấp độ ngoài khoảng cho phép để mọi tra cứu ngưỡng đều an toàn. */
export function clampLevel(level: number): number {
  return Math.max(1, Math.min(MAX_LEVEL, Math.floor(Number.isFinite(level) ? level : 1)));
}
export const levelInfo = (level: number) => EXAM_LEVELS[clampLevel(level) - 1];

                                                                  
export const WARNING_REMAINING_MS = 10_000;
                                                             
export const SEGMENT_MS = 30_000;
                                                 
export const MAX_PLAUSIBLE_WPM = 300;
                                                                       
export const EXAM_TEST_TYPE = { speed: "TIMED_60", text: "FIXED_LONG" } as const;
export type ExamTestType = (typeof EXAM_TEST_TYPE)[ExamKind];
/** Ánh xạ mã lưu trữ của bài kiểm tra sang loại đánh giá; mã lạ trả null. */
export function kindFromTestType(testType: string): ExamKind | null {
  return (Object.keys(EXAM_TEST_TYPE) as ExamKind[]).find((k) => EXAM_TEST_TYPE[k] === testType) ?? null;
}
