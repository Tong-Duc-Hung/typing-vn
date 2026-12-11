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
    `;
    const emblemPattern = /<svg class="emb"[\s\S]*?<\/svg>/;
    const markup = mod.MARKUP.replace(emblemPattern, "");
    if (markup === mod.MARKUP) {
      throw new Error(`Missing title emblem for game ${game}.`);
    }
    const survivalTitle = "<h1>Sinh tồn</h1>";
    if (game === "TYPING_SURVIVAL" && !markup.includes(survivalTitle)) {
      throw new Error("Missing title for game TYPING_SURVIVAL.");
    }
    const gameMarkup = game === "TYPING_SURVIVAL"
      ? markup.replace(survivalTitle, "<h1>Lái xe vượt ải</h1>")
      : markup;
    shadow.innerHTML = `<style>${mod.CSS}\n${layoutCSS}</style>${gameMarkup}`;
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
