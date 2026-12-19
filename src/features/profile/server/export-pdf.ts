import fs from "node:fs";
import path from "node:path";
import PDFDocument from "pdfkit";
import { getExportRangeLabel, type ExportSectionKey } from "../export-sections";
import type { ProfileExportData } from "./export-data";

const COLORS = {
  ink: "#0f172a",
  muted: "#475569",
  subtle: "#64748b",
  brand: "#0b6ef3",
  brandDark: "#0a4eb0",
  brandTint: "#eff6ff",
  border: "#dbe3ef",
  rowAlt: "#f8fafc",
  cardBg: "#f8fafc",
  white: "#ffffff",
  green: "#0f766e",
  red: "#be123c",
  amber: "#b45309",
  barTrack: "#e2e8f0",
} as const;

const PAGE = {
  marginX: 42,
  marginTop: 42,
  marginBottom: 52,
  maxRowsPerTable: 200,
} as const;

interface TableColumn {
  header: string;
  width: number;
  align?: "left" | "right" | "center";
}

interface KpiCard {
  label: string;
  value: string;
  note?: string;
}

function resolveFontPaths() {
  const roots = [process.cwd(), path.join(process.cwd(), ".."), "/var/task", process.env.LAMBDA_TASK_ROOT ?? ""].filter(Boolean);
  for (const root of roots) {
    const fontsDir = path.join(root, "assets", "fonts");
    const regular = path.join(fontsDir, "BeVietnamPro-Regular.ttf");
    const bold = path.join(fontsDir, "BeVietnamPro-Bold.ttf");
    if (fs.existsSync(regular) && fs.existsSync(bold)) return { regular, bold };
  }
  throw new Error(`Thiếu tệp phông chữ tiếng Việt để xuất PDF (đã tìm trong: ${roots.join(", ")}).`);
}

function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

function formatNumber(value: number, digits = 1): string {
  return value.toLocaleString("vi-VN", { maximumFractionDigits: digits });
}

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins < 60) return secs > 0 ? `${mins}p ${secs}s` : `${mins}p`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hours}g ${remMins}p` : `${hours}g`;
}

function clampText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, Math.max(1, maxLen - 1))}…`;
}

class ReportPdfBuilder {
  readonly doc: PDFKit.PDFDocument;
  readonly contentWidth: number;
  readonly bottomLimit: number;
  private sectionNumber = 0;

  constructor(private readonly data: ProfileExportData) {
    const fonts = resolveFontPaths();
    this.doc = new PDFDocument({
      size: "A4",
      margins: {
        top: PAGE.marginTop,
        bottom: PAGE.marginBottom,
        left: PAGE.marginX,
        right: PAGE.marginX,
      },
      bufferPages: true,
      info: {
        Title: `Báo cáo luyện gõ phím - ${data.account.displayName}`,
        Author: "Luyện gõ phím Tiếng Việt",
        Subject: "Báo cáo tổng hợp dữ liệu luyện tập cá nhân",
        Creator: "typing-vn",
      },
    });
    this.doc.registerFont("Regular", fonts.regular);
    this.doc.registerFont("Bold", fonts.bold);
    this.doc.font("Regular");
    this.contentWidth = this.doc.page.width - PAGE.marginX * 2;
    this.bottomLimit = this.doc.page.height - PAGE.marginBottom;
  }

  private ensureSpace(neededHeight: number) {
    if (this.doc.y + neededHeight > this.bottomLimit) {
      this.doc.addPage();
    }
  }

