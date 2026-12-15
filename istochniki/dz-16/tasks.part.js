/* ---------- данные ---------- */
// ДЗ 16 (урок 16: 有 没有 和, y w, тоны 3+1). Порядок — Дарья 15.12:
// разминка лесенка (братья и сёстры) → диктант «слог и тон» → объяснение новых иероглифов → котёл ключей → пропись → собери фразу → карточки → маджонг.
// В 有 ключ «рука» НЕ берём (это вариант, дети не должны заучить его вместо настоящего 又). Руку берём в 没: 几 «столик» + 又 «рука (ладонь)» = 殳 «оружие».
const TASKS=[null,
 {t:'Разминка: лесенка',s:'哥哥 姐姐 弟弟 妹妹 — восемь ступенек от пиньиня до письма',run:()=>lad()},
 {t:'Диктант: слог и тон',s:'Фонетика: слушай слог, напиши его латиницей и выбери тон',run:()=>dk()},
 {t:'Новые иероглифы 有 没 和',s:'Из каких частей они состоят и что значат',run:()=>ex()},
 {t:'Котёл ключей',s:'Брось ключ в котёл к части — получится иероглиф',run:()=>kotel()},
 {t:'Пишем 有',s:'Смотри, обведи и напиши по памяти',run:()=>propis(5)},
 {t:'Пишем 没',s:'Смотри, обведи и напиши по памяти',run:()=>propis(6)},
 {t:'Пишем 和',s:'Смотри, обведи и напиши по памяти',run:()=>propis(7)},
 {t:'Собери фразу',s:'Фразы с 有 没有 和 — из плиток, одна лишняя',run:()=>sq()},
 {t:'Карточки',s:'Собери комплекты: иероглиф + пиньинь + перевод',run:()=>kit()},
 {t:'Маджонг ключей',s:'Пары костей с одним ключом: 氵 几 又 禾 口 月',run:()=>mahjong()}];
let RKSTOP=null;
const NT=TASKS.filter(t=>t&&!t.opt).length, NALL=TASKS.length-1;
const stopRec=()=>{try{if(REC&&REC.state==='recording')REC.stop();}catch(e){}};
let REC=null,STREAM=null;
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
function stopGame(){if(LVSTOP){LVSTOP();LVSTOP=null;}if(MJ){MJ();MJ=null;}if(RKSTOP){RKSTOP();RKSTOP=null;}if(KCUR){try{KCUR.destroy()}catch(e){}KCUR=null;}try{KAT.onResult=null}catch(e){}stopRec();}
const GRID='<svg class="g" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#D3D8E6" stroke-width=".5" fill="none"><path d="M50 4V96M4 50H96" stroke-dasharray="2 2"/><path d="M4 4L96 96M96 4L4 96" stroke-dasharray="1.5 2.5"/></g></svg>';
function hwOpts(sz,extra){return Object.assign({width:sz,height:sz,padding:sz*.08,showOutline:false,showCharacter:false,
 outlineColor:'#DCE0EB',strokeColor:'#1E2350',drawingColor:'#5B6BD8',drawingWidth:Math.round(sz/18),highlightColor:'#8E5BE8',
 strokeAnimationSpeed:1,delayBetweenStrokes:260,charDataLoader:(ch,ok)=>ok(HZDATA[ch])},extra||{});}
const vpy=id=>{const m=/^([a-z]+)([1-4])$/.exec(id);return toned(m[1],+m[2]);};
// какие записи Дарьи есть на сайте (audio/voice/index.json) — чтобы ong появился сам, когда она его запишет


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
  clear:()=>{txt='';tones.fill(-1);draw();},onChange:null,show:py=>{const v=box.querySelector('#pyv');if(v)v.innerHTML=`<span class="py">${esc(py)}</span>`;}};
 draw();return api;}

/* ================= 1. Разминка: лесенка 8 фаз на братьев и сестёр (как «Тренировка: 8 фаз» в «Тренировке лексики и иероглифики») =================
   Верно — слово поднимается на ступеньку. Ошибка — остаётся и спросим ещё раз в следующем круге (не откатываем).
   Ступеньки 7–8 открываются, когда все слова прошли 1–6. Звук — диктор (синтез) целым словом, записи Дарьи тут не звучат. */
const LW=[
 {c:'哥哥',py:'gēge',syl:['ge','ge'],tn:[1,0],ru:'старший брат',q:'старший брат',acc:['старш брат','брат старш']},
 {c:'姐姐',py:'jiějie',syl:['jie','jie'],tn:[3,0],ru:'старшая сестра',q:'старшая сестра',acc:['старш сестр','сестр старш']},
 {c:'弟弟',py:'dìdi',syl:['di','di'],tn:[4,0],ru:'младший брат',q:'младший брат',acc:['младш брат','брат младш']},
 {c:'妹妹',py:'mèimei',syl:['mei','mei'],tn:[4,0],ru:'младшая сестра',q:'младшая сестра',acc:['младш сестр','сестр младш']}];
const LLOOK={'哥哥':['姐姐','弟弟','爸爸'],'姐姐':['妹妹','哥哥','妈妈'],'弟弟':['哥哥','妹妹','爸爸'],'妹妹':['姐姐','弟弟','妈妈']};
const LPH=[null,'Пиньинь → выбери перевод','Пиньинь → напиши перевод','Перевод → напиши пиньинь и тоны','Пиньинь → выбери иероглифы',
 'Слушай → выбери перевод','Слушай → напиши перевод','Перевод → выбери иероглифы','Перевод → напиши иероглифы по памяти'];
const normW=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я\s-]/g,' ').split(/[\s-]+/).filter(Boolean);
const accW=(w,v)=>{const ws=normW(v);return w.acc.some(a=>a.split(' ').every(p=>ws.some(x=>p.length<=2?x===p:x.startsWith(p))));};
const lS=()=>{S.l16=S.l16||{ph:{},log:[],n:0,ok:0};LW.forEach(w=>{if(!S.l16.ph[w.c])S.l16.ph[w.c]=1;});return S.l16;};
const lOpen7=()=>LW.every(w=>lS().ph[w.c]>=7);
const lDone=()=>LW.every(w=>lS().ph[w.c]>=9);
const lPct=()=>Math.round(LW.reduce((a,w)=>a+Math.min(lS().ph[w.c],9)-1,0)*100/(LW.length*8));
function ladHTML(cur){const L=lS();
 return `<div class="lad3" aria-label="Лесенка">${LW.map(w=>{const p=Math.min(L.ph[w.c],9);
  return `<div class="ldr${w.c===cur?' cur':''}"><span class="zh">${w.c}</span><div class="ldst">${[1,2,3,4,5,6,7,8].map(i=>`<i class="${i<p?'ok':i===p?'now':''}${i===7?' gap':''}"></i>`).join('')}</div><em>${p>8?'✓':p+'/8'}</em></div>`;}).join('')}</div>`;}
