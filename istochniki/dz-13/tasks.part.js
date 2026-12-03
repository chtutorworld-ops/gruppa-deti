/* ---------- данные ---------- */
const TASKS=[null,
 {t:'Поймай иероглиф',s:'Разминка: карточки едут, лови наш иероглиф',run:()=>catchGame()},
 {t:'Носовой или нет?',s:'Голос учителя: in an en или ing ang eng',run:()=>nasal()},
 {t:'Какая финаль?',s:'Голос учителя: выбери одну из шести',run:()=>finals()},
 {t:'Лесенка 8 фаз: 什么 и 名字',s:'Новые слова: от пиньиня до письма по памяти',run:()=>lad()},
 {t:'Пишем по памяти: 什 么 名 字',s:'Обведи → напиши сам → вспомни по слову',run:()=>memLadder()},
 {t:'Вопрос и ответ',s:'叫什么名字？ — выбери подходящий ответ',run:()=>qa()},
 {t:'Найди ошибку',s:'Одна плитка в вопросе лишняя или неверная',run:()=>findErr()},
 {t:'Маджонг ключей',s:'Пары костей с одним ключом: 十 夕 子 亻 宀 口',run:()=>mahjong()},
 {t:'Мемори',s:'Пары: иероглиф + перевод, наши и 什么, 名字',run:()=>memo()}];
/* ---------- данные ---------- */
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


let LVSTOP=null;
function stopGame(){if(LVSTOP){LVSTOP();LVSTOP=null;}if(MJ){MJ();MJ=null;}stopRec();}
const GRID='<svg class="g" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#D3D8E6" stroke-width=".5" fill="none"><path d="M50 4V96M4 50H96" stroke-dasharray="2 2"/><path d="M4 4L96 96M96 4L4 96" stroke-dasharray="1.5 2.5"/></g></svg>';
function hwOpts(sz,extra){return Object.assign({width:sz,height:sz,padding:sz*.08,showOutline:false,showCharacter:false,
 outlineColor:'#DCE0EB',strokeColor:'#1E2350',drawingColor:'#5B6BD8',drawingWidth:Math.round(sz/18),highlightColor:'#8E5BE8',
 strokeAnimationSpeed:1,delayBetweenStrokes:260,charDataLoader:(ch,ok)=>ok(HZDATA[ch])},extra||{});}
// одна клетка: квиз Hanzi Writer
/* ================= 1. Игра «Поймай иероглиф» (как в ДЗ 11 и уроке 12) =================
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
function catchGame(){const n=1,ROUNDS=12;const order=shuffle(HZ.map(h=>h[0]));let r=0,score=0,errs=0;const miss=[],ans=[];let paused=false;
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
 const end=()=>{finish(n,{score,of:ROUNDS,errs,miss,ans},`<p>Поймано с первой попытки: ${score} из ${ROUNDS}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${[...new Set(miss)].map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}${kcBox()}`);};
 LVSTOP=()=>{};rule();}
function lvLane(list,{dur,rev,demo}){const q=list.length;
 return `<div class="lv-slider" style="--lv-w:var(--lv-card);--lv-q:${q};--lv-d:${dur}s"${rev?' data-rev="1"':''}><div class="lv-list">${list.map((z,i)=>`<div class="lv-item" style="--lv-p:${i+1}">${lvCard(z,i+(rev?3:0),demo)}</div>`).join('')}</div></div>`;}



/* ---------- ссылка на «Тренировку лексики и иероглифики» (8 фаз) — просьба Дарьи 03.12 ---------- */
const kcURL=()=>'../kartochki/?name='+encodeURIComponent(S.name||'')+'#3';
const kcBox=()=>`<div class="kcbox"><b>Было трудно узнавать иероглифы?</b><span>Потренируйся в «Тренировке лексики и иероглифики»: 8 фаз на все наши 12 иероглифов.</span><a class="quiet kca" href="${kcURL()}" target="_blank" rel="noopener">🃏 Открыть тренировку 8 фаз →</a></div>`;
const vpy=id=>{const m=/^([a-z]+)([1-4])$/.exec(id);return toned(m[1],+m[2]);};

