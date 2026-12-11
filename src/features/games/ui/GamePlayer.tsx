"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import CanvasGame, { type GameOutcome } from "./CanvasGame";
import Leaderboard from "./Leaderboard";

interface Hist {
  id: string;
  gameType: string;
  difficulty: "EASY" | "NORMAL" | "HARD";
  level: number;
  accuracy: number;
  score: number;
  won: boolean;
  createdAt: string;
}

const DIFF_ORDER: readonly ("EASY" | "NORMAL" | "HARD")[] = ["EASY", "NORMAL", "HARD"];
const DIFF_META: Record<"EASY" | "NORMAL" | "HARD", { label: string; tone: string }> = {
  EASY: { label: "Dễ", tone: "is-easy" },
  NORMAL: { label: "Thường", tone: "is-normal" },
  HARD: { label: "Khó", tone: "is-hard" },
};

export default function GamePlayer({ gameType }: { gameType: "TYPING_DEFENSE" | "TYPING_SURVIVAL" }) {
  const [status, setStatus] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [hist, setHist] = useState<Hist[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true;
    setHistoryLoading(true);
    setHistoryError("");
    api<{ rows: Hist[] }>(`/api/games/history?game=${gameType}`)
      .then((r) => {
        if (active) setHist(r.rows);
      })
      .catch((e) => {
        if (active) setHistoryError(`Không tải được lịch sử trò chơi: ${(e as Error).message}`);
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });
    return () => {
      active = false;
    };
  }, [gameType, tick]);

  async function onResult(d: GameOutcome) {
    try {
      await api("/api/results/games", {
        body: {
          game: d.game,
          difficulty: d.difficulty,
          stage: d.stage,
          accuracy: d.accuracy,
          score: d.score,
          won: d.won,
        },
      });
      const diffLabel = DIFF_META[d.difficulty as keyof typeof DIFF_META]?.label ?? d.difficulty;
      setStatus({
        kind: "ok",
        text: `Đã lưu kết quả · ${d.won ? "Thắng" : "Thua"} · ${diffLabel} · Màn ${d.stage} · ${Number(d.score).toLocaleString("vi-VN")} điểm (${d.accuracy}%)`,
      });
      setTick((t) => t + 1);
    } catch (x) {
      setStatus({ kind: "err", text: `Không lưu được kết quả: ${(x as Error).message}` });
    }
  }

  const summary = useMemo(() => {
    const bestBySlot = new Map<string, { difficulty: "EASY" | "NORMAL" | "HARD"; level: number; score: number; accuracy: number; won: boolean }>();
    for (const h of hist) {
      const key = `${h.difficulty}-${h.level}`;
      const prev = bestBySlot.get(key);
      if (!prev || h.score > prev.score || (h.score === prev.score && h.accuracy > prev.accuracy)) {
        bestBySlot.set(key, { difficulty: h.difficulty, level: h.level, score: h.score, accuracy: h.accuracy, won: h.won || prev?.won === true });
      } else if (h.won && !prev.won) {
        bestBySlot.set(key, { ...prev, won: true });
      }
    }

    let totalRecordScore = 0;
    for (const slot of bestBySlot.values()) totalRecordScore += slot.score;

    const byDifficulty = DIFF_ORDER.map((diff) => {
      const allSlots = [...bestBySlot.values()].filter((s) => s.difficulty === diff);
      const slots = allSlots.filter((slot) => slot.won);
      const topSlot = [...allSlots].sort((a, b) => b.score - a.score)[0] ?? null;
      return {
        difficulty: diff,
        stages: slots.length,
        bestScore: topSlot?.score ?? 0,
        bestLevel: topSlot?.level ?? null,
      };
    });

    return {
      totalRecordScore,
      stagesCleared: [...bestBySlot.values()].filter((slot) => slot.won).length,
      byDifficulty,
    };
  }, [hist]);

  return (
    <div className="game-page">
      <section className="game-stage" aria-label="Khu vực chơi">
        <div className="game-canvas-frame">
          <CanvasGame game={gameType} onResult={onResult} />
        </div>
        {status && (
          <p className={`game-save-status ${status.kind === "err" ? "is-error" : "is-ok"}`} role="status">
            <span aria-hidden="true">{status.kind === "err" ? "!" : "✓"}</span>
            {status.text}
          </p>
        )}
      </section>

      <div className="game-lower-grid">
        <section className="game-panel">
          <div className="game-panel-heading">
            <span className="game-panel-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v2a4 4 0 0 0 4 4m7-6h3v2a4 4 0 0 1-4 4m-3 0v4m-4 4h8m-6-4h4l2 4H8l2-4Z"/></svg></span>
            <div className="game-panel-title">
              <h2>Kỷ lục & hành trình</h2>
              <p>Thành tích cao nhất theo độ khó và lịch sử gần đây.</p>
            </div>
            <div className="game-panel-stat">
              <strong className="mono">{summary.totalRecordScore.toLocaleString("vi-VN")}</strong>
              <small>tổng kỷ lục · {summary.stagesCleared}/15 màn vượt qua</small>
            </div>
          </div>

          <div className="game-record-grid">
            {summary.byDifficulty.map((item) => {
              const dm = DIFF_META[item.difficulty];
              const pct = Math.round((item.stages / 5) * 100);
              return (
                <article className={`game-record ${dm.tone}`} key={item.difficulty}>
                  <div className="game-record-top">
                    <span className={`game-diff-pill ${dm.tone}`}>{dm.label}</span>
                    <small className="mono">{item.stages}/5 màn vượt qua</small>
                  </div>
                  <b className="mono">{item.bestScore ? item.bestScore.toLocaleString("vi-VN") : "—"}</b>
                  <span>{item.bestLevel ? `CAO NHẤT · MÀN ${item.bestLevel}` : "CHƯA CÓ KỶ LỤC"}</span>
                  <div className="game-record-bar" aria-hidden="true">
                    <i style={{ width: `${pct}%` }} />
                  </div>
                </article>
              );
            })}
          </div>

          <div className="game-subheading-row">
            <h3 className="game-subheading">Lịch sử gần đây</h3>
            {hist.length > 0 && <span className="game-history-count mono">{hist.length} lượt</span>}
          </div>

          {historyLoading ? (
            <p className="game-empty" role="status">Đang tải lịch sử trò chơi…</p>
          ) : historyError ? (
            <p className="game-save-status is-error" role="alert">{historyError}</p>
          ) : hist.length === 0 ? (
            <div className="game-empty">
              <span>⌁</span>
              <b>Chưa có lượt chơi được lưu</b>
              <small>Bắt đầu một màn chơi để ghi lại thành tích của bạn.</small>
            </div>
          ) : (
            <div className="game-table-scroll">
              <table className="game-table">
                <thead>
                  <tr>
                    <th>Thời điểm</th>
                    <th>Độ khó</th>
                    <th>Màn</th>
                    <th>Kết quả</th>
                    <th>Chính xác</th>
                    <th className="text-right">Điểm</th>
                  </tr>
                </thead>
                <tbody>
                  {hist.slice(0, 8).map((h) => (
                    <tr key={h.id}>
                      <td>
                        {new Date(h.createdAt).toLocaleString("vi-VN", {
                          timeZone: "Asia/Ho_Chi_Minh",
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </td>
                      <td>
                        <span className={`game-diff-pill ${DIFF_META[h.difficulty]?.tone ?? ""}`}>
                          {DIFF_META[h.difficulty]?.label ?? h.difficulty}
                        </span>
                      </td>
                      <td className="mono">Màn {h.level}</td>
                      <td className={h.won ? "is-pass" : "is-fail"}>{h.won ? "Thắng" : "Chưa thắng"}</td>
                      <td>
                        <span className="game-accuracy mono">{h.accuracy}%</span>
                      </td>
                      <td className="mono text-right font-bold">{h.score.toLocaleString("vi-VN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="game-panel game-rank-panel">
          <div className="game-panel-heading">
            <span className="game-panel-icon gold" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M3 19h18M5 19v-6h5v6m4 0V8h5v11M3 13l4-4 4 3 6-8 4 3"/><path d="M17 4h4v4"/></svg></span>
            <div className="game-panel-title">
              <h2>Bảng xếp hạng</h2>
              <p>Xếp hạng nhiều tài khoản theo kỷ lục của trò chơi này.</p>
            </div>
          </div>
          <Leaderboard game={gameType} refreshKey={tick} />
        </section>
      </div>

      <p className="game-footnote">
        Bảng xếp hạng cộng điểm kỷ lục cao nhất ở từng cặp (độ khó × màn) của mỗi tài khoản; chơi lại cùng một màn chỉ ghi nhận điểm cao nhất.
      </p>
    </div>
  );
}
