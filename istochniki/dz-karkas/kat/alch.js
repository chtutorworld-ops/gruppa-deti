/* Алхимия иероглифов — ключ (смысл) + часть-подсказка к звучанию → новый иероглиф. */
(function(){
  const HZX = {};
  KAT.HZ = KAT.HZ || {};
  for (const c in HZX) if (!KAT.HZ[c]) KAT.HZ[c] = HZX[c];

  // ключи на полке: цвет на тёмном фоне, число черт ключа (он пишется первым)
  let KEYS = {
    '又':{name:'рука', mean:'рука, ладонь', c:'#F6B39C', n:2},
    '氵':{name:'вода', mean:'вода', c:'#BE98FF', n:3},
    '口':{name:'рот', mean:'рот, речь', c:'#9BEFE6', n:3},
    '讠':{name:'речь', mean:'речь, слово', c:'#E4608C', n:2},
    '女':{name:'женщина', mean:'женщина', c:'#FFD36E', n:3},
    '亻':{name:'человек', mean:'человек', c:'#5FB2F2', n:2},
  };

  const REST = '#F4EDE2';
  // ДЗ 16 (Дарья 15.12): 几 «столик» + 又 «рука» = 殳 «оружие»; 氵 + 殳 = 没; 口 + 禾 = 和. В 有 ключ «рука» не берём (вариант).
  let SETS = [
    {part:'几', py:'jī', ru:'столик', note:'几 — ключ «столик». Добавь 又 «рука, ладонь»: столик + рука = 殳 shū, ключ «оружие».',
      makes:[{k:'又', ch:'殳', py:'shū', ru:'оружие (ключ)', rs:[2,3], extra:'殳 сам тоже ключ — он живёт в 没.'}]},
    {part:'殳', py:'shū', ru:'оружие', note:'殳 «оружие» = 几 + 又. Добавь ключ 氵 «вода»: вещь ушла под воду — нет.',
      makes:[{k:'氵', ch:'没', py:'méi', ru:'нет (没有)', extra:'我没有姐姐。 — У меня нет старшей сестры.'}]},
    {part:'禾', py:'hé', ru:'колос', note:'禾 hé «колос» подсказывает звучание: hé. Ключ 口 «рот»: голоса звучат вместе — «и».',
      makes:[{k:'口', ch:'和', py:'hé', ru:'и', rs:[5,6,7], extra:'哥哥和弟弟 — старший брат и младший брат.'}]},
    {part:'隹', py:'zhuī', ru:'короткохвостая птица', note:'隹 zhuī — тоже ключ, «короткохвостая птица». В 谁 он подсказывает звучание, а 讠 «речь» — смысл: «кто?» спрашиваем словами.',
      makes:[{k:'讠', ch:'谁', py:'shéi', ru:'кто?', extra:'他是谁？ — Кто он?'}]},
    {part:'且', py:'qiě', ru:'подставка', note:'且 qiě подсказывает звучание: qiě — jiě. Ключ 女 «женщина»: сестра — девочка.',
      makes:[{k:'女', ch:'姐', py:'jiě', ru:'старшая сестра', extra:'她是我姐姐。 — Она моя старшая сестра.'}]},
    {part:'未', py:'wèi', ru:'ещё не', note:'未 wèi = 木 «дерево» + черта: ветки ещё не выросли. wèi подсказывает звучание mèi.',
      makes:[{k:'女', ch:'妹', py:'mèi', ru:'младшая сестра', extra:'她是我妹妹。 — Она моя младшая сестра.'}]},
  ];

  let TOTAL = SETS.reduce((a, s) => a + s.makes.length, 0);
  const CX = 640, CY = 468;            // центр поверхности зелья

  const hzColored = (ch, size, keyC, rs, cls = '') => {
    const d = KAT.HZ[ch];
    if (!d) return `<span class="al-fb" style="font-size:${size * .86}px">${ch}</span>`;
    const set = new Set(rs);
    let kp = '', rp = '';
    d.s.forEach((p, i) => { if (set.has(i)) kp += `<path d="${p}"/>`; else rp += `<path d="${p}"/>`; });
    return `<svg class="${cls}" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${ch}"><g transform="translate(0,900) scale(1,-1)"><g class="kp" fill="${keyC}">${kp}</g><g class="rp" fill="${REST}">${rp}</g></g></svg>`;
  };
  const keyStrokes = m => m.rs || [...Array(KEYS[m.k].n).keys()];

  const NOISE = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .8  0 0 0 0 1  0 0 0 .55 0"/></filter><rect width="240" height="240" filter="url(#n)"/></svg>`;
  // астролябия за тиглем
  const ASTRO = (() => {
    let t = '';
    for (let i = 0; i < 72; i++) { const a = i * 5 * Math.PI / 180, r1 = i % 6 ? 226 : 214, r2 = 234; t += `<line x1="${250 + r1 * Math.cos(a)}" y1="${250 + r1 * Math.sin(a)}" x2="${250 + r2 * Math.cos(a)}" y2="${250 + r2 * Math.sin(a)}"/>`; }
    let s = '';
    for (let i = 0; i < 12; i++) { const a = (i * 30 + 15) * Math.PI / 180; s += `<circle cx="${250 + 196 * Math.cos(a)}" cy="${250 + 196 * Math.sin(a)}" r="${i % 3 ? 2.2 : 4}"/>`; }
    return `<svg viewBox="0 0 500 500" width="500" height="500"><g fill="none" stroke="rgba(214,200,176,.28)" stroke-width="1.2">
      <circle cx="250" cy="250" r="238"/><circle cx="250" cy="250" r="208"/><circle cx="250" cy="250" r="150" stroke-dasharray="2 7"/><circle cx="250" cy="250" r="96"/>
      <ellipse cx="250" cy="250" rx="238" ry="92" transform="rotate(24 250 250)"/><ellipse cx="250" cy="250" rx="238" ry="92" transform="rotate(-24 250 250)"/>
      <path d="M250 12v476M12 250h476"/>${t}</g><g fill="rgba(214,200,176,.45)">${s}</g></svg>`;
  })();
  const CRUCIBLE = `<svg viewBox="0 0 400 260" width="400" height="260">
    <defs>
      <linearGradient id="alBr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E5242"/><stop offset=".22" stop-color="#C9B697"/><stop offset=".4" stop-color="#EFE3CC"/><stop offset=".62" stop-color="#A89478"/><stop offset="1" stop-color="#4A4034"/></linearGradient>
      <linearGradient id="alBr2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3E9D6"/><stop offset=".5" stop-color="#B8A485"/><stop offset="1" stop-color="#6B5D4B"/></linearGradient>
      <radialGradient id="alLq" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="var(--lq1)"/><stop offset=".7" stop-color="var(--lq2)"/><stop offset="1" stop-color="#0C1030"/></radialGradient>
      <radialGradient id="alIn" cx=".5" cy=".2" r=".9"><stop offset="0" stop-color="#1B1F3D"/><stop offset="1" stop-color="#07091C"/></radialGradient>
    </defs>
    <path d="M86 214 L70 252 M314 214 L330 252 M200 232 L200 258" stroke="#8E7C63" stroke-width="10" stroke-linecap="round"/>
    <path d="M58 60 C58 150 110 232 200 232 C290 232 342 150 342 60 Z" fill="url(#alBr)"/>
    <path d="M70 88 C84 160 128 214 200 218" fill="none" stroke="rgba(255,248,232,.35)" stroke-width="5" stroke-linecap="round"/>
    <path d="M62 118 C120 136 280 136 338 118" fill="none" stroke="rgba(60,50,38,.45)" stroke-width="3"/>
    <path d="M62 122 C120 140 280 140 338 122" fill="none" stroke="rgba(255,244,222,.3)" stroke-width="1.5"/>
    <g fill="none" stroke="rgba(60,50,38,.4)" stroke-width="2"><circle cx="200" cy="176" r="18"/><path d="M200 158v36M182 176h36"/></g>
    <ellipse cx="200" cy="60" rx="152" ry="36" fill="url(#alBr2)"/>
    <ellipse cx="200" cy="60" rx="140" ry="30" fill="url(#alIn)"/>
    <ellipse class="al-lq" cx="200" cy="66" rx="134" ry="25" fill="url(#alLq)"/>
    <ellipse cx="200" cy="60" rx="146" ry="33" fill="none" stroke="rgba(255,248,232,.5)" stroke-width="1.5"/>
  </svg>`;
  const flaskSVG = (k, i) => {
    const c = KEYS[k].c;
    return `<svg viewBox="0 0 84 108" width="84" height="108"><defs>
      <clipPath id="alFc${i}"><circle cx="42" cy="70" r="31"/><rect x="36" y="30" width="12" height="20"/></clipPath>
      <linearGradient id="alFl${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity=".45"/></linearGradient></defs>
      <rect x="31" y="2" width="22" height="11" rx="3" fill="#B7A385"/><rect x="31" y="2" width="22" height="4" rx="2" fill="#E8DCC4"/>
      <g clip-path="url(#alFc${i})"><rect x="0" y="60" width="84" height="50" fill="url(#alFl${i})"/><ellipse cx="42" cy="60" rx="31" ry="4" fill="${c}" opacity=".9"/></g>
      <path d="M35 12h14v22c17 4 28 19 28 36a35 35 0 1 1-70 0c0-17 11-32 28-36z" fill="rgba(210,225,255,.08)" stroke="rgba(230,238,255,.55)" stroke-width="2"/>
      <path d="M17 58c3-9 9-15 16-18" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linecap="round"/>
      <circle cx="58" cy="88" r="3" fill="rgba(255,255,255,.35)"/></svg>`;
  };
  const SPK = `<svg width="16" height="16" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  const BOOK = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 5.5C5.5 4 9 4 12 6c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/></svg>`;

  const css = `
.g-alchemy{background:#0B1030;color:#EEE8DC;font-family:var(--sans);user-select:none;-webkit-user-select:none;touch-action:none}
.g-alchemy .al-bg{position:absolute;inset:0;background:radial-gradient(60% 70% at 50% 62%,#243170 0%,#161E4E 42%,#0B1030 78%,#070A20 100%)}
.g-alchemy .al-noise{position:absolute;inset:0;opacity:.13;mix-blend-mode:overlay;background-image:var(--al-noise);pointer-events:none}
.g-alchemy .al-vig{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 180px 40px rgba(3,4,16,.75)}
.g-alchemy .al-frame{position:absolute;inset:12px;border:1px solid rgba(214,200,176,.22);border-radius:18px;pointer-events:none}
.g-alchemy .al-frame::before,.g-alchemy .al-frame::after{content:'';position:absolute;width:44px;height:44px;border:2px solid rgba(214,200,176,.45);pointer-events:none}
.g-alchemy .al-frame::before{left:-2px;top:-2px;border-right:0;border-bottom:0;border-radius:18px 0 0 0}
.g-alchemy .al-frame::after{right:-2px;bottom:-2px;border-left:0;border-top:0;border-radius:0 0 18px 0}
.g-alchemy .al-astro{position:absolute;left:${CX - 250}px;top:${CY - 330}px;width:500px;height:500px;opacity:.75;animation:alSpin 160s linear infinite;pointer-events:none}
@keyframes alSpin{to{transform:rotate(360deg)}}
.g-alchemy .al-top{position:absolute;left:34px;right:34px;top:26px;height:46px;display:flex;align-items:center;gap:18px;z-index:6}
.g-alchemy .al-title{font-family:var(--serif);font-weight:600;font-size:25px;color:#F2EADB;letter-spacing:.2px;white-space:nowrap}
.g-alchemy .al-title small{display:block;font:700 10.5px var(--sans);letter-spacing:2.6px;text-transform:uppercase;color:#9FD9D2;margin-bottom:2px}
.g-alchemy .al-sets{display:flex;gap:9px;margin:0 auto}
.g-alchemy .al-set{width:38px;height:38px;border-radius:50%;border:1.5px solid rgba(214,200,176,.35);background:rgba(255,255,255,.04);color:rgba(238,232,220,.55);font:22px/35px var(--han);text-align:center;cursor:pointer;transition:all .35s var(--ease-out);position:relative;padding:0}
.g-alchemy .al-set:hover{border-color:rgba(214,200,176,.8);color:#fff}
.g-alchemy .al-set.cur{border-color:#E9DDC6;color:#fff;background:radial-gradient(circle,rgba(155,239,230,.28),rgba(155,239,230,.04));box-shadow:0 0 18px rgba(155,239,230,.35);transform:scale(1.12)}
.g-alchemy .al-set.done{color:#0E1438;background:linear-gradient(160deg,#F1E6D1,#BFAA89);border-color:#F1E6D1}
.g-alchemy .al-set.done::after{content:'';position:absolute;right:-3px;bottom:-3px;width:14px;height:14px;border-radius:50%;background:#2FCBB8 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 8.5l2.6 2.5L12 5.5' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/100%;box-shadow:0 0 0 2px #0E1438}
.g-alchemy .al-bookbtn{display:flex;align-items:center;gap:10px;height:44px;padding:0 18px 0 14px;border-radius:40px;border:1.5px solid rgba(214,200,176,.45);background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02));color:#F2EADB;font:700 14.5px var(--sans);cursor:pointer;transition:all .25s;white-space:nowrap}
.g-alchemy .al-bookbtn:hover{border-color:#E9DDC6;background:rgba(255,255,255,.1)}
.g-alchemy .al-bookbtn b{font-weight:800;color:#9BEFE6;margin-left:2px}
.g-alchemy .al-bookbtn.bump{animation:alBump .6s cubic-bezier(.3,1.8,.5,1)}
@keyframes alBump{40%{transform:scale(1.14);box-shadow:0 0 26px rgba(155,239,230,.55)}}
.g-alchemy .al-panel{position:absolute;top:92px;bottom:30px;border-radius:22px;background:linear-gradient(180deg,rgba(28,36,86,.78),rgba(14,19,52,.82));box-shadow:0 0 0 1px rgba(214,200,176,.28),inset 0 1px 0 rgba(255,255,255,.08),0 24px 50px rgba(0,0,0,.4);z-index:3}
.g-alchemy .al-panel::before{content:'';position:absolute;inset:7px;border-radius:16px;border:1px solid rgba(214,200,176,.14);pointer-events:none}
.g-alchemy .al-cap{position:absolute;left:0;right:0;top:20px;text-align:center;font:800 11px var(--sans);letter-spacing:2.6px;text-transform:uppercase;color:#D6C8B0}
.g-alchemy .al-sub{position:absolute;left:0;right:0;top:38px;text-align:center;font-size:13.5px;color:rgba(238,232,220,.6);font-weight:500}
.g-alchemy .al-shelf{left:34px;width:300px}
.g-alchemy .al-grid{position:absolute;left:14px;right:14px;top:70px;display:grid;grid-template-columns:repeat(3,1fr);row-gap:8px}
.g-alchemy .al-row{grid-column:1/-1;height:10px;margin:-14px 6px 4px;border-radius:3px;background:linear-gradient(180deg,#D8C8AA,#8A7760);box-shadow:0 5px 10px rgba(0,0,0,.45)}
.g-alchemy .al-fl{position:relative;height:150px;display:flex;flex-direction:column;align-items:center;cursor:grab;transition:transform .3s var(--ease-out),opacity .3s}
.g-alchemy .al-fl:hover{transform:translateY(-5px)}
.g-alchemy .al-fl svg{filter:drop-shadow(0 8px 10px rgba(0,0,0,.45))}
.g-alchemy .al-fl .gl{position:absolute;left:0;right:0;top:48px;text-align:center;font:40px/1 var(--han);color:#fff;text-shadow:0 0 12px var(--c),0 0 3px var(--c),0 2px 3px rgba(0,0,0,.5);pointer-events:none}
.g-alchemy .al-fl .nm{font-size:13px;font-weight:700;color:rgba(238,232,220,.78);margin-top:4px;letter-spacing:.2px}
.g-alchemy .al-fl.lift{opacity:.28;transform:scale(.94)}
.g-alchemy .al-fl.hint::before{content:'';position:absolute;left:50%;top:62px;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;box-shadow:0 0 0 2px var(--c),0 0 30px var(--c);animation:alHint 1.1s ease-in-out infinite;pointer-events:none}
@keyframes alHint{50%{transform:scale(1.14);opacity:.4}}
.g-alchemy .al-part{right:34px;width:300px}
.g-alchemy .al-med{position:absolute;left:50%;top:68px;width:176px;height:176px;margin-left:-88px;border-radius:50%;background:radial-gradient(circle at 50% 38%,rgba(255,255,255,.12),rgba(255,255,255,.02) 62%),#131A45;box-shadow:0 0 0 3px #CDBB9C,0 0 0 7px rgba(205,187,156,.18),0 0 40px rgba(167,198,255,.2),inset 0 -12px 30px rgba(0,0,0,.4);display:grid;place-items:center;cursor:pointer}
.g-alchemy .al-med .gl{font:118px/1 var(--han);color:${REST};text-shadow:0 0 22px rgba(244,237,226,.35);margin-top:-6px}
.g-alchemy .al-med.swap{animation:alSwap .7s var(--ease-out)}
@keyframes alSwap{0%{transform:scale(.6) rotate(-20deg);opacity:0}}
.g-alchemy .al-ppy{position:absolute;left:0;right:0;top:256px;text-align:center;font-family:var(--serif);font-style:italic;font-weight:600;font-size:30px;color:#C9DCFF}
.g-alchemy .al-pru{position:absolute;left:0;right:0;top:298px;text-align:center;font-size:15px;color:rgba(238,232,220,.72);font-weight:600}
.g-alchemy .al-div{position:absolute;left:34px;right:34px;top:336px;height:1px;background:linear-gradient(90deg,transparent,rgba(214,200,176,.45),transparent)}
.g-alchemy .al-fcap{position:absolute;left:28px;right:28px;top:352px;display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:rgba(238,232,220,.75)}
.g-alchemy .al-fcap b{color:#9BEFE6;font-weight:800}
.g-alchemy .al-slots{position:absolute;left:22px;right:22px;top:382px;display:flex;justify-content:center;gap:10px}
.g-alchemy .al-slot{width:80px;height:104px;border-radius:14px;border:1.5px dashed rgba(214,200,176,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:rgba(214,200,176,.4);font:600 30px var(--serif)}
.g-alchemy .al-slot.on{border:1.5px solid rgba(214,200,176,.55);background:radial-gradient(circle at 50% 30%,rgba(155,239,230,.14),rgba(255,255,255,.03));animation:alSlot .6s cubic-bezier(.3,1.7,.5,1)}
@keyframes alSlot{0%{transform:scale(.5);opacity:0}}
.g-alchemy .al-slot .py{font:italic 700 14px var(--sans);color:#C9DCFF}
.g-alchemy .al-slot svg{display:block}
.g-alchemy .al-pnote{position:absolute;left:26px;right:26px;top:494px;text-align:center;font-size:12.5px;line-height:1.4;color:rgba(214,200,176,.75);font-weight:600}
.g-alchemy .al-hintbtn{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);height:42px;padding:0 22px;border-radius:40px;border:1.5px solid rgba(214,200,176,.4);background:rgba(255,255,255,.05);color:#E9DFCC;font:700 14px var(--sans);cursor:pointer;transition:all .25s;white-space:nowrap}
.g-alchemy .al-hintbtn:hover{background:rgba(255,255,255,.1);border-color:#E9DDC6}
.g-alchemy .al-hintbtn.pulse{animation:alPulse 1.4s ease-in-out infinite}
@keyframes alPulse{50%{box-shadow:0 0 0 6px rgba(155,239,230,.18),0 0 22px rgba(155,239,230,.5);border-color:#9BEFE6}}
.g-alchemy .al-cru{position:absolute;left:${CX - 200}px;top:${CY - 60}px;width:400px;height:260px;z-index:2;--lq1:#7C6BE0;--lq2:#2B2A8C}
.g-alchemy .al-cru .al-lq{transition:opacity .4s}
.g-alchemy .al-glow{position:absolute;left:${CX - 260}px;top:${CY - 150}px;width:520px;height:300px;border-radius:50%;background:radial-gradient(closest-side,var(--gc,rgba(124,107,224,.5)),transparent);opacity:.65;z-index:1;pointer-events:none;transition:opacity .4s,background .4s}
.g-alchemy .al-glow.hot{opacity:1}
.g-alchemy .al-drop{position:absolute;left:${CX - 240}px;width:480px;top:684px;text-align:center;font-size:14px;font-weight:600;color:rgba(214,200,176,.72);z-index:4;transition:opacity .4s}
.g-alchemy canvas.al-fx{position:absolute;left:0;top:0;width:1280px;height:720px;pointer-events:none;z-index:4}
.g-alchemy .al-orb{position:absolute;left:0;top:0;width:78px;height:78px;margin:-39px 0 0 -39px;border-radius:50%;display:grid;place-items:center;font:44px/1 var(--han);color:#fff;background:radial-gradient(circle at 38% 32%,rgba(255,255,255,.55),var(--c) 45%,rgba(20,24,70,.9) 100%);box-shadow:0 0 26px var(--c),0 0 4px #fff inset;text-shadow:0 1px 3px rgba(0,0,0,.4);z-index:20;pointer-events:none}
.g-alchemy .al-orb.part{--c:#B9B2D8}
.g-alchemy .al-res{position:absolute;left:${CX - 290}px;top:94px;width:580px;height:310px;z-index:8;pointer-events:none;opacity:0}
.g-alchemy .al-res.show{pointer-events:auto;opacity:1}
.g-alchemy .al-card{position:absolute;inset:0;border-radius:26px;background:linear-gradient(180deg,rgba(30,38,92,.9),rgba(15,20,56,.94));box-shadow:0 0 0 1.5px rgba(214,200,176,.5),0 0 60px rgba(155,239,230,.18),0 30px 60px rgba(0,0,0,.5);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.g-alchemy .al-res.show .al-card{animation:alRise .8s cubic-bezier(.25,1.4,.45,1)}
@keyframes alRise{0%{transform:translateY(160px) scale(.35);opacity:0}60%{opacity:1}}
.g-alchemy .al-halo{position:absolute;left:26px;top:26px;width:210px;height:210px;border-radius:50%;background:radial-gradient(circle,rgba(155,239,230,.22),rgba(155,239,230,0) 68%);display:grid;place-items:center}
.g-alchemy .al-halo::before{content:'';position:absolute;inset:8px;border-radius:50%;border:1px solid rgba(214,200,176,.3)}
.g-alchemy .al-halo::after{content:'';position:absolute;inset:-2px;border-radius:50%;border:1px dashed rgba(214,200,176,.2);animation:alSpin 40s linear infinite}
.g-alchemy .al-halo svg .kp{filter:drop-shadow(0 0 14px var(--kc))}
.g-alchemy .al-res.show .al-halo svg .kp{animation:alFromL .9s .1s cubic-bezier(.25,1.3,.45,1) both}
.g-alchemy .al-res.show .al-halo svg .rp{animation:alFromR .9s .1s cubic-bezier(.25,1.3,.45,1) both}
@keyframes alFromL{0%{transform:translateX(-260px);opacity:0}}
@keyframes alFromR{0%{transform:translateX(260px);opacity:0}}
.g-alchemy .al-info{position:absolute;left:262px;right:28px;top:36px}
.g-alchemy .al-info .kick{font:800 11px var(--sans);letter-spacing:2.4px;text-transform:uppercase;color:#9BEFE6}
.g-alchemy .al-info .py{font-family:var(--serif);font-style:italic;font-weight:600;font-size:48px;line-height:1.1;color:#fff;margin-top:6px;display:flex;align-items:center;gap:14px}
.g-alchemy .al-info .ru{font-size:19px;font-weight:600;color:rgba(238,232,220,.86);margin-top:4px}
.g-alchemy .al-say{width:38px;height:38px;border-radius:50%;border:1.5px solid rgba(214,200,176,.5);background:rgba(255,255,255,.06);color:#E9DFCC;display:grid;place-items:center;cursor:pointer;transition:all .2s;padding:0}
.g-alchemy .al-say:hover{background:rgba(255,255,255,.14)}
.g-alchemy .al-eq{position:absolute;left:28px;right:28px;top:248px;display:flex;align-items:center;gap:10px}
.g-alchemy .al-chip{height:44px;border-radius:14px;display:flex;align-items:center;gap:9px;padding:0 13px 0 9px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.g-alchemy .al-chip .g{font:28px/1 var(--han)}
.g-alchemy .al-chip .t{display:flex;flex-direction:column;line-height:1.15}
.g-alchemy .al-chip .t i{font-style:normal;font-size:10px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;opacity:.7}
.g-alchemy .al-chip .t span{font-size:14px;font-weight:700;white-space:nowrap}
.g-alchemy .al-op{font:600 22px var(--serif);color:rgba(214,200,176,.7)}
.g-alchemy .al-go{margin-left:auto;height:44px;padding:0 20px;border:0;border-radius:40px;cursor:pointer;font:800 14.5px var(--sans);color:#0E1438;background:linear-gradient(180deg,#F4EADA,#C9B695);box-shadow:0 5px 0 #7F6E57,0 10px 22px rgba(0,0,0,.35);transition:transform .15s,box-shadow .15s;white-space:nowrap}
.g-alchemy .al-go:hover{transform:translateY(-2px)}
.g-alchemy .al-go:active{transform:translateY(4px);box-shadow:0 1px 0 #7F6E57}
.g-alchemy .al-extra{position:absolute;left:262px;right:28px;top:176px;font-size:14px;line-height:1.4;color:rgba(214,200,176,.9);font-weight:600}
.g-alchemy .al-extra .h{font-family:var(--han);font-weight:400;font-size:16px}
.g-alchemy .al-toast{position:absolute;left:${CX - 260}px;width:520px;top:356px;text-align:center;z-index:9;pointer-events:none;opacity:0;transform:translateY(10px);transition:opacity .35s,transform .35s}
.g-alchemy .al-toast.show{opacity:1;transform:none}
.g-alchemy .al-toast span{display:inline-block;padding:12px 22px;border-radius:40px;background:rgba(14,19,52,.86);box-shadow:0 0 0 1px rgba(214,200,176,.35),0 12px 30px rgba(0,0,0,.4);font-size:16px;font-weight:700;color:#EEE8DC}
.g-alchemy .al-over{position:absolute;inset:0;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(70% 80% at 50% 45%,rgba(28,36,90,.9),rgba(6,8,26,.96));backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);transition:opacity .45s}
.g-alchemy .al-over.hide{opacity:0;pointer-events:none}
.g-alchemy .al-over.soft{background:radial-gradient(70% 80% at 50% 45%,rgba(20,26,70,.72),rgba(6,8,26,.86))}
.g-alchemy .al-k{font:800 12.5px var(--sans);letter-spacing:3px;text-transform:uppercase;color:#9BEFE6}
.g-alchemy .al-h{font-family:var(--serif);font-weight:600;font-size:60px;color:#F4EDE2;margin:8px 0 8px;letter-spacing:-.3px;text-align:center}
.g-alchemy .al-p{font-size:18.5px;color:rgba(238,232,220,.8);margin:0 0 30px;text-align:center;max-width:760px;line-height:1.45}
.g-alchemy .al-p b{color:#9BEFE6}
.g-alchemy .al-btn{font:800 20px var(--sans);color:#0E1438;padding:17px 56px;border:0;border-radius:60px;cursor:pointer;background:linear-gradient(180deg,#F6EDDD,#CDB999 70%,#B8A381);box-shadow:0 8px 0 #7A6A54,0 18px 36px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.6);transition:transform .15s,box-shadow .15s}
.g-alchemy .al-btn:hover{transform:translateY(-2px)}
.g-alchemy .al-btn:active{transform:translateY(7px);box-shadow:0 1px 0 #7A6A54,0 8px 18px rgba(0,0,0,.4)}
.g-alchemy .al-btn.ghost{background:transparent;color:#E9DFCC;box-shadow:inset 0 0 0 1.5px rgba(214,200,176,.5);font-size:17px;padding:15px 34px}
.g-alchemy .al-btns{display:flex;gap:16px;align-items:center}
.g-alchemy .al-demo{display:flex;align-items:center;gap:22px;margin:4px 0 34px}
.g-alchemy .al-demo .o{width:96px;height:96px;border-radius:50%;display:grid;place-items:center;font:56px/1 var(--han);color:#fff;background:radial-gradient(circle at 38% 32%,rgba(255,255,255,.5),var(--c) 45%,rgba(20,24,70,.9));box-shadow:0 0 30px var(--c);animation:alFloat 3.2s ease-in-out infinite}
.g-alchemy .al-demo .o:nth-child(3){animation-delay:-1s}
.g-alchemy .al-demo .s{font:600 34px var(--serif);color:rgba(214,200,176,.8)}
.g-alchemy .al-demo .r{display:flex;flex-direction:column;align-items:center;gap:2px}
.g-alchemy .al-demo .r .py{font:italic 700 18px var(--sans);color:#C9DCFF}
@keyframes alFloat{50%{transform:translateY(-9px)}}
.g-alchemy .al-sim{display:flex;gap:18px;margin:12px 0 18px}
.g-alchemy .al-sim .c{width:150px;padding:18px 0 16px;border-radius:22px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(214,200,176,.3);display:flex;flex-direction:column;align-items:center;gap:6px;transition:transform .3s,box-shadow .3s}
.g-alchemy .al-sim .c.lit{transform:translateY(-8px);box-shadow:inset 0 0 0 1.5px #9BEFE6,0 0 34px rgba(155,239,230,.35)}
.g-alchemy .al-sim .c.pt{background:transparent;box-shadow:inset 0 0 0 1px rgba(214,200,176,.18)}
.g-alchemy .al-sim .c .py{font-family:var(--serif);font-style:italic;font-weight:600;font-size:26px;color:#fff}
.g-alchemy .al-sim .c .ru{font-size:13px;color:rgba(238,232,220,.7);font-weight:600;text-align:center;padding:0 8px}
.g-alchemy .al-sim .c .pgl{font:96px/1 var(--han);color:rgba(244,237,226,.75);height:110px;display:grid;place-items:center}
.g-alchemy .al-book{position:relative;width:1130px;height:488px;display:flex;border-radius:14px;background:#0F1542;box-shadow:0 0 0 2px #BFAA89,0 0 0 9px #1A2150,0 0 0 10.5px rgba(191,170,137,.5),0 40px 70px rgba(0,0,0,.6)}
.g-alchemy .al-book::after{content:'';position:absolute;left:50%;top:0;bottom:0;width:36px;margin-left:-18px;background:linear-gradient(90deg,transparent,rgba(0,0,0,.45),transparent);pointer-events:none}
.g-alchemy .al-page{flex:1;padding:14px 30px 12px;display:flex;flex-direction:column;gap:8px;background:radial-gradient(90% 90% at 50% 40%,#1D2560,#121946)}
.g-alchemy .al-page:first-child{border-radius:14px 0 0 14px}.g-alchemy .al-page:last-child{border-radius:0 14px 14px 0}
.g-alchemy .al-grp{display:flex;align-items:center;gap:14px;padding:6px 0 8px;border-bottom:1px solid rgba(214,200,176,.14);flex:1}
.g-alchemy .al-grp:last-child{border-bottom:0}
.g-alchemy .al-gh{width:92px;flex:none;display:flex;flex-direction:column;align-items:center}
.g-alchemy .al-gh .gl{font:44px/1 var(--han);color:${REST}}
.g-alchemy .al-gh .py{font:italic 700 13px var(--sans);color:#C9DCFF;margin-top:2px}
.g-alchemy .al-gh .ru{font-size:11px;color:rgba(238,232,220,.55);font-weight:600;text-align:center}
.g-alchemy .al-bc{width:128px;height:92px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px rgba(214,200,176,.22)}
.g-alchemy .al-bc .py{font:italic 700 14px var(--sans);color:#C9DCFF}
.g-alchemy .al-bc .ru{font-size:11.5px;color:rgba(238,232,220,.7);font-weight:600;text-align:center;line-height:1.15;padding:0 6px;max-height:27px;overflow:hidden}
.g-alchemy .al-bc.q{background:transparent;box-shadow:inset 0 0 0 1.5px rgba(214,200,176,.18);border:0;color:rgba(214,200,176,.3);font:600 34px var(--serif)}
.g-alchemy .al-bc.say{cursor:pointer;transition:transform .2s}
.g-alchemy .al-bc.say:hover{transform:translateY(-3px);box-shadow:inset 0 0 0 1.5px rgba(155,239,230,.6)}
.g-alchemy .al-bt{display:flex;align-items:flex-end;justify-content:space-between;width:1130px;margin-bottom:20px}
.g-alchemy .al-bt .al-h{margin:2px 0 0;font-size:40px;text-align:left}
.g-alchemy .al-bt .st{font-size:15px;color:rgba(238,232,220,.75);font-weight:600;text-align:right;line-height:1.5}
.g-alchemy .al-bt .st b{color:#9BEFE6;font-size:20px}
.g-alchemy .al-fb{font-family:var(--han);line-height:1}
.g-alchemy.al-reduce .al-astro,.g-alchemy.al-reduce .al-halo::after{animation:none}
.g-alchemy.al-reduce .al-demo .o,.g-alchemy.al-reduce .al-card,.g-alchemy.al-reduce .al-halo svg g,.g-alchemy.al-reduce .al-med,.g-alchemy.al-reduce .al-slot{animation:none!important}
`;

  KAT.register({
    id: 'alchemy',
    title: 'Алхимия иероглифов',
    kind: 'Лаборатория',
    text: 'Брось ключ в тигель ко второй части — и получится иероглиф. Ключ подсказывает смысл, вторая часть — звучание. Новые: 谁, 姐, 妹. И знакомые: 妈, 吗, 爸.',
    where: ['урок', 'домашка'],
    topic: 'Ключи и фоноидеограммы · 20 знаков',
    css,
    audio: [...SETS.map(s => s.part), ...SETS.flatMap(s => s.makes.map(m => m.ch))],
    mount(stage, K) {
      // ДЗ может дать свои наборы: window.ALCH_SETS / window.ALCH_KEYS (задаёт модуль kotel.js до запуска игры)
      if (window.ALCH_SETS) { SETS = window.ALCH_SETS; TOTAL = SETS.reduce((a, s) => a + s.makes.length, 0); }
      if (window.ALCH_KEYS) KEYS = Object.assign({}, KEYS, window.ALCH_KEYS);
      const R = !!K.reduce;
      const timers = new Set(); let alive = true, raf = 0;
      const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, R ? Math.min(ms, 60) : ms); timers.add(t); return t; };
      const wait = ms => new Promise(r => later(r, ms));
      if (R) stage.classList.add('al-reduce');
      stage.addEventListener('scroll', () => { if (stage.scrollLeft || stage.scrollTop) { stage.scrollLeft = 0; stage.scrollTop = 0; } });
      stage.style.setProperty('--al-noise', 'url("data:image/svg+xml,' + encodeURIComponent(NOISE) + '")');
      const shelfKeys = K.shuffle(Object.keys(KEYS));
      stage.innerHTML = `<div class="al-bg"></div><div class="al-noise"></div><div class="al-astro">${ASTRO}</div><div class="al-vig"></div><div class="al-frame"></div>
        <div class="al-top"><div class="al-title"><small>Ключи и звучание</small>Алхимия иероглифов</div><div class="al-sets"></div>
          <button class="al-bookbtn">${BOOK}Книга рецептов <b class="al-cnt">0 / ${TOTAL}</b></button></div>
        <div class="al-panel al-shelf"><div class="al-cap">Ключи</div><div class="al-sub">подсказывают смысл</div><div class="al-grid"></div></div>
        <div class="al-panel al-part"><div class="al-cap">Подсказка к звучанию</div>
          <div class="al-med" title="Послушать"><div class="gl"></div></div><div class="al-ppy"></div><div class="al-pru"></div><div class="al-div"></div>
          <div class="al-fcap"><span>Знаки этой части</span><span class="al-fn"></span></div><div class="al-slots"></div><div class="al-pnote">Знаки с одной частью звучат похоже — сравни пиньинь.</div>
          <button class="al-hintbtn">Подсказка</button></div>
        <div class="al-glow"></div><div class="al-cru">${CRUCIBLE}</div>
        <div class="al-drop">Перетащи ключ в тигель или просто нажми на него</div>
        <canvas class="al-fx" width="1280" height="720"></canvas>
        <div class="al-res"></div><div class="al-toast"><span></span></div><div class="al-over hide"></div>`;
      const $ = s => stage.querySelector(s);
      const grid = $('.al-grid'), setsEl = $('.al-sets'), cnt = $('.al-cnt'), bookBtn = $('.al-bookbtn');
      const med = $('.al-med'), ppy = $('.al-ppy'), pru = $('.al-pru'), fn = $('.al-fn'), slots = $('.al-slots'), hintBtn = $('.al-hintbtn');
      const cru = $('.al-cru'), glow = $('.al-glow'), res = $('.al-res'), toast = $('.al-toast'), over = $('.al-over'), drop = $('.al-drop');
      const cv = $('canvas.al-fx'), cx = cv.getContext('2d');

      // полка
      shelfKeys.forEach((k, i) => {
        const f = document.createElement('div'); f.className = 'al-fl'; f.dataset.k = k; f.style.setProperty('--c', KEYS[k].c);
        f.innerHTML = flaskSVG(k, i) + `<div class="gl">${k}</div><div class="nm">${KEYS[k].name}</div>`;
        grid.appendChild(f);
        if (i % 3 === 2) { const r = document.createElement('div'); r.className = 'al-row'; grid.appendChild(r); }
      });
      SETS.forEach((s, i) => { const b = document.createElement('button'); b.className = 'al-set'; b.textContent = s.part; b.title = s.part + ' ' + s.py; b.onclick = () => { if (!busy && over.classList.contains('hide')) { K.sfx('click'); goSet(i); } }; setsEl.appendChild(b); });

      let si = 0, found = new Set(), busy = false, misses = 0, streak = 0, liquid = ['#7C6BE0', '#2B2A8C'];
      const setDone = i => SETS[i].makes.every(m => found.has(m.ch));
      const toXY = e => K.toXY(stage, e);

      function renderSets(){ [...setsEl.children].forEach((b, i) => { b.classList.toggle('cur', i === si); b.classList.toggle('done', setDone(i)); }); cnt.textContent = found.size + ' / ' + TOTAL; }
      function renderSlots(){
        const s = SETS[si]; const n = s.makes.filter(m => found.has(m.ch)).length;
        fn.innerHTML = `<b>${n}</b> из ${s.makes.length}`;
        slots.innerHTML = s.makes.map(m => found.has(m.ch)
          ? `<div class="al-slot on" data-ch="${m.ch}">${hzColored(m.ch, 52, KEYS[m.k].c, keyStrokes(m))}<div class="py">${m.py}</div></div>`
          : `<div class="al-slot">?</div>`).join('');
        slots.querySelectorAll('.al-slot.on').forEach(e => { e.style.animation = 'none'; });
      }
      function goSet(i){
        si = i; streak = 0; hintBtn.classList.remove('pulse');
        const s = SETS[i];
        med.querySelector('.gl').textContent = s.part; med.classList.remove('swap'); void med.offsetWidth; med.classList.add('swap');
        ppy.textContent = s.py; pru.textContent = s.ru;
        renderSlots(); renderSets(); setLiquid('#7C6BE0', '#2B2A8C');
        grid.querySelectorAll('.al-fl').forEach(f => f.classList.remove('hint'));
      }
      function setLiquid(a, b){ liquid = [a, b]; cru.style.setProperty('--lq1', a); cru.style.setProperty('--lq2', b); glow.style.setProperty('--gc', hexA(a, .55)); }
      const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
      function showToast(t){ toast.querySelector('span').innerHTML = t; toast.classList.add('show'); clearTimeout(showToast.t); showToast.t = later(() => toast.classList.remove('show'), 2300); }

      // ---------- эффекты на холсте ----------
      const parts = [], bubbles = [], motes = [], steam = [];
      for (let i = 0; i < 46; i++) motes.push({x: Math.random() * 1280, y: Math.random() * 720, r: .6 + Math.random() * 1.8, v: .08 + Math.random() * .25, p: Math.random() * 6.28});
      function burst(color, n = 90){
        for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 7.5;
          parts.push({x: CX, y: CY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * .55 - 4.2, life: 1, dec: .011 + Math.random() * .016, r: 1.4 + Math.random() * 3.2, c: Math.random() < .35 ? '#FFFFFF' : Math.random() < .5 ? REST : color, g: .1, star: Math.random() < .25}); }
        parts.push({ring: 1, x: CX, y: CY, r: 20, life: 1, c: color});
        parts.push({ring: 1, x: CX, y: CY, r: 6, life: 1.2, c: '#FFFFFF'});
        parts.push({flash: 1, life: 1, c: color});
      }
      function smoke(){
        for (let i = 0; i < 26; i++) parts.push({smoke: 1, x: CX + (Math.random() - .5) * 180, y: CY - 4, vx: (Math.random() - .5) * .9, vy: -.7 - Math.random() * 1.4, r: 16 + Math.random() * 20, life: 1, dec: .007 + Math.random() * .006});
      }
      function splash(color){ for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.8, sp = 2 + Math.random() * 4; parts.push({x: CX + (Math.random() - .5) * 40, y: CY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, dec: .03, r: 2 + Math.random() * 2.5, c: color, g: .25}); } }
      function frame(t){
        raf = requestAnimationFrame(frame);
        cx.clearRect(0, 0, 1280, 720);
        // пылинки
        for (const m of motes) { m.y -= m.v; m.x += Math.sin(t / 2200 + m.p) * .15; if (m.y < -4) { m.y = 724; m.x = Math.random() * 1280; }
          cx.globalAlpha = .25 + .25 * Math.sin(t / 900 + m.p); cx.fillStyle = '#D6C8B0'; cx.beginPath(); cx.arc(m.x, m.y, m.r, 0, 6.29); cx.fill(); }
        cx.globalAlpha = 1;
        // пламя под тиглем
        const fy = CY + 184;
        for (let i = 0; i < 7; i++) { const fx = CX - 66 + i * 22, h = 34 + 14 * Math.sin(t / 110 + i * 1.7) + 8 * Math.sin(t / 47 + i);
          const g = cx.createLinearGradient(0, fy, 0, fy - h); g.addColorStop(0, 'rgba(120,150,255,.85)'); g.addColorStop(.5, 'rgba(160,120,255,.55)'); g.addColorStop(1, 'rgba(200,160,255,0)');
          cx.fillStyle = g; cx.beginPath(); cx.moveTo(fx - 11, fy); cx.quadraticCurveTo(fx - 10, fy - h * .5, fx + Math.sin(t / 90 + i) * 4, fy - h); cx.quadraticCurveTo(fx + 10, fy - h * .5, fx + 11, fy); cx.fill(); }
        const fg = cx.createRadialGradient(CX, fy, 4, CX, fy, 120); fg.addColorStop(0, 'rgba(140,150,255,.35)'); fg.addColorStop(1, 'rgba(140,150,255,0)'); cx.fillStyle = fg; cx.fillRect(CX - 130, fy - 90, 260, 120);
        // пузырьки в зелье
        if (Math.random() < .3) bubbles.push({x: CX + (Math.random() - .5) * 230, y: CY + 12, r: 1.5 + Math.random() * 4, life: 1});
        cx.save(); cx.beginPath(); cx.ellipse(CX, CY + 6, 134, 25, 0, 0, 6.29); cx.clip();
        for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.y -= .25; b.life -= .02; if (b.life <= 0) { bubbles.splice(i, 1); continue; }
          cx.globalAlpha = b.life * .8; cx.strokeStyle = 'rgba(255,255,255,.8)'; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(b.x, b.y, b.r * (1.4 - b.life * .4), 0, 6.29); cx.stroke(); }
        cx.restore(); cx.globalAlpha = 1;
        // пар
        if (Math.random() < .08) steam.push({x: CX + (Math.random() - .5) * 160, y: CY - 6, r: 10 + Math.random() * 12, life: 1});
        for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.y -= .55; s.x += Math.sin(t / 700 + i) * .3; s.r += .18; s.life -= .006; if (s.life <= 0) { steam.splice(i, 1); continue; }
          const g = cx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r); g.addColorStop(0, hexA(liquid[0], .12 * s.life)); g.addColorStop(1, hexA(liquid[0], 0)); cx.fillStyle = g; cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.29); cx.fill(); }
        // частицы
        for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i];
          if (p.flash) { p.life -= .04; if (p.life <= 0) { parts.splice(i, 1); continue; } const g = cx.createRadialGradient(CX, CY - 40, 0, CX, CY - 40, 420); g.addColorStop(0, hexA(p.c, .5 * p.life)); g.addColorStop(1, hexA(p.c, 0)); cx.fillStyle = g; cx.fillRect(0, 0, 1280, 720); continue; }
          if (p.ring) { p.r += 9; p.life -= .03; if (p.life <= 0) { parts.splice(i, 1); continue; } cx.globalAlpha = Math.min(1, p.life); cx.strokeStyle = p.c; cx.lineWidth = 3 * p.life; cx.beginPath(); cx.ellipse(p.x, p.y, p.r, p.r * .32, 0, 0, 6.29); cx.stroke(); cx.globalAlpha = 1; continue; }
          if (p.smoke) { p.x += p.vx; p.y += p.vy; p.r += .45; p.life -= p.dec; if (p.life <= 0) { parts.splice(i, 1); continue; }
            const g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(150,146,178,${.42 * p.life})`); g.addColorStop(1, 'rgba(150,146,178,0)'); cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.29); cx.fill(); continue; }
          p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .985; p.life -= p.dec; if (p.life <= 0) { parts.splice(i, 1); continue; }
          cx.globalAlpha = Math.min(1, p.life * 1.4); cx.fillStyle = p.c;
          if (p.star) { const s = p.r * 2.2; cx.beginPath(); cx.moveTo(p.x, p.y - s); cx.lineTo(p.x + s * .25, p.y - s * .25); cx.lineTo(p.x + s, p.y); cx.lineTo(p.x + s * .25, p.y + s * .25); cx.lineTo(p.x, p.y + s); cx.lineTo(p.x - s * .25, p.y + s * .25); cx.lineTo(p.x - s, p.y); cx.lineTo(p.x - s * .25, p.y - s * .25); cx.fill(); }
          else { cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.29); cx.fill(); }
          cx.globalAlpha = 1; }
      }
      if (!R) raf = requestAnimationFrame(frame);
      else { frame(0); cancelAnimationFrame(raf); raf = 0; }
      const fxBurst = c => { if (!R) burst(c); };
      const fxSmoke = () => { if (!R) smoke(); };
      const fxSplash = c => { if (!R) splash(c); };

      // ---------- полёт шарика ----------
      function orb(g, c, x, y, cls = ''){ const o = document.createElement('div'); o.className = 'al-orb ' + cls; o.textContent = g; if (c) o.style.setProperty('--c', c); o.style.transform = `translate(${x}px,${y}px)`; stage.appendChild(o); return o; }
      function fly(o, x0, y0, x1, y1, dur){
        if (R || !o.animate) { o.style.transform = `translate(${x1}px,${y1}px) scale(.4)`; return Promise.resolve(); }
        const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - 120;
        const a = o.animate([
          {transform: `translate(${x0}px,${y0}px) scale(1)`},
          {transform: `translate(${mx}px,${my}px) scale(1.1)`, offset: .5},
          {transform: `translate(${x1}px,${y1}px) scale(.35)`}], {duration: dur, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards'});
        return new Promise(r => { a.onfinish = r; later(r, dur + 80); });
      }

      async function brew(k, sx, sy, orbEl){
        if (busy) return; busy = true;
        const s = SETS[si], kc = KEYS[k].c;
        res.classList.remove('show'); res.innerHTML = '';
        const o = orbEl || orb(k, kc, sx, sy);
        const mr = K.rectIn(stage, med);
        const px = mr.x + mr.w / 2, py = mr.y + mr.h / 2;
        const po = orb(s.part, '', px, py, 'part');
        K.sfx('whoosh');
        await Promise.all([fly(o, sx, sy, CX - 24, CY - 8, 620), fly(po, px, py, CX + 24, CY - 8, 680)]);
        o.remove(); po.remove();
        K.sfx('pour'); fxSplash(kc); setLiquid(kc, '#262A7E'); glow.classList.add('hot');
        await wait(420);
        const m = s.makes.find(x => x.k === k && !found.has(x.ch));
        if (m) return success(m);
        glow.classList.remove('hot');
        if (s.makes.some(x => x.k === k)) { K.sfx('click'); showToast('Этот знак уже в книге рецептов.'); setLiquid('#7C6BE0', '#2B2A8C'); busy = false; return; }
        misses++; streak++; K.sfx('no'); fxSmoke(); setLiquid('#6E6A8E', '#2A2946');
        showToast('Такого знака нет. Попробуй другой ключ.');
        if (streak >= 3) hintBtn.classList.add('pulse');
        later(() => setLiquid('#7C6BE0', '#2B2A8C'), 1500);
        busy = false;
      }
      function success(m){
        const s = SETS[si], kc = KEYS[m.k].c; streak = 0; hintBtn.classList.remove('pulse');
        grid.querySelectorAll('.al-fl').forEach(f => f.classList.remove('hint'));
        found.add(m.ch); K.sfx('gem'); later(() => K.sfx('bell'), 160); fxBurst(kc);
        const kd = m.kd || m.k, mean = m.mean || KEYS[m.k].mean;
        res.style.setProperty('--kc', kc);
        res.innerHTML = `<div class="al-card"></div><div class="al-halo">${hzColored(m.ch, 172, kc, keyStrokes(m))}</div>
          <div class="al-info"><div class="kick">Новый знак</div><div class="py">${m.py}<button class="al-say" title="Послушать">${SPK}</button></div><div class="ru">${m.ru}</div></div>
          ${m.extra ? `<div class="al-extra">${m.extra.replace(/([一-鿿]+)/g, '<span class="h">$1</span>')}</div>` : ''}
          <div class="al-eq">
            <div class="al-chip" style="color:${kc}"><div class="g">${kd}</div><div class="t"><i>смысл</i><span>${mean}</span></div></div>
            <div class="al-op">+</div>
            <div class="al-chip" style="color:${REST}"><div class="g">${s.part}</div><div class="t"><i>звучание</i><span>${s.py}</span></div></div>
            <button class="al-go">В книгу рецептов</button></div>`;
        void res.offsetWidth; res.classList.add('show');
        res.querySelector('.al-say').onclick = () => K.say(m.ch);
        res.querySelector('.al-go').onclick = () => collect(m);
        later(() => K.say(m.ch), 450);
        renderSets();
      }
      async function collect(m){
        K.sfx('paper');
        const card = res.querySelector('.al-halo svg');
        const idx = SETS[si].makes.indexOf(m);
        renderSlots();
        const slot = slots.children[idx];
        if (card && slot && !R && card.animate) {
          const a = K.rectIn(stage, card), b = K.rectIn(stage, slot);
          const ghost = card.cloneNode(true); ghost.style.cssText = `position:absolute;left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;z-index:25;pointer-events:none`;
          stage.appendChild(ghost); res.classList.remove('show'); slot.style.opacity = '0';
          const dx = (b.x - a.x) + (b.w - a.w) / 2, dy = (b.y - a.y) - 20;
          const an = ghost.animate([{transform: 'none', opacity: 1}, {transform: `translate(${dx}px,${dy}px) scale(${52 / a.w})`, opacity: .9}], {duration: 650, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards'});
          await new Promise(r => { an.onfinish = r; later(r, 750); });
          ghost.remove(); slot.style.opacity = ''; slot.style.animation = '';
        } else res.classList.remove('show');
        K.sfx('coin'); bookBtn.classList.remove('bump'); void bookBtn.offsetWidth; bookBtn.classList.add('bump');
        glow.classList.remove('hot'); setLiquid('#7C6BE0', '#2B2A8C');
        busy = false;
        if (setDone(si)) later(showSetDone, 380);
      }

      // ---------- набор разгадан ----------
      async function playAll(cards){
        const s = SETS[si], seq = [s.part, ...s.makes.map(m => m.ch)];
        for (let i = 0; i < seq.length; i++) {
          if (!alive || over.classList.contains('hide')) return;
          cards.forEach((c, j) => c.classList.toggle('lit', j === i));
          await K.say(seq[i]); await wait(260);
        }
        cards.forEach(c => c.classList.remove('lit'));
      }
      function showSetDone(){
        const s = SETS[si], all = SETS.every((_, i) => setDone(i));
        K.sfx('win');
        over.className = 'al-over soft';
        over.innerHTML = `<div class="al-k">Часть ${s.part} разгадана</div><div class="al-h">Звучат похоже</div>
          <div class="al-sim"><div class="c pt"><div class="pgl">${s.part}</div><div class="py">${s.py}</div><div class="ru">подсказка</div></div>
          ${s.makes.map(m => `<div class="c">${hzColored(m.ch, 110, KEYS[m.k].c, keyStrokes(m))}<div class="py">${m.py}</div><div class="ru">${m.ru}</div></div>`).join('')}</div>
          <p class="al-p">${s.note}</p>
          <div class="al-btns"><button class="al-btn ghost al-again">${SPK} Послушать ещё раз</button><button class="al-btn al-next">${all ? 'Открыть книгу рецептов' : 'Следующая часть'}</button></div>`;
        const cards = [...over.querySelectorAll('.al-sim .c')];
        later(() => playAll(cards), 700);
        over.querySelector('.al-again').onclick = () => { K.sfx('click'); playAll(cards); };
        over.querySelector('.al-next').onclick = () => {
          K.sfx('click'); K.stopVoice();
          if (all) return finale();
          over.classList.add('hide');
          let n = SETS.findIndex((_, i) => i > si && !setDone(i)); if (n < 0) n = SETS.findIndex((_, i) => !setDone(i));
          goSet(n);
        };
      }
      // ---------- книга рецептов ----------
      function bookHTML(){
        const grp = s => `<div class="al-grp"><div class="al-gh"><div class="gl">${s.part}</div><div class="py">${s.py}</div><div class="ru">${s.ru}</div></div>
          ${s.makes.map(m => found.has(m.ch) ? `<div class="al-bc say" data-ch="${m.ch}">${hzColored(m.ch, 44, KEYS[m.k].c, keyStrokes(m))}<div class="py">${m.py}</div><div class="ru">${m.ru}</div></div>` : `<div class="al-bc q">?</div>`).join('')}</div>`;
        return `<div class="al-book"><div class="al-page">${SETS.slice(0, 4).map(grp).join('')}</div><div class="al-page">${SETS.slice(4).map(grp).join('')}</div></div>`;
      }
      function bindBook(){ over.querySelectorAll('.al-bc.say').forEach(e => e.onclick = () => { K.sfx('click'); K.say(e.dataset.ch); }); }
      function openBook(){
        if (busy) return; K.sfx('paper');
        over.className = 'al-over soft';
        over.innerHTML = `<div class="al-bt"><div><div class="al-k">Открытые знаки</div><div class="al-h">Книга рецептов</div></div><div class="st">Открыто <b>${found.size}</b> из ${TOTAL}<br>Нажми на знак, чтобы послушать</div></div>${bookHTML()}
          <div class="al-btns" style="margin-top:22px"><button class="al-btn ghost al-close">Вернуться к тиглю</button></div>`;
        bindBook();
        over.querySelector('.al-close').onclick = () => { K.sfx('click'); over.classList.add('hide'); };
      }
      bookBtn.onclick = openBook;
      function finale(){
        K.sfx('win'); if (KAT.onResult) KAT.onResult('alchemy', {found: [...found], misses});
        const praise = misses === 0 ? 'Ни одного промаха — чистая алхимия!' : misses <= 6 ? 'Отличная алхимия!' : 'Все рецепты найдены!';
        over.className = 'al-over';
        over.innerHTML = `<div class="al-bt"><div><div class="al-k">Все части разгаданы</div><div class="al-h">${praise}</div></div><div class="st">Открыто <b>${found.size}</b> знаков<br>Промахов: ${misses}</div></div>${bookHTML()}
          <div class="al-btns" style="margin-top:22px"><button class="al-btn al-restart">Ещё раз</button></div>`;
        bindBook();
        over.querySelector('.al-restart').onclick = () => { K.sfx('click'); start(); };
      }
      function start(){
        found = new Set(); misses = 0; busy = false; over.classList.add('hide'); res.classList.remove('show'); goSet(0);
      }
      function intro(){
        over.className = 'al-over';
        over.innerHTML = `<div class="al-k">Ключи и звучание</div><div class="al-h">Алхимия иероглифов</div>
          <p class="al-p">Брось ключ в тигель к части-подсказке — и получится новый иероглиф. Ключ подсказывает смысл, вторая часть — звучание.</p>
          <div class="al-demo"><div class="o" style="--c:${KEYS['女'].c}">女</div><div class="s">+</div><div class="o" style="--c:#B9B2D8">马</div><div class="s">=</div>
            <div class="r">${hzColored('妈', 104, KEYS['女'].c, [0, 1, 2])}<div class="py">mā · мама</div></div></div>
          <button class="al-btn al-start">Начать</button>`;
        over.querySelector('.al-start').onclick = () => { K.ac(); K.sfx('bell'); start(); };
      }

      // ---------- перетаскивание и нажатие ----------
      let drag = null;
      const flaskXY = f => { const r = f.getBoundingClientRect(); return toXY({clientX: r.left + r.width / 2, clientY: r.top + r.height / 2}); };
      const overPot = (x, y) => Math.hypot(x - CX, (y - CY) * 1.3) < 210 || (x > 946 && y > 92 && y < 420);
      grid.addEventListener('pointerdown', e => {
        const f = e.target.closest('.al-fl'); if (!f || busy) return;
        e.preventDefault(); K.ac();
        const [x, y] = toXY(e);
        drag = {f, k: f.dataset.k, x0: x, y0: y, moved: false, o: null};
      });
      const onMove = e => {
        if (!drag) return; const [x, y] = toXY(e);
        if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) > 7) { drag.moved = true; drag.o = orb(drag.k, KEYS[drag.k].c, x, y); drag.f.classList.add('lift'); K.sfx('click'); }
        if (drag.moved) { drag.o.style.transform = `translate(${x}px,${y}px)`; glow.classList.toggle('hot', overPot(x, y)); }
      };
      const onUp = e => {
        if (!drag) return; const d = drag; drag = null; const [x, y] = toXY(e);
        d.f.classList.remove('lift');
        if (!d.moved) { const [fx, fy] = flaskXY(d.f); brew(d.k, fx, fy, null); return; }
        if (overPot(x, y)) brew(d.k, x, y, d.o);
        else {
          glow.classList.remove('hot');
          const [tx, ty] = flaskXY(d.f);
          if (R || !d.o.animate) { d.o.remove(); return; }
          const a = d.o.animate([{transform: `translate(${x}px,${y}px)`}, {transform: `translate(${tx}px,${ty}px) scale(.6)`, opacity: 0}], {duration: 380, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'});
          a.onfinish = () => d.o.remove();
        }
      };
      window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
      med.onclick = () => { K.ac(); K.say(SETS[si].part); };
      hintBtn.onclick = () => {
        if (busy) return; K.sfx('click');
        const m = SETS[si].makes.find(x => !found.has(x.ch)); if (!m) return;
        grid.querySelectorAll('.al-fl').forEach(f => f.classList.toggle('hint', f.dataset.k === m.k));
        hintBtn.classList.remove('pulse');
        showToast(`Попробуй ключ «${KEYS[m.k].name}».`);
      };

      goSet(0); intro();
      // для тестов
      stage._dbg = {brew: k => { const f = grid.querySelector(`[data-k="${k}"]`); const r = K.rectIn(stage, f); return brew(k, r.x + r.w / 2, r.y + 62); }, state: () => ({si, found: [...found], busy, misses}), burst: c => burst(c || '#E4608C'), goSet, finale, collect: () => { const b = res.querySelector('.al-go'); if (b) b.click(); }};
      return { destroy(){ alive = false; cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers.clear(); window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); K.stopVoice(); } };
    }
  });
})();