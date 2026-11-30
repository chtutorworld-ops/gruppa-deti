/* ---------- данные ---------- */
const TASKS=[null,
 {t:'Повторяем ключи',s:'10 ключей из наших иероглифов: как называется и где живёт',run:()=>keys()},
 {t:'Поймай иероглиф',s:'Игра из ДЗ 11: карточки едут, лови нужную',run:()=>catchGame()},
 {t:'Лесенка: 是 不 吗',s:'8 ступенек: от пиньиня до письма по памяти',run:()=>lad()},
 {t:'Расставь тоны',s:'Диалог пиньинем без тонов — поставь тоны сам',run:()=>tones()},
 {t:'Пропись: 什 么 名 字',s:'Смотри, обведи 2 раза и напиши по памяти',run:()=>propis()},
 {t:'Мемори (запасная игра)',s:'Найди пары: иероглиф + перевод. Наши иероглифы и новые 什么, 名字',run:()=>memo()}];
const NT=TASKS.length-1;
const stopRec=()=>{};
const INI2=['z','c','s','zh','ch','sh'];
const TMARK={1:'ˉ',2:'ˊ',3:'ˇ',4:'ˋ'};
const TONES={'ā':1,'á':2,'ǎ':3,'à':4,'ē':1,'é':2,'ě':3,'è':4,'ō':1,'ó':2,'ǒ':3,'ò':4,'ī':1,'í':2,'ǐ':3,'ì':4,'ū':1,'ú':2,'ǔ':3,'ù':4,'ǖ':1,'ǘ':2,'ǚ':3,'ǜ':4};
const toneOf=py=>{for(const ch of py)if(TONES[ch])return TONES[ch];return 0;};
const plain=py=>py.normalize('NFD').replace(/[̀-ͯ]/g,'');
const pyHTML=py=>`<span class="py t${toneOf(py)}">${esc(py)}</span>`;
const pySent=p=>p.split(' ').map(w=>`<span class="t${toneOf(w)}">${esc(w)}</span>`).join(' ');
const bare=t=>String(t).replace(/[，。！？、,.!?\s]/g,'');
const playPhrase=(t,el)=>playWord(bare(t),el);
const MK={a:['ā','á','ǎ','à'],o:['ō','ó','ǒ','ò'],e:['ē','é','ě','è'],i:['ī','í','ǐ','ì'],u:['ū','ú','ǔ','ù'],'ü':['ǖ','ǘ','ǚ','ǜ']};
function toned(base,t){if(!t)return base;const v=/a|e/.exec(base)||/ou/.exec(base)||/[iouü](?!.*[aeiouü])/.exec(base);if(!v)return base;const i=v.index,ch=base[i];return base.slice(0,i)+MK[ch][t-1]+base.slice(i+1);}
// наши иероглифы (уроки 1–11)
const HZ=[['你','ni',3,'ты'],['我','wo',3,'я'],['好','hao',3,'хорошо'],['叫','jiao',4,'звать'],['妈','ma',1,'мама'],['爸','ba',4,'папа'],['他','ta',1,'он'],['她','ta',1,'она'],['们','men',0,'много (людей)'],['吗','ma',0,'вопросительная частица'],['是','shi',4,'являться · да'],['不','bu',4,'не']];
const HZM=Object.fromEntries(HZ.map(h=>[h[0],h]));
const shake=el=>{if(!el)return;el.classList.remove('hint');void el.offsetWidth;el.classList.add('hint');};

/* ---------- клавиатура пиньиня: свои клавиши (экранную клавиатуру телефона не вызываем) ---------- */
const TPATH={1:'M6 8H34',2:'M6 22L34 6',3:'M6 6Q20 34 34 8',4:'M6 6L34 22',0:''};
const TSVG=t=>`<svg class="tsv t${t}" viewBox="0 0 40 28" aria-hidden="true">${t?`<path d="${TPATH[t]}"/>`:'<circle cx="20" cy="14" r="5"/>'}</svg>`;
const KBR=['qwertyuiop','asdfghjkl','zxcvbnmü'];
function pyPad(box,{neutral=false,onEnter}={}){let txt='',tone=-1,locked=false;
 box.innerHTML=`<div class="pyd" id="pyd"><span class="pyv" id="pyv"></span><i class="imcur"></i><span class="pym" id="pym"></span></div>
  <div class="pkb">${KBR.map(r=>`<div>${[...r].map(ch=>`<button class="pk" data-k="${ch}">${ch}</button>`).join('')}${r==='zxcvbnmü'?'<button class="pk bs" data-k="⌫" aria-label="Стереть">⌫</button>':''}</div>`).join('')}</div>
  <div class="ptl">Тон:</div><div class="keys k${neutral?5:4} ptk">${[1,2,3,4].concat(neutral?[0]:[]).map(t=>`<button class="key pt" data-t="${t}" aria-label="${t?t+'-й тон':'нулевой тон'}">${TSVG(t)}<small>${t?t+' тон':'нулевой'}</small></button>`).join('')}</div>`;
 const draw=()=>{const v=box.querySelector('#pyv');if(!v)return;v.textContent=txt;box.querySelector('#pym').innerHTML=tone>=0?`<span class="t${tone}">${tone?tone+' тон':'нулевой тон'}</span>`:'';
  box.querySelectorAll('.pt').forEach(b=>b.classList.toggle('on',+b.dataset.t===tone));api.onChange&&api.onChange();};
 const key=ch=>{if(locked)return;if(ch==='⌫')txt=txt.slice(0,-1);else if(txt.length<7)txt+=ch;draw();};
 box.querySelectorAll('.pk').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>key(b.dataset.k);});
 box.querySelectorAll('.pt').forEach(b=>b.onclick=()=>{if(locked)return;tone=+b.dataset.t;draw();});
 const kd=e=>{if(!box.isConnected){removeEventListener('keydown',kd,true);return;}if(locked||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();if(/^[a-z]$/.test(k)){e.preventDefault();e.stopPropagation();key(k==='v'?'ü':k);}
  else if(k==='backspace'){e.preventDefault();key('⌫');}
  else if(/^[0-4]$/.test(k)&&(k!=='0'||neutral)){e.preventDefault();e.stopPropagation();tone=+k;draw();}};
 addEventListener('keydown',kd,true);
 const api={get:()=>({txt,tone}),ready:()=>txt.length>0&&tone>=0,lock:()=>{locked=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);},
  clear:()=>{txt='';tone=-1;draw();},onChange:null,show:(py)=>{const v=box.querySelector('#pyv');if(v){v.innerHTML=pyHTML(py);box.querySelector('#pym').innerHTML='';}}};
 draw();return api;}
