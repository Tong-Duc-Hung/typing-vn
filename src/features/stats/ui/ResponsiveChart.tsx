"use client";

import { useEffect, useId, useRef, useState } from "react";

function useContainerWidth(initial = 480) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(initial);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const next = Math.floor(el.getBoundingClientRect().width);
      if (next > 60) setWidth(next);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return { ref, width };
}

const formatDay = (day: string) => {
  const parts = day.split("-");
  if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
  return day.slice(5).replace("-", "/");
};

const fmtNum = (v: number, digits = 1) =>
  v.toLocaleString("vi-VN", { maximumFractionDigits: digits });

const CHART_FILL_START_OPACITY = 0.52;
const CHART_FILL_END_OPACITY = 0.18;

                                                                                                 
function monotonePath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }

  const n = pts.length;
  const dx: number[] = [];
  const dy: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx[i] = pts[i + 1].x - pts[i].x;
    dy[i] = pts[i + 1].y - pts[i].y;
    m[i] = dx[i] !== 0 ? dy[i] / dx[i] : 0;
  }

  const tangents: number[] = new Array(n).fill(0);
  tangents[0] = m[0];
  tangents[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (m[i - 1] + m[i]) / 2;
    }
  }

  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const a = tangents[i] / m[i];
      const b = tangents[i + 1] / m[i];
      const sq = a * a + b * b;
      if (sq > 9) {
        const t = 3 / Math.sqrt(sq);
        tangents[i] = t * a * m[i];
        tangents[i + 1] = t * b * m[i];
      }
    }
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const seg = dx[i] / 3;
    const cp1x = pts[i].x + seg;
    const cp1y = pts[i].y + tangents[i] * seg;
    const cp2x = pts[i + 1].x - seg;
    const cp2y = pts[i + 1].y - tangents[i + 1] * seg;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
}

function pickIndices(count: number, maxLabels: number): number[] {
  if (count <= 0) return [];
  const cap = Math.max(1, Math.min(count, maxLabels));
  if (cap === 1) return [0];
  const out: number[] = [];
  for (let i = 0; i < cap; i++) {
    const idx = Math.round((i * (count - 1)) / (cap - 1));
    if (!out.includes(idx)) out.push(idx);
  }
  return out;
}

export interface TrendPoint {
  day: string;
  value: number;
  attempts?: number;
  secondary?: string;
}

