import { errorResponse, requireUser } from "@/server/http";
import { limitUser } from "@/server/rate-limit";
import { AppError } from "@/server/errors";
import {
  ALL_EXPORT_SECTION_KEYS,
  isExportRangeKey,
  isExportSectionKey,
  type ExportRangeKey,
  type ExportSectionKey,
} from "@/features/profile/export-sections";
import { getProfileExportData } from "@/features/profile/server/export-data";
import { renderProfileExportPdf } from "@/features/profile/server/export-pdf";

export const runtime = "nodejs";

function parseSections(raw: string | null): ExportSectionKey[] {
  if (!raw || !raw.trim()) return [...ALL_EXPORT_SECTION_KEYS];
  const requested = new Set(
    raw
      .split(",")
      .map((item) => item.trim())
      .filter(isExportSectionKey),
  );
                                      
  const ordered = ALL_EXPORT_SECTION_KEYS.filter((key) => requested.has(key));
  if (!ordered.length) {
    throw new AppError(400, "INVALID_SECTIONS", "Vui lòng chọn ít nhất một phần chức năng để xuất PDF.");
  }
  return ordered;
}

function parseRange(raw: string | null): ExportRangeKey {
  if (!raw) return "all";
  return isExportRangeKey(raw) ? raw : "all";
}

/** Tạo bản xuất dữ liệu cá nhân theo định dạng được yêu cầu. */
export async function GET(req: Request) {
  try {
    const user = await requireUser();
    limitUser(user.id, "profile-export", 10, 60_000);
    const { searchParams } = new URL(req.url);
    const sections = parseSections(searchParams.get("sections"));
    const range = parseRange(searchParams.get("range"));

    const data = await getProfileExportData(user.id, sections, range);
    const pdfBuffer = await renderProfileExportPdf(data);
    const dateStamp = data.exportedAt.toISOString().slice(0, 10);
    const fileName = `typing-vn-bao-cao-${dateStamp}.pdf`;

    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
