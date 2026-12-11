export type ExerciseKind = "TEXT";

export interface ExerciseContent {
  id: string;
  title: string;
  kind: ExerciseKind;
  promptText: string;
  locale: "vi-VN";
  allowedChars: string;
  difficulty: number;
  objectives: string[];
  estimatedCharacters: number;
  contentVersion: string;
  contentHash: string;
                                                                                 
  structured?: boolean;
                                                                         
  accentedSource?: string;
                                                                                           
  wordOrigin?: "NATIVE_UNMARKED" | "STRIPPED" | "MIXED";
                                                                                  
  note?: string;
}
