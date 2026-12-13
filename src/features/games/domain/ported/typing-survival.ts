// @ts-nocheck
import type { WordsProvider } from '@/features/games/domain/words/provider';
export interface GameOutcome { game: 'TYPING_DEFENSE' | 'TYPING_SURVIVAL'; stage: number; difficulty: 'EASY' | 'NORMAL' | 'HARD'; score: number; accuracy: number; won: boolean }
export interface GameHooks { onResult: (r: GameOutcome) => void; onViewChange?: (view: 'menu' | 'game' | 'result') => void; words: WordsProvider }
export const CSS = "\n:host{--bg:#0d1530;--panel:#16223f;--line:#26365e;--ink:#e8eefc;--mute:#8a9bc4;--blue:#6ea8ff;--mint:#4fd1b5;--amber:#f5b942;--coral:#f2677a;color-scheme:dark;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}\n*{box-sizing:border-box}\n:host{height:100%;margin:0;background:var(--bg);color:var(--ink);font:400 15px/1.5 'Be Vietnam Pro',system-ui,sans-serif;overflow:hidden}\nbutton{font:inherit;color:inherit;cursor:pointer}\nbutton:focus-visible,input:focus-visible{outline:2px solid var(--blue);outline-offset:2px}\n.screen{position:absolute;inset:0;display:flex;flex-direction:column;padding:inherit}\n#game{padding:0}[hidden]{display:none!important}\n.mono,#hpn,#score,#pfn,#shs,.big,.rows b{font-family:'JetBrains Mono',ui-monospace,monospace}\n.btn{background:var(--blue);color:#0b1226;border:0;border-radius:12px;padding:13px 28px;font-weight:700;font-size:16px}\n.btn.ghost{background:var(--panel);color:var(--ink);border:1px solid var(--line)}\n.row{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\n.seg{display:inline-flex;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:4px}\n.seg button{background:none;border:0;padding:8px 18px;border-radius:8px;color:var(--mute);font-weight:600}\n.seg button[aria-pressed=true]{background:var(--blue);color:#0b1226}\n\n#menu{align-items:stretch}\n#mbg{position:absolute;inset:0;width:100%;height:100%}\n.mshade{position:absolute;inset:0;background:rgba(13,21,48,.5)}\n.mwrap{position:relative;flex:1;overflow:auto;display:flex;padding:12px}\n.mcard{margin:auto;width:min(480px,100%);padding:26px 26px 22px;background:rgba(22,34,63,.93);border:1px solid var(--line);border-radius:24px;display:grid;gap:16px;justify-items:center;text-align:center}\n.emb{width:96px;height:102px}\n.mcard h1{font-size:clamp(30px,8vw,40px);margin:0;letter-spacing:-.03em;line-height:1.1}.tag{color:var(--mute);margin:4px 0 0}\n.sec{width:100%;display:grid;gap:8px;justify-items:stretch}.sec>small{color:var(--mute);font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}\n.seg.full{width:100%}.seg.full button{flex:1}\n.hint{color:var(--mute);font-size:13px;min-height:40px;margin:0}\n.lv{display:flex;gap:8px}.lv button{width:44px;height:44px;border-radius:12px;background:var(--bg);border:1.5px solid var(--line);font-weight:600;font-size:16px}\n.lv button[aria-pressed=true]{border-color:var(--blue);background:var(--blue);color:#0b1226}\n.ln{display:grid;gap:2px;font-size:13px;color:var(--mute)}.ln b{color:var(--ink);font-size:15px}\n.chips{display:flex;gap:6px 12px;justify-content:center;flex-wrap:wrap;font-size:12px;color:var(--mute)}\n.chips i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px}\n.play{width:100%;font-size:19px;padding:15px;display:flex;align-items:center;justify-content:center;gap:10px}\n.play svg{width:20px;height:20px;fill:currentColor}\n.modal{position:absolute;inset:0;z-index:5;background:rgba(9,16,36,.92);display:grid;place-items:center;padding:16px;overflow:auto}\n.mbox{width:min(580px,100%);background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:22px;display:grid;gap:10px;max-height:100%;overflow:auto;text-align:left}\n.mbox h2{margin:0;font-size:24px}.mbox h3{margin:6px 0 0;font-size:15px;color:var(--blue)}\n.mbox p,.mbox li{color:var(--mute);margin:0}.mbox ul{margin:0;padding-left:18px;display:grid;gap:4px}.mbox b{color:var(--ink)}\n\n#hud{order:-1;flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:6px 0;padding:6px 14px;padding-top:calc(6px + env(safe-area-inset-top,0px));background:#0f1a38;border-bottom:1px solid var(--line)}\n.hp{display:flex;align-items:center;gap:10px;color:var(--mint);padding-right:16px;transition:color .2s}\n.hp .ic{width:26px;height:26px;fill:currentColor;flex:none}\n.hp.mid{color:var(--amber)}.hp.low{color:var(--coral)}.hp.hit{animation:hb .4s}\n@keyframes hb{0%,100%{transform:none}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}}\n.cell{display:flex;flex-direction:column;gap:5px;padding:0 16px;border-left:1px solid var(--line);min-width:0;white-space:nowrap}\n.cell.grow{flex:1;min-width:150px}\n.hp .cell{border:0;padding:0}\n.lb{font-size:11px;color:var(--mute);line-height:1}\n.cell>b,.hv{font:600 17px/1 'JetBrains Mono',monospace;color:var(--ink)}\n.hv small{color:var(--mute);font-size:11px;margin-left:2px}\n.hpl,.pr{display:flex;align-items:center;gap:10px}\n.bar{position:relative;width:170px;height:10px;background:var(--bg);border-radius:6px;overflow:hidden;border:1px solid var(--line)}\n.bar i{position:absolute;left:0;top:0;height:100%;width:100%;background:currentColor;transition:width .2s}\n.bar::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 2px),var(--bg) calc(10% - 2px) 10%)}\n.prog{flex:1;min-width:80px;max-width:300px;height:8px;border-radius:4px;background:var(--bg);border:1px solid var(--line);overflow:hidden}.prog i{display:block;height:100%;width:0;background:var(--amber)}\n.ctl{display:flex;gap:6px;margin-left:auto;padding-left:16px;border-left:1px solid var(--line)}\n.ib{width:34px;height:34px;display:grid;place-items:center;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:0}\n.ib svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}\n.ib.txt{width:auto;padding:0 12px;gap:8px;font-weight:600;font-size:13px;display:flex;align-items:center}.ib.txt svg{width:16px;height:16px}\n.sl{display:none}.ib[aria-pressed=false] .sl{display:block}\n@media (max-width:1000px){.bar{width:110px}.cell{padding:0 12px}}\n#stage{position:relative;flex:1;min-height:0;background:#091024}\ncanvas.g{position:absolute;inset:0;width:100%;height:100%;display:block}\n\n#bar{flex:none;display:flex;align-items:center;justify-content:center;gap:16px;padding:10px 16px calc(10px + env(safe-area-inset-bottom,0px));background:var(--panel);border-top:1px solid var(--line)}\n#msg{min-width:250px;text-align:right;font:600 14px 'JetBrains Mono',monospace;color:var(--mute)}\n#msg.good{color:var(--mint)}#msg.bad{color:var(--coral)}#msg.info{color:var(--blue)}\n#inp{width:min(380px,100%);flex:0 1 380px;background:var(--bg);color:var(--ink);border:2px solid var(--line);border-radius:12px;padding:9px 14px;font:600 22px 'JetBrains Mono',monospace;text-align:center}\n#inp:focus{border-color:var(--blue);outline:0}#inp.err{border-color:var(--coral);color:var(--coral);animation:sh .35s}\n@keyframes sh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}\n.cmds2{display:flex;gap:6px}.cmds2 button{display:grid;gap:1px;min-width:108px;padding:6px 12px;border-radius:10px;border:1px solid var(--line);border-left-width:4px;background:var(--bg);color:var(--ink);text-align:center;cursor:pointer}\n.cmds2 button[data-a=ATTACK]{border-left-color:var(--coral)}.cmds2 button[data-a=SHIELD]{border-left-color:var(--blue)}.cmds2 button[data-a=UP],.cmds2 button[data-a=DOWN]{border-left-color:var(--mint)}\n.cmds2 .an{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mute)}\n.cmds2 .aw{font:700 18px 'JetBrains Mono',monospace}\n.cmds2 button:hover{border-color:var(--blue)}\n@media (max-width:900px){#bar{flex-wrap:wrap}#msg{min-width:0;width:100%;text-align:center}.ib.txt{width:34px;padding:0}.ib.txt span{display:none}}\n.ov{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:rgba(13,21,48,.88);text-align:center;padding:20px}\n.ov h2{font-size:34px;margin:0}\n\n#result{align-items:center;justify-content:center;overflow:auto;background:var(--bg)}\n.rwrap{position:relative;width:min(500px,calc(100% - 24px));margin:auto;padding:24px 0;display:grid;gap:12px;justify-items:center;text-align:center}\n.emblem svg{width:150px;height:150px;display:block;animation:drop .7s cubic-bezier(.2,1.4,.4,1) both}\n@keyframes drop{0%{transform:translateY(-40px) scale(.6);opacity:0}100%{transform:none;opacity:1}}\n#rt{font-size:clamp(36px,10vw,54px);margin:0;letter-spacing:-.03em;line-height:1;color:var(--mint)}.lose #rt{color:var(--coral)}\n.rsub{display:flex;align-items:center;gap:10px;margin:0;color:var(--mute);font-size:16px}.face{width:34px;height:34px;flex:none}\n.rscore{display:grid;gap:6px;justify-items:center}.rscore small{color:var(--mute);line-height:1}\n.big{font:600 56px/1 'JetBrains Mono',monospace;letter-spacing:-.03em}\n.nb{background:var(--amber);color:#1a1405;font-weight:700;font-size:13px;padding:4px 10px;border-radius:999px}\n.rows{list-style:none;margin:6px 0 4px;padding:0;width:100%}\n.rows li{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:10px 2px;border-bottom:1px solid var(--line)}.rows li:first-child{border-top:1px solid var(--line)}\n.rows span{color:var(--mute)}.rows b{font-size:18px}\n.rwrap .row{justify-content:center;margin-top:8px}\n.win#result{background:radial-gradient(ellipse at 50% 2%,rgba(63,126,235,.25),transparent 38%),radial-gradient(ellipse at 8% 86%,rgba(39,93,179,.16),transparent 30%),radial-gradient(ellipse at 92% 78%,rgba(39,93,179,.14),transparent 28%),linear-gradient(180deg,#0b1733,#0d1934 58%,#101d38)}\n.win#result::before{content:\"\";position:absolute;inset:0;pointer-events:none;opacity:.38;background:radial-gradient(circle at 8% 12%,#9ec9ff 0 1.5px,transparent 2.5px),radial-gradient(circle at 90% 19%,#9ec9ff 0 1.5px,transparent 2.5px),radial-gradient(circle at 17% 62%,#8bbaff 0 1px,transparent 2px),radial-gradient(circle at 83% 72%,#8bbaff 0 1px,transparent 2px),linear-gradient(180deg,transparent 70%,rgba(4,10,24,.35))}\n.win .rwrap{z-index:1;width:min(470px,calc(100% - 28px));gap:8px;padding:12px 20px 16px;border:1px solid transparent;border-radius:20px;background:linear-gradient(155deg,rgba(15,32,64,.97),rgba(9,20,43,.98)) padding-box,linear-gradient(140deg,rgba(112,177,255,.52),rgba(49,83,145,.24) 45%,rgba(245,185,66,.3)) border-box;box-shadow:0 24px 70px rgba(0,0,0,.42),0 0 45px rgba(45,99,184,.12),inset 0 1px rgba(255,255,255,.06)}\n.win .emblem{width:min(170px,42vw);height:auto;aspect-ratio:1;margin:-5px 0 -8px}\n.win .emblem svg{width:100%;height:100%;filter:drop-shadow(0 8px 12px rgba(0,0,0,.35));animation:victory-arrive .8s cubic-bezier(.16,1,.3,1) both}\n@keyframes victory-arrive{0%{opacity:0;transform:translateY(12px) scale(.96)}100%{opacity:1;transform:none}}\n.win #rt{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}\n.win .rsub{display:flex;justify-content:center;gap:7px;margin:0;padding:5px 13px;border:1px solid rgba(103,185,255,.25);border-radius:999px;background:linear-gradient(180deg,rgba(35,78,125,.52),rgba(17,44,80,.72));box-shadow:inset 0 1px rgba(255,255,255,.05);color:#a9e3ff;font-size:12px;font-weight:700}\n.win .face{width:16px;height:16px}\n.win .rscore{gap:4px;padding:1px 0 5px}.win .rscore small{font-size:12px;letter-spacing:.08em;text-transform:uppercase}.win .rscore b{color:#f4f7ff;font-size:clamp(44px,8vw,58px);text-shadow:0 0 24px rgba(110,168,255,.46)}\n.win .nb{display:inline-flex;align-items:center;gap:5px;padding:5px 13px;background:linear-gradient(180deg,#ffe27c,#f4b52f);box-shadow:0 4px 16px rgba(245,185,66,.28);letter-spacing:.01em}\n.win .rows{display:grid;gap:0;margin:3px 0 2px;padding:7px 12px;border:1px solid rgba(110,168,255,.19);border-radius:14px;background:linear-gradient(130deg,rgba(8,19,41,.72),rgba(13,28,53,.58));box-shadow:inset 0 1px rgba(255,255,255,.025);text-align:left}\n.win .rows li,.win .rows li:first-child{display:grid;grid-template-columns:minmax(0,1fr) minmax(52px,40%) auto;align-items:center;gap:8px;padding:5px 0;border:0}\n.win .rows li+li{border-top:1px solid rgba(138,155,196,.13)}\n.win .rows .stat-name{display:flex;align-items:center;gap:8px;min-width:0;color:#9eb8df;font-size:11px}\n.win .stat-icon{display:grid;place-items:center;width:17px;color:var(--stat-color);font-size:15px}\n.win .stat-track{height:7px;overflow:hidden;border-radius:999px;background:#142644}\n.win .stat-track i{display:block;width:var(--stat-width);height:100%;border-radius:inherit;background:var(--stat-color);box-shadow:0 0 8px color-mix(in srgb,var(--stat-color) 45%,transparent)}\n.win .rows b{font-size:13px;text-align:right}\n.win .rwrap .row{display:grid;grid-template-columns:1fr 1.15fr 1fr;width:100%;gap:8px;margin:5px 0 0}\n.win .rwrap .btn{display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;padding:11px 8px;border:1px solid rgba(110,168,255,.38);border-radius:11px;background:linear-gradient(180deg,rgba(31,62,107,.9),rgba(19,43,80,.92));color:#abd2ff;font-size:12px;white-space:nowrap;box-shadow:inset 0 1px rgba(255,255,255,.06);transition:transform .16s ease,filter .16s ease,box-shadow .16s ease}\n.win .rwrap .btn:hover{filter:brightness(1.13);transform:translateY(-2px);box-shadow:0 7px 18px rgba(0,0,0,.2),inset 0 1px rgba(255,255,255,.1)}\n.win .rwrap #next{border-color:#ffe08a;background:linear-gradient(180deg,#ffe17b,#f4b52e);color:#211800;box-shadow:0 6px 22px rgba(245,185,66,.3),inset 0 1px rgba(255,255,255,.45);font-size:14px}\n.result-action-icon{width:15px;height:15px;fill:currentColor;flex:none}\n@media(max-height:760px){#result{justify-content:flex-start;padding-top:8px;padding-bottom:8px}.win .rwrap{gap:4px;padding:5px 14px 9px}.win .emblem{width:min(140px,36vw);margin:-5px 0 -7px}.win .rscore{padding-bottom:2px}.win .rows{margin:0;padding-top:4px;padding-bottom:4px}.win .rows li,.win .rows li:first-child{padding:3px 0}.win .rwrap .row{margin-top:2px}}\n@media(max-width:520px){.win .rwrap{padding-right:10px;padding-left:10px}.win .rows{padding-right:8px;padding-left:8px}.win .rwrap .row{gap:5px}.win .rwrap .btn{padding:9px 4px;font-size:10px}.win .rwrap #next{font-size:12px}.win .rows .stat-name{font-size:10px}}\n.conf{position:absolute;inset:0;overflow:hidden;pointer-events:none}\n.conf i{position:absolute;top:-14px;width:8px;height:12px;animation:cf linear infinite}\n@keyframes cf{to{transform:translateY(110vh) rotate(720deg)}}\n@media (prefers-reduced-motion:reduce){.conf,.emblem svg,.hp.hit,#inp.err{animation:none}.conf{display:none}}\n\n:host{display:block;position:relative;height:100%;overflow:hidden}";
export const MARKUP = "<section id=\"menu\" class=\"screen\">\n  <div class=\"menu-preview survival-preview\">\n    <canvas id=\"mbg\" aria-hidden=\"true\"></canvas><div class=\"mshade\"></div>\n    <div class=\"preview-caption\"><small>Vượt chướng ngại</small><b>Sẵn sàng xuất phát?</b><span>Gõ đúng các lệnh để điều khiển xe tăng, vượt chướng ngại vật và hoàn thành từng màn.</span></div>\n  </div>\n  <div class=\"mwrap\"><div class=\"mcard\">\n    <div class=\"menu-heading\"><svg class=\"emb\" viewBox=\"0 0 120 128\" aria-hidden=\"true\">\n      <g transform=\"rotate(38 60 63)\"><rect x=\"54\" y=\"-12\" width=\"12\" height=\"150\" rx=\"6\" fill=\"#8a9bc4\"/><rect x=\"52\" y=\"-12\" width=\"16\" height=\"14\" rx=\"3\" fill=\"#cfe3ff\"/></g>\n      <g transform=\"rotate(-38 60 63)\"><rect x=\"54\" y=\"-12\" width=\"12\" height=\"150\" rx=\"6\" fill=\"#8a9bc4\"/><rect x=\"52\" y=\"-12\" width=\"16\" height=\"14\" rx=\"3\" fill=\"#cfe3ff\"/></g>\n      <path d=\"M60 14l38 14v30c0 28-16 48-38 58C38 106 22 86 22 58V28z\" fill=\"#16223f\" stroke=\"#6ea8ff\" stroke-width=\"5\" stroke-linejoin=\"round\"/>\n      <rect x=\"40\" y=\"40\" width=\"40\" height=\"38\" rx=\"9\" fill=\"#26365e\"/><rect x=\"44\" y=\"42\" width=\"32\" height=\"28\" rx=\"6\" fill=\"#3d5190\"/>\n      <path d=\"M52 52h16M60 52v14\" stroke=\"#e8eefc\" stroke-width=\"4.5\" stroke-linecap=\"round\" fill=\"none\"/>\n    </svg><div><h1>Lái xe vượt ải</h1><p class=\"tag\">Gõ lệnh. Vượt mọi chướng ngại.</p></div></div>\n    <div class=\"sec\"><small>Mức độ</small>\n      <div class=\"seg full\" id=\"diff\"><button data-d=\"easy\">Dễ</button><button data-d=\"normal\">Thường</button><button data-d=\"hard\">Khó</button></div>\n      <p class=\"hint\" id=\"dh\"></p></div>\n    <div class=\"sec\"><small>Chọn màn</small><div class=\"lv\" id=\"lv\"></div>\n      <div class=\"ln\" id=\"ln\"></div><div class=\"chips\" id=\"lt\"></div><small id=\"bs2\"></small></div>\n    <button class=\"btn play\" id=\"go\"><svg viewBox=\"0 0 24 24\"><path d=\"M8 5v14l11-7z\"/></svg>Chơi ngay</button>\n    <button class=\"btn ghost\" id=\"rulesb\" style=\"width:100%\">Luật chơi</button>\n  </div></div>\n  <div class=\"modal\" id=\"rules\" hidden role=\"dialog\" aria-modal=\"true\" aria-label=\"Luật chơi\"><div class=\"mbox\">\n    <h2>Luật chơi</h2>\n    <h3>Mục tiêu</h3><p>Lái xe tăng vượt hết quãng đường của màn chơi mà không để thân xe về 0 HP.</p>\n    <h3>Lệnh điều khiển</h3><p>Bốn lệnh luôn hiện ở dưới màn hình: <b>công</b>, <b>thủ</b>, <b>lên</b> và <b>xuống</b>. Gõ đúng lệnh rồi nhấn Enter để thực hiện (cần bật bộ gõ Telex/VNI hoặc bộ gõ tiếng Việt). Bấm vào nút lệnh cũng được.</p><ul><li><b>Công</b>: bắn pháo, trừ 40 HP vật cản gần nhất trong tầm trên làn hiện tại.</li><li><b>Thủ</b>: bật khiên 2 giây, chặn một va chạm.</li><li><b>Lên</b> và <b>Xuống</b>: đổi sang làn phía trên hoặc phía dưới.</li></ul><p>Nhấn Esc để tạm dừng. Mức độ cao hơn làm xe chạy nhanh và vật cản dày hơn.</p>\n    <h3>Chướng ngại vật</h3><p>Mỗi chu kỳ 5 đợt, mọi làn gặp cùng một kiểu vật cản và số vật cản mỗi đợt tùy mức độ; vì vậy tổng sát thương khi chỉ chạy thẳng bằng nhau ở cả năm làn. Va chạm không có khiên trừ HP bằng độ bền của vật cản. Easy màn 1 có ít nhất 3 vật cản mỗi làn, mỗi vật cản gây 40 sát thương, nên xe không thể về đích nếu không điều khiển.</p><ul><li>Rào chắn, thùng phuy, bao cát: 40 HP, bắn 1 phát.</li><li>Chông thép, xe hỏng, xe tải bọc thép: 80 HP, bắn 2 phát.</li><li>Đá tảng: 120 HP, bắn 3 phát.</li></ul>\n    <h3>Khiên</h3><p>Khi va chạm lúc đang có khiên, sát thương giảm 30 đến 80% tùy loại vật cản và khiên biến mất.</p>\n    <h3>Điểm</h3><p>Phá vật cản +80 đến +300 tùy loại. Né thành công +75. Khiên chặn được +50. Về đích được thưởng thêm theo HP còn lại.</p>\n    <h3>Mức độ và màn chơi</h3><p>Mức độ đổi tốc độ và độ dày của vật cản. Mỗi màn có bộ vật cản và độ dài riêng, từ màn 1 đến màn 5.</p>\n    <button class=\"btn\" id=\"rclose\">Đã hiểu</button>\n  </div></div>\n</section>\n\n<section id=\"game\" class=\"screen\" hidden>\n  <header id=\"hud\">\n    <div id=\"hpbox\" class=\"hp\">\n      <svg class=\"ic\" viewBox=\"0 0 24 24\"><path d=\"M3 14h18v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM7 10h9v4H7zM16 11h6v2h-6z\"/></svg>\n      <div class=\"cell\"><span class=\"lb\">Thân xe</span><div class=\"hpl\"><div class=\"bar\"><i id=\"hpf\"></i></div><b class=\"hv\"><span id=\"hpn\">100</span><small>/100</small></b></div></div>\n    </div>\n    <div class=\"cell\"><span class=\"lb\">Màn · độ khó</span><b id=\"lvt\">1 · Dễ</b></div>\n    <div class=\"cell grow\"><span class=\"lb\">Quãng đường</span><div class=\"pr\"><div class=\"prog\"><i id=\"pf\"></i></div><b class=\"hv\" id=\"pfn\">0%</b></div></div>\n    <div class=\"cell\"><span class=\"lb\">Điểm</span><b id=\"score\">0</b></div>\n    <div class=\"cell\"><span class=\"lb\">Khiên</span><b id=\"shs\">Chưa bật</b></div>\n    <div class=\"ctl\">\n      <button class=\"ib\" id=\"bp\" aria-label=\"Tạm dừng\"><svg viewBox=\"0 0 24 24\"><path d=\"M8 5v14M16 5v14\"/></svg></button>\n      <button class=\"ib\" id=\"bs\" aria-label=\"Âm thanh\" aria-pressed=\"true\"><svg viewBox=\"0 0 24 24\"><path d=\"M4 9v6h4l5 4V5L8 9z\"/><path d=\"M16.5 8.5a5 5 0 0 1 0 7\"/><path class=\"sl\" d=\"M4 4l16 16\"/></svg></button>\n      <button class=\"ib txt\" id=\"bx\" aria-label=\"Thoát trò chơi\"><svg viewBox=\"0 0 24 24\"><path d=\"M10 4H5v16h5M14 8l4 4-4 4M18 12H9\"/></svg><span>Thoát trò chơi</span></button>\n    </div>\n  </header>\n  <div id=\"stage\"><canvas id=\"cv\" class=\"g\"></canvas></div>\n  <div id=\"bar\">\n    <div id=\"msg\" role=\"status\" aria-live=\"polite\"></div>\n    <input id=\"inp\" autocomplete=\"off\" autocapitalize=\"off\" spellcheck=\"false\" placeholder=\"Gõ công, thủ, lên hoặc xuống rồi nhấn Enter\" aria-label=\"Nhập lệnh công, thủ, lên hoặc xuống\">\n    <div class=\"cmds2\" role=\"group\" aria-label=\"Bốn lệnh cần gõ\"><button data-a=\"ATTACK\" title=\"Gõ công để bắn pháo\"><span class=\"an\">Công</span><b class=\"aw\"></b></button><button data-a=\"SHIELD\" title=\"Gõ thủ để bật khiên 2 giây\"><span class=\"an\">Thủ</span><b class=\"aw\"></b></button><button data-a=\"UP\" title=\"Gõ lên để chuyển sang làn trên\"><span class=\"an\">Lên</span><b class=\"aw\"></b></button><button data-a=\"DOWN\" title=\"Gõ xuống để chuyển sang làn dưới\"><span class=\"an\">Xuống</span><b class=\"aw\"></b></button></div>\n  </div>\n  <div class=\"ov\" id=\"pz\" hidden><h2>Đã tạm dừng</h2><p style=\"color:var(--mute)\">Game không chạy khi bạn rời khỏi tab.</p><button class=\"btn\" id=\"resume\">Tiếp tục</button><button class=\"btn ghost\" id=\"tomenu\">Về menu</button></div>\n</section>\n\n<section id=\"result\" class=\"screen\" hidden>\n  <div class=\"conf\" id=\"conf\"></div>\n  <div class=\"rwrap\">\n    <div class=\"emblem\" id=\"remb\"></div>\n    <h2 id=\"rt\"></h2>\n    <p class=\"rsub\"><span id=\"face\"></span><span id=\"rsub\"></span></p>\n    <div class=\"rscore\"><small>Điểm</small><b class=\"big\" id=\"rsc\">0</b><span class=\"nb\" id=\"rnb\" hidden>Kỷ lục mới</span></div>\n    <ul class=\"rows\" id=\"rg\"></ul>\n    <div class=\"row\"><button class=\"btn\" id=\"again\"><svg class=\"result-action-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M17.65 6.35A8 8 0 1 0 20 12h-2a6 6 0 1 1-1.76-4.24L13 11h7V4z\"/></svg>Chơi lại</button><button class=\"btn\" id=\"next\" hidden><svg class=\"result-action-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M8 5v14l11-7z\"/></svg>Màn tiếp theo</button><button class=\"btn ghost\" id=\"home\"><svg class=\"result-action-icon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 10.5 12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5H5a2 2 0 0 1-2-2z\"/><path d=\"M9 21v-7h6v7\"/></svg>Về menu</button></div>\n  </div>\n</section>";

