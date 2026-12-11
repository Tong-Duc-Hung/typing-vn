CREATE TYPE "AssessmentAttemptStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED');

ALTER TABLE "AssessmentResult" ADD COLUMN "assessmentId" TEXT;
CREATE INDEX "AssessmentResult_userId_levelId_assessmentId_idx"
    ON "AssessmentResult"("userId", "levelId", "assessmentId");

CREATE TABLE "AssessmentProgress" (
    "userId" UUID NOT NULL,
    "levelId" INTEGER NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "status" "AssessmentAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AssessmentProgress_pkey" PRIMARY KEY ("userId", "levelId"),
    CONSTRAINT "AssessmentProgress_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
