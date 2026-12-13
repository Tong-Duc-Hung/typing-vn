import Link from "next/link";
import { LEVELS, TOTAL_EXERCISES, levelExerciseCount } from "@/curriculum/spec";
import { requirePageUser } from "@/features/auth/server/page-session";
import { getDashboardLifetimeMetrics, getDashboardWeekSummary, getRecentActivity, getStats, rangeDateValues } from "@/features/stats/server/service";

type DashboardRange = "7d" | "30d" | "all";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const user = await requirePageUser();
  const params = await searchParams;
  const requestedRange = params.range;
  const range: DashboardRange = requestedRange === "7d" || requestedRange === "all" ? requestedRange : "30d";
  const [stats, recent, weekProgress, lifetimeMetrics] = await Promise.all([
    getStats(user.id, range),
    getRecentActivity(user.id),
    getDashboardWeekSummary(user.id),
    getDashboardLifetimeMetrics(user.id),
  ]);
  const rangeLabel = range === "7d" ? "7 ngày qua" : range === "all" ? "Toàn bộ thời gian" : "30 ngày qua";
  const trend = stats.exercises.series.points;
  const now = new Date();
  const chartDateValues = rangeDateValues(range, now);
  const chartDateRange = `${chartDateValues.from ? formatChartDate(chartDateValues.from, true) : "Từ trước"} – ${formatChartDate(chartDateValues.to, true)}`;
  const passedTotal = stats.progress.passedTotal;
  const totalExercises = TOTAL_EXERCISES;
  const chartValues = trend.map((point) => point.avgWpm ?? 0);
  const chartMax = Math.ceil(Math.max(...chartValues, 10) / 10) * 10;
  const chartCoordinates = chartValues.map((value, index) => ({
    x: chartValues.length > 1 ? (index / (chartValues.length - 1)) * 100 : 50,
    y: 70 - (value / chartMax) * 54,
  }));
  const chartTicks = getChartTicks(trend);
  const chartMarkerDays = new Set(chartTicks.map((point) => point.day));
  const chartUsesMultipleYears = trend.length > 1 && trend[0].day.slice(0, 4) !== trend.at(-1)?.day.slice(0, 4);
  const chartPoints = chartCoordinates.map(({ x, y }) => `${x},${y}`).join(" ");
  const chartArea = chartCoordinates.length > 1
    ? `M ${chartCoordinates[0].x},70 L ${chartCoordinates.map(({ x, y }) => `${x},${y}`).join(" L ")} L 100,70 Z`
    : "";
  const greetingDate = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(now);
  const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  });
  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-main">
          <span className="dashboard-welcome-icon" aria-hidden="true">
            <DashboardIcon name="keyboard" />
          </span>
          <div className="dashboard-welcome-copy">
            <span className="dashboard-eyebrow">LUYỆN GÕ TIẾNG VIỆT</span>
            <h1>Chào {user.displayName}! 👋</h1>
            <p>Rèn độ chính xác, cải thiện tốc độ và theo dõi tiến bộ qua từng buổi luyện.</p>
          </div>
        </div>
        <div className="dashboard-welcome-aside">
          <time dateTime={now.toISOString()}>{greetingDate}</time>
          <blockquote>“Vững từng ngón gõ,<br />chắc từng câu chữ.”</blockquote>
        </div>
      </section>
      <section className="dashboard-metrics">
        <Metric icon="speed" label="WPM tốt nhất" value={lifetimeMetrics.bestWpm ? `${lifetimeMetrics.bestWpm}` : "—"} detail="Cao nhất mọi thời gian" tone="blue" />
        <Metric icon="accuracy" label="Độ chính xác TB" value={lifetimeMetrics.avgAccuracy === null ? "—" : `${lifetimeMetrics.avgAccuracy}%`} detail="Trung bình mọi lượt luyện" tone="mint" />
        <Metric icon="time" label="Thời gian luyện" value={formatDuration(lifetimeMetrics.totalDurationMs)} detail="Tổng thời gian bài học & kiểm tra" tone="amber" />
        <Metric icon="lessons" label="Bài đã hoàn thành" value={`${passedTotal} / ${totalExercises}`} detail="Tổng số bài học" tone="violet" />
      </section>
      <div className="dashboard-layout">
        <div className="dashboard-main-column">
          <section className="card dashboard-panel dashboard-week-overview">
            <div className="dashboard-panel-heading">
              <div className="dashboard-panel-title"><span className="dashboard-heading-icon is-blue" aria-hidden="true"><DashboardIcon name="week" /></span><div><h2>Tổng quan tuần này</h2><p>Số liệu luyện tập từ thứ Hai đến hôm nay.</p></div></div>
            </div>
            <div className="dashboard-week-stats">
              <WeekStat icon="sessions" label="Lượt luyện" value={`${weekProgress.sessions}`} detail="Bài học, luyện tập, kiểm tra" tone="blue" />
              <WeekStat icon="duration" label="Tổng thời gian" value={weekProgress.durationMs ? formatDuration(weekProgress.durationMs) : "0 phút"} detail="Bài học & bài tổng kết" tone="violet" />
              <WeekStat icon="speed" label="WPM trung bình" value={weekProgress.avgWpm.toFixed(2)} detail="Trên các lượt luyện" tone="blue" />
              <WeekStat icon="accuracy" label="Độ chính xác TB" value={`${weekProgress.avgAccuracy.toFixed(2)}%`} detail="Trên các lượt luyện" tone="mint" />
            </div>
          </section>
          <section className="card dashboard-panel dashboard-chart-panel">
            <div className="dashboard-panel-heading">
              <div className="dashboard-panel-title"><span className="dashboard-heading-icon is-blue" aria-hidden="true"><DashboardIcon name="chart" /></span><div><h2>Tiến độ tốc độ gõ</h2><p>Theo dõi sự cải thiện WPM của bạn theo thời gian.</p></div></div>
              <nav className="dashboard-chart-ranges" aria-label="Khoảng thời gian biểu đồ">
                {([["7d", "7 ngày"], ["30d", "30 ngày"], ["all", "Toàn bộ"]] as const).map(([value, label]) => (
                  <Link key={value} href={`/dashboard?range=${value}`} aria-current={range === value ? "page" : undefined} className={range === value ? "is-active" : ""}>{label}</Link>
                ))}
              </nav>
            </div>
            {stats.exercises.series.enough && chartCoordinates.length > 1 ? (
              <div className="dashboard-chart-wrap">
                <div className="dashboard-chart-labels"><span>{chartMax}</span><span>{Math.round(chartMax / 2)}</span><span>0</span></div>
                <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="dashboard-chart" role="img" aria-label={`Biểu đồ WPM trong ${rangeLabel.toLowerCase()}`}>
                  <defs>
                    <linearGradient id="dashboard-chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="var(--blue)" stopOpacity=".3" /><stop offset="100%" stopColor="var(--blue)" stopOpacity=".015" /></linearGradient>
                    <linearGradient id="dashboard-chart-line" x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stopColor="var(--mint)" /><stop offset="100%" stopColor="var(--blue)" /></linearGradient>
                  </defs>
                  <path className="dashboard-chart-gridline" d="M0 16H100M0 43H100" />
                  {chartArea && <path className="dashboard-chart-area" d={chartArea} />}
                  {chartCoordinates.map(({ x, y }, index) => chartMarkerDays.has(trend[index].day) && <path key={`guide-${trend[index].day}`} className="dashboard-chart-projection" d={`M${x} ${y}V70`} />)}
                  {chartPoints && <polyline className="dashboard-chart-glow" points={chartPoints} />}
                  {chartPoints && <polyline className="dashboard-chart-line" points={chartPoints} />}
                  <path className="dashboard-chart-axis-line" d="M0 16V70M0 70H100" />
                  <path className="dashboard-chart-axis-tick" d={`M0 16H1.5M0 43H1.5M0 70H1.5${chartCoordinates.filter((_, index) => chartMarkerDays.has(trend[index].day)).map(({ x }) => `M${x} 70V71.5`).join("")}`} />
                </svg>
                <div className="dashboard-chart-markers">
                  {chartCoordinates.map(({ x, y }, index) => {
                    const point = trend[index];
                    const isLatest = index === chartCoordinates.length - 1;
                    const edgeClass = x === 0 ? "is-edge-left" : x === 100 ? "is-edge-right" : "";
                    const heightClass = y < 28 ? "is-high" : "";
                    return (
                      <button
                        key={point.day}
                        type="button"
                        className={`dashboard-chart-point${chartMarkerDays.has(point.day) ? " is-key-point" : ""}${isLatest ? " is-latest" : ""} ${edgeClass} ${heightClass}`}
                        style={{ left: `${x}%`, top: `${(y / 80) * 100}%` }}
                        aria-label={`${formatChartDate(point.day, chartUsesMultipleYears)}: ${point.avgWpm ?? 0} WPM`}
                      >
                        <span className="dashboard-chart-point-dot" aria-hidden="true" />
                        <span className="dashboard-chart-tooltip" aria-hidden="true">
                          <span>{formatChartDate(point.day, chartUsesMultipleYears)}</span>
                          <strong>{point.avgWpm ?? 0} WPM</strong>
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="dashboard-chart-axis">{chartTicks.map((point) => <span key={point.day}>{formatChartDate(point.day, chartUsesMultipleYears)}</span>)}</div>
              </div>
            ) : <div className="dashboard-chart-empty"><strong>Chưa có dữ liệu trong khoảng thời gian này</strong><span>{chartDateRange}</span></div>}
          </section>
          <section className="card dashboard-panel dashboard-progress-panel">
            <div className="dashboard-panel-heading">
              <div className="dashboard-panel-title"><span className="dashboard-heading-icon is-blue" aria-hidden="true"><DashboardIcon name="roadmap" /></span><div><h2>Tiến độ lộ trình</h2><p>Hoàn thành các cấp độ để làm chủ kỹ năng gõ 10 ngón.</p></div></div>
              <Link href="/roadmap">Xem lộ trình <span aria-hidden="true">→</span></Link>
            </div>
            <div className="dashboard-level-list">{LEVELS.map((_, index) => {
              const level = index + 1;
              const completed = stats.progress.passedByLevel[level] ?? 0;
              const levelTotal = levelExerciseCount(level);
              const levelPercent = levelTotal > 0 ? Math.min(100, Math.round((completed / levelTotal) * 100)) : 0;
              const visibleRingPercent = levelPercent > 0 ? Math.max(levelPercent, 4) : 0;
              const unlocked = stats.progress.unlocked[level];
              const levelStatus = levelPercent === 100 ? "Đã hoàn thành" : unlocked ? completed > 0 ? "Đang học" : "Chưa bắt đầu" : "Bị khóa";
              const className = `dashboard-level-card ${unlocked ? "is-unlocked" : "is-locked"} ${levelPercent === 100 ? "is-complete" : ""}`;
              const content = <>
                <span className="dashboard-level-ring" style={{ background: `conic-gradient(from -90deg, var(--level-color) 0deg ${visibleRingPercent * 3.6}deg, color-mix(in srgb, var(--blue) 24%, var(--panel2)) ${visibleRingPercent * 3.6}deg 360deg)` }}>
                  <span>{unlocked ? `${levelPercent}%` : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>}</span>
                </span>
                <span className="dashboard-level-details">
                  <strong>Cấp {level}</strong>
                  <span className="dashboard-level-count">{completed}/{levelTotal} bài</span>
                  <small>{levelStatus}</small>
                </span>
                <span className="dashboard-level-arrow" aria-hidden="true">›</span>
              </>;
              return <Link key={level} href={`/roadmap?level=${level}`} className={className}>{content}</Link>;
            })}</div>
          </section>
        </div>
        <div className="dashboard-side-column">
          <section className="card dashboard-panel dashboard-recommendation-panel">
            <div className="dashboard-panel-heading">
              <div className="dashboard-panel-title"><span className="dashboard-heading-icon is-amber" aria-hidden="true"><DashboardIcon name="recommend" /></span><div><h2>Nên luyện tiếp</h2><p>Gợi ý dành riêng cho bạn dựa trên kết quả gần đây.</p></div></div>
            </div>
            <div className="dashboard-recommendations">
              <Recommendation icon="review" tone="amber" href="/practice/weakness" title="Ôn lại từ hay sai" detail={stats.errors.topWords[0] ? `Tập trung vào “${stats.errors.topWords[0].word}”` : "Cải thiện những lỗi thường gặp"} />
              <Recommendation icon="timer" tone="blue" href="/speed-test/time" title="Kiểm tra gõ từ 60 giây" detail="Đo tốc độ và độ chính xác hiện tại" />
              <Recommendation icon="roadmap" tone="mint" href="/roadmap" title="Tiếp tục lộ trình" detail="Mở khóa bài học tiếp theo" />
              <Recommendation icon="defense" tone="violet" href="/games/typing-defense" title="Phòng thủ thành" detail="Gõ nhanh để bảo vệ căn cứ" />
              <Recommendation icon="document" tone="blue" href="/practice/text" title="Luyện tập văn bản" detail="Nhập, dán nội dung hoặc tải tệp TXT, DOCX, PDF" />
            </div>
          </section>
          <section className="card dashboard-panel dashboard-activity-panel">
          <div className="dashboard-panel-heading">
            <div className="dashboard-panel-title"><span className="dashboard-heading-icon is-blue" aria-hidden="true"><DashboardIcon name="activity" /></span><div><h2>Hoạt động gần đây</h2></div></div>
          </div>
          {recent.length > 0 ? <div className="dashboard-activity-list">{recent.map((item) => <div key={`${item.kind}-${item.id}`} className="dashboard-activity">
            <span className={`dashboard-activity-icon is-${item.kind}`} aria-hidden="true"><DashboardIcon name={getActivityIcon(item.kind, item.label, item.detail)} /></span>
            <div><strong>{item.label}: {item.detail}</strong><span>{item.wpm === null ? `${item.accuracy}% chính xác` : `${item.wpm} WPM · ${item.accuracy}% chính xác`}</span></div>
            <time dateTime={item.createdAt}>{dateFormatter.format(new Date(item.createdAt))}</time>
          </div>)}</div> : <p className="dashboard-activity-empty">Hoạt động luyện tập của bạn sẽ hiển thị tại đây.</p>}
          </section>
        </div>
      </div>
    </div>
  );
}

function Metric({ icon, label, value, detail, tone }: { icon: "speed" | "accuracy" | "time" | "lessons"; label: string; value: string; detail: string; tone: string }) {
  return <div className={`card dashboard-metric is-${tone}`}>
    <span className="dashboard-metric-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        {icon === "speed" && <><path d="M4.5 18a9 9 0 1 1 15 0" /><path d="m12 13 4-4M7.5 16h.01M12 6v.01M16.5 16h.01" /></>}
        {icon === "accuracy" && <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".7" /></>}
        {icon === "time" && <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>}
        {icon === "lessons" && <><path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><path d="M14 4v4h4M8 12h8M8 16h6" /></>}
      </svg>
    </span>
    <span className="dashboard-metric-label">{label}</span><strong>{value}</strong><small>{detail}</small>
  </div>;
}
function WeekStat({ icon, label, value, detail, tone }: { icon: Extract<DashboardIconName, "sessions" | "duration" | "speed" | "accuracy">; label: string; value: string; detail: string; tone: string }) {
  return <div className={`dashboard-week-stat is-${tone}`}>
    <span className="dashboard-week-stat-icon" aria-hidden="true"><DashboardIcon name={icon} /></span>
    <span className="dashboard-week-stat-copy"><small>{label}</small><strong>{value}</strong><small>{detail}</small></span>
  </div>;
}
type DashboardIconName = "recommend" | "activity" | "review" | "timer" | "roadmap" | "defense" | "survival" | "document" | "practice" | "speed-text" | "completed" | "keyboard" | "week" | "chart" | "speed" | "sessions" | "duration" | "accuracy";
function DashboardIcon({ name }: { name: DashboardIconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {name === "recommend" && <><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1"/><circle cx="12" cy="12" r="4"/></>}
    {name === "activity" && <><path d="M4 5h16v15H4zM8 3v4m8-4v4M4 9h16"/><path d="M8 14h3m2 0h3M8 17h5"/></>}
    {name === "review" && <><path d="M4 5h10v14H4zM7 9h4m-4 3h3"/><circle cx="17" cy="16" r="3"/><path d="m19.2 18.2 2 2"/></>}
    {name === "timer" && <><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6m-3 0v3m5.7 1.3 1.5-1.5"/></>}
    {name === "roadmap" && <><circle cx="5" cy="19" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 18c3-1 1-5 3-6m4-1c3-1 1-5 3-6"/></>}
    {name === "defense" && <><path d="M3 20V9l4 2V7l5 3V6l5 3V7l4-2v15H3Z"/><path d="M9 20v-5h6v5"/></>}
    {name === "survival" && <><path d="M3 13h3l2-4h7l3 4h3v5h-3a2 2 0 0 1-4 0h-4a2 2 0 0 1-4 0H3z"/><path d="M11 9V6h5l2 3"/></>}
    {name === "document" && <><path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6m-6 4h6"/></>}
    {name === "practice" && <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h.01M10 9h.01M13 9h.01M16 9h.01M7 12h.01M10 12h.01M13 12h.01M16 12h.01M8 15h8"/></>}
    {name === "speed-text" && <><path d="M6 3h8l4 4v14H6zM14 3v5h5M9 12h6m-6 4h4"/><path d="M2 9h2m-2 4h2m-2 4h2"/></>}
    {name === "completed" && <><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></>}
    {name === "keyboard" && <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M6.5 9h.01M9.5 9h.01M12.5 9h.01M15.5 9h.01M18 9h.01M6.5 12h.01M9.5 12h.01M12.5 12h.01M15.5 12h.01M18 12h.01M8 15h8"/></>}
    {name === "week" && <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M7 14h3m4 0h3m-10 3h3"/></>}
    {name === "chart" && <><path d="M4 19V5m0 14h17"/><path d="m7 15 4-4 3 2 6-7m-4 0h4v4"/></>}
    {name === "speed" && <><path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 13 4-4M7 18h10"/><circle cx="12" cy="13" r="1"/></>}
    {name === "sessions" && <><path d="M7 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/><rect x="8" y="2.5" width="8" height="4" rx="1"/><path d="m7 13 2 2 4-4m2 4h3"/></>}
    {name === "duration" && <><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6m-3 0v3"/></>}
    {name === "accuracy" && <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>}
  </svg>;
}
function getActivityIcon(kind: string, label: string, detail = ""): DashboardIconName {
  if (kind === "game") return /survival|lái xe/i.test(`${label} ${detail}`) ? "survival" : "defense";
  if (kind === "speed") return /văn bản/i.test(`${label} ${detail}`) ? "speed-text" : "timer";
  if (kind === "practice") return "practice";
  return "completed";
}
function Recommendation({ icon, tone, href, title, detail }: { icon: Exclude<DashboardIconName, "recommend" | "activity" | "survival" | "speed-text" | "completed">; tone: "amber" | "blue" | "mint" | "violet"; href: string; title: string; detail: string }) {
  return <Link href={href} className="dashboard-recommendation">
    <span className={`dashboard-recommendation-icon is-${tone}`} aria-hidden="true"><DashboardIcon name={icon} /></span>
    <span className="dashboard-recommendation-copy"><strong>{title}</strong><small>{detail}</small></span>
    <b aria-hidden="true">›</b>
  </Link>;
}
function getChartTicks<T extends { day: string }>(points: T[]) {
  if (points.length <= 4) return points;
  return [points[0], points[Math.round((points.length - 1) / 3)], points[Math.round(((points.length - 1) * 2) / 3)], points[points.length - 1]]
    .filter((point, index, ticks) => ticks.findIndex((tick) => tick.day === point.day) === index);
}
function formatChartDate(day: string, includeYear: boolean) {
  const [year, month, date] = day.split("-");
  return includeYear ? `${date}/${month}/${year}` : `${date}/${month}`;
}
function formatDuration(ms: number) {
  if (!ms) return "—";
  const minutes = Math.floor(ms / 60000);
  if (minutes === 0) return "<1 phút";
  return minutes < 60 ? `${minutes} phút` : `${Math.floor(minutes / 60)} giờ ${minutes % 60} phút`;
}