  drawHeaderBanner() {
    const x = PAGE.marginX;
    const y = this.doc.y;
    const width = this.contentWidth;
    const bannerHeight = 104;

                       
    this.doc.save();
    this.doc.roundedRect(x, y, width, bannerHeight, 10).fill(COLORS.brandTint);
    this.doc.roundedRect(x, y, width, bannerHeight, 10).lineWidth(1).stroke(COLORS.border);
                      
    this.doc.rect(x, y + 10, 4, bannerHeight - 20).fill(COLORS.brand);
    this.doc.restore();

    this.doc
      .font("Bold")
      .fontSize(8.5)
      .fillColor(COLORS.brandDark)
      .text("LUYỆN GÕ PHÍM TIẾNG VIỆT · BÁO CÁO CÁ NHÂN", x + 16, y + 13, { width: width - 32 });

    this.doc
      .font("Bold")
      .fontSize(17)
      .fillColor(COLORS.ink)
      .text("Báo cáo dữ liệu & Kết quả luyện tập", x + 16, y + 27, { width: width - 32 });

                         
    const metaY = y + 56;
    const colWidth = (width - 32) / 2;

    this.doc.font("Bold").fontSize(8.5).fillColor(COLORS.ink).text("Người dùng: ", x + 16, metaY, { continued: true });
    this.doc.font("Regular").fillColor(COLORS.muted).text(clampText(this.data.account.displayName, 36), { width: colWidth });

    this.doc.font("Bold").fontSize(8.5).fillColor(COLORS.ink).text("Email: ", x + 16, metaY + 14, { continued: true });
    this.doc.font("Regular").fillColor(COLORS.muted).text(clampText(this.data.account.email, 40), { width: colWidth });

    const rightX = x + 16 + colWidth;
    this.doc.font("Bold").fontSize(8.5).fillColor(COLORS.ink).text("Phạm vi: ", rightX, metaY, { continued: true });
    this.doc.font("Regular").fillColor(COLORS.muted).text(getExportRangeLabel(this.data.range), { width: colWidth });

    this.doc.font("Bold").fontSize(8.5).fillColor(COLORS.ink).text("Ngày xuất: ", rightX, metaY + 14, { continued: true });
    this.doc
      .font("Regular")
      .fillColor(COLORS.muted)
      .text(`${formatDateTime(this.data.exportedAt)} · Tham gia ${formatDate(this.data.account.createdAt)}`, { width: colWidth });

    this.doc.y = y + bannerHeight + 16;
  }

  drawSectionHeading(title: string, subtitle: string, minFollowingSpace = 80) {
    this.sectionNumber += 1;
    this.ensureSpace(48 + minFollowingSpace);

    const x = PAGE.marginX;
    const y = this.doc.y;

                 
    const badgeText = `PHẦN ${this.sectionNumber}`;
    this.doc.save();
    this.doc.roundedRect(x, y, 48, 16, 4).fill(COLORS.brand);
    this.doc.restore();

    this.doc.font("Bold").fontSize(7.5).fillColor(COLORS.white).text(badgeText, x, y + 3.5, { width: 48, align: "center" });

    this.doc
      .font("Bold")
      .fontSize(12.5)
      .fillColor(COLORS.ink)
      .text(title, x + 56, y - 1, { width: this.contentWidth - 56 });

    this.doc
      .font("Regular")
      .fontSize(8.5)
      .fillColor(COLORS.subtle)
      .text(subtitle, x, y + 20, { width: this.contentWidth });

    const lineY = this.doc.y + 5;
    this.doc.save();
    this.doc.moveTo(x, lineY).lineTo(x + this.contentWidth, lineY).lineWidth(0.75).stroke(COLORS.border);
    this.doc.restore();

    this.doc.y = lineY + 10;
  }

  drawSubHeading(text: string) {
    this.ensureSpace(26);
    this.doc.font("Bold").fontSize(9.5).fillColor(COLORS.ink).text(text, PAGE.marginX, this.doc.y, { width: this.contentWidth });
    this.doc.y += 6;
  }

  drawEmptyNote(message: string) {
    this.ensureSpace(32);
    const x = PAGE.marginX;
    const y = this.doc.y;
    this.doc.save();
    this.doc.roundedRect(x, y, this.contentWidth, 28, 6).fill(COLORS.rowAlt);
    this.doc.roundedRect(x, y, this.contentWidth, 28, 6).lineWidth(0.6).stroke(COLORS.border);
    this.doc.restore();

    this.doc.font("Regular").fontSize(8.5).fillColor(COLORS.subtle).text(message, x + 12, y + 8.5, { width: this.contentWidth - 24 });
    this.doc.y = y + 38;
  }

