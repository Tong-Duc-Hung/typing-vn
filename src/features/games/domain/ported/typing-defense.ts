// @ts-nocheck
import type { WordsProvider } from '@/features/games/domain/words/provider';
export interface GameOutcome { game: 'TYPING_DEFENSE' | 'TYPING_SURVIVAL'; stage: number; difficulty: 'EASY' | 'NORMAL' | 'HARD'; score: number; accuracy: number; won: boolean }
export interface GameHooks { onResult: (r: GameOutcome) => void; onViewChange?: (view: 'menu' | 'game' | 'result') => void; words: WordsProvider }
export const CSS = "\n:host{--bg:#0d1530;--panel:#16223f;--line:#26365e;--ink:#e8eefc;--mute:#8a9bc4;--mint:#4fd1b5;--amber:#f5b942;--coral:#f2677a;--blue:#6ea8ff;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}\n*{box-sizing:border-box}\n:host{height:100%;margin:0;background:var(--bg);color:var(--ink);font:400 15px/1.5 'Be Vietnam Pro',system-ui,sans-serif;overflow:hidden}\nbutton{font:inherit;color:inherit;cursor:pointer}\nbutton:focus-visible,input:focus-visible{outline:2px solid var(--blue);outline-offset:2px}\n.screen{position:absolute;inset:0;display:flex;flex-direction:column;padding:inherit}\n#game{padding:0}\n[hidden]{display:none!important}\n.wrap{width:min(920px,100%);margin:auto;padding:24px 20px;overflow:auto;max-height:100%}\nh1{font-size:clamp(34px,6vw,54px);font-weight:800;letter-spacing:-.03em;line-height:1.05;margin:0 0 6px}\n.sub{color:var(--mute);margin:0 0 14px;max-width:56ch}\n#hero{width:420px;max-width:100%;height:140px;display:block;margin:0 0 6px}\n.row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}\n.seg{display:inline-flex;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:4px}\n.seg button{background:none;border:0;padding:8px 18px;border-radius:8px;color:var(--mute);font-weight:600}\n.seg button[aria-pressed=true]{background:var(--blue);color:#0b1226}\n.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-bottom:20px}\n.card{text-align:left;background:var(--panel);border:1.5px solid var(--line);border-radius:14px;padding:14px 16px;display:grid;gap:5px}\n.card:hover{border-color:var(--mute)}.card[aria-pressed=true]{border-color:var(--blue)}\n.card small{color:var(--mute)}.card .top{display:flex;justify-content:space-between;align-items:baseline}\n.card .no{color:var(--blue);font:600 14px 'JetBrains Mono',monospace}\n.dots{display:flex;gap:10px;font-size:12px;color:var(--mute);flex-wrap:wrap}\n.dots i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px}\n.btn{background:var(--blue);color:#0b1226;border:0;border-radius:12px;padding:13px 28px;font-weight:700;font-size:16px}\n.btn.ghost{background:var(--panel);color:var(--ink);border:1px solid var(--line)}\n#stage{position:absolute;inset:0;background:#091024}\ncanvas.g{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair}\n#hud{position:absolute;top:0;left:0;right:0;z-index:2;display:flex;gap:16px;align-items:center;flex-wrap:wrap;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:rgba(13,21,48,.84);border-bottom:1px solid var(--line);backdrop-filter:blur(8px)}\n.hp{display:flex;gap:12px;align-items:center;min-width:240px;flex:0 1 300px;padding:8px 14px 10px;background:var(--panel);border:1.5px solid var(--line);border-radius:14px;color:var(--mint);transition:border-color .2s,color .2s}\n.hp .ic{width:28px;height:28px;fill:currentColor;flex:none}\n.hpm{flex:1;display:grid;gap:5px;color:var(--ink)}\n.hpl{display:flex;justify-content:space-between;align-items:baseline;line-height:1}\n.hpl span{color:var(--mute);font-size:12px}\n.hpl b{font:600 22px 'JetBrains Mono',monospace}.hpl small{color:var(--mute);font-size:12px;margin-left:2px}\n.bar{position:relative;height:12px;background:var(--bg);border-radius:6px;overflow:hidden;border:1px solid var(--line)}\n.bar>div{position:absolute;left:0;top:0;height:100%;width:100%}\n#hpf{background:var(--mint);transition:width .15s,background .2s}\n#hpg{background:rgba(242,103,122,.6);transition:width .9s .3s}\n.bar::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 2px),var(--bg) calc(10% - 2px) 10%)}\n.hp.mid{color:var(--amber)}.hp.low{border-color:var(--coral);color:var(--coral)}\n.hp.hit{animation:hb .4s}\n@keyframes hb{0%,100%{transform:none}20%{transform:translateX(-5px);border-color:var(--coral)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}}\n.wv{display:grid;gap:6px}.wv small,.stat small{color:var(--mute);font-size:12px;line-height:1}\n.pips{display:flex;gap:5px}.pips i{width:26px;height:6px;border-radius:3px;background:var(--line)}\n.pips i.done{background:var(--mint)}.pips i.on{background:var(--blue);animation:pl 1.2s infinite}\n@keyframes pl{50%{opacity:.45}}\n.stat{display:grid;gap:4px}.stat b{font:600 22px/1 'JetBrains Mono',monospace}\n#sc.pop{animation:pp2 .25s}@keyframes pp2{50%{transform:scale(1.18);color:var(--amber)}}\n.cbar{height:4px;background:var(--line);border-radius:2px;overflow:hidden}.cbar i{display:block;height:100%;width:0;background:var(--blue);transition:width .15s}\n.sp{flex:1}\n.ib{width:38px;height:38px;display:grid;place-items:center;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:0}\n.ib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.sl{display:none}.ib[aria-pressed=false] .sl{display:block}\n.ov{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:rgba(13,21,48,.85);text-align:center;padding:20px}\n.ov h2{font-size:34px;margin:0}\n#banner{position:absolute;z-index:2;top:22%;left:50%;transform:translateX(-50%);font-size:42px;font-weight:800;letter-spacing:-.02em;opacity:0;pointer-events:none;white-space:nowrap}\n#banner.go{animation:bn 2s ease-out}\n@keyframes bn{0%{opacity:0;transform:translate(-50%,14px)}15%,70%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}\n#bar{position:absolute;z-index:2;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom,0px));width:min(520px,calc(100% - 20px));padding:8px 14px 12px;border:1px solid var(--line);border-radius:16px;background:rgba(13,21,48,.86);display:flex;flex-direction:column;gap:4px;align-items:center}\n#tgt{font:600 15px 'JetBrains Mono',monospace;color:var(--mute);min-height:22px}\n#tgt em{font-style:normal;color:var(--mint)}#tgt .bad-char{color:var(--coral)}\n#inp{width:100%;background:var(--bg);color:var(--ink);border:2px solid var(--line);border-radius:12px;padding:9px 14px;font:600 22px 'JetBrains Mono',monospace;text-align:center}\n#inp:focus{border-color:var(--blue);outline:0}#inp.bad{border-color:var(--coral);color:var(--coral)}\n#result{align-items:center;justify-content:center;overflow:auto;background:var(--bg)}\n.rwrap{position:relative;width:min(500px,calc(100% - 24px));margin:auto;padding:24px 0;display:grid;gap:12px;justify-items:center;text-align:center}\n.emblem svg{width:150px;height:150px;display:block;animation:drop .7s cubic-bezier(.2,1.4,.4,1) both}\n@keyframes drop{0%{transform:translateY(-40px) scale(.6);opacity:0}100%{transform:none;opacity:1}}\n#rt{font-size:clamp(38px,10vw,56px);margin:0;letter-spacing:-.03em;line-height:1;color:var(--mint)}\n.lose #rt{color:var(--coral)}\n.rsub{display:flex;align-items:center;gap:10px;margin:0;color:var(--mute);font-size:16px}\n.face{width:34px;height:34px;flex:none}\n.rscore{display:grid;gap:6px;justify-items:center}.rscore small{color:var(--mute);line-height:1}\n.rscore b{font:600 56px/1 'JetBrains Mono',monospace;letter-spacing:-.03em}\n.nb{background:var(--amber);color:#1a1405;font-weight:700;font-size:13px;padding:4px 10px;border-radius:999px}\n.rows{list-style:none;margin:6px 0 4px;padding:0;width:100%}\n.rows li{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:10px 2px;border-bottom:1px solid var(--line)}\n.rows li:first-child{border-top:1px solid var(--line)}\n.rows span{color:var(--mute)}.rows b{font:600 18px 'JetBrains Mono',monospace}\n.rwrap .row{justify-content:center;margin:8px 0 0}\n.win#result{background:radial-gradient(ellipse at 50% 2%,rgba(63,126,235,.25),transparent 38%),radial-gradient(ellipse at 8% 86%,rgba(39,93,179,.16),transparent 30%),radial-gradient(ellipse at 92% 78%,rgba(39,93,179,.14),transparent 28%),linear-gradient(180deg,#0b1733,#0d1934 58%,#101d38)}\n.win#result::before{content:\"\";position:absolute;inset:0;pointer-events:none;opacity:.38;background:radial-gradient(circle at 8% 12%,#9ec9ff 0 1.5px,transparent 2.5px),radial-gradient(circle at 90% 19%,#9ec9ff 0 1.5px,transparent 2.5px),radial-gradient(circle at 17% 62%,#8bbaff 0 1px,transparent 2px),radial-gradient(circle at 83% 72%,#8bbaff 0 1px,transparent 2px),linear-gradient(180deg,transparent 70%,rgba(4,10,24,.35))}\n.win .rwrap{z-index:1;width:min(470px,calc(100% - 28px));gap:8px;padding:12px 20px 16px;border:1px solid transparent;border-radius:20px;background:linear-gradient(155deg,rgba(15,32,64,.97),rgba(9,20,43,.98)) padding-box,linear-gradient(140deg,rgba(112,177,255,.52),rgba(49,83,145,.24) 45%,rgba(245,185,66,.3)) border-box;box-shadow:0 24px 70px rgba(0,0,0,.42),0 0 45px rgba(45,99,184,.12),inset 0 1px rgba(255,255,255,.06)}\n.win .emblem{width:100%;max-width:470px;height:auto;aspect-ratio:5/2;margin:-9px 0 -7px}\n.win .emblem svg{width:100%;height:100%;filter:drop-shadow(0 8px 12px rgba(0,0,0,.35));animation:victory-arrive .8s cubic-bezier(.16,1,.3,1) both}\n@keyframes victory-arrive{0%{opacity:0;transform:translateY(12px) scale(.96)}100%{opacity:1;transform:none}}\n.win .emblem svg .crown{transform-box:fill-box;transform-origin:center;animation:crown-settle .85s .16s cubic-bezier(.16,1,.3,1) both}\n@keyframes crown-settle{0%{transform:translateY(-9px) scale(.8);opacity:0}70%{transform:translateY(2px) scale(1.04);opacity:1}100%{transform:none;opacity:1}}\n.win #rt{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}\n.win .rsub{display:flex;justify-content:center;gap:7px;margin:0;padding:5px 13px;border:1px solid rgba(103,185,255,.25);border-radius:999px;background:linear-gradient(180deg,rgba(35,78,125,.52),rgba(17,44,80,.72));box-shadow:inset 0 1px rgba(255,255,255,.05);color:#a9e3ff;font-size:12px;font-weight:700}\n.win .face{width:16px;height:16px}\n.win .rscore{gap:4px;padding:1px 0 5px}.win .rscore small{font-size:12px;letter-spacing:.08em;text-transform:uppercase}.win .rscore b{color:#f4f7ff;font-size:clamp(44px,8vw,58px);text-shadow:0 0 24px rgba(110,168,255,.46)}\n.win .nb{display:inline-flex;align-items:center;gap:5px;padding:5px 13px;background:linear-gradient(180deg,#ffe27c,#f4b52f);box-shadow:0 4px 16px rgba(245,185,66,.28);letter-spacing:.01em}\n.win .rows{display:grid;gap:0;margin:3px 0 2px;padding:7px 12px;border:1px solid rgba(110,168,255,.19);border-radius:14px;background:linear-gradient(130deg,rgba(8,19,41,.72),rgba(13,28,53,.58));box-shadow:inset 0 1px rgba(255,255,255,.025);text-align:left}\n.win .rows li,.win .rows li:first-child{display:grid;grid-template-columns:minmax(0,1fr) minmax(52px,40%) auto;align-items:center;gap:8px;padding:5px 0;border:0}\n.win .rows li+li{border-top:1px solid rgba(138,155,196,.13)}\n.win .rows .stat-name{display:flex;align-items:center;gap:8px;min-width:0;color:#9eb8df;font-size:11px}\n.win .stat-icon{display:grid;place-items:center;width:17px;color:var(--stat-color);font-size:15px}\n.win .stat-track{height:7px;overflow:hidden;border-radius:999px;background:#142644}\n.win .stat-track i{display:block;width:var(--stat-width);height:100%;border-radius:inherit;background:var(--stat-color);box-shadow:0 0 8px color-mix(in srgb,var(--stat-color) 45%,transparent)}\n.win .rows b{font-size:13px;text-align:right}\n.win .rwrap .row{display:grid;grid-template-columns:1fr 1.15fr 1fr;width:100%;gap:8px;margin:5px 0 0}\n.win .rwrap .btn{display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;padding:11px 8px;border:1px solid rgba(110,168,255,.38);border-radius:11px;background:linear-gradient(180deg,rgba(31,62,107,.9),rgba(19,43,80,.92));color:#abd2ff;font-size:12px;white-space:nowrap;box-shadow:inset 0 1px rgba(255,255,255,.06);transition:transform .16s ease,filter .16s ease,box-shadow .16s ease}\n.win .rwrap .btn:hover{filter:brightness(1.13)}\n.win .rwrap .btn:hover{transform:translateY(-2px);box-shadow:0 7px 18px rgba(0,0,0,.2),inset 0 1px rgba(255,255,255,.1)}\n.win .rwrap #next{border-color:#ffe08a;background:linear-gradient(180deg,#ffe17b,#f4b52e);color:#211800;box-shadow:0 6px 22px rgba(245,185,66,.3),inset 0 1px rgba(255,255,255,.45);font-size:14px}\n.win .rwrap #stats[hidden],.win .rwrap #home[hidden]{display:none}\n.win .rwrap #stats{ text-decoration:none }\n.result-action-icon{width:15px;height:15px;fill:currentColor;flex:none}\n@media(max-height:760px){#result{justify-content:flex-start;padding-top:8px;padding-bottom:8px}.win .rwrap{gap:4px;padding:5px 14px 9px}.win .emblem{max-width:380px;margin:-5px 0 -7px}.win .rscore{padding-bottom:2px}.win .rows{margin:0;padding-top:4px;padding-bottom:4px}.win .rows li,.win .rows li:first-child{padding:3px 0}.win .rwrap .row{margin-top:2px}}\n@media(max-width:520px){.win .rwrap{padding-right:10px;padding-left:10px}.win .rows{padding-right:8px;padding-left:8px}.win .rwrap .row{gap:5px}.win .rwrap .btn{padding:9px 4px;font-size:10px}.win .rwrap #next{font-size:12px}.win .rows .stat-name{font-size:10px}}\n.conf{position:absolute;inset:0;overflow:hidden;pointer-events:none}\n.conf i{position:absolute;top:-14px;width:8px;height:12px;animation:cf linear infinite}\n@keyframes cf{to{transform:translateY(110vh) rotate(720deg)}}\n@media (prefers-reduced-motion:reduce){.conf{display:none}.emblem svg,.emblem svg .crown{animation:none}}\n@media (prefers-reduced-motion:reduce){.hp.hit,.pips i.on,#sc.pop{animation:none}}\n@media (prefers-reduced-motion:reduce){#banner.go{animation:none;opacity:1}}\n#menu{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(330px,.9fr);align-items:stretch;gap:16px;padding:16px;overflow:auto;background:radial-gradient(ellipse at 18% 0%,rgba(55,94,164,.18),transparent 44%),var(--bg)}\n.menu-preview{position:relative;min-width:0;min-height:0;overflow:hidden;border:1px solid rgba(110,168,255,.25);border-radius:22px;background:#091024;box-shadow:0 20px 50px rgba(0,0,0,.24)}\n#mbg{position:absolute;inset:0;width:100%;height:100%}\n.mshade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,15,34,.08) 30%,rgba(8,15,34,.78) 100%),linear-gradient(90deg,rgba(8,15,34,.1),transparent 70%)}\n.preview-caption{position:absolute;inset:auto 22px 22px;display:grid;gap:7px;pointer-events:none}\n.preview-caption small{width:max-content;padding:5px 9px;border:1px solid rgba(110,168,255,.28);border-radius:999px;background:rgba(13,21,48,.72);color:#b7d2ff;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}\n.preview-caption b{font-size:clamp(20px,3vw,30px);line-height:1.15;letter-spacing:-.03em}\n.preview-caption span{max-width:38ch;color:#bac8e3;font-size:13px}\n.mwrap{position:relative;min-width:0;min-height:0;overflow:auto;display:flex;padding:0;scrollbar-color:var(--line) transparent;scrollbar-width:thin}\n.mcard{margin:auto;width:100%;max-width:470px;padding:20px;background:linear-gradient(155deg,rgba(25,39,73,.98),rgba(17,27,53,.98));border:1px solid rgba(110,168,255,.2);border-radius:22px;display:grid;gap:12px;justify-items:stretch;text-align:left;box-shadow:0 20px 50px rgba(0,0,0,.24)}\n.menu-heading{display:flex;align-items:center;gap:14px}\n.emb{width:62px;height:68px;flex:none}\n.menu-heading .tag{font-size:13px}\n.mcard h1{font-size:clamp(30px,8vw,40px);margin:0}.tag{color:var(--mute);margin:4px 0 0}\n.sec{width:100%;display:grid;gap:8px;justify-items:stretch;padding-top:10px;border-top:1px solid rgba(138,155,196,.14)}.sec>small{color:var(--mute);font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}\n.seg.full{width:100%}.seg.full button{flex:1}\n.hint{color:var(--mute);font-size:12px;min-height:36px;margin:0}\n.lv{display:flex;gap:8px}.lv button{width:44px;height:44px;border-radius:12px;background:var(--bg);border:1.5px solid var(--line);font:600 16px 'Be Vietnam Pro',system-ui,sans-serif}\n.lv button:hover{border-color:var(--blue);transform:translateY(-1px)}.lv button[aria-pressed=true]{border-color:var(--blue);background:linear-gradient(145deg,#8fc0ff,var(--blue));color:#0b1226;box-shadow:0 6px 18px rgba(110,168,255,.22)}\n.ln{display:grid;gap:2px;font-size:13px;color:var(--mute)}.ln b{color:var(--ink);font-size:15px}\n.chips{display:flex;gap:12px;justify-content:flex-start;flex-wrap:wrap;font-size:12px;color:var(--mute)}\n.chips i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px}\n.play{width:100%;font-size:17px;padding:13px;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 10px 24px rgba(110,168,255,.2);transition:transform .18s ease,filter .18s ease}\n.play:hover{transform:translateY(-2px);filter:brightness(1.08)}\n.play svg{width:20px;height:20px;fill:currentColor}\n.mcard>.ghost{width:100%}\n@media (max-width:820px){\n #menu{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(210px,.7fr) auto;align-content:start}\n .menu-preview{min-height:210px}\n .mwrap{overflow:visible}\n .mcard{max-width:600px;margin:0 auto}\n}\n@media (max-width:480px){\n #menu{gap:12px;padding:10px}\n .menu-preview{min-height:170px;border-radius:16px}\n .preview-caption{inset:auto 14px 14px}\n .preview-caption span{font-size:12px}\n .mcard{padding:16px;border-radius:18px}\n .menu-heading{gap:10px}\n .emb{width:52px;height:58px}\n .lv{gap:6px}.lv button{width:40px;height:40px}\n}\n.modal{position:absolute;inset:0;z-index:5;background:rgba(9,16,36,.9);display:grid;place-items:center;padding:16px;overflow:auto}\n.mbox{width:min(560px,100%);background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:22px;display:grid;gap:10px;max-height:100%;overflow:auto;text-align:left}\n.mbox h2{margin:0;font-size:24px}.mbox h3{margin:6px 0 0;font-size:15px;color:var(--blue)}\n.mbox p,.mbox li{color:var(--mute);margin:0}.mbox ul{margin:0;padding-left:18px;display:grid;gap:4px}.mbox b{color:var(--ink)}\n#stage{position:relative;inset:auto;flex:1;min-height:0}\n#bar{position:relative;z-index:2;flex:none;left:auto;bottom:auto;transform:none;width:100%;border:0;border-top:1px solid var(--line);border-radius:0;background:var(--panel);padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));flex-direction:row;align-items:center;justify-content:center;gap:18px}\n#bar #tgt{min-width:250px;text-align:right}\n#bar #inp{width:min(440px,100%);flex:0 1 440px}\n@media (max-width:700px){#bar{flex-direction:column;gap:6px}#bar #tgt{min-width:0;text-align:center}#bar #inp{width:100%;flex:none}}\n#hud{position:relative;top:auto;left:auto;right:auto;order:-1;flex:none;display:flex;align-items:center;gap:0;flex-wrap:nowrap;width:calc(100% - 24px);min-height:54px;margin:8px 12px 12px;padding:5px 7px;border:1px solid #244c7d;border-radius:13px;background:linear-gradient(180deg,rgba(13,34,65,.98),rgba(8,21,43,.98));box-shadow:0 8px 24px rgba(0,0,0,.24),inset 0 1px rgba(178,215,255,.09);backdrop-filter:blur(12px)}\n#hud::before{content:\"\";position:absolute;inset:3px;border:1px solid rgba(86,153,220,.12);border-radius:9px;pointer-events:none}\n#hud .hp{position:relative;display:flex;align-items:center;gap:8px;min-width:210px;flex:1.55 1 260px;padding:4px 12px 4px 8px;border:0;border-right:1px solid rgba(102,156,214,.28);border-radius:0;background:transparent;color:var(--mint);transition:border-color .2s,color .2s}\n#hud .hp .ic{width:22px;height:22px;filter:drop-shadow(0 0 6px rgba(73,185,255,.55))}\n#hud .hp .lb{color:#abc6e8;font-size:11px;font-weight:700}\n#hud .hp .bar{flex:1;min-width:58px;height:10px;border:0;background:#112442;box-shadow:inset 0 1px 3px rgba(0,0,0,.45)}\n#hud .hp .bar>div{border-radius:5px}\n#hud .hp .bar::after{background:repeating-linear-gradient(90deg,transparent 0 calc(12.5% - 2px),#0b1930 calc(12.5% - 2px) 12.5%)}\n#hud .hp .hv{font:600 13px/1 'JetBrains Mono',monospace;color:#eaf3ff;white-space:nowrap}\n#hud .hp .hv small{color:#7794bb;font-size:10px;margin-left:2px}\n#hud .it{position:relative;display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;height:36px;padding:0 11px;border-right:1px solid rgba(102,156,214,.25);white-space:nowrap}\n#hud .hud-icon{width:19px;height:19px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px currentColor)}\n#hud .hud-copy{display:grid;align-content:center;gap:3px;min-width:0}\n#hud .it .lb{color:#89a5c9;font-size:9px;line-height:1.05}\n#hud .it .lb b{color:#eaf3ff;font:600 11px 'JetBrains Mono',monospace}\n#hud .it .hud-value{color:#edf5ff;font:600 14px/1 'JetBrains Mono',monospace}\n#hud .hud-wave{flex:1.12 1 115px;color:#75c7ff}\n#hud .hud-score{flex:.84 1 84px;color:#ffc94f}\n#hud .hud-combo{flex:1.05 1 108px;color:#ff825f}\n#hud .hud-accuracy{flex:1 1 98px;color:#54ddb0}\n#hud .hud-wave .hud-copy{grid-template-columns:auto auto;align-items:center;gap:7px}\n#hud .hud-wave .pips{grid-column:1/-1;gap:4px}\n#hud .hud-wave .pips i{width:100%;height:4px;border-radius:4px}\n#hud .hud-wave .pips{display:flex}\n#hud .it .pips i{width:19px;height:4px}\n#hud .hud-score .hud-icon{fill:currentColor;stroke:none}\n#hud .hud-combo .hud-copy{grid-template-columns:auto auto;align-items:center;column-gap:5px}\n#hud .hud-combo .lb{grid-column:1/-1}\n#hud .hud-combo .cbar{grid-column:1/-1;width:100%;height:4px;background:#1a3457}\n#hud .hud-combo .cbar i{background:linear-gradient(90deg,#ff9b56,#ff5e63);box-shadow:0 0 8px rgba(255,111,83,.55)}\n#hud .hud-accuracy .hud-icon{padding:2px;border:2px solid currentColor;border-radius:50%}\n#hud .sp{display:none}\n#hud .ib{position:relative;z-index:1;width:34px;height:34px;flex:none;margin-left:6px;border:1px solid rgba(101,163,226,.32);border-radius:9px;background:linear-gradient(180deg,#153762,#0d2546);color:#bfddff;box-shadow:inset 0 1px rgba(255,255,255,.08);transition:transform .16s ease,border-color .16s ease,filter .16s ease}\n#hud .ib:hover{transform:translateY(-1px);border-color:#69b8ff;filter:brightness(1.12)}\n#hud .ib svg{width:16px;height:16px}\n#hud #bx{width:auto;min-width:88px;margin-left:10px;padding:0 10px;border-color:rgba(242,103,122,.45);background:linear-gradient(180deg,#3b203b,#281b36);color:#ffc0bf;font-size:10px}\n#hud #bx svg{width:14px}\n@media(max-width:760px){\n #hud{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:6px 8px 10px;width:calc(100% - 16px);padding:6px}\n #hud .hp{grid-column:1/-1;min-width:0;padding:4px 7px;border-right:0;border-bottom:1px solid rgba(102,156,214,.25)}\n #hud .hud-wave,#hud .hud-score,#hud .hud-combo,#hud .hud-accuracy{justify-content:center;gap:4px;padding:0 3px;border-right:1px solid rgba(102,156,214,.2)}\n #hud .hud-icon{width:16px;height:16px}\n #hud .it .lb{font-size:8px}\n #hud .it .hud-value{font-size:11px}\n #hud .hud-wave .hud-copy{gap:2px}\n #hud .hud-wave .hud-copy .lb{font-size:8px}\n #hud .hud-wave .pips{gap:2px}\n #hud .hud-combo .cbar{height:3px}\n #hud .hud-accuracy{border-right:0}\n #hud .ib{grid-row:3;justify-self:center;width:30px;height:30px;margin:0}\n #hud #bp{grid-column:2}\n #hud #bs{grid-column:3}\n #hud #bx{grid-column:4}\n #hud #bx{width:30px;min-width:30px;padding:0}\n #hud #bx span{display:none}\n}\n\n:host{display:block;position:relative;height:100%;overflow:hidden}";
export const MARKUP = "<section id=\"menu\" class=\"screen\">\n  <div class=\"menu-preview\">\n    <canvas id=\"mbg\" aria-hidden=\"true\"></canvas><div class=\"mshade\"></div>\n    <div class=\"preview-caption\"><small>Phòng thủ thành</small><b>Sẵn sàng nghênh chiến?</b><span>Gõ chính xác từng từ để điều khiển pháo và bảo vệ tường thành qua 3 đợt tấn công.</span></div>\n  </div>\n  <div class=\"mwrap\"><div class=\"mcard\">\n    <div class=\"menu-heading\"><svg class=\"emb\" viewBox=\"0 0 120 128\" aria-hidden=\"true\">\n      <g transform=\"rotate(38 60 63)\"><rect x=\"54\" y=\"-12\" width=\"12\" height=\"150\" rx=\"6\" fill=\"#8a9bc4\"/><rect x=\"52\" y=\"-12\" width=\"16\" height=\"14\" rx=\"3\" fill=\"#cfe3ff\"/></g>\n      <g transform=\"rotate(-38 60 63)\"><rect x=\"54\" y=\"-12\" width=\"12\" height=\"150\" rx=\"6\" fill=\"#8a9bc4\"/><rect x=\"52\" y=\"-12\" width=\"16\" height=\"14\" rx=\"3\" fill=\"#cfe3ff\"/></g>\n      <path d=\"M60 14l38 14v30c0 28-16 48-38 58C38 106 22 86 22 58V28z\" fill=\"#16223f\" stroke=\"#6ea8ff\" stroke-width=\"5\" stroke-linejoin=\"round\"/>\n      <rect x=\"40\" y=\"40\" width=\"40\" height=\"38\" rx=\"9\" fill=\"#26365e\"/><rect x=\"44\" y=\"42\" width=\"32\" height=\"28\" rx=\"6\" fill=\"#3d5190\"/>\n      <path d=\"M52 52h16M60 52v14\" stroke=\"#e8eefc\" stroke-width=\"4.5\" stroke-linecap=\"round\" fill=\"none\"/>\n    </svg><div><h1>Phòng thủ thành</h1><p class=\"tag\">Gõ nhanh. Giữ vững thành.</p></div></div>\n    <div class=\"sec\"><small>Độ khó chiến đấu</small>\n      <div class=\"seg full\" id=\"diff\"><button data-d=\"easy\">Dễ</button><button data-d=\"normal\">Thường</button><button data-d=\"hard\">Khó</button></div>\n      <p class=\"hint\" id=\"dh\"></p></div>\n    <div class=\"sec\"><small>Màn chơi · dải từ tăng dần (1–5)</small><div class=\"lv\" id=\"lv\"></div>\n      <div class=\"ln\" id=\"ln\"></div><div class=\"chips\" id=\"lt\"></div><small id=\"bs2\"></small></div>\n    <button class=\"btn play\" id=\"start\"><svg viewBox=\"0 0 24 24\"><path d=\"M8 5v14l11-7z\"/></svg>Chơi ngay</button>\n    <button class=\"btn ghost\" id=\"rulesb\" style=\"width:100%\">Luật chơi</button>\n  </div></div>\n  <div class=\"modal\" id=\"rules\" hidden role=\"dialog\" aria-modal=\"true\" aria-label=\"Luật chơi\"><div class=\"mbox\">\n    <h2>Luật chơi</h2>\n    <h3>Mục tiêu</h3><p>Phá hủy mọi xe tăng địch qua 3 đợt mỗi màn. Thành có 100 máu, mất hết là thất thủ.</p>\n    <h3>Cách chơi</h3><ul><li>Mỗi xe mang một <b>từ tiếng Việt có dấu</b>: hãy bật bộ gõ Telex/VNI (hoặc bộ gõ tiếng Việt của hệ thống). Dấu chưa đúng chỉ là chưa xong từ, không bị tính lỗi.</li>\n<li>Gõ chữ cái đầu của một từ để <b>khóa mục tiêu</b>. Nếu nhiều xe cùng khớp, xe gần thành nhất được chọn.</li><li>Đã khóa thì mọi ký tự chỉ tác động lên xe đó. Gõ sai không đổi mục tiêu, dùng <b>Backspace</b> để sửa.</li><li>Có thể nhấp vào xe để chọn. Nhấn <b>Esc</b> để tạm dừng.</li></ul>\n    <h3>Khẩu pháo</h3><ul><li>Mỗi ký tự đúng: <b>hai nòng bên</b> bắn.</li><li>Gõ xong cả từ: <b>nòng giữa</b> bắn hạ xe.</li><li>Combo càng cao, lõi pháo càng sáng.</li></ul>\n    <h3>Độ khó chiến đấu</h3><ul><li><b>Dễ:</b> xe thường và trinh sát không bắn. Xe hạng nặng bắn khi gõ sai lúc đang nhắm, gây 4 HP (bằng nửa mức Thường). Không có vạch báo động; xe chạm thành vẫn gây sát thương.</li><li><b>Thường:</b> gõ sai lúc đang nhắm khiến xe bắn vào thành: xe thường 5 HP, trinh sát 4 HP, hạng nặng 8 HP. Không có vạch báo động.</li><li><b>Khó:</b> như mức Thường nhưng đạn gây sát thương gấp đôi. Xe qua vạch báo động sẽ bắn thêm một lần; cú tông vào thành gây sát thương gấp 1,5 lần.</li></ul>\n    <h3>Màn chơi 1–5</h3><p>Màn càng cao, dải từ càng ưu tiên từ dài và phức tạp; mật độ xe cũng tăng ở các màn sau. Độ khó chiến đấu (Dễ/Thường/Khó) là lựa chọn riêng, áp dụng trên từng màn.</p>\n    <h3>Điểm</h3><p>+10 mỗi ký tự đúng. Hạ xe thường +50, trinh sát +70, hạng nặng +100. Hoàn thành đợt +100. Gõ sai sẽ ngắt combo.</p>\n    <button class=\"btn\" id=\"rclose\">Đã hiểu</button>\n  </div></div>\n</section>\n\n<section id=\"game\" class=\"screen\" hidden>\n  <div id=\"stage\"><canvas id=\"cv\" class=\"g\"></canvas><div id=\"banner\"></div></div>\n  <header id=\"hud\">\n    <div id=\"hpbox\" class=\"hp\">\n      <svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 20V8h3v2h2V8h2v2h2V8h2v2h2V8h3v12h-5v-5a2 2 0 0 0-4 0v5z\"/></svg>\n      <span class=\"lb\">Thành</span>\n      <div class=\"bar\"><div id=\"hpg\"></div><div id=\"hpf\"></div></div>\n      <b class=\"hv\"><i id=\"hpn\" style=\"font-style:normal\">100</i><small>/100</small></b>\n    </div>\n    <div class=\"it hud-wave\"><svg class=\"hud-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m3 4 7 7m-5-9 5 1-1 5M21 20l-7-7m5 9-5-1 1-5M14 4l6 6M4 14l6 6m5-18 5 5M4 19l5-5\"/></svg><div class=\"hud-copy\"><span class=\"lb\">Đợt <b id=\"wvt\">1 / 3</b></span><div class=\"pips\"><i></i><i></i><i></i></div></div></div>\n    <div class=\"it hud-score\"><svg class=\"hud-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m12 2 2.9 6 6.6.9-4.8 4.7 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6-4.8-4.7 6.6-.9z\"/></svg><div class=\"hud-copy\"><span class=\"lb\">Điểm</span><b class=\"hud-value\" id=\"sc\">0</b></div></div>\n    <div class=\"it hud-combo\"><svg class=\"hud-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M13.2 2.5c.5 3.1-1.6 4.4-1.6 6.7 0 1.2.7 2.2 1.8 2.8-.1-1.8 1.5-2.7 2.4-3.6 1.8 1.7 3 3.8 3 6.2a6.8 6.8 0 0 1-13.6 0c0-3.1 1.6-5.4 4.5-7.5-.3 2.4.2 3.7 1.2 4.4.1-3.5.6-6.3 2.3-9z\"/></svg><div class=\"hud-copy\"><span class=\"lb\">Combo</span><b class=\"hud-value\" id=\"cb\">×0</b><div class=\"cbar\"><i id=\"cbf\"></i></div></div></div>\n    <div class=\"it hud-accuracy\"><svg class=\"hud-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m7 12 3.2 3.2L17.5 8\"/></svg><div class=\"hud-copy\"><span class=\"lb\">Chính xác</span><b class=\"hud-value\" id=\"ac\">100%</b></div></div>\n    <span class=\"sp\"></span>\n    <button class=\"ib\" id=\"bp\" aria-label=\"Tạm dừng\"><svg viewBox=\"0 0 24 24\"><path d=\"M8 5v14M16 5v14\"/></svg></button>\n    <button class=\"ib\" id=\"bs\" aria-label=\"Âm thanh\" aria-pressed=\"true\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 9v6h4l5 4V5L8 9z\"/><path d=\"M16.5 8.5a5 5 0 0 1 0 7\"/><path class=\"sl\" d=\"M4 4l16 16\"/></svg></button>\n    <button class=\"ib txt\" id=\"bx\" aria-label=\"Thoát trò chơi\"><svg viewBox=\"0 0 24 24\"><path d=\"M10 4H5v16h5M14 8l4 4-4 4M18 12H9\"/></svg><span>Thoát trò chơi</span></button>\n  </header>\n  <div id=\"bar\"><div id=\"tgt\"></div><input id=\"inp\" autocomplete=\"off\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\" aria-label=\"Nhập từ trên xe tăng\" placeholder=\"Gõ ở đây\"></div>\n  <div class=\"ov\" id=\"pz\" hidden><h2>Tạm dừng</h2><button class=\"btn\" id=\"rs\">Tiếp tục</button></div>\n</section>\n\n<section id=\"result\" class=\"screen\" hidden>\n  <div class=\"conf\" id=\"conf\"></div>\n  <div class=\"rwrap\">\n    <div class=\"emblem\" id=\"remb\"></div>\n    <h2 id=\"rt\"></h2>\n    <p class=\"rsub\"><span id=\"face\"></span><span id=\"rsub\"></span></p>\n    <div class=\"rscore\"><small>Điểm</small><b id=\"rsc\">0</b><span class=\"nb\" id=\"rnb\" hidden>♛ Kỷ lục mới</span></div>\n    <ul class=\"rows\" id=\"rg\"></ul>\n    <div class=\"row\"><button class=\"btn\" id=\"again\"><svg class=\"result-action-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M17.65 6.35A8 8 0 1 0 20 12h-2a6 6 0 1 1-1.76-4.24L13 11h7V4z\"/></svg>Chơi lại</button><button class=\"btn\" id=\"next\" hidden><svg class=\"result-action-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M8 5v14l11-7z\"/></svg>Kế tiếp</button><a class=\"btn ghost\" id=\"stats\" href=\"/stats\" hidden><svg class=\"result-action-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 19h18v2H3zm2-2h3V9H5zm5 0h3V4h-3zm5 0h3v-6h-3z\"/></svg>Xem thống kê</a><button class=\"btn ghost\" id=\"home\">Về menu</button></div>\n  </div>\n</section>";
/** Khởi tạo game trong ShadowRoot và trả về hàm hủy mọi tài nguyên đã đăng ký. */
export function createGame(root: ShadowRoot, hooks: GameHooks): () => void {

  const __hooks=hooks;let __dead=false;
  const GW=hooks.words;   /* Dùng kho từ chung để các chế độ game áp dụng cùng một chính sách chọn từ. */
  const __cleanups=[];const __on=(t,ty,fn,o)=>{t.addEventListener(ty,fn,o);__cleanups.push(()=>t.removeEventListener(ty,fn,o))};
  const __raf=(fn)=>__dead?0:requestAnimationFrame((t)=>{if(!__dead)fn(t)});
  const __tm=new Set();const __tmo=(fn,ms)=>{const id=setTimeout(()=>{__tm.delete(id);if(!__dead)fn()},ms);__tm.add(id);return id};


const R=Math.random,$=s=>root.querySelector(s);const isLight=()=>root.host.getAttribute('data-theme-mode')==='light';let H=1400,BY=1180,L1=900,TY=1260;
/* Giữ hệ tọa độ dọc của canvas nguồn rồi xoay khi hiển thị ngang để tái sử dụng phép vẽ. */
const W=800;let TX=400,LX=[400],LA=0,LB=W;
function setGeo(vw,vh,top,bot,lb=64){const K=vh/W;H=vw/K;LA=top/K+lb;LB=W-bot/K;
 const n=Math.max(3,Math.min(7,Math.floor((LB-LA)/140)));LX=Array.from({length:n},(_,i)=>LA+(i+.5)*(LB-LA)/n);TX=W/2;
 TY=H-110;BY=H-220;L1=BY-Math.max(260,BY*.25)}
const ET={
 normal:{c:'#4fd1b5',d:'#2a9d89',spd:66,dmg:10,shot:5,pts:50,r:32,hw:20,hl:30,tw:9,tv:70,bl:38,bw:7,n:'Xe tăng'},
 fast:{c:'#f5b942',d:'#b97d14',spd:105,dmg:10,shot:4,pts:70,r:26,hw:14,hl:26,tw:7,tv:140,bl:30,bw:5,n:'Xe trinh sát'},
 large:{c:'#f2677a',d:'#b03f4e',spd:50,dmg:20,shot:8,pts:100,r:44,hw:30,hl:40,tw:12,tv:40,bl:50,bw:8,n:'Xe hạng nặng'}};
const SC={unit:10,wave:100};
const ALL=['normal','fast','large'];
const DIFF={
 easy:{sp:.8,gap:2.6,len:0,conc:3,cpc:.85,typo:['large'],line:0,shot:.5,ram:1,hint:'Dễ: chỉ xe hạng nặng bắn khi gõ sai lúc đang nhắm (4 HP, bằng nửa mức Thường). Không có vạch báo động.'},
 normal:{sp:1,gap:2,len:1,conc:4,cpc:.62,typo:ALL,line:0,shot:1,ram:1,hint:'Thường: gõ sai lúc đang nhắm khiến xe bắn (thường 5, trinh sát 4, hạng nặng 8 HP). Không có vạch báo động.'},
 hard:{sp:1.25,gap:1.5,len:2,conc:6,cpc:.46,typo:ALL,line:1,shot:2,ram:1.5,hint:'Khó: như mức Thường nhưng đạn gấp đôi; qua vạch báo động xe bắn thêm một lần và cú tông gây sát thương gấp 1,5 lần.'}};
const LEVELS=[
 {name:'Làm quen',desc:'Dải từ ngắn, ít thao tác gõ; chủ yếu xe thường',types:['normal'],n:[6,8,10]},
 {name:'Tăng nhịp',desc:'Ưu tiên từ dài và phức tạp hơn màn 1; thêm xe trinh sát nhanh',types:['normal','fast'],n:[8,10,12]},
 {name:'Mục tiêu dài',desc:'Ưu tiên từ dài, nhiều thao tác hơn màn 2; thêm xe hạng nặng',types:['normal','large'],n:[7,9,11]},
 {name:'Phối hợp',desc:'Dải từ khó hơn màn 3; phối hợp cả ba loại xe',types:ALL,n:[9,11,13]},
 {name:'Thử thách tổng hợp',desc:'Dải từ khó nhất, xe dày nhất; phối hợp cả ba loại',types:ALL,n:[12,15,18]}];
/* Kho từ được tiêm từ feature game; TILT điều chỉnh độ dài từ theo loại xe trong dải hiện tại. */
const TILT={normal:0,fast:-.4,large:.4};

class Engine{
 constructor(li,df){this.li=li;this.df=df;this.L=LEVELS[li];this.D=DIFF[df];this.ws=GW.session('DEFENSE',df,li);this.on=()=>{};this.laneT=Array(8).fill(0);
  this.s={status:'playing',hp:100,score:0,combo:0,maxCombo:0,wave:0,enemies:[],lock:null,readyToFire:null,correct:0,errors:0,destroyed:0,escaped:0,t:0,q:[],spawnT:0,trans:0,prev:0,wrong:false,pend:false,typed:'',uid:0,resume:null};
  this.startWave()}
 startWave(){const s=this.s;s.status='playing';s.q=Array.from({length:this.L.n[s.wave]},()=>this.L.types[R()*this.L.types.length|0]);s.spawnT=.9;this.on('banner','Đợt '+(s.wave+1)+' / 3')}
 spawn(type){const s=this.s,d=this.D,act=s.enemies.map(e=>e.text);
  const ok=LX.map((_,i)=>i).filter(i=>!s.enemies.some(e=>e.lane===i&&e.y<170));if(!ok.length)return false;
  const pk=this.ws.next({active:act,avoidInitials:act.map(t=>GW.initial(t)),tilt:TILT[type]}),w=pk.text;   /* Giảm lặp từ và chữ đầu để mục tiêu dễ phân biệt khi nhiều xe xuất hiện. */
  /* Tốc độ bị chặn theo số phím để từ dài vẫn có thời gian hoàn thành trước khi chạm thành. */
  const spd=Math.min(ET[type].spd*d.sp*Math.max(1,BY/700),(BY+90)/(pk.keys*d.cpc+3));
  let ln=ok[0];for(const i of ok)if(this.laneT[i]<this.laneT[ln])ln=i;this.laneT[ln]=s.t;
  s.enemies.push({id:++s.uid,type,text:w,lane:ln,x:LX[ln]+(R()-.5)*24,y:-90,speed:spd,damage:Math.round(ET[type].dmg*d.ram),shot:Math.round(ET[type].shot*d.shot),prog:0,fired:false,state:'alive'});return true}
 fire(e,why){this.s.hp-=e.shot;this.on('shot',e,why)}
 update(dt){const s=this.s;
  if(s.status==='wave-transition'){s.trans-=dt;if(s.trans<=0)this.startWave();return}
  if(s.status!=='playing')return;
  s.t+=dt;s.spawnT-=dt;
  if(s.q.length&&s.spawnT<=0&&s.enemies.length<this.D.conc&&this.spawn(s.q[0])){s.q.shift();s.spawnT=this.D.gap*(.8+R()*.4)}
  for(const e of s.enemies){e.y+=e.speed*dt;
   if(this.D.line&&!e.fired&&e.y>=L1){e.fired=true;this.fire(e,'line')}
   if(e.y>=BY){e.state='escaped';s.hp-=e.damage;s.escaped++;this.on('esc',e);
    if(s.lock===e.id){s.lock=null;s.readyToFire=null;s.prev=0;s.wrong=false;this.on('clear','target-lost')}}}
  s.enemies=s.enemies.filter(e=>e.state==='alive');
  if(s.hp<=0){s.hp=0;this.end('lost')}
  else if(!s.q.length&&!s.enemies.length){s.score+=SC.wave;this.on('wave');
   if(s.wave>=2)this.end('won');else{s.wave++;s.status='wave-transition';s.trans=2.4}}}
 end(r){this.s.status=r;this.s.lock=null;this.s.readyToFire=null;this.on('clear','end');this.on('end',r)}
 err(){this.s.errors++;this.s.combo=0;this.on('err')}
 type(v){const s=this.s;if(s.status!=='playing'&&s.status!=='wave-transition')return;
  if(s.readyToFire!==null){const ready=s.enemies.find(x=>x.id===s.readyToFire);if(ready&&GW.match(ready.text,v).state==='complete'){s.typed=v;s.prev=v.length;return}s.readyToFire=null;this.on('unready',ready)}
  const grew=v.length>s.prev;s.prev=v.length;
  s.typed=v;
  if(!v){s.lock=null;s.wrong=false;s.pend=false;return}
  /* So khớp chữ gốc để các trạng thái trung gian của Telex/VNI không bị tính nhầm là lỗi. */
  if(!s.lock){let b=null;for(const e of s.enemies)if(GW.match(e.text,v).state!=='bad'&&(!b||e.y>b.y))b=e;if(b){s.lock=b.id;b.prog=0}}
  const e=s.enemies.find(x=>x.id===s.lock),r=e?GW.match(e.text,v):{state:'bad',prog:0};
  const ok=!!e&&r.state!=='bad',was=s.wrong;s.wrong=!ok;s.pend=ok&&r.state==='pending';   /* Chờ dấu hợp lệ trước khi tính lỗi gõ. */
  if(!ok){if(grew&&!was){this.err();if(e&&this.D.typo.includes(e.type))this.fire(e,'typo')}if(e)e.prog=r.prog;return}
  const nextProg=Math.min(v.length,e.text.length),add=nextProg-e.prog;
  if(add>0){e.prog=nextProg;const scored=Math.max(0,nextProg-(e.maxProg||0));if(scored>0){e.maxProg=nextProg;s.correct+=scored;s.combo+=scored;s.maxCombo=Math.max(s.maxCombo,s.combo);s.score+=SC.unit*scored}}
  if(add>0||r.state==='complete')this.on('hit',e,'typing')
  if(r.state==='complete'){s.readyToFire=e.id;this.on('ready',e)}}
 confirm(){const s=this.s;if(s.readyToFire===null)return false;const e=s.enemies.find(x=>x.id===s.readyToFire);s.readyToFire=null;if(!e)return false;this.on('hit',e);e.state='destroyed';s.enemies=s.enemies.filter(x=>x!==e);s.destroyed++;s.score+=ET[e.type].pts;s.lock=null;s.prev=0;this.on('kill',e);this.on('clear','complete');return true}
 click(x,y){const s=this.s;if(s.status!=='playing')return;
  for(const e of s.enemies)if(Math.hypot(e.x-x,e.y-y)<ET[e.type].r+26){s.lock=e.id;e.prog=0;s.prev=0;s.wrong=false;s.typed='';this.on('clear','target-change');return}}
 pause(){const s=this.s;if(s.status==='playing'||s.status==='wave-transition'){s.resume=s.status;s.status='paused'}}
 resume(){const s=this.s;if(s.status==='paused')s.status=s.resume}
 payload(){const s=this.s,tot=s.correct+s.errors;return{clientSessionId:crypto.randomUUID?.()||String(Date.now()),gameType:'DEFENSE',levelId:String(this.li+1),difficulty:this.df.toUpperCase(),languageId:'vi',result:s.status==='won'?'WIN':'LOSE',score:s.score,durationMs:Math.round(s.t*1000),
  stats:{enemiesDestroyed:s.destroyed,enemiesEscaped:s.escaped,maxCombo:s.maxCombo,baseHpRemaining:s.hp,accuracy:tot?Math.round(s.correct/tot*100):100,wavesCompleted:s.status==='won'?3:s.wave}}}
}

let AC,sound=true,master,compressor,noiseBuffer;
function audio(){if(!sound||!window.AudioContext)return null;if(!AC){AC=new AudioContext();compressor=AC.createDynamicsCompressor();compressor.threshold.value=-20;compressor.knee.value=12;compressor.ratio.value=5;compressor.attack.value=.004;compressor.release.value=.18;master=AC.createGain();master.gain.value=1.25;compressor.connect(master).connect(AC.destination)}if(AC.state==='suspended')AC.resume().catch(e=>console.warn('Phòng thủ thành audio could not resume:',e));return AC}
function tone(f,d,type,v,k=0,delay=0){const a=audio();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain(),filter=a.createBiquadFilter();filter.type='lowpass';filter.frequency.setValueAtTime(Math.min(5200,f*5),t);o.type=type;o.frequency.setValueAtTime(f,t);if(k)o.frequency.exponentialRampToValueAtTime(Math.max(20,f*k),t+d);g.gain.setValueAtTime(Math.max(.0001,Math.min(.2,v*2.1)),t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(filter).connect(g).connect(compressor);o.start(t);o.stop(t+d)}
function noise(d,v,cutoff,delay=0){const a=audio();if(!a)return;if(!noiseBuffer){noiseBuffer=a.createBuffer(1,a.sampleRate,a.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}const t=a.currentTime+delay,src=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain();src.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,t);g.gain.setValueAtTime(Math.min(.18,v*1.8),t);g.gain.exponentialRampToValueAtTime(.0001,t+d);src.connect(filter).connect(g).connect(compressor);src.start(t);src.stop(t+d)}
function sfx(name){if(!sound)return;switch(name){
 case'ui':tone(520,.12,'sine',.055,1.35);tone(780,.16,'triangle',.04,1.15,.045);break;
 case'fire':tone(190,.13,'sawtooth',.045,.42);tone(610,.09,'triangle',.05,.52,.01);noise(.075,.035,2400);break;
 case'enemy-shot':tone(140,.18,'square',.05,.38);tone(62,.13,'sine',.055,.66,.01);noise(.11,.06,850);break;
 case'finisher':tone(150,.24,'triangle',.085,.38);tone(460,.16,'sine',.05,.72,.025);noise(.16,.055,1000);break;
 case'explosion':tone(105,.32,'triangle',.1,.32);tone(58,.38,'sine',.08,.48,.025);tone(360,.09,'sawtooth',.025,.3);noise(.34,.14,720);break;
 case'error':tone(185,.13,'triangle',.055,.58);tone(92,.14,'sine',.035,.8,.015);break;
 case'impact':tone(82,.48,'triangle',.12,.34);tone(48,.62,'sine',.085,.54,.025);tone(210,.15,'sawtooth',.025,.4);noise(.42,.14,480);break;
 case'wave':tone(523,.24,'sine',.055,1.12);tone(659,.26,'sine',.055,1.1,.12);tone(784,.38,'triangle',.065,1.06,.24);break;
 case'victory':tone(523,.3,'triangle',.07,1.12);tone(659,.3,'triangle',.07,1.1,.12);tone(784,.44,'sine',.075,1.04,.24);tone(1047,.56,'sine',.05,.98,.38);break;
 case'defeat':tone(220,.48,'triangle',.085,.72);tone(165,.64,'triangle',.075,.66,.18);tone(110,.9,'sine',.065,.72,.38);noise(.58,.1,420,.15);break;
 }}

const cv=$('#cv'),ctx=cv.getContext('2d'),mc=$('#mbg'),mx=mc.getContext('2d'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let g=ctx,eng=null,bolts=[],shells=[],parts=[],rings=[],fts=[],dying=[],chunks=[],colStart=-1,shake=0,flash=0,recS=0,recC=0,aim=-Math.PI/2,clock=0;const AN=new WeakMap();
const stars=Array.from({length:90},()=>[R()*W,R()*2600,R()*1.6+.6]),tufts=Array.from({length:60},()=>[R()*W,R()*2600]);
const an=e=>{let a=AN.get(e);if(!a){a={b:clock,h:0,rc:0,mf:0,ang:Math.PI/2,want:Math.PI/2,pend:null,hold:0};AN.set(e,a)}return a};
const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const circ=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
function resize(){const st=$('#stage'),vw=st.clientWidth,vh=st.clientHeight,d=devicePixelRatio||1;if(!vw||!vh)return;
 cv.width=vw*d;cv.height=vh*d;setGeo(vw,vh,0,64*vh/W)}
__on(window,'resize',resize);

function tank(type,T,id,a,ang){
 const t=ET[type],fl=a.h>0,c=fl?'#fff':t.c,d=fl?'#cfd8f5':t.d,hw=t.hw,hl=t.hl,tw=t.tw,L='rgba(255,255,255,.15)',K='rgba(13,21,48,.28)',
  S=RM?0:Math.sin(T*26+id),off=RM?0:(T*t.tv)%12,big=type==='large';
 g.lineCap=g.lineJoin='round';g.save();g.translate(0,S*.7);
 g.fillStyle='rgba(0,0,0,.3)';rr(-hw-tw+5,-hl+7,(hw+tw)*2,hl*2,8);g.fill();
 if(!RM)for(let i=0;i<3;i++){const p=(T*1.6+i/3)%1;g.globalAlpha=.4*(1-p);circ((i-1)*hw*.55,-hl-4-p*28,3+p*6,'#8a9bc4')}
 g.globalAlpha=1;
 for(const sd of[-1,1]){const x=sd>0?hw-1:-hw-tw+1,cx=x+tw/2;g.fillStyle='#141d3d';rr(x,-hl,tw,hl*2,5);g.fill();
  g.strokeStyle='#3b4f88';g.lineWidth=2;g.beginPath();for(let y=-hl+4+off;y<hl-3;y+=12){g.moveTo(x+2,y);g.lineTo(x+tw-2,y)}g.stroke();
  circ(cx,-hl+6,tw*.38,'#26365e');circ(cx,hl-6,tw*.38,'#26365e')}
 g.fillStyle=c;rr(-hw,-hl+4,hw*2,hl*2-8,9);g.fill();g.save();g.clip();g.fillStyle=K;g.fillRect(-99,-99,198,99);g.restore();
 g.fillStyle=d;for(let i=0;i<3;i++){rr(-hw-1,-hl+12+i*hl*.5,5,hl*.4,2);g.fill();rr(hw-4,-hl+12+i*hl*.5,5,hl*.4,2);g.fill()}
 rr(-hw+6,-hl+10,hw*2-12,hl*.5,4);g.fill();
 g.strokeStyle=K;g.lineWidth=1.5;g.beginPath();for(let i=0;i<3;i++){g.moveTo(-hw+9,-hl+16+i*5);g.lineTo(hw-9,-hl+16+i*5)}g.stroke();
 g.fillStyle=L;g.beginPath();g.moveTo(-hw+3,hl-17);g.lineTo(hw-3,hl-17);g.lineTo(hw-8,hl-5);g.lineTo(-hw+8,hl-5);g.closePath();g.fill();
 circ(-hw*.6,hl-9,3,'#ffe08a');circ(hw*.6,hl-9,3,'#ffe08a');circ(-hw*.6,-hl+7,2.2,'#f2677a');circ(hw*.6,-hl+7,2.2,'#f2677a');
 g.fillStyle=L;rr(-2,hl*.3,4,hl*.45,2);g.fill();
 g.save();g.translate(0,-hl*.08);g.rotate(ang);
 const n=big?2:1,r=hw*.8;
 for(let i=0;i<n;i++){const y=n>1?(i?7:-7):0,bl=t.bl-a.rc;
  g.fillStyle='#1a2547';rr(2,y-t.bw/2,bl,t.bw,3);g.fill();g.fillStyle='rgba(255,255,255,.18)';g.fillRect(8,y-t.bw/2+1,bl-14,1.5);
  g.fillStyle=d;rr(bl-9,y-t.bw/2-2,11,t.bw+4,3);g.fill();
  g.fillStyle='#1a2547';g.fillRect(bl-6,y-t.bw/2-2,1.5,t.bw+4);g.fillRect(bl-2,y-t.bw/2-2,1.5,t.bw+4);rr(bl*.45,y-t.bw/2-1.5,6,t.bw+3,2);g.fill()}
 if(a.mf>0){const m=t.bl+8,f=Math.min(1,a.mf*10);g.fillStyle='#ffb347';g.beginPath();g.moveTo(m-4,-9*f);g.lineTo(m+26*f,0);g.lineTo(m-4,9*f);g.fill();circ(m,0,10*f,'#ffe08a');circ(m,0,5*f,'#fff')}
 g.fillStyle=d;rr(-r*.95,-r*.85,r*1.95,r*1.7,r*.55);g.fill();g.fillStyle=c;rr(-r*.8,-r*.7,r*1.65,r*1.4,r*.45);g.fill();
 g.fillStyle=L;rr(-r*.6,-r*.6,r*1.1,r*.28,r*.14);g.fill();
 g.fillStyle=d;rr(2,-t.bw-4,9,(t.bw+4)*2,3);g.fill();
 circ(-r*.35,-r*.3,r*.26,d);circ(-r*.35,-r*.3,r*.15,K);circ(-r*.4,r*.35,r*.15,d);
 if(big){g.fillStyle=K;for(let i=-1;i<2;i++)g.fillRect(r*.3,i*6-1.5,5,3)}
 g.restore();g.restore()}

function aimTank(e,a,dt){const t=ET[e.type];
 a.h=Math.max(0,a.h-dt);a.rc=Math.max(0,a.rc-dt*40);a.mf=Math.max(0,a.mf-dt);a.hold=Math.max(0,a.hold-dt);
 const py=e.y-t.hl*.08;
 if(a.pend)a.want=Math.atan2(a.pend.ty-py,a.pend.tx-e.x);
 else if(!a.hold)a.want=Math.PI/2+(RM?0:Math.sin(clock*1.3+e.id)*.14);
 a.ang+=(a.want-a.ang)*Math.min(1,dt*(a.pend?16:6));
 if(a.pend&&Math.abs(a.want-a.ang)<.07){const p=a.pend,m=t.bl+6;a.pend=null;a.hold=.4;a.rc=9;a.mf=.12;
  shells.push({x:e.x+Math.cos(a.ang)*m,y:py+Math.sin(a.ang)*m,tx:p.tx,ty:p.ty,dmg:p.dmg});sfx('enemy-shot')}}

function label(e,t,lk,wr){const lt=isLight();g.save();g.translate(e.x-t.hw-t.tw-26,e.y);g.rotate(-Math.PI/2);
 g.font='600 19px "JetBrains Mono",monospace';g.textBaseline='middle';g.textAlign='left';
 const w=g.measureText(e.text).width,x=-w/2;
 g.fillStyle=lt?'#ffffff':'#0d1530';g.strokeStyle=lt?(lk?(wr?'#dc2626':'#2563eb'):'#cbd5e1'):(lk?(wr?'#f2677a':'#fff'):t.c);g.lineWidth=lk?2.5:1.8;rr(x-10,-16,w+20,32,10);g.fill();g.stroke();
 g.fillStyle=wr?(lt?'#dc2626':'#f2677a'):(lt?'#0f172a':'#e8eefc');g.fillText(e.text,x,1);if(!wr&&e.prog){g.fillStyle=lt?'#059669':t.c;g.fillText(e.text.slice(0,e.prog),x,1)}g.restore()}

/* Dùng seed cố định để vết nứt không nhấp nháy giữa các khung hình. */
const CRACKS=(()=>{let z=7;const r=()=>(z=(z*16807)%2147483647)/2147483647;
 return Array.from({length:8},(_,i)=>{const x0=170+(i*83)%460+r()*30;let x=x0,d=4;const main=[[x,d]];
  for(let k=0;k<7;k++){x+=(r()-.5)*34;d+=18+r()*16;main.push([x,d])}
  const br=[];for(let b=0;b<2;b++){const q=main[2+b*2],pts=[[q[0],q[1]]],dir=r()<.5?-1:1;let px=q[0],pd=q[1];for(let m=0;m<3;m++){px+=dir*(10+r()*16);pd+=10+r()*14;pts.push([px,pd])}br.push(pts)}
  return{main,br,chips:Array.from({length:3},()=>[x0+(r()-.5)*44,4+r()*34,5+r()*7,r()*6.28])}})})();
const SINK=Array.from({length:70},()=>[R(),.5+R()*.5]),ROCKS=Array.from({length:150},()=>[R(),R(),8+R()*18,R()*6.28,R()*1.4]);
const muz=(lx,ly)=>({x:TX+Math.cos(aim)*lx-Math.sin(aim)*ly,y:TY+Math.sin(aim)*lx+Math.cos(aim)*ly});
function crumble(){if(RM)return;for(let i=0;i<80;i++)chunks.push({x:R()*W,y:BY+R()*30,vx:(R()-.5)*420,vy:-150-R()*420,r:0,vr:(R()-.5)*10,s:8+R()*20,c:['#34467a','#3d5190','#2f4075','#26345f'][i%4],l:3})}
function cracks(hp,all){const n=all?8:Math.min(8,Math.ceil((100-hp)/11.5)),y0=BY;
 const path=a=>{g.beginPath();a.forEach((q,j)=>g[j?'lineTo':'moveTo'](q[0],y0+q[1]))};
 g.lineCap=g.lineJoin='round';
 for(let i=0;i<n;i++){const c=CRACKS[i];
  g.fillStyle='#070b1c';for(const h of c.chips){g.save();g.translate(h[0],y0+h[1]);g.rotate(h[3]);g.beginPath();g.moveTo(-h[2],-h[2]*.5);g.lineTo(h[2]*.4,-h[2]);g.lineTo(h[2],h[2]*.3);g.lineTo(-h[2]*.2,h[2]*.8);g.closePath();g.fill();g.restore()}
  for(const [w,col,off] of[[8,'rgba(7,11,28,.45)',0],[5,'#070b1c',0],[1.6,'rgba(255,255,255,.24)',3]]){g.save();g.translate(off,0);g.lineWidth=w;g.strokeStyle=col;path(c.main);g.stroke();for(const b of c.br){path(b);g.stroke()}g.restore()}
  if(!all&&hp<=25){g.lineWidth=2;g.strokeStyle='rgba(242,103,122,'+(.55+.3*Math.sin(clock*6))+')';path(c.main);g.stroke()}}}
function wallFace(hp,all){const y0=BY,lt=isLight();
 g.fillStyle=lt?'#cbd5e1':'#26345f';g.fillRect(0,y0,W,H-y0);
 g.strokeStyle=lt?'rgba(100,116,139,.28)':'rgba(255,255,255,.07)';g.lineWidth=2;g.beginPath();for(let r=0,y=y0+8;y<H;y+=30,r++){g.moveTo(0,y);g.lineTo(W,y);for(let x=(r%2)*30;x<W;x+=60){g.moveTo(x,y);g.lineTo(x,y+30)}}g.stroke();
 if(!all&&hp<50){g.fillStyle='rgba(242,103,122,'+(1-hp/50)*.16*(hp<25?.6+.4*Math.sin(clock*8):1)+')';g.fillRect(0,y0,W,H-y0)}
 cracks(hp,all)}
function tower(x){const y0=BY,cx=x+55,sd=x<W/2?1:-1,wv=RM?0:Math.sin(clock*4+x)*3,lt=isLight();
 g.fillStyle=lt?'#dce4f0':'#2f4075';g.fillRect(x,y0-56,110,H);
 g.strokeStyle=lt?'rgba(100,116,139,.22)':'rgba(255,255,255,.06)';g.lineWidth=2;g.beginPath();for(let y=y0-32,i=0;y<H;y+=24,i++){g.moveTo(x,y);g.lineTo(x+110,y);for(let k=18+(i%2)*18;k<110;k+=36){g.moveTo(x+k,y);g.lineTo(x+k,y+24)}}g.stroke();
 g.fillStyle=lt?'#cbd5e1':'#3d5190';for(let y=y0-32,i=0;y<H;y+=24,i++){const w=i%2?14:24;g.fillRect(x,y+1,w,22);g.fillRect(x+110-w,y+1,w,22)}
 g.fillStyle=lt?'#94a3b8':'#3d5190';g.fillRect(x-7,y0-66,124,16);g.fillStyle=lt?'rgba(255,255,255,.45)':'rgba(255,255,255,.12)';g.fillRect(x-7,y0-66,124,4);
 g.fillStyle=lt?'#64748b':'#26345f';for(let i=0;i<7;i++)g.fillRect(x+2+i*16,y0-50,10,9);
 for(let i=0;i<4;i++){const q=x-7+i*31;g.fillStyle=lt?'#cbd5e1':'#3d5190';g.fillRect(q,y0-92,24,26);g.fillStyle=lt?'rgba(255,255,255,.55)':'rgba(255,255,255,.14)';g.fillRect(q,y0-92,24,5);g.fillStyle=lt?'rgba(71,85,105,.25)':'rgba(13,21,48,.22)';g.fillRect(q+19,y0-87,5,21)}
 for(const sy of[y0+10,y0+152]){g.fillStyle=lt?'#475569':'#0d1530';rr(cx-5,sy,10,36,4);g.fill();g.fillStyle='rgba(245,185,66,'+(.5+(RM?0:Math.sin(clock*9+sy)*.12))+')';rr(cx-2,sy+7,4,22,2);g.fill()}
 g.save();g.translate(cx,y0+95);g.rotate(-Math.PI/2);g.scale(.44,.44);g.translate(-60,-62);
 const sh=new Path2D('M60 14l38 14v30c0 28-16 48-38 58C38 106 22 86 22 58V28z');g.fillStyle=lt?'#ffffff':'#16223f';g.fill(sh);g.strokeStyle=lt?'#2563eb':'#6ea8ff';g.lineWidth=7;g.lineJoin='round';g.stroke(sh);
 g.fillStyle=lt?'#2563eb':'#3d5190';rr(40,40,40,38,9);g.fill();g.strokeStyle='#ffffff';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(52,52);g.lineTo(68,52);g.moveTo(60,52);g.lineTo(60,67);g.stroke();g.restore();
 g.fillStyle=lt?'#64748b':'#8a9bc4';g.fillRect(cx-2,y0-176,4,84);circ(cx,y0-178,5,'#f5c451');
 g.fillStyle=lt?'#2563eb':'#6ea8ff';g.beginPath();g.moveTo(cx,y0-170);g.lineTo(cx+sd*52,y0-164+wv);g.lineTo(cx+sd*38,y0-152+wv*.6);g.lineTo(cx+sd*52,y0-140+wv);g.lineTo(cx,y0-134);g.closePath();g.fill();
 g.fillStyle='rgba(255,255,255,.28)';g.beginPath();g.moveTo(cx,y0-160);g.lineTo(cx+sd*40,y0-156+wv*.9);g.lineTo(cx+sd*32,y0-152+wv*.6);g.lineTo(cx,y0-148);g.closePath();g.fill();
 const tx=sd>0?x+121:x-11;
 for(const ty of[y0+58,y0+130]){const fh=14+(RM?0:Math.sin(clock*18+ty)*4);
  circ(tx,ty-fh*.5,34,'rgba(245,185,66,.09)');
  g.fillStyle=lt?'#64748b':'#8a9bc4';g.fillRect(sd>0?x+110:x-11,ty+14,11,4);g.fillStyle='#5a4a3a';g.fillRect(tx-3,ty,6,20);
  g.fillStyle='#f5b942';g.beginPath();g.moveTo(tx-8,ty);g.quadraticCurveTo(tx,ty-fh*1.6,tx+8,ty);g.fill();
  g.fillStyle='#ffe08a';g.beginPath();g.moveTo(tx-4,ty);g.quadraticCurveTo(tx,ty-fh*.8,tx+4,ty);g.fill()}}
function cannon(cb){const po=Math.min(1,cb/20),rs=recS*10,rc=recC*14,lt=isLight();
 g.save();g.translate(TX,TY);
 if(po>0){g.strokeStyle=lt?'rgba(37,99,235,'+po*.55+')':'rgba(110,168,255,'+po*.55+')';g.lineWidth=4;g.beginPath();g.arc(0,0,70,0,7);g.stroke()}
 for(const [rad,col] of[[64,lt?'#94a3b8':'#26345f'],[57,lt?'#cbd5e1':'#3d5190']]){g.fillStyle=col;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;g.lineTo(Math.cos(a)*rad,Math.sin(a)*rad)}g.closePath();g.fill()}
 for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;circ(Math.cos(a)*50,Math.sin(a)*50,3.5,lt?'#475569':'#8a9bc4')}
 circ(0,0,41,lt?'#64748b':'#2f4075');
 g.save();g.rotate(aim);g.fillStyle=lt?'#334155':'#6f86c4';for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.fillRect(33,-2,6,4)}g.restore();
 g.save();g.rotate(aim);
 g.fillStyle=lt?'#475569':'#2f4075';rr(-42,-20,28,40,8);g.fill();
 g.fillStyle=lt?'#2563eb':'#4b6bb8';rr(-24,-32,56,64,14);g.fill();g.fillStyle='rgba(255,255,255,.22)';rr(-20,-28,48,10,5);g.fill();
 for(const y of[-17,17]){g.fillStyle=lt?'#334155':'#1a2547';rr(26-rs,y-5,52,10,3);g.fill();g.fillStyle='rgba(255,255,255,.2)';g.fillRect(32-rs,y-4,40,1.5);
  for(const x of[38,50,62]){g.fillStyle='rgba(207,227,255,'+(.3+.5*po)+')';rr(x-rs,y-7,3,14,1.5);g.fill()}
  g.fillStyle=lt?'#60a5fa':'#9db9ef';rr(68-rs,y-7,12,14,3);g.fill()}
 g.fillStyle=lt?'#1e293b':'#16223f';rr(20-rc,-9,76,18,4);g.fill();g.fillStyle='rgba(255,255,255,.22)';g.fillRect(28-rc,-7,60,2);
 for(const x of[40,56,72]){g.fillStyle='rgba(207,227,255,'+(.3+.5*po)+')';rr(x-rc,-11,3,22,1.5);g.fill()}
 g.fillStyle=lt?'#93c5fd':'#cfe3ff';rr(86-rc,-11,16,22,4);g.fill();g.fillStyle=lt?'#1e293b':'#16223f';g.fillRect(92-rc,-11,2,22);g.fillRect(97-rc,-11,2,22);
 circ(-4,0,12,lt?'#1e3a8a':'#16223f');circ(-4,0,8+po*2,lt?'#60a5fa':'#6ea8ff');circ(-4,0,3.5+po*3+(RM?0:Math.sin(clock*5)),'#ffffff');
 if(recS>.35)for(const y of[-17,17]){g.fillStyle='#cfe3ff';g.beginPath();g.moveTo(80,y-9*recS);g.lineTo(80+26*recS,y);g.lineTo(80,y+9*recS);g.fill();circ(82,y,8*recS,'#fff')}
 if(recC>.35){g.fillStyle='#ffe08a';g.beginPath();g.moveTo(102,-18*recC);g.lineTo(102+56*recC,0);g.lineTo(102,18*recC);g.fill();circ(106,0,16*recC,'#fff')}
 g.restore();g.restore()}
