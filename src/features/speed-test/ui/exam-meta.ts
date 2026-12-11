import type { ExamKind } from "../domain/config";

export interface ExamMeta {
  kind: ExamKind;
  title: string;
  eyebrow: string;
                          
  goal: string;
  tagline: string;
                                                   
  rules: (seconds: number) => string[];
                                    
  indicators: string[];
  startLabel: string;
}

export const EXAM_META: Record<ExamKind, ExamMeta> = {
  speed: {
    kind: "speed", title: "Kiểm tra gõ từ", eyebrow: "CHẾ ĐỘ GÕ TỪ", startLabel: "Bắt đầu kiểm tra gõ từ",
    goal: "Đánh giá tốc độ và độ chính xác khi gõ từng từ trong thời gian cố định.",
    tagline: "Gõ từng từ nhanh và chính xác trong thời gian giới hạn.",
    rules: (sec) => [`Thời gian ${sec} giây, không thể tạm dừng.`, "Mốc chuẩn 60 giây được tính xét nâng cấp; thời lượng khác chỉ chấm luyện tập.", "Đề do hệ thống chọn theo cấp độ; không đổi đề trong lúc thi.", "Được sửa lỗi bằng Backspace, nhưng thời gian sửa vẫn được tính.", "Hết giờ bài tự kết thúc; từ đang gõ dở không được tính."],
    indicators: ["Net WPM", "Độ chính xác", "Gross WPM · CPM", "Số lỗi"],
  },
  text: {
    kind: "text", title: "Kiểm tra Văn bản", eyebrow: "CHẾ ĐỘ VĂN BẢN", startLabel: "Bắt đầu kiểm tra văn bản",
    goal: "Đánh giá tốc độ và độ chính xác khi gõ văn bản tiếng Việt dài.",
    tagline: "Giữ nhịp ổn định qua toàn bộ thời lượng bài thi.",
    rules: (sec) => [`Thời gian ${sec} giây, không thể tạm dừng.`, "Mốc chuẩn 180 giây được tính xét nâng cấp; thời lượng khác chỉ chấm luyện tập.", "Đề văn bản có thể ghép nhiều đoạn để đủ độ dài.", "Hết giờ bài tự kết thúc; từ đang gõ dở không được tính.", "Độ ổn định chỉ để phân tích, không phải điều kiện trượt."],
    indicators: ["Net WPM", "Độ chính xác", "Số lỗi", "Độ ổn định · giữ tốc độ"],
  },
};

export const fmtClock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, "0")}`;
export const fmtNum = (n: number, max = 1) => new Intl.NumberFormat("vi-VN", { maximumFractionDigits: max }).format(n);

export const fmtSeconds = (ms: number) => (ms % 60000 === 0 ? `${ms / 60000} phút` : ms > 60000 ? `${Math.floor(ms / 60000)} phút ${(ms % 60000) / 1000} giây` : `${ms / 1000} giây`);