export function createGame(root: ShadowRoot, hooks: GameHooks): () => void {

  const __hooks=hooks;let __dead=false;
  const GW=hooks.words;   
  const __cleanups=[];const __on=(t,ty,fn,o)=>{t.addEventListener(ty,fn,o);__cleanups.push(()=>t.removeEventListener(ty,fn,o))};
  const __raf=(fn)=>__dead?0:requestAnimationFrame((t)=>{if(!__dead)fn(t)});
  const __tm=new Set();const __tmo=(fn,ms)=>{const id=setTimeout(()=>{__tm.delete(id);if(!__dead)fn()},ms);__tm.add(id);return id};



const W=800,R=Math.random,$=id=>root.querySelector('#'+id);const isLight=()=>root.host.getAttribute('data-theme-mode')==='light';
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let H=1400,K=1,LX=[],CAR={w:110,h:116,top:1150},RANGE=360,SPDK=1;const PXM=20;
function setGeo(vw,vh){K=vh/W;H=vw/K;LX=Array.from({length:5},(_,i)=>40+(i+.5)*144);CAR.top=H-CAR.h-50;RANGE=Math.round(Math.max(300,H*.28));SPDK=Math.max(1,H/800)}
setGeo(1280,720);

const OB={
 normal:{hp:40,abs:.7,score:100,w:84,h:54,k:1.5,n:'Rào chắn',col:'#f2677a'},
 barrel:{hp:40,abs:.6,score:100,w:74,h:58,k:1.5,n:'Thùng phuy',col:'#f5b942'},
 sand:{hp:40,abs:.8,score:80,w:98,h:40,k:1.4,n:'Bao cát',col:'#cbb482'},
 spike:{hp:80,abs:.4,score:180,w:92,h:52,k:1.4,n:'Chông thép',col:'#8a9bc4'},
 wreck:{hp:80,abs:.4,score:200,w:62,h:96,k:1.5,n:'Xe hỏng',col:'#7a4a3a'},
 large:{hp:80,abs:.3,score:200,w:104,h:92,k:1.35,n:'Xe tải bọc thép',col:'#6b7aa6'},
 rock:{hp:120,abs:.3,score:300,w:98,h:84,k:1.35,n:'Đá tảng',col:'#56648f'}};
const WAVES_PER_ROUND=5,MIN_WAVES={easy:15,normal:10,hard:5};
OB.barrel.ell=OB.spike.ell=OB.rock.ell=1;
for(const t in OB){const o=OB[t];o.dw=o.w;o.dh=o.h;o.w=Math.round(o.dw*o.k);o.h=Math.round(o.dh*o.k)}
const ACT_VN={ATTACK:'Công',SHIELD:'Thủ',UP:'Lên',DOWN:'Xuống'};
const DIFF={
 easy:{n:'Dễ',sp:.8,gap:1.3,durationBonus:0,block:1,hint:'Xe chạy chậm, mật độ nhẹ nhưng vẫn cần điều khiển để tránh va chạm.'},
 normal:{n:'Thường',sp:1,gap:1,durationBonus:10,block:2,hint:'Tốc độ vừa, mỗi đợt chắn hai làn cùng lúc.'},
 hard:{n:'Khó',sp:1.25,gap:.75,durationBonus:20,block:3,hint:'Xe chạy nhanh, mỗi đợt chắn ba làn cùng lúc.'}};
const LEVELS=[
 {name:'Khởi hành',desc:'Đường quang với rào, thùng phuy và bao cát',duration:45,gap:1.15,pool:[['normal',3],['barrel',2],['sand',2]]},
 {name:'Bãi chông',desc:'Thêm chông thép chặn đường',duration:52,gap:1,pool:[['normal',2],['barrel',1],['sand',1],['spike',2]]},
 {name:'Khu đổ nát',desc:'Xe hỏng và đá tảng nằm chắn ngang',duration:59,gap:1,pool:[['barrel',1],['sand',1],['spike',1],['wreck',2],['rock',2]]},
 {name:'Đoàn xe bọc thép',desc:'Xe tải bọc thép đi thành hàng',duration:66,gap:.95,pool:[['normal',1],['spike',1],['wreck',1],['large',3]]},
 {name:'Thử thách tổng hợp',desc:'Đủ mọi loại vật cản, mật độ dày',duration:73,gap:.85,pool:[['normal',1],['barrel',1],['sand',1],['spike',2],['wreck',2],['large',2],['rock',2]]}];
const mk=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const sv=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},ld=k=>{try{return+localStorage.getItem(k)||0}catch(e){return 0}};
let S,sel={lvl:0,diff:'easy'},muted=false,AC=null,last=0,q=[],mt=0,cs=null;