  drawKpiGrid(cards: KpiCard[], columnsPerRow = 3) {
    const gap = 8;
    const cardWidth = (this.contentWidth - gap * (columnsPerRow - 1)) / columnsPerRow;
    const cardHeight = 52;

    for (let i = 0; i < cards.length; i += columnsPerRow) {
      this.ensureSpace(cardHeight + 10);
      const rowY = this.doc.y;
      const slice = cards.slice(i, i + columnsPerRow);

      slice.forEach((card, colIndex) => {
        const cx = PAGE.marginX + colIndex * (cardWidth + gap);
        this.doc.save();
        this.doc.roundedRect(cx, rowY, cardWidth, cardHeight, 6).fill(COLORS.cardBg);
        this.doc.roundedRect(cx, rowY, cardWidth, cardHeight, 6).lineWidth(0.7).stroke(COLORS.border);
        this.doc.restore();

        this.doc
          .font("Regular")
          .fontSize(7.5)
          .fillColor(COLORS.subtle)
          .text(card.label, cx + 10, rowY + 8, { width: cardWidth - 20, lineBreak: false });

        this.doc
          .font("Bold")
          .fontSize(13)
          .fillColor(COLORS.ink)
          .text(card.value, cx + 10, rowY + 20, { width: cardWidth - 20, lineBreak: false });

        if (card.note) {
          this.doc
            .font("Regular")
            .fontSize(7.2)
            .fillColor(COLORS.muted)
            .text(card.note, cx + 10, rowY + 38, { width: cardWidth - 20, lineBreak: false });
        }
      });

      this.doc.y = rowY + cardHeight + 8;
    }

    this.doc.y += 4;
  }

  drawTable(columns: TableColumn[], rows: string[][], totalCount?: number) {
    const xStart = PAGE.marginX;
    const headerHeight = 22;
    const rowPaddingY = 5;
    const fontSize = 8;

    const drawHeaderRow = () => {
      this.ensureSpace(headerHeight + 22);
      const y = this.doc.y;
      this.doc.save();
      this.doc.rect(xStart, y, this.contentWidth, headerHeight).fill(COLORS.brandTint);
      this.doc.moveTo(xStart, y).lineTo(xStart + this.contentWidth, y).lineWidth(0.75).stroke(COLORS.border);
      this.doc.moveTo(xStart, y + headerHeight).lineTo(xStart + this.contentWidth, y + headerHeight).lineWidth(0.75).stroke(COLORS.border);
      this.doc.restore();

      let cx = xStart;
      this.doc.font("Bold").fontSize(7.8).fillColor(COLORS.brandDark);
      for (const col of columns) {
        this.doc.text(col.header, cx + 5, y + 6.5, {
          width: col.width - 10,
          align: col.align ?? "left",
          lineBreak: false,
        });
        cx += col.width;
      }
      this.doc.y = y + headerHeight;
    };

    drawHeaderRow();

    const displayedRows = rows.slice(0, PAGE.maxRowsPerTable);

    displayedRows.forEach((cells, rowIdx) => {
      this.doc.font("Regular").fontSize(fontSize);
      let maxCellHeight = 12;
      columns.forEach((col, colIdx) => {
        const cellText = cells[colIdx] ?? "";
        const h = this.doc.heightOfString(cellText, { width: Math.max(12, col.width - 10) });
        if (h > maxCellHeight) maxCellHeight = h;
      });
      const rowHeight = Math.ceil(maxCellHeight) + rowPaddingY * 2;

      if (this.doc.y + rowHeight > this.bottomLimit) {
        this.doc.addPage();
        drawHeaderRow();
      }

      const y = this.doc.y;
      if (rowIdx % 2 === 1) {
        this.doc.save();
        this.doc.rect(xStart, y, this.contentWidth, rowHeight).fill(COLORS.rowAlt);
        this.doc.restore();
      }

      let cx = xStart;
      this.doc.font("Regular").fontSize(fontSize);
      columns.forEach((col, colIdx) => {
        const cellText = cells[colIdx] ?? "";
        let textColor: string = COLORS.ink;
        if (cellText === "Đạt" || cellText === "Thắng") textColor = COLORS.green;
        else if (cellText === "Chưa đạt" || cellText === "Thua") textColor = COLORS.red;

        this.doc.fillColor(textColor).text(cellText, cx + 5, y + rowPaddingY, {
          width: Math.max(12, col.width - 10),
          align: col.align ?? "left",
        });
        cx += col.width;
      });

      this.doc.save();
      this.doc.moveTo(xStart, y + rowHeight).lineTo(xStart + this.contentWidth, y + rowHeight).lineWidth(0.4).stroke(COLORS.border);
      this.doc.restore();

      this.doc.y = y + rowHeight;
    });

    const total = totalCount ?? rows.length;
    if (total > displayedRows.length) {
      this.doc.y += 5;
      this.doc
        .font("Regular")
        .fontSize(7.5)
        .fillColor(COLORS.subtle)
        .text(
          `Hiển thị ${displayedRows.length.toLocaleString("vi-VN")} lượt gần nhất trong tổng số ${total.toLocaleString("vi-VN")} lượt.`,
          xStart,
          this.doc.y,
          { width: this.contentWidth },
        );
    }

    this.doc.y += 14;
  }

