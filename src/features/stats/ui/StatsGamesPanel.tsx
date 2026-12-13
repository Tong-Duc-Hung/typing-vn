"use client";

import Link from "next/link";
import { GroupedDailyBarChart } from "./ResponsiveChart";

type GameType = "TYPING_DEFENSE" | "TYPING_SURVIVAL";
type GameLevel = {
  difficulty: string;
  level: number;
  attempts: number;
  won: boolean;
  avgAccuracy: number | null;
  bestScore: number | null;
};
type GameSummary = {
  gameType: GameType;
  attempts: number;
  bestScore: number | null;
  lastPlayedAt: string | null;
  levels: GameLevel[];
};
type DailySummary = { day: string; defense: number; survival: number };

const GAME_LABELS: Record<GameType, string> = {
  TYPING_DEFENSE: "Phòng thủ thành",
  TYPING_SURVIVAL: "Lái xe vượt ải",
};
const DIFFICULTY_LABELS: Record<string, string> = {
  EASY: "Dễ",
  NORMAL: "Thường",
  HARD: "Khó",
};
const DIFFICULTIES = ["EASY", "NORMAL", "HARD"] as const;

const fmtNum = (value: number | null) => value?.toLocaleString("vi-VN") ?? "—";
const formatLastPlayed = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        timeZone: "Asia/Ho_Chi_Minh",
      })
    : "Chưa chơi";

function GameIcon({ gameType }: { gameType: GameType }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {gameType === "TYPING_DEFENSE" ? (
        <>
          <path d="M4 21V8l4 2V6l4 3V5l4 3V6l4-2v17H4Z" />
          <path d="M9 21v-6h6v6M7 12h1m3 0h1m3 0h1m3 0h1" />
        </>
      ) : (
        <>
          <path d="M3 12h3l2-4h7l3 4h3a2 2 0 0 1 2 2v3h-2a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H3v-5Z" />
          <path d="M11 8V5h5l2 3M7 17h2m7 0h2" />
        </>
      )}
    </svg>
  );
}

