import Link from "next/link";
import { LEVELS, TOTAL_EXERCISES, levelExerciseCount } from "@/curriculum/spec";
import StatsActivityPanel from "@/features/stats/ui/StatsActivityPanel";
import StatsGamesPanel from "@/features/stats/ui/StatsGamesPanel";
import StatsSpeedPanel from "@/features/stats/ui/StatsSpeedPanel";
import { requirePageUser } from "@/features/auth/server/page-session";
import { getStats, isRange, isValidCustomDateRange, rangeDateValues, type Range } from "@/features/stats/server/service";
import { ERROR_CODE_LABELS } from "@/features/curriculum/server/error-history";
import { getExamProgress } from "@/features/speed-test/server/service";
import "./stats-bento.css";

const ERROR_LABELS: Record<string, string> = ERROR_CODE_LABELS;
const ERROR_COLORS: Record<string, string> = {
  E01: "#a99875",
  E02: "#a98570",
  E03: "#ad7778",
  E04: "#7891a4",
  E05: "#8d839d",
  E06: "#789187",
};

const fmt = (n: number | null, suffix = "") =>
  n === null ? "—" : `${n.toLocaleString("vi-VN")}${suffix}`;

const fmtDuration = (ms: number) => {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return ms > 0 ? "< 1 phút" : "0 phút";
  return minutes < 60 ? `${minutes} phút` : `${Math.floor(minutes / 60)}g ${minutes % 60}p`;
};

const RANGE_OPTIONS: { key: Exclude<Range, "custom">; label: string }[] = [
  { key: "7d", label: "7 ngày" },
  { key: "30d", label: "30 ngày" },
  { key: "3m", label: "3 tháng" },
  { key: "6m", label: "6 tháng" },
  { key: "12m", label: "12 tháng" },
  { key: "all", label: "Toàn bộ" },
];
const rangeLabel = (range: Range) =>
  RANGE_OPTIONS.find((option) => option.key === range)?.label ?? "Khoảng tùy chỉnh";

