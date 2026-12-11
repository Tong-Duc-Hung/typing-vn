BEGIN;

DELETE FROM "SpeedTestResult"
WHERE "testType" = 'ACCURACY';

CREATE TYPE "SpeedTestType_new" AS ENUM (
    'TIMED_30',
    'TIMED_60',
    'TIMED_120',
    'FIXED_SHORT',
    'FIXED_MEDIUM',
    'FIXED_LONG'
);

ALTER TABLE "SpeedTestResult"
ALTER COLUMN "testType" TYPE "SpeedTestType_new"
USING ("testType"::text::"SpeedTestType_new");

DROP TYPE "SpeedTestType";
ALTER TYPE "SpeedTestType_new" RENAME TO "SpeedTestType";

COMMIT;
