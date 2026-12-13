import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";

const envFile = path.resolve(process.cwd(), ".env");
if (existsSync(envFile)) process.loadEnvFile(envFile);

type ErrorSample = {
  errorCode: "E01" | "E02" | "E03" | "E04" | "E05" | "E06";
  expectedWord: string;
  actualWord: string;
};

const ERROR_BANK: readonly ErrorSample[] = [
  { errorCode: "E01", expectedWord: "nghiên", actualWord: "nghien" },
  { errorCode: "E04", expectedWord: "cứu", actualWord: "cữu" },
  { errorCode: "E03", expectedWord: "chuyên", actualWord: "chuyêm" },
  { errorCode: "E01", expectedWord: "nghiệp", actualWord: "nghiep" },
  { errorCode: "E04", expectedWord: "trải", actualWord: "trãi" },
  { errorCode: "E02", expectedWord: "nghiệm", actualWord: "nghiệmm" },
  { errorCode: "E01", expectedWord: "phát", actualWord: "phat" },
  { errorCode: "E04", expectedWord: "triển", actualWord: "triễn" },
  { errorCode: "E03", expectedWord: "chính", actualWord: "chinhs" },
  { errorCode: "E05", expectedWord: "Việt", actualWord: "việt" },
  { errorCode: "E06", expectedWord: "bàn", actualWord: "bànphím" },
  { errorCode: "E02", expectedWord: "tốc", actualWord: "tốcc" },
  { errorCode: "E04", expectedWord: "luyện", actualWord: "luyển" },
  { errorCode: "E03", expectedWord: "thành", actualWord: "thánh" },
  { errorCode: "E01", expectedWord: "tiếng", actualWord: "tieng" },
];

const CUSTOM_TEXT_SAMPLES = [
  "Luyện gõ mười ngón đều đặn mỗi ngày giúp tăng tốc độ xử lý văn bản và giảm sai sót chính tả rõ rệt.",
  "Khi tập trung vào độ chính xác trước tốc độ, các ngón tay sẽ hình thành phản xạ tự nhiên và ổn định hơn.",
  "Tiếng Việt có hệ thống dấu thanh phong phú, vì vậy giữ nhịp gõ đều tay là chìa khóa để đạt độ chính xác cao.",
  "Mỗi buổi luyện ngắn mười lăm phút mang lại hiệu quả bền vững hơn nhiều so với việc gõ dồn dập một lần.",
] as const;

interface DemoPersona {
  name: string;
  email: string;
  theme: "LIGHT" | "DARK" | "SYSTEM";
  baseWpm: number;
  baseAccuracy: number;
  completedLevels: number;
  currentLevelPassRatio: number;
  currentLevelTriedCount: number;
  finishFinalAssessment?: boolean;
  speedPassedLevels: number;
  textPassedLevels: number;
}

const PERSONAS: readonly DemoPersona[] = [
  {
    name: "Nguyễn Minh Anh",
    email: "minhanh@typing.test",
    theme: "LIGHT",
    baseWpm: 38,
    baseAccuracy: 96.4,
    completedLevels: 2,
    currentLevelPassRatio: 0.62,
    currentLevelTriedCount: 2,
    speedPassedLevels: 3,
    textPassedLevels: 2,
  },
  {
    name: "Trần Gia Bảo",
    email: "giabao@typing.test",
    theme: "DARK",
    baseWpm: 54,
    baseAccuracy: 98.1,
    completedLevels: 4,
    currentLevelPassRatio: 0.58,
    currentLevelTriedCount: 2,
    speedPassedLevels: 5,
    textPassedLevels: 4,
  },
  {
    name: "Lê Hoàng Nam",
    email: "hoangnam@typing.test",
    theme: "SYSTEM",
    baseWpm: 29,
    baseAccuracy: 94.8,
    completedLevels: 1,
    currentLevelPassRatio: 0.45,
    currentLevelTriedCount: 2,
    speedPassedLevels: 2,
    textPassedLevels: 1,
  },
  {
    name: "Phạm Thu Thảo",
    email: "thuthao@typing.test",
    theme: "LIGHT",
    baseWpm: 46,
    baseAccuracy: 97.3,
    completedLevels: 3,
    currentLevelPassRatio: 0.52,
    currentLevelTriedCount: 2,
    speedPassedLevels: 4,
    textPassedLevels: 3,
  },
  {
    name: "Vũ Đức Long",
    email: "duclong@typing.test",
    theme: "DARK",
    baseWpm: 62,
    baseAccuracy: 98.8,
    completedLevels: 5,
    currentLevelPassRatio: 0.8,
    currentLevelTriedCount: 1,
    finishFinalAssessment: true,
    speedPassedLevels: 6,
    textPassedLevels: 5,
  },
];

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function pickErrors(count: number, seed: number): ErrorSample[] {
  const out: ErrorSample[] = [];
  for (let i = 0; i < count; i++) {
    out.push(ERROR_BANK[(seed + i * 3) % ERROR_BANK.length]);
  }
  return out;
}