function lad(){const n=1;const L=lS();
 if(lDone())return lEnd();
 shell(n,{step:lPct()+'%',sub:'Разминка: <b>哥哥 姐姐 弟弟 妹妹</b>: восемь ступенек. Верно — слово поднимается на ступеньку. Ошибся — спросим ещё раз, пока не запомнишь.',
  scene:`${ladHTML()}<div class="ldleg">${[1,2,3,4,5,6,7,8].map(i=>`<span><b>${i}</b> ${LPH[i]}</span>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Начать'}</button>`});
 $('#mn').onclick=()=>lRound();}
function lRound(){const L=lS();
 const Q=shuffle(LW.filter(w=>{const p=L.ph[w.c];return p<=6||(p<=8&&lOpen7());}));
 if(!Q.length)return lDone()?lEnd():lad();
 let k=0;const next=()=>{if(lDone())return lEnd();if(k>=Q.length)return lRound();const w=Q[k++];lAsk(w,L.ph[w.c],ok=>{L.n++;if(ok){L.ok++;if(L.ph[w.c]<9)L.ph[w.c]++;}
   L.log.push([w.c,L.ph[w.c]-(ok?1:0),ok?1:0]);keep();send('t1p',{pct:lPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
function lAsk(w,p,done){const n=1;let answered=false;window.__lw=w.c;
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
 const ruOpts=()=>[w.ru,...shuffle(LW.filter(x=>x!==w).map(x=>x.ru)).slice(0,3)];
 const zhOpts=()=>[w.c,...shuffle(LLOOK[w.c]).slice(0,3)];
 const snd=`<button class="snd sm" id="ps" aria-label="Послушать">${IC.snd}</button>`;
 if(p===1)choose(ruOpts(),w.ru,false,head(big(pyW,'lpy'),'Что это значит?'));
 else if(p===2)typeRu(head(big(pyW,'lpy'),'Напиши, что это значит, по-русски'));
 else if(p===3){shell(n,{step:lPct()+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),'Напечатай пиньинь и выбери тоны')+'<div id="pp" class="pp"></div>',
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const P=pyPad2($('#pp'),w.syl.length),mn=$('#mn');P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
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
function lEnd(){const n=1,L=lS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 const first=L.n?Math.round(L.ok*100/L.n):100;
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log,ph:L.ph},`<p>Все слова на вершине лесенки! Ответов: ${L.n}, верно: ${L.ok} (${first}%).</p>${miss.length?`<p>Ошибался(ась) на этих словах — можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}<button class="quiet" id="lagain">Пройти лесенку ещё раз</button>`);
 const a=$('#lagain');if(a)a.onclick=()=>{S.l16=null;keep();lad();};}


/* ================= 2. Диктант: слушай слог, напиши его латиницей и выбери тон ================= */
// Дарья 15.12: «обязательно тренировка фонетики — диктант, где надо написать слог и тон».
// Звуки уроков 15–16: j (ji jie jiao), d, y «й», w (как английский w). По 3 слога каждого тона. Голос — диктор диктантов (audio/dict), один на всё задание.
const DK=[['jī','鸡'],['yāo','腰'],['diē','爹'],['jié','洁'],['wéi','围'],['yóu','油'],['jiǎo','脚'],['wǎ','瓦'],['yě','也'],['jiè','借'],['wèi','位'],['dì','地']];
function dkWhy(want,got){const W=splitS(want.txt),G=splitS(got.txt),out=[];
 if(/[а-яё]/i.test(got.txt))out.push('Печатай латинскими буквами');
 else if(W.ini!==G.ini){
  if(isPair(W.ini,G.ini,[['d','j']]))out.push('Начало слога: d или j? j — мягкое, как «дзь»');
  else if(W.ini==='y')out.push('Начало слога: слышишь «й»? Это y');
  else if(W.ini==='w')out.push('Начало слога: слышишь w, как в английском? Это w');
  else out.push('Начало слога (инициаль) не та — послушай ещё раз');}
 else if(W.fin!==G.fin)out.push(isPair(W.fin,G.fin,[['ie','iao']])?'Конец слога: ie или iao? Послушай ещё раз':'Конец слога (финаль) не тот — послушай ещё раз');
 if(want.tone!==got.tone)out.push('Тон: ровно (1), вверх (2), ямкой (3) или вниз (4)?');
 return out.join('. ');}
function dk(){const n=2;S.dk=S.dk||{k:0,score:0,miss:[],ans:[],order:shuffle(DK.map((_,i)=>i))};const D=S.dk;
 const one=()=>{if(D.k>=D.order.length){const r={score:D.score,of:D.order.length,miss:D.miss,ans:D.ans};S.dk=null;keep();return finish(n,r,sumMiss(r.score,r.of,r.miss.map(pyHTML)));}
  const [py,c]=DK[D.order[D.k]],want={txt:plain(py),tone:toneOf(py)};let tries=0,answered=false;
  shell(n,{step:(D.k+1)+' / '+D.order.length,sub:'Слушай слог. Напиши его <b>латиницей</b> и выбери <b>тон</b>. Звуки: <b>j d y w</b>.',
   scene:`<div class="yw16q"><button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div id="pp" class="pp"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main soft" id="ag">${IC.snd} Послушать ещё раз</button><button class="main" id="mn" disabled>Проверить</button>`});
  const P=pyPad($('#pp')),mn=$('#mn');const play=()=>playDict(c,$('#ps'));$('#ps').onclick=play;$('#ag').onclick=play;later(play,350);
  P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  const close=(ok)=>{answered=true;P.lock();P.show(py);mn.textContent=D.k+1<D.order.length?'Дальше':'Готово';later(play,150);keep();};
  mn.onclick=()=>{if(answered){D.k++;keep();one();return;}const g=P.get();
   if(g.txt===want.txt&&g.tone===want.tone){if(!tries)D.score++;D.ans.push([py,g.txt+g.tone,!tries]);fb('Верно: '+pyHTML(py),'ok');close(true);return;}
   tries++;D.ans.push([py,g.txt+g.tone,false]);if(tries===1)D.miss.push(py);keep();
   if(tries>=2){fb('Запомни: '+pyHTML(py)+' — послушай ещё раз','hint');close(false);return;}
   P.clear();fb(dkWhy(want,g)+'. Набери слог заново','hint');};};
 one();}

/* ================= 5–7 (ДЗ 16). Пишем 有 / 没 / 和: сначала ключи (Дарья 14.12: «ребята видят ключи перед тем как писать») → смотри → обведи 2 раза → по памяти ================= */
// [знак, пиньинь, перевод, черты 1-й части, черты 2-й части, части, объяснение]
const PRK='#FF5C8A',PRB='#5B6BD8',PRV='#7048E8',PRG0='#8A8FA8';
// [знак, пиньинь, перевод, (не используется), (не используется), части, объяснение]; цвета черт — PRG
// Дарья 15.12: в 有 ключ «рука» НЕ показываем (верх 有 — вариант руки, дети не должны заучить его вместо 又).
// Руку берём в 没: 氵 «вода» + 几 «столик» + 又 «рука (ладонь)»; 几 + 又 = 殳 «оружие».
const PRG={'有':[[[0,1],PRG0],[[2,3,4,5],PRB]],'没':[[[0,1,2],PRK],[[3,4],PRB],[[5,6],PRV]],'和':[[[0,1,2,3,4],PRB],[[5,6,7],PRK]]};
const PRD={
 5:['有','yǒu','есть, иметь',0,0,[['一 丿','две черты',PRG0],['月','здесь «мясо»',PRB]],
  '<p><b style="color:#5B6BD8">月</b> — ключ. Здесь это не «луна», а <b>кусок мяса</b>.</p><p>Сверху — две черты: <b>一</b> и <b>丿</b>. Это просто черты, пиши их первыми.</p><p>Как запомнить: <b>мясо у меня есть</b> — <span class="zh">有</span> «есть, иметь».</p>'],
 6:['没','méi','нет, не имеет (没有)',0,0,[['氵','вода',PRK],['几','столик',PRB],['又','рука (ладонь)',PRV]],
  '<p><b style="color:#FF5C8A">氵</b> — ключ «<b>вода</b>».</p><p>Справа два ключа: <b style="color:#5B6BD8">几</b> «<b>столик</b>» и <b style="color:#7048E8">又</b> «<b>рука</b>, ладонь». Вместе <b>几 + 又</b> дают ключ <b>殳</b> «<b>оружие</b>».</p><p>Первый смысл: вещь <b>ушла под воду</b>, рукой не достать — <b>исчезло, нет</b>. Поэтому <span class="zh">没有</span> — «нет, не имею».</p>'],
 7:['和','hé','и',0,0,[['禾','hé «колос»',PRB],['口','рот',PRK]],
  '<p><b style="color:#FF5C8A">口</b> — ключ «<b>рот</b>»: говорим, звучим.</p><p><b style="color:#5B6BD8">禾</b> hé — тоже ключ: <b>колос</b> на поле (丿 + 木 «дерево»). Он подсказывает <b>звучание</b>: hé.</p><p>Голоса звучат <b>вместе</b> — отсюда «<b>и</b>».</p><p class="pr16rule"><span class="zh">和</span> соединяет <b>только существительные</b>: <span class="zh">哥哥和弟弟</span>, <span class="zh">姐姐和妹妹</span>.</p>']};
// иероглиф из черт, части раскрашены
const hzCol=(c,G,size)=>{const D=HZDATA[c];if(!D)return `<span class="zh" style="font-size:${size*.9}px">${c}</span>`;
 const col=i=>{for(const [ss,cl] of G)if(ss.includes(i))return cl;return '#C3C8DA';};
 return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${col(i)}"/>`).join('')}</g></svg>`;};
const hzParts=(c,_a,_b,size)=>hzCol(c,PRG[c]||[],size);
const PRST=['Смотри, как пишется','Обведи по контуру','Ещё раз по контуру','Напиши по памяти'];
function propis(n){const [c,py,ru,k1,k2,parts,story]=PRD[n];S['pr'+n]=S['pr'+n]||0;let st=S['pr'+n],errs=0,mem=null;
 const step=()=>{S['pr'+n]=st;keep();
  if(st===0){// ключи — перед письмом
   shell(n,{step:'ключи',sub:'',
    scene:`<div class="pr16"><div class="pr16h">${hzParts(c,k1,k2,190)}<div class="pr16w"><span class="py">${esc(py)}</span><b>«${esc(ru)}»</b>${lsnBtn(c==='没'?'没有':c,'Послушать')}</div></div>
     <div class="pr16p">${parts.map(([z,t,col],i)=>`${i?'<i>+</i>':''}<div><b class="zh" style="color:${col}">${z}</b><small>${esc(t)}</small></div>`).join('')}</div>
     <div class="pr16s">${story}</div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Понятно — пишем</button>`});
   $('#mn').onclick=()=>{st=1;step();};return;}
  const s=st-1;
  shell(n,{step:s+1+' / 4',sub:'',
   scene:`<div class="lq">${s===3?'':`<b class="zh" style="font-size:34px">${c}</b>`} <span class="py">${esc(py)}</span> <small>«${esc(ru)}»</small></div><div class="pr16mini">${hzParts(c,k1,k2,56)}<span>${parts.map(p=>`<b class="zh" style="color:${p[2]}">${p[0]}</b> ${esc(p[1])}`).join(' + ')}</span></div><div class="tk"><b>${PRST[s]}</b></div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div>${s===0?'<button class="quiet" id="rp">↻ Ещё раз</button>':''}${s===3?'<button class="quiet" id="dk">Не помню — покажи</button>':''}<button class="main" id="mn"${s===0?'':' disabled'}>Дальше</button>`});
  if(s===3){const mm=$('.pr16mini');if(mm)mm.remove();}
  const box=$('#hw'),mn=$('#mn');const go=()=>{st++;if(st>4)return end();step();};
  if(!window.HanziWriter||!HZDATA[c]){mn.disabled=false;mn.onclick=go;return;}
  const sz=box.clientWidth||260;
  if(s===0){const hw=HanziWriter.create(box,c,hwOpts(sz,{showOutline:true}));const an=()=>{hw.hideCharacter();hw.animateCharacter();};later(an,300);$('#rp').onclick=an;mn.onclick=go;return;}
  let mist=0,done=false;const hw=HanziWriter.create(box,c,hwOpts(sz,{showOutline:s<3}));
  hw.quiz({showHintAfterMisses:s<3?1:2,highlightOnComplete:true,
   onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!done)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||done)return;done=true;errs+=mist;const d=$('#dk');if(d)d.remove();
    if(s===3)mem=mist;fb(mist?'Готово · были ошибки в чертах':'Отлично, без ошибок!',mist?'hint':'ok');mn.disabled=false;mn.onclick=go;}});
  const dk=$('#dk');if(dk)dk.onclick=()=>{if(done)return;done=true;dk.remove();try{hw.cancelQuiz()}catch(e){}errs++;mem='показ';
   fb('Смотри, как он пишется, и потом напиши на листочке','hint');hw.showOutline();hw.animateCharacter({onComplete:()=>{mn.disabled=false;mn.onclick=go;}});};};
 const end=()=>{S['pr'+n]=0;keep();const ok=mem===0;
  finish(n,{score:ok?1:0,of:1,errs,mem,c},`<p><span class="zh" style="font-size:40px">${c}</span> ${pyHTML(py)} — «${esc(ru)}»</p><p>${parts.map(p=>`<b class="zh" style="color:${p[2]}">${p[0]}</b> ${esc(p[1])}`).join(' + ')}</p>${ok?'<p>По памяти без ошибок!</p>':'<p>Пропиши его ещё раз на листочке — для закрепления.</p>'}`);};
 step();}

/* ================= 3. Новые иероглифы 有 没 和: слайд на каждый знак (части, ключи, пример со звуком) → проверь себя ================= */
const EXS=[[5,'我有哥哥。','У меня есть старший брат.'],[6,'我没有姐姐。','У меня нет старшей сестры.'],[7,'我有哥哥和弟弟。','У меня есть старший брат и младший брат.']];
const EXQ=[
 {id:'вода',miss:'氵 «вода»',q:'Какой ключ значит «вода»?',a:'氵',o:['氵','口','月','又'],zh:1,h:'Вода — три капли слева, как в 没'},
 {id:'几',miss:'几 «столик»',q:'Что значит ключ <span class="zh">几</span>?',a:'столик',o:['столик','рука','рот','вода'],h:'几 — столик на двух ножках'},
 {id:'又',miss:'又 «рука»',q:'Что значит ключ <span class="zh">又</span>?',a:'рука (ладонь)',o:['рука (ладонь)','столик','мясо','колос'],h:'又 — рука, ладонь'},
 {id:'殳',miss:'几 + 又 = 殳 «оружие»',q:'<span class="zh">几</span> + <span class="zh">又</span> вместе — это ключ…',a:'«оружие»',o:['«оружие»','«вода»','«рот»','«колос»'],h:'Столик + рука = 殳 «оружие»'},
 {id:'月',miss:'月 «мясо» в 有',q:'Что значит <span class="zh">月</span> в знаке <span class="zh">有</span>?',a:'мясо',o:['мясо','рука','вода','столик'],h:'月 в 有 — не луна, а кусок мяса'},
 {id:'和',miss:'口 «рот» в 和',q:'Какой ключ в <span class="zh">和</span> значит «рот»?',a:'口',o:['口','禾','氵','几'],zh:1,h:'Рот — квадратик 口'},
 {id:'和2',miss:'和 — только существительные',q:'<span class="zh">和</span> соединяет…',a:'только существительные',o:['только существительные','целые фразы','любые слова'],h:'哥哥和弟弟 — два существительных'}];
function ex(){const n=3;S.ex=S.ex||0;
 const slide=i=>{const [k,ph,ru]=EXS[i];const [c,py,tr,,,parts,story]=PRD[k];
  shell(n,{step:(i+1)+' / '+(EXS.length+1),sub:'',
   scene:`<div class="pr16 exs"><div class="pr16h">${hzCol(c,PRG[c],170)}<div class="pr16w"><span class="py">${esc(c==='没'?'méiyǒu':py)}</span><b>«${esc(c==='没'?'нет, не имею':tr)}»</b>${lsnBtn(c==='没'?'没有':c,'Послушать')}</div></div>
    <div class="pr16p">${parts.map(([z,t,col],j)=>`${j?'<i>+</i>':''}<div><b class="zh" style="color:${col}">${z}</b><small>${esc(t)}</small></div>`).join('')}</div>
    <div class="pr16s">${story}</div>
    <div class="exph"><span class="zh">${ph}</span><small>${esc(ru)}</small>${lsnBtn(ph,'Послушать фразу')}</div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${i+1<EXS.length?'Следующий иероглиф':'Проверь себя'}</button>${i?'<button class="quiet" id="bk2">Назад</button>':''}`});
  $('#mn').onclick=()=>{S.ex=i+1;keep();i+1<EXS.length?slide(i+1):test();};
  const b=$('#bk2');if(b)b.onclick=()=>{S.ex=i-1;keep();slide(i-1);};};
 const test=()=>quiz(n,EXQ,{cols:2,
   scene:it=>`<div class="tk">Проверь себя</div><div class="exq">${it.q}</div>`,
   keys:it=>shuffle(it.o).map(v=>({v,html:it.zh?`<span class="zh" style="font-size:40px">${v}</span>`:`<b>${esc(v)}</b>`})),
   isRight:(it,x)=>x.v===it.a,okText:it=>'Верно! '+it.h,hint:it=>'Подумай ещё. Посмотри на части знака',
   save:(s,o,m,a)=>{S.ex=0;keep();finish(n,{score:s,of:o,miss:m,ans:a},`<div class="chips">${['<span class="zh">有</span> = 一 丿 + 月 «мясо»','<span class="zh">没</span> = 氵 «вода» + 几 «столик» + 又 «рука»','<span class="zh">几</span> + <span class="zh">又</span> = 殳 «оружие»','<span class="zh">和</span> = 禾 «колос» + 口 «рот»'].map(x=>`<span>${x}</span>`).join('')}</div>`+sumMiss(s,o,m));}});
 S.ex>=EXS.length?test():slide(S.ex);}


/* ================= 4. Котёл ключей (игра «Алхимия» из «Каталога возможностей») ================= */
let KCUR=null;const KCSS={};
window.KSAY=async t=>{if(t==='几')return;await playWord(t);};// 几 «столик» отдельно диктор читает jǐ — не озвучиваем
window.KSTOP=()=>{try{curA&&curA.pause()}catch(e){}};
function katMount(id,box,onRes){const g=KAT.game(id);if(!g){box.innerHTML='<p class="lead">Игра не загрузилась, обнови страницу.</p>';return;}
 if(!KCSS[id]){KCSS[id]=1;const st=document.createElement('style');st.textContent=g.css||'';document.head.appendChild(st);}
 box.innerHTML=`<div class="kst"><div class="kstage g-${id}"></div><button class="kfs" title="Во весь экран">⛶</button><button class="kx" title="Выйти">✕</button><div class="kturn"><b>Поверни телефон боком</b><span>игра уже лежит на весь экран</span></div></div><button class="main kbig">⛶ Играть на весь экран</button>`;
 const wrap=box.querySelector('.kst'),stage=box.querySelector('.kstage'),home=box;
 let kpt=0;const fit=()=>{const w=wrap.clientWidth,h=wrap.clientHeight;if(!w||!h)return;const rot=isFull()&&h>w;
  if(rot){const k=Math.min(h/1280,w/720),tx=(w+720*k)/2,ty=(h-1280*k)/2,r=wrap.getBoundingClientRect();stage.style.transform=`translate(${tx}px,${ty}px) rotate(90deg) scale(${k})`;stage._rot={tx:r.left+tx,ty:r.top+ty,k};}
  else{const k=Math.min(w/1280,h/720);stage.style.transform=`translate(${(w-1280*k)/2}px,${(h-720*k)/2}px) scale(${k})`;stage._rot=null;}
  if(rot!==wrap.classList.contains('kport')){wrap.classList.toggle('kport',rot);clearTimeout(kpt);if(rot){wrap.classList.add('kturnon');kpt=setTimeout(()=>wrap.classList.remove('kturnon'),2600);}else wrap.classList.remove('kturnon');}};
 const isFull=()=>wrap.classList.contains('kfull');
 const ro=new ResizeObserver(fit);ro.observe(wrap);fit();
 const full=on=>{if(on===isFull())return;
  if(on){document.body.appendChild(wrap);wrap.classList.add('kfull');document.documentElement.classList.add('knoscroll');
   const rq=wrap.requestFullscreen||wrap.webkitRequestFullscreen;if(rq)try{const pr=rq.call(wrap);if(pr&&pr.then)pr.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{});}catch(e){}}
  else{wrap.classList.remove('kfull','kport');document.documentElement.classList.remove('knoscroll');if(document.body.contains(home))home.insertBefore(wrap,home.firstChild);else wrap.parentNode&&wrap.parentNode.removeChild(wrap);
   try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else if(document.webkitFullscreenElement)document.webkitExitFullscreen();}catch(e){}}
  requestAnimationFrame(fit);setTimeout(fit,300);};
 const onFs=()=>{if(!document.fullscreenElement&&!document.webkitFullscreenElement&&isFull()&&wrap._fsOn)full(false);wrap._fsOn=!!(document.fullscreenElement||document.webkitFullscreenElement);};
 document.addEventListener('fullscreenchange',onFs);document.addEventListener('webkitfullscreenchange',onFs);
 wrap.querySelector('.kfs').onclick=()=>full(!isFull());box.querySelector('.kbig').onclick=()=>full(true);wrap.querySelector('.kx').onclick=()=>full(false);
 addEventListener('resize',fit);
 // на телефоне игра всегда открывается на весь экран: первое касание маленькой игры разворачивает её
 wrap.addEventListener('pointerdown',e=>{if(isFull())return;if(matchMedia('(max-width:899px),(max-height:520px)').matches){e.preventDefault();e.stopPropagation();const bt=e.target.closest&&e.target.closest('button');full(true);if(bt)setTimeout(()=>bt.click(),80);}},true);
 KAT.onResult=(gid,r)=>{if(onRes)onRes(r);};
 const inst=g.mount(stage,KAT)||{};
 KCUR={destroy(){ro.disconnect();removeEventListener('resize',fit);document.removeEventListener('fullscreenchange',onFs);document.removeEventListener('webkitfullscreenchange',onFs);
  if(isFull()){try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}catch(e){}}document.documentElement.classList.remove('knoscroll');wrap.parentNode&&wrap.parentNode.removeChild(wrap);try{inst.destroy&&inst.destroy()}catch(e){}}};
 return stage;}
function kotel(){const n=4;
 shell(n,{step:'',sub:'Ключ подсказывает <b>смысл</b>, вторая часть — <b>звучание</b>. Брось ключ в котёл к части — получится иероглиф. Сначала новые: 几 + 又 = 殳, потом 没 и 和. Найди все 6.',
  scene:`<div id="kg"></div>`,pult:`<div class="fb" id="fb"></div><button class="quiet" id="sk">Пропустить игру</button>`});
 katMount('alchemy',$('#kg'),r=>{const f=(r.found||[]).length;const res={score:f,of:6,misses:r.misses||0,found:r.found||[]};
  later(()=>{if(KCUR){KCUR.destroy();KCUR=null;}finish(n,res,`<p>Все знаки найдены! Промахов: ${res.misses}.</p><div class="chips">${['殳 几+又','没 氵+殳','和 禾+口','谁 讠+隹','姐 女+且','妹 女+未'].map(x=>`<span class="zh">${x}</span>`).join('')}</div>`);},1800);});
 $('#sk').onclick=()=>{if(confirmSkip())list();};}
const confirmSkip=()=>true;

/* ================= 8. Собери фразу с 有 没有 和 (плитки, есть лишняя; фразы не как в классе) ================= */
const SQPY={'他':'tā','她':'tā','我':'wǒ','你':'nǐ','是':'shì','谁':'shéi','吗':'ma','不':'bù','有':'yǒu','没有':'méiyǒu','和':'hé','哥哥':'gēge','姐姐':'jiějie','弟弟':'dìdi','妹妹':'mèimei','小美':'Xiǎo Měi'};
// ДЗ 16: те же правила, что в классной работе, но другие фразы (Дарья 15.12)
const SQ=[['У меня есть младшая сестра.',['我','有','妹妹'],['是'],'。'],['У него нет старшей сестры.',['他','没有','姐姐'],['不'],'。'],
 ['У тебя есть младший брат?',['你','有','弟弟','吗'],['谁'],'？'],['У Сяо Мэй есть старший брат и старшая сестра.',['小美','有','哥哥','和','姐姐'],['是'],'。'],
 ['У меня нет младшего брата.',['我','没有','弟弟'],['不'],'。'],['У неё есть старший брат?',['她','有','哥哥','吗'],['没有'],'？'],
 ['У него есть младший брат и младшая сестра.',['他','有','弟弟','和','妹妹'],['是'],'。'],['У тебя есть старшая сестра?',['你','有','姐姐','吗'],['是'],'？']];
const SIBS=['哥哥','姐姐','弟弟','妹妹'];
const FAMRU={'哥哥':'старший брат','姐姐':'старшая сестра','弟弟':'младший брат','妹妹':'младшая сестра'};
function sq(){const n=8;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=SQ.length)return finish(n,{score,of:SQ.length,miss,ans},`<p>С первой попытки: ${score} из ${SQ.length}.</p><p>Главное: «нет» с <span class="zh">有</span> — только <span class="zh">没有</span>, а «и» между словами — <span class="zh">和</span>.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [ru,right,traps,pn]=SQ[k];const bank=shuffle(right.concat(traps)).map((t,i)=>({t,i}));let line=[],tries=0,solved=false;
  shell(n,{step:(k+1)+' / '+SQ.length,sub:'Собери фразу по-китайски: нажимай плитки по порядку. Одна плитка лишняя — её не бери!',
   scene:`<div class="sqq">«${esc(ru)}»</div><div class="sql" id="sql"></div><div class="sqb" id="sqb"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const tile=(x,cls)=>`<button class="sqt${cls?' '+cls:''}" data-i="${x.i}"><b class="zh">${esc(x.t)}</b><small>${esc(SQPY[x.t])}</small></button>`;
  const draw=()=>{$('#sql').innerHTML=line.length?line.map(x=>tile(x,'in')).join(''):'<span class="sqe">нажми на плитки внизу</span>';
   $('#sqb').innerHTML=bank.map(x=>line.includes(x)?`<span class="sqt gap" aria-hidden="true"><b class="zh">${esc(x.t)}</b><small>${esc(SQPY[x.t])}</small></span>`:tile(x)).join('');
   $$('#sqb .sqt[data-i]').forEach(b=>b.onclick=()=>{if(solved)return;line.push(bank[+b.dataset.i]);fb('','');draw();});
   $$('#sql .sqt').forEach(b=>b.onclick=()=>{if(solved)return;line=line.filter(x=>x.i!==+b.dataset.i);fb('','');draw();});
   const mn=$('#mn');if(!solved){mn.disabled=line.length<2;mn.textContent='Проверить';}};
  $('#mn').onclick=()=>{const mn=$('#mn');if(solved){k++;one();return;}
   const got=line.map(x=>x.t);const ok=got.join('|')===right.join('|');const full=right.join('')+pn;
   if(ok){solved=true;if(!tries)score++;ans.push([ru,got.join(''),!tries]);
    $('#sql').classList.add('ok');fb(`Верно: <span class="zh">${esc(full)}</span> <i>${esc(right.map(t=>SQPY[t]).join(' '))}</i>`,'ok');playPhrase(full);mn.disabled=false;mn.textContent=k+1<SQ.length?'Дальше':'Готово';return;}
   tries++;if(tries===1){miss.push(full);ans.push([ru,got.join(''),false]);}
   const sib=right.find(t=>SIBS.includes(t)),gsib=got.find(t=>SIBS.includes(t));let h;
   if(got.includes('不'))h='С <span class="zh">有</span> «не» — только <span class="zh">没</span>: <span class="zh">没有</span>, а не «不有».';
   else if(got.includes('是'))h='«Есть, имеется» — это <span class="zh">有</span>. А <span class="zh">是</span> — «является».';
   else if(got.includes('谁'))h='<span class="zh">谁</span> — «кто?». А тут вопрос «есть ли?» — его задаёт <span class="zh">吗</span> в конце.';
   else if(got.includes('没有')&&!right.includes('没有'))h='Тут «есть», а не «нет»: нужен <span class="zh">有</span>.';
   else if(sib&&gsib&&gsib!==sib||got.filter(t=>SIBS.includes(t)).join()!==right.filter(t=>SIBS.includes(t)).join())h='Не тот брат или сестра — прочитай ещё раз: «'+esc(ru)+'»';
   else if(got.length<right.length)h='Не хватает плитки — прочитай фразу ещё раз';
   else if(right.includes('和'))h='Порядок: кто → <span class="zh">有</span> → кто-то <span class="zh">和</span> кто-то';
   else if(right.includes('吗'))h='Порядок: кто → <span class="zh">有</span> → кто → <span class="zh">吗</span> в конце';
   else h='Порядок: кто → <span class="zh">有</span> / <span class="zh">没有</span> → кто';
   shake($('#sql'));fb(h,'hint');};
  draw();};
 one();}


/* ================= 9. Карточки: собери комплект иероглиф + пиньинь + перевод — новые 有 没 和 + 谁 弟 妹 ================= */
const KIT=[['有','you',3,'есть, иметь'],['没','mei',2,'нет (没有 — нет, не имею)'],['和','he',2,'и'],['谁','shei',2,'кто?'],['弟','di',4,'младший брат (弟弟)'],['妹','mei',4,'младшая сестра (妹妹)']];
function kit(){const n=9,L=KIT,R=L.length;let errs=0,got=0;const conf=[];const py=i=>toned(L[i][1],L[i][2]);
 const C={h:shuffle(L.map((_,i)=>i)),p:shuffle(L.map((_,i)=>i)),r:shuffle(L.map((_,i)=>i))};const pick={h:null,p:null,r:null};
 const face=(k,i)=>k==='h'?`<span class="zh">${L[i][0]}</span>`:k==='p'?pyHTML(py(i)):`<span>${esc(L[i][3])}</span>`;
 shell(n,{step:'0 / '+R,sub:'Нажми <b>иероглиф</b>, его <b>пиньинь</b> и <b>перевод</b> — получится комплект. Собери все 6.',
  scene:`<div class="kt14"><div class="kt14h">Иероглиф</div><div class="kt14h">Пиньинь</div><div class="kt14h">Перевод</div>
   ${['h','p','r'].map(k=>`<div class="kt14c">${C[k].map(i=>`<button class="kt14k k-${k}" data-k="${k}" data-i="${i}">${face(k,i)}</button>`).join('')}</div>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div>`});
 const el=(k,i)=>document.querySelector(`.kt14k[data-k="${k}"][data-i="${i}"]`);
 const clear=()=>{['h','p','r'].forEach(k=>{if(pick[k]!=null)el(k,pick[k]).classList.remove('sel');pick[k]=null;});};
 const ok2=()=>{const {h,p,r}=pick;if(h!=null&&r!=null&&h!==r)return false;const a=h!=null?h:r;if(a!=null&&p!=null&&py(a)!==py(p))return false;return true;};
 const lbl=(k,i)=>k==='h'?L[i][0]:k==='p'?py(i):L[i][3];
 $$('.kt14k').forEach(b=>b.onclick=()=>{if(b.classList.contains('done'))return;const k=b.dataset.k,i=+b.dataset.i;
  if(pick[k]===i){b.classList.remove('sel');pick[k]=null;return;}
  if(pick[k]!=null)el(k,pick[k]).classList.remove('sel');pick[k]=i;b.classList.add('sel');
  if(!ok2()){errs++;const others=['h','p','r'].filter(x=>x!==k&&pick[x]!=null).map(x=>lbl(x,pick[x]));conf.push([lbl(k,i),others.join(' · ')]);
   const sel=['h','p','r'].filter(x=>pick[x]!=null).map(x=>el(x,pick[x]));sel.forEach(e=>{e.classList.add('bad');shake(e);});
   const hh=pick.h!=null?pick.h:pick.r;fb(hh!=null&&pick.p!=null?`Это не один комплект: <span class="zh">${L[hh][0]}</span> читается ${pyHTML(py(hh))}`:'Это не один комплект — попробуй ещё раз','hint');
   later(()=>{sel.forEach(e=>e.classList.remove('bad'));clear();},700);return;}
  fb('','');
  if(pick.h!=null&&pick.p!=null&&pick.r!=null){const set=['h','p','r'].map(x=>el(x,pick[x]));const ci=+set[0].dataset.i;set.forEach(e=>{e.classList.remove('sel');e.classList.add('done');e.disabled=true;});
   ['h','p','r'].forEach(x=>pick[x]=null);got++;setCnt(got+' / '+R);fb(`Комплект: <span class="zh">${L[ci][0]}</span> ${pyHTML(py(ci))} — ${esc(L[ci][3])}`,'ok');playWord({'哥':'哥哥','姐':'姐姐','弟':'弟弟','妹':'妹妹','妈':'妈妈','爸':'爸爸','没':'没有'}[L[ci][0]]||L[ci][0]);
   if(got===R)later(()=>finish(n,{score:Math.max(0,R-Math.min(R,errs)),of:R,errs,conf:conf.slice(0,20),miss:[...new Set(conf.map(x=>x[0]))].slice(0,8)},
    `<p>${errs?`Ошибок: ${errs}. Можно повторить для закрепления.`:'Без единой ошибки!'}</p><div class="chips">${L.map(p=>`<span><span class="zh">${p[0]}</span> ${pyHTML(toned(p[1],p[2]))} ${esc(p[3])}</span>`).join('')}</div>`),900);}});}


/* ================= 10. Маджонг ключей (ДЗ 16): 氵 几 又 禾 口 月 ================= */
// пара = две свободные кости с одним ключом. Кость — сам ключ или иероглиф, где этот ключ выделен цветом. Ключ «рука» в 有 не берём (вариант) — в 有 только 月.
const MJK=[['氵','вода'],['几','столик'],['又','рука (ладонь)'],['禾','колос'],['口','рот'],['月','мясо']];
const MJKN=Object.fromEntries(MJK);
const MJT={'氵':[['氵',null],['没',[0,1,2]]],'几':[['几',null],['没',[3,4]],['殳',[0,1]]],'又':[['又',null],['没',[5,6]],['殳',[2,3]]],
 '禾':[['禾',null],['和',[0,1,2,3,4]]],'口':[['口',null],['和',[5,6,7]],['吗',[0,1,2]],['叫',[0,1,2]]],'月':[['月',null],['有',[2,3,4,5]]]};
const MJI={'没':['méi','нет (没有)'],'殳':['shū','оружие (几 + 又)'],'和':['hé','и'],'吗':['ma','частица вопроса'],'叫':['jiào','звать'],'有':['yǒu','есть, иметь']};
const MJ_ROUNDS=[{rads:['氵','几','又','禾','口','月'],color:true},{rads:['氵','几','又','禾','口','月'],color:false}];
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
function mahjong(){const n=10;S.m16=S.m16||{r:0,hints:0,mixes:0,errs:0,secs:0};const M=S.m16;
 const rule=()=>{shell(n,{step:'правила',sub:'Пасьянс <b>маджонг</b> из ключей новых иероглифов. Правила короткие:',
   scene:`<div class="mjr"><div class="mjk">${MJK.map(([k,nm])=>`<span><b class="zh">${k}</b><small>${esc(nm)}</small></span>`).join('')}</div><ol>
    <li><b>Пара</b> — две кости с <b>одним ключом</b>: ключ <span class="zh kc">口</span> и <span class="zh">和</span>, где он живёт.</li>
    <li>В <span class="zh">没</span> три ключа: 氵, 几 и 又. Смотри, какой <b>выделен цветом</b>.</li>
    <li>Бери только <b>свободную</b> кость: сверху пусто и открыт бок. Зажатые темнее.</li>
    <li>Застрял — «Подсказка» или «Перемешать».</li></ol>
    <div class="mjdemo" id="dm"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть: раунд ${M.r+1} из ${MJ_ROUNDS.length}</button>`});
  const dm=$('#dm');const demo=[[{c:'口'},0,0,0,1,MJ_COLS[2]],[{c:'没',s:[5,6]},1,0,0,0,MJ_COLS[3]],[{c:'和',s:[5,6,7]},2,0,0,1,MJ_COLS[2]],[{c:'殳',s:[0,1]},1,0,1,1,MJ_COLS[1]]];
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
   const NP={'口':4,'几':3,'又':3,'氵':2,'禾':2,'月':2};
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
  function win(){clearInterval(tick);alive=false;M.secs+=t0?Math.round((performance.now()-t0)/1000):0;sfx('win');M.r++;keep();send('t10p',{r:M.r,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs});
   if(M.r<MJ_ROUNDS.length){shell(n,{step:'раунд '+M.r+' готов',sub:'',scene:`<div class="fin-box"><div class="bigc">${IC.ok}</div><h2>Все кости сняты!</h2><p>Раунд ${M.r} из ${MJ_ROUNDS.length}. Дальше ключи будут одного цвета — смотри на форму.</p></div>`,
     pult:`<button class="main" id="mn">Раунд ${M.r+1}</button>`});$('#mn').onclick=play;return;}
   const r={score:MJ_ROUNDS.length,of:MJ_ROUNDS.length,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs};S.m16=null;keep();
   finish(n,r,`<p>Оба раунда пройдены! Время: ${fmt(r.secs)} · подсказки: ${r.hints} · перемешивания: ${r.mixes} · неверные пары: ${r.errs}.</p><div class="chips">${MJK.map(([k,nm])=>`<span><span class="zh">${k}</span> ${esc(nm)}</span>`).join('')}</div>`);}
  MJ=()=>{alive=false;clearInterval(tick);};window.__mj=()=>tiles.filter(t=>t.alive).map(t=>({c:t.item.c,r:t.item.r,x:t.x,y:t.y,z:t.z,free:t.free,id:t.id}));
  deal();};
 if(M.r>0)play();else rule();}



/* ================= список, старт, итоги ================= */
const MAIN=[...Array(NALL).keys()].map(i=>i+1).filter(i=>!TASKS[i].opt),OPT=[...Array(NALL).keys()].map(i=>i+1).filter(i=>TASKS[i].opt);
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>ДЗ 16 · 有 没有 和</h2>
  <p class="lead">Сначала разминка и диктант, потом новые иероглифы 有 没 和: из чего они состоят, как пишутся, фразы с ними. В конце — карточки и маджонг ключей.</p>
  <input class="inp" id="nm" autocomplete="given-name" placeholder="Имя и буква фамилии" value="${esc(S.name||'')}">
  <button class="main" id="go">Начать →</button></div></div>`;
 const go=()=>{const v=$('#nm').value.trim();if(!v){$('#nm').focus();toast('Напиши своё имя');return;}
  if(v!==S.name){S.name=v;S.sid=S.sid||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));}keep();flush();list();};
 $('#go').onclick=go;$('#nm').onkeydown=e=>{if(e.key==='Enter')go();};}
const tileHTML=(n,first)=>{const T=TASKS[n],dn=!!S.done[n],now=!dn&&n===first;
 return `<button class="ti n tile${dn?' done':now?' hot':' todo'}${T.opt?' opt':''}" data-n="${n}"><span class="no">${n}</span><span class="tt"><b>${EMO[n]} ${esc(T.t)}</b><small>${esc(T.s)}</small></span>${dn?'<span class="st">✓ готово</span>':''}</button>`;};
function list(){clearTimers();stopGame();try{curA&&curA.pause()}catch(e){}if(!S.name)return start();S.cur=0;keep();
 const first=MAIN.find(i=>!S.done[i]);
 $('#app').innerHTML=`<div class="scr list fade">${topHTML()}${pbarHTML()}<div class="pan n">
  <h2>Задания по порядку</h2><p class="lead">Делай задания <b>по номерам: 1, 2, 3…</b> Сделанные отмечаются ✓, шкала наверху показывает, сколько готово.${isTest()?'<br><b>Режим учителя: всё открыто, ничего не сохраняется.</b>':''}</p>
  <div class="olist">${MAIN.map(n=>tileHTML(n,first)).join('')}</div>
  ${OPT.length?`<h2 class="opth">По желанию</h2><p class="lead">Эти игры — дополнительно, если хочется ещё потренироваться.</p>
  <div class="olist">${OPT.map(n=>tileHTML(n,first)).join('')}</div>`:''}
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=MAIN.filter(i=>S.done[i]),X=MAIN.filter(i=>!S.done[i]),OD=OPT.filter(i=>S.done[i]);send('itogi',{done:D.length,of:NT,left:X,opt:OD});
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}${y&&r&&r.of>1?`<small>верно: ${r.score} из ${r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  ${X.length?`<div class="left"><h3>Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  ${OPT.length?`<h3>По желанию</h3><div class="rl">${OPT.map(i=>`<div class="ri ${S.done[i]?'y':'o'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}</span>${S.done[i]?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Играть →</button>`}</div>`).join('')}</div>`:''}
  <div class="foot"><button class="main" id="go">К списку заданий</button></div></div></div>`;
 $$('.go').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());$('#go').onclick=list;topOn();}

/* клавиатура на компьютере: цифры выбирают ответ, Enter — главная кнопка */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
 if(/^[1-9]$/.test(e.key)){const k=$$('.keys .key:not(.pt):not(.tkey), #kk [data-v]')[+e.key-1];if(k&&!k.disabled){k.click();e.preventDefault();}}
 else if(e.key==='Enter'){const m=$('#mn')||$('#nx')||$('#go');if(m&&!m.disabled){m.click();e.preventDefault();}}});

/*__BOOT__*/
try{const q=new URLSearchParams(location.search).get('name');if(q){if(q!==S.name){S.name=q;S.sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}keep();}}catch(e){}
flush();
const h=location.hash.match(/^#t?(\d+)$/);
if(S.name&&h&&TASKS[+h[1]])TASKS[+h[1]].run();else list();

