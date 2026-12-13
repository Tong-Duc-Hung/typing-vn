import { expect, test } from "@playwright/test";
import { createAuthenticatedContext, findEmptyLeaderboardSlot, seedGameResult } from "./db";

test.describe("5. Trò chơi (5.1 – 5.4)", () => {
  test("[5.1] Phòng thủ thành: chọn màn/độ khó, gõ đúng tăng điểm, gõ sai mất máu đến hết lượt và chơi lại", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Defense 5.1" });
    const { page } = session;
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    try {
      await page.goto("/games/typing-defense", { waitUntil: "load" });
      const host = page.getByTestId("game-host");
      await expect(host).toBeVisible();

                                                    
      await expect(host.locator("#lv button")).toHaveCount(5);
      await expect(host.locator("#diff button")).toHaveCount(3);
      await host.locator("#lv button").nth(2).click();
      await expect(host.locator("#ln")).toContainText("Màn 3");
      await host.locator("#lv button").nth(0).click();

      await host.locator('#diff button[data-d="hard"]').click();
      await expect(host.locator('#diff button[data-d="hard"]')).toHaveAttribute("aria-pressed", "true");
      await host.locator("#start").click();
      await expect(host.locator("#game")).toBeVisible({ timeout: 10_000 });

                                       
      await page.waitForFunction(() => {
        const el = document.querySelector('[data-testid="game-host"]') as (HTMLElement & {
          __gv?: { state: () => { s: { enemies: { text: string }[] } } | null };
        }) | null;
        return (el?.__gv?.state()?.s.enemies.length ?? 0) > 0;
      }, { timeout: 10_000 });

                                                  
      const targetWord = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="game-host"]') as (HTMLElement & {
          __gv?: { state: () => { s: { enemies: { text: string }[] } } | null };
        }) | null;
        return el?.__gv?.state()?.s.enemies[0]?.text ?? "";
      });
      expect(targetWord.length).toBeGreaterThan(0);

      await host.locator("#inp").click();
      await page.keyboard.insertText(targetWord.slice(0, 1));
      await page.waitForTimeout(40);
      const lockedTarget = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="game-host"]') as (HTMLElement & {
          __gv?: { state: () => { s: { lock: number | null; enemies: { id: number; text: string; type: string }[] } } | null };
        }) | null;
        const state = el?.__gv?.state()?.s;
        const enemy = state?.enemies.find((candidate) => candidate.id === state.lock);
        return enemy ? { text: enemy.text, type: enemy.type } : null;
      });
      expect(lockedTarget).not.toBeNull();
      expect(lockedTarget?.type).toBe("normal");
      await page.keyboard.insertText(lockedTarget?.text.slice(1) ?? "");
      await page.waitForTimeout(80);
      await page.keyboard.press("Enter");

      const afterHit = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="game-host"]') as (HTMLElement & {
          __gv?: { state: () => { s: { score: number; destroyed: number } } | null };
        }) | null;
        const s = el?.__gv?.state()?.s;
        return { score: s?.score ?? 0, destroyed: s?.destroyed ?? 0 };
      });
      expect(afterHit).toEqual({ score: (lockedTarget?.text.length ?? 0) * 10 + 50, destroyed: 1 });

                                                                                      
      for (let step = 0; step < 30; step += 1) {
        const info = await page.evaluate(() => {
          const el = document.querySelector('[data-testid="game-host"]') as (HTMLElement & {
            __gv?: { state: () => { s: { status: string; hp: number; lock: number | null; enemies: { text: string }[] } } | null };
          }) | null;
          const s = el?.__gv?.state()?.s;
          return {
            status: s?.status ?? "",
            hp: s?.hp ?? 0,
            lock: s?.lock ?? null,
            firstWord: s?.enemies[0]?.text ?? "",
          };
        });
        if (info.status === "lost" || info.hp <= 0) break;
        if (!info.firstWord) {
          await page.waitForTimeout(250);
          continue;
        }
        if (info.lock === null) {
          await host.locator("#inp").fill("");
          await page.keyboard.insertText(info.firstWord.slice(0, 1));
          await page.waitForTimeout(40);
        }
        await page.keyboard.insertText("z");
        await page.waitForTimeout(30);
        await page.keyboard.press("Backspace");
        await page.waitForTimeout(30);
      }

      await expect(host.locator("#result")).toBeVisible({ timeout: 15_000 });
      await expect(host.locator("#rt")).toContainText("Thất thủ");
      await expect(page.getByText(/Đã lưu kết quả · Thua · Khó · Màn 1/i)).toBeVisible({ timeout: 10_000 });

                                                                     
      await host.locator("#again").click();
      await expect(host.locator("#game")).toBeVisible();
      await expect(host.locator("#hpn")).toHaveText("100");
      await expect(host.locator("#sc")).toHaveText("0");

      await host.locator("#bx").click();
      expect(pageErrors).toEqual([]);
    } finally {
      await session.cleanup();
    }
  });

  test("[5.2] Lái xe vượt ải: chọn màn/độ khó, chơi thật với lệnh điều khiển, kết thúc và chơi lại", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Survival 5.2" });
    const { page } = session;
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    try {
      await page.goto("/games/typing-survival", { waitUntil: "load" });
      const host = page.getByTestId("game-host");
      await expect(host).toBeVisible();

                                                   
      await expect(host.locator("#lv button")).toHaveCount(5);
      await expect(host.locator("#diff button")).toHaveCount(3);
      await host.locator("#lv button").nth(1).click();
      await expect(host.locator("#ln")).toContainText("Màn 2");
      await host.locator("#lv button").nth(0).click();

      await host.locator('#diff button[data-d="hard"]').click();
      await host.locator("#go").click();
      await expect(host.locator("#game")).toBeVisible({ timeout: 10_000 });

                                                           
      await page.waitForFunction(() => {
        const el = document.querySelector('[data-testid="game-host"]') as (HTMLElement & {
          __gv?: { state: () => { st: string } | null };
        }) | null;
        return el?.__gv?.state()?.st === "playing";
      }, { timeout: 10_000 });

                                                                            
      const inp = host.locator("#inp");
      await inp.click();
      for (const cmd of ["thủ", "lên", "công", "xuống"]) {
        await page.keyboard.insertText(cmd);
        await page.keyboard.press("Enter");
        await page.waitForTimeout(120);
      }

      const midState = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="game-host"]') as (HTMLElement & {
          __gv?: { state: () => { ok: number; atk: number; car: { sh: number } } | null };
        }) | null;
        const s = el?.__gv?.state();
        return { ok: s?.ok ?? 0, atk: s?.atk ?? 0, sh: s?.car.sh ?? 0 };
      });
      expect(midState.ok).toBeGreaterThan(0);
      expect(midState.atk).toBeGreaterThanOrEqual(1);

                                       
      await page.keyboard.insertText("sai");
      await page.keyboard.press("Enter");

                                                                                        
      await expect(host.locator("#result")).toBeVisible({ timeout: 30_000 });
      await expect(page.getByText(/Đã lưu kết quả/i)).toBeVisible({ timeout: 10_000 });

                                                              
      await host.locator("#again").click();
      await expect(host.locator("#game")).toBeVisible();
      await expect(host.locator("#hpn")).toHaveText("100");
      await expect(host.locator("#score")).toHaveText("0");
      const resetState = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="game-host"]') as (HTMLElement & {
          __gv?: { state: () => { ok: number; bad: number; score: number; car: { hp: number } } | null };
        }) | null;
        const s = el?.__gv?.state();
        return { ok: s?.ok ?? -1, bad: s?.bad ?? -1, score: s?.score ?? -1, hp: s?.car.hp ?? -1 };
      });
      expect(resetState).toEqual({ ok: 0, bad: 0, score: 0, hp: 100 });
      expect(pageErrors).toEqual([]);
    } finally {
      await session.cleanup();
    }
  });

  test("[5.3] Kỷ lục cả hai trò chơi: khớp số liệu, điểm cao hơn cập nhật, điểm thấp hơn không ghi đè", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Kỷ Lục 5.3" });
    const { page, user } = session;

    try {
                                   
      await seedGameResult(user.id, {
        gameType: "TYPING_DEFENSE",
        difficulty: "EASY",
        level: 1,
        score: 1500,
        accuracy: 95,
        won: true,
      });
                                                                                      
      await seedGameResult(user.id, {
        gameType: "TYPING_DEFENSE",
        difficulty: "EASY",
        level: 1,
        score: 900,
        accuracy: 80,
        won: false,
      });

      await seedGameResult(user.id, {
        gameType: "TYPING_SURVIVAL",
        difficulty: "NORMAL",
        level: 2,
        score: 2200,
        accuracy: 96,
        won: true,
      });
                                        
      await seedGameResult(user.id, {
        gameType: "TYPING_SURVIVAL",
        difficulty: "NORMAL",
        level: 2,
        score: 1100,
        accuracy: 84,
        won: false,
      });

      await page.goto("/games/typing-defense", { waitUntil: "load" });
      await expect(page.getByRole("heading", { name: "Kỷ lục & hành trình" })).toBeVisible();
      await expect(page.locator(".game-panel-stat")).toContainText("1.500");
      await expect(page.locator(".game-panel-stat")).toContainText("1/15 màn vượt qua");
      await expect(page.locator(".game-record.is-easy")).toContainText("1.500");
      await expect(page.locator(".game-history-count")).toContainText("2 lượt");
      await expect(page.locator(".game-table")).toContainText("95%");
      await expect(page.locator(".game-table")).toContainText("Màn 1");

                                                                      
      await seedGameResult(user.id, {
        gameType: "TYPING_DEFENSE",
        difficulty: "EASY",
        level: 1,
        score: 2400,
        accuracy: 99,
        won: true,
      });
      await page.reload({ waitUntil: "load" });
      await expect(page.locator(".game-record.is-easy")).toContainText("2.400");
      await expect(page.locator(".game-history-count")).toContainText("3 lượt");

                                          
      await page.goto("/games/typing-survival", { waitUntil: "load" });
      await expect(page.locator(".game-record.is-normal")).toContainText("2.200");
      await expect(page.locator(".game-record.is-normal")).toContainText("MÀN 2");
      await expect(page.locator(".game-table")).toContainText("96%");

      await seedGameResult(user.id, {
        gameType: "TYPING_SURVIVAL",
        difficulty: "NORMAL",
        level: 2,
        score: 3100,
        accuracy: 98,
        won: true,
      });
      await page.reload({ waitUntil: "load" });
      await expect(page.locator(".game-record.is-normal")).toContainText("3.100");
    } finally {
      await session.cleanup();
    }
  });

  test("[5.4] Bảng xếp hạng: lọc theo trò chơi, màn, độ khó và hiển thị trạng thái trống khi không có kết quả", async ({ browser }) => {
    const sessionA = await createAuthenticatedContext(browser, { displayName: "Cao Thủ Alpha" });
    const sessionB = await createAuthenticatedContext(browser, { displayName: "Cao Thủ Beta" });

    try {
                                                                                 
      await seedGameResult(sessionA.user.id, {
        gameType: "TYPING_DEFENSE",
        difficulty: "NORMAL",
        level: 4,
        score: 28_000,
        accuracy: 98,
        won: true,
      });
      await seedGameResult(sessionA.user.id, {
        gameType: "TYPING_SURVIVAL",
        difficulty: "NORMAL",
        level: 3,
        score: 19_000,
        accuracy: 95,
        won: true,
      });

      await seedGameResult(sessionB.user.id, {
        gameType: "TYPING_DEFENSE",
        difficulty: "NORMAL",
        level: 4,
        score: 24_000,
        accuracy: 96,
        won: true,
      });
      await seedGameResult(sessionB.user.id, {
        gameType: "TYPING_DEFENSE",
        difficulty: "EASY",
        level: 2,
        score: 29_000,
        accuracy: 99,
        won: true,
      });

      const { page } = sessionA;
      await page.goto("/games/typing-defense", { waitUntil: "load" });
      const lb = page.locator(".game-rank-panel");

                                                                                
      await lb.getByRole("tab", { name: "Thường", exact: true }).click();
      await lb.getByLabel("Chọn màn").selectOption("4");
      const rows = lb.locator(".lb-list .lb-row");
      await expect(rows.first()).toContainText("Cao Thủ Alpha");
      await expect(rows.first()).toContainText("28.000");
      await expect(rows.nth(1)).toContainText("Cao Thủ Beta");
      await expect(rows.nth(1)).toContainText("24.000");

                                                                                      
      await lb.getByRole("tab", { name: "Dễ", exact: true }).click();
      await lb.getByLabel("Chọn màn").selectOption("2");
      await expect(lb.locator(".lb-list")).toContainText("Cao Thủ Beta");
      await expect(lb.locator(".lb-list")).not.toContainText("Cao Thủ Alpha");

                                                                                 
      await page.goto("/games/typing-survival", { waitUntil: "load" });
      await lb.getByRole("tab", { name: "Thường", exact: true }).click();
      await lb.getByLabel("Chọn màn").selectOption("3");
      await expect(lb.locator(".lb-list")).toContainText("Cao Thủ Alpha");
      await expect(lb.locator(".lb-list")).toContainText("19.000");

                                                                                 
      await page.goto("/games/typing-defense", { waitUntil: "load" });
      const emptySlot = await findEmptyLeaderboardSlot("TYPING_DEFENSE");
      if (emptySlot) {
        const diffLabel = emptySlot.difficulty === "EASY" ? "Dễ" : emptySlot.difficulty === "NORMAL" ? "Thường" : "Khó";
        await lb.getByRole("tab", { name: diffLabel, exact: true }).click();
        await lb.getByLabel("Chọn màn").selectOption(String(emptySlot.level));
      } else {
        await page.route("**/api/leaderboard?*", (route) =>
          route.fulfill({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ rows: [], totalPlayers: 0, myRank: null }),
          }),
        );
        await lb.getByRole("tab", { name: "Khó", exact: true }).click();
        await lb.getByLabel("Chọn màn").selectOption("5");
      }
      await expect(lb.getByText("Chưa có tài khoản nào ghi điểm")).toBeVisible();
    } finally {
      await sessionA.cleanup();
      await sessionB.cleanup();
    }
  });
});
