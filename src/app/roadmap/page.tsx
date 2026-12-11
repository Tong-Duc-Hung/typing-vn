import Link from "next/link";
import { curriculumOutline } from "@/curriculum/loader";
import { requirePageUser } from "@/features/auth/server/page-session";
import { getProgress } from "@/features/curriculum/server/progress";
import PageHeading from "@/components/PageHeading";
import RoadmapRefresh from "./RoadmapRefresh";

const STATUS = { NEW: "Chưa làm", TRIED: "Đã luyện", PASSED: "Đã đạt" } as const;

export default async function Roadmap({ searchParams }: { searchParams: Promise<{ level?: string }> }) {
  const user = await requirePageUser();
  const [levels, p] = [curriculumOutline(), await getProgress(user.id)];
  const requestedLevel = Number((await searchParams).level);
  const highestUnlockedLevel = [...levels].reverse().find((level) => p.unlocked[level.level])?.level ?? 1;
  const selectedLevel = Number.isInteger(requestedLevel) && requestedLevel >= 1 && requestedLevel <= levels.length ? requestedLevel : highestUnlockedLevel;
  const visibleLevels = levels.filter((level) => level.level === selectedLevel);
  const selectedLevelInfo = visibleLevels[0];
  const selectedTotal = selectedLevelInfo?.totalLessons ?? 0;
  const selectedProgress = p.passedByLevel[selectedLevel] ?? 0;
  const progressPercent = selectedTotal > 0 ? Math.round((selectedProgress / selectedTotal) * 100) : 0;
  return (
    <div className="roadmap-page">
      <RoadmapRefresh />
      <PageHeading
        eyebrow="HÀNH TRÌNH HỌC TẬP"
        title={`Cấp ${selectedLevel}`}
        description={selectedLevelInfo?.description ?? "Hoàn thành từng bài học để nâng cao tốc độ và độ chính xác."}
        icon="⌖"
        meta={<div className="roadmap-hero-stat"><strong>{progressPercent}%</strong><span>hoàn thành</span></div>}
      />
      {visibleLevels.map((lv) => {
        const open = p.unlocked[lv.level];
        const stars = p.maxStars[lv.level] ?? 0;
        const lvPassed = p.passedByLevel[lv.level] ?? 0;
        const lvPercent = lv.totalLessons > 0 ? Math.round((lvPassed / lv.totalLessons) * 100) : 0;
        return (
          <section key={lv.level} className={`roadmap-level roadmap-board ${open ? "is-open" : "is-locked-level"}`} aria-labelledby={`lv${lv.level}`}>
            <div className="roadmap-board-header">
              <div className="roadmap-level-number">{String(lv.level).padStart(2, "0")}</div>
              <div className="roadmap-level-title"><span>CẤP ĐỘ {lv.level}</span><div className="roadmap-level-name-row"><h2 id={`lv${lv.level}`}>{lv.name}</h2><span className="roadmap-level-stars" aria-label={`${stars} trên 3 sao`}>{"★".repeat(stars)}{"☆".repeat(3 - stars)}</span></div></div>
              <div className="roadmap-board-summary"><strong>{lvPassed}<small>/{lv.totalLessons}</small></strong><span>bài đã đạt</span></div>
              <div className={`roadmap-level-status ${open ? "is-open" : "is-locked"}`}>{open ? "Đang mở" : "Đã khóa"}</div>
            </div>
            <div className="roadmap-level-bar"><span style={{ width: `${lvPercent}%` }} /></div>
            <div className="roadmap-featured-assessment">
              <span className="roadmap-featured-icon" aria-hidden="true">{open && lv.assessmentAvailable ? "★" : "⌑"}</span>
              <div className="roadmap-featured-copy"><strong>Bài tổng kết cấp {lv.level}</strong><small>{!open ? "Hoàn thành cấp trước và đạt tối thiểu 2/3 sao ở bài tổng kết để mở khóa." : lv.assessmentAvailable ? "Cần độ chính xác từ 95% để được xét sao; đạt tối thiểu 2/3 sao để mở cấp tiếp theo." : "Bài tổng kết đang được biên soạn."}</small></div>
              {open && lv.assessmentAvailable ? <Link href={`/assessment/${lv.level}`} className="roadmap-featured-action">Bắt đầu <span aria-hidden="true">↗</span></Link> : <span className="roadmap-featured-state">{!open ? "Đã khóa" : "Sắp có"}</span>}
            </div>
            <div className="roadmap-board-sections">
              {lv.mains.map((m, idx) => {
                const isLastOdd = lv.mains.length % 2 === 1 && idx === lv.mains.length - 1;
                return (
                <section key={m.main} className={`roadmap-board-section${isLastOdd ? " roadmap-board-section-full" : ""}`}>
                  <div className="roadmap-main-heading"><h3><span>BÀI {String(m.main).padStart(2, "0")}</span>{m.title}</h3>{p.mainDone[`${lv.level}-${m.main}`] && <span className="roadmap-main-done">✓ Hoàn thành</span>}</div>
                  {m.objective && <p style={{ margin: "0 0 11px", color: "var(--mute)", fontSize: "12px", lineHeight: 1.5 }}>{m.objective}</p>}
                  <div className="roadmap-lessons">
                    {m.lessons.map((l) => {
                      const st = p.statusById[l.id] ?? "NEW";
                      const inner = <><span className="roadmap-lesson-number">{String(l.sub).padStart(2, "0")}</span><span className="roadmap-lesson-focus">{l.focus}</span><span className={`roadmap-lesson-status ${st === "PASSED" ? "is-passed" : st === "TRIED" ? "is-tried" : ""}`}>{!l.available ? "Sắp có" : STATUS[st]}</span></>;
                      return <div key={l.id}>{open && l.available ? <Link href={`/lesson/${l.id}`} className="roadmap-lesson">{inner}<span className="roadmap-lesson-arrow" aria-hidden="true">→</span></Link> : <div className="roadmap-lesson is-disabled" aria-disabled="true">{inner}</div>}</div>;
                    })}
                  </div>
                </section>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
