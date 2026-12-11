CREATE TABLE "WeaknessWordState" (
    "userId" UUID NOT NULL,
    "word" TEXT NOT NULL,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "WeaknessWordState_pkey" PRIMARY KEY ("userId", "word"),
    CONSTRAINT "WeaknessWordState_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "WeaknessWordState_userId_hidden_idx"
    ON "WeaknessWordState"("userId", "hidden");
