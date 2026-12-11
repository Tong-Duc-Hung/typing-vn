import Link from "next/link";
import { redirect } from "next/navigation";
import { LEVELS, TOTAL_EXERCISES } from "@/curriculum/spec";
import { getUserOrNull } from "@/server/http";

const GUEST = [
  "Kiểm tra tốc độ gõ từ và gõ văn bản theo 6 cấp bậc",
  "Xem ngay WPM, độ chính xác và số lỗi",
  "Không cần email hay mật khẩu",
];

const MEMBER = [
  `Lộ trình ${LEVELS.length} cấp, ${TOTAL_EXERCISES} bài nhỏ và ${LEVELS.length} bài tổng kết, chấm sao và mở khóa từng cấp`,
  "Luyện tự do với văn bản tùy chọn hoặc tệp TXT, DOCX, PDF; ôn tập từ hay gõ sai",
  "Xem thống kê tốc độ, độ chính xác và tiến bộ theo thời gian",
  "Chơi Typing Defense, Typing Survival và xem bảng xếp hạng",
  "Lưu lịch sử luyện tập và tùy chỉnh giao diện sáng, tối hoặc theo hệ thống",
];

const LEVEL_ICONS = [
  <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 9h.01M10 9h.01M13 9h.01M16 9h.01M7 12h.01M10 12h.01M13 12h.01M16 12h.01M8 15h8" /></>,
  <><path d="M8 11V5a2 2 0 0 1 4 0v5-2a2 2 0 0 1 4 0v3-1a2 2 0 0 1 4 0v5a6 6 0 0 1-6 6h-2a6 6 0 0 1-5-3l-3-4a2 2 0 0 1 3-2l1 1" /></>,
  <><path d="M5 6h14M5 10h14M5 14h10M5 18h8" /></>,
  <><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6a7.5 7.5 0 1 1 17-3.5Z" /><path d="M8 10h8M8 14h5" /></>,
  <><path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M9 13h7M9 17h7" /></>,
  <><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" /><path d="m9.5 12 1.7 1.7 3.5-3.5" /></>,
] as const;

const KEY_ROWS = [
  [["~"], ["1"], ["2"], ["3"], ["4"], ["5"], ["6"], ["7"], ["8"], ["9"], ["0"], ["-", "keycap-symbol"], ["=", "keycap-symbol"], ["⌫", "keycap-wide"]],
  [["Tab", "keycap-modifier"], ["Q"], ["W"], ["E"], ["R"], ["T"], ["Y"], ["U"], ["I"], ["O"], ["P"], ["["], ["]"], ["\\", "keycap-symbol"]],
  [["Caps", "keycap-modifier"], ["A"], ["S"], ["D"], ["F"], ["G"], ["H"], ["J"], ["K"], ["L"], [";"], ["'"], ["Enter", "keycap-wide"]],
  [["Shift", "keycap-wide"], ["Z"], ["X"], ["C"], ["V"], ["B"], ["N"], ["M"], [","], ["."], ["/"], ["Shift", "keycap-wide"]],
  [["Ctrl", "keycap-modifier"], ["Win", "keycap-modifier"], ["Alt", "keycap-modifier"], ["", "keycap-space"], ["Alt", "keycap-modifier"], ["Menu", "keycap-modifier"], ["Ctrl", "keycap-modifier"]],
] as const;

