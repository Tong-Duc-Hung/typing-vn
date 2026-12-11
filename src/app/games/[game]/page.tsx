import { notFound } from "next/navigation";
import GamePlayer from "@/features/games/ui/GamePlayer";
import { requirePageUser } from "@/features/auth/server/page-session";

const GAMES = {
  "typing-defense": { gameType: "TYPING_DEFENSE" },
  "typing-survival": { gameType: "TYPING_SURVIVAL" },
} as const;

export default async function GamePage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  await requirePageUser();
  const g = GAMES[game as keyof typeof GAMES];
  if (!g) notFound();
  return <GamePlayer gameType={g.gameType} />;
}
