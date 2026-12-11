                                                                           
export const VN_OFFSET_MS = 7 * 3600 * 1000;
const DAY_MS = 24 * 3600 * 1000;

export type Range = "7d" | "30d" | "3m" | "6m" | "12m" | "all" | "custom";
export type CustomDateRange = { from: string; to: string };

const RANGE_VALUES: readonly Range[] = ["7d", "30d", "3m", "6m", "12m", "all", "custom"];

/** Định dạng ngày theo múi giờ Việt Nam thay vì múi giờ của máy chủ. */
export const vnDay = (date: Date): string =>
  new Date(date.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);

/** Lấy thời điểm bắt đầu ngày Việt Nam dưới dạng mốc UTC để truy vấn DB. */
export const vnDayStart = (date: Date): Date =>
  new Date(Math.floor((date.getTime() + VN_OFFSET_MS) / DAY_MS) * DAY_MS - VN_OFFSET_MS);

export function isRange(value: string | null | undefined): value is Range {
  return RANGE_VALUES.includes(value as Range);
}

function isDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function dateOnlyStart(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day) - VN_OFFSET_MS);
}

function addDays(value: string, days: number): string {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

function firstDayOfMonthOffset(value: string, monthsBack: number): string {
  const [year, month] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - monthsBack, 1)).toISOString().slice(0, 10);
}

/** Chuyển lựa chọn khoảng thời gian thành ngày đầu và cuối theo lịch Việt Nam. */
export function rangeDateValues(range: Range, now = new Date(), custom?: CustomDateRange): CustomDateRange {
  const today = vnDay(now);
  if (range === "custom") return custom ?? { from: "", to: today };
  if (range === "all") return { from: "", to: today };
  if (range === "7d") return { from: addDays(today, -6), to: today };
  if (range === "30d") return { from: addDays(today, -29), to: today };
  const months = range === "3m" ? 3 : range === "6m" ? 6 : 12;
  return { from: firstDayOfMonthOffset(today, months - 1), to: today };
}

/** Tính mốc bắt đầu theo ngày Việt Nam; khoảng tùy chỉnh được chuyển sang UTC. */
export function rangeSince(range: Range, now = new Date(), custom?: CustomDateRange): Date | undefined {
  if (range === "all") return undefined;
  const dates = rangeDateValues(range, now, custom);
  if (!isDateOnly(dates.from)) return undefined;
  return dateOnlyStart(dates.from);
}

/** Kiểm tra ngày hợp lệ, đúng thứ tự và nằm trong giới hạn truy vấn cho phép. */
export function isValidCustomDateRange(dates: CustomDateRange): boolean {
  return isDateOnly(dates.from) && isDateOnly(dates.to) && dates.from <= dates.to;
}

                                                                                                  
/** Tạo khoảng nửa mở [đầu ngày, ngày sau ngày cuối] để lọc đủ ngày đã chọn. */
export function customDateBounds(dates: CustomDateRange): { since: Date; until: Date } {
  return { since: dateOnlyStart(dates.from), until: dateOnlyStart(addDays(dates.to, 1)) };
}
