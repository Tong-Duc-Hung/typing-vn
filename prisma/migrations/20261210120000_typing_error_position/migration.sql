ALTER TABLE "TypingError"
ADD COLUMN "position" INTEGER NOT NULL DEFAULT 0;

WITH ordered AS (
    SELECT
        "id",
        ROW_NUMBER() OVER (PARTITION BY "exerciseResultId" ORDER BY "createdAt", "id") - 1 AS position
    FROM "TypingError"
    WHERE "exerciseResultId" IS NOT NULL
    UNION ALL
    SELECT
        "id",
        ROW_NUMBER() OVER (PARTITION BY "assessmentResultId" ORDER BY "createdAt", "id") - 1 AS position
    FROM "TypingError"
    WHERE "assessmentResultId" IS NOT NULL
    UNION ALL
    SELECT
        "id",
        ROW_NUMBER() OVER (PARTITION BY "practiceResultId" ORDER BY "createdAt", "id") - 1 AS position
    FROM "TypingError"
    WHERE "practiceResultId" IS NOT NULL
    UNION ALL
    SELECT
        "id",
        ROW_NUMBER() OVER (PARTITION BY "speedTestResultId" ORDER BY "createdAt", "id") - 1 AS position
    FROM "TypingError"
    WHERE "speedTestResultId" IS NOT NULL
)
UPDATE "TypingError" AS mistake
SET "position" = ordered.position::INTEGER
FROM ordered
WHERE mistake."id" = ordered."id";
