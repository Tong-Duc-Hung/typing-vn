"use client";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import LogoutButton from "@/components/LogoutButton";

const links = [
  ["/stats", "Thống kê"],
  ["/history", "Lịch sử"],
  ["/profile", "Cài đặt"],
] as const;
const roadmapLinks = Array.from({ length: 6 }, (_, index) => [`/roadmap?level=${index + 1}`, `Cấp ${index + 1}`] as const);
const practiceLinks = [
  ["/practice/text", "Luyện tập văn bản"],
  ["/practice/weakness", "Luyện tập lỗi sai"],
] as const;
const speedLinks = [
  ["/speed-test/time", "Kiểm tra gõ từ"],
  ["/speed-test/text", "Kiểm tra Văn bản"],
] as const;
const gameLinks = [
  ["/games/typing-defense", "Phòng thủ thành"],
  ["/games/typing-survival", "Lái xe vượt ải"],
] as const;

type SidebarIconName = "dashboard" | "roadmap" | "practice" | "speed" | "games" | "stats" | "history" | "settings";
type NavigationGroup = "roadmap" | "practice" | "speed" | "games";

function SidebarIcon({ name }: { name: SidebarIconName }) {
  let shape;
  switch (name) {
    case "dashboard":
      shape = <><path d="m3.5 10.5 8.5-7 8.5 7" /><path d="M5.5 9.5V20h13V9.5M9.5 20v-6h5v6" /></>;
      break;
    case "roadmap":
      shape = <><path d="M5 19h3a4 4 0 0 0 4-4V9a4 4 0 0 1 4-4h3" /><circle cx="5" cy="19" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="5" r="2" /></>;
      break;
    case "practice":
      shape = <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 9h.01M10 9h.01M13 9h.01M16 9h.01M7 12h.01M10 12h.01M13 12h.01M16 12h.01M8 15h8" /></>;
      break;
    case "speed":
      shape = <><path d="M4.2 17a9 9 0 1 1 15.6 0" /><path d="M12 13 16.5 8.5M7 17h10" /><circle cx="12" cy="13" r="1" /></>;
      break;
    case "games":
      shape = <><path d="M6.5 8h11a4.5 4.5 0 0 1 4.3 5.8l-1 3.2a2 2 0 0 1-3.2 1l-2.1-1.6h-7l-2.1 1.6a2 2 0 0 1-3.2-1l-1-3.2A4.5 4.5 0 0 1 6.5 8Z" /><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01" /></>;
      break;
    case "stats":
      shape = <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 5-6" /><path d="M16 7h3v3" /></>;
      break;
    case "history":
      shape = <><path d="M3.5 12a8.5 8.5 0 1 0 2.49-6.01L3.5 8.5" /><path d="M3.5 3.5v5h5M12 7v5l3.2 2" /></>;
      break;
    case "settings":
      shape = <><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" /></>;
      break;
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" aria-hidden="true">
      {shape}
    </svg>
  );
}