function tone(f,d=.1,ty='square',v=.04,sl=0){if(muted||!AC||(S&&S.st==='menu'))return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d)}

function mkState(diff,lvl,st){const D=DIFF[diff],L=LEVELS[lvl],rng=mk(Date.now());return{st,cd:3,D,L,dk:diff,rng,car:{lane:2,x:LX[2],hp:100,sh:0,rec:0},ob:[],laneCounts:Array(5).fill(0),laneCursor:Math.floor(rng()*5),dist:0,total:(L.duration+D.durationBonus)*PXM,spd:190*D.sp*SPDK,gap:2.4*D.gap*L.gap,next:1.5,spawnCount:0,spawnLimit:null,roundType:null,scroll:0,score:0,t:0,atk:0,dest:0,dod:0,shu:0,ok:0,bad:0,beams:[],ps:[],fl:[],shake:0,flash:0,hurt:0,id:0}}
const show=id=>{for(const s of['menu','game','result'])$(s).hidden=s!==id;__hooks.onViewChange?.(id)};
function start(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)()}catch(e){}show('game');resize();S=mkState(sel.diff,sel.lvl,'ready');q=[];cs=GW.commands(sel.diff,S.D.sp);S.spd*=cs.speedScale;
 const duration=S.total/PXM,travelSec=(CAR.top+10)/S.spd,lastSpawnAt=Math.min(duration-travelSec-1,duration-3-.5),available=Math.max(0,lastSpawnAt-S.next),estimatedWaves=1+Math.floor(available/(S.gap*1.05));
 S.spawnLimit=Math.max(MIN_WAVES[sel.diff],Math.floor(estimatedWaves/WAVES_PER_ROUND)*WAVES_PER_ROUND);
 if(S.spawnLimit>1)S.gap=Math.min(S.gap,Math.max(.5,available/(S.spawnLimit-1)/1.25));
 renderCmds();$('pz').hidden=true;$('lvt').textContent=(sel.lvl+1)+' · '+S.D.n;msg('Chuẩn bị xuất phát…','info');inp.value='';inp.focus();tone(440,.12)}
