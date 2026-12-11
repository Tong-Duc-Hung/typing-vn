import { expect, test } from "@playwright/test";
import { createAuthenticatedContext, seedAssessmentResult, seedExerciseResult } from "./db";
import { typeAllPromptWords } from "./helpers";

test.describe("2. Lộ trình luyện (2.1 – 2.6)", () => {
  test("[2.1] Hiển thị đủ 6 cấp, chủ đề, bài học, tiến độ và trạng thái khớp dữ liệu", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Học Viên 2.1" });
    const { page, user } = session;

    try {
      await seedExerciseResult(user.id, {
        exerciseId: "C1-B1-01",
        wpm: 25,
        accuracy: 100,
        errorCount: 0,
        isPassed: true,
      });
      await seedExerciseResult(user.id, {
        exerciseId: "C1-B1-02",
        wpm: 18,
        accuracy: 82,
        errorCount: 4,
        isPassed: false,
      });

      await page.goto("/roadmap?level=1", { waitUntil: "load" });
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Cấp 1");

                                     
      for (let lv = 1; lv <= 6; lv += 1) {
        await expect(page.locator(".site-sidebar").getByText(`Cấp ${lv}`, { exact: true })).toBeVisible();
      }

                                                                             
      await expect(page.locator(".roadmap-board-section")).toHaveCount(5);
      await expect(page.locator(".roadmap-lesson")).toHaveCount(45);
      await expect(page.locator(".roadmap-board-summary")).toContainText("1/45");
      await expect(page.locator(".roadmap-hero-stat")).toContainText("2%");

                                                                     
      await expect(page.locator('a[href="/lesson/C1-B1-01"]')).toContainText("Đã đạt");
      await expect(page.locator('a[href="/lesson/C1-B1-02"]')).toContainText("Đã luyện");
      await expect(page.locator('a[href="/lesson/C1-B1-03"]')).toContainText("Chưa làm");

                                 
      await page.locator('a[href="/lesson/C1-B1-03"]').click();
      await expect(page).toHaveURL(/\/lesson\/C1-B1-03$/);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("C1-B1-03");
      await expect(page.getByLabel("Ô nhập văn bản")).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[2.2] Mở bài trong cấp đã mở mà không cần học theo thứ tự", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Học Viên 2.2" });
    const { page } = session;

    try {
                                                                
      await page.goto("/lesson/C1-B3-05", { waitUntil: "load" });
      await expect(page.getByRole("heading", { level: 1 })).toContainText("C1-B3-05");
      await expect(page.getByLabel("Ô nhập văn bản")).toBeVisible();

    } finally {
      await session.cleanup();
    }
  });

  test("[2.2] Chặn cấp và bài chưa mở, kể cả khi truy cập URL trực tiếp", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Học Viên Cấp Khóa" });
    const { page } = session;

    try {
      await page.goto("/roadmap?level=2", { waitUntil: "load" });
      await expect(page.locator(".roadmap-level-status")).toContainText("Đã khóa");
      await expect(page.locator(".roadmap-featured-state")).toContainText("Đã khóa");
      await expect(page.locator('.roadmap-lesson.is-disabled[aria-disabled="true"]')).toHaveCount(45);
      await expect(page.locator('a[href^="/lesson/C2-"]')).toHaveCount(0);
      await expect(page.locator(".site-sidebar-child.is-locked").filter({ hasText: "Cấp 2" })).toBeVisible();

                                                                             
      await page.goto("/lesson/C2-B1-01", { waitUntil: "load" });
      await expect(page.getByText(/Cấp độ này chưa được mở/i)).toBeVisible();
      await expect(page.getByLabel("Ô nhập văn bản")).toHaveCount(0);

      await page.goto("/assessment/2", { waitUntil: "load" });
      await expect(page.getByText(/Cấp độ này chưa được mở/i)).toBeVisible();
      await expect(page.getByLabel("Ô nhập văn bản")).toHaveCount(0);
    } finally {
      await session.cleanup();
    }
  });

  test("[2.3] Hoàn thành bài đúng và lưu kết quả đạt", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Học Viên Bài Đúng" });
    const { page } = session;

    try {
                                                 
      await page.goto("/lesson/C1-B1-01", { waitUntil: "load" });
      await typeAllPromptWords(page, { wordDelayMs: 120 });
      await expect(page.getByText("Kết quả luyện tập").first()).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText("Đã lưu")).toBeVisible();
      await expect(page.getByText(/Đạt yêu cầu|Hoàn thành bài luyện/i).first()).toBeVisible();
      await expect(page.locator(".rp-kpi", { hasText: "Độ chính xác" })).toContainText("100%");
      await expect(page.locator(".rp-kpi", { hasText: "Lỗi khi chốt" })).toContainText("0 lỗi");
      await expect(page.locator(".rp-wpm-number")).toContainText("WPM");

      await page.goto("/roadmap?level=1", { waitUntil: "load" });
      await expect(page.locator('a[href="/lesson/C1-B1-01"]')).toContainText("Đã đạt");
      await page.goto("/history?type=roadmap", { waitUntil: "load" });
      await expect(page.getByRole("row", { name: /C1-B1-01/i })).toContainText("Đạt");
    } finally {
      await session.cleanup();
    }
  });

  test("[2.3] Gõ sai làm giảm độ chính xác và lưu kết quả chưa đạt", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Học Viên Bài Có Lỗi" });
    const { page } = session;

    try {
      await page.goto("/lesson/C1-B1-02", { waitUntil: "load" });
      await typeAllPromptWords(page, {
        wordDelayMs: 120,
        replacements: { 0: "zzzz", 1: "zzzz", 2: "zzzz", 3: "zzzz", 4: "zzzz" },
      });
      await expect(page.getByText("Kết quả luyện tập").first()).toBeVisible({ timeout: 15_000 });
      await expect(page.getByText("Đã lưu")).toBeVisible();
      await expect(page.getByText("Chưa đạt").first()).toBeVisible();
      await expect(page.locator(".rp-kpi", { hasText: "Lỗi khi chốt" })).not.toContainText("0 lỗi");
      await expect(page.locator(".rp-kpi", { hasText: "Độ chính xác" })).not.toContainText("100%");

      await page.goto("/roadmap?level=1", { waitUntil: "load" });
      await expect(page.locator('a[href="/lesson/C1-B1-02"]')).toContainText("Đã luyện");
      await page.goto("/history?type=roadmap", { waitUntil: "load" });
      await expect(page.getByRole("row", { name: /C1-B1-02/i })).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[2.4] Xem lại nhiều lỗi trong một bài: từ đúng, từ đã gõ, loại lỗi và thứ tự lỗi", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Học Viên 2.4" });
    const { page } = session;

    try {
      await page.goto("/lesson/C1-B1-01", { waitUntil: "load" });
      const units = await page.locator(".typing-word-node").allTextContents();
      const w0 = units[0].trim();        
      const w1 = units[1].trim();        
      const w2 = units[2].trim();        

                                                          
                                                                            
      const err0 = w0.slice(0, 1);
      const err1 = `${w1}${w1.slice(-1)}`;
      const err2 = "zx";

      await typeAllPromptWords(page, {
        wordDelayMs: 120,
        replacements: { 0: err0, 1: err1, 2: err2 },
      });

      await expect(page.getByText("Kết quả luyện tập").first()).toBeVisible({ timeout: 15_000 });
      const diffCards = page.locator(".rp-diff-card");
      await expect(diffCards).toHaveCount(3);

      await expect(diffCards.nth(0)).toContainText(w0);
      await expect(diffCards.nth(0)).toContainText(err0);
      await expect(diffCards.nth(0)).toContainText("Thiếu ký tự");

      await expect(diffCards.nth(1)).toContainText(w1);
      await expect(diffCards.nth(1)).toContainText(err1);
      await expect(diffCards.nth(1)).toContainText("Thừa ký tự");

      await expect(diffCards.nth(2)).toContainText(w2);
      await expect(diffCards.nth(2)).toContainText(err2);
      await expect(diffCards.nth(2)).toContainText("Sai ký tự");

                                                        
      await page.goto("/history?type=roadmap", { waitUntil: "load" });
      const row = page.getByRole("row", { name: /C1-B1-01/i }).first();
      await row.getByText(/Xem lại/i).click();
      const errorRows = row.locator(".hx-review-error-list tbody tr");
      await expect(errorRows).toHaveCount(3);
      await expect(errorRows.nth(0)).toContainText("Thiếu dấu / ký tự");
      await expect(errorRows.nth(0)).toContainText(err0);
      await expect(errorRows.nth(1)).toContainText("Thừa ký tự");
      await expect(errorRows.nth(1)).toContainText(err1);
      await expect(errorRows.nth(2)).toContainText("Sai ký tự");
      await expect(errorRows.nth(2)).toContainText(err2);
    } finally {
      await session.cleanup();
    }
  });

  test("[2.5] Bài tổng kết cho 0 sao khi kết quả không đạt", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Bài Tổng Kết Không Đạt" });
    try {
      await session.page.goto("/assessment/1", { waitUntil: "load" });
      await typeAllPromptWords(session.page, {
        wordDelayMs: 120,
        replacements: { 0: "zzzz", 1: "zzzz", 2: "zzzz", 3: "zzzz", 4: "zzzz", 5: "zzzz" },
      });
      await expect(session.page.getByText("Kết quả bài tổng kết").first()).toBeVisible({ timeout: 15_000 });
      await expect(session.page.getByText("Đã lưu")).toBeVisible();
      await expect(session.page.locator(".rp-pill-status")).toContainText("0/3 sao");
    } finally {
      await session.cleanup();
    }
  });

  test("[2.5] Bài tổng kết cho 1 sao và chưa đủ điều kiện mở cấp tiếp theo", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Bài Tổng Kết Một Sao" });
    try {
      await session.page.goto("/assessment/1", { waitUntil: "load" });
      await typeAllPromptWords(session.page, { wordDelayMs: 120, replacements: { 0: "zzzz" } });
      await expect(session.page.getByText("Kết quả bài tổng kết").first()).toBeVisible({ timeout: 15_000 });
      await expect(session.page.locator(".rp-pill-status")).toContainText("1/3 sao");
      await expect(session.page.getByText(/Cần tối thiểu 2 sao/i)).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[2.5] Bài tổng kết cho 2 hoặc 3 sao khi đạt ngưỡng", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Bài Tổng Kết Đạt" });
    try {
      await session.page.goto("/assessment/1", { waitUntil: "load" });
      await typeAllPromptWords(session.page, { wordDelayMs: 120 });
      await expect(session.page.getByText("Kết quả bài tổng kết").first()).toBeVisible({ timeout: 15_000 });
      await expect(session.page.locator(".rp-pill-status")).toHaveText(/^[23]\/3 sao$/);
      await expect(session.page.locator(".rp-star-copy strong")).toHaveText("Mở khóa cấp tiếp theo");
    } finally {
      await session.cleanup();
    }
  });

  test("[2.6] Không đạt ngưỡng 2 sao thì cấp tiếp theo vẫn khóa kể cả sau khi tải lại", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Học Viên 2.6 Khóa" });
    const { page, user } = session;

    try {
                                                                                    
      await seedAssessmentResult(user.id, {
        levelId: 1,
        stars: 1,
        wpm: 25,
        accuracy: 98,
        errorCount: 1,
      });

      await page.goto("/roadmap?level=2", { waitUntil: "load" });
      await expect(page.locator(".roadmap-level-status")).toContainText("Đã khóa");
      await page.reload({ waitUntil: "load" });
      await expect(page.locator(".roadmap-level-status")).toContainText("Đã khóa");

      await page.goto("/assessment/2", { waitUntil: "load" });
      await expect(page.getByText(/Cấp độ này chưa được mở/i)).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[2.6] Đạt ngưỡng >= 2 sao thì cấp tiếp theo mở và giữ nguyên sau khi tải lại", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Học Viên 2.6 Mở" });
    const { page } = session;

    try {
      await page.goto("/assessment/1", { waitUntil: "load" });
      await typeAllPromptWords(page, { wordDelayMs: 120 });
      await expect(page.getByText("Kết quả bài tổng kết").first()).toBeVisible({ timeout: 15_000 });
      await expect(page.locator(".rp-pill-status")).toHaveText(/^[23]\/3 sao$/);

      await page.goto("/roadmap?level=2", { waitUntil: "load" });
      await expect(page.locator(".roadmap-level-status")).toContainText("Đang mở");
      await page.reload({ waitUntil: "load" });
      await expect(page.locator(".roadmap-level-status")).toContainText("Đang mở");

                                                  
      await page.goto("/lesson/C2-B1-01", { waitUntil: "load" });
      await expect(page.getByLabel("Ô nhập văn bản")).toBeVisible();
      await page.goto("/assessment/2", { waitUntil: "load" });
      await expect(page.getByLabel("Ô nhập văn bản")).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });
});
