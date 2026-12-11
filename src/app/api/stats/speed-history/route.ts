import { api } from "@/server/http";
import { AppError } from "@/server/errors";
import { getSpeedTestHistory, isRange, isSpeedTestType } from "@/features/stats/server/service";

/** Trả về lịch sử kiểm tra tốc độ phục vụ biểu đồ tiến bộ. */
export const GET = api(async (req, { user }) => {
  const params = new URL(req.url).searchParams;
  const rangeValue = params.get("range");
  const range = isRange(rangeValue) ? rangeValue : "30d";
  const page = Number(params.get("page") ?? "1");
  const testTypeValue = params.get("type");
  if (!Number.isSafeInteger(page) || page < 1 || page > 10000) {
    throw new AppError(400, "INVALID_PAGE", "Số trang không hợp lệ.");
  }
  if (testTypeValue && !isSpeedTestType(testTypeValue)) {
    throw new AppError(400, "INVALID_TEST_TYPE", "Loại kiểm tra không hợp lệ.");
  }
  const testType = testTypeValue && isSpeedTestType(testTypeValue) ? testTypeValue : undefined;
  const custom = { from: params.get("from") ?? "", to: params.get("to") ?? "" };
  return getSpeedTestHistory(user!.id, {
    range,
    page,
    ...(testType ? { testType } : {}),
    ...(range === "custom" ? { custom } : {}),
  });
});