function msg(t,c=''){$('msg').textContent=t;$('msg').className=c;clearTimeout(mt);mt=__tmo(()=>{$('msg').textContent=''},2000)}
function run(txt){if(!S||S.st!=='playing'||!cs)return false;const a=cs.resolve(txt);if(!a){S.bad++;msg('Chưa đúng: hãy gõ công, thủ, lên hoặc xuống','bad');tone(110,.18,'sawtooth');return false}S.ok+=Array.from(txt).length;return act(a)}
function act(a){if(!S||S.st!=='playing'||!cs)return false;q.push(a);return true}
function renderCmds(){const w=cs?cs.words():{};
 for(const b of root.querySelectorAll('.cmds2 button')){const a=b.dataset.a,t=w[a]||'…';b.querySelector('.aw').textContent=t;
  b.setAttribute('aria-label',ACT_VN[a]+': gõ '+t)}}
function exec(c){const car=S.car,mz=CAR.top-6;
 if(c==='ATTACK'){S.atk++;const t=S.ob.filter(o=>o.lane===car.lane&&o.state==='active'&&o.y<CAR.top&&o.y+o.h>=CAR.top-RANGE).sort((a,b)=>b.y-a.y)[0];
  if(!t){car.rec=1;S.shake=Math.max(S.shake,.1);S.beams.push({x:car.x,y:mz,tx:car.x,ty:CAR.top-RANGE,t:.16});msg('Không có mục tiêu trong tầm','info');tone(200,.08,'triangle');return}
  t.hp=Math.max(0,t.hp-40);t.hit=.15;car.rec=1;S.shake=Math.max(S.shake,.1);S.beams.push({x:car.x,y:mz,tx:t.x,ty:t.y+t.h,t:.16});burst(t.x,t.y+t.h,'#ffd37a',6);tone(160,.25,'sawtooth',.09,-110);tone(900,.06,'square',.03,-600);
  if(t.hp===0){t.state='destroyed';S.dest++;S.score+=OB[t.type].score;burst(t.x,t.y+t.h/2,OB[t.type].col,22);S.fl.push({x:t.x,y:t.y,t:1,s:'+'+OB[t.type].score,c:'#f5b942'});msg('Đã phá '+OB[t.type].n.toLowerCase(),'good');tone(140,.25,'sawtooth',.06,-80)}}
 else if(c==='SHIELD'){if(car.sh>0){msg('Khiên đang bật','info');return}car.sh=2000;msg('Khiên bật trong 2 giây','info');tone(520,.25,'sine',.06,400)}
 else{const n=car.lane+(c==='UP'?-1:1);if(n<0||n>LX.length-1){msg('Đã ở mép đường','info');tone(160,.08,'triangle');return}car.lane=n;tone(320,.08,'triangle',.05,120)}}
function burst(x,y,c,n){for(let i=0;i<n;i++){const a=Math.random()*6.28,s=60+Math.random()*180;S.ps.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.5+Math.random()*.4,c})}}

function pick(L,rng){let r=rng()*L.pool.reduce((a,p)=>a+p[1],0);for(const[t,w]of L.pool){if((r-=w)<0)return t}return L.pool[0][0]}
function spawn(){const{D,L,rng}=S,n=D.block,lanes=LX.map((_,i)=>i).sort((a,b)=>S.laneCounts[a]-S.laneCounts[b]||((a-S.laneCursor+LX.length)%LX.length)-((b-S.laneCursor+LX.length)%LX.length)).slice(0,n);
 // Lặp chu kỳ vật cản để mỗi làn giữ cùng mức sát thương tiềm năng.
 if(S.spawnCount%WAVES_PER_ROUND===0)S.roundType=pick(L,rng);
 for(const ln of lanes){const t=S.roundType,c=OB[t];S.ob.push({id:++S.id,type:t,lane:ln,x:LX[ln],y:-c.h-10,w:c.w,h:c.h,hp:c.hp,max:c.hp,state:'active',threat:false,hit:0});S.laneCounts[ln]++}
 S.laneCursor=(lanes[lanes.length-1]+1)%LX.length;S.spawnCount++}
function update(dt){const car=S.car;
 while(q.length)exec(q.shift());
 S.t+=dt;S.dist+=dt*PXM;S.scroll+=S.spd*dt;car.sh=Math.max(0,car.sh-dt*1000);   // Hết khiên trước va chạm để hết hạn đúng thời điểm.
 S.next-=dt;if(S.next<=0&&S.total-S.dist>60&&(S.spawnLimit===null||S.spawnCount<S.spawnLimit)){spawn();S.next=S.gap*(.85+S.rng()*.4)}
 const bottom=CAR.top+CAR.h;
 for(const o of S.ob){if(o.state!=='active')continue;const py=o.y;o.y+=S.spd*dt;o.hit=Math.max(0,o.hit-dt);
  if(o.lane===car.lane&&o.y<CAR.top&&o.y+o.h>=CAR.top-RANGE)o.threat=true;
  if(o.lane===car.lane&&o.y+o.h>=CAR.top&&py<=bottom){   // Kiểm tra cả quãng di chuyển để không bỏ sót va chạm giữa hai khung hình.
   const shielded=car.sh>0,dmg=shielded?Math.round(o.hp*(1-OB[o.type].abs)):o.hp;
   if(shielded){car.sh=0;S.shu++;S.score+=50;S.fl.push({x:car.x,y:CAR.top-10,t:1,s:'Khiên +50',c:'#6ea8ff'});tone(300,.2,'sine',.07,-120)}else tone(90,.3,'sawtooth',.08,-40);
   car.hp=Math.max(0,car.hp-dmg);o.state='destroyed';S.hurt=.6;S.shake=.3;S.flash=.5;S.fl.push({x:car.x,y:CAR.top+30,t:1,s:'-'+dmg+' HP',c:'#f2677a'});burst(car.x,CAR.top+CAR.h/2,'#f2677a',14);msg(shielded?`Khiên giảm còn ${dmg} sát thương`:`Va chạm! Mất ${dmg} HP`,shielded?'info':'bad');continue}
  if(o.y>bottom){o.state='passed';if(o.threat){S.dod++;S.score+=75;S.fl.push({x:o.x,y:bottom,t:1,s:'Né +75',c:'#4fd1b5'});tone(660,.1,'triangle',.05,200)}}}
 S.ob=S.ob.filter(o=>o.state==='active');
 if(car.hp<=0)finish(false);else if(S.dist>=S.total)finish(true)}
