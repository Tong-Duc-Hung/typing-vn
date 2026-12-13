"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { LEVELS, TOTAL_EXERCISES } from "@/curriculum/spec";
import { api } from "@/lib/client";

const FALLING_LETTERS = Array.from({ length: 34 }, (_, index) => ({
  char: String.fromCharCode(index % 2 ? 65 + (index * 7) % 26 : 97 + (index * 11) % 26),
  left: `${(index * 29) % 100}%`,
  delay: `${-((index * 0.67) % 10)}s`,
  duration: `${8 + (index % 7)}s`,
  size: `${12 + (index % 4) * 2}px`,
  drift: `${-18 + (index % 7) * 6}px`,
}));

function FallingLetters() {
  return (
    <div className="falling-letters" aria-hidden="true">
      {FALLING_LETTERS.map((letter, index) => (
        <span
          key={index}
          style={{
            left: letter.left,
            animationDelay: letter.delay,
            animationDuration: letter.duration,
            fontSize: letter.size,
            "--fall-drift": letter.drift,
          } as CSSProperties}
        >
          {letter.char}
        </span>
      ))}
    </div>
  );
}

function PasswordField({
  name,
  label,
  placeholder,
  autoComplete,
  minLength,
  hint,
}: {
  name: string;
  label: string;
  placeholder: string;
  autoComplete: string;
  minLength: number;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="auth-field">{label}
      <span className="auth-password-input">
        <input
          className="input"
          name={name}
          type={visible ? "text" : "password"}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="auth-password-toggle"
          aria-label={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          {visible ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
              <circle cx="12" cy="12" r="2.5" />
              <path d="m4 4 16 16" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          )}
        </button>
      </span>
      {hint && <span className="auth-password-hint">{hint}</span>}
    </label>
  );
}

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const reg = mode === "register";
  return (
    <div className={`auth-layout ${reg ? "auth-layout-register" : "auth-layout-login"}`}>
      <section className="auth-intro" aria-label="Giới thiệu Luyện gõ phím Tiếng Việt">
        <FallingLetters />
        <Link href="/" className="auth-back-link">← Về trang giới thiệu</Link>
        <div className="auth-brand-row">
          <Link href="/" className="auth-brand">
            <span className="auth-brand-mark" aria-hidden="true">
              <Image src="/image/icon.png" alt="" width={50} height={50} />
            </span>
            <span>Luyện gõ phím Tiếng Việt</span>
          </Link>
        </div>
        <div className="auth-intro-copy">
          <span className="auth-eyebrow">LUYỆN TẬP MỖI NGÀY · TIẾN BỘ MỖI PHÚT</span>
          <h2>{reg ? "Bắt đầu hành trình gõ phím của bạn." : "Chào mừng bạn quay trở lại."}</h2>
          <p>
            {reg
              ? "Tạo tài khoản miễn phí để lưu tiến độ, luyện tập có mục tiêu và từng bước gõ tiếng Việt nhanh, chính xác hơn."
              : "Đăng nhập để mở lại lộ trình của bạn, xem tiến bộ đã lưu và tiếp tục rèn tốc độ gõ tiếng Việt."}
          </p>
          <ul className="auth-benefits">
            <li><span aria-hidden="true">✓</span><strong>{LEVELS.length} cấp độ · {TOTAL_EXERCISES} bài nhỏ</strong><small>Học từ làm quen bàn phím đến văn bản nâng cao, kèm {LEVELS.length} bài tổng kết.</small></li>
            <li><span aria-hidden="true">✓</span><strong>Luyện tập tự do</strong><small>Nhập văn bản tự chọn hoặc tải TXT, DOCX, PDF; ôn lại các từ hay gõ sai.</small></li>
            <li><span aria-hidden="true">✓</span><strong>Kiểm tra tốc độ</strong><small>6 cấp bậc cho Gõ từ (30 / 60 / 90 giây) và Gõ văn bản (2 / 3 / 4 phút).</small></li>
            <li><span aria-hidden="true">✓</span><strong>Game luyện phản xạ</strong><small>Phòng thủ thành và Lái xe vượt ải, mỗi trò chơi 3 mức độ và 5 màn.</small></li>
            <li><span aria-hidden="true">✓</span><strong>Thống kê tiến bộ</strong><small>Lưu lịch sử, theo dõi tốc độ, độ chính xác, sao và bảng xếp hạng.</small></li>
          </ul>
        </div>
        <div className="auth-promise">
          <span className="auth-promise-line" aria-hidden="true" />
          <p>Gõ nhanh hơn. Chính xác hơn. Tự tin hơn.</p>
          <small>Một vài phút luyện tập mỗi ngày tạo nên khác biệt lớn.</small>
        </div>
      </section>

      <section className="auth-panel">
        <form
          className="auth-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setErr("");
            setBusy(true);
            const f = new FormData(e.currentTarget);
            const password = String(f.get("password") ?? "");
            const passwordConfirm = String(f.get("passwordConfirm") ?? "");
            if (reg && password !== passwordConfirm) {
              setErr("Mật khẩu xác nhận không khớp");
              setBusy(false);
              return;
            }
            try {
              await api(`/api/auth/${mode}`, { body: { email: f.get("email"), password, ...(reg && { passwordConfirm, displayName: f.get("displayName") }) } });
              window.location.href = "/dashboard";
            } catch (x) {
              setErr((x as Error).message);
              setBusy(false);
            }
          }}
        >
          <header className="auth-form-heading">
            <h1>{reg ? "Tạo tài khoản" : "Chào mừng trở lại"}</h1>
            <p>{reg ? "Đăng ký miễn phí để bắt đầu hành trình luyện gõ." : "Đăng nhập để tiếp tục hành trình luyện gõ của bạn."}</p>
          </header>
          <div className="auth-form-fields">
            {reg && (
              <label className="auth-field">Tên hiển thị
                <input className="input" name="displayName" required maxLength={50} autoComplete="nickname" placeholder="Tên bạn muốn mọi người thấy" />
              </label>
            )}
            <label className="auth-field">Email
              <input className="input" name="email" type="email" required autoComplete="email" placeholder="Nhập email của bạn" />
            </label>
            <PasswordField
              name="password"
              label="Mật khẩu"
              minLength={reg ? 8 : 1}
              autoComplete={reg ? "new-password" : "current-password"}
              placeholder={reg ? "Tạo mật khẩu (tối thiểu 8 ký tự)" : "Nhập mật khẩu"}
              hint={reg ? "8+ ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt." : undefined}
            />
            {reg && (
              <PasswordField
                name="passwordConfirm"
                label="Xác nhận mật khẩu"
                minLength={8}
                autoComplete="new-password"
                placeholder="Nhập lại mật khẩu"
              />
            )}
          </div>
          {err && <p role="alert" className="auth-error">{err}</p>}
          <button className="auth-submit" disabled={busy}>
            {busy ? "Đang xử lý..." : reg ? "Tạo tài khoản miễn phí" : "Đăng nhập"}
            <span aria-hidden="true">→</span>
          </button>
          <p className="auth-switch">
            {reg ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
            <Link href={reg ? "/login" : "/register"}>{reg ? "Đăng nhập" : "Đăng ký miễn phí"}</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
