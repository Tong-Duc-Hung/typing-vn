"use client";
import { useEffect, useRef } from "react";
import * as defense from "@/features/games/domain/ported/typing-defense";
import * as survival from "@/features/games/domain/ported/typing-survival";
import type { GameOutcome } from "@/features/games/domain/ported/typing-defense";
import { createWordsProvider } from "@/features/games/domain/words/provider";
import { normalizeErrorWords, type ErrorWord } from "@/features/games/domain/words/engine";
import { api } from "@/lib/client";

export type { GameOutcome };

                                                                                                                  
const REFRESH_MIN_MS = 30_000;

   
                                                                                                  
                                                                                                 
                                                                                  
                                                                           
   
export default function CanvasGame({ game, onResult }: { game: "TYPING_DEFENSE" | "TYPING_SURVIVAL"; onResult: (r: GameOutcome) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef(onResult);
  cb.current = onResult;
  useEffect(() => {
    const el = host.current!;
    const mod = game === "TYPING_DEFENSE" ? defense : survival;
    let alive = true;
    let loading = false;
    let lastLoad = 0;
    const loadErrors = async () => {
      if (loading || Date.now() - lastLoad < REFRESH_MIN_MS) return;
      loading = true;
      lastLoad = Date.now();
      try {
        const r = await api<{ words: ErrorWord[] }>("/api/games/words");
        if (alive) words.setErrorWords(normalizeErrorWords(r.words ?? []));
      } catch {
        /* Nếu tải lịch sử thất bại, game vẫn dùng kho từ mặc định. */
      } finally {
        loading = false;
      }
    };
    const words = createWordsProvider({ onSessionStart: () => void loadErrors() });
    void loadErrors();
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const syncTheme = () => {
      const attr = document.documentElement.getAttribute("data-theme");
      const isLight = attr === "light" || (attr !== "dark" && mq.matches);
      el.dataset.themeMode = isLight ? "light" : "dark";
    };
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    mq.addEventListener("change", syncTheme);

    const shadow = el.shadowRoot ?? el.attachShadow({ mode: "open" });
    const layoutCSS = `
      #menu { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(330px, .9fr); grid-template-rows: minmax(0, 1fr); align-items: stretch; gap: 16px; padding: 16px; overflow: auto; background: radial-gradient(ellipse at 18% 0%, rgba(55,94,164,.18), transparent 44%), var(--bg); }
      .menu-preview { position: relative; min-width: 0; min-height: 0; overflow: hidden; border: 1px solid rgba(110,168,255,.25); border-radius: 22px; background: #091024; box-shadow: 0 20px 50px rgba(0,0,0,.24); }
      .mshade { background: linear-gradient(180deg,rgba(8,15,34,.08) 30%,rgba(8,15,34,.78) 100%),linear-gradient(90deg,rgba(8,15,34,.1),transparent 70%); }
      .preview-caption { position: absolute; inset: auto 22px 22px; z-index: 1; display: grid; gap: 7px; pointer-events: none; }
      .preview-caption small { width: max-content; padding: 5px 9px; border: 1px solid rgba(110,168,255,.28); border-radius: 999px; background: rgba(13,21,48,.72); color: #b7d2ff; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
      .preview-caption b { font-size: clamp(20px,3vw,30px); line-height: 1.15; letter-spacing: -.03em; }
      .preview-caption span { max-width: 38ch; color: #bac8e3; font-size: 13px; }
      .menu-preview { border-radius: 16px; }
      .mwrap { display: flex; align-items: center; padding: 0; overflow: hidden; }
      .mcard { box-sizing: border-box; display: grid; grid-auto-rows: max-content; align-content: start; width: 100%; max-width: none; height: 660px; max-height: calc(100% - 12px); margin: 0; gap: 7px; padding: 20px; border-radius: 14px; overflow-y: auto; scrollbar-color: var(--line) transparent; scrollbar-width: thin; }
      .mcard { font-size: 13px; }
      .mcard .menu-heading { display: flex; align-items: center; justify-content: center; gap: 10px; min-width: 0; padding-bottom: 7px; text-align: center; }
      .mcard .menu-heading > div { width: 100%; }
      .mcard h1 { margin: 0; font-size: clamp(20px, 1.8vw, 25px); line-height: 1.1; letter-spacing: -.03em; white-space: nowrap; }
      .mcard .tag { margin-top: 2px; font-size: 11px; }
      .mcard .sec { gap: 5px; padding-top: 6px; border-top: 1px solid color-mix(in srgb, var(--line) 55%, transparent); }
      .mcard .sec > small { font-size: 12px; }
      .mcard .sec:has(#diff) { justify-items: center; text-align: center; }
      .mcard #diff { justify-self: center; width: min(100%, 360px); }
      .mcard .sec:has(#lv) { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; justify-items: stretch; gap: 5px 9px; margin-top: 4px; padding: 11px; border: 1px solid color-mix(in srgb, var(--blue) 35%, var(--line)); border-radius: 11px; background: color-mix(in srgb, var(--bg) 32%, transparent); }
      .mcard .sec:has(#lv) > small:first-child { grid-column: 1 / -1; font-size: 12px; font-weight: 700; letter-spacing: .05em; text-align: center; text-transform: uppercase; }
      .mcard #lv { grid-column: 1 / -1; justify-content: center; }
      .mcard .sec:has(#lv) #lv { padding-bottom: 7px; border-bottom: 1px solid color-mix(in srgb, var(--line) 68%, transparent); }
      .mcard .sec:has(#lv) .ln, .mcard .sec:has(#lv) .chips { grid-column: 1; }
      .mcard .sec:has(#lv) .chips { justify-content: flex-start; }
      .mcard .sec:has(#lv) #bs2 { display: grid; grid-column: 2; grid-row: 3 / span 2; align-self: center; justify-items: center; min-width: 86px; padding-left: 9px; border-left: 1px solid color-mix(in srgb, var(--line) 75%, transparent); color: var(--mute); font-size: 9px; text-align: center; }
      .mcard .sec:has(#lv) #bs2::before { content: "♛"; margin-bottom: 2px; color: var(--mute); font-size: 17px; line-height: 1; }
      .mcard .hint { min-height: 0; font-size: 11px; line-height: 1.35; }
      .mcard .seg button { padding: 6px 9px; font-size: 12px; text-align: center; }
      .mcard .lv { gap: 6px; }
      .mcard .lv button { min-width: 36px; min-height: 36px; padding: 5px; font-size: 12px; }
      .mcard .ln { font-size: 12px; }
      .mcard .chips { gap: 6px; font-size: 11px; }
      .mcard .play { padding: 9px; font-size: 14px; }
      .mcard #start, .mcard #go, .mcard #rulesb { justify-self: stretch; align-self: stretch; margin: 0; text-align: center; }
      .mcard #rulesb { display: flex; justify-content: center; padding: 8px; border: 1px solid color-mix(in srgb, var(--blue) 58%, var(--line)); font-size: 12px; }
      #rules:not([hidden]) { position: absolute; inset: 0; z-index: 20; display: block; padding: 0; overflow: hidden; background: rgba(9, 16, 36, .94); }
      #rules[hidden] { display: none; }
      #rules .mbox { box-sizing: border-box; width: 100%; height: 100%; max-height: none; padding: clamp(8px, 1vw, 14px); border: 0; border-radius: 0; align-content: start; overflow-y: auto; scrollbar-color: var(--line) transparent; scrollbar-width: thin; }
      #rules #rclose { position: static; width: 100%; margin-top: 8px; padding: 14px; box-shadow: none; }
      @media (max-width: 900px) {
        #menu { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(210px, .7fr) auto; align-content: start; gap: 12px; overflow: auto; padding: 12px; }
        .menu-preview { display: block; min-height: 210px; }
        .mwrap { display: flex; overflow: visible; }
        .mcard { align-content: start; width: 100%; max-width: 600px; height: auto; max-height: none; margin: 0 auto; overflow: visible; }
      }

      /* Light theme inside Shadow DOM */
      :host([data-theme-mode="light"]) {
        --bg: #f6f8fc;
        --panel: #ffffff;
        --line: #dce4f0;
        --ink: #0f172a;
        --mute: #475569;
        --blue: #2563eb;
        --mint: #059669;
        --amber: #d97706;
        --coral: #dc2626;
        color-scheme: light;
        background: #f6f8fc;
        color: #0f172a;
      }
      :host([data-theme-mode="light"]) #menu {
        background: #f6f8fc;
      }
      :host([data-theme-mode="light"]) .menu-preview {
        border-color: #cbd5e1;
        background: #e8eef7;
        box-shadow: 0 4px 18px rgba(15, 23, 42, .06);
      }
      :host([data-theme-mode="light"]) .mshade {
        background:
          linear-gradient(180deg, rgba(248, 250, 252, .04) 24%, rgba(255, 255, 255, .93) 100%),
          linear-gradient(90deg, rgba(248, 250, 252, .12), transparent 70%);
      }
      :host([data-theme-mode="light"]) .preview-caption small {
        border-color: #bfdbfe;
        background: rgba(255, 255, 255, .92);
        color: #1d4ed8;
      }
      :host([data-theme-mode="light"]) .preview-caption b {
        color: #0f172a;
      }
      :host([data-theme-mode="light"]) .preview-caption span {
        color: #334155;
      }
      :host([data-theme-mode="light"]) .mcard {
        border-color: #dce4f0;
        background: #ffffff;
        box-shadow: 0 4px 18px rgba(15, 23, 42, .05);
      }
      :host([data-theme-mode="light"]) .mcard .sec {
        border-top-color: #e2e8f0;
      }
      :host([data-theme-mode="light"]) .mcard .sec:has(#lv) {
        border-color: #dce4f0;
        background: #f8fafc;
      }
      :host([data-theme-mode="light"]) .mcard .sec:has(#lv) #lv {
        border-bottom-color: #e2e8f0;
      }
      :host([data-theme-mode="light"]) .mcard .sec:has(#lv) #bs2 {
        border-left-color: #e2e8f0;
      }
      :host([data-theme-mode="light"]) .seg {
        border-color: #dce4f0;
        background: #f1f5f9;
      }
      :host([data-theme-mode="light"]) .seg button {
        color: #475569;
      }
      :host([data-theme-mode="light"]) .seg button[aria-pressed="true"] {
        background: #2563eb;
        color: #ffffff;
      }
      :host([data-theme-mode="light"]) .lv button {
        border-color: #cbd5e1;
        background: #ffffff;
        color: #0f172a;
      }
      :host([data-theme-mode="light"]) .lv button[aria-pressed="true"] {
        border-color: #2563eb;
        background: linear-gradient(145deg, #3b82f6, #2563eb);
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(37, 99, 235, .24);
      }
      :host([data-theme-mode="light"]) .btn {
        background: #2563eb;
        color: #ffffff;
      }
      :host([data-theme-mode="light"]) .play {
        box-shadow: 0 8px 20px rgba(37, 99, 235, .22);
      }
      :host([data-theme-mode="light"]) .btn.ghost,
      :host([data-theme-mode="light"]) .mcard #rulesb {
        border-color: #cbd5e1;
        background: #ffffff;
        color: #0f172a;
      }
      :host([data-theme-mode="light"]) .btn.ghost:hover,
      :host([data-theme-mode="light"]) .mcard #rulesb:hover {
        border-color: #2563eb;
        background: #eff6ff;
        color: #1d4ed8;
      }
      :host([data-theme-mode="light"]) #stage {
        background: #edf2f9;
      }
      :host([data-theme-mode="light"]) #hud {
        border-color: #dce4f0;
        background: #ffffff;
        box-shadow: 0 2px 12px rgba(15, 23, 42, .06);
      }
      :host([data-theme-mode="light"]) #hud::before {
        border-color: rgba(37, 99, 235, .07);
      }
      :host([data-theme-mode="light"]) #hud .hp,
      :host([data-theme-mode="light"]) #hud .it,
      :host([data-theme-mode="light"]) #hud .cell,
      :host([data-theme-mode="light"]) #hud .ctl {
        border-color: #e2e8f0;
      }
      :host([data-theme-mode="light"]) #hud .hp .ic,
      :host([data-theme-mode="light"]) #hud .hud-icon {
        filter: none;
      }
      :host([data-theme-mode="light"]) #hud .hp .lb,
      :host([data-theme-mode="light"]) #hud .it .lb,
      :host([data-theme-mode="light"]) #hud .lb {
        color: #475569;
      }
      :host([data-theme-mode="light"]) #hud .hp .hv,
      :host([data-theme-mode="light"]) #hud .it .lb b,
      :host([data-theme-mode="light"]) #hud .it .hud-value,
      :host([data-theme-mode="light"]) #hud .cell > b,
      :host([data-theme-mode="light"]) #hud .hv {
        color: #0f172a;
      }
      :host([data-theme-mode="light"]) #hud .hp .hv small,
      :host([data-theme-mode="light"]) #hud .hv small {
        color: #64748b;
      }
      :host([data-theme-mode="light"]) #hud .hp .bar,
      :host([data-theme-mode="light"]) #hud .bar,
      :host([data-theme-mode="light"]) #hud .prog,
      :host([data-theme-mode="light"]) #hud .hud-combo .cbar {
        border-color: #cbd5e1;
        background: #e2e8f0;
        box-shadow: none;
      }
      :host([data-theme-mode="light"]) #hud .hp .bar::after,
      :host([data-theme-mode="light"]) #hud .bar::after {
        background: repeating-linear-gradient(90deg, transparent 0 calc(12.5% - 2px), #ffffff calc(12.5% - 2px) 12.5%);
      }
      :host([data-theme-mode="light"]) #hud .hud-wave { color: #0284c7; }
      :host([data-theme-mode="light"]) #hud .hud-score { color: #d97706; }
      :host([data-theme-mode="light"]) #hud .hud-combo { color: #ea580c; }
      :host([data-theme-mode="light"]) #hud .hud-accuracy { color: #059669; }
      :host([data-theme-mode="light"]) #hud .ib {
        border-color: #cbd5e1;
        background: #f8fafc;
        color: #334155;
        box-shadow: none;
      }
      :host([data-theme-mode="light"]) #hud .ib:hover {
        border-color: #2563eb;
        background: #eff6ff;
        color: #1d4ed8;
        filter: none;
      }
      :host([data-theme-mode="light"]) #hud #bx {
        border-color: #fecaca;
        background: #fef2f2;
        color: #dc2626;
      }
      :host([data-theme-mode="light"]) #hud #bx:hover {
        border-color: #f87171;
        background: #fee2e2;
        color: #b91c1c;
      }
      :host([data-theme-mode="light"]) #bar {
        border-top-color: #dce4f0;
        background: #ffffff;
      }
      :host([data-theme-mode="light"]) #inp {
        border-color: #cbd5e1;
        background: #f8fafc;
        color: #0f172a;
      }
      :host([data-theme-mode="light"]) #inp:focus {
        border-color: #2563eb;
        background: #ffffff;
      }
      :host([data-theme-mode="light"]) #inp::placeholder {
        color: #94a3b8;
      }
      :host([data-theme-mode="light"]) .cmds2 button {
        border-color: #cbd5e1;
        background: #f8fafc;
        color: #0f172a;
      }
      :host([data-theme-mode="light"]) .cmds2 button:hover {
        border-color: #2563eb;
        background: #eff6ff;
      }
      :host([data-theme-mode="light"]) .ov,
      :host([data-theme-mode="light"]) .modal,
      :host([data-theme-mode="light"]) #rules:not([hidden]) {
        background: rgba(248, 250, 252, .94);
      }
      :host([data-theme-mode="light"]) .mbox {
        border-color: #dce4f0;
        background: #ffffff;
        color: #0f172a;
        box-shadow: 0 16px 40px rgba(15, 23, 42, .12);
      }
      :host([data-theme-mode="light"]) #result {
        background: #f6f8fc;
      }
      :host([data-theme-mode="light"]) .win#result {
        background:
          radial-gradient(ellipse at 50% 2%, rgba(37, 99, 235, .1), transparent 44%),
          #f6f8fc;
      }
      :host([data-theme-mode="light"]) .win#result::before {
        opacity: .12;
      }
      :host([data-theme-mode="light"]) .win .rwrap {
        border: 1px solid #dce4f0;
        background: #ffffff;
        box-shadow: 0 16px 44px rgba(15, 23, 42, .1);
      }
      :host([data-theme-mode="light"]) .win .rsub {
        border-color: #bfdbfe;
        background: #eff6ff;
        color: #1d4ed8;
        box-shadow: none;
      }
      :host([data-theme-mode="light"]) .win .rscore b {
        color: #0f172a;
        text-shadow: none;
      }
      :host([data-theme-mode="light"]) .win .rows {
        border-color: #e2e8f0;
        background: #f8fafc;
        box-shadow: none;
      }
      :host([data-theme-mode="light"]) .win .rows li + li {
        border-top-color: #e2e8f0;
      }
      :host([data-theme-mode="light"]) .win .rows .stat-name {
        color: #475569;
      }
      :host([data-theme-mode="light"]) .win .rows b {
        color: #0f172a;
      }
      :host([data-theme-mode="light"]) .win .stat-track {
        background: #e2e8f0;
      }
      :host([data-theme-mode="light"]) .win .rwrap .btn {
        border-color: #cbd5e1;
        background: #f8fafc;
        color: #0f172a;
        box-shadow: none;
      }
      :host([data-theme-mode="light"]) .win .rwrap .btn:hover {
        border-color: #2563eb;
        background: #eff6ff;
        color: #1d4ed8;
        filter: none;
      }
      :host([data-theme-mode="light"]) .win .rwrap #next {
        border-color: #f59e0b;
        background: linear-gradient(180deg, #fbbf24, #d97706);
        color: #ffffff;
        box-shadow: 0 6px 16px rgba(217, 119, 6, .24);
      }
    `;
    const emblemPattern = /<svg class="emb"[\s\S]*?<\/svg>/;
    const markup = mod.MARKUP.replace(emblemPattern, "");
    if (markup === mod.MARKUP) {
      throw new Error(`Missing title emblem for game ${game}.`);
    }
    shadow.innerHTML = `<style>${mod.CSS}\n${layoutCSS}</style>${markup}`;
    let isPlayingFullscreen = false;
    const updateGameArea = () => {
      if (!isPlayingFullscreen) return;
      const main = el.closest("main.site-main");
      const header = document.querySelector<HTMLElement>(".app-shell-header");
      const sidebar = document.querySelector<HTMLElement>(".site-sidebar");
      const mainRect = main?.getBoundingClientRect();
      const headerRect = header?.getBoundingClientRect();
      const sidebarRect = sidebar?.getBoundingClientRect();
      const sidebarIsFixed = sidebar && getComputedStyle(sidebar).position === "fixed";
      const top = sidebarIsFixed
        ? headerRect?.bottom ?? 0
        : Math.max(0, mainRect?.top ?? 0);
      const left = sidebarIsFixed ? sidebarRect?.right ?? 0 : mainRect?.left ?? 0;
      const right = mainRect ? Math.max(0, window.innerWidth - mainRect.right) : 0;
      el.style.setProperty("--game-area-top", `${top}px`);
      el.style.setProperty("--game-area-left", `${left}px`);
      el.style.setProperty("--game-area-right", `${right}px`);
    };
    const setGameView = (view: "menu" | "game" | "result") => {
      isPlayingFullscreen = view !== "menu";
      el.classList.toggle("is-playing-fullscreen", isPlayingFullscreen);
      document.body.classList.toggle("game-playing-fullscreen", isPlayingFullscreen);
      if (isPlayingFullscreen) updateGameArea();
      else {
        el.style.removeProperty("--game-area-top");
        el.style.removeProperty("--game-area-left");
        el.style.removeProperty("--game-area-right");
      }
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    };
    window.addEventListener("resize", updateGameArea);
    const destroy = mod.createGame(shadow, {
      onResult: (r) => cb.current(r),
      onViewChange: setGameView,
      words,
    });
    return () => {
      alive = false;
      themeObserver.disconnect();
      mq.removeEventListener("change", syncTheme);
      window.removeEventListener("resize", updateGameArea);
      el.classList.remove("is-playing-fullscreen");
      document.body.classList.remove("game-playing-fullscreen");
      el.style.removeProperty("--game-area-top");
      el.style.removeProperty("--game-area-left");
      el.style.removeProperty("--game-area-right");
      destroy();
      shadow.innerHTML = "";
    };
  }, [game]);
  return (
    <div
      ref={host}
      data-testid="game-host"
      data-game={game}
      className="game-canvas-host w-full overflow-hidden"
      style={{ height: "min(88vh, 840px)", minHeight: 560 }}
    />
  );
}
