"use client";
import { useRef, useState } from "react";
import { api } from "@/lib/client";
import PageHeading from "@/components/PageHeading";

type Theme = "LIGHT" | "DARK" | "SYSTEM";
type SettingsIconName = "profile" | "security" | "appearance" | "data" | "warning" | "edit" | "mail" | "camera" | "sun" | "moon" | "system";

function SettingsIcon({ name }: { name: SettingsIconName }) {
  let shape;
  switch (name) {
    case "profile":
      shape = <><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>;
      break;
    case "security":
      shape = <><path d="M12 3 19 6v5c0 4.5-2.8 8-7 10-4.2-2-7-5.5-7-10V6l7-3Z" /><path d="m9 12 2 2 4-4" /></>;
      break;
    case "appearance":
      shape = <><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" /></>;
      break;
    case "data":
      shape = <><ellipse cx="12" cy="5" rx="7.5" ry="3" /><path d="M4.5 5v7c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V5M4.5 12v7c0 1.7 3.4 3 7.5 3 1.2 0 2.4-.1 3.4-.4" /><path d="m15 17 2 2 4-4" /></>;
      break;
    case "warning":
      shape = <><path d="m12 3 9 16H3l9-16Z" /><path d="M12 9v4m0 3h.01" /></>;
      break;
    case "camera":
      shape = <><path d="M4 8h3l1.5-2h7L17 8h3v11H4V8Z" /><circle cx="12" cy="13" r="3.5" /></>;
      break;
    case "edit":
      shape = <><path d="m14 5 5 5M4 20l4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20Z" /></>;
      break;
    case "mail":
      shape = <><rect x="3.5" y="5" width="17" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>;
      break;
    case "sun":
      shape = <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>;
      break;
    case "moon":
      shape = <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />;
      break;
    case "system":
      shape = <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8m-4-4v4" /></>;
      break;
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shape}</svg>;
}

