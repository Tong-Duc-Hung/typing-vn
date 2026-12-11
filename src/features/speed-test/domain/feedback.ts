                                                                
import type { ExamKind } from "./config";
import type { ExamVerdict, NextStep } from "./rules";
import type { ExamMetrics } from "./scoring";

export const KIND_NAME: Record<ExamKind, string> = {
  speed: "Kiểm tra gõ từ",
  text: "Kiểm tra Văn bản",
};
const num = (n: number) => new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(n);

/** Tạo nhận xét theo tiêu chí chưa đạt và đặc trưng tốc độ của lượt kiểm tra. */
export function examComment(kind: ExamKind, v: ExamVerdict, m: Pick<ExamMetrics, "netWpm" | "accuracy" | "noInput" | "consistency" | "sustain">): string {
  const level = v.rules.level.label;
  if (m.noInput) return "Chưa có nội dung nào được chốt trong lượt này. Hãy bắt đầu gõ ngay khi đồng hồ chạy; từ đang gõ dở khi hết giờ không được tính.";
  const parts: string[] = [];
  if (v.passed) {
    const wpmRoom = m.netWpm / v.rules.minWpm;
    const comfortable = wpmRoom >= 1.15 && m.accuracy >= v.rules.minAccuracy + 1;
    parts.push(`Bạn đạt cấp ${level} với ${num(m.netWpm)} net WPM và ${num(m.accuracy)}% chính xác.`);
    parts.push(comfortable ? "Kết quả vượt ngưỡng khá rõ, bạn có thể thử cấp tiếp theo." : "Kết quả vượt ngưỡng sát nút; hãy thi lại một lần nữa trước khi lên cấp để chắc chắn.");
  } else {
    for (const c of v.failed) {
      if (c.key === "speed") parts.push(`Tốc độ thiếu ${num(c.required - c.actual)} WPM so với yêu cầu.`);
      else if (c.key === "accuracy") parts.push(`Độ chính xác thiếu ${num(c.required - c.actual)} điểm phần trăm.`);
    }
    const speedOnly = v.failed.length === 1 && v.failed[0].key === "speed";
    const accFail = v.failed.some((c) => c.key === "accuracy");
    parts.push(accFail ? "Hãy giảm nhịp một chút: độ chính xác là điều kiện bắt buộc và tốc độ cao không bù được lỗi." : speedOnly ? "Bạn gõ chính xác nhưng chưa đủ nhanh; hãy tăng dần nhịp và giữ độ chính xác." : "");
  }
  if (kind === "text" && m.consistency !== null && m.consistency < 70) parts.push("Tốc độ dao động nhiều giữa các khoảng 30 giây; hãy giữ nhịp đều hơn trong suốt bài.");
  if (kind === "text" && m.sustain !== null && m.sustain < 80) parts.push("Nửa sau bài chậm hơn nửa đầu; hãy thử giữ nhịp ổn định hơn.");
  return parts.filter(Boolean).join(" ");
}

/** Chuyển gợi ý tiến trình thành câu hướng dẫn phù hợp với tên cấp độ. */
export function describeNext(step: NextStep, levelName: (l: number) => string): string {
  switch (step.type) {
    case "advance": return `Thử sức cấp ${levelName(step.level)}`;
    case "retry": return "Thi lại cấp này với đề khác";
    case "step-down": return `Ôn lại ở cấp ${levelName(step.level)} trước`;
    case "master": return "Bạn đã đạt cấp cao nhất của bài này";
  }
}