export default function Nav({ user, authPage = false, unlockedLevels = {} }: { user: { displayName: string; email: string; avatarUrl: string | null } | null; authPage?: boolean; unlockedLevels?: Record<number, boolean> }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedLevel = Number(searchParams.get("level"));
  const firstUnlockedLevel = Array.from({ length: 6 }, (_, index) => index + 1).find((level) => unlockedLevels[level] !== false) ?? 1;
  const routeLevel = requestedLevel;
  const selectedRoadmapLevel = Number.isInteger(routeLevel) && routeLevel >= 1 && routeLevel <= 6 ? routeLevel : firstUnlockedLevel;
  const isAuthPage = authPage || pathname === "/login" || pathname === "/register";
  const activeGroup: NavigationGroup | null = pathname === "/roadmap" || pathname.startsWith("/roadmap/") || pathname.startsWith("/lesson/") || pathname.startsWith("/assessment/") ? "roadmap" : pathname.startsWith("/practice") ? "practice" : pathname.startsWith("/speed-test") ? "speed" : pathname.startsWith("/games") ? "games" : null;
  const isRoadmapRoute = pathname === "/roadmap" || pathname.startsWith("/roadmap/") || pathname.startsWith("/lesson/") || pathname.startsWith("/assessment/");
  const currentIcon: SidebarIconName = pathname === "/dashboard" ? "dashboard" : isRoadmapRoute ? "roadmap" : pathname.startsWith("/practice") ? "practice" : pathname.startsWith("/speed-test") ? "speed" : pathname.startsWith("/games") ? "games" : pathname === "/stats" ? "stats" : pathname === "/history" ? "history" : "settings";
  const [openGroups, setOpenGroups] = useState<NavigationGroup[]>([]);
  useEffect(() => {
    setOpenGroups(activeGroup ? [activeGroup] : []);
  }, [activeGroup]);
  const toggleGroup = (group: NavigationGroup) => {
    const nextGroups = openGroups.includes(group)
      ? openGroups.filter((openGroup) => openGroup !== group)
      : [...openGroups, group];
    setOpenGroups(nextGroups);
  };
  if (isAuthPage) return null;
  if (user) {
    const currentLabel = pathname === "/dashboard" ? "Trang chủ" : isRoadmapRoute ? "Lộ trình luyện" : pathname.startsWith("/practice") ? "Luyện tập tự do" : pathname.startsWith("/speed-test") ? "Kiểm tra tốc độ" : pathname.startsWith("/games") ? "Trò chơi" : pathname === "/stats" ? "Thống kê" : pathname === "/history" ? "Lịch sử" : "Cài đặt";
    return (
      <>
        <header className="app-shell-header">
          <Link href="/dashboard" className="app-shell-brand">
            <Image className="app-shell-brand-logo" src="/image/icon.png" alt="" width={42} height={42} />
            <span className="app-shell-brand-copy">Luyện gõ phím Tiếng Việt</span>
          </Link>
          <div className="app-shell-title">
            <span className="app-shell-title-icon" aria-hidden="true">
              <SidebarIcon name={currentIcon} />
            </span>
            <span className="app-shell-current-label">{currentLabel}</span>
            <div className="app-shell-profile">
              <Link href="/profile" className="app-shell-profile-link" aria-label="Mở hồ sơ cá nhân">
                <div className="app-shell-profile-info">
                  <span className="app-shell-profile-name">{user.displayName}</span>
                  <span className="app-shell-profile-email">{user.email}</span>
                </div>
                {user.avatarUrl ? (
                  <img className="app-shell-avatar" src={user.avatarUrl} alt="" />
                ) : (
                  <span className="app-shell-avatar app-shell-avatar-fallback" aria-hidden="true">
                    {user.displayName.trim().charAt(0).toUpperCase() || "U"}
                  </span>
                )}
              </Link>
              <LogoutButton />
            </div>
          </div>
        </header>
        <aside className="site-sidebar" aria-label="Điều hướng ứng dụng">
          <nav className="site-sidebar-nav" aria-label="Điều hướng chính">
            <Link href="/dashboard" className={`site-sidebar-link ${pathname === "/dashboard" ? "is-active" : ""}`}>
              <span className="site-sidebar-icon site-sidebar-home-icon" aria-hidden="true">
                <SidebarIcon name="dashboard" />
              </span>
              Trang chủ
            </Link>
            <SidebarGroup href="/roadmap?level=1" label="Lộ trình luyện" icon="roadmap" group="roadmap" openGroups={openGroups} toggleGroup={toggleGroup} active={isRoadmapRoute} pathname={pathname} selectedRoadmapLevel={selectedRoadmapLevel} links={roadmapLinks} lockedLevels={unlockedLevels} />
            <SidebarGroup href="/practice/text" label="Luyện tập tự do" icon="practice" group="practice" openGroups={openGroups} toggleGroup={toggleGroup} active={pathname.startsWith("/practice")} pathname={pathname} selectedRoadmapLevel={selectedRoadmapLevel} links={practiceLinks} />
            <SidebarGroup href="/speed-test/time" label="Kiểm tra tốc độ" icon="speed" group="speed" openGroups={openGroups} toggleGroup={toggleGroup} active={pathname.startsWith("/speed-test")} pathname={pathname} selectedRoadmapLevel={selectedRoadmapLevel} links={speedLinks} />
            <SidebarGroup href="/games/typing-defense" label="Trò chơi" icon="games" group="games" openGroups={openGroups} toggleGroup={toggleGroup} active={pathname.startsWith("/games")} pathname={pathname} selectedRoadmapLevel={selectedRoadmapLevel} links={gameLinks} />
            {links.map(([href, label]) => (
              <Link key={href} href={href} className={`site-sidebar-link ${pathname === href ? "is-active" : ""}`}>
                <span className="site-sidebar-icon"><SidebarIcon name={href === "/stats" ? "stats" : href === "/history" ? "history" : "settings"} /></span>
                {label}
              </Link>
            ))}
          </nav>
        </aside>
      </>
    );
  }

  return (
    <header className="site-header sticky top-0 z-20 border-b">
      <div className="site-nav-inner home-container flex flex-wrap items-center gap-x-5 gap-y-2 py-3">
        {!isAuthPage && !user && <Link href="/" className="site-brand">
          <Image src="/image/icon.png" alt="" width={36} height={36} />
          <span>Luyện gõ phím Tiếng Việt</span>
        </Link>}
        <span className="flex-1" />
        <span className="site-auth-actions flex gap-2 text-sm font-semibold">
          <Link className="site-nav-button site-nav-button-outline" href="/login">Đăng nhập</Link>
          <Link className="site-nav-button site-nav-button-primary" href="/register">Đăng ký</Link>
        </span>
      </div>
    </header>
  );
}