const SWORDS=`<svg viewBox="0 0 160 160" aria-hidden="true"><defs><pattern id="ck" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#e8eefc"/><rect width="8" height="8" fill="#16223f"/><rect x="8" y="8" width="8" height="8" fill="#16223f"/></pattern><g id="fl"><rect x="76" y="22" width="5" height="118" rx="2.5" fill="#cfd8f5"/><circle cx="78.5" cy="20" r="6" fill="#f5c451"/><path d="M81 26h52q-8 16 0 32H81z" fill="url(#ck)" stroke="#0d1530" stroke-width="2" stroke-linejoin="round"/></g></defs><use href="#fl" transform="rotate(-24 80 140)"/><use href="#fl" transform="translate(160 0) scale(-1 1) rotate(-24 80 140)"/><circle cx="80" cy="132" r="7" fill="#4fd1b5" stroke="#0d1530" stroke-width="2"/></svg>`,
 SHIELD=`<svg viewBox="0 0 160 160" aria-hidden="true"><g transform="translate(-5,2) rotate(-5 80 80)"><path d="M80 18L74 44 88 70 74 96 82 122 80 140C54 128 34 106 34 74V36z" fill="#b03f4e"/></g><g transform="translate(5,4) rotate(6 80 80)"><path d="M80 18L74 44 88 70 74 96 82 122 80 140C106 128 126 106 126 74V36z" fill="#f2677a"/></g></svg>`,
 FW='<svg class="face" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#f5b942"/><path d="M11 18q3-5 6 0M23 18q3-5 6 0" stroke="#3a2a05" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M11 25q9 10 18 0z" fill="#3a2a05"/></svg>',
 FL='<svg class="face" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#8a9bc4"/><circle cx="14" cy="17" r="2.6" fill="#16223f"/><circle cx="26" cy="17" r="2.6" fill="#16223f"/><path d="M12 29q8-8 16 0" stroke="#16223f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M27 21q-3 5 0 6q3-1 0-6z" fill="#6ea8ff"/></svg>';
function finish0(win){S.st=win?'won':'lost';let bonus=0;
 if(win){bonus=500+S.car.hp*5;S.score+=bonus;tone(660,.4,'triangle',.07,400)}
 else{S.shake=1;S.flash=1;burst(S.car.x,CAR.top+CAR.h/2,'#f5b942',40);burst(S.car.x,CAR.top+CAR.h/2,'#f2677a',24);tone(100,.8,'sawtooth',.09,-70)}
 __tmo(()=>{if(!S||(S.st!=='won'&&S.st!=='lost'))return;const key=`ts3:${sel.diff}:${sel.lvl}`,pb=ld(key),nb=win&&S.score>pb;if(nb)sv(key,S.score);
  const tot=S.ok+S.bad,acc=tot?Math.round(S.ok/tot*100):100,hp=S.car.hp,totalSec=Math.round(S.t),m=Math.floor(totalSec/60),sec=totalSec%60,score=S.score;
  $('result').className='screen '+(win?'win':'lose');$('remb').innerHTML=win?SWORDS:SHIELD;$('face').innerHTML=win?FW:FL;
  $('rt').textContent=win?'Về đích!':'Xe đã hỏng';
  $('rsub').textContent=win?`Bạn vượt trọn màn ${sel.lvl+1}: ${LEVELS[sel.lvl].name}.`:`Xe hỏng ở ${Math.floor(S.dist/S.total*100)}% quãng đường.`;
  $('rnb').hidden=!nb;
  const durationTarget=S.L.duration+S.D.durationBonus,totalAttempts=S.ok+S.bad;
  const resultStats=[['♥','Thân xe còn lại',hp,Math.max(0,Math.min(100,hp)),'#a339f5'],['◷','Thời gian',m+':'+String(sec).padStart(2,'0'),Math.min(100,S.t/durationTarget*100),'#27b7f5'],['✹','Vật cản đã phá',S.dest,Math.min(100,S.dest*10),'#fa4f78'],['◉','Né thành công',S.dod,Math.min(100,S.dod*10),'#08e99a'],['⛨','Khiên hiệu quả',S.shu,Math.min(100,S.shu*15),'#6ea8ff'],['↵','Ký tự đúng / lỗi gõ',`${S.ok} / ${S.bad}`,totalAttempts?S.ok/totalAttempts*100:100,'#ffc333'],['◎','Độ chính xác',acc+'%',acc,'#26b9f4']];
  $('rg').innerHTML=resultStats.map(([icon,label,value,width,color])=>`<li style="--stat-width:${width}%;--stat-color:${color}"><span class="stat-name"><i class="stat-icon" aria-hidden="true">${icon}</i>${label}</span><span class="stat-track" aria-hidden="true"><i></i></span><b>${value}</b></li>`).join('');
  $('conf').innerHTML=win&&!RM?Array.from({length:44},(_,i)=>`<i style="left:${R()*100}%;background:${['#4fd1b5','#f5b942','#6ea8ff','#f2677a'][i%4]};animation-duration:${3+R()*3}s;animation-delay:${-R()*5}s"></i>`).join(''):'';
  $('next').hidden=!(win&&sel.lvl<LEVELS.length-1);show('result');
  const t0=performance.now();(function up(n){const k=Math.min(1,(n-t0)/1000);$('rsc').textContent=Math.round(score*(1-Math.pow(1-k,3))).toLocaleString('vi-VN');if(k<1)__raf(up)})(t0);
  (win?$('next'):$('again')).focus()},win?900:1800)}
function pause(){if(!S||S.st!=='playing')return;S.st='paused';$('pz').hidden=false;$('resume').focus()}
function resume(){if(!S||S.st!=='paused')return;S.st='playing';last=performance.now();$('pz').hidden=true;inp.focus()}
function toMenu(){cs=null;S=mkState(sel.diff,sel.lvl,'menu');$('pz').hidden=true;show('menu');renderMenu()}

const rr=(x,y,w,h,r)=>{cx.beginPath();cx.roundRect(x,y,w,h,r)};
const ci=(x,y,r,f)=>{cx.fillStyle=f;cx.beginPath();cx.arc(x,y,r,0,6.3);cx.fill()};
const rs=(i,k)=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)};
function stripes(x,y,w,h,r,c1,c2,sw=14){cx.save();rr(x,y,w,h,r);cx.clip();cx.fillStyle=c1;cx.fillRect(x,y,w,h);cx.fillStyle=c2;for(let i=-h;i<w;i+=sw*2){cx.beginPath();cx.moveTo(x+i,y+h);cx.lineTo(x+i+sw,y+h);cx.lineTo(x+i+sw+h,y);cx.lineTo(x+i+h,y);cx.fill()}cx.restore()}
function shade(x,y,w,h,r,a=.2){cx.save();rr(x,y,w,h,r);cx.clip();cx.fillStyle=`rgba(13,21,48,${a})`;cx.fillRect(x,y+h/2,w,h);cx.restore()}


const TS=1.8;
const PAL={easy:{c:'#4fd1b5',d:'#2a9d89'},normal:{c:'#f5b942',d:'#b97d14'},hard:{c:'#f2677a',d:'#b03f4e'}};
function drawArt(x,t,rec,sc,P){const c=P.c,d=P.d,L='rgba(255,255,255,.15)',Kd='rgba(13,21,48,.28)',hw=20,hl=30,tw=9,bl=38,bw=7,T=performance.now()/1000,off=12-(sc*.6)%12,rc=rec*9,r=hw*.8;
 cx.save();cx.translate(x,t+CAR.h/2);cx.rotate(Math.PI);cx.scale(TS,TS);cx.lineCap=cx.lineJoin='round';
 if(!RM)for(let i=0;i<3;i++){const p=(T*1.6+i/3)%1;cx.globalAlpha=.4*(1-p);ci((i-1)*hw*.55,-hl-4-p*28,3+p*6,'#8a9bc4')}
 cx.globalAlpha=1;cx.fillStyle='rgba(0,0,0,.3)';rr(-hw-tw+5,-hl+7,(hw+tw)*2,hl*2,8);cx.fill();
 for(const sd of[-1,1]){const px=sd>0?hw-1:-hw-tw+1;cx.fillStyle='#141d3d';rr(px,-hl,tw,hl*2,5);cx.fill();cx.strokeStyle='#3b4f88';cx.lineWidth=2;cx.beginPath();for(let y=-hl+4+off%12;y<hl-3;y+=12){cx.moveTo(px+2,y);cx.lineTo(px+tw-2,y)}cx.stroke();ci(px+tw/2,-hl+6,tw*.38,'#26365e');ci(px+tw/2,hl-6,tw*.38,'#26365e')}
 cx.fillStyle=c;rr(-hw,-hl+4,hw*2,hl*2-8,9);cx.fill();cx.save();cx.clip();cx.fillStyle=Kd;cx.fillRect(-99,-99,198,99);cx.restore();
 cx.fillStyle=d;for(let i=0;i<3;i++){rr(-hw-1,-hl+12+i*hl*.5,5,hl*.4,2);cx.fill();rr(hw-4,-hl+12+i*hl*.5,5,hl*.4,2);cx.fill()}
 rr(-hw+6,-hl+10,hw*2-12,hl*.5,4);cx.fill();cx.strokeStyle=Kd;cx.lineWidth=1.5;cx.beginPath();for(let i=0;i<3;i++){cx.moveTo(-hw+9,-hl+16+i*5);cx.lineTo(hw-9,-hl+16+i*5)}cx.stroke();
 cx.fillStyle=L;cx.beginPath();cx.moveTo(-hw+3,hl-17);cx.lineTo(hw-3,hl-17);cx.lineTo(hw-8,hl-5);cx.lineTo(-hw+8,hl-5);cx.closePath();cx.fill();
 ci(-hw*.6,hl-9,3,'#ffe08a');ci(hw*.6,hl-9,3,'#ffe08a');ci(-hw*.6,-hl+7,2.2,'#f2677a');ci(hw*.6,-hl+7,2.2,'#f2677a');cx.fillStyle=L;rr(-2,hl*.3,4,hl*.45,2);cx.fill();
 cx.save();cx.translate(0,-hl*.08);cx.rotate(Math.PI/2);
 cx.fillStyle='#1a2547';rr(2,-bw/2,bl-rc,bw,3);cx.fill();cx.fillStyle='rgba(255,255,255,.18)';cx.fillRect(8,-bw/2+1,bl-rc-14,1.5);
 cx.fillStyle=d;rr(bl-rc-9,-bw/2-2,11,bw+4,3);cx.fill();cx.fillStyle='#1a2547';cx.fillRect(bl-rc-6,-bw/2-2,1.5,bw+4);cx.fillRect(bl-rc-2,-bw/2-2,1.5,bw+4);rr((bl-rc)*.45,-bw/2-1.5,6,bw+3,2);cx.fill();
 if(rec>.55){const m=bl+8,f=Math.min(1,(rec-.55)*2.2);cx.fillStyle='#ffb347';cx.beginPath();cx.moveTo(m-4,-9*f);cx.lineTo(m+26*f,0);cx.lineTo(m-4,9*f);cx.fill();ci(m,0,10*f,'#ffe08a');ci(m,0,5*f,'#fff')}
 cx.fillStyle=d;rr(-r*.95,-r*.85,r*1.95,r*1.7,r*.55);cx.fill();cx.fillStyle=c;rr(-r*.8,-r*.7,r*1.65,r*1.4,r*.45);cx.fill();cx.fillStyle=L;rr(-r*.6,-r*.6,r*1.1,r*.28,r*.14);cx.fill();
 cx.fillStyle=d;rr(2,-bw-4,9,(bw+4)*2,3);cx.fill();ci(-r*.35,-r*.3,r*.26,d);ci(-r*.35,-r*.3,r*.15,Kd);ci(-r*.4,r*.35,r*.15,d);
 cx.restore();cx.restore()}

