"use client";
import type { CSSProperties } from "react";
import "./accuracy-ring.css";

const fmtPct = (v: number) =>
  new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(v);

export default function AccuracyRing({
  value,
  label = "Chính xác",
  size = 128,
  tone,
}: {
  value: number;
  label?: string;
  size?: number;
  tone?: "mint" | "amber" | "coral" | "blue";
}) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const resolvedTone =
    tone ?? (clamped >= 95 ? "mint" : clamped >= 85 ? "amber" : "coral");

  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className={`acc-ring is-${resolvedTone}`}
      style={{ "--ring-default-size": `${size}px` } as CSSProperties}
      aria-label={`${label}: ${fmtPct(clamped)}%`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className="acc-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          className="acc-ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="acc-ring-center">
        <strong className="mono">{fmtPct(clamped)}%</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