function wall(hp,cb){const y0=BY,lt=isLight();
 wallFace(hp,false);
 g.fillStyle=lt?'#94a3b8':'#34467a';for(let x=0;x<W;x+=60)g.fillRect(x+8,y0-16,38,22);
 tower(0);tower(W-110);cannon(cb)}
function ruin(t){const y0=BY,E=k=>{k=Math.max(0,Math.min(1,k));return k*k};
 g.save();g.beginPath();g.moveTo(0,H);const n=Math.ceil(W/30);
 for(let i=0;i<=n;i++){const q=SINK[i%70];g.lineTo(i*30,y0+8+E((t-q[0]*1.1)/1.3)*q[1]*150)}
 g.lineTo(W,H);g.closePath();g.clip();wallFace(0,true);g.restore();
 for(const sd of[-1,1]){const k=E((t-.3)/1.7),px=sd<0?0:W;g.save();g.translate(px,y0+50+k*140);g.rotate(sd*k*.75);g.translate(-px,-(y0+50));tower(sd<0?0:W-110);g.restore()}
 const kc=E((t-.5)/1.5);g.save();g.translate(TX,TY+kc*80);g.rotate(kc*.35);g.translate(-TX,-TY);cannon(0);g.restore();
 ROCKS.forEach((r,i)=>{const ap=.25+r[4];if(t<ap)return;const k=Math.min(1,(t-ap)/.5);g.save();g.translate(r[0]*W,y0+10+r[1]*95-(1-k)*260);g.rotate(r[3]+(1-k)*3);g.fillStyle=['#3d5190','#2f4075','#26345f','#34467a'][i%4];g.fillRect(-r[2]/2,-r[2]*.35,r[2],r[2]*.7);g.restore()});
 if(t>.8){const k=Math.min(1,(t-.8)/.6);for(let i=0;i<W/110;i++){const x=40+i*110+Math.sin(i*7)*20,fh=(26+Math.sin(clock*16+i*3)*8)*k;
  for(const [m,col] of[[1,'#f2677a'],[.7,'#f5b942'],[.4,'#ffe08a']]){g.fillStyle=col;g.beginPath();g.moveTo(x-12*m-2,y0+16);g.quadraticCurveTo(x,y0+16-fh*m*1.6,x+12*m+2,y0+16);g.fill()}}}
 if(t<1.4){const k=t/1.4;g.globalAlpha=.5*(1-k);for(let i=0;i<8;i++)circ((i+.5)*W/8,y0+10,50+k*130,'#8a9bc4')}
 g.globalAlpha=1;if(t>.4)for(let i=0;i<9;i++){const q=(t*.35+i/9)%1;g.globalAlpha=.3*(1-q);circ((i+.5)*W/9+Math.sin(i*3+t)*20,y0-q*320,30+q*50,'#6b7aa6')}
 g.globalAlpha=1}