export default function ProfileClient({ user }: { user: { email: string; displayName: string; avatarUrl: string | null; theme: Theme } }) {
  const [name, setName] = useState(user.displayName);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl ?? "");
  const [theme, setTheme] = useState<Theme>(user.theme);
  const [message, setMessage] = useState<{ section: string; text: string; error?: boolean } | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);
  const [exporting, setExporting] = useState(false);
  const avatarFileInput = useRef<HTMLInputElement>(null);
  const initials = name.trim().split(/\s+/).slice(-2).map((part) => part[0]).join("").toUpperCase() || "U";

  async function selectAvatar(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage({ section: "profile", text: "Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.", error: true });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ section: "profile", text: "Ảnh phải nhỏ hơn 2 MB.", error: true });
      return;
    }

    setMessage(null);
    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      try {
        const scale = Math.min(1, 256 / Math.max(bitmap.width, bitmap.height));
        canvas.width = Math.max(1, Math.round(bitmap.width * scale));
        canvas.height = Math.max(1, Math.round(bitmap.height * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Trình duyệt không thể xử lý ảnh này.");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      } finally {
        bitmap.close();
      }

      let compressed = "";
      for (const quality of [0.82, 0.68, 0.54, 0.4]) {
        const candidate = canvas.toDataURL("image/webp", quality);
        const base64 = candidate.slice(candidate.indexOf(",") + 1);
        if (candidate.startsWith("data:image/webp;base64,") && Math.ceil(base64.length * 3 / 4) <= 250 * 1024) {
          compressed = candidate;
          break;
        }
      }
      if (!compressed) throw new Error("Không thể nén ảnh đủ nhỏ. Vui lòng chọn ảnh khác.");
      setAvatarUrl(compressed);
    } catch (error) {
      setMessage({ section: "profile", text: error instanceof Error ? error.message : "Không thể đọc ảnh đã chọn.", error: true });
    }
  }

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setMessage(null);
    try {
      await api("/api/profile", { method: "PATCH", body: { displayName: name.trim(), avatarUrl: avatarUrl.trim() || null } });
      setMessage({ section: "profile", text: "Đã lưu hồ sơ." });
      window.location.reload();
    } catch (error) {
      setMessage({ section: "profile", text: (error as Error).message, error: true });
      setSavingProfile(false);
    }
  }

  async function changeTheme(value: Theme) {
    if (value === theme || savingTheme) return;
    setSavingTheme(true);
    setMessage(null);
    try {
      await api("/api/profile", { method: "PATCH", body: { theme: value } });
      setTheme(value);
      window.location.reload();
    } catch (error) {
      setMessage({ section: "theme", text: (error as Error).message, error: true });
      setSavingTheme(false);
    }
  }

  async function changePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (savingPassword) return;
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    if (form.get("newPassword") !== form.get("confirmPassword")) {
      setMessage({ section: "password", text: "Mật khẩu mới và xác nhận mật khẩu không khớp.", error: true });
      return;
    }
    setSavingPassword(true);
    setMessage(null);
    try {
      await api("/api/profile/password", { body: { currentPassword: form.get("currentPassword"), newPassword: form.get("newPassword") } });
      formElement.reset();
      setMessage({ section: "password", text: "Đã đổi mật khẩu. Các phiên đăng nhập khác đã bị đăng xuất." });
    } catch (error) {
      setMessage({ section: "password", text: (error as Error).message, error: true });
    } finally {
      setSavingPassword(false);
    }
  }

  async function exportPdf() {
    setExporting(true);
    setMessage(null);
    try {
      const response = await fetch("/api/profile/export", {
        method: "GET",
        credentials: "same-origin",
      });
      if (!response.ok) {
        let errorText = "Không thể xuất tệp PDF.";
        try {
          const payload = (await response.json()) as { error?: { message?: string } };
          if (payload.error?.message) errorText = payload.error.message;
        } catch {
          // Giữ thông báo mặc định khi máy chủ không trả JSON.
        }
        throw new Error(errorText);
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `typing-vn-bao-cao-${new Date().toISOString().slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage({ section: "data", text: "Đã tải báo cáo PDF xuống thiết bị." });
    } catch (error) {
      setMessage({ section: "data", text: (error as Error).message, error: true });
    } finally {
      setExporting(false);
    }
  }

  async function deleteAccount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (deletingAccount) return;
    if (!confirm("Xóa vĩnh viễn tài khoản và toàn bộ dữ liệu luyện tập? Không thể hoàn tác.")) return;
    const password = new FormData(e.currentTarget).get("password");
    setDeletingAccount(true);
    setMessage(null);
    try {
      await api("/api/profile", { method: "DELETE", body: { password } });
      window.location.href = "/register";
    } catch (error) {
      setMessage({ section: "delete", text: (error as Error).message, error: true });
      setDeletingAccount(false);
    }
  }

  const Message = ({ section }: { section: string }) => message?.section === section
    ? <p role={message.error ? "alert" : "status"} className="profile-message" data-error={message.error || undefined}>{message.text}</p>
    : null;

  return (
    <div className="profile-page">
      <PageHeading eyebrow="TÀI KHOẢN" title="Hồ sơ cá nhân" description="Cập nhật thông tin cá nhân và ảnh đại diện của bạn." icon="◉" />

      <div className="profile-layout">
        <div className="profile-settings-list">
          <form id="profile-settings" className="profile-setting-card profile-personal-card" onSubmit={saveProfile}>
            <div className="profile-personal-body">
              <div className="profile-avatar-editor">
                {avatarUrl ? <img src={avatarUrl} alt="Ảnh đại diện" className="profile-large-avatar" /> : <span className="profile-large-avatar profile-large-avatar-fallback">{initials}</span>}
                <input ref={avatarFileInput} className="profile-avatar-file-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.currentTarget.files?.[0]; event.currentTarget.value = ""; void selectAvatar(file); }} />
                <button type="button" className="profile-avatar-camera" aria-label="Chọn ảnh đại diện" onClick={() => avatarFileInput.current?.click()}><SettingsIcon name="camera" /></button>
                <div className="profile-avatar-actions">
                  <button type="button" className="profile-avatar-select" onClick={() => avatarFileInput.current?.click()}>{avatarUrl ? "Đổi ảnh" : "Chọn ảnh"}</button>
                  {avatarUrl && <button type="button" className="profile-avatar-remove" onClick={() => setAvatarUrl("")}>Xóa</button>}
                </div>
                <small className="profile-avatar-help">JPG, PNG hoặc WebP · tối đa 2 MB</small>
              </div>
              <div className="profile-fields">
                <label className="profile-field"><span>Họ và tên</span><input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} required /><i aria-hidden="true"><SettingsIcon name="edit" /></i></label>
                <label className="profile-field is-readonly"><span>Email</span><input value={user.email} readOnly /><i aria-hidden="true"><SettingsIcon name="mail" /></i></label>
                <label className="profile-avatar-url"><span>Hoặc nhập đường dẫn ảnh HTTPS</span><input value={avatarUrl.startsWith("data:") ? "" : avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://example.com/avatar.jpg" /></label>
              </div>
            </div>
            <div className="profile-card-actions"><Message section="profile" /><button className="profile-primary-button" type="submit" disabled={savingProfile}>{savingProfile ? "Đang lưu…" : "Lưu thay đổi"}</button></div>
          </form>

          <div className="profile-settings-grid">
            <section id="security-settings" className="profile-setting-card">
              <div className="profile-card-heading">
                <span className="profile-section-icon is-purple"><SettingsIcon name="security" /></span>
                <div><h2>Bảo mật</h2><p>Cập nhật mật khẩu để bảo vệ tài khoản.</p></div>
              </div>
              <form className="profile-password-form" onSubmit={changePassword}>
                <label>Mật khẩu hiện tại<input name="currentPassword" type="password" className="input" required autoComplete="current-password" placeholder="Nhập mật khẩu hiện tại" /></label>
                <label>Mật khẩu mới<input name="newPassword" type="password" className="input" required minLength={8} autoComplete="new-password" placeholder="Nhập mật khẩu mới" /><small className="profile-password-hint">Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.</small></label>
                <label>Xác nhận mật khẩu mới<input name="confirmPassword" type="password" className="input" required minLength={8} autoComplete="new-password" placeholder="Nhập lại mật khẩu mới" /></label>
                <div className="profile-card-actions"><Message section="password" /><button className="profile-secondary-button" type="submit" disabled={savingPassword}>{savingPassword ? "Đang đổi…" : "Đổi mật khẩu"}</button></div>
              </form>
            </section>

            <section id="appearance-settings" className="profile-setting-card">
              <div className="profile-card-heading">
                <span className="profile-section-icon is-amber"><SettingsIcon name="appearance" /></span>
                <div><h2>Giao diện</h2><p>Chọn giao diện hiển thị của ứng dụng.</p></div>
              </div>
              <div className="profile-theme-options" role="group" aria-label="Chọn giao diện">
                {([
                  ["LIGHT", "sun", "Sáng", "Giao diện sáng, phù hợp khi làm việc ban ngày."],
                  ["DARK", "moon", "Tối", "Giao diện tối, phù hợp khi làm việc ban đêm."],
                  ["SYSTEM", "system", "Hệ thống", "Tự động theo giao diện của thiết bị."],
                ] as const).map(([value, icon, label, description]) => (
                  <button type="button" key={value} className={`profile-theme-option ${theme === value ? "is-selected" : ""}`} aria-pressed={theme === value} disabled={savingTheme} onClick={() => void changeTheme(value)}>
                    <span><SettingsIcon name={icon} /></span><strong>{label}</strong><small>{description}</small>{theme === value && <i aria-label="Đang chọn">✓</i>}
                  </button>
                ))}
              </div>
              <Message section="theme" />
            </section>
          </div>

          <section id="data-settings" className="profile-data-card">
            <div className="profile-data-copy"><span className="profile-section-icon is-mint"><SettingsIcon name="data" /></span><div><h2>Xuất dữ liệu</h2><p>Tải bản sao dữ liệu và kết quả luyện tập về máy · PDF</p></div></div>
            <div className="profile-data-row">
              <Message section="data" />
              <button type="button" className="profile-secondary-button" onClick={() => void exportPdf()} disabled={exporting}>{exporting ? "Đang xuất…" : "Xuất PDF"}</button>
            </div>
          </section>

          <form id="delete-settings" className="profile-setting-card profile-delete-card" onSubmit={deleteAccount}>
            <div className="profile-card-heading">
              <span className="profile-section-icon is-red"><SettingsIcon name="warning" /></span>
              <div><h2>Xóa tài khoản</h2><p>Xóa vĩnh viễn tài khoản và toàn bộ dữ liệu luyện tập</p></div>
            </div>
            <label className="profile-delete-password">Nhập mật khẩu để xác nhận<input name="password" type="password" className="input" required autoComplete="current-password" /></label>
            <div className="profile-card-actions"><Message section="delete" /><button type="submit" className="profile-danger-button" disabled={deletingAccount}>{deletingAccount ? "Đang xóa…" : "Xóa tài khoản"}</button></div>
          </form>
        </div>

      </div>
    </div>
  );
}
