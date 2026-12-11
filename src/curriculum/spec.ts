   
                                                                                       
                                                                       
   
export interface MainLessonSpec {
  title: string;
  objective: string;
  lessonCount: 9;
}

export interface LevelSpec {
  name: string;
  description: string;
  mains: MainLessonSpec[];
}

const main = (title: string): MainLessonSpec => ({ title, objective: title, lessonCount: 9 });

export const LEVELS: LevelSpec[] = [
  {
    name: "Hàng cơ sở & Cơ học ngón tay",
    description: "Làm chủ hàng cơ sở, điểm tựa F/J, cơ học ngón tay và nhịp phím cách.",
    mains: [
      main("Hệ tọa độ gốc F/J & Phím cách"),
      main("Độc lập gân ngón tay & Khóa cổ tay"),
      main("Kỹ thuật cuộn ngón & Luân phiên hai tay"),
      main("Kiểm soát phản xạ & Chống lỗi quán tính"),
      main("Nhịp điệu Space & Tốc độ nền"),
    ],
  },
  {
    name: "Bản đồ 26 chữ cái, Hành trình dọc & Shift đối tay",
    description: "Mở rộng ba hàng chữ cái, phối hợp hành trình dọc và luyện Shift đối tay.",
    mains: [
      main("Hàng phím trên"),
      main("Hàng phím dưới & Dấu , . /"),
      main("Hành trình dọc ba hàng & Bước nhảy xa"),
      main("Tổ hợp 2–3 phím tần suất cao"),
      main("Kỹ thuật Shift đối tay chuẩn"),
    ],
  },
  {
    name: "Cơ chế bộ gõ tiếng Việt & Nhịp gõ từ",
    description: "Luyện dấu phụ, thanh điệu, chuỗi đa phím, điểm nghẽn cơ học và khối từ tiếng Việt.",
    mains: [
      main("Phản xạ lớp dấu phụ (thanh ngang)"),
      main("Phản xạ lớp thanh điệu"),
      main("Chồng hai lớp dấu & Chuỗi đa phím"),
      main("Gỡ điểm nghẽn cơ học (SFBs)"),
      main("Khối từ tần suất cao & Word Chunking"),
    ],
  },
  {
    name: "Dấu câu, Hàng phím số 10 ngón & Chuyển vùng phím",
    description: "Gõ câu hoàn chỉnh, kiểm soát Shift và dấu câu, làm chủ hàng số rồi chuyển vùng phím.",
    mains: [
      main("Nhịp chuyển câu"),
      main("Thao tác Shift mật độ cao"),
      main("Vùng dấu câu mở rộng"),
      main("Hàng phím số chuẩn 10 ngón"),
      main("Chuyển vùng Chữ – Số – Dấu câu"),
    ],
  },
  {
    name: "Luồng gõ đoạn văn, Phím Enter & Bố cục soạn thảo",
    description: "Duy trì luồng gõ đoạn văn, dùng Enter và soạn thảo bố cục nhiều dòng, văn bản ứng dụng.",
    mains: [
      main("Luồng đoạn văn & Look-Ahead"),
      main("Phím Enter & Bố cục nhiều dòng"),
      main("Bố cục văn bản ứng dụng"),
      main("Văn bản hỗn hợp phổ thông"),
      main("Xây dựng sức bền nền (100–160 từ)"),
    ],
  },
  {
    name: "Nâng cao toàn bàn phím: Ký hiệu khó, Độ chính xác, Tốc độ, Nhịp & Sức bền",
    description: "Mở khóa ký hiệu toàn bàn phím, rèn độ chính xác, tốc độ có kiểm soát, nhịp và sức bền.",
    mains: [
      main("Ký hiệu tầm vươn xa theo vùng ngón"),
      main("Độ chính xác dưới áp lực cao"),
      main("Phá ngưỡng tốc độ có kiểm soát"),
      main("Ổn định nhịp độ & Chuyển trạng thái"),
      main("Sức bền đường dài toàn bàn phím"),
    ],
  },
];

export const MINI_LESSONS_PER_MAIN = 9;

export const exerciseId = (level: number, mainIndex: number, sub: number): string =>
  `C${level}-B${mainIndex}-${String(sub).padStart(2, "0")}`;
export const isAssessmentId = (id: string): boolean => /^C[1-6]-AS(?:-V\d+)?$/.test(id);
export const isAssessmentVariantId = (id: string): boolean => /^C[1-6]-AS-V\d+$/.test(id);

export const levelExerciseCount = (level: number): number =>
  LEVELS[level - 1]?.mains.reduce((sum, lesson) => sum + lesson.lessonCount, 0) ?? 0;

export const TOTAL_EXERCISES: number = LEVELS.reduce(
  (sum, lv) => sum + lv.mains.reduce((mainSum, lesson) => mainSum + lesson.lessonCount, 0),
  0,
);

export const lastExerciseIdOfLevel = (level: number): string => {
  const lv = LEVELS[level - 1];
  if (!lv || lv.mains.length === 0) throw new Error(`Cấp độ không tồn tại: ${level}`);
  return exerciseId(level, lv.mains.length, lv.mains[lv.mains.length - 1].lessonCount);
};

export interface ExerciseSlot {
  id: string;
  level: number;
  main: number;
  sub: number;
  mainTitle: string;
}

/** Liệt kê các bài học theo đúng thứ tự cấp độ, bài chính và bài luyện. */
export function allSlots(): ExerciseSlot[] {
  const out: ExerciseSlot[] = [];
  LEVELS.forEach((lv, li) =>
    lv.mains.forEach((lesson, mi) =>
      Array.from({ length: lesson.lessonCount }, (_, si) =>
        out.push({ id: exerciseId(li + 1, mi + 1, si + 1), level: li + 1, main: mi + 1, sub: si + 1, mainTitle: lesson.title }),
      ),
    ),
  );
  return out;
}
