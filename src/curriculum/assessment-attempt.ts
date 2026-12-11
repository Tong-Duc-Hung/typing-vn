import { randomBytes } from "node:crypto";
import type { ExerciseContent } from "./types";
import { glen } from "@/core/typing/normalize";
import { getAssessment, getExercise } from "./loader";
import { allSlots } from "./spec";
import { rng, seedFrom, shuffle, sha256 } from "./rng";

export interface AssessmentAttempt {
  exercise: ExerciseContent;
  seed?: string;
  ticket?: string;
}

function sampleUnits(exercise: ExerciseContent): string[] {
  return exercise.promptText.trim().split(/\s+/u).filter(Boolean);
}

                                                                         
/** Sinh đề đánh giá có thể tái tạo từ seed để máy chủ chấm đúng nội dung đã phát. */
export function buildAssessmentAttempt(level: number, seed = randomBytes(12).toString("base64url")): AssessmentAttempt {
  const base = getAssessment(level);
  if (!base) throw new Error(`Missing assessment for level ${level}`);
  if (level < 1 || level > 3) return { exercise: base };

  const random = rng(seedFrom(seed));
  const slots = allSlots().filter((slot) => slot.level === level);
  const used = new Set<string>();
  const byMain = new Map<number, string[]>();

  for (const slot of slots) {
    const exercise = getExercise(slot.id);
    const candidates = [...new Set(exercise ? sampleUnits(exercise) : [])];
    const fresh = candidates.filter((unit) => !used.has(unit));
    const selected = shuffle(random, fresh.length ? fresh : candidates).slice(0, 1);
    if (selected.length < 1) {
      throw new Error(`Mini lesson ${slot.id} does not have an assessment sample`);
    }
    selected.forEach((unit) => used.add(unit));
    const group = byMain.get(slot.main) ?? [];
    group.push(...selected);
    byMain.set(slot.main, group);
  }

                                                                                           
  const promptText = [...byMain.values()].map((group) => group.join(" ")).join(" ");
  const allowedChars = [...new Set([...promptText])].sort().join("");
  const exercise: ExerciseContent = {
    ...base,
    promptText,
    allowedChars,
    estimatedCharacters: glen(promptText),
    contentVersion: `${base.contentVersion}-r1`,
    contentHash: sha256(promptText),
    structured: true,
  };
  return { exercise, seed };
}
