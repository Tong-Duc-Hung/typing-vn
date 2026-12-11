export const EXPORT_SECTIONS = [
  {
    key: "overview",
    label: "Tổng quan & Chỉ số",
    description: "Thông tin tài khoản, tốc độ WPM, độ chính xác và tổng hợp lượt luyện",
  },
  {
    key: "exercises",
    label: "Lộ trình luyện tập",
    description: "Tiến độ theo cấp độ C1–C6 và kết quả các bài học đã thực hiện",
  },
  {
    key: "assessments",
    label: "Đánh giá cấp độ",
    description: "Kết quả bài kiểm tra cuối cấp, số sao và tốc độ đạt được",
  },
  {
    key: "practice",
    label: "Luyện tập tự do",
    description: "Lịch sử luyện văn bản tự chọn và luyện tập từ yếu",
  },
  {
    key: "speedTests",
    label: "Kiểm tra tốc độ",
    description: "Kết quả bài kiểm tra theo thời gian và theo đoạn văn bản",
  },
  {
    key: "games",
    label: "Trò chơi gõ phím",
    description: "Thành tích, điểm số và độ chính xác trong các trò chơi",
  },
  {
    key: "errors",
    label: "Phân tích lỗi gõ",
    description: "Thống kê 6 nhóm lỗi tiếng Việt (E01–E06) và từ hay gõ sai",
  },
] as const;

export type ExportSectionKey = (typeof EXPORT_SECTIONS)[number]["key"];

export const ALL_EXPORT_SECTION_KEYS: ExportSectionKey[] = EXPORT_SECTIONS.map((section) => section.key);

export const EXPORT_RANGES = [
  { key: "all", label: "Toàn bộ thời gian" },
  { key: "30d", label: "30 ngày gần nhất" },
  { key: "90d", label: "90 ngày gần nhất" },
  { key: "365d", label: "12 tháng gần nhất" },
] as const;

export type ExportRangeKey = (typeof EXPORT_RANGES)[number]["key"];

export function isExportSectionKey(value: string): value is ExportSectionKey {
  return ALL_EXPORT_SECTION_KEYS.includes(value as ExportSectionKey);
}

export function isExportRangeKey(value: string): value is ExportRangeKey {
  return EXPORT_RANGES.some((range) => range.key === value);
}

export function getExportRangeLabel(range: ExportRangeKey): string {
  return EXPORT_RANGES.find((item) => item.key === range)?.label ?? "Toàn bộ thời gian";
}
