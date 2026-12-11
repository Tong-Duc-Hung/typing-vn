-- CreateEnum
CREATE TYPE "Theme" AS ENUM ('LIGHT', 'DARK', 'SYSTEM');
CREATE TYPE "ErrorCode" AS ENUM ('E01', 'E02', 'E03', 'E04', 'E05', 'E06');
CREATE TYPE "PracticeMode" AS ENUM ('CUSTOM_TEXT', 'WEAKNESS');
CREATE TYPE "SpeedTestType" AS ENUM ('TIMED_30', 'TIMED_60', 'TIMED_120', 'FIXED_SHORT', 'FIXED_MEDIUM', 'FIXED_LONG', 'ACCURACY');
CREATE TYPE "GameType" AS ENUM ('TYPING_DEFENSE', 'TYPING_SURVIVAL');
CREATE TYPE "Difficulty" AS ENUM ('EASY', 'NORMAL', 'HARD');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "theme" "Theme" NOT NULL DEFAULT 'SYSTEM',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ExerciseResult" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "exerciseId" TEXT NOT NULL,
    "durationMs" INTEGER NOT NULL,
    "wpm" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "errorCount" INTEGER NOT NULL,
    "isPassed" BOOLEAN NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ExerciseResult_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TypingError" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "exerciseResultId" UUID NOT NULL,
    "errorCode" "ErrorCode" NOT NULL,
    "expectedWord" TEXT NOT NULL,
    "actualWord" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TypingError_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AssessmentResult" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "levelId" INTEGER NOT NULL,
    "durationMs" INTEGER NOT NULL,
    "wpm" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "errorCount" INTEGER NOT NULL,
    "stars" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AssessmentResult_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PracticeResult" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "mode" "PracticeMode" NOT NULL,
    "content" TEXT NOT NULL,
    "wpm" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "errorCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PracticeResult_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SpeedTestResult" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "testType" "SpeedTestType" NOT NULL,
    "wpm" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "errorCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SpeedTestResult_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "GameResult" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "gameType" "GameType" NOT NULL,
    "difficulty" "Difficulty" NOT NULL,
    "level" INTEGER NOT NULL,
    "accuracy" DOUBLE PRECISION NOT NULL,
    "score" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "GameResult_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuthSession" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuthSession_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuthThrottle" (
    "key" TEXT NOT NULL,
    "failureCount" INTEGER NOT NULL DEFAULT 0,
    "windowStartedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lockedUntil" TIMESTAMP(3),
    CONSTRAINT "AuthThrottle_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "ExerciseResult_userId_createdAt_idx" ON "ExerciseResult"("userId", "createdAt");
CREATE INDEX "ExerciseResult_userId_exerciseId_idx" ON "ExerciseResult"("userId", "exerciseId");
CREATE INDEX "TypingError_exerciseResultId_idx" ON "TypingError"("exerciseResultId");
CREATE INDEX "TypingError_errorCode_idx" ON "TypingError"("errorCode");
CREATE INDEX "AssessmentResult_userId_createdAt_idx" ON "AssessmentResult"("userId", "createdAt");
CREATE INDEX "AssessmentResult_userId_levelId_idx" ON "AssessmentResult"("userId", "levelId");
CREATE INDEX "PracticeResult_userId_createdAt_idx" ON "PracticeResult"("userId", "createdAt");
CREATE INDEX "PracticeResult_userId_mode_idx" ON "PracticeResult"("userId", "mode");
CREATE INDEX "SpeedTestResult_userId_createdAt_idx" ON "SpeedTestResult"("userId", "createdAt");
CREATE INDEX "SpeedTestResult_userId_testType_idx" ON "SpeedTestResult"("userId", "testType");
CREATE INDEX "GameResult_userId_createdAt_idx" ON "GameResult"("userId", "createdAt");
CREATE INDEX "GameResult_gameType_difficulty_level_score_idx" ON "GameResult"("gameType", "difficulty", "level", "score" DESC);
CREATE UNIQUE INDEX "AuthSession_tokenHash_key" ON "AuthSession"("tokenHash");
CREATE INDEX "AuthSession_userId_idx" ON "AuthSession"("userId");
CREATE INDEX "AuthSession_expiresAt_idx" ON "AuthSession"("expiresAt");

-- AddForeignKey (xóa tài khoản = xóa dây chuyền toàn bộ dữ liệu phụ thuộc)
ALTER TABLE "ExerciseResult" ADD CONSTRAINT "ExerciseResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TypingError" ADD CONSTRAINT "TypingError_exerciseResultId_fkey" FOREIGN KEY ("exerciseResultId") REFERENCES "ExerciseResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AssessmentResult" ADD CONSTRAINT "AssessmentResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PracticeResult" ADD CONSTRAINT "PracticeResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SpeedTestResult" ADD CONSTRAINT "SpeedTestResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuthSession" ADD CONSTRAINT "AuthSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Ràng buộc CHECK (Prisma không mô hình hóa CHECK; viết tay, nằm ngoài schema.prisma)
ALTER TABLE "User" ADD CONSTRAINT "User_email_lower_chk" CHECK ("email" = lower("email") AND length("email") BETWEEN 3 AND 254);
ALTER TABLE "User" ADD CONSTRAINT "User_displayName_chk" CHECK (length(btrim("displayName")) BETWEEN 1 AND 50);
ALTER TABLE "ExerciseResult" ADD CONSTRAINT "ExerciseResult_metrics_chk" CHECK ("accuracy" >= 0 AND "accuracy" <= 100 AND "wpm" >= 0 AND "wpm" < 'Infinity'::float8 AND "durationMs" > 0 AND "errorCount" >= 0);
ALTER TABLE "AssessmentResult" ADD CONSTRAINT "AssessmentResult_metrics_chk" CHECK ("accuracy" >= 0 AND "accuracy" <= 100 AND "wpm" >= 0 AND "wpm" < 'Infinity'::float8 AND "durationMs" > 0 AND "errorCount" >= 0 AND "stars" BETWEEN 0 AND 3 AND "levelId" BETWEEN 1 AND 6);
ALTER TABLE "PracticeResult" ADD CONSTRAINT "PracticeResult_metrics_chk" CHECK ("accuracy" >= 0 AND "accuracy" <= 100 AND "wpm" >= 0 AND "wpm" < 'Infinity'::float8 AND "errorCount" >= 0);
ALTER TABLE "SpeedTestResult" ADD CONSTRAINT "SpeedTestResult_metrics_chk" CHECK ("accuracy" >= 0 AND "accuracy" <= 100 AND "wpm" >= 0 AND "wpm" < 'Infinity'::float8 AND "errorCount" >= 0);
ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_metrics_chk" CHECK ("accuracy" >= 0 AND "accuracy" <= 100 AND "score" >= 0 AND "level" BETWEEN 1 AND 5);
