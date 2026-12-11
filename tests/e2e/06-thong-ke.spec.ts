import { expect, test } from "@playwright/test";
import {
  createAuthenticatedContext,
  seedAssessmentResult,
  seedExerciseResult,
  seedGameResult,
  seedPracticeResult,
  seedSpeedTestResult,
} from "./db";

test.describe("6. Thống kê (6.1 – 6.5)", () => {
  test("[6.1] Thống kê lộ trình của người dùng chưa hoàn thành bài nào", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Lộ Trình Chưa Học" });
    try {
      const { page } = session;
      await page.goto("/stats", { waitUntil: "load" });
      await expect(page.locator(".st-kpi", { hasText: "Bài lộ trình đạt" })).toContainText("0 / 270");
      await expect(page.locator(".st-kpi", { hasText: "Bài lộ trình đạt" })).toContainText("Tổng 0/18 sao tổng kết");
      await expect(page.locator(".st-level-card.is-lv-1")).toContainText("Đã mở");
      await expect(page.locator(".st-level-card.is-lv-1")).toContainText("0 / 45 bài");
      await expect(page.locator(".st-level-card.is-lv-1")).toContainText("Chưa có sao");
      await expect(page.locator(".st-level-card.is-lv-2")).toContainText("Đã khóa");
    } finally {
      await session.cleanup();
    }
  });

  test("[6.1] Thống kê tiến độ khớp với bài và sao đã hoàn thành", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Thống Kê 6.1 Có Tiến Độ" });
    const { page, user } = session;

    try {
                                                                                                   
      await seedExerciseResult(user.id, { exerciseId: "C1-B1-01", wpm: 25, accuracy: 100, isPassed: true });
      await seedExerciseResult(user.id, { exerciseId: "C1-B1-02", wpm: 28, accuracy: 96, isPassed: true });
      await seedExerciseResult(user.id, { exerciseId: "C1-B1-03", wpm: 16, accuracy: 80, isPassed: false });
      await seedAssessmentResult(user.id, { levelId: 1, stars: 2, wpm: 24, accuracy: 100 });
      await seedExerciseResult(user.id, { exerciseId: "C2-B1-01", wpm: 30, accuracy: 98, isPassed: true });

      await page.goto("/stats", { waitUntil: "load" });
      await expect(page.locator(".st-kpi", { hasText: "Bài lộ trình đạt" })).toContainText("3 / 270");
      await expect(page.locator(".st-kpi", { hasText: "Bài lộ trình đạt" })).toContainText("Tổng 2/18 sao tổng kết");
      await expect(page.locator(".st-roadmap-card .st-pill")).toContainText("3/270 bài · ★ 2/18");

      await expect(page.locator(".st-level-card.is-lv-1")).toContainText("Đã mở");
      await expect(page.locator(".st-level-card.is-lv-1")).toContainText("2 / 45 bài");
      await expect(page.locator(".st-level-card.is-lv-1")).toContainText("2/3 sao");

      await expect(page.locator(".st-level-card.is-lv-2")).toContainText("Đã mở");
      await expect(page.locator(".st-level-card.is-lv-2")).toContainText("1 / 45 bài");
      await expect(page.locator(".st-level-card.is-lv-2")).toContainText("Chưa có sao");

      await expect(page.locator(".st-level-card.is-lv-3")).toContainText("Đã khóa");
      await expect(page.locator(".st-level-card.is-lv-3")).toContainText("0 / 45 bài");

                                               
      await page.goto("/roadmap?level=1", { waitUntil: "load" });
      await expect(page.locator(".roadmap-board-summary")).toContainText("2/45");
      await page.goto("/roadmap?level=2", { waitUntil: "load" });
      await expect(page.locator(".roadmap-level-status")).toContainText("Đang mở");
      await expect(page.locator(".roadmap-board-summary")).toContainText("1/45");
    } finally {
      await session.cleanup();
    }
  });

  test("[6.2] Lỗi thường gặp: hiển thị đúng từ/loại lỗi, xếp hạng nhiều lỗi và cập nhật khi có lượt mới", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Thống Kê 6.2" });
    const { page, user } = session;

    try {
                                                      
      await seedPracticeResult(user.id, {
        mode: "CUSTOM_TEXT",
        content: "xin chào",
        wpm: 25,
        accuracy: 85,
        errorCount: 1,
        errors: [{ errorCode: "E04", expectedWord: "chào", actualWord: "chao" }],
      });

      await page.goto("/stats", { waitUntil: "load" });
      const errSection = page.locator(".st-errors-card");
      await expect(errSection).toContainText("1 lỗi");
      await expect(errSection).toContainText("Sai dấu");
      await expect(errSection.locator(".st-words-item").first()).toContainText("chào");
      await expect(errSection.locator(".st-words-item").first()).toContainText("1lần");

                                                                   
      await seedPracticeResult(user.id, {
        mode: "CUSTOM_TEXT",
        content: "chào nhanh",
        wpm: 22,
        accuracy: 70,
        errorCount: 2,
        errors: [
          { errorCode: "E04", expectedWord: "chào", actualWord: "chao" },
          { errorCode: "E01", expectedWord: "nhanh", actualWord: "nhah" },
        ],
      });

      await page.reload({ waitUntil: "load" });
      await expect(errSection).toContainText("3 lỗi");
      await expect(errSection.locator(".st-err-leg-item", { hasText: "Sai dấu" })).toContainText("2");
      await expect(errSection.locator(".st-err-leg-item", { hasText: "Thiếu dấu / ký tự" })).toContainText("1");
      await expect(errSection.locator(".st-words-item").nth(0)).toContainText("chào");
      await expect(errSection.locator(".st-words-item").nth(0)).toContainText("2lần");
      await expect(errSection.locator(".st-words-item").nth(1)).toContainText("nhanh");
      await expect(errSection.locator(".st-words-item").nth(1)).toContainText("1lần");

                                                                           
      await page.goto("/practice/text", { waitUntil: "load" });
      await page.locator("textarea.practice-editor").fill("việt nam");
      await page.locator("button.practice-start-button").click();
      const input = page.getByLabel("Ô nhập văn bản");
      await input.waitFor({ state: "visible" });
      await input.click();
      await page.keyboard.insertText("viet nam");
      await page.waitForTimeout(450);
      await page.keyboard.press("Enter");
      await expect(page.getByText("Kết quả luyện tập").first()).toBeVisible({ timeout: 15_000 });

      await page.goto("/stats", { waitUntil: "load" });
      await expect(errSection).toContainText("4 lỗi");
      await expect(errSection.locator(".st-err-leg-item", { hasText: "Sai dấu" })).toContainText("3");
      await expect(errSection.locator(".st-words-list")).toContainText("việt");
    } finally {
      await session.cleanup();
    }
  });

  test("[6.3] Hiển thị trạng thái trống khi chưa có lượt luyện", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Lượt Luyện Trống" });
    try {
      await session.page.goto("/stats", { waitUntil: "load" });
      await expect(session.page.locator(".st-kpi", { hasText: "Tổng lượt hoạt động" })).toContainText("0");
      await expect(session.page.locator(".st-kpi", { hasText: "WPM cao nhất" })).toContainText("—");
      await expect(session.page.locator(".st-activity-card")).toContainText("0 lượt");
      await expect(session.page.locator(".st-activity-card")).toContainText("Chưa có dữ liệu trong khoảng thời gian này.");
    } finally {
      await session.cleanup();
    }
  });

  test("[6.3] Đối chiếu số lượt luyện, tốc độ và độ chính xác với lịch sử", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Thống Kê 6.3 Có Dữ Liệu" });
    const { page, user } = session;

    try {
      const now = new Date();
      const fifteenDaysAgo = new Date(now.getTime() - 15 * 86_400_000);

                                                                                                                                  
      await seedExerciseResult(user.id, {
        exerciseId: "C1-B1-01",
        wpm: 40,
        accuracy: 100,
        isPassed: true,
        createdAt: now,
      });
      await seedExerciseResult(user.id, {
        exerciseId: "C1-B1-02",
        wpm: 20,
        accuracy: 90,
        isPassed: true,
        createdAt: fifteenDaysAgo,
      });
      await seedPracticeResult(user.id, {
        mode: "CUSTOM_TEXT",
        content: "luyện gõ văn bản",
        wpm: 30,
        accuracy: 95,
        createdAt: now,
      });

                                                         
      await page.goto("/stats", { waitUntil: "load" });
      await expect(page.locator(".st-kpi", { hasText: "Tổng lượt hoạt động" })).toContainText("3");
      await expect(page.locator(".st-kpi", { hasText: "WPM cao nhất" })).toContainText("40 WPM");
      await expect(page.locator(".st-kpi", { hasText: "Độ chính xác TB" })).toContainText("95%");

      const actCard = page.locator(".st-activity-card");
      await expect(actCard.getByRole("tab", { name: /Lộ trình luyện/i })).toContainText("2");
      await expect(actCard.getByRole("tab", { name: /Luyện tập tự do/i })).toContainText("1");
      await expect(actCard.locator(".st-act-kpi", { hasText: "Tổng lượt luyện" })).toContainText("2 lượt");
      await expect(actCard.locator(".st-act-kpi", { hasText: "Tốc độ trung bình" })).toContainText("30 WPM");
      await expect(actCard.locator(".st-act-kpi", { hasText: "Độ chính xác TB" })).toContainText("95%");
      await expect(actCard.locator(".st-act-kpi", { hasText: "Đỉnh tốc độ ngày" })).toContainText("40 WPM");

                                   
      await actCard.getByRole("tab", { name: /Luyện tập tự do/i }).click();
      await expect(actCard.locator(".st-act-kpi", { hasText: "Tổng lượt luyện" })).toContainText("1 lượt");
      await expect(actCard.locator(".st-act-kpi", { hasText: "Tốc độ trung bình" })).toContainText("30 WPM");

                              
      await page.goto("/history?type=roadmap", { waitUntil: "load" });
      await expect(page.locator(".hx-log-table tbody tr")).toHaveCount(2);
      await expect(page.locator(".hx-log-table")).toContainText("40 WPM");
      await expect(page.locator(".hx-log-table")).toContainText("20 WPM");

                                                                                       
      await page.goto("/stats", { waitUntil: "load" });
      await page.getByRole("link", { name: "7 ngày" }).click();
      await expect(page).toHaveURL(/range=7d/);
      await expect(page.locator(".st-kpi", { hasText: "Tổng lượt hoạt động" })).toContainText("2");
      await expect(page.locator(".st-activity-card").getByRole("tab", { name: /Lộ trình luyện/i })).toContainText("1");
      await expect(page.locator(".st-activity-card").locator(".st-act-kpi", { hasText: "Tốc độ trung bình" })).toContainText("40 WPM");
      await expect(page.locator(".st-activity-card").locator(".st-act-kpi", { hasText: "Độ chính xác TB" })).toContainText("100%");
    } finally {
      await session.cleanup();
    }
  });

  test("[6.6] Lọc ngày tùy chỉnh tính đủ hai đầu ngày theo giờ Việt Nam", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Lọc Ngày Tùy Chỉnh" });
    const { page, user } = session;
    const results = [
      { createdAt: new Date("2024-02-28T16:59:59.999Z"), wpm: 99 },
      { createdAt: new Date("2024-02-28T17:00:00.000Z"), wpm: 30 },
      { createdAt: new Date("2024-02-29T16:59:59.999Z"), wpm: 40 },
      { createdAt: new Date("2024-02-29T17:00:00.000Z"), wpm: 88 },
    ];

    try {
      for (const [index, result] of results.entries()) {
        await seedExerciseResult(user.id, {
          exerciseId: `C1-B1-0${index + 1}`,
          wpm: result.wpm,
          accuracy: 100,
          isPassed: true,
          createdAt: result.createdAt,
        });
      }

      await page.goto("/stats", { waitUntil: "load" });
      await page.locator('input[name="from"]').fill("2024-02-29");
      await page.locator('input[name="to"]').fill("2024-02-29");
      await page.getByRole("button", { name: "Áp dụng khoảng ngày" }).click();

      await expect(page).toHaveURL(/range=custom/);
      await expect(page.locator(".st-kpi", { hasText: "Tổng lượt hoạt động" })).toContainText("2");
      await expect(page.locator(".st-kpi", { hasText: "WPM cao nhất" })).toContainText("40 WPM");
    } finally {
      await session.cleanup();
    }
  });

  test("[6.4] Hiển thị trạng thái trống khi chưa có bài kiểm tra tốc độ", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Kiểm Tra Tốc Độ Trống" });
    try {
      await session.page.goto("/stats", { waitUntil: "load" });
      const speedCard = session.page.locator(".st-speed-card");
      await expect(speedCard.locator(".st-speed-group.is-speed")).toContainText("0 lượt");
      await expect(speedCard.locator(".st-speed-group.is-speed")).toContainText("Chưa xếp hạng");
      await expect(speedCard.locator(".st-speed-group.is-text")).toContainText("0 lượt");
      await expect(speedCard.locator(".st-speed-group.is-text")).toContainText("Chưa xếp hạng");
      await expect(speedCard).toContainText("Chưa có lượt kiểm tra nào cho mục");
    } finally {
      await session.cleanup();
    }
  });

  test("[6.4] Phân biệt thống kê Gõ từ và Gõ văn bản, hiển thị kỷ lục và xu hướng", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Thống Kê 6.4 Có Dữ Liệu" });
    const { page, user } = session;

    try {
      const now = new Date();
      const tenDaysAgo = new Date(now.getTime() - 10 * 86_400_000);

      await seedSpeedTestResult(user.id, {
        testType: "TIMED_60",
        level: 1,
        passed: true,
        wpm: 15,
        accuracy: 95,
        createdAt: tenDaysAgo,
      });
      await seedSpeedTestResult(user.id, {
        testType: "TIMED_60",
        level: 2,
        passed: true,
        wpm: 22,
        accuracy: 98,
        createdAt: now,
      });
      await seedSpeedTestResult(user.id, {
        testType: "TIMED_30",
        level: 1,
        passed: null,
        wpm: 25,
        accuracy: 96,
        createdAt: now,
      });
      await seedSpeedTestResult(user.id, {
        testType: "FIXED_LONG",
        level: 1,
        passed: true,
        wpm: 16,
        accuracy: 94,
        createdAt: now,
      });

      await page.goto("/stats", { waitUntil: "load" });
      const speedCard = page.locator(".st-speed-card");

                                                                                                                        
      const speedGroup = speedCard.locator(".st-speed-group.is-speed");
      await expect(speedGroup).toContainText("3 lượt");
      await expect(speedGroup.locator(".st-speed-record")).toContainText("25");
      await expect(speedGroup.locator(".st-speed-rank")).toContainText("Sơ cấp");
      await expect(speedGroup.locator(".st-speed-rank")).toContainText("2/6");

      const textGroup = speedCard.locator(".st-speed-group.is-text");
      await expect(textGroup).toContainText("1 lượt");
      await expect(textGroup.locator(".st-speed-record")).toContainText("16");
      await expect(textGroup.locator(".st-speed-rank")).toContainText("Mới bắt đầu");
      await expect(textGroup.locator(".st-speed-rank")).toContainText("1/6");

                                                                                       
      const trendBlock = speedCard.locator(".st-speed-trend-block");
      await speedCard.locator(".st-speed-types .st-type-pill").filter({ hasText: "Kiểm tra gõ từ" }).click();
      await expect(trendBlock).toContainText("Xu hướng chi tiết · Kiểm tra gõ từ");
      await expect(trendBlock).toContainText("2 lượt trong khoảng chọn");
      await expect(trendBlock).toContainText("Gần nhất: 22 WPM");
      await expect(trendBlock).toContainText("Gần nhất: 98%");

                                                                                   
      await speedCard.locator(".st-speed-types .st-type-pill").filter({ hasText: "Kiểm tra văn bản" }).click();
      await expect(trendBlock).toContainText("Xu hướng chi tiết · Kiểm tra văn bản");
      await expect(trendBlock).toContainText("1 lượt trong khoảng chọn");
      await expect(trendBlock).toContainText("Gần nhất: 16 WPM");
    } finally {
      await session.cleanup();
    }
  });

  test("[6.5] Hiển thị trạng thái trống khi người dùng chưa chơi trò chơi", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Trò Chơi Chưa Chơi" });
    try {
      await session.page.goto("/stats", { waitUntil: "load" });
      await expect(session.page.locator(".st-games-section")).toContainText(
        "Chưa có lượt chơi trò chơi nào trong khoảng thời gian này.",
      );
    } finally {
      await session.cleanup();
    }
  });

  test("[6.5] Đối chiếu điểm và tần suất của từng trò chơi", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Thống Kê 6.5 Có Dữ Liệu" });
    const { page, user } = session;

    try {
      await seedGameResult(user.id, {
        gameType: "TYPING_DEFENSE",
        difficulty: "EASY",
        level: 1,
        score: 1500,
        accuracy: 96,
        won: true,
      });
      await seedGameResult(user.id, {
        gameType: "TYPING_DEFENSE",
        difficulty: "NORMAL",
        level: 2,
        score: 900,
        accuracy: 85,
        won: false,
      });
      await seedGameResult(user.id, {
        gameType: "TYPING_SURVIVAL",
        difficulty: "EASY",
        level: 1,
        score: 2100,
        accuracy: 98,
        won: true,
      });

      await page.goto("/stats", { waitUntil: "load" });
      const gamesSection = page.locator(".st-games-section");

                                                                                
      await expect(gamesSection.locator(".st-game-summary-card.is-total")).toContainText("03");
      await expect(gamesSection.locator(".st-game-summary-card.is-defense")).toContainText("02");
      await expect(gamesSection.locator(".st-game-summary-card.is-defense")).toContainText("67% lượt chơi");
      await expect(gamesSection.locator(".st-game-summary-card.is-survival")).toContainText("01");
      await expect(gamesSection.locator(".st-game-summary-card.is-survival")).toContainText("33% lượt chơi");

                                                           
      const defCard = gamesSection.locator(".st-game-card.is-defense");
      await expect(defCard).toContainText("1.500");
      await expect(defCard).toContainText("2 lượt");
      await expect(defCard).toContainText("1/5 màn vượt qua");
      await expect(defCard).toContainText("1 lượt · chưa thắng");

      const surCard = gamesSection.locator(".st-game-card.is-survival");
      await expect(surCard).toContainText("2.100");
      await expect(surCard).toContainText("1 lượt");
      await expect(surCard).toContainText("1/5 màn vượt qua");
    } finally {
      await session.cleanup();
    }
  });
});
