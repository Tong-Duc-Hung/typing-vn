"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { AreaTrendChart } from "./ResponsiveChart";

type Point = { day: string; attempts: number; avgWpm: number | null; avgAccuracy: number | null };
type ActivityItem = { key: string; label: string; attempts: number; series: { points: Point[] } };
type Activity = Omit<ActivityItem, "key"> & { key: "ROADMAP" | "PRACTICE" | "SPEED_TEST"; items: ActivityItem[] };

const sourceNames: Record<Activity["key"], string> = {
  ROADMAP: "Lộ trình luyện",
  PRACTICE: "Luyện tập tự do",
  SPEED_TEST: "Kiểm tra tốc độ",
};
const colors: Record<Activity["key"], string> = {
  ROADMAP: "#38bdf8",
  PRACTICE: "#a78bfa",
  SPEED_TEST: "#fbbf24",
};
const fmt = (value: number | null, digits = 1) =>
  value === null ? "—" : value.toLocaleString("vi-VN", { maximumFractionDigits: digits });

export default function StatsActivityPanel({ activities }: { activities: Activity[] }) {
  const [selectedSourceKey, setSelectedSourceKey] = useState<Activity["key"]>("ROADMAP");
  const [selectedItemKey, setSelectedItemKey] = useState("ALL");
  const [itemMenuOpen, setItemMenuOpen] = useState(false);
  const itemMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!itemMenuRef.current?.contains(event.target as Node)) setItemMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setItemMenuOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);
  const source = activities.find((a) => a.key === selectedSourceKey) ?? activities[0];
  if (!source) return null;

  const selectedItem = selectedItemKey === "ALL" ? null : source.items.find((i) => i.key === selectedItemKey) ?? null;
  const current = selectedItem ?? source;
  const points = current.series.points;

  const wpmEntries = points.flatMap((p) => (p.avgWpm === null ? [] : [{ value: p.avgWpm, weight: Math.max(1, p.attempts) }]));
  const accEntries = points.flatMap((p) => (p.avgAccuracy === null ? [] : [{ value: p.avgAccuracy, weight: Math.max(1, p.attempts) }]));

  const lastWpm = wpmEntries.length ? wpmEntries[wpmEntries.length - 1].value : null;
  const wpmWeightSum = wpmEntries.reduce((s, e) => s + e.weight, 0);
  const avgWpm = wpmWeightSum > 0 ? wpmEntries.reduce((s, e) => s + e.value * e.weight, 0) / wpmWeightSum : null;
  const bestWpm = wpmEntries.length ? wpmEntries.reduce((m, e) => (e.value > m ? e.value : m), wpmEntries[0].value) : null;

  const lastAccuracy = accEntries.length ? accEntries[accEntries.length - 1].value : null;
  const accWeightSum = accEntries.reduce((s, e) => s + e.weight, 0);
  const avgAccuracy = accWeightSum > 0 ? accEntries.reduce((s, e) => s + e.value * e.weight, 0) / accWeightSum : null;

  const activityLabel = current === source ? sourceNames[source.key] : current.label;
  const accent = colors[source.key];

  const wpmPoints = points.flatMap((p) =>
    p.avgWpm === null
      ? []
      : [{
          day: p.day,
          value: p.avgWpm,
          attempts: p.attempts,
          secondary: p.avgAccuracy !== null ? `${fmt(p.avgAccuracy)}%` : undefined,
        }]
  );
  const accPoints = points.flatMap((p) =>
    p.avgAccuracy === null
      ? []
      : [{
          day: p.day,
          value: p.avgAccuracy,
          attempts: p.attempts,
          secondary: p.avgWpm !== null ? `${fmt(p.avgWpm)} WPM` : undefined,
        }]
  );

  return (
    <section className="st-card st-activity-card" style={{ "--st-act": accent } as CSSProperties}>
      <header className="st-card-head">
        <div className="st-card-title">
          <span className="st-icon-badge is-blue" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M4 19V11m5 8V6m5 13v-9m5 9V4M2 19h20" /></svg>
          </span>
          <div>
            <h2>Lượt luyện, tốc độ &amp; độ chính xác</h2>
            <p>Phân tích diễn biến tốc độ gõ (WPM) và độ chính xác (%) theo từng nguồn luyện tập</p>
          </div>
        </div>

        <div className="st-seg-control" role="tablist" aria-label="Nguồn hoạt động luyện tập">
          {activities.map((activity) => (
            <button
              key={activity.key}
              type="button"
              role="tab"
              aria-selected={source.key === activity.key}
              className={source.key === activity.key ? "is-active" : ""}
              onClick={() => { setSelectedSourceKey(activity.key); setSelectedItemKey("ALL"); setItemMenuOpen(false); }}
            >
              <span>{sourceNames[activity.key]}</span>
              <b className="mono">{activity.attempts}</b>
            </button>
          ))}
        </div>
      </header>

      <div className={`st-subfilter${itemMenuOpen ? " is-open" : ""}`} ref={itemMenuRef}>
        <button
          type="button"
          className="st-subfilter-trigger"
          aria-expanded={itemMenuOpen}
          aria-haspopup="listbox"
          onClick={() => setItemMenuOpen((open) => !open)}
        >
          <span className="st-subfilter-copy">
            <small>Lọc chi tiết</small>
            <strong>{selectedItem?.label ?? "Tất cả"}</strong>
          </span>
          <b className="mono">{selectedItem?.attempts ?? source.attempts}</b>
          <span className="st-subfilter-actions" aria-hidden="true">
            <span className="st-subfilter-trigger-icon">
              <svg viewBox="0 0 24 24" fill="none"><path d="M4 5h16l-6.5 7.2v5.2l-3 1.8v-7L4 5Z" /></svg>
            </span>
            <span className="st-subfilter-chevron">
              <svg viewBox="0 0 20 20" fill="none"><path d="m5.5 7.5 4.5 4.5 4.5-4.5" /></svg>
            </span>
          </span>
        </button>
        {itemMenuOpen && (
          <div className="st-subfilter-popover">
            <div className="st-sub-list" role="listbox" aria-label={`Lọc chi tiết ${sourceNames[source.key]}`}>
              {[{ key: "ALL", label: "Tất cả", attempts: source.attempts }, ...source.items]
                .map((item) => {
                  const active = selectedItemKey === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="option"
                      aria-selected={active}
                      className={`st-sub-pill${active ? " is-active" : ""}`}
                      onClick={() => { setSelectedItemKey(item.key); setItemMenuOpen(false); }}
                    >
                      <span>{item.label}</span>
                      <b className="mono">{item.attempts}</b>
                    </button>
                  );
                })}
            </div>
          </div>
        )}
      </div>

      
      <div className="st-act-kpis">
        <article className="st-act-kpi">
          <small>Tổng lượt luyện</small>
          <strong className="mono">{current.attempts.toLocaleString("vi-VN")} <em>lượt</em></strong>
          <span>{points.length} ngày có hoạt động</span>
        </article>
        <article className="st-act-kpi is-accent">
          <small>Tốc độ trung bình</small>
          <strong className="mono">{fmt(avgWpm)}{avgWpm !== null && <em> WPM</em>}</strong>
          <span>Gần nhất: {fmt(lastWpm)}{lastWpm !== null ? " WPM" : ""}</span>
        </article>
        <article className="st-act-kpi is-mint">
          <small>Độ chính xác TB</small>
          <strong className="mono">{fmt(avgAccuracy)}{avgAccuracy !== null && "%"}</strong>
          <span>Gần nhất: {fmt(lastAccuracy)}{lastAccuracy !== null ? "%" : ""}</span>
        </article>
        <article className="st-act-kpi is-amber">
          <small>Đỉnh tốc độ ngày</small>
          <strong className="mono">{fmt(bestWpm)}{bestWpm !== null && <em> WPM</em>}</strong>
          <span>Mục đang xem: {activityLabel}</span>
        </article>
      </div>

      
      <div className="st-activity-charts-2col">
        <section className="st-chart-box">
          <div className="st-chart-head">
            <div>
              <h3>Tốc độ gõ theo ngày (WPM)</h3>
              <span className="st-chart-latest mono">
                TB: <b>{fmt(avgWpm)}{avgWpm !== null ? " WPM" : ""}</b> · Gần nhất: <b>{fmt(lastWpm)}{lastWpm !== null ? " WPM" : ""}</b>
              </span>
            </div>
            <span className="st-legend-pill">
              <i style={{ background: accent }} aria-hidden="true" />
              Net WPM
            </span>
          </div>
          <AreaTrendChart
            points={wpmPoints}
            color={accent}
            unit="WPM"
            height={224}
            ariaLabel={`Tốc độ WPM theo ngày - ${activityLabel}`}
          />
        </section>

        <section className="st-chart-box">
          <div className="st-chart-head">
            <div>
              <h3>Độ chính xác theo ngày (%)</h3>
              <span className="st-chart-latest mono">
                TB: <b>{fmt(avgAccuracy)}{avgAccuracy !== null ? "%" : ""}</b> · Gần nhất: <b>{fmt(lastAccuracy)}{lastAccuracy !== null ? "%" : ""}</b>
              </span>
            </div>
            <span className="st-legend-pill is-mint">
              <i aria-hidden="true" />
              Chính xác
            </span>
          </div>
          <AreaTrendChart
            points={accPoints}
            color="#34d399"
            unit="%"
            isPercent
            height={224}
            ariaLabel={`Độ chính xác theo ngày - ${activityLabel}`}
          />
        </section>
      </div>
    </section>
  );
}