function SidebarGroup({
  href, label, icon, group, openGroups, toggleGroup, active, pathname, links,
  selectedRoadmapLevel, lockedLevels = {},
}: {
  href: string;
  label: string;
  icon: SidebarIconName;
  group: NavigationGroup;
  openGroups: NavigationGroup[];
  toggleGroup: (group: NavigationGroup) => void;
  active: boolean;
  pathname: string;
  selectedRoadmapLevel: number;
  lockedLevels?: Record<number, boolean>;
  links: readonly (readonly [string, string])[];
}) {
  const open = openGroups.includes(group);
  return (
    <div className={`site-sidebar-group${open ? " is-open" : ""}`}>
      <div className={`site-sidebar-link site-sidebar-group-toggle ${active ? "is-parent-active" : ""}`}>
        <Link href={href} className="site-sidebar-group-link" onClick={() => { if (!open) toggleGroup(group); }}>
          <span className="site-sidebar-icon"><SidebarIcon name={icon} /></span>
          <span>{label}</span>
        </Link>
        <button type="button" className="site-sidebar-group-expand" aria-label={`${open ? "Thu gọn" : "Mở rộng"} ${label}`} aria-expanded={open} onClick={() => toggleGroup(group)}>
          <svg className={`site-sidebar-chevron ${open ? "is-open" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
      <div className="site-sidebar-children" hidden={!open}>{links.map(([childHref, childLabel]) => {
        const path = childHref.split("?")[0].split("#")[0];
        const queryLevel = new URLSearchParams(childHref.split("?")[1] ?? "").get("level");
        const selected = group === "roadmap"
          ? pathname === path && queryLevel !== null && Number(queryLevel) === selectedRoadmapLevel
          : pathname === path;
        const level = Number(childLabel.replace("Cấp ", ""));
        const locked = group === "roadmap" && lockedLevels[level] === false;
        return locked ? (
          <span key={childHref} className={`site-sidebar-child is-locked ${selected ? "is-active" : ""}`} aria-disabled="true" aria-current={selected ? "page" : undefined}>
            <span>{childLabel}</span>
            <svg className="site-sidebar-lock" viewBox="0 0 24 24" aria-label="Chưa mở khóa">
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              <circle cx="12" cy="15.5" r="1" />
            </svg>
          </span>
        ) : group === "roadmap" ? (
          <a key={childHref} href={childHref} className={`site-sidebar-child ${selected ? "is-active" : ""}`} aria-current={selected ? "page" : undefined}><span>{childLabel}</span><span className="site-sidebar-unlocked" aria-hidden="true">✓</span></a>
        ) : (
          <Link key={childHref} href={childHref} className={`site-sidebar-child ${selected ? "is-active" : ""}`} aria-current={selected ? "page" : undefined}><span>{childLabel}</span></Link>
        );
      })}</div>
    </div>
  );
}