function boom(x,y,c,n){rings.push({x,y,c:'#ffb347',l:.4},{x,y,c,l:.4});
 if(!RM)for(let i=0;i<n;i++){const a=R()*6.28,v=80+R()*260;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,c:['#ffb347','#ff7a45','#ffe08a',c,'#8a9bc4'][i%5],l:.4+R()*.4})}}

function draw(dt){const s=eng.s,k=cv.height/W,lt=isLight();g=ctx;shake=Math.max(0,shake-dt*3);flash=Math.max(0,flash-dt*3);recS=Math.max(0,recS-dt*10);recC=Math.max(0,recC-dt*7);
 ctx.setTransform(0,k,-k,0,H*k,0);ctx.fillStyle=lt?'#eef2f9':'#0d1530';ctx.fillRect(0,0,W,H);
 const sp=(LB-LA)/LX.length;ctx.fillStyle=lt?'#e2e8f0':'rgba(9,16,36,.5)';ctx.fillRect(0,0,LA,BY);ctx.fillRect(LB,0,W-LB,BY);for(let i=0;i<LX.length;i++){ctx.fillStyle=lt?(i%2?'#f8fafc':'#edf2f9'):(i%2?'rgba(255,255,255,.025)':'rgba(110,168,255,.035)');ctx.fillRect(LA+i*sp,0,sp,BY)}
 ctx.fillStyle=lt?'#94a3b8':'#8a9bc4';for(const p of stars){if(p[1]>H)continue;ctx.globalAlpha=lt?.22:(RM?.3:.3+.2*Math.sin(clock*2+p[0]));ctx.fillRect(p[0],p[1],p[2],p[2])}ctx.globalAlpha=1;
 ctx.strokeStyle=lt?'rgba(100,116,139,.2)':'rgba(138,155,196,.07)';ctx.lineWidth=2;ctx.beginPath();for(let i=1;i<LX.length;i++){ctx.moveTo(LA+i*sp,0);ctx.lineTo(LA+i*sp,BY)}ctx.stroke();
 ctx.fillStyle=lt?'#cbd5e1':'#16244d';for(const p of tufts){const y=(p[1]+clock*30)%BY;ctx.beginPath();ctx.ellipse(p[0],y,5,3,0,0,7);ctx.fill()}
 if(eng.D.line){ctx.fillStyle=lt?'rgba(217,119,6,.1)':'rgba(245,185,66,.08)';ctx.fillRect(0,L1-7,W,14);ctx.strokeStyle=lt?'rgba(217,119,6,.65)':'rgba(245,185,66,.6)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,L1);ctx.lineTo(W,L1);ctx.stroke();
  ctx.save();ctx.translate(LA+8,L1-14);ctx.rotate(-Math.PI/2);ctx.fillStyle=lt?'rgba(254,243,199,.95)':'rgba(245,185,66,.16)';rr(0,-17,132,26,13);ctx.fill();ctx.fillStyle=lt?'#b45309':'#f5b942';ctx.font='700 13px "Be Vietnam Pro",sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('Vạch báo động',14,-4);ctx.restore()}
 ctx.save();if(shake&&!RM)ctx.translate((R()-.5)*shake*14,(R()-.5)*shake*8);
 const tg=s.enemies.find(e=>e.id===s.lock)||s.enemies.reduce((b,e)=>!b||e.y>b.y?e:b,null),ta=tg?Math.atan2(tg.y-TY,tg.x-TX):-Math.PI/2;aim+=(ta-aim)*Math.min(1,dt*18);
 if(tg&&s.lock){ctx.strokeStyle=lt?'rgba(37,99,235,.4)':'rgba(232,238,252,.18)';ctx.lineWidth=2;ctx.setLineDash([8,10]);ctx.beginPath();ctx.moveTo(TX,TY);ctx.lineTo(tg.x,tg.y);ctx.stroke();ctx.setLineDash([])}
 for(const e of s.enemies){const t=ET[e.type],a=an(e);aimTank(e,a,dt);
  ctx.save();ctx.translate(e.x,e.y);tank(e.type,clock-a.b,e.id,a,a.ang);
  if(e.id===s.lock){ctx.strokeStyle=lt?'#2563eb':'#fff';ctx.lineWidth=2.4;ctx.setLineDash([7,7]);ctx.lineDashOffset=-clock*25;ctx.beginPath();ctx.arc(0,0,t.r*1.35+8,0,7);ctx.stroke();ctx.setLineDash([])}
  ctx.restore();label(e,t,e.id===s.lock,e.id===s.lock&&s.wrong)}
 for(let i=dying.length;i--;){const o=dying[i];o.l-=dt;o.t+=dt;   /* Chờ đạn đang bay kết thúc trước khi phát nổ. */
  if(o.done||o.l<=0){boom(o.e.x,o.e.y,ET[o.e.type].c,30);fts.push({x:o.e.x,y:o.e.y-30,t:'+'+ET[o.e.type].pts,c:'#f5c451',l:.9});sfx('explosion');dying.splice(i,1);continue}
  ctx.save();ctx.translate(o.e.x,o.e.y);tank(o.e.type,o.T0,o.e.id,{h:Math.floor(o.t*16)%2?1:0,rc:0,mf:0},an(o.e).ang);ctx.restore()}
 if(colStart>=0)ruin(clock-colStart);else wall(s.hp,s.combo);
 for(let i=bolts.length;i--;){const b=bolts[i],dx=b.e.x-b.x,dy=b.e.y-b.y,d=Math.hypot(dx,dy),st=2600*dt;
  if(d<=st+12){an(b.e).h=.1;if(b.w>8)rings.push({x:b.e.x,y:b.e.y,c:b.c,l:.4});if(b.fin){const o=dying.find(x=>x.e===b.e);if(o)o.done=1}if(!RM)for(let j=0;j<6;j++){const a=R()*6.28;parts.push({x:b.e.x,y:b.e.y,vx:Math.cos(a)*160,vy:Math.sin(a)*160,c:b.c,l:.25})}bolts.splice(i,1);continue}
  const ux=dx/d,uy=dy/d,nx=b.x+ux*st,ny=b.y+uy*st;ctx.strokeStyle=b.c;ctx.lineWidth=b.w*1.3;ctx.globalAlpha=.45;ctx.beginPath();ctx.moveTo(nx-ux*b.w*6,ny-uy*b.w*6);ctx.lineTo(nx,ny);ctx.stroke();ctx.globalAlpha=1;circ(nx,ny,b.w*.9+2,'#fff');b.x=nx;b.y=ny}
 for(let i=shells.length;i--;){const b=shells[i],dx=b.tx-b.x,dy=b.ty-b.y,d=Math.hypot(dx,dy),st=1500*dt;
  if(d<=st+6){boom(b.tx,b.ty,'#8a9bc4',12);shake=Math.max(shake,.7);flash=Math.max(flash,.6);fts.push({x:b.tx,y:b.ty-20,t:'-'+b.dmg,c:'#f2677a',l:.9});shells.splice(i,1);continue}
  const ux=dx/d,uy=dy/d;b.x+=ux*st;b.y+=uy*st;ctx.strokeStyle='#ffb347';ctx.lineWidth=5;ctx.globalAlpha=.4;ctx.beginPath();ctx.moveTo(b.x-ux*28,b.y-uy*28);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;circ(b.x,b.y,6,'#ffe08a')}
 for(let i=chunks.length;i--;){const c=chunks[i];c.l-=dt;c.vy+=900*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.r+=c.vr*dt;if(c.l<=0||c.y>H+60){chunks.splice(i,1);continue}ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.r);ctx.fillStyle=c.c;ctx.fillRect(-c.s/2,-c.s/2,c.s,c.s*.7);ctx.restore()}
 if(colStart>=0&&clock-colStart<1.8)shake=Math.max(shake,.9);
 for(let i=parts.length;i--;){const p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;ctx.globalAlpha=Math.min(1,p.l/.3);ctx.fillStyle=p.c;ctx.fillRect(p.x,p.y,6,6)}ctx.globalAlpha=1;
 for(let i=rings.length;i--;){const o=rings[i];o.l-=dt;if(o.l<=0){rings.splice(i,1);continue}const q=1-o.l/.4;ctx.globalAlpha=1-q;ctx.strokeStyle=o.c;ctx.lineWidth=4;ctx.beginPath();ctx.arc(o.x,o.y,18+q*60,0,7);ctx.stroke()}
 ctx.globalAlpha=1;ctx.font='800 22px "Be Vietnam Pro",sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';
 for(let i=fts.length;i--;){const o=fts[i];o.l-=dt;if(o.l<=0){fts.splice(i,1);continue}o.x-=44*dt;ctx.globalAlpha=Math.min(1,o.l*2);ctx.fillStyle=o.c;ctx.save();ctx.translate(o.x,o.y);ctx.rotate(-Math.PI/2);ctx.fillText(o.t,0,0);ctx.restore()}
 ctx.restore();ctx.globalAlpha=1;
 if(flash){ctx.fillStyle='rgba(242,103,122,'+flash*.18+')';ctx.fillRect(0,0,W,H)}
 ctx.setTransform(1,0,0,1,0,0)}

