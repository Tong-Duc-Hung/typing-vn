import { api, getUserOrNull } from "@/server/http";
import { limitGuest } from "@/server/rate-limit";
import { submitGuestSpeedTest, submitSpeedTest } from "@/features/speed-test/server/service";

                                                                                              
/** Chấm và lưu bài kiểm tra tốc độ cho tài khoản hoặc khách. */
export const POST = api(async (req) => {
  const user = await getUserOrNull();
  if (!user) limitGuest(req, "speed-submit", 20);
  const body = await req.json();
  if (user) return submitSpeedTest(user.id, body);
  return submitGuestSpeedTest(body);
}, { auth: false, mutating: true });