function ErrorDonut({
  entries,
  total,
}: {
  entries: [string, number][];
  total: number;
}) {
  const size = 120;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const nonZero = entries.filter(([, count]) => count > 0).length;
  const gap = nonZero > 1 ? 2.5 : 0;
  let acc = 0;

  const slices = entries.map(([code, count]) => {
    const share = total > 0 ? count / total : 0;
    const rawLen = share * circ;
    const len = rawLen > gap ? rawLen - gap : rawLen;
    const dashOffset = -acc;
    acc += rawLen;
    return { code, count, share, len, dashOffset, color: ERROR_COLORS[code] ?? "var(--blue)" };
  });

  return (
    <div className="st-donut-wrap">
      <div className="st-donut-svg-box" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Tổng ${total} lỗi phân theo loại`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="color-mix(in srgb, var(--line) 80%, transparent)" strokeWidth={stroke} />
          {slices.map((s) =>
            s.len > 0 ? (
              <circle
                key={s.code}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={stroke}
                strokeDasharray={`${s.len.toFixed(2)} ${circ.toFixed(2)}`}
                strokeDashoffset={s.dashOffset.toFixed(2)}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            ) : null
          )}
        </svg>
        <div className="st-donut-center">
          <strong className="mono">{total.toLocaleString("vi-VN")}</strong>
          <span>tổng lỗi</span>
        </div>
      </div>

      <ul className="st-donut-legend">
        {slices.map((s) => (
          <li key={s.code} className="st-err-leg-item">
            <span className="st-leg-name">
              <i style={{ background: s.color }} />
              {ERROR_LABELS[s.code] ?? s.code}
            </span>
            <strong className="mono">{s.count.toLocaleString("vi-VN")}</strong>
            <small
              className="st-leg-pct mono"
              style={{
                color: s.color,
                background: `color-mix(in srgb, ${s.color} 14%, transparent)`,
              }}
            >
              {Math.round(s.share * 100)}%
            </small>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LevelErrorDonut({ items }: { items: { level: number; label: string; errors: number }[] }) {
  const size = 120;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const total = items.reduce((sum, item) => sum + item.errors, 0);
  const colors = ["#38bdf8", "#34d399", "#a78bfa", "#fbbf24", "#fb7185", "#2dd4bf"];
  let offset = 0;
  const slices = items.map((item, index) => {
    const share = total > 0 ? item.errors / total : 0;
    const length = share * circ;
    const slice = { ...item, share, length, offset, color: colors[index % colors.length] };
    offset += length;
    return slice;
  });

  return (
    <div className="st-level-donut-wrap">
      <div className="st-donut-svg-box" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Tổng ${total} lỗi theo cấp lộ trình`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="color-mix(in srgb, var(--line) 80%, transparent)" strokeWidth={stroke} />
          {slices.map((slice) => slice.length > 0 ? (
            <circle key={slice.level} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={slice.color} strokeWidth={stroke}
              strokeDasharray={`${slice.length.toFixed(2)} ${circ.toFixed(2)}`} strokeDashoffset={(-slice.offset).toFixed(2)}
              transform={`rotate(-90 ${size / 2} ${size / 2})`} />
          ) : null)}
        </svg>
        <div className="st-donut-center"><strong className="mono">{total.toLocaleString("vi-VN")}</strong><span>tổng lỗi</span></div>
      </div>
      <ul className="st-level-donut-legend">
        {slices.map((slice) => (
          <li key={slice.level}>
            <span className="st-level-donut-label"><i style={{ background: slice.color }} /><b>C{slice.level}</b>{slice.label}</span>
            <strong className="mono">{slice.errors.toLocaleString("vi-VN")}</strong>
            <small className="mono">{Math.round(slice.share * 100)}%</small>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function StatsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const user = await requirePageUser();
  const params = await searchParams;
  const range: Range = isRange(params.range) ? params.range : "30d";
  const customDates = { from: params.from ?? "", to: params.to ?? "" };
  const invalidCustomRange = range === "custom" && !isValidCustomDateRange(customDates);
  const activeRange = invalidCustomRange ? "30d" : range;
  const now = new Date();
  const dateValues = rangeDateValues(activeRange, now, invalidCustomRange ? undefined : customDates);

  const [stats, examProgress] = await Promise.all([
    getStats(user.id, activeRange, now, activeRange === "custom" ? customDates : undefined),
    getExamProgress(user.id),
  ]);

  const typingAttemptsTotal =
    stats.exercises.attempts +
    stats.practice.attempts +
    stats.speed.attempts;
  const totalAttempts = typingAttemptsTotal + stats.games.attempts;

  const bestWpmCandidates = [
    stats.exercises.bestWpm,
    ...stats.practice.byMode.map((item) => item.maxWpm),
    ...stats.speed.byType.map((item) => item.maxWpm),
  ].filter((value): value is number => value !== null);
  const bestWpm = bestWpmCandidates.length ? Math.max(...bestWpmCandidates) : null;

  const passed = stats.progress.passedTotal;
  const progressPercent = TOTAL_EXERCISES > 0 ? Math.min(100, Math.round((passed / TOTAL_EXERCISES) * 100)) : 0;
  const totalStars = Object.values(stats.progress.maxStars).reduce((sum, s) => sum + s, 0);
  const maxTotalStars = LEVELS.length * 3;

  const errorEntries = Object.entries(stats.errors.byCode).sort(([, a], [, b]) => b - a);
  const errorTotal = errorEntries.reduce((sum, [, count]) => sum + count, 0);
  const topError = errorEntries[0];
  const topWrongWords = stats.errors.topWords.slice(0, 5);
  const topWrongWordsTotal = topWrongWords.reduce((sum, word) => sum + word.count, 0);

  const activityStats = [
    { key: "ROADMAP" as const, label: "Lộ trình luyện", attempts: stats.exercises.attempts, series: stats.exercises.series, items: stats.exercises.byLevel },
    { key: "PRACTICE" as const, label: "Luyện tập tự do", attempts: stats.practice.attempts, series: stats.practice.series, items: stats.practice.byModeBreakdown },
    { key: "SPEED_TEST" as const, label: "Kiểm tra tốc độ", attempts: stats.speed.attempts, series: stats.speed.series, items: stats.speed.byPurpose },
  ];

  return (
    <div className="st-page">
      
      <header className="st-topbar">
        <div className="st-hero-left">
          <span className="st-hero-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M4 19V10m5 9V5m5 14v-8m5 8V3M2 19h20" /></svg>
          </span>
          <div>
            <span className="st-eyebrow">BÁO CÁO HIỆU SUẤT</span>
            <h1>Thống kê luyện tập</h1>
            <p>Toàn cảnh tiến độ lộ trình, tốc độ, độ chính xác, lỗi thường gặp và thành tích trò chơi.</p>
          </div>
        </div>

      </header>

      
      <section className="st-filter-box" aria-label="Lọc khoảng thời gian thống kê">
        <div className="st-filter-cluster">
          <nav className="st-range-pills" aria-label="Khoảng thời gian nhanh">
            {RANGE_OPTIONS.map(({ key, label }) => (
              <Link
                key={key}
                href={`/stats?range=${key}`}
                className={range === key ? "is-active" : ""}
                aria-current={range === key ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          <form key={`${range}-${dateValues.from}-${dateValues.to}`} className="st-custom-dates" action="/stats" method="get">
            <input type="hidden" name="range" value="custom" />
            <label>
              <span className="sr-only">Từ ngày</span>
              <input type="date" name="from" required defaultValue={dateValues.from} />
            </label>
            <span className="st-date-sep">–</span>
            <label>
              <span className="sr-only">Đến ngày</span>
              <input type="date" name="to" required defaultValue={dateValues.to} />
            </label>
            <button type="submit" aria-label="Áp dụng khoảng ngày">Lọc</button>
          </form>
        </div>
      </section>

      {invalidCustomRange && (
        <p className="st-alert" role="alert">
          Khoảng ngày không hợp lệ. Hãy chọn ngày bắt đầu và ngày kết thúc đúng thứ tự.
        </p>
      )}

      
      <section className="st-kpi-strip" aria-label="Chỉ số tổng quan">
        <article className="st-kpi is-blue">
          <div className="st-kpi-top">
            <small>Bài lộ trình đạt</small>
            <span className="st-kpi-tag mono">{progressPercent}%</span>
          </div>
          <strong className="mono">{passed} <em>/ {TOTAL_EXERCISES}</em></strong>
          <div className="st-kpi-bar"><i style={{ width: `${progressPercent}%` }} /></div>
          <span>Tổng {totalStars}/{maxTotalStars} sao tổng kết</span>
        </article>

        <article className="st-kpi is-mint">
          <div className="st-kpi-top">
            <small>WPM cao nhất</small>
            <span className="st-kpi-tag">Kỷ lục</span>
          </div>
          <strong className="mono">{fmt(bestWpm)} {bestWpm !== null && <em>WPM</em>}</strong>
          <div className="st-kpi-bar"><i style={{ width: `${Math.min(100, Math.round(((bestWpm ?? 0) / 90) * 100))}%` }} /></div>
          <span>Trong {rangeLabel(activeRange).toLocaleLowerCase()}</span>
        </article>

        <article className="st-kpi is-cyan">
          <div className="st-kpi-top">
            <small>Độ chính xác TB</small>
            <span className="st-kpi-tag">Lộ trình</span>
          </div>
          <strong className="mono">{fmt(stats.exercises.avgAccuracyPerAttempt, "%")}</strong>
          <div className="st-kpi-bar"><i style={{ width: `${Math.min(100, Math.round(stats.exercises.avgAccuracyPerAttempt ?? 0))}%` }} /></div>
          <span>Trung bình mỗi lượt luyện</span>
        </article>

        <article className="st-kpi is-violet">
          <div className="st-kpi-top">
            <small>Tổng lượt hoạt động</small>
            <span className="st-kpi-tag">{rangeLabel(activeRange)}</span>
          </div>
          <strong className="mono">{totalAttempts.toLocaleString("vi-VN")}</strong>
          <div className="st-kpi-bar"><i style={{ width: totalAttempts > 0 ? "100%" : "0%" }} /></div>
          <span>Luyện tập, kiểm tra và game</span>
        </article>

        <article className="st-kpi is-amber">
          <div className="st-kpi-top">
            <small>Thời gian luyện bài</small>
            <span className="st-kpi-tag">Tích lũy</span>
          </div>
          <strong className="mono">{fmtDuration(stats.exercises.totalDurationMsCompleted)}</strong>
          <div className="st-kpi-bar"><i style={{ width: stats.exercises.totalDurationMsCompleted > 0 ? "100%" : "0%" }} /></div>
          <span>Các bài đã hoàn thành</span>
        </article>
      </section>

      
      <section className="st-card st-roadmap-card" aria-label="Tiến độ lộ trình">
        <header className="st-card-head">
          <div className="st-card-title">
            <span className="st-icon-badge is-mint" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="M5 20V5m0 1h12l-2.5 4L17 14H5" /></svg>
            </span>
            <div>
              <h2>Tiến độ lộ trình, bài hoàn thành &amp; sao</h2>
              <p>Theo dõi số bài đã vượt qua và thành tích sao tổng kết ở từng cấp độ</p>
            </div>
          </div>
          <div className="st-head-right">
            <span className="st-pill mono">{passed}/{TOTAL_EXERCISES} bài · ★ {totalStars}/{maxTotalStars}</span>
            <Link href="/roadmap" className="st-action-link">
              Xem lộ trình <span aria-hidden="true">→</span>
            </Link>
          </div>
        </header>

        <div className="st-levels-grid">
          {LEVELS.map((level, index) => {
            const levelNumber = index + 1;
            const count = stats.progress.passedByLevel[levelNumber] ?? 0;
            const levelTotal = levelExerciseCount(levelNumber);
            const pct = levelTotal > 0 ? Math.min(100, Math.round((count / levelTotal) * 100)) : 0;
            const stars = stats.progress.maxStars[levelNumber] ?? 0;
            const unlocked = stats.progress.unlocked[levelNumber];

            return (
              <article key={level.name} className={`st-level-card is-lv-${levelNumber}${unlocked ? " is-unlocked" : " is-locked"}`}>
                <div className="st-lv-top">
                  <span className="st-lv-num mono">Cấp {levelNumber}</span>
                  <span className={`st-lv-state${unlocked ? " is-ok" : ""}`}>
                    {unlocked ? "Đã mở" : "Đã khóa"}
                  </span>
                </div>

                <h3>{level.name}</h3>

                <div className="st-lv-stat">
                  <strong className="mono">{count} <em>/ {levelTotal} bài</em></strong>
                  <span className="mono">{pct}%</span>
                </div>

                <div className="st-lv-track">
                  <span style={{ width: `${pct}%` }} />
                </div>

                <div className="st-lv-foot">
                  <span className="st-lv-stars" aria-label={`${stars} trên 3 sao`}>
                    {[0, 1, 2].map((s) => (
                      <i key={s} className={s < stars ? "is-on" : ""}>★</i>
                    ))}
                  </span>
                  <small>{stars > 0 ? `${stars}/3 sao` : "Chưa có sao"}</small>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      
      <StatsActivityPanel activities={activityStats} />

      
      <StatsSpeedPanel tests={stats.speed.byType} progress={examProgress} />

      
      <section className="st-card st-errors-card" aria-label="Thống kê lỗi và từ thường gõ sai">
        <header className="st-card-head">
          <div className="st-card-title">
            <span className="st-icon-badge is-coral" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" /><path d="M12 8v4m0 4h.01" /></svg>
            </span>
            <div>
              <h2>Loại lỗi &amp; những từ thường gõ sai</h2>
              <p>Phân bổ nguyên nhân sai, từ cần ưu tiên ôn lại và mức độ lỗi theo từng cấp</p>
            </div>
          </div>
          <Link href="/practice/weakness" className="st-action-link is-primary">
            Luyện lại các từ hay sai <span aria-hidden="true">→</span>
          </Link>
        </header>

        {errorTotal > 0 ? (
          <div className="st-errors-grid">
            
            <div className="st-subpanel st-err-col st-error-overview-panel">
              <div className="st-subpanel-head">
                <strong>Phân bổ theo loại lỗi</strong>
                <span className="st-pill mono">{errorTotal.toLocaleString("vi-VN")} lỗi</span>
              </div>

              <ErrorDonut entries={errorEntries} total={errorTotal} />

              <div className="st-err-callouts">
                <article className="is-cyan">
                  <span className="st-callout-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none"><path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" /></svg>
                  </span>
                  <div>
                    <small>Lỗi TB / lượt luyện</small>
                    <strong className="mono">
                      {typingAttemptsTotal
                        ? (errorTotal / typingAttemptsTotal).toLocaleString("vi-VN", { maximumFractionDigits: 1 })
                        : "—"}
                    </strong>
                  </div>
                </article>
                <article className="is-amber">
                  <span className="st-callout-icon" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></svg>
                  </span>
                  <div>
                    <small>Phổ biến nhất</small>
                    <strong>
                      {topError ? `${ERROR_LABELS[topError[0]] ?? topError[0]} · ${Math.round((topError[1] / errorTotal) * 100)}%` : "—"}
                    </strong>
                  </div>
                </article>
              </div>
            </div>

            
            <div className="st-subpanel st-err-col st-top-words-panel">
              <div className="st-subpanel-head">
                <div className="st-words-heading">
                  <strong>Từ thường mắc lỗi</strong>
                  <span>{topWrongWordsTotal.toLocaleString("vi-VN")} lần · xếp hạng trong Top 5</span>
                </div>
                <span className="st-pill st-words-pill">Top {Math.min(5, stats.errors.topWords.length)}</span>
              </div>

              {stats.errors.topWords.length > 0 ? (
                <ol className="st-words-list" aria-label="Từ thường mắc lỗi, sắp xếp theo số lần">
                  {topWrongWords.map((word, idx) => (
                    <li className="st-words-item" key={word.word}>
                      <span className={`st-words-rank is-rank-${idx + 1}`} aria-hidden="true">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <code className="st-words-word">{word.word}</code>
                      <span className="st-words-count">{word.count}<small>lần</small></span>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="st-empty-inline">Chưa ghi nhận từ mục tiêu sai trong khoảng này.</div>
              )}
            </div>

            
            <div className="st-subpanel st-err-col st-level-errors-panel">
              <div className="st-subpanel-head">
                <strong>Lỗi theo cấp lộ trình</strong>
                <span className="st-pill mono">6 cấp độ</span>
              </div>

              <LevelErrorDonut items={stats.errors.byLevel} />
            </div>
          </div>
        ) : (
          <div className="st-empty-inline">
            Tuyệt vời! Chưa có lỗi sai nào được ghi nhận trong khoảng thời gian này.
          </div>
        )}
      </section>

      
      <StatsGamesPanel games={stats.games.byGame} totalAttempts={stats.games.attempts} daily={stats.games.daily} />

      <footer className="st-footer-note">
        Số liệu phản ánh toàn bộ kết quả đã lưu trong khoảng thời gian đang chọn ({rangeLabel(activeRange).toLocaleLowerCase()}). Riêng tiến độ lộ trình tính lũy kế toàn bộ quá trình học.
      </footer>
    </div>
  );
}