/* ================= 2. Носовой или нет? (ТОЛЬКО записи учителя) ================= */
const NAS_N=['bin1','bin4','lin2','lin3','lin4','min2','min3','nin2','pin1','pin2','ban1','gan3','kan4','lan3','man2','pan4','tan2','zhan1','ben1','ben3','chen2','fen1','men2','pen4','shen3','zhen4'];
const NAS_G=['bing1','bing4','ling2','ling3','ling4','ming2','ming3','ning2','ping1','ping2','ting1','ding4','bang1','gang3','kang4','lang3','mang2','pang4','tang2','zhang1','beng1','beng3','cheng2','feng1','meng2','peng4','sheng3','zheng4'];
function nasal(){const n=2;const items=shuffle([...shuffle(NAS_N).slice(0,8).map(id=>({id,ng:false})),...shuffle(NAS_G).slice(0,8).map(id=>({id,ng:true}))]);
 let k=0,score=0;const miss=[],ans=[];
 const rule=()=>{shell(n,{step:'',sub:'Послушай слог и реши: конец <b>без носа</b> (n) или <b>носовой</b> (ng)?',
   scene:`<div class="srule nr"><div class="nrl"><span class="nb1">1 — без носа: in an en</span><span class="nb2">2 — носовой: ing ang eng</span></div><p>Без носа: язык как у <b>n</b>, кончик за верхними зубами.<br>Носовой: язык уходит назад, как черепашка прячет голову.</p></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=one;};
 const one=()=>{if(k>=items.length)return finish(n,{score,of:items.length,miss,ans},`<p>Верно с первого раза: ${score} из ${items.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);
  const it=items[k];let first=true,solved=false;
  shell(n,{step:(k+1)+' / '+items.length,sub:'Без носа или носовой?',
   scene:`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="tk" id="pa">&nbsp;</div>`,
   pult:`<div class="fb" id="fb"></div><div class="keys k2"><button class="key nk nb1" data-v="0"><b>1</b> без носа<small>in · an · en</small></button><button class="key nk nb2" data-v="1"><b>2</b> носовой<small>ing · ang · eng</small></button></div><button class="main soft" id="mn">${IC.snd} Послушать ещё раз</button>`});
  const play=()=>playVoice(it.id,$('#ps'));$('#ps').onclick=play;$('#mn').onclick=play;later(play,350);
  $$('.nk').forEach(b=>b.onclick=()=>{if(solved)return;const v=b.dataset.v==='1';
   if(v===it.ng){solved=true;b.classList.add('ok');if(first)score++;ans.push([vpy(it.id),first]);$('#pa').innerHTML=pyHTML(vpy(it.id));
    fb((first?'Верно! ':'Да. ')+pyHTML(vpy(it.id))+(it.ng?' — носовой, язык ушёл назад':' — без носа, язык как у n'),'ok');$$('.nk').forEach(q=>q.disabled=true);
    const mn=$('#mn');mn.className='main';mn.innerHTML=k+1<items.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};}
   else{if(first){first=false;miss.push(vpy(it.id));}shake(b);fb('Послушай ещё раз: куда уходит язык в конце?','hint');}});};
 rule();}

/* ================= 3. Какая финаль? in ing an ang en eng (ТОЛЬКО записи учителя) ================= */
const FIN6=['in','ing','an','ang','en','eng'];
const finOf=id=>{const b=id.replace(/[1-4]$/,'');return FIN6.slice().sort((a,c)=>c.length-a.length).find(f=>b.endsWith(f));};
function finals(){const n=3;const all=[...NAS_N,...NAS_G];
 const items=shuffle(FIN6.flatMap(f=>shuffle(all.filter(id=>finOf(id)===f)).slice(0,2)));
 let k=0,score=0;const miss=[],ans=[];
 const rule=()=>{shell(n,{step:'',sub:'Послушай слог и выбери, <b>какая у него финаль</b>: шесть кнопок, три пары.',
   scene:`<div class="srule nr"><p>Сначала слушай <b>гласную</b>: i, a или e?<br>Потом <b>конец</b>: без носа (n) или носовой (ng)?</p><div class="nrl"><span class="nb1">in · an · en — без носа</span><span class="nb2">ing · ang · eng — носовой</span></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=one;};
 const one=()=>{if(k>=items.length)return finish(n,{score,of:items.length,miss,ans},`<p>Верно с первого раза: ${score} из ${items.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);
  const id=items[k],want=finOf(id);let first=true,solved=false;const got=[];
  shell(n,{step:(k+1)+' / '+items.length,sub:'Какая финаль?',
   scene:`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="tk" id="pa">&nbsp;</div>`,
   pult:`<div class="fb" id="fb"></div><div class="keys k2 f6">${FIN6.map((f,i)=>`<button class="key nk ${/g$/.test(f)?'nb2':'nb1'}" data-f="${f}"><b>${f}</b><small>${/g$/.test(f)?'носовой':'без носа'}</small></button>`).join('')}</div><button class="main soft" id="mn">${IC.snd} Послушать ещё раз</button>`});
  const play=()=>playVoice(id,$('#ps'));$('#ps').onclick=play;$('#mn').onclick=play;later(play,350);
  $$('.f6 .key').forEach(b=>b.onclick=()=>{if(solved)return;const f=b.dataset.f;got.push(f);
   if(f===want){solved=true;b.classList.add('ok');if(first)score++;ans.push([vpy(id),got.join(' · '),first]);$('#pa').innerHTML=pyHTML(vpy(id));
    fb((first?'Верно! ':'Да. ')+pyHTML(vpy(id))+' — финаль <b>'+want+'</b>','ok');$$('.f6 .key').forEach(q=>q.disabled=true);
    const mn=$('#mn');mn.className='main';mn.innerHTML=k+1<items.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};}
   else{if(first){first=false;miss.push(vpy(id));}shake(b);
    fb(f.replace(/g$/,'')===want.replace(/g$/,'')?'Гласная верная! А конец: без носа или носовой? Послушай ещё раз':'Послушай гласную: i, a или e?','hint');}});};
 rule();}

/* ================= 4. Лесенка 8 фаз: 什么 и 名字 (как «Тренировка: 8 фаз» в «Тренировке лексики и иероглифики») =================
   Верно — слово поднимается на ступеньку. Ошибка — остаётся и спросим ещё раз в следующем круге (не откатываем).
   Ступеньки 7–8 открываются, когда оба слова прошли 1–6. Звук — диктор (синтез) целым словом, записи Дарьи тут не звучат. */
const LW=[
 {c:'什么',py:'shénme',syl:['shen','me'],tn:[2,0],ru:'что? какой?',q:'что? / какой?',acc:['что','как','чего','what']},
 {c:'名字',py:'míngzi',syl:['ming','zi'],tn:[2,0],ru:'имя',q:'имя',acc:['имя','имен','зовут','name','назван']}];
const LLOOK={'什么':['名字','他们','妈妈','你们'],'名字':['什么','你们','爸爸','他们']};
const LPH=[null,'Пиньинь → выбери перевод','Пиньинь → напиши перевод','Перевод → напиши пиньинь и тоны','Пиньинь → выбери иероглифы',
 'Слушай → выбери перевод','Слушай → напиши перевод','Перевод → выбери иероглифы','Перевод → напиши иероглифы по памяти'];
const normW=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я\s-]/g,' ').split(/[\s-]+/).filter(Boolean);
const accW=(w,v)=>{const ws=normW(v);return w.acc.some(a=>ws.some(x=>a.length<=2?x===a:x.startsWith(a)));};
const lS=()=>{S.l4=S.l4||{ph:{},log:[],n:0,ok:0};LW.forEach(w=>{if(!S.l4.ph[w.c])S.l4.ph[w.c]=1;});return S.l4;};
const lOpen7=()=>LW.every(w=>lS().ph[w.c]>=7);
const lDone=()=>LW.every(w=>lS().ph[w.c]>=9);
const lPct=()=>Math.round(LW.reduce((a,w)=>a+Math.min(lS().ph[w.c],9)-1,0)*100/(LW.length*8));
function ladHTML(cur){const L=lS();
 return `<div class="lad3" aria-label="Лесенка">${LW.map(w=>{const p=Math.min(L.ph[w.c],9);
  return `<div class="ldr${w.c===cur?' cur':''}"><span class="zh">${w.c}</span><div class="ldst">${[1,2,3,4,5,6,7,8].map(i=>`<i class="${i<p?'ok':i===p?'now':''}${i===7?' gap':''}"></i>`).join('')}</div><em>${p>8?'✓':p+'/8'}</em></div>`;}).join('')}</div>`;}