let dm=[],dmT=0,tr=[];
function menuScene(dt){const vw=mc.clientWidth,vh=mc.clientHeight,d=devicePixelRatio||1,lt=isLight();if(!vw||!vh)return;
 if(mc.width!==Math.round(vw*d)||mc.height!==Math.round(vh*d)){mc.width=Math.round(vw*d);mc.height=Math.round(vh*d)}
 setGeo(vw,vh,0,0,0);
 g=mx;const k=mc.height/W,sp=(LB-LA)/LX.length;mx.setTransform(0,k,-k,0,H*k,0);mx.fillStyle=lt?'#eef2f9':'#0d1530';mx.fillRect(0,0,W,H);
 for(let i=0;i<LX.length;i++){mx.fillStyle=lt?(i%2?'#f8fafc':'#edf2f9'):(i%2?'rgba(255,255,255,.025)':'rgba(110,168,255,.035)');mx.fillRect(LA+i*sp,0,sp,BY)}
 mx.fillStyle=lt?'#94a3b8':'#8a9bc4';mx.globalAlpha=lt?.22:.3;for(const p of stars)if(p[1]<H)mx.fillRect(p[0],p[1],p[2],p[2]);mx.globalAlpha=1;
 mx.fillStyle=lt?'#cbd5e1':'#16244d';for(const p of tufts){const y=(p[1]+clock*30)%BY;mx.beginPath();mx.ellipse(p[0],y,5,3,0,0,7);mx.fill()}
 dmT-=dt;if(dmT<=0){dmT=1.1+R()*1;dm.push({type:['normal','fast','large'][R()*3|0],x:LX[R()*LX.length|0]+(R()-.5)*30,y:-80,die:BY*(.4+R()*.4),id:R()*9})}
 recS=Math.max(0,recS-dt*10);recC=Math.max(0,recC-dt*7);
 const tg=dm.reduce((b,e)=>!b||e.y>b.y?e:b,null);aim+=((tg?Math.atan2(tg.y-TY,tg.x-TX):-Math.PI/2)-aim)*Math.min(1,dt*10);
 for(let i=dm.length;i--;){const e=dm[i];e.y+=ET[e.type].spd*Math.max(1,BY/700)*dt;
  if(e.y>=e.die){tr.push({x1:TX+Math.cos(aim)*90,y1:TY+Math.sin(aim)*90,x2:e.x,y2:e.y,l:.12});recS=1;if(e.type==='large')recC=1;boom(e.x,e.y,ET[e.type].c,22);dm.splice(i,1)}}
 for(const e of dm){mx.save();mx.translate(e.x,e.y);tank(e.type,clock,e.id,{h:0,rc:0,mf:0},Math.PI/2+Math.sin(clock*1.3+e.id)*.14);mx.restore()}
 wall(100,0);
 for(let i=tr.length;i--;){const o=tr[i];o.l-=dt;if(o.l<=0){tr.splice(i,1);continue}mx.strokeStyle=lt?'#2563eb':'#cfe3ff';mx.lineWidth=5;mx.globalAlpha=Math.min(1,o.l*8);mx.beginPath();mx.moveTo(o.x1,o.y1);mx.lineTo(o.x2,o.y2);mx.stroke();mx.globalAlpha=1}
 for(let i=parts.length;i--;){const p=parts[i];p.l-=dt;if(p.l<=0){parts.splice(i,1);continue}p.vy+=500*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;mx.globalAlpha=Math.min(1,p.l/.3);mx.fillStyle=p.c;mx.fillRect(p.x,p.y,6,6)}mx.globalAlpha=1;
 for(let i=rings.length;i--;){const o=rings[i];o.l-=dt;if(o.l<=0){rings.splice(i,1);continue}const q=1-o.l/.4;mx.globalAlpha=1-q;mx.strokeStyle=o.c;mx.lineWidth=4;mx.beginPath();mx.arc(o.x,o.y,18+q*60,0,7);mx.stroke()}
 mx.globalAlpha=1;mx.setTransform(1,0,0,1,0,0)}

