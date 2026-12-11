import Link from "next/link";
import { notFound } from "next/navigation";
import HistoryReviewDetails from "@/app/history/HistoryReviewDetails";
import { requirePageUser } from "@/features/auth/server/page-session";
import { ERROR_CODE_LABELS } from "@/features/curriculum/server/error-history";
import { getExercise } from "@/curriculum/loader";
import {
  getUnifiedHistory,
  HISTORY_CATEGORIES,
  type HistoryCategory,
  type HistoryEntry,
} from "@/features/results/server/history";
import {
  isRange,
  isValidCustomDateRange,
  rangeDateValues,
  type Range,
} from "@/features/stats/server/service";
import "./history.css";

type SearchParams = { page?: string; type?: string; range?: string; from?: string; to?: string };

const CATEGORY_LABELS: Record<HistoryCategory, string> = {
  all: "Tất cả",
  roadmap: "Lộ trình luyện",
  speed: "Kiểm tra tốc độ",
  practice: "Luyện tập tự do",
};

const SPEED_LABELS: Record<string, string> = {
  TIMED_30: "Kiểm tra gõ từ · 30 giây",
  TIMED_60: "Kiểm tra gõ từ",
  TIMED_120: "Kiểm tra gõ từ · 120 giây",
  FIXED_SHORT: "Kiểm tra gõ văn bản · Đoạn ngắn",
  FIXED_MEDIUM: "Kiểm tra gõ văn bản · Đoạn vừa",
  FIXED_LONG: "Kiểm tra gõ văn bản",
};

const RANGE_OPTIONS: { key: Exclude<Range, "custom">; label: string }[] = [
  { key: "7d", label: "7 ngày" },
  { key: "30d", label: "30 ngày" },
  { key: "3m", label: "3 tháng" },
  { key: "6m", label: "6 tháng" },
  { key: "12m", label: "12 tháng" },
  { key: "all", label: "Toàn bộ" },
];

const formatMetric = (value: number, digits = 1) =>
  value.toLocaleString("vi-VN", { maximumFractionDigits: digits });