function lad(){const n=4;const L=lS();
 if(lDone())return lEnd();
 shell(n,{step:lPct()+'%',sub:'Новые слова <b>什么</b> и <b>名字</b>: восемь ступенек. Верно — слово поднимается на ступеньку. Ошибся — спросим ещё раз, пока не запомнишь.',
  scene:`${ladHTML()}<div class="ldleg">${[1,2,3,4,5,6,7,8].map(i=>`<span><b>${i}</b> ${LPH[i]}</span>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Начать'}</button>`});
 $('#mn').onclick=()=>lRound();}
function lRound(){const L=lS();
 const Q=shuffle(LW.filter(w=>{const p=L.ph[w.c];return p<=6||(p<=8&&lOpen7());}));
 if(!Q.length)return lDone()?lEnd():lad();
 let k=0;const next=()=>{if(lDone())return lEnd();if(k>=Q.length)return lRound();const w=Q[k++];lAsk(w,L.ph[w.c],ok=>{L.n++;if(ok){L.ok++;if(L.ph[w.c]<9)L.ph[w.c]++;}
   L.log.push([w.c,L.ph[w.c]-(ok?1:0),ok?1:0]);keep();send('t4p',{pct:lPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
/* пиньинь из двух слогов: буквы + тон каждого слога */
function pyPad2(box,nSyl){let txt='',tones=Array(nSyl).fill(-1),locked=false;
 box.innerHTML=`<div class="pyd" id="pyd"><span class="pyv" id="pyv"></span><i class="imcur"></i></div>
  <div class="pkb">${KBR.map(r=>`<div>${[...r].map(ch=>`<button class="pk" data-k="${ch}">${ch}</button>`).join('')}${r==='zxcvbnmü'?'<button class="pk bs" data-k="⌫" aria-label="Стереть">⌫</button>':''}</div>`).join('')}</div>
  ${tones.map((_,s)=>`<div class="ptl">Тон ${s+1}-го слога:</div><div class="keys k5 ptk" data-s="${s}">${[1,2,3,4,0].map(t=>`<button class="key pt" data-t="${t}" aria-label="${t?t+'-й тон':'нулевой тон'}">${TSVG(t)}<small>${t?t+' тон':'нулевой'}</small></button>`).join('')}</div>`).join('')}`;
 const draw=()=>{const v=box.querySelector('#pyv');if(!v)return;v.textContent=txt;
  box.querySelectorAll('.ptk').forEach(row=>{const s=+row.dataset.s;row.querySelectorAll('.pt').forEach(b=>b.classList.toggle('on',+b.dataset.t===tones[s]));});api.onChange&&api.onChange();};
 const key=ch=>{if(locked)return;if(ch==='⌫')txt=txt.slice(0,-1);else if(txt.length<12)txt+=ch;draw();};
 box.querySelectorAll('.pk').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>key(b.dataset.k);});
 box.querySelectorAll('.ptk').forEach(row=>row.querySelectorAll('.pt').forEach(b=>b.onclick=()=>{if(locked)return;tones[+row.dataset.s]=+b.dataset.t;draw();}));
 const kd=e=>{if(!box.isConnected){removeEventListener('keydown',kd,true);return;}if(locked||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();if(/^[a-z]$/.test(k)){e.preventDefault();e.stopPropagation();key(k==='v'?'ü':k);}
  else if(k==='backspace'){e.preventDefault();key('⌫');}
  else if(/^[0-4]$/.test(k)){e.preventDefault();e.stopPropagation();const s=tones.indexOf(-1);tones[s<0?nSyl-1:s]=+k;draw();}};
 addEventListener('keydown',kd,true);
 const api={get:()=>({txt,tones:tones.slice()}),ready:()=>txt.length>0&&tones.every(t=>t>=0),lock:()=>{locked=true;box.querySelectorAll('button').forEach(b=>b.disabled=true);},
  onChange:null,show:py=>{const v=box.querySelector('#pyv');if(v)v.innerHTML=`<span class="py">${esc(py)}</span>`;}};
 draw();return api;}
function lAsk(w,p,done){const n=4;let answered=false;window.__lw=w.c;
 const head=(main,sub)=>`${p===3||p===8?'':ladHTML(w.c)}<div class="lq" data-w="${p}"><small>Ступенька ${p} · ${esc(LPH[p])}</small>${main}<span>${sub}</span></div>`;
 const big=(t,cls)=>`<b class="${cls}">${t}</b>`;
 const pyW=`<span class="py">${esc(w.py)}</span>`;
 const verdict=(ok,extra)=>{answered=true;
  fb(ok?`Верно! <span class="zh">${w.c}</span> ${pyW} «${esc(w.ru)}»`:`Запомни: <span class="zh">${w.c}</span> ${pyW} «${esc(w.ru)}»${extra||''}`,ok?'ok':'hint');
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
 const ruOpts=()=>{const o=LW.filter(x=>x!==w).map(x=>x.ru);return [w.ru,...o,...shuffle(HZ.filter(h=>!['吗','们'].includes(h[0])).map(h=>h[3])).slice(0,3-o.length)];};
 const zhOpts=()=>[w.c,...shuffle(LLOOK[w.c]).slice(0,3)];
 const snd=`<button class="snd sm" id="ps" aria-label="Послушать">${IC.snd}</button>`;
 if(p===1)choose(ruOpts(),w.ru,false,head(big(pyW,'lpy'),'Что это значит?'));
 else if(p===2)typeRu(head(big(pyW,'lpy'),'Напиши, что это значит, по-русски'));
 else if(p===3){shell(n,{step:lPct()+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),'Напечатай пиньинь и выбери тоны')+'<div id="pp" class="pp"></div>',
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const P=pyPad2($('#pp'),2),mn=$('#mn');P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  mn.onclick=()=>{if(answered)return;const g=P.get();const tx=g.txt.replace(/\s/g,'');const okT=tx===w.syl.join(''),okN=g.tones.every((t,i)=>t===w.tn[i]);P.lock();P.show(w.py);
   const why=[];if(!okT)why.push('буквы: '+esc(w.syl.join('')));if(!okN)why.push('тоны: '+w.tn.map(t=>t?t+'-й':'нулевой').join(' + '));
   verdict(okT&&okN,okT&&okN?'':` · ты напечатал(а): ${esc(tx)} (${g.tones.map(t=>t?t:'0').join(' + ')}) · верно ${why.join(', ')}`);};}
 else if(p===4)choose(zhOpts(),w.c,true,head(big(pyW,'lpy'),'Выбери иероглифы'));
 else if(p===5||p===6){const html=head(`<div class="lzr">${snd}<b class="zh lzh">${w.c}</b></div>`,p===5?'Послушай и выбери перевод':'Послушай и напиши перевод');
  if(p===5)choose(ruOpts(),w.ru,false,html);else typeRu(html);
  const ps=$('#ps');ps.onclick=()=>playWord(w.c,ps);later(()=>playWord(w.c,ps),300);}
 else if(p===7)choose(zhOpts(),w.c,true,head(big('«'+esc(w.q)+'»','lru'),'Выбери иероглифы'));
 else{const cs=[...w.c];let ci=0,mist=0,shown=false;
  const cell=()=>{shell(n,{step:lPct()+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),`Напиши по памяти: знак ${ci+1} из ${cs.length}`)+`<div class="w2">${cs.map((c,i)=>`<span class="zh ${i<ci?'':'q'}">${i<ci?c:'?'}</span>`).join('')}</div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="quiet" id="dk">Не помню — покажи</button><button class="main" id="mn" disabled>Дальше</button>`});
   const c=cs[ci],box=$('#hw');let fin=false;
   const nextC=()=>{ci++;if(ci<cs.length){const y=scrollY;cell();scrollTo(0,y);}else later(()=>verdict(mist===0&&!shown,shown?' · подсмотрел(а) образец, потренируем ещё':mist?' · были ошибки в чертах, потренируем ещё':''),300);};
   if(!window.HanziWriter||!HZDATA[c]){verdict(false);return;}
   const hw=HanziWriter.create(box,c,hwOpts(box.clientWidth||260));
   hw.quiz({showHintAfterMisses:1,highlightOnComplete:true,onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
    onCorrectStroke:()=>{if(box.isConnected&&!fin)fb('Так, дальше','ok');},
    onComplete:()=>{if(!box.isConnected||fin)return;fin=true;const d=$('#dk');if(d)d.remove();later(nextC,350);}});
   $('#dk').onclick=()=>{if(fin)return;fin=true;shown=true;$('#dk').remove();try{hw.cancelQuiz()}catch(e){}hw.hideCharacter();fb('Смотри, как он пишется','hint');
    hw.animateCharacter({onComplete:()=>{if(box.isConnected)later(nextC,500);}});};};
  cell();}}
function lEnd(){const n=4,L=lS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 const first=L.n?Math.round(L.ok*100/L.n):100;
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log,ph:L.ph},`<p>Оба слова на вершине лесенки! Ответов: ${L.n}, верно: ${L.ok} (${first}%).</p>${miss.length?`<p>Ошибался(ась) на этих словах — можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}<button class="quiet" id="lagain">Пройти лесенку ещё раз</button>`);
 const a=$('#lagain');if(a)a.onclick=()=>{S.l4=null;keep();lad();};}

/* ================= 5. Пишем по памяти 什 么 名 字: обведи → сам → по слову (ошибочные возвращаются) ================= */
const PR=[['什','shén','什么','что? какой?'],['么','me','什么','что? какой?'],['名','míng','名字','имя'],['字','zi','名字','имя']];
const PRM=Object.fromEntries(PR.map(p=>[p[0],p]));
const wGap=(c,show)=>{const w=PRM[c][2];return [...w].map(x=>x===c?`<span class="zh q">${show?c:'?'}</span>`:`<span class="zh">${x}</span>`).join('');};
function writeBox(box,c,{outline=false,hintAfter=3}={},on={}){const sz=box.clientWidth||260;let mist=0;
 if(!window.HanziWriter||!HZDATA[c]){later(()=>on.done&&on.done(0),300);return null;}
 const w=HanziWriter.create(box,c,hwOpts(sz,{showOutline:outline}));
 w.quiz({showHintAfterMisses:hintAfter,highlightOnComplete:true,
  onMistake:()=>{if(!box.isConnected)return;mist++;on.mist&&on.mist(mist);},
  onCorrectStroke:()=>box.isConnected&&on.ok&&on.ok(),
  onComplete:()=>{if(!box.isConnected)return;on.done&&on.done(mist);}});
 return w;}
function memLadder(){const n=5;S.w5=S.w5||{a:{},b:{},q:null};const L=S.w5;const LAD=PR.map(p=>p[0]);
 const res=()=>LAD.map(c=>[c,L.a[c]==null?-1:L.a[c],L.b[c]==null?-1:L.b[c]]);
 const partA=()=>{const c=LAD.find(x=>L.a[x]==null);if(!c)return partB();const h=PRM[c];let stage=0;
  const one=()=>{shell(n,{step:'5.1 · '+(LAD.indexOf(c)+1)+' / '+LAD.length,sub:stage===0?'Обведи по светлому образцу, черта за чертой.':'Теперь напиши <b>сам</b>, без образца.',
    scene:`<div class="wcap"><span class="zh">${stage===0?c:'?'}</span><div><div class="py">${esc(h[1])}</div><div class="ru">в слове ${h[2]} «${esc(h[3])}»</div></div></div>
     <div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
    pult:`<div class="fb" id="fb"></div><div class="steps3"><span class="${stage?'ok':'on'}">1. Обведи</span><span class="${stage?'on':''}">2. Сам</span><span>3. По памяти</span></div>${stage?'<button class="quiet" id="hn">Не помню — покажи образец</button>':''}`});
   writeBox($('#hw'),c,{outline:stage===0,hintAfter:stage===0?1:3},{mist:()=>fb(stage===0?'Веди по светлой черте':'Не та черта. После 3 ошибок черта подскажет','hint'),ok:()=>fb('Так, дальше','ok'),
    done:m=>{if(stage===0){stage=1;fb('Обвёл! Теперь сам','ok');later(one,600);}else{L.a[c]=m;keep();send('t5p',{res:res()});fb(m<=1?'Отлично, по памяти!':'Написано. Ещё встретимся в части 5.2','ok');later(partA,800);}}});
   const hn=$('#hn');if(hn)hn.onclick=()=>{stage=0;one();};};
  one();};
 const partB=()=>{if(!L.q){L.q=shuffle(LAD).map(c=>({c,r:0}));keep();}
  if(!L.q.length)return end();const it=L.q[0],c=it.c,h=PRM[c];let hint=false;
  shell(n,{step:'5.2 · осталось '+L.q.length,sub:'Последняя ступень: вспомни знак, которого не хватает в слове.',
   scene:`<div class="bq"><small>«${esc(h[3])}»</small><b class="w2">${wGap(c,false)}</b></div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb">${it.r?'Этот знак вернулся: попробуй ещё раз':''}</div><button class="quiet" id="hn">Не помню — подскажи</button>`});
  const go=outline=>writeBox($('#hw'),c,{outline,hintAfter:outline?1:3},{mist:()=>fb('Не та черта','hint'),ok:()=>fb('Так, дальше','ok'),
   done:m=>{const clean=!hint&&m<=1;if(L.b[c]==null||it.r===0)L.b[c]=hint?99:m;L.q.shift();
    if(!clean&&it.r<2){L.q.push({c,r:it.r+1});fb(`<span class="zh">${c}</span> вернётся в конце, ещё раз по памяти`,'hint');}else fb(clean?`Да! <span class="zh">${h[2]}</span> по памяти`:`<span class="zh">${h[2]}</span> — написано`,'ok');
    keep();send('t5p',{res:res()});later(partB,1100);}});
  go(false);$('#hn').onclick=()=>{hint=true;$('#hn').remove();$('#hw').innerHTML='';fb(`Это <span class="zh">${c}</span> ${esc(h[1])}: обведи`,'hint');go(true);};};
 const end=()=>{const R=res();const clean=R.filter(r=>r[2]>=0&&r[2]<=1).length;const miss=R.filter(r=>!(r[2]>=0&&r[2]<=1)).map(r=>r[0]);
  S.w5=null;keep();finish(n,{score:clean,of:LAD.length,res:R,miss},`<p>По памяти с первого раза: ${clean} из ${LAD.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}`);};
 if(Object.keys(L.a).length===LAD.length)partB();else partA();}

