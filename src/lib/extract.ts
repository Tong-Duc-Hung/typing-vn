"use client";
                                                                                                                               
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

/** Trích văn bản từ định dạng được hỗ trợ; ném lỗi nếu file vượt giới hạn hoặc không đọc được. */
export async function extractText(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) throw new Error("Tệp lớn hơn 5 MB.");
  const name = file.name.toLowerCase();
  const buf = await file.arrayBuffer();
  if (name.endsWith(".txt")) return new TextDecoder("utf-8").decode(buf).replace(/^\uFEFF/, "");
  if (name.endsWith(".docx")) {
    const mammoth = (await import("mammoth")).default;
    return (await mammoth.extractRawText({ arrayBuffer: buf })).value;
  }
  if (name.endsWith(".pdf")) {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buf) });
    try {
      const doc = await loadingTask.promise;
      const pages: string[] = [];
      for (let i = 1; i <= doc.numPages; i++) {
        const tc = await (await doc.getPage(i)).getTextContent();
        pages.push(tc.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : " ") : "")).join(""));
      }
      const text = pages.join("\n");
      if (!text.trim()) throw new Error("PDF này không có lớp văn bản đọc được (có thể là bản quét hoặc ảnh). Hệ thống không hỗ trợ nhận dạng ký tự (OCR).");
      return text;
    } finally {
      await loadingTask.destroy().catch(() => undefined);
    }
  }
  throw new Error("Chỉ hỗ trợ tệp .txt, .docx và .pdf có lớp văn bản.");
}
