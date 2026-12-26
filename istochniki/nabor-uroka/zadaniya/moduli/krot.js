/* ===== МОДУЛЬ krot · «Бей крота: услышь слог» (урок 19) =====
 Что: правило (звуки, которые тренируем, со звуком) → игра на ВЕСЬ ЭКРАН: звучит слог (голос диктанта), на экране он НЕ написан.
   Из норок вылезают кроты с табличками — бей того, у кого этот слог. Ловушки: тот же слог с другой инициалью и тот же слог с другим тоном.
   Ошибка — крот кружится, подсказка по делу и слог звучит ещё раз. Не успел — кроты прячутся и вылезают снова, слог звучит ещё раз.
   Кнопка «Послушать ещё», «Пауза», «‹ Все задания» всегда на виду.
 Почему на весь экран: раньше крот стоял внизу страницы под правилом, и на компьютере была видна только верхняя полоска поля (Дарья: «показывалось пол-экрана»).
   Теперь игра — слой поверх всего окна (position:fixed, 100dvh), поле считается в настоящих пикселях под размер окна: телефон вертикально — 2 × 3 норки,
   компьютер и телефон боком — 3 × 2. Тест проверяет, что поле = всё окно.
 Данные (dannye.js):
   KR_SYL=[['jiāo','交'], …]        — слоги, которые звучат: [пиньинь с тоном, знак для звука audio/dict/]
   KR_LOOK=['jī','jí', …]           — все настоящие слоги для ловушек (только текст, без звука)
   KR_RULE=[['j','дзь','…'], …]      — карточки правила [инициаль, как звучит, объяснение]
   KR_EX={j:[['jī','鸡'],…],…}       — слоги со звуком на экране правила
   KR_N=12                           — сколько слогов в игре
 TASKS: {id:'krot', t, s, emo, rule?}.  Пример: урок 19 № 1.  Звук: голос диктанта audio/dict/ (знаки KR_SYL и KR_EX должны быть в audio-tones.json). */
MOD.krot=()=>krotGame();
const KR_FIN=p=>plain(p).slice(1);
const KR_INI=p=>plain(p)[0];
const KR_HOLE_BACK=`<svg viewBox="0 0 260 300" aria-hidden="true"><defs>
 <radialGradient id="krt-mound" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#B49B90"/><stop offset=".7" stop-color="#8C7268"/><stop offset="1" stop-color="#6E5750"/></radialGradient>
 <radialGradient id="krt-pit" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#1A1216"/><stop offset=".75" stop-color="#2E2126"/><stop offset="1" stop-color="#4A3438"/></radialGradient></defs>
 <ellipse cx="130" cy="246" rx="132" ry="42" fill="rgba(30,70,50,.22)"/><ellipse cx="130" cy="232" rx="124" ry="46" fill="url(#krt-mound)"/>
 <ellipse cx="130" cy="228" rx="92" ry="30" fill="url(#krt-pit)"/><path d="M40 222 Q130 186 220 222" stroke="rgba(0,0,0,.28)" stroke-width="5" fill="none"/></svg>`;
const KR_HOLE_FRONT=`<svg viewBox="0 0 260 300" aria-hidden="true"><defs>
 <linearGradient id="krt-lip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A68D82"/><stop offset="1" stop-color="#6E5750"/></linearGradient></defs>
 <path d="M6 232 A124 46 0 0 0 254 232 L222 228 A92 30 0 0 1 38 228 Z" fill="url(#krt-lip)"/>
 <path d="M38 229 A92 30 0 0 0 222 229" stroke="rgba(255,255,255,.28)" stroke-width="2.5" fill="none"/>
 <g fill="#5DB585"><path d="M14 246c2-14 6-20 10-24-1 8 0 14 2 22zM24 250c0-12 4-18 9-21-2 8-2 14-1 21zM232 248c-1-12-5-19-9-23 1 8 0 15-2 23zM242 244c1-11 4-17 8-20-1 7-1 13 0 20z"/></g></svg>`;