const inp=$('#inp');let sel=0,df='easy',last=0,best={},awaitingWordConfirm=false;
try{best=JSON.parse(localStorage.getItem('td-best')||'{}')}catch(e){}
const show=id=>{for(const s of['menu','game','result'])$('#'+s).hidden=s!==id;__hooks.onViewChange?.(id)};
function menu(){show('menu');$('#dh').textContent=DIFF[df].hint;
 for(const b of root.querySelectorAll('#diff button'))b.setAttribute('aria-pressed',b.dataset.d===df);
 $('#lv').innerHTML=LEVELS.map((l,i)=>`<button data-i="${i}" aria-pressed="${i===sel}" aria-label="Màn ${i+1}: ${l.name}">${i+1}</button>`).join('');
 const l=LEVELS[sel],b=best[sel+'-'+df];
 $('#ln').innerHTML=`<b>Màn ${sel+1}: ${l.name}</b><span>${l.desc}</span>`;
 $('#lt').innerHTML=l.types.map(t=>`<span><i style="background:${ET[t].c}"></i>${ET[t].n}</span>`).join('');
 $('#bs2').textContent=b?'Kỷ lục: '+b.toLocaleString('vi-VN')+' điểm':'Chưa có kỷ lục'}
$('#lv').onclick=e=>{const b=e.target.closest('button');if(b){sel=+b.dataset.i;menu()}};
$('#diff').onclick=e=>{if(e.target.dataset.d){df=e.target.dataset.d;menu()}};
$('#rulesb').onclick=()=>{$('#rules').hidden=false;$('#rclose').focus()};$('#rclose').onclick=()=>{$('#rules').hidden=true};
__on(window,'keydown',e=>{if(e.key==='Escape')$('#rules').hidden=true});
function startGame(){audio();eng=new Engine(sel,df);eng.on=onEv;bolts=[];shells=[];parts=[];rings=[];fts=[];dying=[];aim=-Math.PI/2;lastHp=100;lastSc=-1;colStart=-1;chunks=[];awaitingWordConfirm=false;$('#pz').hidden=true;show('game');resize();inp.value='';inp.placeholder='Gõ ở đây';inp.className='';inp.focus();last=performance.now()}
function clearConfirmedWord(){awaitingWordConfirm=false;inp.value='';inp.placeholder='Gõ ở đây';inp.className=''}
function onEv(n,d,x){switch(n){
 case'banner':{const b=$('#banner');b.textContent=d;b.classList.remove('go');void b.offsetWidth;b.classList.add('go');sfx('ui');break}
 case'hit':{const full=d.prog>=d.text.length,c=ET[d.type].c;
  if(full&&x!=='typing'){recC=1;bolts.push({e:d,...muz(104,0),c,w:11,fin:1});sfx('finisher')}
  else{recS=1;for(const y of[-17,17])bolts.push({e:d,...muz(82,y),c,w:5});sfx('fire')}break}
 case'kill':{const a=an(d);if(a.pend){shells.push({x:d.x,y:d.y+ET[d.type].bl,tx:a.pend.tx,ty:a.pend.ty,dmg:a.pend.dmg});a.pend=null}dying.push({e:d,l:1.2,t:0,T0:clock-an(d).b,done:0})}break;
 case'shot':{const a=an(d),sp=Math.min(W*.34,260);a.pend={tx:TX+(R()-.5)*sp*2,ty:BY+6,dmg:d.shot};break}
 case'err':sfx('error');break;
 case'esc':shake=1;flash=1;boom(d.x,BY,ET[d.type].c,26);fts.push({x:d.x,y:BY-30,t:'-'+d.damage,c:'#f2677a',l:.9});sfx('impact');break;
 case'ready':awaitingWordConfirm=true;inp.placeholder='Nhấn Enter để bắn phát cuối';inp.className='';break;
 case'unready':awaitingWordConfirm=false;inp.placeholder='Gõ ở đây';break;
 case'clear':if(eng){eng.s.typed='';eng.s.wrong=false}clearConfirmedWord();break;
 case'wave':sfx('wave');break;
 case'end':if(d==='lost'){colStart=clock;shake=2;flash=1;crumble();sfx('defeat');__tmo(()=>finish(d),3000)}else{ sfx('victory');__tmo(()=>finish(d),700)}break}}
