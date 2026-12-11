import { expect, type Page } from "@playwright/test";
import { uniqueEmail } from "./db";

export { uniqueEmail };
export const TEST_PASSWORD = "Test1234!";
export const TEST_NEW_PASSWORD = "Test5678!";

export async function registerViaUi(
  page: Page,
  opts: { email: string; password?: string; displayName?: string },
) {
  const password = opts.password ?? TEST_PASSWORD;
  const displayName = opts.displayName ?? "Playwright E2E";
  await page.goto("/register");
  await page.locator('input[name="displayName"]').fill(displayName);
  await page.locator('input[name="email"]').fill(opts.email);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('input[name="passwordConfirm"]').fill(password);
  await Promise.all([
    page.waitForURL("**/dashboard"),
    page.locator("button.auth-submit").click(),
  ]);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(displayName);
}

export async function loginViaUi(page: Page, opts: { email: string; password?: string }) {
  const password = opts.password ?? TEST_PASSWORD;
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(opts.email);
  await page.locator('input[name="password"]').fill(password);
  await Promise.all([
    page.waitForURL("**/dashboard"),
    page.locator("button.auth-submit").click(),
  ]);
}

export async function deleteAccountIfLoggedIn(page: Page, password = TEST_PASSWORD) {
  const currentUrl = page.url();
  if (!currentUrl.startsWith("http")) return;
  const origin = new URL(currentUrl).origin;
  const res = await page.request.delete("/api/profile", {
    headers: { Origin: origin, "Content-Type": "application/json" },
    data: { password },
  });
  if (res.status() !== 200 && res.status() !== 401) {
    throw new Error(`Dọn tài khoản test thất bại: HTTP ${res.status()} - ${await res.text()}`);
  }
}

export interface TypeWordsOptions {
  wordDelayMs?: number;
  targetWpm?: number;
  maxWords?: number;
  pressEnterAtEnd?: boolean;
                                                                         
  stopBeforeTimerEndsMs?: number;
                                                                             
  replacements?: Record<number, string>;
}

   
                                                                                 
                                                                                                                
   
export async function typeAllPromptWords(page: Page, opts: TypeWordsOptions = {}) {
  const wordDelayMs = opts.wordDelayMs ?? 120;
  const targetWpm = opts.targetWpm;
  const maxWords = opts.maxWords ?? 2_000;
  const pressEnterAtEnd = opts.pressEnterAtEnd ?? true;
  const stopBeforeTimerEndsMs = opts.stopBeforeTimerEndsMs ?? 0;
  const replacements = opts.replacements ?? {};

  if (targetWpm !== undefined && (!Number.isFinite(targetWpm) || targetWpm <= 0)) {
    throw new Error("targetWpm phải là số dương.");
  }

  const input = page.getByLabel("Ô nhập văn bản");
  await input.waitFor({ state: "visible" });
  await input.click();

  const isArc = (await page.locator(".typing-word-arc").count()) > 0;
  const currentWord = page.locator('.typing-reference-card [aria-current="true"]');
  const result = page.locator(".rp-bento, .ex-res-bento, .ex-fatal");
  const confirmation = page.getByRole("alertdialog", { name: "Xác nhận chốt bài" });
  const isFinished = async () =>
    (await result.isVisible().catch(() => false)) ||
    (await confirmation.isVisible().catch(() => false)) ||
    (await input.isDisabled().catch(() => false));
  const paceStartedAt = Date.now();
  let pacedChars = 0;

  for (let i = 0; i < maxWords; i += 1) {
    if (await isFinished()) break;
    if (stopBeforeTimerEndsMs > 0) {
      const timer = page.getByRole("timer", { name: "Thời gian còn lại" }).locator("strong");
      if (await timer.count()) {
        const clock = (await timer.textContent())?.trim().match(/^(\d+):(\d{2})$/);
        if (clock) {
          const remainingMs = (Number(clock[1]) * 60 + Number(clock[2])) * 1_000;
          if (remainingMs <= stopBeforeTimerEndsMs) break;
        }
      }
    }
                                                                                           
                                                                                           
    if (!(await currentWord.count())) {
      await expect(currentWord).toHaveCount(1, { timeout: 3_000 }).catch(async () => {
        if (!(await isFinished())) throw new Error("Không tìm thấy từ hiện tại khi đang gõ bài.");
      });
      if (await isFinished()) break;
    }
    const rawWord = (await currentWord.first().textContent())?.trim() ?? "";
    if (!rawWord) throw new Error(`Không đọc được từ cần gõ ở vị trí ${i + 1}.`);

    const toType = Object.prototype.hasOwnProperty.call(replacements, i) ? replacements[i] : rawWord;
    const isReplacement = toType !== rawWord;

                                                                                       
    const sepAfter = isArc
      ? " "
      : await currentWord.first().evaluate((el) => el.parentElement?.childNodes[1]?.textContent ?? "");

    await page.keyboard.insertText(toType);
    if (targetWpm === undefined && wordDelayMs > 0) await page.waitForTimeout(wordDelayMs);

    if (isArc) {
                                                                             
      if (isReplacement) {
        const draftLen = await input.evaluate((el) => (el as HTMLTextAreaElement).value.length);
        if (draftLen > 0) {
          await page.keyboard.press("Space");
        }
      }
      if (targetWpm === undefined && wordDelayMs > 0) await page.waitForTimeout(wordDelayMs);
    } else {
      if (sepAfter.includes("\n")) {
        const newlineCount = (sepAfter.match(/\n/g) ?? []).length;
        for (let k = 0; k < newlineCount; k += 1) {
          await page.keyboard.press("Enter");
        }
      } else {
        await page.keyboard.press("Space");
      }
      if (targetWpm === undefined && wordDelayMs > 0) await page.waitForTimeout(wordDelayMs);
    }

    if (targetWpm !== undefined) {
      const separator = isArc ? " " : (sepAfter || " ");
      pacedChars += Array.from(toType).length + (isArc ? 0 : Array.from(separator).length);
      const targetElapsedMs = (pacedChars * 60_000) / (5 * targetWpm);
      const remainingMs = targetElapsedMs - (Date.now() - paceStartedAt);
      if (remainingMs > 0) await page.waitForTimeout(remainingMs);
    }
  }

                                                                                
  await page.waitForTimeout(450);
  if (await confirmation.isVisible().catch(() => false)) {
    await confirmation.getByRole("button", { name: "Chốt bài" }).click();
  } else if (pressEnterAtEnd) {
    if (!(await isFinished()) && (await input.isVisible().catch(() => false))) {
      await page.keyboard.press("Enter").catch(() => undefined);
    }
  }
}
