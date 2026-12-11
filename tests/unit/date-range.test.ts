import assert from "node:assert/strict";
import { test } from "node:test";
import {
  customDateBounds,
  isRange,
  isValidCustomDateRange,
  rangeDateValues,
  rangeSince,
  vnDay,
  vnDayStart,
} from "../../src/features/stats/domain/date-range";

const frozenNow = new Date("2026-12-11T10:00:00.000Z");

test("Ngày theo giờ Việt Nam chuyển tại 00:00 địa phương (17:00 UTC)", () => {
  assert.equal(vnDay(new Date("2026-12-10T16:59:59.999Z")), "2026-12-10");
  assert.equal(vnDay(new Date("2026-12-10T17:00:00.000Z")), "2026-12-11");
  assert.equal(vnDayStart(new Date("2026-12-11T10:00:00.000Z")).toISOString(), "2026-12-10T17:00:00.000Z");
});

test("Khoảng nhanh bao gồm ngày hôm nay và số ngày/tháng được chọn", () => {
  assert.deepEqual(rangeDateValues("7d", frozenNow), { from: "2026-12-05", to: "2026-12-11" });
  assert.deepEqual(rangeDateValues("30d", frozenNow), { from: "2026-11-12", to: "2026-12-11" });
  assert.deepEqual(rangeDateValues("3m", frozenNow), { from: "2026-10-01", to: "2026-12-11" });
  assert.deepEqual(rangeDateValues("6m", frozenNow), { from: "2026-07-01", to: "2026-12-11" });
  assert.deepEqual(rangeDateValues("12m", frozenNow), { from: "2026-01-01", to: "2026-12-11" });
  assert.deepEqual(rangeDateValues("all", frozenNow), { from: "", to: "2026-12-11" });
});

test("Khoảng theo tháng tính đúng khi đi qua ranh giới năm", () => {
  const january = new Date("2025-01-15T10:00:00.000Z");
  assert.deepEqual(rangeDateValues("3m", january), { from: "2024-11-01", to: "2025-01-15" });
  assert.deepEqual(rangeDateValues("12m", january), { from: "2024-02-01", to: "2025-01-15" });
});

test("Khoảng tùy chỉnh chỉ chấp nhận ngày hợp lệ và đúng thứ tự", () => {
  assert.equal(isValidCustomDateRange({ from: "2026-12-11", to: "2026-12-11" }), true);
  assert.equal(isValidCustomDateRange({ from: "2024-02-29", to: "2024-02-29" }), true);
  assert.equal(isValidCustomDateRange({ from: "2025-02-29", to: "2025-03-01" }), false);
  assert.equal(isValidCustomDateRange({ from: "2026-02-30", to: "2026-03-01" }), false);
  assert.equal(isValidCustomDateRange({ from: "2026-12-12", to: "2026-12-11" }), false);
  assert.equal(isValidCustomDateRange({ from: "2026/12/11", to: "2026-12-11" }), false);
});

test("Khoảng tùy chỉnh tính trọn ngày cuối theo giờ Việt Nam", () => {
  const bounds = customDateBounds({ from: "2026-12-10", to: "2026-12-11" });
  assert.equal(bounds.since.toISOString(), "2026-12-09T17:00:00.000Z");
  assert.equal(bounds.until.toISOString(), "2026-12-11T17:00:00.000Z");

  const timestamp = (value: string) => new Date(value).getTime();
  assert.equal(timestamp("2026-12-09T16:59:59.999Z") >= bounds.since.getTime(), false);
  assert.equal(timestamp("2026-12-09T17:00:00.000Z") >= bounds.since.getTime(), true);
  assert.equal(timestamp("2026-12-11T16:59:59.999Z") < bounds.until.getTime(), true);
  assert.equal(timestamp("2026-12-11T17:00:00.000Z") < bounds.until.getTime(), false);
});

test("Khoảng Tất cả không giới hạn ngày bắt đầu và khoảng tùy chỉnh giữ nguyên lựa chọn", () => {
  assert.equal(rangeSince("all", frozenNow), undefined);
  assert.deepEqual(rangeDateValues("custom", frozenNow, { from: "2026-11-01", to: "2026-11-03" }), {
    from: "2026-11-01",
    to: "2026-11-03",
  });
  assert.equal(isRange("7d"), true);
  assert.equal(isRange("invalid"), false);
});