const al=(h,a)=>{const n=parseInt(h.slice(1),16);return`rgba(${n>>16},${n>>8&255},${n&255},${a})`};
function drawCar(){const c=S.car,x=c.x,t=CAR.top,cy=t+CAR.h/2,P=PAL[S.dk];
 if(S.st==='lost'){drawArt(x,t,0,0,{c:'#3b4666',d:'#26345f'});const T=performance.now()/1000;for(let i=0;i<4;i++){const fh=12+Math.sin(T*14+i*2)*5,fx=x-30+i*20;cx.fillStyle=i%2?'#f5b942':'#f2677a';cx.beginPath();cx.moveTo(fx-7,cy);cx.quadraticCurveTo(fx,cy-fh*2.2,fx+7,cy);cx.fill()}return}
 if(S.st==='playing'||S.st==='ready'){
  const lx=LX[c.lane];cx.fillStyle=al(P.c,.07);cx.fillRect(lx-72,t-RANGE,144,RANGE+CAR.h);
  cx.fillStyle='rgba(255,236,160,.08)';for(const sd of[-1,1]){const bx=x+sd*22;cx.beginPath();cx.moveTo(bx-6,cy-54);cx.lineTo(bx+6,cy-54);cx.lineTo(bx+sd*30+18,cy-260);cx.lineTo(bx+sd*30-18,cy-260);cx.fill()}
  cx.strokeStyle=al(P.c,.55);cx.lineWidth=2;cx.setLineDash([10,8]);cx.beginPath();cx.moveTo(lx-72,t-RANGE);cx.lineTo(lx+72,t-RANGE);cx.stroke();cx.setLineDash([]);
  cx.beginPath();cx.moveTo(lx-72,t-RANGE+12);cx.lineTo(lx-72,t-RANGE);cx.lineTo(lx-60,t-RANGE);cx.moveTo(lx+72,t-RANGE+12);cx.lineTo(lx+72,t-RANGE);cx.lineTo(lx+60,t-RANGE);cx.stroke()}
 if(S.hurt>0&&Math.floor(S.hurt*24)%2)return;
 cx.save();cx.translate(x,cy);cx.rotate((x-LX[c.lane])*.0018);cx.translate(-x,-cy);drawArt(x,t,c.rec,S.scroll,P);cx.restore();
 if(c.sh>0){const f=c.sh/2000,p=.5+Math.sin(S.t*14)*.12;cx.strokeStyle=`rgba(110,168,255,${p+.3})`;cx.fillStyle=`rgba(110,168,255,${p*.2})`;cx.lineWidth=3;cx.beginPath();cx.ellipse(x,cy,72,80,0,0,6.3);cx.fill();cx.beginPath();cx.ellipse(x,cy,72,80,0,-1.57,-1.57+6.28*f);cx.stroke()}}
function boulder(px,py,r,seed){const n=9,pts=[];for(let i=0;i<n;i++){const a=i/n*6.283,k=r*(.78+.3*rs(seed,i));pts.push([px+Math.cos(a)*k,py+Math.sin(a)*k])}
 cx.beginPath();pts.forEach((p,i)=>cx[i?'lineTo':'moveTo'](p[0],p[1]));cx.closePath();cx.fillStyle='#56648f';cx.fill();
 cx.fillStyle='rgba(255,255,255,.16)';cx.beginPath();cx.moveTo(px,py);for(let i=5;i<=9;i++)cx.lineTo(pts[i%n][0],pts[i%n][1]);cx.fill();
 cx.fillStyle='rgba(13,21,48,.26)';cx.beginPath();cx.moveTo(px,py);for(let i=0;i<=4;i++)cx.lineTo(pts[i][0],pts[i][1]);cx.fill();
 cx.strokeStyle='rgba(13,21,48,.55)';cx.lineWidth=1.6;cx.beginPath();cx.moveTo(px-r*.1,py-r*.3);cx.lineTo(px+r*.1,py);cx.lineTo(px-r*.15,py+r*.3);cx.stroke()}
function drum(px,py,r,col,dk){ci(px+2,py+3,r,'rgba(0,0,0,.3)');ci(px,py,r,dk);ci(px,py,r*.82,col);cx.strokeStyle=dk;cx.lineWidth=2;cx.beginPath();cx.arc(px,py,r*.55,0,6.3);cx.stroke();ci(px+r*.28,py-r*.28,2.6,dk);cx.fillStyle='rgba(255,255,255,.22)';cx.beginPath();cx.arc(px,py,r*.82,3.5,4.7);cx.lineTo(px,py);cx.fill()}
const OBJ={
 normal:(x,y,w,h,o,bl)=>{cx.fillStyle='#0a0f20';rr(x+8,y+h-8,12,12,3);cx.fill();rr(x+w-20,y+h-8,12,12,3);cx.fill();
  cx.fillStyle='#3d5190';rr(x-3,y+2,9,h-8,4);cx.fill();rr(x+w-6,y+2,9,h-8,4);cx.fill();
  stripes(x,y+6,w,h-18,8,'#e8eefc','#f2677a',13);shade(x,y+6,w,h-18,8);cx.strokeStyle='#0a0f20';cx.lineWidth=2;rr(x,y+6,w,h-18,8);cx.stroke();
  ci(x+1.5,y+8,5.5,bl?'#f5b942':'#5a4513');ci(x+w-1.5,y+8,5.5,bl?'#5a4513':'#f5b942')},
 barrel:(x,y,w,h,o)=>{drum(x+w*.3,y+h*.32,17,'#f5b942','#b97d14');drum(x+w*.72,y+h*.32,17,'#f2677a','#b03f4e');drum(x+w*.5,y+h*.7,18,'#f5b942','#b97d14')},
 sand:(x,y,w,h)=>{const bw=w/4,bh=h/2;for(let r=0;r<2;r++)for(let c=0;c<4-r;c++){const bx=x+c*bw+(r?bw/2:0),by=y+r*bh;cx.fillStyle=r?'#b79f6a':'#cbb482';rr(bx+1,by+1,bw-3,bh-3,bh*.4);cx.fill();cx.strokeStyle='#8a7548';cx.lineWidth=1.5;cx.stroke();cx.beginPath();cx.moveTo(bx+bw*.3,by+bh*.5);cx.lineTo(bx+bw*.7,by+bh*.5);cx.stroke();cx.fillStyle='rgba(255,255,255,.2)';rr(bx+4,by+3,bw-11,3,1.5);cx.fill()}},
 spike:(x,y,w,h,o)=>{[.28,.72].forEach((a,i)=>{cx.save();cx.translate(x+w*a,y+h*.5);cx.rotate(rs(o.id,i)*1.2);
   for(const an of[0,1.047,-1.047]){cx.save();cx.rotate(an);cx.fillStyle='#3a4670';rr(-18,-4.5,36,9,3);cx.fill();cx.fillStyle='#8a9bc4';rr(-18,-4.5,36,3.5,2);cx.fill();cx.fillStyle='#f5b942';cx.fillRect(-18,-4.5,6,9);cx.fillRect(12,-4.5,6,9);cx.restore()}
   ci(0,0,6,'#26365e');ci(0,0,3,'#f5b942');cx.restore()})},
 wreck:(x,y,w,h,o,bl)=>{const T=performance.now()/1000;
  for(let i=0;i<3;i++){const p=(T*.6+i/3)%1;ci(x+w/2+Math.sin(i*3+T)*6,y-4-p*40,6+p*12,`rgba(138,155,196,${.28*(1-p)})`)}
  cx.fillStyle='#07090f';[[0,8],[0,58],[w-8,8]].forEach(([a,b])=>{rr(x+a,y+b,8,22,3);cx.fill()});cx.fillStyle='#26365e';rr(x+w-8,y+58,8,10,3);cx.fill();
  cx.fillStyle='#4a5578';rr(x+4,y+2,w-8,h-4,12);cx.fill();shade(x+4,y+2,w-8,h-4,12,.25);
  cx.fillStyle='rgba(122,74,58,.85)';[[.3,.18,10,6],[.72,.48,8,10],[.4,.62,12,6]].forEach(([a,b,rx,ry])=>{cx.beginPath();cx.ellipse(x+w*a,y+h*b,rx,ry,rs(o.id,a*9),0,6.3);cx.fill()});
  cx.fillStyle='#3b4666';rr(x+10,y+26,w-20,34,7);cx.fill();cx.fillStyle='#0d1530';rr(x+13,y+30,w-26,10,3);cx.fill();rr(x+13,y+48,w-26,8,3);cx.fill();
  cx.strokeStyle='#8a9bc4';cx.lineWidth=1.2;cx.beginPath();cx.moveTo(x+w*.4,y+30);cx.lineTo(x+w*.5,y+40);cx.lineTo(x+w*.6,y+33);cx.stroke();
  cx.save();cx.translate(x+w/2,y+h-22);cx.rotate(-.28);cx.fillStyle='#5b6786';rr(-w*.3,-12,w*.6,24,5);cx.fill();cx.restore();
  const fh=8+(RM?0:Math.sin(T*14+o.id)*3);cx.fillStyle='#f5b942';cx.beginPath();cx.moveTo(x+w/2-7,y+h-14);cx.quadraticCurveTo(x+w/2,y+h-14-fh*1.8,x+w/2+7,y+h-14);cx.fill();cx.fillStyle='#ffe08a';cx.beginPath();cx.moveTo(x+w/2-3,y+h-14);cx.quadraticCurveTo(x+w/2,y+h-14-fh,x+w/2+3,y+h-14);cx.fill()},
 large:(x,y,w,h,o,bl)=>{cx.fillStyle='#07090f';[[-4,10],[-4,42],[w-4,10],[w-4,42]].forEach(([a,b])=>{rr(x+a,y+b,8,20,3);cx.fill()});rr(x+3,y+70,7,18,3);cx.fill();rr(x+w-10,y+70,7,18,3);cx.fill();
  cx.fillStyle='#6b7aa6';rr(x+4,y,w-8,70,7);cx.fill();shade(x+4,y,w-8,70,7,.22);
  cx.strokeStyle='rgba(13,21,48,.3)';cx.lineWidth=2;for(let i=1;i<9;i++){cx.beginPath();cx.moveTo(x+4+i*(w-8)/9,y+14);cx.lineTo(x+4+i*(w-8)/9,y+66);cx.stroke()}
  cx.fillStyle='#b4c2dc';[[x+9,y+16],[x+w-9,y+16],[x+9,y+62],[x+w-9,y+62]].forEach(([a,b])=>ci(a,b,1.8,'#b4c2dc'));
  stripes(x+4,y,w-8,11,7,'#f5b942','#16223f',10);
  cx.fillStyle='#f5b942';cx.beginPath();cx.moveTo(o.x,y+22);cx.lineTo(o.x+17,y+53);cx.lineTo(o.x-17,y+53);cx.closePath();cx.fill();cx.strokeStyle='#16223f';cx.lineWidth=2;cx.stroke();cx.fillStyle='#16223f';rr(o.x-2.2,y+32,4.4,13,2);cx.fill();ci(o.x,y+49,2.6,'#16223f');
  cx.fillStyle='#d94a5a';rr(x+10,y+66,w-20,26,9);cx.fill();shade(x+10,y+66,w-20,26,9,.2);
  cx.fillStyle='#232d47';rr(x+4,y+74,6,8,2);cx.fill();rr(x+w-10,y+74,6,8,2);cx.fill();
  cx.fillStyle='#0d1530';rr(x+17,y+76,w-34,9,3);cx.fill();cx.fillStyle='rgba(130,200,255,.3)';rr(x+20,y+77,16,3,1.5);cx.fill();
  cx.fillStyle=bl?'#f2677a':'#6ea8ff';rr(x+32,y+68,w-64,4,2);cx.fill();ci(x+22,y+89,3.5,'#fff3c4');ci(x+w-22,y+89,3.5,'#fff3c4')},
 rock:(x,y,w,h,o)=>{boulder(x+w*.4,y+h*.45,34,o.id);boulder(x+w*.74,y+h*.66,25,o.id+3);boulder(x+w*.26,y+h*.78,20,o.id+7)}};

