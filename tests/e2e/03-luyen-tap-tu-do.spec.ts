import path from "node:path";
import { expect, test } from "@playwright/test";
import { createAuthenticatedContext, prisma, seedPracticeResult } from "./db";
import { typeAllPromptWords } from "./helpers";

const FIXTURES_DIR = path.resolve(process.cwd(), "tests/e2e/fixtures");

test.describe("3. Luyện tập tự do (3.1 – 3.4)", () => {
  test("[3.1] Không cho bắt đầu khi văn bản rỗng hoặc chỉ có khoảng trắng", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Văn Bản Rỗng" });
    try {
      await session.page.goto("/practice/text", { waitUntil: "load" });
      const editor = session.page.locator("textarea.practice-editor");
      const startButton = session.page.locator("button.practice-start-button");
      await expect(startButton).toBeDisabled();
      await editor.fill("   \n\t   ");
      await expect(startButton).toBeDisabled();
      await expect(startButton).toContainText("Nhập nội dung để bắt đầu");
    } finally {
      await session.cleanup();
    }
  });

  test("[3.1] Luyện văn bản tiếng Việt và sửa ký tự bằng Backspace", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Luyện Tập 3.1" });
    const { page } = session;

    try {
      await page.goto("/practice/text", { waitUntil: "load" });
      const editor = page.locator("textarea.practice-editor");
      const startBtn = page.locator("button.practice-start-button");

      await editor.fill("Học, gõ tiếng Việt: chuẩn!");
      await expect(startBtn).toBeEnabled();
      await startBtn.click();

      const input = page.getByLabel("Ô nhập văn bản");
      await input.waitFor({ state: "visible" });
      await input.click();

                                                                                   
      await page.keyboard.insertText("Hox");
      await page.waitForTimeout(250);
      await page.keyboard.press("Backspace");
      await page.keyboard.press("Backspace");
      await page.keyboard.press("Backspace");
      await page.keyboard.insertText("Học, ");
      await page.waitForTimeout(250);

      await page.keyboard.insertText("gõ ");
      await page.waitForTimeout(250);
      await page.keyboard.insertText("tiếng ");
      await page.waitForTimeout(250);
      await page.keyboard.insertText("Việt: ");
      await page.waitForTimeout(250);
      await page.keyboard.insertText("chuẩn!");
      await page.waitForTimeout(250);
      await page.keyboard.press("Enter");

      await expect(page.getByText("Kết quả luyện tập").first()).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText("Đã lưu")).toBeVisible();
      await expect(page.locator(".rp-kpi", { hasText: "Độ chính xác" })).toContainText("100%");
      await expect(page.locator(".rp-kpi", { hasText: "Lỗi khi chốt" })).toContainText("0 lỗi");
    } finally {
      await session.cleanup();
    }
  });

  test("[3.1] Xác nhận chốt bài khi bỏ sót từ ở giữa và lưu đúng lỗi thiếu", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Chốt Bài Thiếu Từ" });
    const { page } = session;

    try {
      await page.goto("/practice/text", { waitUntil: "load" });
      await page.locator("textarea.practice-editor").fill("xin chào bạn");
      await page.locator("button.practice-start-button").click();

      const input = page.getByLabel("Ô nhập văn bản");
      await input.fill("xin bạn");
      await page.waitForTimeout(400);
      await input.press("Enter");

      const confirmation = page.getByRole("alertdialog", { name: "Xác nhận chốt bài" });
      await expect(confirmation).toContainText("Còn 1 từ chưa gõ ở giữa bài");
      await confirmation.getByRole("button", { name: "Chốt bài" }).click();

      await expect(page.getByText("Kết quả luyện tập").first()).toBeVisible();
      await expect(page.getByText("Đã lưu")).toBeVisible();
      await expect(page.locator(".rp-kpi", { hasText: "Lỗi khi chốt" })).toContainText("1 lỗi");

      const result = await prisma.practiceResult.findFirst({
        where: { userId: session.user.id, content: "xin chào bạn" },
        include: { errors: true },
      });
      expect(result?.errorCount).toBe(1);
      expect(result?.errors.map(({ errorCode, expectedWord, actualWord }) => ({
        errorCode,
        expectedWord,
        actualWord,
      }))).toEqual([{ errorCode: "E01", expectedWord: "chào", actualWord: "" }]);
    } finally {
      await session.cleanup();
    }
  });

  test("[3.2] Từ chối tệp có định dạng không hỗ trợ", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/practice/text", { waitUntil: "load" });
      await session.page.getByRole("button", { name: /Nhập từ file/i }).click();
      await session.page.locator('input[type="file"]').setInputFiles({
        name: "khong-ho-tro.csv",
        mimeType: "text/csv",
        buffer: Buffer.from("a,b,c", "utf8"),
      });
      await expect(session.page.locator('p[role="alert"]')).toContainText(/Chỉ hỗ trợ tệp \.txt, \.docx và \.pdf/i);
    } finally {
      await session.cleanup();
    }
  });

  test("[3.2] Báo lỗi với PDF không có lớp văn bản", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/practice/text", { waitUntil: "load" });
      await session.page.getByRole("button", { name: /Nhập từ file/i }).click();
      await session.page.locator('input[type="file"]').setInputFiles(path.join(FIXTURES_DIR, "blank.pdf"));
      await expect(session.page.locator('p[role="alert"]')).toContainText(/không có lớp văn bản/i);
    } finally {
      await session.cleanup();
    }
  });

  test("[3.2] Đọc đúng nội dung tệp TXT", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/practice/text", { waitUntil: "load" });
      await session.page.getByRole("button", { name: /Nhập từ file/i }).click();
      await session.page.locator('input[type="file"]').setInputFiles({
        name: "mau-luyen-go.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("Xin chào Việt Nam tươi đẹp", "utf8"),
      });
      await expect(session.page.getByText("mau-luyen-go.txt")).toBeVisible();
      await expect(session.page.locator("pre")).toContainText("Xin chào Việt Nam tươi đẹp");
    } finally {
      await session.cleanup();
    }
  });

  test("[3.2] Đọc đúng nội dung tệp DOCX", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/practice/text", { waitUntil: "load" });
      await session.page.getByRole("button", { name: /Nhập từ file/i }).click();
      await session.page.locator('input[type="file"]').setInputFiles(path.join(FIXTURES_DIR, "sample.docx"));
      await expect(session.page.getByText("sample.docx")).toBeVisible();
      await expect(session.page.locator("pre")).toContainText("Học gõ mười ngón tiếng Việt mỗi ngày.");
    } finally {
      await session.cleanup();
    }
  });

  test("[3.2] Đọc tệp PDF có văn bản và bắt đầu luyện được", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/practice/text", { waitUntil: "load" });
      await session.page.getByRole("button", { name: /Nhập từ file/i }).click();
      await session.page.locator('input[type="file"]').setInputFiles(path.join(FIXTURES_DIR, "sample.pdf"));
      await expect(session.page.getByText("sample.pdf")).toBeVisible();
      await expect(session.page.locator("pre")).toContainText("Luyện gõ tiếng Việt thật nhanh và chính xác.");
      await session.page.locator("button.practice-start-button").click();
      await expect(session.page.getByLabel("Ô nhập văn bản")).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[3.3] Luyện từ yếu: tìm từ có dấu, chọn/bỏ chọn, hoàn thành và tự động cập nhật danh sách từ yếu", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Từ Yếu 3.3" });
    const { page, user } = session;

    try {
      await seedPracticeResult(user.id, {
        mode: "CUSTOM_TEXT",
        content: "tiếng chuẩn",
        wpm: 28,
        accuracy: 50,
        errorCount: 2,
        errors: [
          { errorCode: "E04", expectedWord: "tiếng", actualWord: "tieng" },
          { errorCode: "E04", expectedWord: "chuẩn", actualWord: "chuan" },
        ],
      });

      await page.goto("/practice/weakness", { waitUntil: "load" });
      await expect(page.locator(".weakness-word-text", { hasText: "tiếng" })).toBeVisible({ timeout: 10_000 });

                                                       
      const startBtn = page.locator("button.weakness-start-button");
      await expect(startBtn).toBeDisabled();
      await expect(startBtn).toContainText("Chọn từ để luyện");

                                            
      await page.locator(".weakness-word-select", { hasText: "chuẩn" }).click();
      await expect(page.locator(".weakness-selected-item", { hasText: "chuẩn" })).toBeVisible();
      await expect(startBtn).toBeEnabled();
      await page.getByRole("button", { name: /Bỏ chọn/i }).click();
      await expect(page.locator(".weakness-selected-item")).toHaveCount(0);
      await expect(startBtn).toBeDisabled();

                                                     
      await page.getByLabel("Tìm từ").fill("tiếng");
      await expect(page.locator(".weakness-word-text", { hasText: "chuẩn" })).toHaveCount(0);
      await page.locator(".weakness-word-select", { hasText: "tiếng" }).click();
      await expect(page.locator(".weakness-selected-item", { hasText: "tiếng" })).toBeVisible();

      await startBtn.click();
      const weakInput = page.getByLabel("Ô nhập văn bản");
      await weakInput.waitFor({ state: "visible" });
      await weakInput.click();
      await page.keyboard.insertText("tiếng");
      await page.waitForTimeout(1_200);
      await expect(page.getByText("Kết quả luyện tập").first()).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText("Đã lưu")).toBeVisible();

                                                                                           
      await page.getByRole("button", { name: "Quay lại" }).click();
      await expect(page.locator(".weakness-word-text", { hasText: "tiếng" })).toHaveCount(0);
      await page.locator("button.weakness-more-tab").click();
      await page.locator("button.weakness-hidden-option").click();
      await expect(page.locator(".weakness-hidden-card", { hasText: "tiếng" })).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[3.4] Hiển thị trạng thái trống khi chưa có lịch sử luyện tập", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Lịch Sử Trống" });
    try {
      await session.page.goto("/history?type=practice", { waitUntil: "load" });
      await expect(session.page.getByText("Chưa có lượt luyện nào trong bộ lọc này")).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[3.4] Lưu, lọc và xem lại nội dung cùng lỗi của lượt luyện", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Lịch Sử Có Dữ Liệu 3.4" });
    const { page } = session;

    try {
                                                                     
      await page.goto("/practice/text", { waitUntil: "load" });
      await page.locator("textarea.practice-editor").fill("luyện gõ tiếng việt");
      await page.locator("button.practice-start-button").click();

      const input = page.getByLabel("Ô nhập văn bản");
      await input.waitFor({ state: "visible" });
      await input.click();
      await typeAllPromptWords(page, { replacements: { 2: "tieng" } });
      await expect(page.getByText("Kết quả luyện tập").first()).toBeVisible({ timeout: 15_000 });

      await page.goto("/history?type=practice", { waitUntil: "load" });
      const row = page.getByRole("row", { name: /Văn bản tùy chọn/i }).first();
      await expect(row).toBeVisible();
      await expect(row).toContainText("1 lỗi");

                                            
      await row.getByText(/Xem lại/i).click();
      await expect(row.locator("pre")).toContainText("luyện gõ tiếng việt");
      await expect(row.locator(".hx-review-error-list")).toContainText("Sai dấu");
      await expect(row.locator(".hx-review-error-list")).toContainText("tieng");

                                                                                              
      await page.getByRole("link", { name: "7 ngày" }).click();
      await expect(page).toHaveURL(/range=7d/);
      await expect(page.getByRole("row", { name: /Văn bản tùy chọn/i })).toBeVisible();

      await page.locator(".hx-cat-tab", { hasText: "Lộ trình luyện" }).click();
      await expect(page).toHaveURL(/type=roadmap/);
      await expect(page.getByText("Chưa có lượt luyện nào trong bộ lọc này")).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });
});