/* ================= 6. Вопрос и ответ (только наши иероглифы + имена латиницей) ================= */
const QA=[
 {q:'你叫什么名字？',qp:'Nǐ jiào shénme míngzi?',a:'我叫 Anton。',o:['他叫 Anton。','你叫 Anton。'],ru:'— Как тебя зовут? — Меня зовут Антон.'},
 {q:'他叫什么名字？',qp:'Tā jiào shénme míngzi?',a:'他叫小明。',o:['我叫小明。','她叫小明。'],ru:'— Как его зовут? — Его зовут Сяо Мин.'},
 {q:'她叫什么名字？',qp:'Tā jiào shénme míngzi?',a:'她叫 Anna。',o:['他叫 Anna。','我叫 Anna。'],ru:'— Как её зовут? — Её зовут Анна.'},
 {q:'你妈妈叫什么名字？',qp:'Nǐ māma jiào shénme míngzi?',a:'她叫 Olga。',o:['他叫 Olga。','我叫 Olga。'],ru:'— Как зовут твою маму? — Её зовут Ольга.'},
 {q:'你爸爸叫什么名字？',qp:'Nǐ bàba jiào shénme míngzi?',a:'他叫 Ivan。',o:['她叫 Ivan。','你叫 Ivan。'],ru:'— Как зовут твоего папу? — Его зовут Иван.'},
 {rev:1,a:'我叫 Masha。',ap:'Wǒ jiào Masha.',q:'你叫什么名字？',o:['我叫什么名字？','她叫什么名字？'],ru:'— Как тебя зовут? — Меня зовут Маша.'},
 {rev:1,a:'她叫 Lena。',ap:'Tā jiào Lena.',q:'她叫什么名字？',o:['你叫什么名字？','你叫什么名字吗？'],ru:'— Как её зовут? — Её зовут Лена.'},
 {rev:1,a:'我妈妈叫 Irina。',ap:'Wǒ māma jiào Irina.',q:'你妈妈叫什么名字？',o:['你爸爸叫什么名字？','他妈妈你叫什么名字？'],ru:'— Как зовут твою маму? — Мою маму зовут Ирина.'}];