function drawOb(o){const T=OB[o.type],k=T.k,w=T.dw,h=T.dh,x=o.x-w/2,y=o.y,bl=Math.floor(performance.now()/260+o.id)%2;
 cx.save();cx.translate(o.x,o.y);cx.scale(k,k);cx.translate(-o.x,-o.y);   // Giữ điểm neo cố định khi phóng lớn đối tượng.
 cx.fillStyle='rgba(0,0,0,.32)';if(T.ell){cx.beginPath();cx.ellipse(x+w/2+4,y+h/2+8,w*.47,h*.47,0,0,6.3)}else rr(x+4,y+8,w,h,10);cx.fill();
 OBJ[o.type](x,y,w,h,o,bl);
 if(o.hit>0){cx.fillStyle='rgba(255,255,255,.5)';if(T.ell){cx.beginPath();cx.ellipse(x+w/2,y+h/2,w*.46,h*.46,0,0,6.3)}else rr(x,y,w,h,10);cx.fill()}
 cx.restore();
 const n=o.max/40,pw=30,tw=n*pw+(n-1)*4,top=-o.w/2-12,lt=isLight();
 cx.save();cx.translate(o.x,o.y+o.h/2);cx.rotate(-Math.PI/2);   // Xoay lại nhãn để chữ luôn nằm ngang trong thế giới đã xoay.
 for(let i=0;i<n;i++){cx.fillStyle=o.hp>i*40?(lt?'#dc2626':'#f2677a'):(lt?'rgba(148,163,184,.38)':'rgba(255,255,255,.15)');rr(-tw/2+i*(pw+4),top,pw,7,3.5);cx.fill()}
 cx.font="700 13px 'Be Vietnam Pro',sans-serif";cx.textAlign='center';
 const lbl=`${T.n} · ${o.hp} HP`;
 if(lt){const lw=cx.measureText(lbl).width;cx.fillStyle='rgba(255,255,255,.92)';cx.strokeStyle='#cbd5e1';cx.lineWidth=1.2;rr(-lw/2-8,top-23,lw+16,19,6);cx.fill();cx.stroke();cx.fillStyle='#0f172a';cx.fillText(lbl,0,top-9)}
 else{cx.fillStyle='#e8eefc';cx.fillText(lbl,0,top-9)}
 cx.restore()}

function scenery(sc){const span=H+240,lt=isLight();for(let i=0;i<24;i++){const x=i%2===0?20:780,y=((i*167+sc)%span)-120,k=i%3;
  if(k===0){ci(x,y,13,lt?'rgba(245,158,11,.15)':'rgba(245,185,66,.08)');ci(x,y,4.5,'#f59e0b')}
  else if(k===1){ci(x,y,9,lt?'#86efac':'#1b3a52');ci(x-3,y-3,4,lt?'#22c55e':'#25506b')}
  else{cx.fillStyle=lt?'#ffffff':'#e8eefc';rr(x-4,y-8,8,16,2);cx.fill();cx.fillStyle='#ef4444';cx.fillRect(x-4,y-3,8,5)}}}
const PATCH=Array.from({length:46},(_,i)=>[40+rs(i,1)*660,rs(i,2)*2600,18+rs(i,3)*60,10+rs(i,4)*30,rs(i,5)]);
function drawRoad(){const sc=S.scroll,lt=isLight();cx.fillStyle=lt?'#dbe4f0':'#080e22';cx.fillRect(0,0,W,H);cx.fillStyle=lt?'#eef2f8':'#15203f';cx.fillRect(40,0,720,H);
 for(let i=0;i<5;i++){cx.fillStyle=lt?(i%2?'#f8fafc':'#edf2f9'):(i%2?'rgba(255,255,255,.018)':'rgba(110,168,255,.03)');cx.fillRect(40+i*144,0,144,H)}
 for(const q of PATCH){const y=(q[1]+sc)%2600-100;if(y>H)continue;cx.fillStyle=lt?(q[4]>.5?'rgba(255,255,255,.55)':'rgba(148,163,184,.16)'):(q[4]>.5?'rgba(255,255,255,.025)':'rgba(0,0,0,.12)');rr(q[0],y,q[2],q[3],6);cx.fill()}
 cx.strokeStyle=lt?'rgba(100,116,139,.18)':'rgba(0,0,0,.3)';cx.lineWidth=2;cx.lineJoin='round';cx.beginPath();for(let i=0;i<12;i++){const x=60+rs(i,7)*680,y=((rs(i,8)*2200+sc)%2200)-80;cx.moveTo(x,y);cx.lineTo(x+16,y+10);cx.lineTo(x+10,y+24);cx.lineTo(x+30,y+34)}cx.stroke();
 for(let y=-40+(sc%40);y<H+40;y+=40){const a=Math.round((y+40)/40)%2;[28,762].forEach(x=>{cx.fillStyle=lt?(a?'#94a3b8':'#cbd5e1'):(a?'#3d5190':'#26365e');cx.fillRect(x,y,10,20)})}
 cx.fillStyle=lt?'rgba(100,116,139,.5)':'rgba(232,238,252,.4)';cx.fillRect(44,0,3,H);cx.fillRect(753,0,3,H);
 cx.fillStyle=lt?'rgba(100,116,139,.45)':'rgba(180,195,230,.38)';for(let i=1;i<5;i++)for(let y=-60+(sc%60);y<H+60;y+=60)cx.fillRect(40+i*144-2,y,4,34);
 scenery(sc);
 cx.strokeStyle=lt?'rgba(100,116,139,.14)':'rgba(232,238,252,.07)';cx.lineWidth=2;cx.beginPath();for(let i=0;i<16;i++){const x=48+rs(i,3)*704,len=60+rs(i,4)*90,y=((rs(i,5)*(H+300)+sc*1.7)%(H+300))-150;cx.moveTo(x,y-len);cx.lineTo(x,y)}cx.stroke()}