export function AreaTrendChart({
  points,
  color,
  unit = "",
  isPercent = false,
  height = 220,
  emptyText = "Chưa có dữ liệu trong khoảng thời gian này.",
  ariaLabel,
}: {
  points: TrendPoint[];
  color: string;
  unit?: string;
  isPercent?: boolean;
  height?: number;
  emptyText?: string;
  ariaLabel: string;
}) {
  const { ref, width } = useContainerWidth(520);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const gradId = `st-area-${useId().replace(/:/g, "")}`;

  if (points.length === 0) {
    return <div className="st-empty-inline">{emptyText}</div>;
  }

  const padL = 50;
  const padR = 18;
  const padT = 22;
  const padB = 32;
  const plotW = Math.max(80, width - padL - padR);
  const plotH = Math.max(60, height - padT - padB);
  const baseY = padT + plotH;

  const vals = points.map((p) => p.value);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const avgVal = vals.reduce((s, v) => s + v, 0) / vals.length;

  let yMin = 0;
  let yMax = 100;
  if (isPercent) {
    yMax = 100;
    yMin = rawMin >= 55 ? Math.max(0, Math.floor((rawMin - 10) / 10) * 10) : 0;
    if (yMax - yMin < 20) yMin = Math.max(0, yMax - 20);
  } else {
    yMin = 0;
    const padded = Math.max(10, rawMax * 1.15);
    const step = padded <= 40 ? 10 : padded <= 120 ? 20 : 40;
    yMax = Math.ceil(padded / step) * step;
  }

  const yRange = Math.max(1, yMax - yMin);
  const mapY = (v: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, v));
    return padT + plotH - ((clamped - yMin) / yRange) * plotH;
  };
  const mapX = (i: number) =>
    points.length === 1
      ? padL + plotW / 2
      : padL + (i / (points.length - 1)) * plotW;

  const coords = points.map((p, i) => ({ x: mapX(i), y: mapY(p.value), p }));
  const yTicks = [0, 1, 2, 3].map((k) => Math.round(yMax - (k / 3) * yRange));
  const avgY = mapY(avgVal);

  const lineD = monotonePath(coords);
  const areaD =
    coords.length > 1
      ? `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${baseY} L ${coords[0].x.toFixed(1)} ${baseY} Z`
      : "";

  const maxXLabels = Math.max(2, Math.floor(plotW / 76));
  const xLabelIdx = pickIndices(points.length, maxXLabels);

  const active = hoverIdx !== null ? coords[hoverIdx] : null;
  const tipLeft = active ? Math.max(padL + 6, Math.min(width - 166, active.x - 74)) : 0;

  return (
    <div
      ref={ref}
      className="st-chart-canvas"
      style={{ height }}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ display: "block", width: "100%", height }}
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={CHART_FILL_START_OPACITY} />
            <stop offset="100%" stopColor={color} stopOpacity={CHART_FILL_END_OPACITY} />
          </linearGradient>
        </defs>

        
        <text x={padL - 8} y={12} textAnchor="end" className="st-axis-unit mono">
          {isPercent ? "%" : unit || "WPM"}
        </text>

        
        {yTicks.map((tv, idx) => {
          const y = padT + (idx / (yTicks.length - 1)) * plotH;
          return (
            <g key={idx}>
              {idx < yTicks.length - 1 && (
                <line x1={padL} y1={y} x2={width - padR} y2={y} className="st-gridline" />
              )}
              <line x1={padL - 4} y1={y} x2={padL} y2={y} className="st-axis-tick" />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" className="st-axis-text mono">
                {tv}{isPercent ? "%" : ""}
              </text>
            </g>
          );
        })}

        
        <line x1={padL} y1={padT} x2={padL} y2={baseY} className="st-axis-line" />
        <line x1={padL} y1={baseY} x2={width - padR} y2={baseY} className="st-axis-line" />

        
        {coords.length >= 2 && (
          <line
            x1={padL}
            y1={avgY}
            x2={width - padR}
            y2={avgY}
            stroke={color}
            strokeOpacity={0.3}
            strokeWidth={1.1}
            strokeDasharray="4 4"
          />
        )}

        
        {coords.length === 1 && (
          <g>
            <rect
              x={coords[0].x - 20}
              y={coords[0].y}
              width={40}
              height={Math.max(4, baseY - coords[0].y)}
              rx={6}
              fill={`url(#${gradId})`}
              stroke={color}
              strokeOpacity={0.55}
              strokeWidth={1.3}
            />
            <text
              x={coords[0].x}
              y={Math.max(14, coords[0].y - 8)}
              textAnchor="middle"
              className="st-bar-val mono"
              fill={color}
            >
              {fmtNum(coords[0].p.value)}{isPercent ? "%" : ""}
            </text>
          </g>
        )}

        
        {areaD && <path d={areaD} fill={`url(#${gradId})`} />}
        {coords.length > 1 && (
          <path
            d={lineD}
            fill="none"
            stroke={color}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        
        {active && (
          <line
            x1={active.x}
            y1={padT}
            x2={active.x}
            y2={baseY}
            stroke={color}
            strokeOpacity={0.5}
            strokeWidth={1.2}
            strokeDasharray="3 3"
          />
        )}

        
        {coords.map((c, idx) => {
          const isAct = hoverIdx === idx;
          const showDot = coords.length <= 20 || isAct;
          if (!showDot) return null;
          return (
            <g key={c.p.day}>
              {isAct && <circle cx={c.x} cy={c.y} r={8.5} fill={color} fillOpacity={0.22} />}
              <circle
                cx={c.x}
                cy={c.y}
                r={isAct ? 4.8 : 3.3}
                fill={color}
                stroke="var(--panel)"
                strokeWidth={isAct ? 1.8 : 1.4}
              />
            </g>
          );
        })}

        
        {xLabelIdx.map((idx) => {
          const c = coords[idx];
          const anchor =
            coords.length > 1 && idx === 0
              ? "start"
              : coords.length > 1 && idx === coords.length - 1
                ? "end"
                : "middle";
          return (
            <g key={c.p.day}>
              <line x1={c.x} y1={baseY} x2={c.x} y2={baseY + 4} className="st-axis-tick" />
              <text
                x={c.x}
                y={height - 8}
                textAnchor={anchor}
                className="st-axis-text mono"
              >
                {formatDay(c.p.day)}
              </text>
            </g>
          );
        })}

        
        {coords.map((c, idx) => {
          const prevX = idx === 0 ? padL : (coords[idx - 1].x + c.x) / 2;
          const nextX = idx === coords.length - 1 ? width - padR : (c.x + coords[idx + 1].x) / 2;
          return (
            <rect
              key={`hit-${c.p.day}`}
              x={prevX}
              y={padT}
              width={Math.max(4, nextX - prevX)}
              height={plotH}
              fill="transparent"
              style={{ cursor: "crosshair" }}
              tabIndex={0}
              role="button"
              aria-label={`${formatDay(c.p.day)}: ${fmtNum(c.p.value)}${isPercent ? "%" : unit ? ` ${unit}` : ""}`}
              onMouseEnter={() => setHoverIdx(idx)}
              onFocus={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(idx)}
            />
          );
        })}
      </svg>

      {active && (
        <div className="st-chart-tip" style={{ left: tipLeft, top: 8 }}>
          <div className="st-tip-day mono">{formatDay(active.p.day)}</div>
          <div className="st-tip-val mono" style={{ color }}>
            {fmtNum(active.p.value)}{isPercent ? "%" : unit ? ` ${unit}` : ""}
          </div>
          {active.p.attempts !== undefined && (
            <div className="st-tip-sub">{active.p.attempts} lượt{active.p.secondary ? ` · ${active.p.secondary}` : ""}</div>
          )}
        </div>
      )}
    </div>
  );
}

