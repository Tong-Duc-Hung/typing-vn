DELETE FROM "TypingError"
WHERE "speedTestResultId" IN (
  SELECT "id"
  FROM "SpeedTestResult"
  WHERE "testType" = 'ACCURACY_120'
);

DELETE FROM "SpeedTestResult"
WHERE "testType" = 'ACCURACY_120';

ALTER TYPE "SpeedTestType" RENAME TO "SpeedTestType_old";

CREATE TYPE "SpeedTestType" AS ENUM (
  'TIMED_30',
  'TIMED_60',
  'TIMED_120',
  'FIXED_SHORT',
  'FIXED_MEDIUM',
  'FIXED_LONG'
);

ALTER TABLE "SpeedTestResult"
ALTER COLUMN "testType" TYPE "SpeedTestType"
USING ("testType"::text::"SpeedTestType");

DROP TYPE "SpeedTestType_old";
