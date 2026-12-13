"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type DiffFilter = "ALL" | "EASY" | "NORMAL" | "HARD";

interface LeaderboardRow {
  rank: number;
  displayName: string;
  score: number;
  accuracy: number;
  stagesCleared: number;
  isMe: boolean;
}

interface LeaderboardPayload {
  rows: LeaderboardRow[];
  totalPlayers: number;
  myRank: LeaderboardRow | null;
}

const GAMES = [
  ["TYPING_DEFENSE", "Phòng thủ thành"],
  ["TYPING_SURVIVAL", "Lái xe vượt ải"],
] as const;

const DIFFS: readonly [DiffFilter, string][] = [
  ["ALL", "Tất cả"],
  ["EASY", "Dễ"],
  ["NORMAL", "Thường"],
  ["HARD", "Khó"],
];

const LEVELS = [0, 1, 2, 3, 4, 5] as const;

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) return <span className="lb-rank is-gold" aria-label="Hạng 1">1</span>;
  if (rank === 2) return <span className="lb-rank is-silver" aria-label="Hạng 2">2</span>;
  if (rank === 3) return <span className="lb-rank is-bronze" aria-label="Hạng 3">3</span>;
  return <span className="lb-rank mono" aria-label={`Hạng ${rank}`}>{rank}</span>;
}

function RankRow({ row, isAggregated }: { row: LeaderboardRow; isAggregated: boolean }) {
  const topClass = row.rank === 1 ? " is-gold" : row.rank === 2 ? " is-silver" : row.rank === 3 ? " is-bronze" : "";
  return (
    <li className={`lb-row${topClass}${row.isMe ? " is-me" : ""}`}>
      <RankBadge rank={row.rank} />
      <span className="lb-player">
        <span className={`lb-avatar${topClass}${row.isMe ? " is-me" : ""}`} aria-hidden="true">
          {initialsOf(row.displayName)}
        </span>
        <span className="lb-name-wrap">
          <strong className="lb-name">{row.displayName}</strong>
          {row.isMe && <em className="lb-me-badge">Bạn</em>}
        </span>
      </span>
      <span className="lb-meta">
        <span className="lb-acc mono">{row.accuracy.toLocaleString("vi-VN")}%</span>
        {isAggregated && <span className="lb-stages">{row.stagesCleared} màn vượt qua</span>}
      </span>
      <b className="lb-score mono">{row.score.toLocaleString("vi-VN")}</b>
    </li>
  );
}

                                                             
export default function Leaderboard({
  game,
  refreshKey = 0,
}: {
  game?: "TYPING_DEFENSE" | "TYPING_SURVIVAL";
  refreshKey?: number;
}) {
  const [selectedGame, setSelectedGame] = useState<"TYPING_DEFENSE" | "TYPING_SURVIVAL">(game ?? "TYPING_DEFENSE");
  const [diff, setDiff] = useState<DiffFilter>("ALL");
  const [level, setLevel] = useState<number>(0);
  const [data, setData] = useState<LeaderboardPayload | null>(null);
  const [err, setErr] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (game) setSelectedGame(game);
  }, [game]);

  useEffect(() => {
    let active = true;
    setData(null);
    setErr("");
    const levelParam = level === 0 ? "ALL" : String(level);
    api<LeaderboardPayload>(`/api/leaderboard?gameType=${selectedGame}&difficulty=${diff}&level=${levelParam}`)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((e) => {
        if (active) setErr((e as Error).message);
      });
    return () => {
      active = false;
    };
  }, [selectedGame, diff, level, refreshKey, retry]);

  const isAggregated = diff === "ALL" || level === 0;
  const myInTop = !!data?.rows.some((r) => r.isMe);

  return (
    <section className={game ? "game-leaderboard" : "card grid gap-3 p-5"} aria-label="Bảng xếp hạng">
      {!game && (
        <div className="lb-standalone-head">
          <h2 className="font-bold">Bảng xếp hạng</h2>
          <select
            className="input lb-select-compact"
            value={selectedGame}
            onChange={(e) => setSelectedGame(e.target.value as "TYPING_DEFENSE" | "TYPING_SURVIVAL")}
            aria-label="Trò chơi"
          >
            {GAMES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
          </select>
        </div>
      )}

      <div className="lb-controls">
        <div className="lb-diff-pills" role="tablist" aria-label="Lọc theo độ khó">
          {DIFFS.map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={diff === k}
              className={diff === k ? "is-active" : ""}
              onClick={() => setDiff(k)}
            >
              {label}
            </button>
          ))}
        </div>
        <select
          className="input lb-level-select"
          value={level}
          onChange={(e) => setLevel(Number(e.target.value))}
          aria-label="Chọn màn"
        >
          {LEVELS.map((n) => (
            <option key={n} value={n}>{n === 0 ? "Tất cả màn" : `Màn ${n}`}</option>
          ))}
        </select>
      </div>

      <div className="lb-summary-bar">
        <span>{isAggregated ? "Tổng điểm kỷ lục các màn" : `Kỷ lục cao nhất · Màn ${level}`}</span>
        {data && <strong className="mono">{data.totalPlayers} tài khoản</strong>}
      </div>

      {err ? (
        <div className="lb-error" role="alert">
          <p>Không tải được bảng xếp hạng: {err}</p>
          <button type="button" className="btn ghost" onClick={() => setRetry((value) => value + 1)}>Thử tải lại</button>
        </div>
      ) : data === null ? (
        <div className="lb-skeleton" aria-busy="true">
          <span /><span /><span /><span />
        </div>
      ) : data && data.rows.length === 0 ? (
        <div className="game-empty">
          <span className="game-empty-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 3 14.8 8.7 21 9.6l-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/><path d="M9 21h6m-5-3.5V21m4-3.5V21"/></svg></span>
          <b>Chưa có tài khoản nào ghi điểm</b>
          <small>Hoàn thành một màn chơi để ghi tên lên bảng xếp hạng.</small>
        </div>
      ) : (
        <>
          <div className="lb-head-row" aria-hidden="true">
            <span>STT</span>
            <span>Người chơi</span>
            <span>Chi tiết</span>
            <span className="text-right">Điểm</span>
          </div>
          <ol className="lb-list">
            {data?.rows.map((row) => <RankRow key={`${row.rank}-${row.displayName}`} row={row} isAggregated={isAggregated} />)}
          </ol>
          {data?.myRank && !myInTop && (
            <div className="lb-my-rank" aria-label="Thứ hạng của bạn">
              <small>Thứ hạng hiện tại của bạn</small>
              <ol className="lb-list">
                <RankRow row={data.myRank} isAggregated={isAggregated} />
              </ol>
            </div>
          )}
        </>
      )}
    </section>
  );
}