export interface DailyGamePoint {
  day: string;
  defense: number;
  survival: number;
}

export function GroupedDailyBarChart({
  points,
  height = 205,
}: {
  points: DailyGamePoint[];
  height?: number;
}) {
  const { ref, width } = useContainerWidth(520);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const defGrad = `st-def-${useId().replace(/:/g, "")}`;
  const surGrad = `st-sur-${useId().replace(/:/g, "")}`;

  if (points.length === 0) {
    return <div className="st-empty-inline">Chưa có lượt chơi theo ngày trong khoảng thời gian này.</div>;
  }

  const padL = 34;
  const padR = 10;
  const padT = 15;
  const padB = 23;
  const plotW = Math.max(80, width - padL - padR);
  const plotH = Math.max(60, height - padT - padB);
  const baseY = padT + plotH;

  const maxDays = Math.max(4, Math.min(12, Math.floor(plotW / 38)));
  const visible = points.slice(-maxDays);

  const rawMax = Math.max(1, ...visible.map((p) => Math.max(p.defense, p.survival)));
  const step = rawMax <= 3 ? 1 : rawMax <= 8 ? 2 : Math.ceil((rawMax * 1.15) / 4);
  const yMax = Math.max(step * 2, Math.ceil((rawMax * 1.15) / step) * step);
  const tickCount = yMax <= 4 ? yMax : 4;
  const yTicks = Array.from({ length: tickCount + 1 }, (_, i) => Math.round(yMax - (i / tickCount) * yMax));

  const slotW = plotW / visible.length;
  const barW = Math.max(8, Math.min(28, (slotW - 14) / 2));
  const pairGap = 6;

  const maxXLabels = Math.max(2, Math.floor(plotW / 54));
  const xLabelIdx = pickIndices(visible.length, maxXLabels);

  const active = hoverIdx !== null ? visible[hoverIdx] : null;
  const activeCx = hoverIdx !== null ? padL + (hoverIdx + 0.5) * slotW : 0;
  const tipLeft = Math.max(padL + 6, Math.min(width - 174, activeCx - 80));

  return (
    <div
      ref={ref}
      className="st-chart-canvas"
      style={{ height }}
      onMouseLeave={() => setHoverIdx(null)}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ display: "block", width: "100%", height }}
        role="img"
        aria-label="Biểu đồ số lượt chơi từng trò chơi theo ngày"
      >
        <defs>
          <linearGradient id={defGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity={CHART_FILL_START_OPACITY} />
            <stop offset="100%" stopColor="#0284c7" stopOpacity={CHART_FILL_END_OPACITY} />
          </linearGradient>
          <linearGradient id={surGrad} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" stopOpacity={CHART_FILL_START_OPACITY} />
            <stop offset="100%" stopColor="#059669" stopOpacity={CHART_FILL_END_OPACITY} />
          </linearGradient>
        </defs>

        
        {yTicks.map((tv, idx) => {
          const y = padT + (idx / (yTicks.length - 1)) * plotH;
          return (
            <g key={idx}>
              {idx < yTicks.length - 1 && (
                <line x1={padL} y1={y} x2={width - padR} y2={y} className="st-gridline" />
              )}
              <line x1={padL - 4} y1={y} x2={padL} y2={y} className="st-axis-tick" />
              <text x={padL - 8} y={y + 3.5} textAnchor="end" className="st-axis-text mono">
                {tv}
              </text>
            </g>
          );
        })}

        
        <line x1={padL} y1={padT} x2={padL} y2={baseY} className="st-axis-line" />
        <line x1={padL} y1={baseY} x2={width - padR} y2={baseY} className="st-axis-line" />

        
        {visible.map((pt, idx) => {
          const cx = padL + (idx + 0.5) * slotW;
          const isAct = hoverIdx === idx;
          const defH = pt.defense > 0 ? Math.max(4, (pt.defense / yMax) * plotH) : 0;
          const surH = pt.survival > 0 ? Math.max(4, (pt.survival / yMax) * plotH) : 0;
          const xDef = cx - barW - pairGap / 2;
          const xSur = cx + pairGap / 2;
          return (
            <g
              key={pt.day}
              style={{ cursor: "pointer" }}
              tabIndex={0}
              role="button"
              aria-label={`${formatDay(pt.day)}: Defense ${pt.defense}, Survival ${pt.survival}`}
              onMouseEnter={() => setHoverIdx(idx)}
              onFocus={() => setHoverIdx(idx)}
              onClick={() => setHoverIdx(idx)}
            >
              {isAct && (
                <rect
                  x={padL + idx * slotW + 2}
                  y={padT}
                  width={Math.max(4, slotW - 4)}
                  height={plotH}
                  rx={6}
                  fill="var(--blue)"
                  fillOpacity={0.08}
                />
              )}
              {defH > 0 && (
                <rect
                  x={xDef}
                  y={baseY - defH}
                  width={barW}
                  height={defH}
                  rx={3.5}
                  fill={`url(#${defGrad})`}
                />
              )}
              {surH > 0 && (
                <rect
                  x={xSur}
                  y={baseY - surH}
                  width={barW}
                  height={surH}
                  rx={3.5}
                  fill={`url(#${surGrad})`}
                />
              )}
              {defH > 0 && (
                <>
                  {isAct && (
                    <circle
                      cx={xDef + barW / 2}
                      cy={baseY - defH}
                      r={8}
                      fill="#38bdf8"
                      fillOpacity={0.22}
                    />
                  )}
                  <circle
                    cx={xDef + barW / 2}
                    cy={baseY - defH}
                    r={isAct ? 4.8 : 3.3}
                    fill="#38bdf8"
                    stroke="var(--panel)"
                    strokeWidth={isAct ? 1.8 : 1.4}
                  />
                </>
              )}
              {surH > 0 && (
                <>
                  {isAct && (
                    <circle
                      cx={xSur + barW / 2}
                      cy={baseY - surH}
                      r={8}
                      fill="#34d399"
                      fillOpacity={0.22}
                    />
                  )}
                  <circle
                    cx={xSur + barW / 2}
                    cy={baseY - surH}
                    r={isAct ? 4.8 : 3.3}
                    fill="#34d399"
                    stroke="var(--panel)"
                    strokeWidth={isAct ? 1.8 : 1.4}
                  />
                </>
              )}
              {defH > 0 && (
                <text
                  x={xDef + barW / 2}
                  y={Math.max(padT + 10, baseY - defH - 8)}
                  textAnchor="middle"
                  className="st-bar-val is-defense mono"
                >
                  {pt.defense}
                </text>
              )}
              {surH > 0 && (
                <text
                  x={xSur + barW / 2}
                  y={Math.max(padT + 10, baseY - surH - 8)}
                  textAnchor="middle"
                  className="st-bar-val is-survival mono"
                >
                  {pt.survival}
                </text>
              )}
              <rect
                x={padL + idx * slotW}
                y={padT}
                width={slotW}
                height={plotH}
                fill="transparent"
              />
            </g>
          );
        })}

        
        {xLabelIdx.map((idx) => {
          const pt = visible[idx];
          const cx = padL + (idx + 0.5) * slotW;
          return (
            <g key={pt.day}>
              <line x1={cx} y1={baseY} x2={cx} y2={baseY + 4} className="st-axis-tick" />
              <text
                x={cx}
                y={height - 8}
                textAnchor="middle"
                className="st-axis-text mono"
              >
                {formatDay(pt.day)}
              </text>
            </g>
          );
        })}
      </svg>

      {active && (
        <div className="st-chart-tip" style={{ left: tipLeft, top: 8 }}>
          <div className="st-tip-day mono">{formatDay(active.day)} · {active.defense + active.survival} lượt</div>
          <div className="st-tip-row"><i style={{ background: "#38bdf8" }} />Phòng thủ thành: <b className="mono">{active.defense}</b></div>
          <div className="st-tip-row"><i style={{ background: "#34d399" }} />Lái xe vượt ải: <b className="mono">{active.survival}</b></div>
        </div>
      )}
    </div>
  );
}
