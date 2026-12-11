import type { Metadata } from "next";
import Nav from "@/components/Nav";
import { getUserOrNull } from "@/server/http";
import { getProgress } from "@/features/curriculum/server/progress";
import "./globals.css";

export const metadata: Metadata = {
  title: "Luyện gõ phím Tiếng Việt",
  description: "Luyện gõ phím nhanh và chính xác bằng Tiếng Việt",
  icons: { icon: "/image/icon.png" },
};
export const dynamic = "force-dynamic";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await getUserOrNull();
  const progress = user ? await getProgress(user.id) : null;
  return (
    <html lang="vi" data-theme={(user?.theme ?? "SYSTEM").toLowerCase()}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Nav user={user ? { displayName: user.displayName, email: user.email, avatarUrl: user.avatarUrl } : null} unlockedLevels={progress?.unlocked} />
        <main className="site-main mx-auto w-full min-w-0 max-w-6xl overflow-x-hidden px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
