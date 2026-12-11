import { api } from "@/server/http";
import { limitGuest } from "@/server/rate-limit";
import { prepareAssessment, prepareSpeedTest } from "@/features/speed-test/server/service";
import { AppError } from "@/server/errors";
import { EXAM_CONFIG, EXAM_TEST_TYPE } from "@/features/speed-test/domain/config";

const TYPES = ["TIMED_30", "TIMED_60", "TIMED_120", "FIXED_SHORT", "FIXED_MEDIUM", "FIXED_LONG"];
                                                                        
/** Chuẩn bị nội dung kiểm tra và vé dùng để xác thực lượt làm. */
export const GET = api(async (req) => {
  limitGuest(req, "speed-prepare", 60);
  const type = new URL(req.url).searchParams.get("type") ?? "";
  if (!TYPES.includes(type)) throw new AppError(400, "INVALID", "Loại kiểm tra không hợp lệ");
  const url = new URL(req.url);
  const kind = url.searchParams.get("assessment");
  if (kind === "speed" || kind === "text") {
    if (type !== EXAM_TEST_TYPE[kind]) throw new AppError(400, "INVALID", "Loại kiểm tra không khớp bài thi");
    const rawLevel = Number(url.searchParams.get("level") ?? 1);
    if (!Number.isInteger(rawLevel) || rawLevel < 1 || rawLevel > 6) throw new AppError(400, "INVALID", "Cấp độ không hợp lệ");
    const previous = (url.searchParams.get("previous") ?? "").split(",").filter((id) => /^[A-Za-z0-9-]{1,12}$/u.test(id)).slice(0, 120);
    const rawSeconds = url.searchParams.get("duration");
    const durationMs = rawSeconds === null ? EXAM_CONFIG[kind].defaultDurationMs : Number(rawSeconds) * 1000;
    return prepareAssessment(kind, rawLevel, Math.random, previous, durationMs);
  }
  const rawLevel = url.searchParams.get("level");
  const level = rawLevel === null ? 1 : Number(rawLevel);
  if (!Number.isInteger(level) || level < 1 || level > 6) throw new AppError(400, "INVALID", "Cấp độ không hợp lệ");
  const rawDuration = url.searchParams.get("duration");
  let durationMs: number | undefined;
  if (rawDuration !== null) {
    const seconds = Number(rawDuration);
    if (!Number.isFinite(seconds) || seconds < 10 || seconds > 600) {
      throw new AppError(400, "INVALID", "Thời lượng kiểm tra không hợp lệ (10–600 giây)");
    }
    durationMs = Math.round(seconds) * 1000;
  }
  const previous = (url.searchParams.get("previous") ?? "").split(",").filter((id) => /^[A-Za-z0-9-]{1,12}$/u.test(id)).slice(0, 120);
  return prepareSpeedTest(type, Math.random, level, durationMs, previous);
}, { auth: false });
