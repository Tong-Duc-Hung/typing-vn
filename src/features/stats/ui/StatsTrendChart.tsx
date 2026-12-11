"use client";
import type { ReactNode } from "react";
import { AreaTrendChart } from "./ResponsiveChart";

type Point = { day: string; attempts?: number; avgWpm: number | null; avgAccuracy: number | null };

const fmtVal = (v: number) => v.toLocaleString("vi-VN", { maximumFractionDigits: 1 });

export default function StatsTrendChart({
  title,
  points,
  metric,
  tone = "blue",
  control,
}: {
  title: string;
  points: Point[];
  metric: "avgWpm" | "avgAccuracy";
  tone?: "blue" | "violet";
  control?: ReactNode;
}) {
  const isPercent = metric === "avgAccuracy";
  const colorKey = isPercent ? "mint" : tone;
  const strokeHex =
    colorKey === "mint" ? "#34d399" : colorKey === "violet" ? "#a78bfa" : "#38bdf8";

  const chartPoints = points.flatMap((point) => {
    const val = point[metric];
    if (val === null) return [];
    const other = isPercent
      ? point.avgWpm !== null ? `${fmtVal(point.avgWpm)} WPM` : undefined
      : point.avgAccuracy !== null ? `${fmtVal(point.avgAccuracy)}% chính xác` : undefined;
    return [{ day: point.day, value: val, attempts: point.attempts, secondary: other }];
  });

  const latest = chartPoints.length ? chartPoints[chartPoints.length - 1].value : null;

  return (
    <section className="st-chart-box">
      <div className="st-chart-head">
        <div>
          <h3>{title}</h3>
          {latest !== null && (
            <span className="st-chart-latest mono">
              Gần nhất: <b>{fmtVal(latest)}{isPercent ? "%" : " WPM"}</b>
            </span>
          )}
        </div>
        {control ?? (
          <span className={`st-legend-pill is-${colorKey}`}>
            <i aria-hidden="true" />
            {isPercent ? "Chính xác" : "WPM"}
          </span>
        )}
      </div>

      <AreaTrendChart
        points={chartPoints}
        color={strokeHex}
        unit={isPercent ? "%" : "WPM"}
        isPercent={isPercent}
        height={200}
        ariaLabel={title}
      />
    </section>
  );
}
