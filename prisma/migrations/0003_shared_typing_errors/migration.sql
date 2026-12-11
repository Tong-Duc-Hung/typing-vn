ALTER TABLE "TypingError"
    ALTER COLUMN "exerciseResultId" DROP NOT NULL,
    ADD COLUMN "assessmentResultId" UUID,
    ADD COLUMN "practiceResultId" UUID,
    ADD COLUMN "speedTestResultId" UUID,
    ADD CONSTRAINT "TypingError_one_result_chk" CHECK (
        num_nonnulls("exerciseResultId", "assessmentResultId", "practiceResultId", "speedTestResultId") = 1
    );

CREATE INDEX "TypingError_assessmentResultId_idx" ON "TypingError"("assessmentResultId");
CREATE INDEX "TypingError_practiceResultId_idx" ON "TypingError"("practiceResultId");
CREATE INDEX "TypingError_speedTestResultId_idx" ON "TypingError"("speedTestResultId");

ALTER TABLE "TypingError" ADD CONSTRAINT "TypingError_assessmentResultId_fkey"
    FOREIGN KEY ("assessmentResultId") REFERENCES "AssessmentResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TypingError" ADD CONSTRAINT "TypingError_practiceResultId_fkey"
    FOREIGN KEY ("practiceResultId") REFERENCES "PracticeResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TypingError" ADD CONSTRAINT "TypingError_speedTestResultId_fkey"
    FOREIGN KEY ("speedTestResultId") REFERENCES "SpeedTestResult"("id") ON DELETE CASCADE ON UPDATE CASCADE;