export default async function HistoryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requirePageUser();
  const search = await searchParams;
  const requestedPage = Number(search.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const category: HistoryCategory = HISTORY_CATEGORIES.includes(search.type as HistoryCategory)
    ? (search.type as HistoryCategory)
    : "all";
  const requestedRange: Range = isRange(search.range) ? search.range : "30d";
  const customDates = { from: search.from ?? "", to: search.to ?? "" };
  const invalidCustomRange = requestedRange === "custom" && !isValidCustomDateRange(customDates);
  const range: Range = invalidCustomRange ? "30d" : requestedRange;
  const now = new Date();
  const dateValues = rangeDateValues(range, now, customDates);
  const customDateDefaults = range === "custom" ? dateValues : rangeDateValues("30d", now);

  const history = await getUnifiedHistory(
    user.id,
    category,
    page,
    range,
    range === "custom" ? customDates : undefined,
  );
  const pageCount = Math.max(1, Math.ceil(history.total / history.pageSize));
  if (page > pageCount) notFound();

  const queryFor = (nextPage: number, nextCategory = category, nextRange = range) => {
    const params = new URLSearchParams();
    if (nextCategory !== "all") params.set("type", nextCategory);
    if (nextRange !== "30d") params.set("range", nextRange);
    if (nextRange === "custom") {
      params.set("from", customDates.from);
      params.set("to", customDates.to);
    }
    if (nextPage > 1) params.set("page", String(nextPage));
    return params.toString();
  };
  const hrefFor = (nextPage: number, nextCategory = category, nextRange = range) => {
    const query = queryFor(nextPage, nextCategory, nextRange);
    return `/history${query ? `?${query}` : ""}`;
  };

  const firstItem = history.rows.length ? (page - 1) * history.pageSize + 1 : 0;
  const lastItem = Math.min(page * history.pageSize, history.total);

  return (
    <div className="hx-page">
      <header className="hx-head">
        <div className="hx-head-main">
          <span className="hx-head-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
              <path d="M14 3v5h5M9 13h6m-6 4h6" />
            </svg>
          </span>
          <div className="hx-head-copy">
            <span className="hx-eyebrow">NHẬT KÝ HOẠT ĐỘNG</span>
            <h1>Lịch sử luyện tập</h1>
            <p>Tra cứu từng lượt luyện, kiểm tra tốc độ và xem lại chi tiết các lỗi gõ sai đã ghi nhận.</p>
          </div>
        </div>
      </header>

      <section className="hx-filters-card" aria-label="Bộ lọc lịch sử">
        <nav className="hx-cat-tabs" aria-label="Lọc theo loại hoạt động">
          {HISTORY_CATEGORIES.map((key) => (
            <a
              key={key}
              href={hrefFor(1, key)}
              className={`hx-cat-tab${category === key ? " is-active" : ""}`}
              aria-current={category === key ? "page" : undefined}
            >
              <span>{CATEGORY_LABELS[key]}</span>
              <span className="hx-cat-count">{history.counts[key].toLocaleString("vi-VN")}</span>
            </a>
          ))}
        </nav>

        <div className="hx-time-row">
          <nav className="hx-range-pills" aria-label="Lọc theo khoảng thời gian">
            {RANGE_OPTIONS.map(({ key, label }) => (
              <a
                key={key}
                href={hrefFor(1, category, key)}
                className={range === key ? "is-active" : ""}
                aria-current={range === key ? "page" : undefined}
              >
                {label}
              </a>
            ))}
          </nav>

          <form key={`${range}-${customDateDefaults.from}-${customDateDefaults.to}`} className="hx-date-form" action="/history" method="get">
            <input type="hidden" name="range" value="custom" />
            {category !== "all" && <input type="hidden" name="type" value={category} />}
            <label>
              <span className="sr-only">Từ ngày</span>
              <input type="date" name="from" required defaultValue={customDateDefaults.from} />
            </label>
            <span>đến</span>
            <label>
              <span className="sr-only">Đến ngày</span>
              <input type="date" name="to" required defaultValue={customDateDefaults.to} />
            </label>
            <button type="submit">Lọc</button>
          </form>
        </div>
      </section>

      {invalidCustomRange && (
        <p className="hx-range-error" role="alert">
          Khoảng ngày không hợp lệ. Hãy chọn ngày bắt đầu và ngày kết thúc theo đúng thứ tự.
        </p>
      )}

      <section className="hx-log-card" aria-label="Danh sách lượt luyện đã lưu">
        {history.rows.length === 0 ? (
          <div className="hx-empty-box">
            <h2>Chưa có lượt luyện nào trong bộ lọc này</h2>
            <p>Hoàn thành một bài học, bài luyện tự do hoặc kiểm tra tốc độ để lịch sử được ghi nhận tại đây.</p>
            <div className="hx-empty-actions">
              <Link href="/roadmap" className="btn">Lộ trình luyện</Link>
              <Link href="/speed-test/time" className="btn ghost">Kiểm tra tốc độ</Link>
              <Link href="/practice/text" className="btn ghost">Luyện tập tự do</Link>
            </div>
          </div>
        ) : (
          <div className="hx-log-table-wrap">
            <table className="hx-log-table">
              <thead>
                <tr>
                  <th>Thời gian</th>
                  <th>Hoạt động</th>
                  <th>Kết quả</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {history.rows.map((row) => (
                  <HistoryRow key={`${row.kind}-${row.id}`} row={row} />
                ))}
              </tbody>
            </table>
          </div>
        )}

        <footer className="hx-log-footer">
          <span>
            {history.total
              ? `Hiển thị ${firstItem}–${lastItem} trong tổng số ${history.total.toLocaleString("vi-VN")} lượt`
              : "Không có dữ liệu"}
          </span>
          {pageCount > 1 && (
            <nav className="hx-pagination" aria-label="Phân trang lịch sử">
              {page > 1 ? (
                <Link href={hrefFor(page - 1)} aria-label="Trang trước">‹</Link>
              ) : (
                <span aria-hidden="true">‹</span>
              )}
              {Array.from({ length: Math.min(pageCount, 5) }, (_, index) => {
                const pageNumber = Math.max(1, Math.min(page - 2, pageCount - 4)) + index;
                return pageNumber <= pageCount ? (
                  <Link
                    key={pageNumber}
                    href={hrefFor(pageNumber)}
                    className={page === pageNumber ? "is-current" : ""}
                    aria-current={page === pageNumber ? "page" : undefined}
                  >
                    {pageNumber}
                  </Link>
                ) : null;
              })}
              {page < pageCount ? (
                <Link href={hrefFor(page + 1)} aria-label="Trang sau">›</Link>
              ) : (
                <span aria-hidden="true">›</span>
              )}
            </nav>
          )}
        </footer>
      </section>
    </div>
  );
}