  drawOverviewSection() {
    const { overview } = this.data;
    this.drawSectionHeading("Tổng quan luyện tập", "Tóm tắt năng lực gõ phím và phân bổ hoạt động theo từng chức năng.");

    this.drawKpiGrid([
      {
        label: "TỔNG LƯỢT LUYỆN TẬP",
        value: overview.totalSessions.toLocaleString("vi-VN"),
        note: `${overview.typingSessions} lượt gõ + ${overview.counts.games} lượt chơi`,
      },
      {
        label: "TỐC ĐỘ TRUNG BÌNH",
        value: overview.typingSessions > 0 ? `${formatNumber(overview.avgWpm)} WPM` : "—",
        note: overview.bestWpm > 0 ? `Cao nhất: ${formatNumber(overview.bestWpm)} WPM` : "Chưa có dữ liệu tốc độ",
      },
      {
        label: "ĐỘ CHÍNH XÁC TRUNG BÌNH",
        value: overview.totalSessions > 0 ? `${formatNumber(overview.avgAccuracy)}%` : "—",
        note: "Tính trên toàn bộ các lượt",
      },
      {
        label: "BÀI LỘ TRÌNH ĐÃ ĐẠT",
        value: `${overview.uniquePassedExercisesCount} bài`,
        note: `${overview.passedExercisesCount} / ${overview.counts.exercises} lượt đạt`,
      },
      {
        label: "THỜI LƯỢNG LỘ TRÌNH & ĐÁNH GIÁ",
        value: overview.totalDurationMs > 0 ? formatDuration(overview.totalDurationMs) : "—",
        note: "Tổng thời gian ghi nhận",
      },
      {
        label: "ĐIỂM TRÒ CHƠI CAO NHẤT",
        value: overview.counts.games > 0 ? overview.bestGameScore.toLocaleString("vi-VN") : "—",
        note: `${overview.counts.games} lượt trò chơi`,
      },
    ]);

    this.drawSubHeading("Phân bổ số lượt theo chức năng");
    this.drawTable(
      [
        { header: "Chức năng", width: 250 },
        { header: "Số lượt", width: 90, align: "right" },
        { header: "Tỷ trọng", width: 171, align: "right" },
      ],
      [
        ["Lộ trình luyện tập (Bài học)", String(overview.counts.exercises), overview.totalSessions ? `${formatNumber((overview.counts.exercises / overview.totalSessions) * 100)}%` : "0%"],
        ["Đánh giá cấp độ", String(overview.counts.assessments), overview.totalSessions ? `${formatNumber((overview.counts.assessments / overview.totalSessions) * 100)}%` : "0%"],
        ["Luyện tập tự do & Luyện từ yếu", String(overview.counts.practice), overview.totalSessions ? `${formatNumber((overview.counts.practice / overview.totalSessions) * 100)}%` : "0%"],
        ["Kiểm tra tốc độ", String(overview.counts.speedTests), overview.totalSessions ? `${formatNumber((overview.counts.speedTests / overview.totalSessions) * 100)}%` : "0%"],
        ["Trò chơi gõ phím", String(overview.counts.games), overview.totalSessions ? `${formatNumber((overview.counts.games / overview.totalSessions) * 100)}%` : "0%"],
      ],
    );
  }

