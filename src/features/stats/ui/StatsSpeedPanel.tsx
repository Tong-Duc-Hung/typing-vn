"use client";

import { useState } from "react";
import Link from "next/link";
import StatsTrendChart from "@/features/stats/ui/StatsTrendChart";
import { EXAM_CONFIG, EXAM_LEVELS, type ExamKind } from "@/features/speed-test/domain/config";
import type { ExamProgress } from "@/features/speed-test/domain/progress";

type Point = { day: string; attempts: number; avgWpm: number | null; avgAccuracy: number | null };
type SpeedType = {
  key: "TIMED_30" | "TIMED_60" | "TIMED_120" | "FIXED_SHORT" | "FIXED_MEDIUM" | "FIXED_LONG";
  attempts: number;
  maxWpm: number | null;
  series: { points: Point[] };
};

const TYPE_LABELS: Record<SpeedType["key"], string> = {
  TIMED_30: "Gõ từ · 30 giây",
  TIMED_60: "Kiểm tra gõ từ",
  TIMED_120: "Gõ từ · 120 giây",
  FIXED_SHORT: "Văn bản · Đoạn ngắn",
  FIXED_MEDIUM: "Văn bản · Đoạn vừa",
  FIXED_LONG: "Kiểm tra văn bản",
};

const PRIMARY_TYPE_KEYS = new Set<SpeedType["key"]>(["TIMED_60", "FIXED_LONG"]);

const fmtNum = (value: number | null) =>
  value === null ? "—" : value.toLocaleString("vi-VN", { maximumFractionDigits: 1 });

const GROUP_SPECS = [
  {
    key: "speed",
    kind: "speed" as const,
    title: "Kiểm tra gõ từ",
    tag: "GÕ TỪ",
    href: "/speed-test/time",
    typeKeys: ["TIMED_30", "TIMED_60", "TIMED_120"] as SpeedType["key"][],
  },
  {
    key: "text",
    kind: "text" as const,
    title: "Kiểm tra Văn bản",
    tag: "VĂN BẢN",
    href: "/speed-test/text",
    typeKeys: ["FIXED_SHORT", "FIXED_MEDIUM", "FIXED_LONG"] as SpeedType["key"][],
  },
];

export default function StatsSpeedPanel({
  tests,
  progress,
}: {
  tests: SpeedType[];
  progress: Record<ExamKind, ExamProgress>;
}) {
  const defaultType =
    tests.find((t) => t.attempts > 0)?.key ?? "TIMED_60";
  const [selectedType, setSelectedType] = useState<SpeedType["key"]>(defaultType);
  const selected = tests.find((test) => test.key === selectedType) ?? tests[0];

  return (
    <section className="st-card st-speed-card">
      <header className="st-card-head">
        <div className="st-card-title">
          <span className="st-icon-badge is-amber" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M13 2 5 13h6l-1 9 9-12h-6l0-8Z" /></svg>
          </span>
          <div>
            <h2>Kiểm tra tốc độ, kỷ lục &amp; xu hướng</h2>
            <p>Kỷ lục WPM, cấp bậc hiện tại và xu hướng theo từng loại bài kiểm tra</p>
          </div>
        </div>
        <Link href="/speed-test/time" className="st-action-link">
          Kiểm tra ngay <span aria-hidden="true">→</span>
        </Link>
      </header>

      <div className="st-speed-groups">
        {GROUP_SPECS.map((group) => {
          const groupTests = group.typeKeys
            .map((key) => tests.find((t) => t.key === key))
            .filter((t): t is SpeedType => Boolean(t));
          const attempts = groupTests.reduce((sum, t) => sum + t.attempts, 0);
          const maxWpms = groupTests.map((t) => t.maxWpm).filter((v): v is number => v !== null);
          const best = maxWpms.length ? Math.max(...maxWpms) : null;
          const level = progress[group.kind].bestLevel;
          const currentLevel = level ? EXAM_LEVELS[level - 1] : null;
          const nextLevel = level < EXAM_LEVELS.length ? EXAM_LEVELS[level] : null;

          return (
            <article className={`st-speed-group is-${group.key}`} key={group.key}>
              <div className="st-speed-group-top">
                <span className="st-mode-tag">{group.tag}</span>
                <h3>{group.title}</h3>
                <span className="st-pill mono">{attempts.toLocaleString("vi-VN")} lượt</span>
              </div>

              <div className="st-speed-highlights">
                <div className="st-speed-record">
                  <small>Kỷ lục cá nhân</small>
                  <div className="st-speed-record-val">
                    <strong className="mono">{fmtNum(best)}</strong>
                    {best !== null && <span>WPM</span>}
                  </div>
                </div>

                <div className="st-speed-rank">
                  <div className="st-speed-rank-head">
                    <small>Cấp bậc hiện tại</small>
                    <span className="mono">{level}/{EXAM_LEVELS.length}</span>
                  </div>
                  <strong>{currentLevel?.label ?? "Chưa xếp hạng"}</strong>
                  <div className="st-rank-bars" aria-label={`Đạt ${level} trên ${EXAM_LEVELS.length} cấp`}>
                    {EXAM_LEVELS.map((lv) => (
                      <i key={lv.id} className={lv.id <= level ? "is-on" : ""} />
                    ))}
                  </div>
                  <span className="st-speed-rank-next">
                    {nextLevel
                      ? `Mục tiêu tiếp: ${nextLevel.label} (${EXAM_CONFIG[group.kind].minWpm[nextLevel.id - 1]} WPM)`
                      : "Đã chinh phục cấp cao nhất"}
                  </span>
                </div>
              </div>

              <div className="st-speed-types" role="group" aria-label={`Chọn loại ${group.title}`}>
                {groupTests
                  .filter((test) => PRIMARY_TYPE_KEYS.has(test.key) || test.attempts > 0)
                  .map((test) => {
                  const active = selected?.key === test.key;
                  return (
                    <button
                      key={test.key}
                      type="button"
                      className={`st-type-pill${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setSelectedType(test.key)}
                    >
                      <span className="st-type-name">{TYPE_LABELS[test.key]}</span>
                      <strong className="mono">
                        {fmtNum(test.maxWpm)}
                        {test.maxWpm !== null && <em> WPM</em>}
                      </strong>
                      <small>{test.attempts} lượt</small>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>

      {selected && (
        <div className="st-speed-trend-block">
          <div className="st-trend-bar">
            <div>
              <strong>Xu hướng chi tiết · {TYPE_LABELS[selected.key]}</strong>
              <span>Nhấn vào từng mốc bên trên để chuyển biểu đồ tương ứng</span>
            </div>
            <span className="st-pill mono">{selected.attempts} lượt trong khoảng chọn</span>
          </div>

          {selected.series.points.length >= 1 ? (
            <div className="st-trends-2col">
              <StatsTrendChart title="Tốc độ WPM theo ngày" points={selected.series.points} metric="avgWpm" tone="violet" />
              <StatsTrendChart title="Độ chính xác theo ngày" points={selected.series.points} metric="avgAccuracy" />
            </div>
          ) : (
            <div className="st-empty-inline">
              Chưa có lượt kiểm tra nào cho mục <b>{TYPE_LABELS[selected.key]}</b> trong khoảng thời gian này.
            </div>
          )}
        </div>
      )}
    </section>
  );
}