function drawWorld(){const lt=isLight();cx.save();if(S.shake>0&&!RM)cx.translate((Math.random()-.5)*S.shake*22,(Math.random()-.5)*S.shake*22);
 drawRoad();
 const fy=CAR.top-(S.total-S.dist)*(S.spd/PXM);if(S.st!=='menu'&&fy>-30){for(let i=0;i<60;i++)for(let j=0;j<2;j++){cx.fillStyle=(i+j)%2?(lt?'#334155':'#15203f'):(lt?'#ffffff':'#e8eefc');cx.fillRect(40+i*12,fy+j*12,12,12)}cx.fillStyle=lt?'#64748b':'#8a9bc4';cx.fillRect(30,fy-6,10,30);cx.fillRect(760,fy-6,10,30)}
 S.ob.forEach(drawOb);
 if(S.st==='playing'){const c=S.car,tg=S.ob.filter(o=>o.lane===c.lane&&o.state==='active'&&o.y<CAR.top&&o.y+o.h>=CAR.top-RANGE).sort((a,b)=>b.y-a.y)[0];
  if(tg){const x0=tg.x-tg.w/2-8,x1=tg.x+tg.w/2+8,y0=tg.y-8,y1=tg.y+tg.h+8,m=16;cx.strokeStyle=`rgba(220,38,38,${.65+.35*Math.sin(performance.now()/90)})`;cx.lineWidth=3;cx.lineCap='round';cx.beginPath();
   for(const[px,py,dx,dy]of[[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){cx.moveTo(px+dx*m,py);cx.lineTo(px,py);cx.lineTo(px,py+dy*m)}cx.stroke()}}
 for(const b of S.beams){const p=1-b.t/.16,h=Math.min(1,p*2.5),tl=Math.max(0,h-.4),X=k=>b.x+(b.tx-b.x)*k,Y=k=>b.y+(b.ty-b.y)*k,gr=cx.createLinearGradient(X(tl),Y(tl),X(h),Y(h));gr.addColorStop(0,'rgba(245,158,11,0)');gr.addColorStop(1,lt?'#d97706':'#fff3c4');cx.strokeStyle=gr;cx.lineWidth=5;cx.lineCap='round';cx.beginPath();cx.moveTo(X(tl),Y(tl));cx.lineTo(X(h),Y(h));cx.stroke();if(p>.4){cx.strokeStyle=`rgba(245,158,11,${1-p})`;cx.lineWidth=3;cx.beginPath();cx.arc(b.tx,b.ty,(p-.4)*70,0,6.3);cx.stroke()}}
 drawCar();
 for(const p of S.ps){cx.globalAlpha=Math.max(0,p.t*2);cx.fillStyle=p.c;cx.fillRect(p.x-2,p.y-2,4,4)}cx.globalAlpha=1;
 cx.font="800 15px 'Be Vietnam Pro',sans-serif";cx.textAlign='center';for(const f of S.fl){cx.globalAlpha=Math.min(1,f.t*1.5);cx.fillStyle=f.c;cx.save();cx.translate(f.x-(1-f.t)*40,f.y);cx.rotate(-Math.PI/2);if(lt){cx.strokeStyle='rgba(255,255,255,.9)';cx.lineWidth=3;cx.strokeText(f.s,0,0)}cx.fillText(f.s,0,0);cx.restore()}cx.globalAlpha=1;
 cx.restore();
 if(S.flash>0){cx.fillStyle=`rgba(242,103,122,${S.flash*.22})`;cx.fillRect(0,0,W,H)}
 if(S.st==='ready'){cx.fillStyle=lt?'rgba(248,250,252,.84)':'rgba(13,21,48,.55)';cx.fillRect(0,0,W,H);cx.save();cx.translate(W/2,H/2);cx.rotate(-Math.PI/2);cx.scale(1+(S.cd%1)*.25,1+(S.cd%1)*.25);cx.fillStyle=lt?'#0f172a':'#e8eefc';cx.textAlign='center';cx.font="800 120px 'Be Vietnam Pro',sans-serif";cx.fillText(Math.ceil(S.cd),0,30);cx.font="700 20px 'Be Vietnam Pro',sans-serif";cx.fillStyle=lt?'#475569':'#8a9bc4';cx.fillText('Gõ lệnh rồi nhấn Enter',0,70);cx.restore()}}
const cv=$('cv'),mainCx=cv.getContext('2d'),mc=$('mbg'),mx=mc.getContext('2d');let cx=mainCx;
function render(c,el){cx=c;const k=el.height/W;c.setTransform(0,k,-k,0,H*k,0);drawWorld();c.setTransform(1,0,0,1,0,0);cx=mainCx}
function fx(dt){S.dust=(S.dust||0)-dt;if(S.dust<=0&&(S.st==='playing'||S.st==='ready'||S.st==='menu')){S.dust=.04;const c=S.car;S.ps.push({x:c.x+(R()-.5)*70,y:CAR.top+CAR.h+2,vx:(R()-.5)*16,vy:70+R()*90,t:.45,c:'#8a9bc4'})}
 S.beams.forEach(b=>b.t-=dt);S.beams=S.beams.filter(b=>b.t>0);S.ps.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt});S.ps=S.ps.filter(p=>p.t>0);S.fl.forEach(f=>f.t-=dt);S.fl=S.fl.filter(f=>f.t>0);
 S.car.x+=(LX[S.car.lane]-S.car.x)*Math.min(1,dt*14);S.car.rec=Math.max(0,S.car.rec-dt*6);S.shake=Math.max(0,S.shake-dt);S.flash=Math.max(0,S.flash-dt*1.2);S.hurt=Math.max(0,S.hurt-dt)}
function resize(){const st=$('stage'),vw=st.clientWidth,vh=st.clientHeight,d=devicePixelRatio||1;if(!vw||!vh)return;cv.width=vw*d;cv.height=vh*d;setGeo(vw,vh)}
__on(window,'resize',resize);

let aiT=0,aiL=0;
function menuScene(dt){const vw=mc.clientWidth,vh=mc.clientHeight,d=devicePixelRatio||1;if(!vw||!vh)return;
 if(mc.width!==Math.round(vw*d)||mc.height!==Math.round(vh*d)){mc.width=Math.round(vw*d);mc.height=Math.round(vh*d)}
 setGeo(vw,vh);if(!S||S.st!=='menu')S=mkState(sel.diff,3,'menu');
 S.spd=190*SPDK;S.total=1e9;S.car.hp=100;S.dk=sel.diff;
 aiT-=dt;if(aiT<=0){aiT=.28;const c=S.car;if(S.ob.some(o=>o.lane===c.lane&&o.y<CAR.top&&o.y+o.h>=CAR.top-RANGE))q.push('ATTACK')}
 aiL-=dt;if(aiL<=0){aiL=2+R()*2;q.push(R()<.5?'UP':'DOWN')}
 update(dt);fx(dt);S.shake=0;S.flash=0;S.hurt=0;render(mx,mc)}

function hud(){const c=S.car,hp=c.hp,box=$('hpbox');$('hpf').style.width=hp+'%';$('hpn').textContent=hp;
 if(hp<hud.h){box.classList.remove('hit');void box.offsetWidth;box.classList.add('hit')}hud.h=hp;
 box.classList.toggle('mid',hp<=50&&hp>25);box.classList.toggle('low',hp<=25);
 const pc=Math.min(100,S.dist/S.total*100);$('pf').style.width=pc+'%';$('pfn').textContent=Math.floor(pc)+'%';
 $('score').textContent=S.score.toLocaleString('vi-VN');$('shs').textContent=c.sh>0?(c.sh/1000).toFixed(1)+' giây':'Chưa bật';$('shs').style.color=c.sh>0?'var(--blue)':''}
hud.h=100;
function loop(ts){__raf(loop);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(!$('menu').hidden){menuScene(dt);return}
 if(!S||$('game').hidden)return;
 if(S.st==='ready'){S.scroll+=S.spd*dt;S.cd-=dt;if(S.cd<=0){S.st='playing';msg('Xuất phát!','good');tone(740,.2)}}
 else if(S.st==='playing')update(dt);
 if(S.st!=='paused')fx(dt);
 render(mainCx,cv);hud()}

const inp=$('inp');
function renderMenu(){$('dh').textContent=DIFF[sel.diff].hint;
 for(const b of root.querySelectorAll('#diff button'))b.setAttribute('aria-pressed',b.dataset.d===sel.diff);
 $('lv').innerHTML=LEVELS.map((l,i)=>`<button data-i="${i}" aria-pressed="${i===sel.lvl}" aria-label="Màn ${i+1}: ${l.name}">${i+1}</button>`).join('');
 const l=LEVELS[sel.lvl],b=ld(`ts3:${sel.diff}:${sel.lvl}`);
 const duration=l.duration+DIFF[sel.diff].durationBonus,avgGap=2.4*DIFF[sel.diff].gap*l.gap*1.05,estimatedWaves=Math.max(0,Math.floor((duration-4.5)/avgGap)),waves=Math.max(MIN_WAVES[sel.diff],Math.floor(estimatedWaves/WAVES_PER_ROUND)*WAVES_PER_ROUND);
 $('ln').innerHTML=`<b>Màn ${sel.lvl+1}: ${l.name}</b><span>${l.desc}</span><span>Đường khoảng ${duration} giây · ${waves} đợt vật cản${sel.diff==='easy'&&sel.lvl===0?'':' dự kiến'}</span>`;
 $('lt').innerHTML=l.pool.map(p=>p[0]).map(t=>`<span><i style="background:${OB[t].col}"></i>${OB[t].n}</span>`).join('');
 $('bs2').textContent=b?'Kỷ lục: '+b.toLocaleString('vi-VN')+' điểm':'Chưa có kỷ lục'}
$('lv').onclick=e=>{const b=e.target.closest('button');if(b){sel.lvl=+b.dataset.i;renderMenu()}};
$('diff').onclick=e=>{if(e.target.dataset.d){sel.diff=e.target.dataset.d;renderMenu()}};
$('rulesb').onclick=()=>{$('rules').hidden=false;$('rclose').focus()};$('rclose').onclick=()=>{$('rules').hidden=true};
$('go').onclick=start;$('again').onclick=start;$('home').onclick=toMenu;$('tomenu').onclick=toMenu;$('resume').onclick=resume;$('bx').onclick=toMenu;
$('next').onclick=()=>{sel.lvl++;start()};
$('bp').onclick=()=>S&&S.st==='paused'?resume():pause();
$('bs').onclick=e=>{muted=!muted;e.currentTarget.setAttribute('aria-pressed',!muted)};
root.querySelectorAll('.cmds2 button').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>act(b.dataset.a)});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){if(e.isComposing||e.keyCode===229)return;e.preventDefault();submit()}});
__on(window,'keydown',e=>{if(e.key==='Escape'){$('rules').hidden=true;S&&S.st==='paused'?resume():pause()}});
inp.addEventListener('input',()=>inp.classList.remove('err'));
inp.addEventListener('blur',()=>{if(S&&(S.st==='playing'||S.st==='ready'))__tmo(()=>inp.focus(),0)});
function submit(){if(!S||S.st!=='playing'||!inp.value.trim())return;if(run(inp.value))inp.value='';else{inp.classList.add('err');__tmo(()=>inp.classList.remove('err'),400)}}
__on(document,'visibilitychange',()=>{if(document.hidden)pause()});
S=mkState(sel.diff,sel.lvl,'menu');renderMenu();__raf(loop);


  function finish(win){finish0(win);try{const tot=S.ok+S.bad;__hooks.onResult({game:'TYPING_SURVIVAL',stage:sel.lvl+1,difficulty:sel.diff.toUpperCase(),score:S.score,accuracy:tot?Math.round(S.ok/tot*100):100,won:!!win})}catch(e){}}
  (root.host as any).__gv={state:()=>(typeof S!=='undefined'?S:null)};
  return ()=>{__dead=true;__cleanups.forEach((f)=>f());__tm.forEach((id)=>clearTimeout(id));try{if(typeof AC!=='undefined'&&AC)AC.close()}catch(e){}delete (root.host as any).__gv};

}