const latN=t=>esc(t).replace(/([A-Za-z]{2,})/g,'<span class="lat">$1</span>');
const qaWhy=(it,v)=>{if(/吗/.test(v))return '<span class="zh">吗</span> тут лишний: вопрос уже задаёт <span class="zh">什么</span>';
 if(/他妈妈你/.test(v))return '«Кто» говорим один раз: два «кто» подряд нельзя';
 if(it.rev){if(/^我叫什么/.test(v))return 'Так спрашивают «как меня зовут?» — а человек отвечает про себя: значит, спросили его самого (<span class="zh">你</span>)';
  if(/爸爸/.test(v))return 'В ответе <span class="zh">妈妈</span> — значит, спрашивали про маму';
  return 'Посмотри, <b>кто</b> в ответе: я, он, она? Вопрос должен быть про него';}
 if(/^我/.test(v))return '<span class="zh">我</span> — «я». Но спросили не тебя: кто в вопросе?';
 if(/^你/.test(v))return 'Отвечаем не «ты зовёшься», а про того, о ком спросили';
 if(/^他/.test(v))return '<span class="zh">他</span> — «он» (ключ «человек»). А в вопросе женщина?';
 if(/^她/.test(v))return '<span class="zh">她</span> — «она» (ключ «женщина»). А в вопросе мужчина?';
 return 'Подумай ещё';};
function qa(){const n=6;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=QA.length)return finish(n,{score,of:QA.length,miss,ans},`<p>С первого раза: ${score} из ${QA.length}.</p><p>Помни: спросили про маму — отвечаем <span class="zh">她叫…</span>, про папу — <span class="zh">他叫…</span>, про тебя — <span class="zh">我叫…</span></p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${esc(m)}</span>`).join('')}</div>`:''}`);
  const it=QA[k],right=it.rev?it.q:it.a,opts=shuffle([right,...it.o]);let first=true,solved=false;
  shell(n,{step:(k+1)+' / '+QA.length,sub:it.rev?'Это <b>ответ</b>. Какой был вопрос?':'Прочитай вопрос и выбери <b>подходящий ответ</b>.',
   scene:`<div class="qab"><small>${it.rev?'Ответ':'Вопрос'}</small><b class="zh">${latN(it.rev?it.a:it.q)}</b><span class="py">${esc(it.rev?it.ap:it.qp)}</span></div>`,
   pult:`<div class="fb" id="fb"></div><div class="keys k1 qak">${opts.map((o,i)=>`<button class="key" data-i="${i}"><span class="zh">${latN(o)}</span></button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
  $$('.qak .key').forEach(b=>b.onclick=()=>{if(solved)return;const v=opts[+b.dataset.i];
   if(v===right){solved=true;b.classList.add('ok');if(first)score++;ans.push([it.rev?it.a:it.q,v,first]);$$('.qak .key').forEach(x=>x.disabled=true);
    fb((first?'Верно! ':'Да. ')+esc(it.ru),'ok');const mn=$('#mn');mn.disabled=false;mn.innerHTML=k+1<QA.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};}
   else{if(first){first=false;miss.push(it.rev?it.q:it.q);ans.push([it.rev?it.a:it.q,v,false]);}shake(b);fb(qaWhy(it,v),'hint');}});};
 one();}

/* ================= 7. Найди ошибку: одна плитка лишняя или неверная ================= */
const EPY={'你':'nǐ','他':'tā','她':'tā','我':'wǒ','是':'shì','不':'bù','吗':'ma','叫':'jiào','什么':'shénme','名字':'míngzi','你们':'nǐmen','爸爸':'bàba','你爸爸':'nǐ bàba','他妈妈':'tā māma'};
const ERR=[
 ['Как тебя зовут?',['你','叫','什么','名字','吗'],4,'你叫什么名字？','<span class="zh">吗</span> лишний: вопрос уже задаёт <span class="zh">什么</span>'],
 ['Как зовут его маму?',['他妈妈','你','叫','什么','名字'],1,'他妈妈叫什么名字？','«Кто» говорим один раз: <span class="zh">你</span> лишний'],
 ['Как её зовут?',['他','叫','什么','名字'],0,'她叫什么名字？','«Её» — это <span class="zh">她</span> (ключ «женщина»). <span class="zh">他</span> — «он»'],
 ['Как зовут твою маму?',['你','爸爸','叫','什么','名字'],1,'你妈妈叫什么名字？','Спрашиваем про маму, а тут <span class="zh">爸爸</span> «папа»'],
 ['Как тебя зовут?',['你','是','叫','什么','名字'],1,'你叫什么名字？','<span class="zh">是</span> тут лишний: «зовут» — это <span class="zh">叫</span>'],
 ['Как его зовут?',['他','叫','不','什么','名字'],2,'他叫什么名字？','<span class="zh">不</span> — «не», он тут лишний'],
 ['Как зовут твоего папу?',['你爸爸','我','叫','什么','名字'],1,'你爸爸叫什么名字？','«Кто» один раз: <span class="zh">我</span> лишний'],
 ['Как вас зовут?',['你们','叫','什么','名字','吗'],4,'你们叫什么名字？','<span class="zh">吗</span> лишний: есть <span class="zh">什么</span>']];
function findErr(){const n=7;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=ERR.length)return finish(n,{score,of:ERR.length,miss,ans},`<p>Ошибку нашёл(ла) с первого раза: ${score} из ${ERR.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [ru,tiles,bad,fix,why]=ERR[k];let first=true,solved=false;
  shell(n,{step:(k+1)+' / '+ERR.length,sub:'Хотели спросить по-русски вот что. Но в китайском вопросе <b>одна плитка лишняя или неверная</b> — нажми на неё.',
   scene:`<div class="sqq">«${esc(ru)}»</div><div class="sql erl" id="sql">${tiles.map((t,i)=>`<button class="sqt" data-i="${i}"><b class="zh">${esc(t)}</b><small>${esc(EPY[t]||'')}</small></button>`).join('')}<span class="zh erq">？</span></div><div class="erfix" id="efx"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
  $$('#sql .sqt').forEach(b=>b.onclick=()=>{if(solved)return;const i=+b.dataset.i;
   if(i===bad){solved=true;if(first)score++;ans.push([ru,tiles[i],first]);b.classList.add('bad');$('#sql').classList.add('ok');
    $('#efx').innerHTML=`Правильно: <b class="zh">${esc(fix)}</b>`;fb(why,'ok');const mn=$('#mn');mn.disabled=false;mn.innerHTML=k+1<ERR.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};}
   else{if(first){first=false;miss.push(fix);ans.push([ru,tiles[i],false]);}shake(b);fb(`<span class="zh">${esc(tiles[i])}</span> тут на месте. Сравни с русским: «${esc(ru)}»`,'hint');}});};
 one();}