let lastHp=100,lastSc=-1;
function escapeHtml(v){return v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function hud(){const s=eng.s,hp=Math.max(0,s.hp),tot=s.correct+s.errors,box=$('#hpbox');
 $('#hpn').textContent=hp;$('#hpf').style.width=hp+'%';$('#hpg').style.width=hp+'%';
 $('#hpf').style.background=hp>50?'var(--mint)':hp>25?'var(--amber)':'var(--coral)';
 if(hp<lastHp){box.classList.remove('hit');void box.offsetWidth;box.classList.add('hit')}lastHp=hp;
 box.classList.toggle('mid',hp<=50&&hp>25);box.classList.toggle('low',hp<=25);
 root.querySelectorAll('.pips i').forEach((p,i)=>p.className=s.status==='won'||i<s.wave?'done':i===s.wave?'on':'');
 $('#wvt').textContent=Math.min(s.wave+1,3)+' / 3';
 if(s.score!==lastSc){const e=$('#sc');e.textContent=s.score.toLocaleString('vi-VN');e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop');lastSc=s.score}
 $('#cb').textContent='×'+s.combo;$('#cbf').style.width=Math.min(100,s.combo*5)+'%';
 $('#ac').textContent=(tot?Math.round(s.correct/tot*100):100)+'%';
 const e=s.enemies.find(x=>x.id===s.lock),bad=s.wrong?escapeHtml([...s.typed].slice(e?.prog??0).join('')):'';
 $('#tgt').innerHTML=e?s.wrong?`Mục tiêu: <span class="bad-char">${escapeHtml(e.text)}</span>`:`Mục tiêu: <em>${e.text.slice(0,e.prog)}</em>${e.text.slice(e.prog)}${s.pend?' · kiểm tra dấu':''}`:s.wrong?`<span class="bad-char">${bad}</span> · Chữ vừa gõ chưa khớp`:'Gõ chữ cái đầu để chọn xe gần thành nhất';
 $('#pz').hidden=s.status!=='paused'}
function frame(ts){const dt=Math.min((ts-last)/1000,.25);last=ts;
 if(!$('#menu').hidden){clock+=dt;menuScene(dt)}
 else if(eng&&!$('#game').hidden){const pd=eng.s.status==='paused'?0:dt;clock+=pd;let r=pd;while(r>0){const st=Math.min(r,1/30);eng.update(st);r-=st}draw(pd);hud()}
 __raf(frame)}
/* Không ghi đè input trong lúc IME đang ghép dấu; chuẩn hóa sau composition để giữ đúng Telex/VNI. */
const norm=v=>v.normalize('NFC').toLowerCase().replace(/\s+/g,' ').replace(/^ /,'');
inp.oninput=ev=>{const raw=inp.value,v=norm(raw);if(!(ev&&ev.isComposing)&&v!==raw)inp.value=v;if(eng){eng.type(v);inp.className=eng.s.wrong?'bad':''}};
inp.oncompositionend=()=>inp.oninput(null);
inp.addEventListener('keydown',e=>{if(!awaitingWordConfirm)return;if(e.key==='Enter'){if(e.isComposing||e.keyCode===229)return;e.preventDefault();eng&&eng.confirm();return}if(e.key!=='Escape')e.preventDefault()});
inp.onblur=()=>{if(eng&&eng.s.status==='playing')__tmo(()=>$('#game').hidden||eng.s.status==='paused'||inp.focus(),0)};
cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();const kc=r.height/W;eng.click((e.clientY-r.top)/kc,H-(e.clientX-r.left)/kc);inp.focus()};
function togglePause(){if(!eng||$('#game').hidden)return;if(eng.s.status==='paused'){eng.resume();inp.focus()}else eng.pause()}
$('#bp').onclick=togglePause;$('#rs').onclick=togglePause;
__on(window,'keydown',e=>{if(e.key==='Escape')togglePause()});
__on(window,'blur',()=>eng&&eng.pause());
__on(document,'visibilitychange',()=>document.hidden&&eng&&eng.pause());
$('#bs').onclick=e=>{sound=!sound;e.currentTarget.setAttribute('aria-pressed',sound);if(sound)audio()};
$('#bx').onclick=()=>{eng=null;menu()};
$('#start').onclick=startGame;$('#again').onclick=startGame;$('#home').onclick=()=>{eng=null;menu()};
$('#next').onclick=()=>{sel++;startGame()};
const SWORDS=`<svg viewBox="0 0 160 160" aria-hidden="true"><defs><g id="sw"><path d="M80 6l8 12v78H72V18z" fill="#dfe7fb"/><path d="M80 10v84" stroke="#9fb0d8" stroke-width="2"/><rect x="56" y="96" width="48" height="9" rx="4.5" fill="#f5b942"/><rect x="75" y="105" width="10" height="26" rx="4" fill="#8a5a2b"/><circle cx="80" cy="136" r="7" fill="#f5b942"/></g></defs><use href="#sw" transform="rotate(-38 80 78)"/><use href="#sw" transform="rotate(38 80 78)"/><circle cx="80" cy="78" r="7" fill="#4fd1b5" stroke="#0d1530" stroke-width="2"/></svg>`,
 WIN_BANNER=`<svg viewBox="0 0 500 200" role="presentation" aria-hidden="true">
  <defs>
   <radialGradient id="award-halo"><stop stop-color="#ffe7a0" stop-opacity=".24"/><stop offset="1" stop-color="#4f86ef" stop-opacity="0"/></radialGradient>
   <linearGradient id="award-gold" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff8c8"/><stop offset=".38" stop-color="#ffd76a"/><stop offset="1" stop-color="#d68a27"/></linearGradient>
   <linearGradient id="award-blue" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#438eff"/><stop offset=".55" stop-color="#2165ce"/><stop offset="1" stop-color="#17428e"/></linearGradient>
   <filter id="award-glow" x="-.7" y="-.7" width="2.4" height="2.4"><feGaussianBlur stdDeviation="5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <g transform="translate(-62.5 -25) scale(1.25)">
  <ellipse cx="250" cy="88" rx="166" ry="94" fill="url(#award-halo)"/>
  <g fill="none" stroke="url(#award-gold)" stroke-linecap="round">
   <path d="M181 145C126 133 102 96 116 62c10-25 31-35 52-34" stroke-width="3" opacity=".72"/>
   <path d="M319 145c55-12 79-49 65-83-10-25-31-35-52-34" stroke-width="3" opacity=".72"/>
  </g>
  <g fill="url(#award-gold)" stroke="#fff0ae" stroke-opacity=".45" stroke-width="1">
   <path d="M166 131q-31-3-43-28 29 3 43 28zm-27-31q-25-11-28-36 24 11 28 36zm15-35q-13-22-2-42 17 20 2 42zm-14 84q-27 4-44-13 28-5 44 13z"/>
   <path d="M334 131q31-3 43-28-29 3-43 28zm27-31q25-11 28-36-24 11-28 36zm-15-35q13-22 2-42-17 20-2 42zm14 84q27 4 44-13-28-5-44 13z"/>
  </g>
  <circle cx="250" cy="82" r="61" fill="#0d1d3d" fill-opacity=".72" stroke="#f4c65c" stroke-opacity=".45" stroke-width="2"/>
  <circle cx="250" cy="82" r="53" fill="url(#award-blue)" stroke="url(#award-gold)" stroke-width="4"/>
  <circle cx="250" cy="82" r="46" fill="none" stroke="#d4e5ff" stroke-opacity=".28" stroke-width="1.5"/>
  <path d="M250 36v8m0 76v8m-54-46h8m92 0h8m-70-38 5 7m38 62 5 7m0-76-5 7m-38 62-5 7" stroke="#ffe8a0" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/>
  <g class="crown" filter="url(#award-glow)">
   <path d="m211 84 8-33 22 20 9-36 10 36 21-20 8 33q-39 16-78 0z" fill="url(#award-gold)" stroke="#fff2b0" stroke-width="3" stroke-linejoin="round"/>
   <path d="M215 84q35 12 70 0l-4 11q-31 12-62 0z" fill="#db902d" stroke="#ffe9a0" stroke-width="2"/>
   <circle cx="219" cy="51" r="4" fill="#fff9d6"/><circle cx="250" cy="35" r="4" fill="#fff9d6"/><circle cx="281" cy="51" r="4" fill="#fff9d6"/>
  </g>
  <path d="m104 102-34 20 34 25 8-15zm292 0 34 20-34 25-8-15z" fill="#12396f" stroke="#f2c65c" stroke-width="2"/>
  <path d="M103 99q147 32 294 0l-8 43q-139 30-278 0z" fill="#0e2d5b" stroke="#f9d775" stroke-width="2"/>
  <path d="M108 101q142 28 284 0l-6 34q-136 25-272 0z" fill="url(#award-blue)" stroke="#8ac4ff" stroke-opacity=".68" stroke-width="1.5"/>
  <path d="M119 105q131 24 262 0" fill="none" stroke="#c4e3ff" stroke-opacity=".55" stroke-width="1.5"/>
  <text x="250" y="127" text-anchor="middle" fill="#fff" font-family="Be Vietnam Pro,system-ui,sans-serif" font-size="35" font-weight="800" letter-spacing="-.7">Chiến thắng</text>
  <path d="m129 153 6 8 10-2-5 9 5 8-10-2-6 8-2-10-9-4 9-4zm242 0-6 8-10-2 5 9-5 8 10-2 6 8 2-10 9-4-9-4z" fill="url(#award-gold)" opacity=".8"/>
  </g>
 </svg>`,
 SHIELD=`<svg viewBox="0 0 160 160" aria-hidden="true"><g transform="translate(-5,2) rotate(-5 80 80)"><path d="M80 18L74 44 88 70 74 96 82 122 80 140C54 128 34 106 34 74V36z" fill="#b03f4e"/></g><g transform="translate(5,4) rotate(6 80 80)"><path d="M80 18L74 44 88 70 74 96 82 122 80 140C106 128 126 106 126 74V36z" fill="#f2677a"/></g></svg>`,
 FW='<svg class="face" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f5b942"/><path d="M11 18q3-5 6 0M23 18q3-5 6 0" stroke="#3a2a05" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M11 25q9 10 18 0z" fill="#3a2a05"/></svg>',
 FL='<svg class="face" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#8a9bc4"/><circle cx="14" cy="17" r="2.6" fill="#16223f"/><circle cx="26" cy="17" r="2.6" fill="#16223f"/><path d="M12 29q8-8 16 0" stroke="#16223f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M27 21q-3 5 0 6q3-1 0-6z" fill="#6ea8ff"/></svg>';
function finish0(r){const s=eng.s,p=eng.payload(),won=r==='won',k=sel+'-'+df,acc=p.stats.accuracy;
 const nb=won&&s.score>(best[k]||0);if(nb){best[k]=s.score;try{localStorage.setItem('td-best',JSON.stringify(best))}catch(e){}}
 const wpm=s.t>0?Math.round(s.correct/5/(s.t/60)):0,totalSec=Math.round(s.t),m=Math.floor(totalSec/60),sec=totalSec%60;
 $('#result').className='screen '+(won?'win':'lose');
 $('#remb').innerHTML=won?WIN_BANNER:SHIELD;$('#face').innerHTML=won?FW:FL;
 $('#rt').textContent=won?'Chiến thắng':'Thất thủ';
 $('#rsub').textContent=won?'Thành vẫn đứng vững!':'Thành đã sụp đổ ở đợt '+Math.min(3,p.stats.wavesCompleted+1)+' / 3.';
 $('#stats').hidden=!won;$('#home').hidden=false;
 $('#rnb').hidden=!nb;
 const duration=m+':'+String(sec).padStart(2,'0'),destroyedTotal=s.destroyed+s.escaped;
 const resultStats=[['◎','Chính xác',acc+'%',acc,'#08e99a'],['ϟ','Combo cao nhất',s.maxCombo,Math.min(100,s.maxCombo*2),'#ffc333'],['◉','Tốc độ gõ (WPM)',wpm,Math.min(100,wpm*1.25),'#26b9f4'],['✹','Xe bị phá hủy',s.destroyed,destroyedTotal?100*s.destroyed/destroyedTotal:0,'#fa4f78'],['⊗','Xe lọt qua',s.escaped,Math.min(100,s.escaped*10),'#ff744d'],['♥','Máu còn lại',Math.max(0,s.hp),Math.max(0,Math.min(100,s.hp)),'#a339f5'],['◷','Thời gian',duration,Math.min(100,s.t/120*100),'#27b7f5']];
 $('#rg').innerHTML=resultStats.map(([icon,label,value,width,color])=>`<li style="--stat-width:${width}%;--stat-color:${color}"><span class="stat-name"><i class="stat-icon" aria-hidden="true">${icon}</i>${label}</span><span class="stat-track" aria-hidden="true"><i></i></span><b>${value}</b></li>`).join('');
 $('#conf').innerHTML=won&&!RM?Array.from({length:44},(_,i)=>`<i style="left:${R()*100}%;background:${['#4fd1b5','#f5b942','#6ea8ff','#f2677a'][i%4]};animation-duration:${3+R()*3}s;animation-delay:${-R()*5}s"></i>`).join(''):'';
 $('#next').hidden=!(won&&sel<LEVELS.length-1);show('result');
 const t0=performance.now();(function up(n){const q=Math.min(1,(n-t0)/1000);$('#rsc').textContent=Math.round(s.score*(1-Math.pow(1-q,3))).toLocaleString('vi-VN');if(q<1)__raf(up)})(t0);
 (won?(sel<LEVELS.length-1?$('#next'):$('#stats')):$('#again')).focus()}
menu();__raf(frame);


  function finish(r){const p=eng.payload(),sc=eng.s.score;finish0(r);try{__hooks.onResult({game:'TYPING_DEFENSE',stage:sel+1,difficulty:p.difficulty,score:sc,accuracy:p.stats.accuracy,won:r==='won'})}catch(e){}}
  (root.host as any).__gv={state:()=>(typeof eng!=='undefined'?eng:null)};
  return ()=>{__dead=true;__cleanups.forEach((f)=>f());__tm.forEach((id)=>clearTimeout(id));try{if(typeof AC!=='undefined'&&AC)AC.close()}catch(e){}delete (root.host as any).__gv};

}