  drawExercisesSection() {
    const { exercises, levelSummaries } = this.data;
    this.drawSectionHeading("Lộ trình luyện tập", "Tiến độ theo cấp độ C1–C6 và lịch sử chi tiết các bài học đã luyện.");

    if (!exercises.length) {
      this.drawEmptyNote("Chưa có lượt luyện bài học nào trong khoảng thời gian đã chọn.");
      return;
    }

    if (levelSummaries.length > 0) {
      this.drawSubHeading("Tổng hợp theo cấp độ");
      this.drawTable(
        [
          { header: "Cấp độ", width: 221 },
          { header: "Số lượt", width: 62, align: "right" },
          { header: "Bài đã đạt", width: 72, align: "right" },
          { header: "WPM TB", width: 76, align: "right" },
          { header: "Chính xác TB", width: 80, align: "right" },
        ],
        levelSummaries.map((item) => [
          `Cấp ${item.level} · ${clampText(item.name, 42)}`,
          String(item.attempts),
          `${item.passedCount} bài`,
          formatNumber(item.avgWpm),
          `${formatNumber(item.avgAccuracy)}%`,
        ]),
      );
    }

    this.drawSubHeading("Chi tiết các lượt luyện bài học");
    this.drawTable(
      [
        { header: "Thời gian", width: 90 },
        { header: "Bài học", width: 173 },
        { header: "WPM", width: 48, align: "right" },
        { header: "Chính xác", width: 58, align: "right" },
        { header: "Lỗi", width: 38, align: "right" },
        { header: "Thời lượng", width: 52, align: "right" },
        { header: "Kết quả", width: 52, align: "center" },
      ],
      exercises.map((row) => [
        formatDateTime(row.createdAt),
        clampText(row.title, 42),
        formatNumber(row.wpm),
        `${formatNumber(row.accuracy)}%`,
        String(row.errorCount),
        formatDuration(row.durationMs),
        row.isPassed ? "Đạt" : "Chưa đạt",
      ]),
      exercises.length,
    );
  }

  drawAssessmentsSection() {
    const { assessments } = this.data;
    this.drawSectionHeading("Đánh giá cấp độ", "Kết quả các bài kiểm tra tổng hợp cuối mỗi cấp độ.");

    if (!assessments.length) {
      this.drawEmptyNote("Chưa có kết quả đánh giá cấp độ nào trong khoảng thời gian đã chọn.");
      return;
    }

    this.drawTable(
      [
        { header: "Thời gian", width: 96 },
        { header: "Cấp độ", width: 64 },
        { header: "Mã bài đánh giá", width: 96 },
        { header: "WPM", width: 52, align: "right" },
        { header: "Chính xác", width: 64, align: "right" },
        { header: "Lỗi", width: 42, align: "right" },
        { header: "Thời lượng", width: 52, align: "right" },
        { header: "Số sao", width: 45, align: "center" },
      ],
      assessments.map((row) => [
        formatDateTime(row.createdAt),
        `Cấp ${row.levelId}`,
        row.assessmentId ?? `C${row.levelId}-AS`,
        formatNumber(row.wpm),
        `${formatNumber(row.accuracy)}%`,
        String(row.errorCount),
        formatDuration(row.durationMs),
        `${row.stars}/3`,
      ]),
      assessments.length,
    );
  }

  drawPracticeSection() {
    const { practice } = this.data;
    this.drawSectionHeading("Luyện tập tự do & Luyện từ yếu", "Lịch sử luyện gõ với văn bản tự chọn và danh sách từ yếu.");

    if (!practice.length) {
      this.drawEmptyNote("Chưa có lượt luyện tập tự do nào trong khoảng thời gian đã chọn.");
      return;
    }

    this.drawTable(
      [
        { header: "Thời gian", width: 94 },
        { header: "Chế độ", width: 96 },
        { header: "Nội dung luyện", width: 171 },
        { header: "WPM", width: 48, align: "right" },
        { header: "Chính xác", width: 58, align: "right" },
        { header: "Lỗi", width: 44, align: "right" },
      ],
      practice.map((row) => [
        formatDateTime(row.createdAt),
        row.mode,
        row.contentPreview,
        formatNumber(row.wpm),
        `${formatNumber(row.accuracy)}%`,
        String(row.errorCount),
      ]),
      practice.length,
    );
  }