/* ================= 8. Маджонг ключей новых иероглифов: 十 夕 子 亻 宀 口 (по игре из ДЗ 12 / «Каталога возможностей») ================= */
// пара = две свободные кости с одним ключом. Кость — сам ключ или иероглиф, где этот ключ выделен цветом.
const MJK=[['亻','человек'],['十','десять'],['夕','вечер'],['口','рот'],['宀','крышка с точкой'],['子','ребёнок']];
const MJKN=Object.fromEntries(MJK);
// [иероглиф, ключ, черты ключа] — только наши иероглифы
const MJT={'亻':[['亻',null],['什',[0,1]],['你',[0,1]],['他',[0,1]],['们',[0,1]]],'十':[['十',null],['什',[2,3]]],'夕':[['夕',null],['名',[0,1,2]]],
 '口':[['口',null],['名',[3,4,5]],['叫',[0,1,2]],['吗',[0,1,2]]],'宀':[['宀',null],['字',[0,1,2]]],'子':[['子',null],['字',[3,4,5]],['好',[3,4,5]]]};
const MJI={'什':['shén','что (в 什么)'],'名':['míng','имя (в 名字)'],'字':['zì','знак (в 名字)'],'你':['nǐ','ты'],'他':['tā','он'],'们':['men','много людей'],'叫':['jiào','звать'],'吗':['ma','вопрос да/нет'],'好':['hǎo','хорошо']};
const MJ_ROUNDS=[{rads:['亻','十','夕','口','宀','子'],color:true},{rads:['亻','十','夕','口','宀','子'],color:false}];
const MJ_COLS=['#2F80C4','#B8345E','#7152C2','#159C94','#C2621F','#3F6FD8'],MJ_SOFT='#7A6FB0';
const MJ_LAYOUT=(()=>{const L=[],row=(y,a,b,z=0)=>{for(let x=a;x<=b;x++)L.push([x,y,z]);};
 row(0,1,5);row(1,0,6);row(2,0,6);row(3,1,5);row(1,2,4,1);row(2,2,4,1);L.push([3,1,2],[3,2,2]);return L;})();
let MJ=null;
let AC=null;function sfx(kind){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();const f={click:660,ok:880,no:220,win:990}[kind]||600;
 o.frequency.value=f;o.type=kind==='no'?'triangle':'sine';g.gain.setValueAtTime(.0001,AC.currentTime);g.gain.exponentialRampToValueAtTime(.12,AC.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+(kind==='win'?.5:.18));
 o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.6);if(kind==='ok'){const o2=AC.createOscillator();o2.frequency.value=1320;o2.connect(g);o2.start(AC.currentTime+.08);o2.stop(AC.currentTime+.3);}}catch(e){}}
function mjFace(it,col){const d=HZDATA[it.c];if(!d)return `<span class="zh" style="color:${col}">${it.c}</span>`;const ks=it.s||d.strokes.map((_,i)=>i);
 return `<svg viewBox="0 -40 1024 1064"><g transform="scale(1,-1) translate(0,-900)">${d.strokes.map((p,i)=>`<path d="${p}" fill="${ks.includes(i)?col:'#232746'}"/>`).join('')}</g></svg>`;}