// разбор слога: инициаль + финаль
const INI_ALL=['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','z','c','s','j','q','x','r','y','w'];
const splitS=s=>{const i=INI_ALL.find(x=>s.startsWith(x))||'';return {ini:i,fin:s.slice(i.length)};};
const PAIRS_ASP=[['b','p'],['d','t'],['g','k'],['z','c'],['zh','ch']];
const isPair=(a,b,L)=>L.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
function pyWhy(want,got){// want/got: {txt,tone} → подсказка по делу
 const W=splitS(want.txt),G=splitS(got.txt);const out=[];
 if(/[а-яё]/i.test(got.txt))out.push('Печатай латинскими буквами');
 else if(W.ini!==G.ini){
  if(isPair(W.ini,G.ini,PAIRS_ASP))out.push('Начало слога: слышишь выдох «х»? Предыхательный или нет?');
  else if(isPair(W.ini,G.ini,[['z','zh'],['c','ch'],['s','sh']]))out.push('Начало слога: z c s или zh ch sh? Это разные строчки');
  else if(isPair(W.ini,G.ini,[['n','l']]))out.push('Начало слога: n или l? Послушай ещё раз');
  else out.push('Начало слога (инициаль) не та');}
 if(W.fin!==G.fin&&!out.length)out.push(isPair(W.fin,G.fin,[['in','ing'],['an','ang'],['en','eng']])?`Конец слога: ${W.fin.replace(/g$/,'')} или ${W.fin.replace(/g$/,'')}g? Послушай ещё раз`:'Конец слога (финаль) не тот');
 if(want.tone!==got.tone)out.push(want.tone===0?'Тут нулевой тон: коротко и без значка':'Тон: ровно (1), вверх (2), ямкой (3) или вниз (4)?');
 return out.join('. ');}


const GRID='<svg class="g" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#D3D8E6" stroke-width=".5" fill="none"><path d="M50 4V96M4 50H96" stroke-dasharray="2 2"/><path d="M4 4L96 96M96 4L4 96" stroke-dasharray="1.5 2.5"/></g></svg>';
function hwOpts(sz,extra){return Object.assign({width:sz,height:sz,padding:sz*.08,showOutline:false,showCharacter:false,
 outlineColor:'#DCE0EB',strokeColor:'#1E2350',drawingColor:'#5B6BD8',drawingWidth:Math.round(sz/18),highlightColor:'#8E5BE8',
 strokeAnimationSpeed:1,delayBetweenStrokes:260,charDataLoader:(ch,ok)=>ok(HZDATA[ch])},extra||{});}
// одна клетка: квиз Hanzi Writer

/* ================= 9. Игра «Поймай иероглиф» =================
   Лента карточек сделана по мотивам слайдера:
   From Uiverse.io by ashwin_5681 - https://uiverse.io/ashwin_5681/tough-baboon-50
   MIT License, Copyright (c) ashwin_5681 (Ashwin A)
   (классы переименованы с приставкой lv-, чтобы не пересекаться с оформлением страниц) */
const LV_TRAP={'妈':['吗','她','好'],'吗':['妈','叫','们'],'他':['她','你','们'],'她':['他','妈','好'],'你':['们','他','我'],'们':['你','他','门'],'好':['她','妈','你'],'我':['你','好','是'],'叫':['吗','好','爸'],'爸':['妈','他','叫'],'是':['不','我','好'],'不':['是','你','们']};
/* карточки — по находке Дарьи (рубашка с плавающими пятнами):
   From Uiverse.io by syahrulnaufal - https://uiverse.io/syahrulnaufal/plastic-puma-91
   MIT License, Copyright (c) syahrulnaufal (Syahrul Naufal Tsaqib)
   фон — по находке «анимированный фон для игры» (звёзды) */