  drawSpeedTestsSection() {
    const { speedTests } = this.data;
    this.drawSectionHeading("Kiểm tra tốc độ", "Kết quả các bài kiểm tra gõ từ theo thời gian và gõ văn bản theo độ dài.");

    if (!speedTests.length) {
      this.drawEmptyNote("Chưa có lượt kiểm tra tốc độ nào trong khoảng thời gian đã chọn.");
      return;
    }

    const bestWpm = speedTests.reduce((max, r) => (r.wpm > max ? r.wpm : max), 0);
    const avgWpm = speedTests.reduce((s, r) => s + r.wpm, 0) / speedTests.length;
    const avgAcc = speedTests.reduce((s, r) => s + r.accuracy, 0) / speedTests.length;

    this.drawKpiGrid([
      { label: "SỐ LƯỢT KIỂM TRA", value: String(speedTests.length) },
      { label: "WPM CAO NHẤT", value: `${formatNumber(bestWpm)} WPM`, note: `Trung bình: ${formatNumber(avgWpm)} WPM` },
      { label: "CHÍNH XÁC TRUNG BÌNH", value: `${formatNumber(avgAcc)}%` },
    ]);

    this.drawTable(
      [
        { header: "Thời gian", width: 96 },
        { header: "Loại kiểm tra", width: 193 },
        { header: "WPM", width: 54, align: "right" },
        { header: "Chính xác", width: 66, align: "right" },
        { header: "Lỗi", width: 44, align: "right" },
        { header: "Kết quả", width: 58, align: "center" },
      ],
      speedTests.map((row) => [
        formatDateTime(row.createdAt),
        row.level ? `${row.testLabel} (Cấp ${row.level})` : row.testLabel,
        formatNumber(row.wpm),
        `${formatNumber(row.accuracy)}%`,
        String(row.errorCount),
        row.passed === null ? "—" : row.passed ? "Đạt" : "Chưa đạt",
      ]),
      speedTests.length,
    );
  }

  drawGamesSection() {
    const { games } = this.data;
    this.drawSectionHeading("Trò chơi gõ phím", "Thành tích luyện phản xạ qua các trò chơi Phòng thủ thành và Lái xe vượt ải.");

    if (!games.length) {
      this.drawEmptyNote("Chưa có lượt chơi trò chơi nào trong khoảng thời gian đã chọn.");
      return;
    }

    const bestScore = games.reduce((max, g) => (g.score > max ? g.score : max), 0);
    const wins = games.filter((g) => g.won).length;
    const avgAcc = games.reduce((s, g) => s + g.accuracy, 0) / games.length;

    this.drawKpiGrid([
      { label: "TỔNG LƯỢT CHƠI", value: String(games.length), note: `Thắng: ${wins} lượt` },
      { label: "ĐIỂM CAO NHẤT", value: bestScore.toLocaleString("vi-VN") },
      { label: "CHÍNH XÁC TRUNG BÌNH", value: `${formatNumber(avgAcc)}%` },
    ]);

    this.drawTable(
      [
        { header: "Thời gian", width: 96 },
        { header: "Trò chơi", width: 115 },
        { header: "Độ khó", width: 66 },
        { header: "Màn", width: 42, align: "right" },
        { header: "Điểm số", width: 72, align: "right" },
        { header: "Chính xác", width: 64, align: "right" },
        { header: "Kết quả", width: 56, align: "center" },
      ],
      games.map((row) => [
        formatDateTime(row.createdAt),
        row.gameLabel,
        row.difficultyLabel,
        `Màn ${row.level}`,
        row.score.toLocaleString("vi-VN"),
        `${formatNumber(row.accuracy)}%`,
        row.won ? "Thắng" : "Thua",
      ]),
      games.length,
    );
  }