const KR_MOLE=`<svg viewBox="0 0 150 230" aria-hidden="true"><defs>
 <linearGradient id="krt-fur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C3BCDD"/><stop offset=".55" stop-color="#9C95BF"/><stop offset="1" stop-color="#77709C"/></linearGradient>
 <radialGradient id="krt-muz" cx=".45" cy=".35" r=".7"><stop offset="0" stop-color="#FFF8F0"/><stop offset="1" stop-color="#EADDD2"/></radialGradient>
 <radialGradient id="krt-nose" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF9FC0"/><stop offset="1" stop-color="#C94878"/></radialGradient>
 <linearGradient id="krt-deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A1216" stop-opacity="0"/><stop offset="1" stop-color="#1A1216" stop-opacity=".85"/></linearGradient></defs>
 <g class="krt-body"><path d="M16 230 C14 112 26 30 75 28 C124 30 136 112 134 230 Z" fill="url(#krt-fur)"/>
 <path d="M36 64 C42 42 58 34 75 33" stroke="rgba(255,255,255,.35)" stroke-width="6" fill="none" stroke-linecap="round"/>
 <ellipse cx="44" cy="40" rx="11" ry="9" fill="#8C85B0"/><ellipse cx="44" cy="41" rx="6" ry="5" fill="#E9B8CC"/>
 <ellipse cx="106" cy="40" rx="11" ry="9" fill="#8C85B0"/><ellipse cx="106" cy="41" rx="6" ry="5" fill="#E9B8CC"/>
 <ellipse cx="45" cy="90" rx="10" ry="6" fill="#F3A5C2" opacity=".55"/><ellipse cx="105" cy="90" rx="10" ry="6" fill="#F3A5C2" opacity=".55"/>
 <g class="krt-eo"><ellipse cx="56" cy="66" rx="6.5" ry="8" fill="#1E1B2E"/><ellipse cx="94" cy="66" rx="6.5" ry="8" fill="#1E1B2E"/><circle cx="58.5" cy="63" r="2.6" fill="#fff"/><circle cx="96.5" cy="63" r="2.6" fill="#fff"/></g>
 <g class="krt-ex" stroke="#1E1B2E" stroke-width="3.4" stroke-linecap="round"><path d="M50 60l12 12M62 60 50 72M88 60l12 12M100 60 88 72"/></g>
 <g class="krt-eh" stroke="#1E1B2E" stroke-width="3.6" stroke-linecap="round" fill="none"><path d="M49 69q7-10 14 0M87 69q7-10 14 0"/></g>
 <ellipse cx="75" cy="94" rx="30" ry="21" fill="url(#krt-muz)"/>
 <path d="M52 92 30 88M52 97 31 99M98 92l22-4M98 97l21 2" stroke="rgba(60,50,90,.35)" stroke-width="1.4" stroke-linecap="round"/>
 <ellipse cx="75" cy="83" rx="12" ry="8.5" fill="url(#krt-nose)"/><ellipse cx="71" cy="80" rx="3.5" ry="2" fill="#fff" opacity=".7"/>
 <path d="M66 99q9 7 18 0" stroke="#6B4A5E" stroke-width="2.2" fill="none" stroke-linecap="round"/>
 <rect x="10" y="176" width="130" height="56" fill="url(#krt-deep)"/></g></svg>`;
