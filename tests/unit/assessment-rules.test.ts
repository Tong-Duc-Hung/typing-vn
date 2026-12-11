import assert from "node:assert/strict";
import { test } from "node:test";
import { computeStars, hasAssessmentStarAccuracy, isLevelUnlocked } from "../../src/core/typing/stars";

const standardAttempt: Parameters<typeof computeStars>[0] = {
  accuracy: 100,
  errorCount: 0,
  level: 1,
  durationMs: 60_000,
  tMs: 90_000,
  finished: true,
  wpm: 30,
  targetWpm: 30,
};

test("Bài tổng kết chưa hoàn thành hoặc dưới 95% chính xác không được tính sao", () => {
  assert.equal(computeStars({ ...standardAttempt, finished: false }).stars, 0);
  assert.equal(computeStars({ ...standardAttempt, accuracy: 94.99 }).stars, 0);
});

test("Đạt đúng 95% và không mắc lỗi thì đủ điều kiện sao chính xác", () => {
  const result = computeStars({
    ...standardAttempt,
    accuracy: 95,
    durationMs: 90_000,
  });
  assert.equal(result.accuracyGate, true);
  assert.equal(result.s1, true);
  assert.equal(result.stars, 2);
});

test("Ngưỡng chính xác nâng cao 99,5% được áp dụng đúng tại biên", () => {
  assert.equal(hasAssessmentStarAccuracy(1, 99.49, 1), false);
  assert.equal(hasAssessmentStarAccuracy(1, 99.5, 1), true);
});

test("Tốc độ nâng cao đạt đúng mốc hai phần ba thời gian, chậm hơn một mili giây thì không", () => {
  const onBoundary = computeStars({ ...standardAttempt, durationMs: 60_000 });
  const afterBoundary = computeStars({ ...standardAttempt, durationMs: 60_001 });

  assert.equal(onBoundary.s2, true);
  assert.equal(onBoundary.s3, true);
  assert.equal(afterBoundary.s2, true);
  assert.equal(afterBoundary.s3, false);
});

test("Cấp kế tiếp khóa dưới 2 sao và mở đúng tại mốc 2 sao", () => {
  assert.equal(isLevelUnlocked(2, { 1: 1 }), false);
  assert.equal(isLevelUnlocked(2, { 1: 2 }), true);
});

test("Mở khóa cấp cao yêu cầu mọi cấp trước đó đều đạt ít nhất 2 sao", () => {
  assert.equal(isLevelUnlocked(3, { 1: 2, 2: 1 }), false);
  assert.equal(isLevelUnlocked(3, { 1: 2, 2: 2 }), true);
});