  drawErrorsSection() {
    const { errors } = this.data;
    this.drawSectionHeading(
      "Phân tích lỗi gõ thường gặp",
      "Thống kê 6 nhóm lỗi gõ tiếng Việt (E01–E06) và các từ cần luyện thêm.",
      errors.totalCount > 0 ? 155 : 40,
    );

    if (errors.totalCount === 0) {
      this.drawEmptyNote("Chưa ghi nhận lỗi gõ nào trong khoảng thời gian đã chọn.");
      return;
    }

    this.drawSubHeading(`Phân bổ theo nhóm lỗi (Tổng: ${errors.totalCount.toLocaleString("vi-VN")} lỗi)`);

    const x = PAGE.marginX;
    const codeWidth = 26;
    const labelWidth = 134;
    const barWidth = 250;
    const valueWidth = this.contentWidth - codeWidth - labelWidth - barWidth - 16;

    for (const item of errors.byCode) {
      this.ensureSpace(22);
      const y = this.doc.y;

      this.doc
        .font("Bold")
        .fontSize(8.2)
        .fillColor(COLORS.ink)
        .text(item.code, x, y + 3, { width: codeWidth, lineBreak: false });

      this.doc
        .font("Regular")
        .fontSize(8.2)
        .fillColor(COLORS.muted)
        .text(`· ${item.label}`, x + codeWidth, y + 3, { width: labelWidth, lineBreak: false });

      const barX = x + codeWidth + labelWidth + 8;
      const barY = y + 5;
      this.doc.save();
      this.doc.roundedRect(barX, barY, barWidth, 8, 4).fill(COLORS.barTrack);
      const fillW = Math.max(item.count > 0 ? 4 : 0, (barWidth * item.share) / 100);
      if (fillW > 0) {
        this.doc.roundedRect(barX, barY, fillW, 8, 4).fill(COLORS.brand);
      }
      this.doc.restore();

      this.doc
        .font("Regular")
        .fontSize(8)
        .fillColor(COLORS.ink)
        .text(`${item.count.toLocaleString("vi-VN")} (${formatNumber(item.share)}%)`, barX + barWidth + 8, y + 3, {
          width: valueWidth,
          align: "right",
          lineBreak: false,
        });

      this.doc.y = y + 20;
    }

    this.doc.y += 10;

    if (errors.topWords.length > 0) {
      this.drawSubHeading("Top từ hay gõ sai nhất");
      this.drawTable(
        [
          { header: "Hạng", width: 44, align: "center" },
          { header: "Từ cần gõ", width: 170 },
          { header: "Lỗi gõ phổ biến nhất", width: 197 },
          { header: "Số lần sai", width: 100, align: "right" },
        ],
        errors.topWords.map((word, idx) => [
          `#${idx + 1}`,
          word.expectedWord,
          word.topActualWord,
          word.count.toLocaleString("vi-VN"),
        ]),
      );
    }
  }

  drawFooters() {
    const range = this.doc.bufferedPageRange();
    const totalPages = range.count;
    const footerY = this.doc.page.height - 32;

    for (let i = range.start; i < range.start + totalPages; i += 1) {
      this.doc.switchToPage(i);
      const prevBottomMargin = this.doc.page.margins.bottom;
      this.doc.page.margins.bottom = 0;
      const x = PAGE.marginX;

      this.doc.save();
      this.doc.moveTo(x, footerY - 6).lineTo(x + this.contentWidth, footerY - 6).lineWidth(0.5).stroke(COLORS.border);
      this.doc.restore();

      this.doc
        .font("Regular")
        .fontSize(7.5)
        .fillColor(COLORS.subtle)
        .text("Luyện gõ phím Tiếng Việt · Báo cáo dữ liệu cá nhân", x, footerY, {
          width: this.contentWidth - 80,
          lineBreak: false,
        });

      this.doc
        .font("Regular")
        .fontSize(7.5)
        .fillColor(COLORS.subtle)
        .text(`Trang ${i - range.start + 1} / ${totalPages}`, x + this.contentWidth - 80, footerY, {
          width: 80,
          align: "right",
          lineBreak: false,
        });

      this.doc.page.margins.bottom = prevBottomMargin;
    }
  }

  renderSection(section: ExportSectionKey) {
    switch (section) {
      case "overview":
        this.drawOverviewSection();
        break;
      case "exercises":
        this.drawExercisesSection();
        break;
      case "assessments":
        this.drawAssessmentsSection();
        break;
      case "practice":
        this.drawPracticeSection();
        break;
      case "speedTests":
        this.drawSpeedTestsSection();
        break;
      case "games":
        this.drawGamesSection();
        break;
      case "errors":
        this.drawErrorsSection();
        break;
    }
  }

  async toBuffer(): Promise<Buffer> {
    return new Promise<Buffer>((resolve, reject) => {
      const chunks: Buffer[] = [];
      this.doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      this.doc.on("end", () => resolve(Buffer.concat(chunks)));
      this.doc.on("error", reject);

      this.drawHeaderBanner();
      for (const section of this.data.sections) {
        this.renderSection(section);
      }
      this.drawFooters();
      this.doc.end();
    });
  }
}

/** Kết xuất dữ liệu hồ sơ thành PDF và trả buffer để route tải xuống. */
export async function renderProfileExportPdf(data: ProfileExportData): Promise<Buffer> {
  const builder = new ReportPdfBuilder(data);
  return builder.toBuffer();
}