const KR_HAMMER=`<svg viewBox="0 0 140 140" aria-hidden="true"><defs>
 <linearGradient id="krt-wood" x1="0" x2="1"><stop offset="0" stop-color="#C9B08E"/><stop offset=".5" stop-color="#EAD9BD"/><stop offset="1" stop-color="#B39873"/></linearGradient>
 <linearGradient id="krt-head" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E7BEA"/><stop offset=".5" stop-color="#6A4FB3"/><stop offset="1" stop-color="#46307E"/></linearGradient>
 <linearGradient id="krt-band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4F5FA"/><stop offset=".5" stop-color="#B9BDCC"/><stop offset="1" stop-color="#7F8497"/></linearGradient></defs>
 <rect x="63" y="52" width="14" height="84" rx="6" fill="url(#krt-wood)" stroke="#8F7656" stroke-width="1.2"/><rect x="62" y="112" width="16" height="22" rx="6" fill="#664796"/>
 <rect x="18" y="16" width="104" height="44" rx="16" fill="url(#krt-head)" stroke="#2E1F57" stroke-width="1.5"/>
 <rect x="18" y="16" width="16" height="44" rx="7" fill="url(#krt-band)"/><rect x="106" y="16" width="16" height="44" rx="7" fill="url(#krt-band)"/>
 <rect x="38" y="21" width="62" height="7" rx="3.5" fill="rgba(255,255,255,.35)"/></svg>`;
let KRSTOP=null;
// ловушки: тот же финал — сначала другая инициаль с тем же тоном, потом та же инициаль с другим тоном, потом остальное
function krTraps(t,k){const f=KR_FIN(t),tn=toneOf(t),ini=KR_INI(t);
 const same=KR_LOOK.filter(p=>p!==t&&KR_FIN(p)===f);
 const a=shuffle(same.filter(p=>KR_INI(p)!==ini&&toneOf(p)===tn)),b=shuffle(same.filter(p=>KR_INI(p)===ini&&toneOf(p)!==tn)),c=shuffle(same.filter(p=>KR_INI(p)!==ini&&toneOf(p)!==tn));
 const out=[];[a[0],b[0],a[1],c[0],b[1],c[1]].forEach(p=>{if(p&&!out.includes(p)&&out.length<k)out.push(p);});return out;}