const mjWord=it=>it.s?`<span><b class="zh">${it.c}</b> <i>${esc(MJI[it.c][0])}</i> ${esc(MJI[it.c][1])}</span>`:`<span><b class="zh">${it.c}</b> ключ «${esc(MJKN[it.r])}»</span>`;
function mahjong(){const n=8;S.m8=S.m8||{r:0,hints:0,mixes:0,errs:0,secs:0};const M=S.m8;
 const rule=()=>{shell(n,{step:'правила',sub:'Пасьянс <b>маджонг</b> из ключей новых иероглифов. Правила короткие:',
   scene:`<div class="mjr"><div class="mjk">${MJK.map(([k,nm])=>`<span><b class="zh">${k}</b><small>${esc(nm)}</small></span>`).join('')}</div><ol>
    <li><b>Пара</b> — две кости с <b>одним ключом</b>: ключ <span class="zh kc">夕</span> и <span class="zh">名</span>, где он живёт.</li>
    <li>В <span class="zh">什</span> два ключа: 亻 и 十. Смотри, какой <b>выделен цветом</b>.</li>
    <li>Бери только <b>свободную</b> кость: сверху пусто и открыт бок. Зажатые темнее.</li>
    <li>Застрял — «Подсказка» или «Перемешать».</li></ol>
    <div class="mjdemo" id="dm"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть: раунд ${M.r+1} из ${MJ_ROUNDS.length}</button>`});
  const dm=$('#dm');const demo=[[{c:'夕'},0,0,0,1,MJ_COLS[2]],[{c:'叫',s:[0,1,2]},1,0,0,0,MJ_COLS[3]],[{c:'名',s:[0,1,2]},2,0,0,1,MJ_COLS[2]],[{c:'什',s:[2,3]},1,0,1,1,MJ_COLS[1]]];
  dm.innerHTML=demo.map(([it,x,y,z,f,col])=>`<div class="mt z${z} ${f?'free':'blk'}" style="left:${x*58+z*8+10}px;top:${16-z*10}px;z-index:${z*10+x}">${mjFace(it,col)}</div>`).join('')+'<div class="mjdl"><span>свободна</span><span>зажата</span><span>свободна</span></div>';
  $('#mn').onclick=()=>play();};
 const play=()=>{const R=MJ_ROUNDS[M.r];
  shell(n,{step:'раунд '+(M.r+1)+' / '+MJ_ROUNDS.length,sub:R.color?'Пара — две свободные кости с одним ключом. Цвет ключа подсказывает пару.':'Раунд посложнее: все ключи одного цвета — смотри на <b>форму</b> выделенного ключа.',
   scene:`<div class="mjw" id="mjw"><div class="mjb" id="mjb"></div><div class="mjs"><div class="mjc" id="mjc"></div><div class="mjm" id="mjm"></div>
    <div class="mjbt"><button class="quiet" id="bh">Подсказка</button><button class="quiet" id="bm">Перемешать</button><button class="quiet" id="bu">Отмена</button></div></div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="mjst"><span>Кости: <b id="ml">32</b></span><span>Время: <b id="mt">0:00</b></span></div>`});
  const board=$('#mjb'),msgEl=$('#mjm'),cardsEl=$('#mjc');
  const rads=R.rads,colorOf={};const cs=shuffle(MJ_COLS);rads.forEach((r,i)=>colorOf[r]=R.color?cs[i]:MJ_SOFT);
  const cardCol=r=>R.color?colorOf[r]:'#5B4BA0';
  let tiles=[],sel=null,hist=[],busy=false,t0=0,tick=null,done={},alive=true;
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const msg=h=>{msgEl.innerHTML=h;};
  const over=(a,b)=>Math.abs(a.x-b.x)<1&&Math.abs(a.y-b.y)<1;
  const isFree=(p,set)=>{let l=false,r=false;for(const q of set){if(q===p)continue;if(q.z===p.z+1&&over(p,q))return false;if(q.z===p.z&&Math.abs(q.y-p.y)<1){if(q.x===p.x-1)l=true;else if(q.x===p.x+1)r=true;}}return !(l&&r);};
  const supported=(p,filled,all)=>p.z===0||all.every(q=>q.z!==p.z-1||!over(p,q)||filled.has(q));
  const dead=(filled,all)=>all.some(e=>{if(filled.has(e))return false;let l=false,r=false;for(const q of filled)if(q.z===e.z&&Math.abs(q.y-e.y)<1){if(q.x<e.x)l=true;else if(q.x>e.x)r=true;}return l&&r;});
  function solve(slots,prs){for(let at=0;at<400;at++){const filled=new Set(),out=new Map();let ok=true;
   for(const pr of shuffle(prs)){const cand=shuffle(slots.filter(p=>!filled.has(p)&&supported(p,filled,slots)));let found=null;
    outer:for(let i=0;i<cand.length;i++)for(let j=i+1;j<cand.length;j++){const a=cand[i],b=cand[j];filled.add(a);filled.add(b);
     const good=isFree(a,filled)&&isFree(b,filled)&&!dead(filled,slots)&&supported(b,new Set([...filled].filter(x=>x!==b)),slots)&&supported(a,new Set([...filled].filter(x=>x!==a)),slots);
     if(good&&!(a.z!==b.z&&over(a,b))){found=[a,b];break outer;}filled.delete(a);filled.delete(b);}
    if(!found){ok=false;break;}out.set(found[0],pr[0]);out.set(found[1],pr[1]);}
   if(ok)return out;}return null;}
  const bw=board.clientWidth||340;const TW=Math.max(38,Math.min(68,Math.floor((bw-24)/7.4))),TH=Math.round(TW*1.32),TX=Math.round(TW*.12),TY=Math.round(TW*.15);
  board.style.height=(4*(TH+2)+2*TY+18)+'px';
  const OX=Math.round((bw-7*(TW+2)-2*TX)/2),OY=2*TY+6;
  const posX=t=>OX+t.x*(TW+2)+t.z*TX,posY=t=>OY+t.y*(TH+2)-t.z*TY;
  board.style.setProperty('--tw',TW+'px');board.style.setProperty('--th',TH+'px');
  const face=t=>mjFace(t.item,colorOf[t.item.r])+(R.color?`<i class="dot" style="background:${colorOf[t.item.r]}"></i>`:'');
  function deal(){board.innerHTML='';tiles=[];sel=null;hist=[];rads.forEach(r=>done[r]=0);
   const slots=MJ_LAYOUT.map(([x,y,z])=>({x,y,z}));const prs=[];
   // в каждой паре — ключ и иероглиф с ним (или два иероглифа с одним ключом), всё по кругу
   const pools={};const nextC=r=>{if(!pools[r]||!pools[r].length)pools[r]=shuffle(MJT[r].slice(1));const [c,s]=pools[r].pop();return {c,s,r};};
   const NP={'亻':4,'口':3,'子':3,'十':2,'夕':2,'宀':2};
   rads.forEach(r=>{for(let i=0;i<NP[r];i++){const a=i%2===0||MJT[r].length<4?{c:r,s:null,r}:nextC(r);prs.push([a,nextC(r)]);}});
   rads.forEach(r=>{done[r+'_t']=prs.filter(p=>p[0].r===r).length;});
   const map=solve(slots,prs);
   slots.forEach((s,i)=>{const t=Object.assign(s,{id:i,item:map.get(s),alive:true,free:false});
    t.el=document.createElement('button');t.el.className='mt z'+t.z;t.el.innerHTML=face(t);
    t.el.style.left=posX(t)+'px';t.el.style.top=posY(t)+'px';t.el.style.zIndex=t.z*100+t.y*10+(10-t.x);t.el.setAttribute('aria-label',t.item.c);
    t.el.onclick=()=>pick(t);board.appendChild(t.el);tiles.push(t);});
   cards();refresh();msg('Нажми на свободную кость, потом на вторую с тем же ключом.');}
  function cards(){cardsEl.innerHTML=rads.map(r=>`<div class="rc" data-r="${r}" style="--c:${cardCol(r)}"><span class="k zh">${r}</span><span class="rnm">${esc(MJKN[r])}</span><span class="rcn">${done[r]} / ${done[r+'_t']}</span></div>`).join('');}
  function findPair(){const fr=tiles.filter(t=>t.alive&&t.free);const ps=[];for(let i=0;i<fr.length;i++)for(let j=i+1;j<fr.length;j++)if(fr[i].item.r===fr[j].item.r)ps.push([fr[i],fr[j]]);return ps.length?ps[Math.random()*ps.length|0]:null;}
  function refresh(){const live=tiles.filter(t=>t.alive);live.forEach(t=>{t.free=isFree(t,live);t.el.classList.toggle('free',t.free);t.el.classList.toggle('blk',!t.free);});
   $('#ml').textContent=live.length;$('#bu').disabled=!hist.length;
   if(live.length&&!findPair()){msg('Ходов нет. Нажми «Перемешать» или «Отмена».');$('#bm').classList.add('glow');}else $('#bm').classList.remove('glow');}
  function pick(t){if(!alive||busy||!t.alive)return;
   if(!t0){t0=performance.now();tick=setInterval(()=>{const e=$('#mt');if(!e){clearInterval(tick);return;}e.textContent=fmt((performance.now()-t0)/1000);},500);}
   if(!t.free){sfx('click');shake(t.el);msg('Эта кость зажата: сверху лежит другая или заняты оба бока.');return;}
   if(sel===t){t.el.classList.remove('sel');sel=null;return;}
   if(!sel){sel=t;t.el.classList.add('sel');sfx('click');return;}
   const a=sel,b=t;
   if(a.item.r===b.item.r){a.el.classList.remove('sel');sel=null;match(a,b);return;}
   M.errs++;keep();sfx('no');shake(a.el);shake(b.el);
   msg(`Ключи разные: <b class="zh" style="color:${cardCol(a.item.r)}">${a.item.r}</b> ${esc(MJKN[a.item.r])} и <b class="zh" style="color:${cardCol(b.item.r)}">${b.item.r}</b> ${esc(MJKN[b.item.r])}.`);
   a.el.classList.remove('sel');sel=b;b.el.classList.add('sel');}
  function match(a,b){const r=a.item.r;a.alive=b.alive=false;hist.push([a,b]);done[r]++;sfx('ok');
   [a,b].forEach(x=>{x.el.classList.add('gone');x.el.classList.remove('sel','hint');});
   const its=a.item.c===b.item.c?[a.item]:[a.item,b.item];
   msg(`<div class="mjf"><b class="zh" style="color:${cardCol(r)}">${r}</b> ${esc(MJKN[r])}</div><div class="ws">${its.filter(it=>it.s).map(mjWord).join('')}</div>`);
   const card=cardsEl.querySelector(`[data-r="${r}"]`);if(card){card.querySelector('.rcn').textContent=done[r]+' / '+done[r+'_t'];card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');}
   refresh();if(tiles.every(t=>!t.alive)){busy=true;later(win,900);}}
  $('#bh').onclick=()=>{if(busy)return;const p=findPair();if(!p){msg('Ходов нет. Нажми «Перемешать».');return;}M.hints++;keep();
   p.forEach(t=>{t.el.classList.remove('hint');void t.el.offsetWidth;t.el.classList.add('hint');});later(()=>p.forEach(t=>t.el.classList.remove('hint')),3100);
   msg(`Посмотри на подсвеченные кости: у обеих ключ <b class="zh" style="color:${cardCol(p[0].item.r)}">${p[0].item.r}</b>.`);};
  $('#bu').onclick=()=>{if(busy||!hist.length)return;const [a,b]=hist.pop();a.alive=b.alive=true;done[a.item.r]--;if(sel){sel.el.classList.remove('sel');sel=null;}
   [a,b].forEach(t=>t.el.classList.remove('gone'));cards();refresh();msg('Ход отменён.');};
  $('#bm').onclick=()=>{if(busy)return;const live=tiles.filter(t=>t.alive);if(live.length<2)return;const byR={};live.forEach(t=>{(byR[t.item.r]=byR[t.item.r]||[]).push(t.item);});
   const prs=[];Object.values(byR).forEach(l=>{l=shuffle(l);for(let i=0;i+1<l.length;i+=2)prs.push([l[i],l[i+1]]);});let map=solve(live,prs);
   if(!map){const flat=MJ_LAYOUT.filter(q=>q[2]===0).map(([x,y])=>({x,y})).sort((a,b)=>(Math.abs(a.y-1.5)+Math.abs(a.x-3)/3)-(Math.abs(b.y-1.5)+Math.abs(b.x-3)/3));
    live.forEach((t,i)=>{t.x=flat[i].x;t.y=flat[i].y;t.z=0;t.el.className='mt z0';t.el.style.left=posX(t)+'px';t.el.style.top=posY(t)+'px';t.el.style.zIndex=t.y*10+(10-t.x);});
    map=solve(live,prs);}
   if(!map)return;M.mixes++;keep();
   if(sel){sel.el.classList.remove('sel');sel=null;}live.forEach(t=>{t.item=map.get(t);t.el.setAttribute('aria-label',t.item.c);t.el.innerHTML=face(t);});
   refresh();msg('Перемешано. Решение точно есть.');};
  function win(){clearInterval(tick);alive=false;M.secs+=t0?Math.round((performance.now()-t0)/1000):0;sfx('win');M.r++;keep();send('t8p',{r:M.r,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs});
   if(M.r<MJ_ROUNDS.length){shell(n,{step:'раунд '+M.r+' готов',sub:'',scene:`<div class="fin-box"><div class="bigc">${IC.ok}</div><h2>Все кости сняты!</h2><p>Раунд ${M.r} из ${MJ_ROUNDS.length}. Дальше ключи будут одного цвета — смотри на форму.</p></div>`,
     pult:`<button class="main" id="mn">Раунд ${M.r+1}</button>`});$('#mn').onclick=play;return;}
   const r={score:MJ_ROUNDS.length,of:MJ_ROUNDS.length,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs};S.m8=null;keep();
   finish(n,r,`<p>Оба раунда пройдены! Время: ${fmt(r.secs)} · подсказки: ${r.hints} · перемешивания: ${r.mixes} · неверные пары: ${r.errs}.</p><div class="chips">${MJK.map(([k,nm])=>`<span><span class="zh">${k}</span> ${esc(nm)}</span>`).join('')}</div>`);}
  MJ=()=>{alive=false;clearInterval(tick);};window.__mj=()=>tiles.filter(t=>t.alive).map(t=>({c:t.item.c,r:t.item.r,x:t.x,y:t.y,z:t.z,free:t.free,id:t.id}));
  deal();};
 if(M.r>0)play();else rule();}

/* ================= 9. Мемори ================= */
const MEM=[['你','ты'],['我','я'],['好','хорошо'],['叫','зваться'],['妈','мама'],['他','он'],['她','она'],['吗','вопрос да/нет'],['是','являться · да'],['不','не'],['什么','что? какой?'],['名字','имя']];
function memo(){const n=9,L=MEM,NP=L.length;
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

/* ================= список, старт, итоги ================= */
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>Как тебя зовут?</h2>
  <p class="lead">Сначала разминка, потом звуки, потом новые слова 什么 и 名字 и две игры. Девять заданий, можно делать в несколько заходов.</p>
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
   return `<button class="ti n tile${dn?' done':now?' hot':' todo'}" data-n="${n}"><span class="no">${n}</span><span class="tt"><b>${EMO[n]} ${esc(T.t)}</b><small>${esc(T.s)}</small></span>${dn?'<span class="st">✓ готово</span>':''}</button>${n===1&&dn?`<a class="kcl" href="${kcURL()}" target="_blank" rel="noopener">🃏 Трудно узнавать иероглифы? Потренируйся: «Тренировка лексики и иероглифики», 8 фаз →</a>`:''}`;}).join('')}</div>
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=[],X=[];for(let i=1;i<=NT;i++)(S.done[i]?D:X).push(i);send('itogi',{done:D.length,of:NT,left:X});
 const how=(i,r)=>i===8?'оба раунда пройдены':i===9?'все пары найдены':i===4?'оба слова на вершине лесенки':'верно с первого раза: '+r.score+' из '+r.of;
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}${y&&r?`<small>${how(i,r)}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${X.length?`<div class="left"><h3>⏳ Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  ${kcBox()}
  <div class="foot"><button class="main" id="go">К списку заданий</button></div></div></div>`;
 $$('.go').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());$('#go').onclick=list;topOn();}

/* клавиатура на компьютере: цифры выбирают ответ, Enter — главная кнопка */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
 if(/^[1-9]$/.test(e.key)){const k=$$('.keys .key:not(.pt)')[+e.key-1];if(k&&!k.disabled){k.click();e.preventDefault();}}
 else if(e.key==='Enter'){const m=$('#mn')||$('#nx')||$('#go');if(m&&!m.disabled){m.click();e.preventDefault();}}});

/*__BOOT__*/
try{const q=new URLSearchParams(location.search).get('name');if(q){if(q!==S.name){S.name=q;S.sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}keep();}}catch(e){}
flush();
const h=location.hash.match(/^#t?(\d+)$/);
if(S.name&&h&&TASKS[+h[1]])TASKS[+h[1]].run();else list();
