   
                                                                                                                       
                                                                                                                   
  
                                                                                                                       
                                                                                             
   
import {
  CommandSet,
  createWordSession,
  survivalPacing,
  type Action,
  type Difficulty,
  type ErrorWord,
  type GameId,
  type NextOptions,
  type Source,
  type WordSession,
} from "./engine";
import { initialOf, matchTyped, type MatchResult } from "./profile";

const asGame = (g: string): GameId => (/survival/i.test(g) ? "SURVIVAL" : "DEFENSE");
const asDiff = (d: string): Difficulty => {
  const u = String(d).toUpperCase();
  return u === "HARD" ? "HARD" : u === "NORMAL" ? "NORMAL" : "EASY";
};

export interface WordResult {
  text: string;
  keys: number;
  len: number;
  source: Source;
}

export interface WordsProvider {
                                                                                                                 
  session(game: string, difficulty: string, level: number): { next(opts?: NextOptions): WordResult; stats(): ReturnType<WordSession["stats"]> };
                                                                                             
  commands(difficulty: string, diffSpeed: number): CommandHandle;
  match(target: string, typed: string): MatchResult;
                                                                             
  initial(word: string): string;
  setErrorWords(words: readonly ErrorWord[]): void;
}

export interface CommandHandle {
  words(): Record<Action, string>;
  resolve(input: string): Action | null;
                                                                               
  speedScale: number;
}

export interface ProviderOptions {
                                                                                                   
  onSessionStart?: () => void;
  rng?: () => number;
}

/** Tạo provider kho từ theo phiên và nạp dữ liệu lỗi người chơi theo kiểu best-effort. */
export function createWordsProvider(opts: ProviderOptions = {}): WordsProvider {
  let errors: readonly ErrorWord[] = [];
                                                                                                                          
  const history: Record<GameId, Set<string>[]> = { DEFENSE: [], SURVIVAL: [] };

  function open(game: GameId, difficulty: Difficulty, level: number): WordSession {
    opts.onSessionStart?.();
    const avoid = new Set<string>();
    for (const h of history[game]) for (const k of h) avoid.add(k);
    const s = createWordSession({ game, difficulty, level, errors, avoid, rng: opts.rng });
    history[game] = [...history[game].slice(-1), s.used];
    return s;
  }

  return {
    setErrorWords(words) {
      errors = words;
    },
    match: matchTyped,
    initial: initialOf,
    session(game, difficulty, level) {
      const s = open(asGame(game), asDiff(difficulty), level);
      return {
        next(o) {
          const p = s.next(o);
          return { text: p.word, keys: p.keys, len: p.len, source: p.source };
        },
        stats: () => s.stats(),
      };
    },
    commands(difficulty, diffSpeed) {
      const d = asDiff(difficulty);
      const pacing = survivalPacing(d, diffSpeed);
      const cs = new CommandSet();
      return {
        words: () => cs.words(),
        resolve: (i) => cs.resolve(i),
        speedScale: pacing.speedScale,
      };
    },
  };
}
