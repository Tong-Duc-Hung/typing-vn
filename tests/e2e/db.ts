import fs from "node:fs";
import path from "node:path";
import type { Browser, BrowserContext, Page } from "@playwright/test";

const envPath = path.resolve(process.cwd(), ".env");
if (!process.env.DATABASE_URL && fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

import { prisma } from "../../src/server/db";
import { hashPassword } from "../../src/features/auth/server/password";
import { createSession } from "../../src/features/auth/server/session";
import type { ErrorCode, GameType, Difficulty, PracticeMode, SpeedTestType, Theme } from "../../src/generated/prisma/enums";

export const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3000";

export function sessionCookieName(): string {
  const secure = (process.env.COOKIE_SECURE ?? (process.env.NODE_ENV === "production" ? "true" : "false")) === "true";
  return secure ? "__Host-sid" : "sid";
}

export function uniqueEmail(tag: string): string {
  const suffix = `${Date.now()}.${Math.random().toString(36).slice(2, 7)}`;
  return `e2e.${tag}.${suffix}@example.com`;
}

export async function createSeededUser(opts: {
  email?: string;
  password?: string;
  displayName?: string;
  theme?: Theme;
  avatarUrl?: string | null;
} = {}) {
  const email = (opts.email ?? uniqueEmail("user")).trim().toLowerCase();
  const password = opts.password ?? "Test1234!";
  const displayName = opts.displayName ?? "Playwright User";
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      displayName,
      theme: opts.theme ?? "SYSTEM",
      avatarUrl: opts.avatarUrl ?? null,
    },
  });
  const token = await createSession(user.id);
  return { user, password, token };
}

export async function deleteUserById(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true } });
  await prisma.user.deleteMany({ where: { id: userId } });
  if (user) {
    await prisma.authThrottle.deleteMany({ where: { key: `login:${user.email}` } });
  }
}

export async function deleteUserByEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  await prisma.user.deleteMany({ where: { email: normalized } });
  await prisma.authThrottle.deleteMany({ where: { key: `login:${normalized}` } });
}