function HistoryRow({ row }: { row: HistoryEntry }) {
  const datePart = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(row.createdAt);
  const timePart = new Intl.DateTimeFormat("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(row.createdAt);

  const kindLabel =
    row.kind === "exercise"
      ? "Lộ trình"
      : row.kind === "assessment"
        ? "Tổng kết"
        : row.kind === "speed"
          ? "Kiểm tra"
          : "Tự do";

  const ex = row.kind === "exercise" && row.exerciseId ? getExercise(row.exerciseId) : null;
  const title =
    row.kind === "exercise"
      ? ex?.title ?? `${row.exerciseId} · Cấp ${row.level}`
      : row.kind === "assessment"
        ? `Bài tổng kết Cấp ${row.level}`
        : row.kind === "speed"
          ? SPEED_LABELS[row.speedType ?? ""] ?? "Kiểm tra tốc độ"
          : row.mode === "WEAKNESS"
            ? "Luyện tập lỗi sai"
            : "Văn bản tùy chọn";

  const subtitle =
    row.kind === "exercise"
      ? `${row.exerciseId} · Cấp ${row.level}`
      : row.kind === "assessment"
        ? `Đánh giá mở khóa cấp độ`
        : row.kind === "speed"
          ? "Đo tốc độ & độ chính xác"
          : "Luyện tập tự do";

  const href =
    row.kind === "exercise" && ex
      ? `/lesson/${row.exerciseId}`
      : row.kind === "assessment"
        ? `/assessment/${row.level}`
        : row.kind === "practice"
          ? row.mode === "WEAKNESS"
            ? "/practice/weakness"
            : "/practice/text"
          : row.speedType?.startsWith("FIXED_")
            ? "/speed-test/text"
            : "/speed-test/time";

  return (
    <tr>
      <td>
        <time className="hx-cell-time" dateTime={row.createdAt.toISOString()}>
          <strong className="mono">{timePart}</strong>
          <small className="mono">{datePart}</small>
        </time>
      </td>
      <td>
        <div className="hx-cell-activity">
          <span className={`hx-kind-pill is-${row.kind}`}>{kindLabel}</span>
          <div className="hx-activity-copy">
            <strong>{title}</strong>
            <small>{subtitle}</small>
          </div>
        </div>
      </td>
      <td>
        <div className="hx-metrics-cell">
          <span className="hx-chip is-wpm">{formatMetric(row.wpm, 0)} WPM</span>
          <span className="hx-chip is-acc">{formatMetric(row.accuracy)}%</span>
          <span className={`hx-chip ${row.errorCount > 0 ? "is-err" : "is-clean"}`}>
            {row.errorCount > 0 ? `${row.errorCount} lỗi` : "0 lỗi"}
          </span>
          {row.kind === "exercise" && row.passed && <span className="hx-chip is-pass">Đạt</span>}
          {row.kind === "assessment" && row.stars !== null && (
            <span className="hx-chip is-stars" aria-label={`${row.stars} sao`}>
              {"★".repeat(row.stars)}{"☆".repeat(Math.max(0, 3 - row.stars))}
            </span>
          )}
        </div>
      </td>
      <td className="hx-action-cell">
        <HistoryReviewDetails
          activityLabel={title}
          className="hx-review"
          panelClassName="hx-review-panel"
        >
          <>
            <h3 className="hx-review-title">{title}</h3>
            <div className="hx-review-metrics">
              <span><small>Tốc độ</small><strong>{formatMetric(row.wpm)} WPM</strong></span>
              <span><small>Chính xác</small><strong>{formatMetric(row.accuracy)}%</strong></span>
              <span><small>Số lỗi</small><strong>{row.errorCount.toLocaleString("vi-VN")}</strong></span>
            </div>
            {row.errors.length > 0 ? (
              <div className="hx-review-error-list">
                <table>
                  <thead>
                    <tr><th>Loại lỗi</th><th>Từ đúng</th><th>Đã gõ sai</th></tr>
                  </thead>
                  <tbody>
                    {row.errors.map((error, index) => (
                      <tr key={`${error.errorCode}-${index}`}>
                        <td>
                          {ERROR_CODE_LABELS[error.errorCode as keyof typeof ERROR_CODE_LABELS] ?? error.errorCode}
                        </td>
                        <td className="mono">{error.expectedWord}</td>
                        <td className="mono" style={{ color: "var(--coral)" }}>
                          {error.actualWord || "Bỏ sót"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="hx-review-note">
                {row.errorCount ? "Lượt cũ có lỗi nhưng chưa lưu chi tiết từng từ." : "Lượt này không ghi nhận lỗi nào."}
              </p>
            )}
            {row.kind === "practice" && row.content && (
              <>
                <h4>Nội dung đã luyện</h4>
                <pre>{row.content}</pre>
              </>
            )}
            <Link className="hx-open-activity" href={href}>
              <span className="hx-open-activity-label">Luyện lại</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </>
        </HistoryReviewDetails>
      </td>
    </tr>
  );
}