async function main(): Promise<void> {
  const [
    { prisma },
    { hashPassword },
    { curriculumOutline, getAssessment, getAssessmentVariants, loadAssessmentConfig, loadReleases },
    { computeStars, computeT, isPassed },
    { EXAM_CONFIG, EXAM_TEST_TYPE },
  ] = await Promise.all([
    import("../src/server/db"),
    import("../src/features/auth/server/password"),
    import("../src/curriculum/loader"),
    import("../src/core/typing/stars"),
    import("../src/features/speed-test/domain/config"),
  ]);

  const demoEmails = PERSONAS.map((p) => p.email);
  const oldDemoEmails = [
    ...Array.from({ length: 5 }, (_, i) => `demo${i + 1}@typing-vn.test`),
    "minh.anh@typing-vn.test",
    "gia.bao@typing-vn.test",
    "hoang.nam@typing-vn.test",
    "thu.thao@typing-vn.test",
    "duc.long@typing-vn.test",
  ];
  await prisma.user.deleteMany({ where: { email: { in: [...demoEmails, ...oldDemoEmails] } } });

  const outline = curriculumOutline();
  const assessmentCfg = loadAssessmentConfig();
  const releases = loadReleases();
  const latestReleaseMs = releases.reduce((max, r) => Math.max(max, new Date(r.publishedAt).getTime()), 0);

  const passwordHash = await hashPassword("Demo1234!");
  const now = Date.now();
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  const minTimelineStart = Math.max(latestReleaseMs + 2 * hour, now - 24 * day);

  const usersData: Array<{ id: string; email: string; passwordHash: string; displayName: string; theme: "LIGHT" | "DARK" | "SYSTEM"; createdAt: Date }> = [];
  const exerciseRows: Array<{ id: string; userId: string; exerciseId: string; durationMs: number; wpm: number; accuracy: number; errorCount: number; isPassed: boolean; createdAt: Date }> = [];
  const assessmentRows: Array<{ id: string; userId: string; levelId: number; assessmentId: string | null; durationMs: number; wpm: number; accuracy: number; errorCount: number; stars: number; createdAt: Date }> = [];
  const assessmentProgressRows: Array<{ userId: string; levelId: number; assessmentId: string; status: "IN_PROGRESS" | "COMPLETED" }> = [];
  const speedRows: Array<{ id: string; userId: string; testType: "TIMED_60" | "FIXED_LONG"; level: number; passed: boolean; wpm: number; accuracy: number; errorCount: number; createdAt: Date }> = [];
  const practiceRows: Array<{ id: string; userId: string; mode: "CUSTOM_TEXT" | "WEAKNESS"; content: string; wpm: number; accuracy: number; errorCount: number; createdAt: Date }> = [];
  const weaknessRows: Array<{ userId: string; word: string; hidden: boolean }> = [];
  const gameRows: Array<{ userId: string; gameType: "TYPING_DEFENSE" | "TYPING_SURVIVAL"; difficulty: "EASY" | "NORMAL" | "HARD"; level: number; accuracy: number; score: number; won: boolean; createdAt: Date }> = [];
  const typingErrorRows: Array<{
    exerciseResultId?: string;
    assessmentResultId?: string;
    practiceResultId?: string;
    speedTestResultId?: string;
    errorCode: "E01" | "E02" | "E03" | "E04" | "E05" | "E06";
    expectedWord: string;
    actualWord: string;
    position: number;
    createdAt: Date;
  }> = [];

  for (let pIndex = 0; pIndex < PERSONAS.length; pIndex++) {
    const persona = PERSONAS[pIndex];
    const userId = randomUUID();
    const userCreatedAt = new Date(minTimelineStart - 2 * day + pIndex * 3 * hour);
    usersData.push({
      id: userId,
      email: persona.email,
      passwordHash,
      displayName: persona.name,
      theme: persona.theme,
      createdAt: userCreatedAt,
    });

    const activeLevel = Math.min(outline.length, persona.completedLevels + 1);
    const totalTimelineMs = Math.max(5 * day, now - 2 * hour - minTimelineStart);

    type PlannedLesson = {
      level: number;
      id: string;
      estimatedCharacters: number;
      outcome: "PASSED" | "TRIED";
      extraFailedAttempt?: boolean;
    };
    const plannedLessons: PlannedLesson[] = [];

    for (const lv of outline) {
      if (lv.level > activeLevel) break;
      const lessons = lv.mains.flatMap((m) => m.lessons).filter((l) => l.available);
      if (lv.level <= persona.completedLevels) {
        for (let idx = 0; idx < lessons.length; idx++) {
          plannedLessons.push({
            level: lv.level,
            id: lessons[idx].id,
            estimatedCharacters: lessons[idx].estimatedCharacters || 120,
            outcome: "PASSED",
            extraFailedAttempt: idx % 13 === 4,
          });
        }
      } else {
        const passCount = Math.max(1, Math.min(lessons.length - persona.currentLevelTriedCount, Math.round(lessons.length * persona.currentLevelPassRatio)));
        for (let idx = 0; idx < passCount; idx++) {
          plannedLessons.push({
            level: lv.level,
            id: lessons[idx].id,
            estimatedCharacters: lessons[idx].estimatedCharacters || 140,
            outcome: "PASSED",
            extraFailedAttempt: idx % 9 === 3,
          });
        }
        for (let t = 0; t < persona.currentLevelTriedCount && passCount + t < lessons.length; t++) {
          const l = lessons[passCount + t];
          plannedLessons.push({
            level: lv.level,
            id: l.id,
            estimatedCharacters: l.estimatedCharacters || 140,
            outcome: "TRIED",
          });
        }
      }
    }

    const recordedErrorWords = new Set<string>();
    const levelFinishTimes = new Map<number, number>();
    const totalLessonsPlanned = Math.max(1, plannedLessons.length);

    for (let idx = 0; idx < plannedLessons.length; idx++) {
      const item = plannedLessons[idx];
      const ratio = idx / totalLessonsPlanned;
      const attemptMs = Math.round(minTimelineStart + ratio * (totalTimelineMs - 3 * hour));
      const levelBonus = (item.level - 1) * 2.5;
      const progressTrend = ratio * 8;

      if (item.extraFailedAttempt) {
        const failAt = new Date(attemptMs - 15 * 60 * 1000);
        const failAcc = round1(84.5 + ((idx + pIndex) % 5));
        const failWpm = round1(Math.max(14, persona.baseWpm - 9 + progressTrend * 0.6));
        const failErrCount = 3;
        const failErrors = pickErrors(failErrCount, idx + pIndex * 5);
        failErrors.forEach((e) => recordedErrorWords.add(e.expectedWord));
        const failDurationMs = Math.max(18_000, Math.round((item.estimatedCharacters / 5 / failWpm) * 60_000));
        const failId = randomUUID();

        exerciseRows.push({
          id: failId,
          userId,
          exerciseId: item.id,
          durationMs: failDurationMs,
          wpm: failWpm,
          accuracy: failAcc,
          errorCount: failErrCount,
          isPassed: isPassed(failAcc, true, assessmentCfg.passAccuracy),
          createdAt: failAt,
        });
        failErrors.forEach((e, pos) =>
          typingErrorRows.push({
            exerciseResultId: failId,
            errorCode: e.errorCode,
            expectedWord: e.expectedWord,
            actualWord: e.actualWord,
            position: pos,
            createdAt: failAt,
          }),
        );
      }

      const isPass = item.outcome === "PASSED";
      const wpm = round1(
        Math.max(15, persona.baseWpm - 7 + levelBonus + progressTrend + ((idx % 4) - 1) * 1.2 - (isPass ? 0 : 4)),
      );
      const accuracy = isPass
        ? round1(Math.min(100, Math.max(assessmentCfg.passAccuracy + 1.5, persona.baseAccuracy - 1.4 + ratio * 2.1 + (idx % 3 === 0 ? 0.6 : 0))))
        : round1(85.2 + (idx % 4) * 0.9);
      const errorCount = isPass ? (accuracy >= 99 ? 0 : idx % 3 === 0 ? 0 : 1 + (idx % 2)) : 3;
      const errors = pickErrors(errorCount, idx * 2 + pIndex * 7);
      errors.forEach((e) => recordedErrorWords.add(e.expectedWord));
      const durationMs = Math.max(16_000, Math.round((item.estimatedCharacters / 5 / wpm) * 60_000));
      const createdAt = new Date(attemptMs);
      const exId = randomUUID();

      exerciseRows.push({
        id: exId,
        userId,
        exerciseId: item.id,
        durationMs,
        wpm,
        accuracy,
        errorCount,
        isPassed: isPassed(accuracy, true, assessmentCfg.passAccuracy),
        createdAt,
      });
      errors.forEach((e, pos) =>
        typingErrorRows.push({
          exerciseResultId: exId,
          errorCode: e.errorCode,
          expectedWord: e.expectedWord,
          actualWord: e.actualWord,
          position: pos,
          createdAt,
        }),
      );

      levelFinishTimes.set(item.level, attemptMs);
    }

    for (let level = 1; level <= activeLevel; level++) {
      const variants = getAssessmentVariants(level);
      const baseAssessment = getAssessment(level) ?? variants[0];
      const variantId = level >= 4 && variants.length > 0 ? variants[0].id : null;
      const targetWpm = assessmentCfg.levels[String(level)].targetWpm;
      const estChars = baseAssessment?.estimatedCharacters ?? 260;
      const tMs = computeT(estChars, targetWpm, assessmentCfg.tMinSec);
      const finishedAtMs = (levelFinishTimes.get(level) ?? now - 2 * day) + 25 * 60 * 1000;
      const shouldPassLevel = level <= persona.completedLevels || (level === 6 && persona.finishFinalAssessment);

      if (shouldPassLevel) {
        if (level % 2 === 1 && level > 1) {
          const firstAt = new Date(finishedAtMs - 45 * 60 * 1000);
          const firstWpm = round1(Math.max(targetWpm + 2, persona.baseWpm - 3));
          const firstAcc = 96.2;
          const firstErrCount = 2;
          const firstDurationMs = Math.max(tMs - 8_000, Math.round((estChars / 5 / firstWpm) * 60_000));
          const firstStars = computeStars({
            level,
            accuracy: firstAcc,
            errorCount: firstErrCount,
            durationMs: firstDurationMs,
            tMs,
            finished: true,
            wpm: firstWpm,
            targetWpm,
          }).stars;
          const firstErrors = pickErrors(firstErrCount, level * 11 + pIndex);
          firstErrors.forEach((e) => recordedErrorWords.add(e.expectedWord));
          const firstId = randomUUID();

          assessmentRows.push({
            id: firstId,
            userId,
            levelId: level,
            assessmentId: variantId,
            durationMs: firstDurationMs,
            wpm: firstWpm,
            accuracy: firstAcc,
            errorCount: firstErrCount,
            stars: firstStars,
            createdAt: firstAt,
          });
          firstErrors.forEach((e, pos) =>
            typingErrorRows.push({
              assessmentResultId: firstId,
              errorCode: e.errorCode,
              expectedWord: e.expectedWord,
              actualWord: e.actualWord,
              position: pos,
              createdAt: firstAt,
            }),
          );
        }

        const wantThreeStars = level <= 2 || persona.baseWpm >= targetWpm * 1.5;
        const passWpm = round1(wantThreeStars ? Math.max(persona.baseWpm + 2, targetWpm * 1.6) : Math.max(persona.baseWpm, targetWpm * 1.2));
        const passErrCount = level >= 5 ? 1 : 0;
        const passAcc = passErrCount === 0 ? 100 : 99.2;
        const passDurationMs = Math.max(
          22_000,
          Math.min(wantThreeStars ? Math.floor((tMs * 2) / 3) - 2000 : tMs - 4000, Math.round((estChars / 5 / passWpm) * 60_000)),
        );
        const computed = computeStars({
          level,
          accuracy: passAcc,
          errorCount: passErrCount,
          durationMs: passDurationMs,
          tMs,
          finished: true,
          wpm: passWpm,
          targetWpm,
        });
        const passAt = new Date(Math.min(now - 90 * 60 * 1000, finishedAtMs));
        const passErrors = pickErrors(passErrCount, level * 17 + pIndex);
        passErrors.forEach((e) => recordedErrorWords.add(e.expectedWord));
        const passId = randomUUID();

        assessmentRows.push({
          id: passId,
          userId,
          levelId: level,
          assessmentId: variantId,
          durationMs: passDurationMs,
          wpm: passWpm,
          accuracy: passAcc,
          errorCount: passErrCount,
          stars: computed.stars,
          createdAt: passAt,
        });
        passErrors.forEach((e, pos) =>
          typingErrorRows.push({
            assessmentResultId: passId,
            errorCode: e.errorCode,
            expectedWord: e.expectedWord,
            actualWord: e.actualWord,
            position: pos,
            createdAt: passAt,
          }),
        );

        if (variantId) {
          assessmentProgressRows.push({
            userId,
            levelId: level,
            assessmentId: variantId,
            status: "COMPLETED",
          });
        }
      } else {
        const tryAt = new Date(Math.min(now - 70 * 60 * 1000, finishedAtMs));
        const tryWpm = round1(Math.max(targetWpm + 1, persona.baseWpm - 2));
        const tryAcc = 95.4;
        const tryErrCount = level >= 5 ? 3 : 2;
        const tryDurationMs = Math.max(30_000, tMs - 5_000);
        const computed = computeStars({
          level,
          accuracy: tryAcc,
          errorCount: tryErrCount,
          durationMs: tryDurationMs,
          tMs,
          finished: true,
          wpm: tryWpm,
          targetWpm,
        });
        const tryErrors = pickErrors(tryErrCount, level * 23 + pIndex);
        tryErrors.forEach((e) => recordedErrorWords.add(e.expectedWord));
        const tryId = randomUUID();

        assessmentRows.push({
          id: tryId,
          userId,
          levelId: level,
          assessmentId: variantId,
          durationMs: tryDurationMs,
          wpm: tryWpm,
          accuracy: tryAcc,
          errorCount: tryErrCount,
          stars: computed.stars,
          createdAt: tryAt,
        });
        tryErrors.forEach((e, pos) =>
          typingErrorRows.push({
            assessmentResultId: tryId,
            errorCode: e.errorCode,
            expectedWord: e.expectedWord,
            actualWord: e.actualWord,
            position: pos,
            createdAt: tryAt,
          }),
        );

        if (variantId) {
          assessmentProgressRows.push({
            userId,
            levelId: level,
            assessmentId: variantId,
            status: "IN_PROGRESS",
          });
        }
      }
    }

    for (let lv = 1; lv <= Math.min(6, persona.speedPassedLevels + 1); lv++) {
      const willPass = lv <= persona.speedPassedLevels;
      const minWpm = EXAM_CONFIG.speed.minWpm[lv - 1];
      const minAcc = EXAM_CONFIG.speed.minAccuracy[lv - 1];
      const wpm = round1(willPass ? Math.max(minWpm + 4, persona.baseWpm - 4 + lv * 1.5) : Math.max(12, minWpm - 3));
      const accuracy = round1(willPass ? Math.min(99.6, Math.max(minAcc + 0.8, persona.baseAccuracy)) : Math.max(88, minAcc - 2.4));
      const errorCount = willPass ? (accuracy >= 99 ? 0 : 1) : 3;
      const passed = wpm >= minWpm && accuracy >= minAcc;
      const createdAt = new Date(now - (12 - lv * 1.5) * day + pIndex * 2 * hour);
      const errors = pickErrors(errorCount, lv * 5 + pIndex * 3);
      errors.forEach((e) => recordedErrorWords.add(e.expectedWord));
      const spId = randomUUID();

      speedRows.push({
        id: spId,
        userId,
        testType: EXAM_TEST_TYPE.speed,
        level: lv,
        passed,
        wpm,
        accuracy,
        errorCount,
        createdAt,
      });
      errors.forEach((e, pos) =>
        typingErrorRows.push({
          speedTestResultId: spId,
          errorCode: e.errorCode,
          expectedWord: e.expectedWord,
          actualWord: e.actualWord,
          position: pos,
          createdAt,
        }),
      );
    }

    for (let lv = 1; lv <= Math.min(6, persona.textPassedLevels + 1); lv++) {
      const willPass = lv <= persona.textPassedLevels;
      const minWpm = EXAM_CONFIG.text.minWpm[lv - 1];
      const minAcc = EXAM_CONFIG.text.minAccuracy[lv - 1];
      const wpm = round1(willPass ? Math.max(minWpm + 3, persona.baseWpm - 6 + lv * 1.4) : Math.max(10, minWpm - 2.5));
      const accuracy = round1(willPass ? Math.min(99.5, Math.max(minAcc + 0.7, persona.baseAccuracy - 0.3)) : Math.max(88.5, minAcc - 2.1));
      const errorCount = willPass ? 1 : 3;
      const passed = wpm >= minWpm && accuracy >= minAcc;
      const createdAt = new Date(now - (10 - lv * 1.4) * day + (pIndex + 2) * hour);
      const errors = pickErrors(errorCount, lv * 9 + pIndex * 4);
      errors.forEach((e) => recordedErrorWords.add(e.expectedWord));
      const spId = randomUUID();

      speedRows.push({
        id: spId,
        userId,
        testType: EXAM_TEST_TYPE.text,
        level: lv,
        passed,
        wpm,
        accuracy,
        errorCount,
        createdAt,
      });
      errors.forEach((e, pos) =>
        typingErrorRows.push({
          speedTestResultId: spId,
          errorCode: e.errorCode,
          expectedWord: e.expectedWord,
          actualWord: e.actualWord,
          position: pos,
          createdAt,
        }),
      );
    }

    const weakWordList = [...recordedErrorWords];
    const practicedWeakWords = weakWordList.slice(0, Math.min(5, weakWordList.length));
    const clearedWeakWords = practicedWeakWords.slice(0, Math.min(2, practicedWeakWords.length));

    for (let k = 0; k < 4; k++) {
      const isWeakness = k % 2 === 1 && practicedWeakWords.length > 0;
      const createdAt = new Date(now - (6 - k * 1.5) * day - 40 * 60 * 1000);
      const wpm = round1(persona.baseWpm + (k - 1) * 1.8);
      const accuracy = round1(Math.min(99.4, persona.baseAccuracy - 0.8 + k * 0.5));
      const errorCount = isWeakness ? 1 : k === 3 ? 0 : 2;
      const errors = pickErrors(errorCount, k * 7 + pIndex * 2);
      const content = isWeakness
        ? practicedWeakWords.concat(practicedWeakWords).join(" ")
        : CUSTOM_TEXT_SAMPLES[(k + pIndex) % CUSTOM_TEXT_SAMPLES.length];
      const prId = randomUUID();

      practiceRows.push({
        id: prId,
        userId,
        mode: isWeakness ? "WEAKNESS" : "CUSTOM_TEXT",
        content,
        wpm,
        accuracy,
        errorCount,
        createdAt,
      });
      errors.forEach((e, pos) =>
        typingErrorRows.push({
          practiceResultId: prId,
          errorCode: e.errorCode,
          expectedWord: e.expectedWord,
          actualWord: e.actualWord,
          position: pos,
          createdAt,
        }),
      );
    }

    for (const word of practicedWeakWords) {
      weaknessRows.push({
        userId,
        word,
        hidden: clearedWeakWords.includes(word),
      });
    }

    const gameSkill = 0.85 + pIndex * 0.08 + persona.completedLevels * 0.06;
    const gameRuns = [
      { gameType: "TYPING_DEFENSE" as const, difficulty: "EASY" as const, level: 2, score: Math.round(1450 * gameSkill), won: true, daysAgo: 9 },
      { gameType: "TYPING_DEFENSE" as const, difficulty: "NORMAL" as const, level: 3, score: Math.round(2350 * gameSkill), won: true, daysAgo: 5 },
      { gameType: "TYPING_DEFENSE" as const, difficulty: "HARD" as const, level: Math.min(5, activeLevel), score: Math.round(3100 * gameSkill), won: persona.completedLevels >= 3, daysAgo: 2 },
      { gameType: "TYPING_SURVIVAL" as const, difficulty: "EASY" as const, level: 2, score: Math.round(1280 * gameSkill), won: true, daysAgo: 7 },
      { gameType: "TYPING_SURVIVAL" as const, difficulty: "NORMAL" as const, level: 4, score: Math.round(2150 * gameSkill), won: persona.completedLevels >= 2, daysAgo: 3 },
      { gameType: "TYPING_SURVIVAL" as const, difficulty: "HARD" as const, level: Math.min(5, activeLevel), score: Math.round(2820 * gameSkill), won: persona.completedLevels >= 4, daysAgo: 1 },
    ];

    for (let g = 0; g < gameRuns.length; g++) {
      const run = gameRuns[g];
      gameRows.push({
        userId,
        gameType: run.gameType,
        difficulty: run.difficulty,
        level: run.level,
        score: run.score,
        won: run.won,
        accuracy: round1(Math.min(99.5, persona.baseAccuracy - (run.difficulty === "HARD" ? 1.4 : run.difficulty === "NORMAL" ? 0.6 : 0))),
        createdAt: new Date(now - run.daysAgo * day + (g + pIndex) * 35 * 60 * 1000),
      });
    }
  }

  // Ghi hàng loạt theo thứ tự khóa ngoại để chạy nhanh và an toàn giao dịch.
  await prisma.user.createMany({ data: usersData });
  await Promise.all([
    prisma.exerciseResult.createMany({ data: exerciseRows }),
    prisma.assessmentResult.createMany({ data: assessmentRows }),
    prisma.assessmentProgress.createMany({ data: assessmentProgressRows }),
    prisma.speedTestResult.createMany({ data: speedRows }),
    prisma.practiceResult.createMany({ data: practiceRows }),
    prisma.weaknessWordState.createMany({ data: weaknessRows }),
    prisma.gameResult.createMany({ data: gameRows }),
  ]);
  await prisma.typingError.createMany({ data: typingErrorRows });

  console.log(`Đã tạo/cập nhật dữ liệu demo liên kết chặt chẽ cho ${PERSONAS.length} tài khoản:`);
  console.log(`- ${exerciseRows.length} lượt bài học lộ trình, ${assessmentRows.length} bài tổng kết, ${speedRows.length} bài kiểm tra, ${practiceRows.length} lượt luyện tập, ${gameRows.length} ván game, ${typingErrorRows.length} lỗi gõ.`);
  console.log("Mật khẩu chung: Demo1234!");
  for (const p of PERSONAS) {
    console.log(`- ${p.name} (${p.email}) · Theme: ${p.theme} · Đã mở đến Cấp ${Math.min(6, p.completedLevels + 1)}`);
  }
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error("Không thể tạo dữ liệu demo:", error);
  process.exit(1);
});
