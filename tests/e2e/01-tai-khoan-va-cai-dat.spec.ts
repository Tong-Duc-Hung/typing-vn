import fs from "node:fs";
import { expect, test } from "@playwright/test";
import {
  createAuthenticatedContext,
  createSeededUser,
  deleteUserByEmail,
  deleteUserById,
  prisma,
  seedPracticeResult,
  uniqueEmail,
} from "./db";
import { loginViaUi, registerViaUi, TEST_NEW_PASSWORD, TEST_PASSWORD } from "./helpers";

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

test.describe("1. Tài khoản và cài đặt (1.1 – 1.7)", () => {
  test("[1.1] Đăng ký tài khoản hợp lệ, vào được ứng dụng và giữ phiên khi tải lại", async ({ page }) => {
    const email = uniqueEmail("m1-reg-p1");
    try {
      await page.goto("/");
      await expect(page.getByRole("link", { name: "Đăng ký" }).first()).toBeVisible();
      await registerViaUi(page, { email, displayName: "Người Dùng Đăng Ký" });
      await expect(page).toHaveURL(/\/dashboard/);

      await page.reload({ waitUntil: "load" });
      await expect(page).toHaveURL(/\/dashboard/);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Người Dùng Đăng Ký");
    } finally {
      await deleteUserByEmail(email);
    }
  });

  test("[1.1] Không cho đăng ký khi bỏ trống trường bắt buộc", async ({ page }) => {
    await page.goto("/register", { waitUntil: "load" });
    await page.locator("button.auth-submit").click();
    await expect(page).toHaveURL(/\/register/);
    for (const field of ["displayName", "email", "password", "passwordConfirm"]) {
      const valid = await page.locator(`input[name="${field}"]`).evaluate((el) => (el as HTMLInputElement).checkValidity());
      expect(valid, `${field} phải được yêu cầu`).toBe(false);
    }
  });

  test("[1.1] Không cho đăng ký với email sai định dạng", async ({ page }) => {
    await page.goto("/register", { waitUntil: "load" });
    await page.locator('input[name="displayName"]').fill("Kiểm Thử Email");
    await page.locator('input[name="email"]').fill("khong-phai-email");
    await page.locator('input[name="password"]').fill(TEST_PASSWORD);
    await page.locator('input[name="passwordConfirm"]').fill(TEST_PASSWORD);
    await page.locator("button.auth-submit").click();
    const valid = await page.locator('input[name="email"]').evaluate((el) => (el as HTMLInputElement).checkValidity());
    expect(valid).toBe(false);
    await expect(page).toHaveURL(/\/register/);
  });

  test("[1.1] Hiển thị lỗi khi email không đạt định dạng phía máy chủ", async ({ page }) => {
    await page.goto("/register", { waitUntil: "load" });
    await page.locator('input[name="displayName"]').fill("Kiểm Thử Email");
    await page.locator('input[name="email"]').fill("user@localhost");
    await page.locator('input[name="password"]').fill(TEST_PASSWORD);
    await page.locator('input[name="passwordConfirm"]').fill(TEST_PASSWORD);
    await page.locator("button.auth-submit").click();
    await expect(page.locator(".auth-error")).toContainText(/Email không hợp lệ/i);
  });

  test("[1.1] Không cho đăng ký khi mật khẩu xác nhận không khớp", async ({ page }) => {
    await page.goto("/register", { waitUntil: "load" });
    await page.locator('input[name="displayName"]').fill("Kiểm Thử Mật Khẩu");
    await page.locator('input[name="email"]').fill(uniqueEmail("m1-reg-mismatch"));
    await page.locator('input[name="password"]').fill(TEST_PASSWORD);
    await page.locator('input[name="passwordConfirm"]').fill("KhacMatKhau1!");
    await page.locator("button.auth-submit").click();
    await expect(page.locator(".auth-error")).toContainText(/Mật khẩu xác nhận không khớp/i);
  });

  test("[1.1] Không cho đăng ký với mật khẩu không đạt quy tắc", async ({ page }) => {
    await page.goto("/register", { waitUntil: "load" });
    await page.locator('input[name="displayName"]').fill("Kiểm Thử Mật Khẩu");
    await page.locator('input[name="email"]').fill(uniqueEmail("m1-reg-weak"));
    await page.locator('input[name="password"]').fill("abcdefgh");
    await page.locator('input[name="passwordConfirm"]').fill("abcdefgh");
    await page.locator("button.auth-submit").click();
    await expect(page.locator(".auth-error")).toContainText(/Mật khẩu phải có ít nhất/i);
  });

  test("[1.1] Không cho đăng ký bằng email đã được sử dụng", async ({ page }) => {
    const email = uniqueEmail("m1-reg-dup");
    const seeded = await createSeededUser({ email, displayName: "Đã Tồn Tại" });
    try {
      await page.goto("/register", { waitUntil: "load" });
      await page.locator('input[name="displayName"]').fill("Tài Khoản Trùng");
      await page.locator('input[name="email"]').fill(email);
      await page.locator('input[name="password"]').fill(TEST_PASSWORD);
      await page.locator('input[name="passwordConfirm"]').fill(TEST_PASSWORD);
      await page.locator("button.auth-submit").click();
      await expect(page.locator(".auth-error")).toContainText(/Email này đã được đăng ký/i);
    } finally {
      await deleteUserById(seeded.user.id);
    }
  });

  test("[1.2] Không đăng nhập khi bỏ trống trường bắt buộc", async ({ page }) => {
    await page.goto("/login", { waitUntil: "load" });
    await page.locator("button.auth-submit").click();
    await expect(page).toHaveURL(/\/login/);
    const emailValid = await page.locator('input[name="email"]').evaluate((el) => (el as HTMLInputElement).checkValidity());
    const passwordValid = await page.locator('input[name="password"]').evaluate((el) => (el as HTMLInputElement).checkValidity());
    expect(emailValid).toBe(false);
    expect(passwordValid).toBe(false);
  });

  test("[1.2] Hiển thị lỗi khi đăng nhập bằng mật khẩu sai", async ({ page }) => {
    const email = uniqueEmail("m1-login-wrong");
    const seeded = await createSeededUser({ email, displayName: "Người Dùng Đăng Nhập" });
    try {
      await page.goto("/login", { waitUntil: "load" });
      await page.locator('input[name="email"]').fill(email);
      await page.locator('input[name="password"]').fill("WrongPass9!");
      await page.locator("button.auth-submit").click();
      await expect(page.locator(".auth-error")).toContainText(/Email hoặc mật khẩu không đúng/i);
    } finally {
      await deleteUserById(seeded.user.id);
    }
  });

  test("[1.2] Đăng nhập bằng thông tin hợp lệ", async ({ page }) => {
    const email = uniqueEmail("m1-login-success");
    const seeded = await createSeededUser({ email, displayName: "Người Dùng Đăng Nhập" });
    try {
      await loginViaUi(page, { email, password: TEST_PASSWORD });
      await expect(page).toHaveURL(/\/dashboard/);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Người Dùng Đăng Nhập");
    } finally {
      await deleteUserById(seeded.user.id);
    }
  });

  test("[1.3] Giữ phiên khi tải lại, đăng xuất và chặn truy cập kể cả tải lại hoặc nút Back", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Phiên Đăng Nhập" });
    const { page } = session;

    try {
      await page.goto("/dashboard", { waitUntil: "load" });
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Phiên Đăng Nhập");

                                                 
      await page.reload({ waitUntil: "load" });
      await expect(page).toHaveURL(/\/dashboard/);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Phiên Đăng Nhập");

                  
      await Promise.all([
        page.waitForURL((url) => url.pathname === "/" || url.pathname === "/login"),
        page.getByRole("button", { name: /Đăng xuất/i }).click(),
      ]);

                                                                      
      await page.goBack({ waitUntil: "load" });
      await expect(page).toHaveURL(/\/login/);

                                                                        
      for (const privatePath of ["/dashboard", "/profile", "/roadmap", "/stats", "/history"]) {
        await page.goto(privatePath, { waitUntil: "load" });
        await expect(page).toHaveURL(/\/login/);
      }

                                                         
      await page.reload({ waitUntil: "load" });
      await expect(page).toHaveURL(/\/login/);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.4] Từ chối đổi mật khẩu khi mật khẩu xác nhận không khớp", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/profile", { waitUntil: "load" });
      await session.page.locator('input[name="currentPassword"]').fill(TEST_PASSWORD);
      await session.page.locator('input[name="newPassword"]').fill(TEST_NEW_PASSWORD);
      await session.page.locator('input[name="confirmPassword"]').fill("KhongKhop1!");
      await session.page.getByRole("button", { name: "Đổi mật khẩu" }).click();
      await expect(session.page.locator('.profile-message[data-error="true"]')).toContainText(/không khớp/i);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.4] Từ chối đổi mật khẩu khi mật khẩu hiện tại sai", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/profile", { waitUntil: "load" });
      await session.page.locator('input[name="currentPassword"]').fill("WrongPass9!");
      await session.page.locator('input[name="newPassword"]').fill(TEST_NEW_PASSWORD);
      await session.page.locator('input[name="confirmPassword"]').fill(TEST_NEW_PASSWORD);
      await session.page.getByRole("button", { name: "Đổi mật khẩu" }).click();
      await expect(session.page.locator('.profile-message[data-error="true"]')).toContainText(/Mật khẩu hiện tại không đúng/i);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.4] Đổi mật khẩu thành công và đăng nhập lại bằng mật khẩu mới", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    const { page, user } = session;
    try {
      await page.goto("/profile", { waitUntil: "load" });
      await page.locator('input[name="currentPassword"]').fill(TEST_PASSWORD);
      await page.locator('input[name="newPassword"]').fill(TEST_NEW_PASSWORD);
      await page.locator('input[name="confirmPassword"]').fill(TEST_NEW_PASSWORD);
      await page.getByRole("button", { name: "Đổi mật khẩu" }).click();
      await expect(page.getByText(/Đã đổi mật khẩu/i)).toBeVisible();

      await page.getByRole("button", { name: /Đăng xuất/i }).click();
      await expect(page).toHaveURL(/\/(?:login)?$/);
      await page.goto("/login", { waitUntil: "load" });
      await page.locator('input[name="email"]').fill(user.email);
      await page.locator('input[name="password"]').fill(TEST_PASSWORD);
      await page.locator("button.auth-submit").click();
      await expect(page.locator(".auth-error")).toContainText(/Email hoặc mật khẩu không đúng/i);

      await loginViaUi(page, { email: user.email, password: TEST_NEW_PASSWORD });
      await expect(page).toHaveURL(/\/dashboard/);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.5] Hủy xác nhận xóa thì tài khoản và dữ liệu vẫn còn", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Tài Khoản Chưa Xóa" });
    const { page, user } = session;
    try {
      await seedPracticeResult(user.id, {
        mode: "CUSTOM_TEXT",
        content: "dữ liệu vẫn được giữ lại",
        wpm: 35,
        accuracy: 100,
        errorCount: 0,
      });
      await page.goto("/profile", { waitUntil: "load" });
      await page.locator('#delete-settings input[name="password"]').fill(TEST_PASSWORD);
      page.once("dialog", (dialog) => dialog.dismiss());
      await page.getByRole("button", { name: "Xóa tài khoản" }).click();
      await expect(page).toHaveURL(/\/profile/);
      await page.goto("/history?type=practice", { waitUntil: "load" });
      await expect(page.getByRole("row", { name: /Văn bản tùy chọn/i })).toBeVisible();
      expect(await prisma.user.count({ where: { id: user.id } })).toBe(1);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.5] Từ chối xóa tài khoản khi mật khẩu xác nhận sai", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/profile", { waitUntil: "load" });
      await session.page.locator('#delete-settings input[name="password"]').fill("WrongPass9!");
      session.page.once("dialog", (dialog) => dialog.accept());
      await session.page.getByRole("button", { name: "Xóa tài khoản" }).click();
      await expect(session.page.locator('.profile-message[data-error="true"]')).toContainText(/Mật khẩu không đúng/i);
      await expect(session.page).toHaveURL(/\/profile/);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.5] Xác nhận xóa thì tài khoản và dữ liệu liên quan bị xóa", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Tài Khoản Cần Xóa" });
    const { page, user } = session;
    try {
      await seedPracticeResult(user.id, {
        mode: "CUSTOM_TEXT",
        content: "dữ liệu sẽ bị xóa theo tài khoản",
        wpm: 35,
        accuracy: 100,
        errorCount: 0,
      });
      await page.goto("/profile", { waitUntil: "load" });
      await page.locator('#delete-settings input[name="password"]').fill(TEST_PASSWORD);
      page.once("dialog", (dialog) => dialog.accept());
      await Promise.all([
        page.waitForURL("**/register"),
        page.getByRole("button", { name: "Xóa tài khoản" }).click(),
      ]);
      await page.goto("/dashboard", { waitUntil: "load" });
      await expect(page).toHaveURL(/\/login/);
      expect(await prisma.user.count({ where: { id: user.id } })).toBe(0);
      expect(await prisma.practiceResult.count({ where: { userId: user.id } })).toBe(0);

      const loginResponse = await page.request.post("/api/auth/login", {
        data: { email: user.email, password: TEST_PASSWORD },
      });
      expect(loginResponse.status()).toBe(401);
      expect(await loginResponse.json()).toMatchObject({
        error: { message: "Email hoặc mật khẩu không đúng" },
      });

      await page.goto("/login", { waitUntil: "load" });
      await page.locator('input[name="email"]').fill(user.email);
      await page.locator('input[name="password"]').fill(TEST_PASSWORD);
      const uiLoginResponsePromise = page.waitForResponse((response) =>
        response.url().endsWith("/api/auth/login") &&
        response.request().method() === "POST",
      );
      await page.locator("button.auth-submit").click();
      const uiLoginResponse = await uiLoginResponsePromise;
      expect(uiLoginResponse.status()).toBe(401);
      await expect(page.locator(".auth-error")).toContainText(/Email hoặc mật khẩu không đúng/i);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.6] Từ chối ảnh đại diện không phải JPG, PNG hoặc WebP", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/profile", { waitUntil: "load" });
      await session.page.locator("input.profile-avatar-file-input").setInputFiles({
        name: "not-an-image.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("hello"),
      });
      await expect(session.page.locator('.profile-message[data-error="true"]')).toContainText(/Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP/i);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.6] Từ chối ảnh đại diện vượt quá 2 MB", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/profile", { waitUntil: "load" });
      await session.page.locator("input.profile-avatar-file-input").setInputFiles({
        name: "too-big.png",
        mimeType: "image/png",
        buffer: Buffer.alloc(2 * 1024 * 1024 + 64, 1),
      });
      await expect(session.page.locator('.profile-message[data-error="true"]')).toContainText(/nhỏ hơn 2 MB/i);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.6] Chỉ chấp nhận URL ảnh dùng HTTPS", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/profile", { waitUntil: "load" });
      await session.page.getByLabel(/đường dẫn ảnh HTTPS/i).fill("http://example.com/avatar.png");
      await session.page.getByRole("button", { name: "Lưu thay đổi" }).click();
      await expect(session.page.locator('.profile-message[data-error="true"]')).toContainText(/Chỉ chấp nhận đường dẫn https/i);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.6] Lưu tên hiển thị và ảnh đại diện hợp lệ", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, { displayName: "Hồ Sơ Ban Đầu" });
    try {
      const { page } = session;
      await page.goto("/profile", { waitUntil: "load" });
      await page.locator("input.profile-avatar-file-input").setInputFiles({
        name: "avatar.png",
        mimeType: "image/png",
        buffer: TINY_PNG,
      });
      await expect(page.locator("img.profile-large-avatar")).toBeVisible();
      await page.getByLabel("Họ và tên").fill("Hồ Sơ Đã Cập Nhật");
      await Promise.all([
        page.waitForNavigation({ waitUntil: "load" }),
        page.getByRole("button", { name: "Lưu thay đổi" }).click(),
      ]);
      await expect(page.getByLabel("Họ và tên")).toHaveValue("Hồ Sơ Đã Cập Nhật");
      await expect(page.locator("img.profile-large-avatar")).toBeVisible();
    } finally {
      await session.cleanup();
    }
  });

  test("[1.6] Xóa ảnh đại diện và lưu thay đổi", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      const { page } = session;
      await page.goto("/profile", { waitUntil: "load" });
      await page.locator("input.profile-avatar-file-input").setInputFiles({
        name: "avatar.png",
        mimeType: "image/png",
        buffer: TINY_PNG,
      });
      await page.locator("button.profile-avatar-remove").click();
      await expect(page.locator("span.profile-large-avatar-fallback")).toBeVisible();
      await Promise.all([
        page.waitForNavigation({ waitUntil: "load" }),
        page.getByRole("button", { name: "Lưu thay đổi" }).click(),
      ]);
      await expect(page.locator("span.profile-large-avatar-fallback")).toBeVisible();
      await expect(page.locator("img.profile-large-avatar")).toHaveCount(0);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.6] Tải xuống báo cáo PDF hợp lệ", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser);
    try {
      await session.page.goto("/profile", { waitUntil: "load" });
      const [download] = await Promise.all([
        session.page.waitForEvent("download"),
        session.page.getByRole("button", { name: "Xuất PDF" }).click(),
      ]);
      expect(download.suggestedFilename()).toMatch(/^typing-vn-bao-cao-\d{4}-\d{2}-\d{2}\.pdf$/);
      const filePath = await download.path();
      expect(filePath).toBeTruthy();
      const pdfBytes = fs.readFileSync(filePath!);
      expect(pdfBytes.subarray(0, 5).toString("ascii")).toBe("%PDF-");
      expect(pdfBytes.length).toBeGreaterThan(1000);
    } finally {
      await session.cleanup();
    }
  });

  test("[1.7] Chọn giao diện Sáng, Tối, Hệ thống, tải lại giữ nguyên và theo chế độ thiết bị", async ({ browser }) => {
    const session = await createAuthenticatedContext(browser, {
      displayName: "Giao Diện M1",
      theme: "SYSTEM",
      colorScheme: "dark",
    });
    const { page } = session;

    try {
      await page.goto("/profile", { waitUntil: "load" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", "system");

                                    
      await Promise.all([
        page.waitForNavigation({ waitUntil: "load" }),
        page.getByRole("button", { name: /Tối/i }).click(),
      ]);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await page.reload({ waitUntil: "load" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(darkBg).toBe("rgb(13, 21, 48)");

                                      
      await Promise.all([
        page.waitForNavigation({ waitUntil: "load" }),
        page.getByRole("button", { name: /Sáng/i }).click(),
      ]);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await page.reload({ waitUntil: "load" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(lightBg).toBe("rgb(246, 248, 252)");

                                                                     
      await Promise.all([
        page.waitForNavigation({ waitUntil: "load" }),
        page.getByRole("button", { name: /Hệ thống/i }).click(),
      ]);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "system");
      await page.reload({ waitUntil: "load" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", "system");

      await page.emulateMedia({ colorScheme: "light" });
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(246, 248, 252)");

      await page.emulateMedia({ colorScheme: "dark" });
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(13, 21, 48)");
    } finally {
      await session.cleanup();
    }
  });
});