function GameCard({ game }: { game: GameSummary }) {
  const isDefense = game.gameType === "TYPING_DEFENSE";
  const rows = DIFFICULTIES.map((difficulty) => {
    const levels = game.levels
      .filter((item) => item.difficulty === difficulty)
      .sort((a, b) => a.level - b.level);
    return {
      difficulty,
      levels,
      cleared: levels.filter((lv) => lv.won).length,
    };
  });

  return (
    <article className={`st-game-card ${isDefense ? "is-defense" : "is-survival"}`}>
      <header className="st-game-head">
        <div className="st-game-id">
          <span className="st-game-emblem" aria-hidden="true">
            <GameIcon gameType={game.gameType} />
          </span>
          <div>
            <h3>{GAME_LABELS[game.gameType]}</h3>
            <span>Chơi gần nhất: {formatLastPlayed(game.lastPlayedAt)}</span>
          </div>
        </div>
        <div className="st-game-badges">
          <span className="st-game-best">
            <small>Kỷ lục</small>
            <strong className="mono">{fmtNum(game.bestScore)}</strong>
          </span>
          <span className="st-pill mono">{game.attempts.toLocaleString("vi-VN")} lượt</span>
        </div>
      </header>

      <div className="st-stage-matrix">
        {rows.map(({ difficulty, levels, cleared }) => (
          <div className={`st-diff-row is-${difficulty.toLowerCase()}`} key={difficulty}>
            <div className="st-diff-label">
              <strong>{DIFFICULTY_LABELS[difficulty]}</strong>
              <small className="mono">{cleared}/5 màn vượt qua</small>
            </div>
            <div className="st-stage-cells">
              {levels.map((lv) => (
                <div className={`st-stage-cell${lv.attempts > 0 ? " is-played" : ""}${lv.won ? " is-cleared" : ""}`} key={lv.level}>
                  <small>Màn {lv.level}</small>
                  <strong className="mono">{lv.bestScore === null ? "—" : fmtNum(lv.bestScore)}</strong>
                  <span>{lv.won ? "Đã vượt qua" : lv.attempts > 0 ? `${lv.attempts} lượt · chưa thắng` : "Chưa chơi"}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}

export default function StatsGamesPanel({
  games,
  totalAttempts,
  daily,
}: {
  games: GameSummary[];
  totalAttempts: number;
  daily: DailySummary[];
}) {
  const def = games.find((g) => g.gameType === "TYPING_DEFENSE");
  const sur = games.find((g) => g.gameType === "TYPING_SURVIVAL");
  const defAttempts = def?.attempts ?? 0;
  const surAttempts = sur?.attempts ?? 0;
  const defPct = totalAttempts > 0 ? Math.round((defAttempts / totalAttempts) * 100) : 0;
  const surPct = totalAttempts > 0 ? 100 - defPct : 0;

  return (
    <section className="st-card st-games-section">
      <header className="st-card-head">
        <div className="st-card-title">
          <span className="st-icon-badge is-pink" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M6.5 8h11a4.5 4.5 0 0 1 4.3 5.8l-1 3.2a2 2 0 0 1-3.2 1l-2.1-1.6h-7l-2.1 1.6a2 2 0 0 1-3.2-1l-1-3.2A4.5 4.5 0 0 1 6.5 8Z" />
              <path d="M8 11v4m-2-2h4m6-1h.01M18 14h.01" />
            </svg>
          </span>
          <div>
            <h2>Thống kê trò chơi &amp; tần suất chơi</h2>
            <p>So sánh tỷ lệ giữa Phòng thủ thành và Lái xe vượt ải, tần suất theo ngày và kỷ lục từng màn</p>
          </div>
        </div>
        <Link href="/games" className="st-action-link">
          Vào trò chơi <span aria-hidden="true">→</span>
        </Link>
      </header>

      {totalAttempts > 0 ? (
        <>
          <div className="st-games-overview">
            <article className="st-game-summary-card is-total">
              <div className="st-game-summary-label">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 8h11a4.5 4.5 0 0 1 4.3 5.8l-1 3.2a2 2 0 0 1-3.2 1l-2.1-1.6h-7l-2.1 1.6a2 2 0 0 1-3.2-1l-1-3.2A4.5 4.5 0 0 1 6.5 8Z"/><path d="M8 11v4m-2-2h4m6-1h.01M18 14h.01"/></svg>
                <span>Tổng lượt chơi</span>
              </div>
              <strong className="mono">{String(totalAttempts).padStart(2, "0")}</strong>
              <small>Tất cả trò chơi</small>
            </article>

            <article className="st-game-summary-card is-defense">
              <div className="st-game-summary-label">
                <GameIcon gameType="TYPING_DEFENSE" />
                <span>Phòng thủ thành</span>
              </div>
              <strong className="mono">{String(defAttempts).padStart(2, "0")}</strong>
              <small>{defPct}% lượt chơi</small>
            </article>

            <article className="st-game-summary-card is-survival">
              <div className="st-game-summary-label">
                <GameIcon gameType="TYPING_SURVIVAL" />
                <span>Lái xe vượt ải</span>
              </div>
              <strong className="mono">{String(surAttempts).padStart(2, "0")}</strong>
              <small>{surPct}% lượt chơi</small>
            </article>

            <div className="st-subpanel">
              <div className="st-subpanel-head">
                <strong className="st-daily-chart-title">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3 17 6-6 4 3 8-8M15 6h6v6" /></svg>
                  Lượt chơi theo ngày
                </strong>
                <div className="st-inline-legend">
                  <span><i style={{ background: "#38bdf8" }} />Phòng thủ thành</span>
                  <span><i style={{ background: "#34d399" }} />Lái xe vượt ải</span>
                </div>
              </div>
              <GroupedDailyBarChart points={daily} height={120} />
            </div>
          </div>

          <div className="st-games-grid">
            {games.map((game) => (
              <GameCard key={game.gameType} game={game} />
            ))}
          </div>
        </>
      ) : (
        <div className="st-empty-inline">
          Chưa có lượt chơi trò chơi nào trong khoảng thời gian này. Hãy thử một ván Phòng thủ thành hoặc Lái xe vượt ải nhé!
        </div>
      )}
    </section>
  );
}