function krotGame(){const n=NUM.krot;
 const rule=()=>ruleStep(n,{sub:'Звучит слог — на экране он <b>не написан</b>. Бей молотком крота, у которого <b>этот слог</b>. Осторожно: рядом кроты с <b>j, q, x</b> и с <b>другим тоном</b>. Сначала нажми на каждый слог и послушай.',
   html:`<div class="krt-rule">${KR_RULE.map(([i,ru,t])=>`<div class="krt-rc"><span class="py krt-ri">${i}</span><b>«${ru}»</b><small>${t}</small><div class="krt-rx">${(KR_EX[i]||[]).map(([p,c])=>`<button class="key sk" data-snd="${c}"><span class="py">${p}</span></button>`).join('')}</div></div>`).join('')}</div>
    <div class="tk">Игра откроется на весь экран. ${KR_N} слогов.</div>`,
   need:Object.values(KR_EX).flat().length,btn:'Играть на весь экран',play:(c,el)=>playDict(c,el),onGo:game});
 const game=()=>{
  const items=[];let pool=[];while(items.length<KR_N){if(!pool.length)pool=shuffle(KR_SYL);const x=pool.pop();if(items.length&&items[items.length-1][0]===x[0])continue;items.push(x);}
  items.forEach(([,c])=>{try{const a=new Audio(AUDIO+'dict/'+code(c)+'.mp3');a.preload='auto';}catch(e){}});
  const res={score:0,of:KR_N,errs:0,late:0,miss:[],ans:[]};let k=0,paused=false,alive=true,round=null,holes=[],T=[];
  const tm=(f,ms)=>{const t=setTimeout(f,ms);T.push(t);return t;},clr=()=>{T.forEach(clearTimeout);T=[];};
  document.documentElement.classList.add('krt-lock');
  const ov=document.createElement('div');ov.className='krt-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Бей крота');
  ov.innerHTML=`<div class="krt-top"><button class="krt-btn krt-back" id="krtBack">‹ Все задания</button><span class="krt-cnt" id="krtCnt"></span><button class="krt-btn" id="krtPz">${IC.pause} Пауза</button></div>
   <div class="krt-ask"><button class="krt-snd" id="krtSnd" aria-label="Послушать слог ещё раз">${IC.snd}</button><div class="krt-askt"><b>Слушай слог</b><small>и бей крота с этим слогом</small></div></div>
   <div class="krt-field" id="krtF"><div class="krt-ham" id="krtHam">${KR_HAMMER}</div></div>
   <div class="krt-fb" id="krtFb"><span>Слушай!</span></div>`;
  document.body.appendChild(ov);
  const F=ov.querySelector('#krtF'),ham=ov.querySelector('#krtHam'),fbk=ov.querySelector('#krtFb');
  const say=(h,cls)=>{fbk.className='krt-fb'+(cls?' '+cls:'');fbk.innerHTML='<span>'+h+'</span>';};
  let LW=0,LH=0;
  const layout=()=>{const W=F.clientWidth,H=F.clientHeight;if(!W||!H||(Math.abs(W-LW)<2&&Math.abs(H-LH)<2))return;LW=W;LH=H;F.querySelectorAll('.krt-hole').forEach(h=>h.remove());
   const cols=W>=H*1.05?3:2,rows=6/cols,cw=W/cols,ch=H/rows,s=Math.min(cw/270,ch/310,1.25);holes=[];
   for(let i=0;i<6;i++){const cx=(i%cols+.5)*cw,cy=(Math.floor(i/cols)+1)*ch-40*s;const h=document.createElement('div');h.className='krt-hole';
    h.style.left=cx+'px';h.style.top=cy+'px';h.style.transform=`translate(-130px,-250px) scale(${s})`;
    h.innerHTML=`${KR_HOLE_BACK}<div class="krt-clip"><button class="krt-mole" tabindex="-1" aria-label="крот">${KR_MOLE}<span class="krt-sign"><b></b></span></button></div>${KR_HOLE_FRONT}`;
    F.insertBefore(h,ham);holes.push(h);const m=h.querySelector('.krt-mole');m.onpointerdown=e=>{e.preventDefault();e.stopPropagation();whack(m,e);};}
   if(round&&!round.done&&!paused)pop();};  // после верного удара таймер «следующий слог» не трогаем
  const ro=new ResizeObserver(()=>{clearTimeout(ro._t);ro._t=setTimeout(layout,60);});ro.observe(F);
  const hideAll=()=>holes.forEach(h=>{const m=h.querySelector('.krt-mole');m.classList.remove('up','dz','hp');m.dataset.p='';});
  const play=()=>{const b=ov.querySelector('#krtSnd');return playDict(round.c,b);};
  const pop=()=>{clr();hideAll();if(!alive||paused||!round)return;
   const ps=shuffle([round.t,...round.traps.filter(p=>!round.gone.includes(p))]);const idx=shuffle([0,1,2,3,4,5]).slice(0,ps.length);
   ps.forEach((p,j)=>{const m=holes[idx[j]].querySelector('.krt-mole');m.dataset.p=p;m.querySelector('b').textContent=p;m.setAttribute('aria-label','крот '+p);
    tm(()=>m.classList.add('up'),60+j*90);});
   play();const stay=Math.max(3600,5600-k*120);
   tm(()=>{if(!round||round.done)return;round.late++;hideAll();say('Не успел? Слушай ещё раз — кроты вылезут снова','hint');tm(pop,800);},stay);};
  const next=()=>{clr();hideAll();if(k>=KR_N)return end();const [t,c]=items[k];
   round={t,c,traps:krTraps(t,k<3?2:3),gone:[],errs:0,late:0,done:false};F.dataset.r=t; // для проверяющего (на экране не видно)
   ov.querySelector('#krtCnt').textContent=`Слог ${k+1} из ${KR_N}`;say('Слушай!','');tm(pop,450);};
  const swing=e=>{const r=F.getBoundingClientRect();ham.style.left=(e.clientX-r.left)+'px';ham.style.top=(e.clientY-r.top)+'px';ham.classList.remove('hit');void ham.offsetWidth;ham.classList.add('hit');};
  const whack=(m,e)=>{if(!alive||paused||!round||round.done||!m.classList.contains('up'))return;swing(e);const p=m.dataset.p;
   if(p===round.t){round.done=true;clr();m.classList.add('hp');m.classList.remove('up');void m.offsetWidth;m.classList.add('up','bonk');
    holes.forEach(h=>{const o=h.querySelector('.krt-mole');if(o!==m)o.classList.remove('up');});
    const first=!round.errs;if(first)res.score++;else res.miss.push(round.t);res.late+=round.late;res.ans.push({t:round.t,errs:round.errs,late:round.late});
    say(`${first?'Точно!':'Да!'} ${pyHTML(round.t)}`,'ok');k++;tm(()=>{m.classList.remove('bonk');next();},1100);}
   else{round.errs++;res.errs++;round.gone.push(p);m.classList.add('dz');tm(()=>m.classList.remove('up'),700);
    const ini=KR_INI(p)!==KR_INI(round.t),ton=toneOf(p)!==toneOf(round.t);const R=Object.fromEntries(KR_RULE.map(x=>[x[0],x[1]]));
    say(`Это ${pyHTML(p)}. ${ini?`У него <b>${KR_INI(p)}</b> «${R[KR_INI(p)]||''}», а звучит другой звук.`:''}${ton?` Тон другой: тут <b>${toneOf(p)}-й</b>.`:''} Послушай ещё раз`,'hint');tm(play,900);}};
  F.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=F.getBoundingClientRect();ham.style.left=(e.clientX-r.left)+'px';ham.style.top=(e.clientY-r.top)+'px';ham.classList.add('on');});
  F.addEventListener('pointerdown',e=>{e.preventDefault();swing(e);});
  const close=()=>{alive=false;clr();ro.disconnect();try{curA&&curA.pause()}catch(e){}document.documentElement.classList.remove('krt-lock');ov.remove();KRSTOP=null;};
  KRSTOP=close;LVSTOP=close;
  ov.querySelector('#krtBack').onclick=()=>{close();list();};
  ov.querySelector('#krtSnd').onclick=()=>{if(round&&!paused)play();};
  ov.querySelector('#krtPz').onclick=()=>{paused=!paused;ov.classList.toggle('krt-paused',paused);ov.querySelector('#krtPz').innerHTML=paused?IC.play+' Продолжить':IC.pause+' Пауза';
   if(paused){clr();hideAll();try{curA&&curA.pause()}catch(e){}say('Пауза. Ответил учителю — нажми «Продолжить»','');}else{say('Слушай!','');tm(pop,300);}};
  const end=()=>{close();
   finish(n,{score:res.score,of:res.of,errs:res.errs,late:res.late,miss:[...new Set(res.miss)],ans:res.ans},
    `<p>С первого удара: ${res.score} из ${res.of}.${res.errs?` Ошибок: ${res.errs}.`:' Без ошибок!'}</p>${res.miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${[...new Set(res.miss)].map(p=>`<span>${pyHTML(p)}</span>`).join('')}</div>`:''}`);};
  layout();next();};
 rule();}
/*__UCHITEL__*/
UCH.krot={
 how:p=>`с первого удара ${p.score}/${p.of}, ошибок ${p.errs||0}`,
 cell:p=>{const e=p.errs||0;return `<td class="${e<=2?'g':e<=5?'m':'b'}">${p.score}/${p.of}<small>ошибок ${e}</small></td>`;},
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: с первого удара ${p.score} из ${p.of}, ошибок ${p.errs||0}, не успел ${p.late||0}</h4>${(p.miss||[]).length?`<div class="bl"><div class="no">путал(а): ${p.miss.map(esc).join(', ')}</div></div>`:''}`,
 zvuk:n=>({kh:'звучит слог голосом диктанта; на экране он не написан — на кротах таблички со слогами и ловушками',kn:'Правило: '+Object.values(KR_EX).flat().map(x=>esc(x[0])).join(' · ')+'<br>Игра (слоги в случайном порядке, '+KR_N+' из них): '+KR_SYL.map(x=>esc(x[0])).join(' · ')})};