export default async function Home() {
  if (await getUserOrNull()) redirect("/dashboard");

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-container home-hero-grid">
          <div className="home-copy">
            <h1>
              <span className="home-title-primary">Luyện gõ phím Tiếng Việt</span>
              <span> Cải thiện tốc độ và độ chính xác</span>
            </h1>
            <p className="home-intro">
              Học từ những phím đầu tiên đến văn bản dài theo lộ trình có hệ thống. Chưa muốn đăng ký? Bạn có thể thử đo tốc độ gõ ngay bây giờ.
            </p>
            <div className="home-actions">
              <Link href="/speed-test" className="home-button home-button-primary">
                <span aria-hidden="true">ϟ</span> Thử kiểm tra tốc độ <span aria-hidden="true">→</span>
              </Link>
              <Link href="/register" className="home-button home-button-secondary">
                <span aria-hidden="true">♙</span> Tạo tài khoản miễn phí
              </Link>
            </div>
            <p className="home-login">
              Đã có tài khoản? <Link href="/login">Đăng nhập</Link>
            </p>
            <div className="home-benefits" aria-label="Điểm nổi bật">
              <span><b aria-hidden="true">▥</b> Hoàn toàn miễn phí</span>
              <span><b aria-hidden="true">♢</b> Tiếng Việt có dấu</span>
              <span><b aria-hidden="true">♥</b> Phù hợp mọi trình độ</span>
            </div>
          </div>

          <div className="typing-preview" aria-label="Minh họa giao diện luyện gõ">
            <div className="preview-header">
              <div className="preview-header-stats">
                <div className="preview-header-stat preview-wpm"><span className="header-stat-icon mint" aria-hidden="true">⌁</span><span><small>WPM</small><strong>72 <small>từ/phút</small></strong></span></div>
                <div className="preview-header-stat"><span className="header-stat-icon blue" aria-hidden="true">◷</span><span><small>Thời gian còn lại</small><strong>00:45</strong></span></div>
                <div className="preview-header-stat"><span className="header-stat-icon mint" aria-hidden="true">▥</span><span><small>Tiến độ</small><strong>12 / 24</strong></span></div>
              </div>
            </div>
            <div className="preview-text">
              <p><span>Luyện mỗi ngày,</span> gõ chính xác, nhanh hơn.<i aria-hidden="true" /></p>
              <div className="preview-progress"><span /></div>
              <small>12 / 24</small>
            </div>
            <div className="keyboard-chassis" aria-hidden="true">
              <div className="preview-keyboard">
                {KEY_ROWS.map((row, rowIndex) => (
                  <div className={`keyboard-row keyboard-row-${rowIndex + 1}`} key={rowIndex}>
                    {row.map(([key, modifier = ""], keyIndex) => (
                      <span
                        className={`keycap ${modifier} ${key === "F" || key === "J" ? "keycap-active" : ""}`}
                        key={`${rowIndex}-${keyIndex}`}
                      >
                        {key}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="home-container home-choices" aria-labelledby="who">
        <div className="home-section-heading">
          <h2 id="who">Dùng thử ngay hoặc đăng ký để trải nghiệm đầy đủ</h2>
          <p>Phù hợp cho mọi đối tượng, từ người mới bắt đầu đến người muốn nâng cao tốc độ.</p>
        </div>
        <div className="choice-grid">
          <article className="choice-card">
            <div className="choice-heading">
              <span className="choice-avatar guest-avatar" aria-hidden="true">♟</span>
              <div><h3>Khách (không cần đăng nhập)</h3><p>Dùng thử nhanh, không cần tạo tài khoản.</p></div>
            </div>
            <ul>
              {GUEST.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}
              <li className="choice-muted"><span aria-hidden="true">×</span>Kết quả không được lưu lại</li>
            </ul>
            <Link href="/speed-test" className="home-button home-button-card home-button-secondary">
              <span aria-hidden="true">ϟ</span> Kiểm tra tốc độ ngay
            </Link>
          </article>

          <article className="choice-card choice-card-featured">
            <div className="choice-heading">
              <span className="choice-avatar member-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
                  <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
                  <path d="m17.5 8.5 1.5 1.5 3-3" />
                </svg>
              </span>
              <div><h3>Thành viên (đăng ký miễn phí)</h3><p>Trải nghiệm đầy đủ tính năng, lưu tiến trình học.</p></div>
            </div>
            <ul>
              {MEMBER.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}
            </ul>
            <div className="choice-actions">
              <Link href="/register" className="home-button home-button-primary"><span aria-hidden="true">♙</span> Đăng ký miễn phí <span aria-hidden="true">→</span></Link>
              <Link href="/login" className="home-button home-button-secondary"><span aria-hidden="true">↪</span> Đăng nhập</Link>
            </div>
          </article>
        </div>
      </section>

      <section className="home-roadmap" aria-labelledby="path">
        <div className="home-container">
          <div className="roadmap-heading">
            <div>
              <h2 id="path">Lộ trình 6 cấp độ</h2>
              <p>Học gõ phím tiếng Việt từ cơ bản đến nâng cao với lộ trình bài bản, rõ ràng.</p>
            </div>
            <Link href="/register" className="roadmap-link">Xem chi tiết lộ trình <span aria-hidden="true">→</span></Link>
          </div>
          <ol className="roadmap-grid">
            {LEVELS.map((level, index) => (
              <li className={`roadmap-card roadmap-card-${index + 1}`} key={level.name}>
                <span className="roadmap-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="roadmap-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
                    {LEVEL_ICONS[index]}
                  </svg>
                </span>
                <span className="roadmap-content">
                  <strong>{level.name}</strong>
                  <span>{level.description}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