export async function attachSessionCookie(context: BrowserContext, token: string) {
  await context.addCookies([
    {
      name: sessionCookieName(),
      value: token,
      url: BASE_URL,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
}

export interface AuthedSession {
  context: BrowserContext;
  page: Page;
  user: { id: string; email: string; displayName: string; avatarUrl: string | null; theme: Theme };
  password: string;
  token: string;
  cleanup: () => Promise<void>;
}

export async function createAuthenticatedContext(
  browser: Browser,
  opts: {
    email?: string;
    password?: string;
    displayName?: string;
    theme?: Theme;
    avatarUrl?: string | null;
    colorScheme?: "light" | "dark";
  } = {},
): Promise<AuthedSession> {
  const { user, password, token } = await createSeededUser(opts);
  const context = await browser.newContext(
    opts.colorScheme ? { colorScheme: opts.colorScheme } : undefined,
  );
  await attachSessionCookie(context, token);
  const page = await context.newPage();
  const cleanup = async () => {
    await context.close().catch(() => undefined);
    await deleteUserById(user.id).catch(() => undefined);
  };
  return { context, page, user, password, token, cleanup };
}

export interface ErrorSeed {
  errorCode: ErrorCode;
  expectedWord: string;
  actualWord: string;
}

export async function seedExerciseResult(
  userId: string,
  data: {
    exerciseId: string;
    durationMs?: number;
    wpm: number;
    accuracy: number;
    errorCount?: number;
    isPassed: boolean;
    createdAt?: Date;
    errors?: ErrorSeed[];
  },
) {
  const createdAt = data.createdAt ?? new Date();
  const errors = data.errors ?? [];
  return prisma.exerciseResult.create({
    data: {
      userId,
      exerciseId: data.exerciseId,
      durationMs: data.durationMs ?? 15000,
      wpm: data.wpm,
      accuracy: data.accuracy,
      errorCount: data.errorCount ?? errors.length,
      isPassed: data.isPassed,
      createdAt,
      ...(errors.length
        ? {
            errors: {
              createMany: {
                data: errors.map((e, position) => ({ ...e, createdAt, position })),
              },
            },
          }
        : {}),
    },
  });
}

export async function seedAssessmentResult(
  userId: string,
  data: {
    levelId: number;
    stars: number;
    wpm: number;
    accuracy: number;
    errorCount?: number;
    durationMs?: number;
    createdAt?: Date;
    errors?: ErrorSeed[];
  },
) {
  const createdAt = data.createdAt ?? new Date();
  const errors = data.errors ?? [];
  return prisma.assessmentResult.create({
    data: {
      userId,
      levelId: data.levelId,
      stars: data.stars,
      wpm: data.wpm,
      accuracy: data.accuracy,
      errorCount: data.errorCount ?? errors.length,
      durationMs: data.durationMs ?? 30000,
      createdAt,
      ...(errors.length
        ? {
            errors: {
              createMany: {
                data: errors.map((e, position) => ({ ...e, createdAt, position })),
              },
            },
          }
        : {}),
    },
  });
}

export async function seedPracticeResult(
  userId: string,
  data: {
    mode: PracticeMode;
    content: string;
    wpm: number;
    accuracy: number;
    errorCount?: number;
    createdAt?: Date;
    errors?: ErrorSeed[];
  },
) {
  const createdAt = data.createdAt ?? new Date();
  const errors = data.errors ?? [];
  return prisma.practiceResult.create({
    data: {
      userId,
      mode: data.mode,
      content: data.content,
      wpm: data.wpm,
      accuracy: data.accuracy,
      errorCount: data.errorCount ?? errors.length,
      createdAt,
      ...(errors.length
        ? {
            errors: {
              createMany: {
                data: errors.map((e, position) => ({ ...e, createdAt, position })),
              },
            },
          }
        : {}),
    },
  });
}

export async function seedSpeedTestResult(
  userId: string,
  data: {
    testType: SpeedTestType;
    level?: number | null;
    passed?: boolean | null;
    wpm: number;
    accuracy: number;
    errorCount?: number;
    createdAt?: Date;
    errors?: ErrorSeed[];
  },
) {
  const createdAt = data.createdAt ?? new Date();
  const errors = data.errors ?? [];
  return prisma.speedTestResult.create({
    data: {
      userId,
      testType: data.testType,
      level: data.level ?? null,
      passed: data.passed ?? null,
      wpm: data.wpm,
      accuracy: data.accuracy,
      errorCount: data.errorCount ?? errors.length,
      createdAt,
      ...(errors.length
        ? {
            errors: {
              createMany: {
                data: errors.map((e, position) => ({ ...e, createdAt, position })),
              },
            },
          }
        : {}),
    },
  });
}

export async function seedGameResult(
  userId: string,
  data: {
    gameType: GameType;
    difficulty: Difficulty;
    level: number;
    score: number;
    accuracy: number;
    won: boolean;
    createdAt?: Date;
  },
) {
  return prisma.gameResult.create({
    data: {
      userId,
      gameType: data.gameType,
      difficulty: data.difficulty,
      level: data.level,
      score: data.score,
      accuracy: data.accuracy,
      won: data.won,
      createdAt: data.createdAt ?? new Date(),
    },
  });
}

export async function findEmptyLeaderboardSlot(gameType: GameType): Promise<{ difficulty: Difficulty; level: number } | null> {
  const diffs: Difficulty[] = ["HARD", "NORMAL", "EASY"];
  const levels = [5, 4, 3, 2, 1];
  for (const difficulty of diffs) {
    for (const level of levels) {
      const count = await prisma.gameResult.count({ where: { gameType, difficulty, level } });
      if (count === 0) return { difficulty, level };
    }
  }
  return null;
}

export { prisma };
