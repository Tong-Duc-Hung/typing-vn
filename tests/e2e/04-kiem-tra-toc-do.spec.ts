import { expect, test } from "@playwright/test";
import { createAuthenticatedContext, seedSpeedTestResult } from "./db";
import { typeAllPromptWords } from "./helpers";

test.describe("4. Kiểm tra tốc độ (4.1 – 4.3)", () => {
  test("[4.1] Gõ từ: chọn thời lượng, hết giờ, bắt đầu lại và thoát lượt", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Kiểm Tra Gõ Từ" });
    const { page } = session;

    try {
      await page.goto("/speed-test/time", { waitUntil: "load" });
      for (const label of ["30 giây", "1 phút", "1 phút 30 giây"]) {
        const radio = page.locator(".ex-duration").filter({ has: page.getByText(label, { exact: true }) }).getByRole("radio");
        await expect(radio).toBeVisible();
        await radio.click();
        await expect(page.locator("button.ex-start-btn")).toContainText(label);
      }

                                            
      await page.getByRole("radio", { name: /^30 giây/i }).click();
      await page.getByRole("button", { name: /Bắt đầu/i }).click();

      const input = page.getByLabel("Ô nhập văn bản");
      await input.waitFor({ state: "visible", timeout: 15_000 });
      await input.click();
      const currentWord = page.locator('.typing-reference-card [aria-current="true"]');
      for (let i = 0; i < 4; i += 1) {
        const w = (await currentWord.first().textContent())?.trim();
        if (!w) break;
        await page.keyboard.insertText(`${w} `);
        await page.waitForTimeout(300);
      }

                                        
      await expect(page.getByRole("button", { name: "Đổi cấp / thời gian" })).toBeVisible({ timeout: 45_000 });

                                                                                                         
      await page.getByRole("button", { name: /Thi lại/i }).click();
      const input2 = page.getByLabel("Ô nhập văn bản");
      await input2.waitFor({ state: "visible", timeout: 15_000 });
      await expect(page.getByRole("timer", { name: "Thời gian còn lại" })).toContainText("0:30");
      await expect(page.locator(".ex-hud-stats")).toContainText("0%");

                                                 
      page.once("dialog", (d) => d.accept());
      await page.getByRole("button", { name: "Thoát bài thi" }).click();
      await expect(page.locator("button.ex-start-btn")).toBeVisible();

    } finally {
      await session.cleanup();
    }
  });

  test("[4.1] Gõ văn bản: chọn thời lượng và hoàn thành bài kiểm tra", async ({ browser }) => {
    test.setTimeout(180_000);
    const session = await createAuthenticatedContext(browser, { displayName: "Kiểm Tra Gõ Văn Bản" });
    const { page } = session;

    try {
                                                                                            
      await page.addInitScript((previousTextIds) => {
        localStorage.setItem(
          "typing-vn-exam-last-text-1",
          JSON.stringify(previousTextIds),
        );
      }, ["TX1-01", "TX1-02", "TX1-03", "TX1-04", "TX1-05", "TX1-06", "TX1-07", "TX1-08", "TX1-09", "TX1-10"]);
      await page.goto("/speed-test/text", { waitUntil: "load" });
      for (const label of ["2 phút", "3 phút", "4 phút"]) {
        const radio = page.locator(".ex-duration").filter({ has: page.getByText(label, { exact: true }) }).getByRole("radio");
        await expect(radio).toBeVisible();
        await radio.click();
        await expect(page.locator("button.ex-start-btn")).toContainText(label);
      }

      await page.getByRole("radio", { name: /^2 phút/i }).click();
      await page.getByRole("button", { name: /Bắt đầu/i }).click();
      const textInput = page.getByLabel("Ô nhập văn bản");
      await textInput.waitFor({ state: "visible", timeout: 15_000 });
      await typeAllPromptWords(page, { targetWpm: 250, pressEnterAtEnd: false });
      await expect(page.locator(".ex-fatal")).toHaveCount(0);
      await expect(page.locator(".ex-res-bento")).toBeVisible({ timeout: 30_000 });
      await expect(page.locator(".ex-res-tile", { hasText: "Thời gian" })).toContainText("Hoàn thành đề");
    } finally {
      await session.cleanup();
    }
  });

  test("[4.2] Lưu kết quả lượt kiểm tra hoàn thành không mắc lỗi", async ({ browser }) => {
                                                                                                 
    test.setTimeout(180_000);
    const session = await createAuthenticatedContext(browser, { displayName: "Kết Quả Gõ Đúng" });
    try {
      const { page } = session;
      await page.goto("/speed-test/text", { waitUntil: "load" });
      await page.getByRole("radio", { name: /^2 phút/i }).click();
      await page.getByRole("button", { name: /Bắt đầu/i }).click();
      await page.getByLabel("Ô nhập văn bản").waitFor({ state: "visible", timeout: 15_000 });
      await typeAllPromptWords(page, { wordDelayMs: 65, maxWords: 600, pressEnterAtEnd: false, stopBeforeTimerEndsMs: 10_000 });
      await expect(page.locator(".ex-res-bento")).toBeVisible({ timeout: 30_000 });
      await expect(page.locator(".ex-spot-save")).toContainText("Đã lưu");
      await expect(page.locator(".ex-spot-stage")).toContainText(/99[,.]\d+%|100%/);
      await expect(page.locator(".ex-res-tile", { hasText: "Ký tự xử lý" })).toContainText("0 từ sai");
      await page.goto("/history?type=speed", { waitUntil: "load" });
      await expect(page.locator(".hx-log-table tbody tr")).toHaveCount(1);
    } finally {
      await session.cleanup();
    }
  });

  test("[4.2] Kết quả ghi nhận chính xác các từ gõ sai", async ({ browser }) => {
    test.setTimeout(180_000);
    const session = await createAuthenticatedContext(browser, { displayName: "Kết Quả Có Lỗi" });
    try {
      const { page } = session;
      await page.goto("/speed-test/text", { waitUntil: "load" });
      await page.getByRole("radio", { name: /^2 phút/i }).click();
      await page.getByRole("button", { name: /Bắt đầu/i }).click();
      await page.getByLabel("Ô nhập văn bản").waitFor({ state: "visible", timeout: 15_000 });
      const promptWords = await page.locator(".typing-reference-card .typing-paragraph-word").allTextContents();
      const replacements = Object.fromEntries([0, 1, 2].map((index) => {
        const chars = Array.from(promptWords[index].trim());
        chars[0] = chars[0].toLowerCase() === "x" ? "y" : "x";
        return [index, chars.join("")];
      }));
      await typeAllPromptWords(page, {
        wordDelayMs: 65,
        maxWords: 600,
        pressEnterAtEnd: false,
        stopBeforeTimerEndsMs: 10_000,
        replacements,
      });
      await expect(page.locator(".ex-res-bento")).toBeVisible({ timeout: 30_000 });
      await expect(page.locator(".ex-spot-save")).toContainText("Đã lưu");
      await expect(page.locator(".ex-spot-stage")).not.toContainText("100%");
      await expect(page.locator(".ex-res-tile", { hasText: "Ký tự xử lý" })).toContainText("3 từ sai");
    } finally {
      await session.cleanup();
    }
  });

  test("[4.2] Lượt không gõ từ nào vẫn kết thúc và lưu kết quả hợp lệ", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Kết Quả Không Gõ" });
    try {
      const { page } = session;
      await page.goto("/speed-test/time", { waitUntil: "load" });
      await page.getByRole("radio", { name: /^30 giây/i }).click();
      await page.getByRole("button", { name: /Bắt đầu/i }).click();
      const timedInput = page.getByLabel("Ô nhập văn bản");
      await timedInput.waitFor({ state: "visible", timeout: 15_000 });
      await timedInput.click();
      await page.keyboard.type("a");
      await page.keyboard.press("Backspace");

      await expect(page.locator(".ex-res-bento")).toBeVisible({ timeout: 45_000 });
      await expect(page.locator(".ex-spot-save")).toContainText("Đã lưu");
      await expect(page.locator(".ex-verdict-pill")).toContainText("CHƯA ĐẠT");
      await expect(page.locator(".ex-spot-wpm-val")).toContainText(/^0\s*WPM/);
      await expect(page.locator(".ex-spot-stage")).toContainText("0%");
      await expect(page.locator(".ex-res-tile", { hasText: "Ký tự xử lý" })).toContainText("0 từ sai");
      await page.goto("/history?type=speed", { waitUntil: "load" });
      await expect(page.locator(".hx-log-table tbody tr")).toHaveCount(1);
    } finally {
      await session.cleanup();
    }
  });

  test("[4.3] Hiển thị trạng thái trống khi chưa có kết quả kiểm tra tốc độ", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Lịch Sử Kiểm Tra Trống" });
    try {
      await session.page.goto("/history?type=speed", { waitUntil: "load" });
      await expect(session.page.getByText("Chưa có lượt luyện nào trong bộ lọc này")).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[4.3] Lọc lịch sử kiểm tra theo loại và thời gian", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Lịch Sử Tốc Độ 4.3" });
    const { page, user } = session;

    try {
      const now = new Date();
      const twentyDaysAgo = new Date(now.getTime() - 20 * 86_400_000);

      await seedSpeedTestResult(user.id, {
        testType: "TIMED_60",
        level: 1,
        passed: true,
        wpm: 24,
        accuracy: 98,
        errorCount: 1,
        createdAt: now,
      });
      await seedSpeedTestResult(user.id, {
        testType: "FIXED_LONG",
        level: 1,
        passed: true,
        wpm: 19,
        accuracy: 96,
        errorCount: 2,
        createdAt: twentyDaysAgo,
      });

      await page.goto("/history?type=speed", { waitUntil: "networkidle" });
      await expect(page.locator(".hx-log-table tbody tr")).toHaveCount(2);
      await expect(page.locator(".hx-log-table tbody tr").filter({ hasText: "Kiểm tra gõ từ" })).toBeVisible();
      await expect(page.locator(".hx-log-table tbody tr").filter({ hasText: "Kiểm tra gõ văn bản" })).toBeVisible();

                                                    
      const sevenDayFilter = page.locator('a[href="/history?type=speed&range=7d"]');
      await expect(sevenDayFilter).toHaveAttribute("href", "/history?type=speed&range=7d");
                                                                         
      await Promise.all([
        page.waitForURL(/type=speed&range=7d/, { waitUntil: "commit" }),
        sevenDayFilter.click(),
      ]);
      await expect(page.locator(".hx-log-table tbody tr")).toHaveCount(1);
      await expect(page.locator(".hx-log-table tbody tr").filter({ hasText: "Kiểm tra gõ từ" })).toBeVisible();

                                          
      const thirtyDayFilter = page.locator('a[href="/history?type=speed"]').filter({ hasText: "30 ngày" });
      await expect(thirtyDayFilter).toHaveAttribute("href", "/history?type=speed");
      await Promise.all([
        page.waitForURL(/\/history\?type=speed$/, { waitUntil: "commit" }),
        thirtyDayFilter.click(),
      ]);
      await expect(page.locator(".hx-log-table tbody tr")).toHaveCount(2);

    } finally {
      await session.cleanup();
    }
  });
});