const LV3D=false;
const LVPAL='o'; // цвета образца — выбор Дарьи 27.11
const lvCard=(z,i,demo)=>`<button class="lv-card" data-z="${z}" style="--lv-k:${(i%4)*-0.37}s"${demo?' tabindex="-1"':''}><i class="lb b1"></i><i class="lb b2"></i><i class="lb b3"></i><i class="lb b4"></i><i class="la"></i><i class="lg"></i><span class="zh">${z}</span></button>`;
const lvStars=(n,seed)=>{let a=seed,o=[];const rnd=()=>(a=(a*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)o.push(`${Math.round(rnd()*1400)}px ${Math.round(rnd()*1400)}px rgba(255,255,255,${(.45+rnd()*.55).toFixed(2)})`);return o.join(',');};
(()=>{const st=document.createElement('style');st.textContent=`.lvsky .s1{box-shadow:${lvStars(260,7)}}.lvsky .s2{box-shadow:${lvStars(110,99)}}.lvsky .s3{box-shadow:${lvStars(45,1234)}}`;document.head.appendChild(st);})();
const LVSKY='<div class="lvsky" aria-hidden="true"><i class="neb n1"></i><i class="neb n2"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i></div>';
/* 3D-карусель — по находке «3D Rotating Cards»:
   From Uiverse.io by musashi-13 - https://uiverse.io/musashi-13/strange-eel-100
   MIT License, Copyright (c) musashi-13 (Karan Hathwar) */
function lvRing(list,{dur,demo}){const q=list.length;return `<div class="lv3d" style="--lv-q:${q};--lv-d:${dur}s">${list.map((z,i)=>`<div class="lv3i" style="--lv-i:${i}">${lvCard(z,i,demo)}</div>`).join('')}</div>`;}
let LVSTOP=null;
function stopGame(){if(LVSTOP){LVSTOP();LVSTOP=null;}stopRec();}
function catchGame(){const n=2,ROUNDS=12;const order=shuffle(HZ.map(h=>h[0]));let r=0,score=0,errs=0;const miss=[],ans=[];let paused=false;
 const rule=()=>{shell(n,{step:'',sub:'Сверху написано, какой иероглиф найти. Карточки едут — <b>успей нажать</b> нужную! С каждым раундом быстрее.',
   scene:`<div class="lvarena" data-pal="${LVPAL}">${LVSKY}<div class="lvdemo">${LV3D?lvRing(['你','妈','吗','他','她','好','们','是','叫','我'],{dur:24,demo:true}):lvLane(['你','妈','吗','他','她','好','们','是'],{dur:14,rev:false,demo:true})}</div></div><div class="tk">Осторожно: рядом едут похожие — <span class="zh">妈 吗</span>, <span class="zh">他 她</span>.</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть</button>`});$('#mn').onclick=round;};
 const round=()=>{if(r>=ROUNDS)return end();const c=order[r%order.length],h=HZM[c];const byPy=r%3===2&&h[2]>0&&HZ.filter(x=>x[1]===h[1]&&x[2]===h[2]).length===1;
  const dur=Math.max(5.6,13-r*0.65);let tries=0,solved=false; // чуть быстрее (Дарья 27.11)
  const fill=()=>{const traps=LV_TRAP[c].filter(x=>HZM[x]);const others=shuffle(HZ.map(x=>x[0]).filter(x=>x!==c&&!traps.includes(x)));
   const a=shuffle([c,...traps.slice(0,2),...others.slice(0,5)]),b=shuffle([traps[2]||others[5],traps[0],...others.slice(5,11)]).slice(0,8);return [a,b];};
  const [A,B]=fill();
  shell(n,{step:'раунд '+(r+1)+' / '+ROUNDS,sub:'',
   scene:`<div class="lvarena" data-pal="${LVPAL}">${LVSKY}<div class="lvq"><small>Найди</small><b>${byPy?pyHTML(toned(h[1],h[2])):'«'+esc(h[3])+'»'}</b></div>
    <div class="lvw${LV3D?' lv3dw':''}${paused?' lv-paused':''}" id="lvw">${LV3D?lvRing(shuffle([c,...A.filter(x=>x!==c).slice(0,5),...B.filter(x=>x!==c&&!A.slice(0,6).includes(x)).slice(0,4)]).slice(0,10),{dur:Math.max(9,24-r*1.2)}):lvLane(A,{dur,rev:false})+lvLane(B,{dur:dur*1.15,rev:true})}</div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="lvbar"><span>✓ ${score}</span><button class="quiet" id="pz">${paused?IC.play+' Продолжить':IC.pause+' Пауза'}</button></div>`});
  $('#pz').onclick=()=>{paused=!paused;$('#lvw').classList.toggle('lv-paused',paused);$('#pz').innerHTML=paused?IC.play+' Продолжить':IC.pause+' Пауза';};
  $$('.lv-card').forEach(b=>b.onclick=()=>{if(solved||paused)return;const v=b.dataset.z;
   if(v===c){solved=true;b.classList.add('lv-ok');$('#lvw').classList.add('lv-paused');if(!tries)score++;ans.push([c,tries]);playWord(c);
    fb(`Поймал: <span class="zh">${c}</span> ${pyHTML(toned(h[1],h[2]))} «${esc(h[3])}»`,'ok');r++;later(round,1100);}
   else{tries++;errs++;if(tries===1)miss.push(c);b.classList.remove('lv-no');void b.offsetWidth;b.classList.add('lv-no');
    fb(`Это <span class="zh">${v}</span> «${esc(HZM[v][3])}». Ищи ${byPy?pyHTML(toned(h[1],h[2])):'«'+esc(h[3])+'»'}`,'hint');
    if(tries>=2)$$(`.lv-card[data-z="${c}"]`).forEach(q=>q.classList.add('lv-help'));}});};
 const end=()=>{finish(n,{score,of:ROUNDS,errs,miss,ans},`<p>Поймано с первой попытки: ${score} из ${ROUNDS}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${[...new Set(miss)].map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}`);};
 LVSTOP=()=>{};rule();}
function lvLane(list,{dur,rev,demo}){const q=list.length;
 return `<div class="lv-slider" style="--lv-w:var(--lv-card);--lv-q:${q};--lv-d:${dur}s"${rev?' data-rev="1"':''}><div class="lv-list">${list.map((z,i)=>`<div class="lv-item" style="--lv-p:${i+1}">${lvCard(z,i+(rev?3:0),demo)}</div>`).join('')}</div></div>`;}



/* ================= 2. Лесенка: 8 ступенек для 是 不 吗 (как «Тренировка: 8 фаз» в «Тренировке лексики и иероглифики») =================
   Каждое слово идёт по ступенькам 1→8: верно — ступенька вверх, ошибка — остаётся и спросим ещё раз в следующем круге.
   Ступеньки 7–8 (по памяти) открываются, когда все три слова прошли 1–6. Варианты ответов — из всех 12 наших иероглифов. */
const LW=[
 {c:'是',py:'shì',ru:'являться · да',q:'являться',acc:['явл','быть','есть','это','да','is']},
 {c:'不',py:'bù',ru:'не',q:'не',acc:['не','нет','no','not']},
 {c:'吗',py:'ma',ru:'вопросительная частица',q:'вопросительная частица',acc:['вопрос','частиц','ли']}];
const LWC=Object.fromEntries(LW.map(w=>[w.c,w]));
const LTN={'是':4,'不':4,'吗':0};
const LLOOK={'是':['不','我','好'],'不':['是','你','们'],'吗':['妈','叫','们']};
const LPH=[null,'Пиньинь → выбери перевод','Пиньинь → напиши перевод','Перевод → напиши пиньинь и тон','Пиньинь → выбери иероглиф',
 'Слушай → выбери перевод','Слушай → напиши перевод','Перевод → выбери иероглиф','Перевод → напиши иероглиф по памяти'];
const normW=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я\s-]/g,' ').split(/[\s-]+/).filter(Boolean);
const accW=(w,v)=>{const ws=normW(v);return w.acc.some(a=>ws.some(x=>a.length<=2?x===a:x.startsWith(a)));};
const lS=()=>{S.l2=S.l2||{ph:{},log:[],n:0,ok:0};LW.forEach(w=>{if(!S.l2.ph[w.c])S.l2.ph[w.c]=1;});return S.l2;};
const lOpen7=()=>LW.every(w=>lS().ph[w.c]>=7);
const lDone=()=>LW.every(w=>lS().ph[w.c]>=9);
const lPct=()=>Math.round(LW.reduce((a,w)=>a+Math.min(lS().ph[w.c],9)-1,0)*100/(LW.length*8));
function ladHTML(cur){const L=lS();
 return `<div class="lad3" aria-label="Лесенка">${LW.map(w=>{const p=Math.min(L.ph[w.c],9);
  return `<div class="ldr${w.c===cur?' cur':''}"><span class="zh">${w.c}</span><div class="ldst">${[1,2,3,4,5,6,7,8].map(i=>`<i class="${i<p?'ok':i===p?'now':''}${i===7?' gap':''}"></i>`).join('')}</div><em>${p>8?'✓':p+'/8'}</em></div>`;}).join('')}</div>`;}
function lad(){const n=3;const L=lS();
 if(lDone())return lEnd();
 shell(n,{step:lPct()+'%',sub:'Восемь ступенек для <b>是 不 吗</b>. Верно — слово поднимается на ступеньку. Ошибся — спросим ещё раз, пока не запомнишь.',
  scene:`${ladHTML()}<div class="ldleg">${[1,2,3,4,5,6,7,8].map(i=>`<span><b>${i}</b> ${LPH[i]}</span>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Начать'}</button>`});
 $('#mn').onclick=()=>lRound();}
function lRound(){const n=3,L=lS();
 // круг: каждое слово на своей ступеньке (7–8 — только когда все прошли 1–6)
 const Q=shuffle(LW.filter(w=>{const p=L.ph[w.c];return p<=6||(p<=8&&lOpen7());}));
 if(!Q.length)return lDone()?lEnd():lad();
 let k=0;const next=()=>{if(lDone())return lEnd();if(k>=Q.length)return lRound();const w=Q[k++];lAsk(w,L.ph[w.c],ok=>{L.n++;if(ok){L.ok++;if(L.ph[w.c]<9)L.ph[w.c]++;}
   L.log.push([w.c,L.ph[w.c]-(ok?1:0),ok?1:0]);keep();send('t3p',{pct:lPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
function lAsk(w,p,done){const n=3;let answered=false;
 const head=(main,sub)=>`${ladHTML(w.c)}<div class="lq"><small>Ступенька ${p} · ${esc(LPH[p])}</small>${main}<span>${sub}</span></div>`;
 const big=(t,cls)=>`<b class="${cls}">${t}</b>`;
 const verdict=(ok,extra)=>{answered=true;
  fb(ok?`Верно! <span class="zh">${w.c}</span> ${pyHTML(w.py)} «${esc(w.ru)}»`:`Запомни: <span class="zh">${w.c}</span> ${pyHTML(w.py)} «${esc(w.ru)}»${extra||''}`,ok?'ok':'hint');
  const mn=$('#mn');mn.className='main';mn.disabled=false;mn.innerHTML='Дальше';mn.onclick=()=>done(ok);};
 const choose=(opts,right,zh,html)=>{const a=shuffle(opts);
  shell(n,{step:lPct()+'%',sub:'',scene:html,pult:`<div class="fb" id="fb"></div><div class="keys k2">${a.map((o,i)=>`<button class="key${zh?' zhk':''}" data-i="${i}">${zh?`<span class="zh">${o}</span>`:esc(o)}</button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
  $$('.keys .key').forEach(b=>b.onclick=()=>{if(answered)return;const v=a[+b.dataset.i],ok=v===right;b.classList.add(ok?'ok':'hint');
   if(!ok)$$('.keys .key').forEach(x=>{if(a[+x.dataset.i]===right)x.classList.add('ok');});$$('.keys .key').forEach(x=>x.disabled=true);verdict(ok);});};
 const typeRu=html=>{shell(n,{step:lPct()+'%',sub:'',scene:html+'<input class="inp" id="an" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Перевод по-русски">',
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Проверить</button>`});
  const inp=$('#an');const go=()=>{if(answered)return;const v=inp.value.trim();if(!v){toast('Напиши перевод');return;}inp.disabled=true;
   verdict(accW(w,v),accW(w,v)?'':` · ты написал(а): «${esc(v)}»`);};
  $('#mn').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();answered?$('#mn').click():go();}};};
 const ruOpts=()=>[w.ru,...shuffle(HZ.filter(h=>h[0]!==w.c)).slice(0,3).map(h=>h[3])];
 const zhOpts=()=>{const t=shuffle(LLOOK[w.c]).slice(0,2);return [w.c,...t,...shuffle(HZ.map(h=>h[0]).filter(c=>c!==w.c&&!t.includes(c))).slice(0,1)];};
 const snd=`<button class="snd sm" id="ps" aria-label="Послушать">${IC.snd}</button>`;
 if(p===1)choose(ruOpts(),w.ru,false,head(big(pyHTML(w.py),'lpy'),'Что это значит?'));
 else if(p===2)typeRu(head(big(pyHTML(w.py),'lpy'),'Напиши, что это значит, по-русски'));
 else if(p===3){shell(n,{step:lPct()+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),'Напечатай пиньинь и выбери тон')+'<div id="pp" class="pp"></div>',
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const P=pyPad($('#pp'),{neutral:true}),mn=$('#mn');P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  mn.onclick=()=>{if(answered)return;const g=P.get();const ok=g.txt===plain(w.py)&&g.tone===LTN[w.c];P.lock();P.show(w.py);
   verdict(ok,ok?'':` · ты напечатал(а): ${esc(toned(g.txt,g.tone)||g.txt)}${g.tone===0?' (нулевой)':''}`);};}
 else if(p===4)choose(zhOpts(),w.c,true,head(big(pyHTML(w.py),'lpy'),'Выбери иероглиф'));
 else if(p===5||p===6){const html=head(`<div class="lzr">${snd}<b class="zh lzh">${w.c}</b></div>`,p===5?'Послушай и выбери перевод':'Послушай и напиши перевод');
  if(p===5)choose(ruOpts(),w.ru,false,html);else typeRu(html);
  const ps=$('#ps');ps.onclick=()=>playWord(w.c,ps);later(()=>playWord(w.c,ps),300);}
 else if(p===7)choose(zhOpts(),w.c,true,head(big('«'+esc(w.q)+'»','lru'),'Выбери иероглиф'));
 else{shell(n,{step:lPct()+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),'Напиши иероглиф по памяти')+`<div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="quiet" id="dk">Не помню — покажи</button><button class="main" id="mn" disabled>Дальше</button>`});
  let mist=0;const box=$('#hw');
  if(!window.HanziWriter||!HZDATA[w.c]){verdict(false);return;}
  const hw=HanziWriter.create(box,w.c,hwOpts(box.clientWidth||260));
  hw.quiz({showHintAfterMisses:1,highlightOnComplete:true,onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!answered)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||answered)return;const d=$('#dk');if(d)d.remove();later(()=>verdict(mist===0,mist?' · были ошибки в чертах, потренируем ещё':''),300);}});
  $('#dk').onclick=()=>{if(answered)return;$('#dk').remove();try{hw.cancelQuiz()}catch(e){}hw.hideCharacter();fb('Смотри, как он пишется','hint');
   hw.animateCharacter({onComplete:()=>{if(box.isConnected)verdict(false);}});};}}
function lEnd(){const n=3,L=lS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 const first=L.n?Math.round(L.ok*100/L.n):100;
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log},`<p>Все три слова на вершине лесенки! Ответов: ${L.n}, верно: ${L.ok} (${first}%).</p>${miss.length?`<p>Ошибался(ась) на этих словах — можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}<button class="quiet" id="lagain">Пройти лесенку ещё раз</button>`);
 const a=$('#lagain');if(a)a.onclick=()=>{S.l2=null;keep();lad();};}

/* ================= 1. Повторяем ключи: только ключи из наших 12 иероглифов ================= */
// [ключ, название, [[наш иероглиф, номера черт ключа в нём (порядок Hanzi Writer)]]]
const KEYS=[['女','женщина',[['妈',[0,1,2]],['好',[0,1,2]],['她',[0,1,2]]]],['口','рот',[['叫',[0,1,2]],['吗',[0,1,2]]]],
 ['亻','человек',[['你',[0,1]],['他',[0,1]],['们',[0,1]]]],['父','отец',[['爸',[0,1,2,3]]]],['日','солнце',[['是',[0,1,2,3]]]],
 ['子','ребёнок',[['好',[3,4,5]]]],['小','маленький',[['你',[4,5,6]]]],['⺈','крышка',[['你',[2,3]]]],
 ['巴','удав',[['爸',[4,5,6,7]]]],['马','лошадь',[['妈',[3,4,5]],['吗',[3,4,5]]]]];
const KPH=[null,'Ключ → выбери название','Название → выбери ключ','Ключ → в каком нашем иероглифе он живёт?'];
// иероглиф из черт Hanzi Writer, черты ключа — фиолетовым
const hzKey=(c,st,sz)=>{const D=HZDATA[c];if(!D)return `<span class="zh" style="font-size:${sz*.8}px">${c}</span>`;
 return `<svg class="hzk" width="${sz}" height="${sz}" viewBox="0 0 1024 1024" role="img" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${st.includes(i)?'#8E5BE8':'#C9CEDD'}"/>`).join('')}</g></svg>`;};
const kHosts=K=>K[2].map(h=>h[0]);
const kS=()=>{S.k2=S.k2||{ph:{},log:[],n:0,ok:0};KEYS.forEach(K=>{if(!S.k2.ph[K[0]])S.k2.ph[K[0]]=1;});return S.k2;};
const kDone=()=>KEYS.every(K=>kS().ph[K[0]]>=4);
const kPct=()=>Math.round(KEYS.reduce((a,K)=>a+Math.min(kS().ph[K[0]],4)-1,0)*100/(KEYS.length*3));
const kBar=cur=>`<div class="kbar">${KEYS.map(K=>{const p=Math.min(kS().ph[K[0]],4);return `<div class="kb${K[0]===cur?' cur':''}${p>3?' ok':''}"><span class="zh">${K[0]}</span><i>${[1,2,3].map(i=>`<b class="${i<p?'ok':''}"></b>`).join('')}</i></div>`;}).join('')}</div>`;
const kCard=K=>`<div class="kyc"><span class="zh kz">${K[0]}</span><b>${esc(K[1])}</b><div class="kh">${K[2].map(([c,st])=>hzKey(c,st,50)).join('')}</div></div>`;
function keys(){const n=1;const L=kS();
 if(kDone())return kEnd();
 shell(n,{step:kPct()+'%',sub:'Посмотри на 10 <b>ключей</b>: название и где ключ живёт в наших иероглифах (фиолетовым). Потом у каждого ключа 3 ступеньки.',
  scene:`<div class="kgrid">${KEYS.map(kCard).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Я посмотрел(а), начать'}</button>`});
 $('#mn').onclick=()=>kRound();}
function kRound(){const L=kS();const Q=shuffle(KEYS.filter(K=>L.ph[K[0]]<=3));
 if(!Q.length)return kEnd();let k=0;
 const next=()=>{if(kDone())return kEnd();if(k>=Q.length)return kRound();const K=Q[k++];kAsk(K,L.ph[K[0]],ok=>{L.n++;if(ok){L.ok++;L.ph[K[0]]++;}
  L.log.push([K[0],L.ph[K[0]]-(ok?1:0),ok?1:0]);keep();send('t1p',{pct:kPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
function kAsk(K,p,done){const n=1;let answered=false;
 const head=(main,sub)=>`${kBar(K[0])}<div class="lq"><small>Ступенька ${p} из 3 · ${esc(KPH[p])}</small>${main}<span>${sub}</span></div>`;
 const show=`<div class="khost">${K[2].map(([c,st])=>`<div>${hzKey(c,st,60)}<small>${esc(HZM[c][3])}</small></div>`).join('')}</div>`;
 const verdict=ok=>{answered=true;
  fb(`${ok?'Верно!':'Запомни:'} <span class="zh">${K[0]}</span> «${esc(K[1])}» — в ${K[2].map(h=>`<span class="zh">${h[0]}</span>`).join(' ')}`,ok?'ok':'hint');
  const sc=$('.lq>span');if(sc)sc.outerHTML=show;
  const mn=$('#mn');mn.disabled=false;mn.innerHTML='Дальше';mn.onclick=()=>done(ok);};
 const choose=(opts,isRight,zh,html)=>{const a=shuffle(opts);
  shell(n,{step:kPct()+'%',sub:'',scene:html,pult:`<div class="fb" id="fb"></div><div class="keys k2">${a.map((o,i)=>`<button class="key${zh?' zhk':''}" data-i="${i}">${zh?`<span class="zh">${o}</span>`:esc(o)}</button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
  $$('.keys .key').forEach(b=>b.onclick=()=>{if(answered)return;const ok=isRight(a[+b.dataset.i]);b.classList.add(ok?'ok':'hint');
   if(!ok)$$('.keys .key').forEach(x=>{if(isRight(a[+x.dataset.i]))x.classList.add('ok');});$$('.keys .key').forEach(x=>x.disabled=true);verdict(ok);});};
 const others=shuffle(KEYS.filter(x=>x!==K)).slice(0,3);
 if(p===1)choose([K[1],...others.map(x=>x[1])],v=>v===K[1],false,head(`<b class="zh kbig">${K[0]}</b>`,'Как называется этот ключ?'));
 else if(p===2)choose([K[0],...others.map(x=>x[0])],v=>v===K[0],true,head(`<b class="lru">«${esc(K[1])}»</b>`,'Найди этот ключ'));
 else{const hosts=kHosts(K),right=shuffle(hosts)[0];const wrong=shuffle(HZ.map(h=>h[0]).filter(c=>!hosts.includes(c))).slice(0,3);
  choose([right,...wrong],v=>hosts.includes(v),true,head(`<b class="zh kbig">${K[0]}</b>`,`«${esc(K[1])}» — в каком из наших иероглифов он живёт?`));}}
function kEnd(){const n=1,L=kS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log},`<p>Все 10 ключей прошли 3 ступеньки! Ответов: ${L.n}, верно: ${L.ok}.</p>${miss.length?`<p>На этих ключах были ошибки, посмотри на них ещё раз:</p><div class="kgrid sm">${KEYS.filter(K=>miss.includes(K[0])).map(kCard).join('')}</div>`:''}<button class="quiet" id="kagain">Пройти ключи ещё раз</button>`);
 const a=$('#kagain');if(a)a.onclick=()=>{S.k2=null;keep();keys();};}

/* ================= 5. Пропись: 什 么 名 字 (смотри → обведи 2 раза → по памяти) ================= */
const PR=[['什','shén','что (в 什么)'],['么','me','в 什么'],['名','míng','имя (в 名字)'],['字','zì','знак (в 名字)']];
const PRST=['Смотри, как пишется','Обведи по контуру','Ещё раз по контуру','Напиши по памяти'];
function propis(){const n=5;let ci=0,st=0,errs=0;const log=[];
 const step=()=>{if(ci>=PR.length)return finish(n,{score:log.filter(x=>x[2]).length,of:PR.length,errs,log},`<p>Все 4 знака прописаны: <span class="zh">什 么 名 字</span>.</p>${errs?`<p>Ошибок в чертах: ${errs}. Пропиши ещё раз на листочке те, где ошибался.</p>`:'<p>Без ошибок в чертах! 🏆</p>'}`);
  const [c,py,ru]=PR[ci];
  shell(n,{step:(ci+1)+' / 4 · '+(st+1)+' / 4',sub:'',
   scene:`<div class="lq">${st===3?"":`<b class="zh" style="font-size:34px">${c}</b>`} <span class="py">${esc(py)}</span> <small>«${esc(ru)}»</small></div><div class="tk"><b>${PRST[st]}</b></div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div>${st===0?'<button class="quiet" id="rp">↻ Ещё раз</button>':''}${st===3?'<button class="quiet" id="dk">Не помню — покажи</button>':''}<button class="main" id="mn"${st===0?'':' disabled'}>Дальше</button>`});
  const box=$('#hw'),mn=$('#mn');const go=()=>{st++;if(st>3){st=0;ci++;}step();};
  if(!window.HanziWriter||!HZDATA[c]){mn.disabled=false;mn.onclick=go;return;}
  const sz=box.clientWidth||260;
  if(st===0){const hw=HanziWriter.create(box,c,hwOpts(sz,{showOutline:true}));const an=()=>{hw.hideCharacter();hw.animateCharacter();};later(an,300);$('#rp').onclick=an;mn.onclick=go;return;}
  let mist=0,done=false;const hw=HanziWriter.create(box,c,hwOpts(sz,{showOutline:st<3}));
  hw.quiz({showHintAfterMisses:st<3?1:2,highlightOnComplete:true,
   onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!done)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||done)return;done=true;errs+=mist;const d=$('#dk');if(d)d.remove();
    if(st===3)log.push([c,mist,mist===0]);
    fb(mist?'Готово · были ошибки в чертах':'Отлично, без ошибок!',mist?'hint':'ok');mn.disabled=false;mn.onclick=go;}});
  const dk=$('#dk');if(dk)dk.onclick=()=>{if(done)return;done=true;dk.remove();try{hw.cancelQuiz()}catch(e){}errs++;log.push([c,'показ',false]);
   fb('Смотри, как он пишется, и потом напиши на листочке','hint');hw.showOutline();hw.animateCharacter({onComplete:()=>{mn.disabled=false;mn.onclick=go;}});};};
 step();}

/* ================= 6. Мемори — запасная игра (из урока 11) ================= */
const MEM=[['你','ты'],['我','я'],['好','хорошо'],['叫','зваться'],['妈','мама'],['他','он'],['她','она'],['吗','вопрос да/нет'],['是','являться · да'],['不','не'],['什么','что? какой?'],['名字','имя']];
function memo(){const n=6,L=MEM,NP=L.length;
 const cards=shuffle(L.flatMap(([a,ru],i)=>[{i,k:'zh',t:a},{i,k:'ru',t:ru}]));
 shell(n,{step:'пар: 0 / '+NP,sub:'Открывай по <b>две</b> карточки и найди к иероглифу его перевод.',
  scene:`<div class="mhud"><span>⏱ <b id="mt">0:00</b></span><span>ходов: <b id="mm">0</b></span></div><div class="mem" id="mg">${cards.map((c,j)=>`<button class="mc" data-j="${j}" aria-label="Карточка ${j+1}"><span class="mcb"><i>汉</i></span><span class="mcf ${c.k}${c.t.length>8?' long':''}">${esc(c.t)}</span></button>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div>`});
 let open=[],moves=0,pairs=0,errs=0,lock=false;const t0=Date.now(),conf=[];
 const tick=()=>{const s=Math.floor((Date.now()-t0)/1000);const el=$('#mt');if(!el)return;el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');later(tick,1000);};tick();
 $$('.mc').forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('up'))return;const c=cards[+b.dataset.j];
  b.classList.add('up');open.push([b,c]);if(open.length<2)return;moves++;$('#mm').textContent=moves;const [[b1,c1],[b2,c2]]=open;open=[];
  if(c1.i===c2.i){pairs++;setCnt('пар: '+pairs+' / '+NP);later(()=>{b1.classList.add('ok');b2.classList.add('ok');},250);
   const z=L[c1.i][0];if(z.length===1)playWord(z);fb(`<span class="zh">${esc(z)}</span> — «${esc(L[c1.i][1])}»`,'ok');if(pairs===NP)later(end,1400);}
  else{errs++;lock=true;conf.push([c1.t,c2.t]);b1.classList.add('no');b2.classList.add('no');fb('Не пара — запомни, где они лежат','hint');
   later(()=>{b1.classList.remove('up','no');b2.classList.remove('up','no');lock=false;},950);}});
 function end(){const sec=Math.round((Date.now()-t0)/1000);const hw=moves%10===1&&moves%100!==11?'ход':(moves%10>=2&&moves%10<=4&&(moves%100<12||moves%100>14))?'хода':'ходов';
  finish(n,{score:NP,of:NP,moves,errs,sec,conf:conf.slice(0,20)},`<p>Все ${NP} пар найдены за ${moves} ${hw} · ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}</p><div class="chips">${L.map(([a,ru])=>`<span><span class="zh">${esc(a)}</span> ${esc(ru)}</span>`).join('')}</div>`);}}

/* ================= 5. Диктант: in / ing + повторение (ТОЛЬКО записи учителя) ================= */
// Порядок одинаковый у всех — учитель может диктовать сама по списку из кабинета.
const DICT=['bing1','mang2','min2','fen1','cheng2','ban1','ling2','peng4','kan4','bin1','men2','gang3','ting1','zhen4','lan3','nin2','sheng3','tang2'];
const dParse=id=>{const m=/^([a-z]+)([1-4])$/.exec(id);const base=m[1],t=+m[2];return {id,base,t,py:toned(base,t),...splitS(base)};};
async function dict(){const n=5;shell(n,{step:'',scene:'<div class="tk">Загружаю голос учителя…</div>'});
 let have=null;try{const r=await fetch(VOICE+'index.json',{cache:'no-store'});if(r.ok)have=await r.json();}catch(e){}
 if(S.cur!==n)return;
 const items=DICT.filter(id=>!have||have[id]).map(dParse);
 if(!items.length){shell(n,{step:'',scene:'<div class="tk">Задание откроется чуть позже: учитель ещё записывает слоги.</div>',pult:'<button class="main" id="mn">К списку заданий</button>'});$('#mn').onclick=list;return;}
 let k=0,score=0;const miss=[],ans=[];
 const rule=()=>{shell(n,{step:'правило',sub:'<b>in</b>, <b>an</b>, <b>en</b> — не носовые: язык подушечкой (в in на i лицо уходит в улыбку). <b>ing</b>, <b>ang</b>, <b>eng</b> — носовые: язык уходит назад, как голова черепашки прячется в панцирь, кончик языка никуда не заворачиваем.',
   scene:`<div class="dpair"><div><b class="py">in · an · en</b><small>bīn · bān · bēn</small></div><div><b class="py">ing · ang · eng</b><small>bīng · bāng · bēng</small></div></div><div class="tk">Учитель скажет ${items.length} слогов. Слушай и выбирай: <b>1</b> — без носа, <b>2</b> — носовой.</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=one;};
 const one=()=>{if(k>=items.length)return finish(n,{score,of:items.length,miss,ans},
   `<p>С первого раза: ${score} из ${items.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);
  const it=items[k];const nas=/ng$/.test(it.base);let tries=0;
  shell(n,{step:(k+1)+' / '+items.length,sub:'Послушай голос учителя. Какой это звук: без носа или носовой?',
   scene:`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="nzc"><button class="nzb" data-v="1"><b>1</b><span>без носа</span><small>in · an · en</small></button><button class="nzb" data-v="2"><b>2</b><span>носовой</span><small>ing · ang · eng</small></button></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
  const play=()=>playVoice(it.id,$('#ps'));$('#ps').onclick=play;later(play,350);
  const mn=$('#mn');let done=false;
  $$('.nzb').forEach(bt=>bt.onclick=()=>{if(done)return;const ok=(bt.dataset.v==='2')===nas;
   if(ok){done=true;bt.classList.add('ok');if(!tries)score++;ans.push([it.py,nas?'носовой':'без носа',!tries]);
    fb('Верно: '+pyHTML(it.py)+(nas?' — носовой, язык назад':' — без носа, язык подушечкой'),'ok');later(()=>playVoice(it.id),150);}
   else{tries++;if(tries===1)miss.push(it.py);bt.classList.add('no');
    if(tries>=1){done=true;ans.push([it.py,nas?'без носа':'носовой',false]);$$('.nzb').forEach(x=>{if((x.dataset.v==='2')===nas)x.classList.add('ok');});
     fb('Это '+pyHTML(it.py)+(nas?' — носовой: в конце ng, язык уходит назад':' — без носа: в конце n, язык подушечкой'),'hint');later(()=>playVoice(it.id),150);}}
   if(done){mn.disabled=false;mn.textContent=k+1<items.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};}});};
 rule();}

/* ================= 4. Расставь тоны: диалог пиньинем без тонов ================= */
// слово: [пиньинь без тонов (слоги через пробел), тоны слогов, перевод слова для списка «как правильно»]
const TD=[
 ['Сяо Мин','Привет!',[['ni hao',[3,3],'привет']]],
 ['Сяо Мэй','Привет! Меня зовут Сяо Мэй.',[['ni hao',[3,3],'привет'],['wo',[3],'я'],['jiao',[4],'звать'],['xiao mei',[3,3],'Сяо Мэй',1]]],
 ['Сяо Мин','Меня зовут Сяо Мин.',[['wo',[3],'я'],['jiao',[4],'звать'],['xiao ming',[3,2],'Сяо Мин',1]]],
 ['Сяо Мэй','Он твой папа?',[['ta',[1],'он'],['shi',[4],'являться'],['ni',[3],'ты'],['ba ba',[4,0],'папа'],['ma',[0],'вопросительная частица']]],
 ['Сяо Мин','Да, он мой папа.',[['shi',[4],'да'],['ta',[1],'он'],['shi',[4],'являться'],['wo',[3],'я'],['ba ba',[4,0],'папа']]],
 ['Сяо Мэй','Она твоя мама?',[['ta',[1],'она'],['shi',[4],'являться'],['ni',[3],'ты'],['ma ma',[1,0],'мама'],['ma',[0],'вопросительная частица']]],
 ['Сяо Мин','Нет, она не моя мама.',[['bu shi',[2,4],'нет, не является'],['ta',[1],'она'],['bu shi',[2,4],'не является'],['wo',[3],'я'],['ma ma',[1,0],'мама']]],
 ['Папа','Привет вам!',[['ni men hao',[3,0,3],'привет вам (всем)']]]];
const TPART=[[0,1,2,3],[4,5,6,7]];
// все слоги по порядку: {l: строка, w: слово, s: слог в слове, b: без тона, t: верный тон}
const TSYL=[];TD.forEach((L,l)=>L[2].forEach((W,w)=>W[0].split(' ').forEach((b,s)=>TSYL.push({l,w,s,b,t:W[1][s],cap:/^xiao/.test(W[0])&&s===0,fix:!!W[3]}))));
const TQ=TSYL.filter(x=>!x.fix).length;
const wPy=W=>{const sy=W[0].split(' ');const sep=/^(ni hao|bu shi)$/.test(W[0])?' ':'';const h=sy.map((b,i)=>{let v=toned(b,W[1][i]);if(i===0&&/^xiao/.test(W[0]))v=v[0].toUpperCase()+v.slice(1);return `<span class="t${W[1][i]}">${esc(v)}</span>`;});return W[0]==='ni men hao'?h[0]+h[1]+' '+h[2]:h.join(sep);};
const tShow=(x,t)=>{const v=t==null||t<0?x.b:toned(x.b,t);return x.cap?v[0].toUpperCase()+v.slice(1):v;};
function tones(){const n=4;S.t4=S.t4||{a:{},part:0};const A=S.t4;
 const draw=()=>{const part=A.part,lines=TPART[part];const idx=TSYL.map((x,i)=>i).filter(i=>lines.includes(TSYL[i].l)&&!TSYL[i].fix);const all=TSYL.map((x,i)=>i).filter(i=>lines.includes(TSYL[i].l));
  let sel=idx.find(i=>A.a[i]==null);if(sel==null)sel=idx[0];
  shell(n,{step:'часть '+(part+1)+' / 2',sub:'Это диалог <b>пиньинем без тонов</b>. Нажми на слог, потом на его тон. Нулевой тон — кнопка «0». Имена уже с тонами.',
   scene:`<div class="tdlg">${lines.map(l=>`<div class="tdl"><div class="tdw">${esc(TD[l][0])}</div><div class="tds">${TD[l][2].map((W,w)=>`<span class="tdword">${all.filter(i=>TSYL[i].l===l&&TSYL[i].w===w).map(i=>TSYL[i].fix?`<span class="tsy fix">${esc(tShow(TSYL[i],TSYL[i].t))}</span>`:`<button class="tsy${A.a[i]!=null?' set t'+A.a[i]:''}" data-i="${i}">${esc(tShow(TSYL[i],A.a[i]))}</button>`).join('')}</span>`).join('')}</div><small>${esc(TD[l][1])}</small></div>`).join('')}</div>`,
   pult:`<div class="tpad"><div class="fb" id="fb"></div><div class="keys k5">${[1,2,3,4,0].map(t=>`<button class="key tkey" data-t="${t}">${t?TSVG(t):'<b>0</b>'}<small>${t?t+' тон':'нулевой'}</small></button>`).join('')}</div>
    <button class="main" id="mn" disabled>${part?'Проверить':'Дальше: часть 2'}</button></div>`});
  const mark=()=>{$$('.tsy').forEach(b=>b.classList.toggle('cur',+b.dataset.i===sel));const left=idx.filter(i=>A.a[i]==null).length;
   $('#mn').disabled=left>0;fb(left?`Осталось расставить: ${left}`:'Все тоны расставлены'+(part?' — нажми «Проверить»':''),'');};
  $$('.tsy').forEach(b=>b.onclick=()=>{sel=+b.dataset.i;mark();});
  const setT=t=>{if(sel==null)return;A.a[sel]=t;keep();const b=$(`.tsy[data-i="${sel}"]`);b.className='tsy set t'+t;b.textContent=tShow(TSYL[sel],t);
   const after=idx.filter(i=>i>sel&&A.a[i]==null),before=idx.filter(i=>A.a[i]==null);sel=after.length?after[0]:before.length?before[0]:sel;mark();};
  $$('.tkey').forEach(b=>b.onclick=()=>setT(+b.dataset.t));
  tKey=e=>{if(!$('.tdlg'))return;if(/^[0-4]$/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();setT(+e.key);}};
  $('#mn').onclick=()=>{if(part===0){A.part=1;keep();draw();}else check();};mark();};
 const check=()=>{const wrongW=[],seen=new Set();let ok=0;
  TSYL.forEach((x,i)=>{if(x.fix)return;if(A.a[i]===x.t)ok++;else{const W=TD[x.l][2][x.w];const key=W[0];if(!seen.has(key)){seen.add(key);wrongW.push(W);}}});
  const res={score:ok,of:TQ,miss:wrongW.map(W=>W[0].split(' ').map((b,s)=>toned(b,W[1][s])).join('')),ans:TSYL.map((x,i)=>[x,i]).filter(([x])=>!x.fix).map(([x,i])=>[tShow(x,x.t),tShow(x,A.a[i]),A.a[i]===x.t?1:0])};
  const line=l=>`<div class="tdl"><div class="tdw">${esc(TD[l][0])}</div><div class="tds">${TD[l][2].map((W,w)=>`<span class="tdword">${TSYL.map((x,i)=>[x,i]).filter(([x])=>x.l===l&&x.w===w).map(([x,i])=>x.fix?`<span class="tsy fix">${esc(tShow(x,x.t))}</span>`:A.a[i]===x.t?`<span class="tsy set t${x.t}">${esc(tShow(x,x.t))}</span>`:`<span class="tsy bad"><s>${esc(tShow(x,A.a[i]))}</s>${esc(tShow(x,x.t))}</span>`).join('')}</span>`).join('')}</div><small>${esc(TD[l][1])}</small></div>`;
  const words=wrongW.map(W=>`<div class="twr"><b>${wPy(W)}</b><small>${esc(W[2])}</small></div>`).join('');
  const notes=[];if(wrongW.some(W=>W[0]==='bu shi'))notes.push('不 перед 4-м тоном пишем и читаем <b>bú</b> (2-й тон): bú shì.');
  if(wrongW.some(W=>W[1].includes(0)))notes.push('ma (вопрос), men и второй слог в māma, bàba — <b>нулевой тон</b>, без значка.');
  if(wrongW.some(W=>W[1].join()==='3,3'))notes.push('nǐ hǎo пишем 3 + 3, хотя говорим 2 + 3.');
  tKey=null;shell(n,{step:'проверка',sub:'',
   scene:`<div class="tres"><b>Верно ${ok} из ${TQ}</b>${ok===TQ?'<span>Ни одной ошибки!</span>':'<span>Ошибки — красным: зачёркнут твой тон, рядом правильный.</span>'}</div>
    <div class="tdlg">${TD.map((_,l)=>line(l)).join('')}</div>
    ${wrongW.length?`<div class="twl"><h3>Запомни, как правильно:</h3>${words}${notes.length?`<div class="tnote">${notes.join('<br>')}</div>`:''}</div>`:''}`,
   pult:`<button class="main" id="mn">Готово</button><button class="quiet" id="ag">Расставить тоны ещё раз</button>`});
  $('#mn').onclick=()=>{S.t4=null;keep();finish(n,res,`<p>Тоны верно: ${ok} из ${TQ}.</p>${res.miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${res.miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);};
  $('#ag').onclick=()=>{send('t4try_'+Date.now().toString(36),res);S.t4={a:{},part:0};keep();draw();};
  send('t4p',res);};
 draw();}
let tKey=null;addEventListener('keydown',e=>{if(tKey)tKey(e);},true);

/* ================= список, старт, итоги ================= */
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>Как тебя зовут?</h2>
  <p class="lead">Задания урока 12: ключи, игра с карточками, лесенка для 是 不 吗, «Расставь тоны», пропись 什 么 名 字 и мемори. Делай по номерам.</p>
  <input class="inp" id="nm" autocomplete="given-name" placeholder="Имя и буква фамилии" value="${esc(S.name||'')}">
  <button class="main" id="go">Начать →</button></div></div>`;
 const go=()=>{const v=$('#nm').value.trim();if(!v){$('#nm').focus();toast('Напиши своё имя');return;}
  if(v!==S.name){S.name=v;S.sid=S.sid||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));}keep();flush();list();};
 $('#go').onclick=go;$('#nm').onkeydown=e=>{if(e.key==='Enter')go();};}
function list(){clearTimers();stopGame();try{curA&&curA.pause()}catch(e){}if(!S.name)return start();S.cur=0;keep();
 const first=[...Array(NT).keys()].map(i=>i+1).find(i=>!S.done[i]);
 $('#app').innerHTML=`<div class="scr list fade">${topHTML()}${pbarHTML()}<div class="pan n">
  <h2>Задания по порядку</h2><p class="lead">Делай задания <b>по номерам: 1, 2, 3…</b> Сделанные отмечаются ✓, шкала наверху показывает, сколько готово.${isTest()?'<br><b>Режим учителя: всё открыто, ничего не сохраняется.</b>':''}</p>
  <div class="olist">${TASKS.slice(1).map((T,i)=>{const n=i+1,dn=!!S.done[n],now=!dn&&n===first;
   return `<button class="ti n tile${dn?' done':now?' hot':' todo'}" data-n="${n}"><span class="no">${n}</span><span class="tt"><b>${EMO[n]} ${esc(T.t)}</b><small>${esc(T.s)}</small></span>${dn?'<span class="st">✓ готово</span>':''}</button>`;}).join('')}</div>
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=[],X=[];for(let i=1;i<=NT;i++)(S.done[i]?D:X).push(i);send('itogi',{done:D.length,of:NT,left:X});
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}${y&&r?`<small>верно: ${r.score} из ${r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${X.length?`<div class="left"><h3>⏳ Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  <div class="foot"><button class="main" id="go">К списку заданий</button></div></div></div>`;
 $$('.go').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());$('#go').onclick=list;topOn();}

/* клавиатура на компьютере: цифры выбирают ответ, Enter — главная кнопка */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
 if(/^[1-9]$/.test(e.key)){const k=$$('.keys .key:not(.pt), #kk [data-v]')[+e.key-1];if(k&&!k.disabled){k.click();e.preventDefault();}}
 else if(e.key==='Enter'){const m=$('#mn')||$('#nx')||$('#go');if(m&&!m.disabled){m.click();e.preventDefault();}}});

/*__BOOT__*/
try{const q=new URLSearchParams(location.search).get('name');if(q){if(q!==S.name){S.name=q;S.sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}keep();}}catch(e){}
flush();
const h=location.hash.match(/^#t(\d+)$/);
if(S.name&&h&&TASKS[+h[1]])TASKS[+h[1]].run();else list();
