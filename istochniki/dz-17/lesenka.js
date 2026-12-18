/* ================= Лесенка 8 фаз (ДЗ 17: три лесенки «Повторение») (как «Тренировка: 8 фаз» в «Тренировке лексики и иероглифики») =================
   Верно — слово поднимается на ступеньку. Ошибка — остаётся и спросим ещё раз в следующем круге (не откатываем).
   Ступеньки 7–8 открываются, когда все слова прошли 1–6. Звук — диктор (синтез) целым словом, записи Дарьи тут не звучат. */
// ДЗ 17 «Повторение» (Дарья 18.12): три лесенки по желанию — самые первые слова, недавние, самые новые
window.LWB={
 old:{sub:'Повторение: <b>самые первые слова</b>',w:[
  {c:'你',py:'nǐ',syl:['ni'],tn:[3],ru:'ты',q:'ты',acc:['ты']},
  {c:'我',py:'wǒ',syl:['wo'],tn:[3],ru:'я',q:'я',acc:['я']},
  {c:'好',py:'hǎo',syl:['hao'],tn:[3],ru:'хорошо',q:'хорошо',acc:['хорош']},
  {c:'叫',py:'jiào',syl:['jiao'],tn:[4],ru:'звать',q:'звать',acc:['зват','зов','назыв']},
  {c:'妈妈',py:'māma',syl:['ma','ma'],tn:[1,0],ru:'мама',q:'мама',acc:['мам']},
  {c:'爸爸',py:'bàba',syl:['ba','ba'],tn:[4,0],ru:'папа',q:'папа',acc:['пап']},
  {c:'他',py:'tā',syl:['ta'],tn:[1],ru:'он',q:'он',acc:['он','она']},
  {c:'她',py:'tā',syl:['ta'],tn:[1],ru:'она',q:'она',acc:['она','он']}],look:{'你':['我','他','好'],'我':['你','她','叫'],'好':['妈','她','你'],'叫':['吗','和','谁'],'妈妈':['爸爸','姐姐','妹妹'],'爸爸':['妈妈','哥哥','弟弟'],'他':['你','们','好'],'她':['妈','好','你']}},
 rec:{sub:'Повторение: <b>недавние слова</b>',w:[
  {c:'是',py:'shì',syl:['shi'],tn:[4],ru:'являться, это',q:'являться (это…)',acc:['явля','это']},
  {c:'什么',py:'shénme',syl:['shen','me'],tn:[2,0],ru:'что? какой?',q:'что? какой?',acc:['что','как']},
  {c:'名字',py:'míngzi',syl:['ming','zi'],tn:[2,0],ru:'имя',q:'имя',acc:['имя','имен']},
  {c:'谁',py:'shéi',syl:['shei'],tn:[2],ru:'кто?',q:'кто?',acc:['кто']},
  {c:'哥哥',py:'gēge',syl:['ge','ge'],tn:[1,0],ru:'старший брат',q:'старший брат',acc:['старш брат','брат старш']},
  {c:'姐姐',py:'jiějie',syl:['jie','jie'],tn:[3,0],ru:'старшая сестра',q:'старшая сестра',acc:['старш сестр','сестр старш']},
  {c:'弟弟',py:'dìdi',syl:['di','di'],tn:[4,0],ru:'младший брат',q:'младший брат',acc:['младш брат','брат младш']},
  {c:'妹妹',py:'mèimei',syl:['mei','mei'],tn:[4,0],ru:'младшая сестра',q:'младшая сестра',acc:['младш сестр','сестр младш']}],look:{'是':['谁','叫','有'],'什么':['名字','姐姐','妈妈'],'名字':['什么','哥哥','爸爸'],'谁':['是','和','叫'],'哥哥':['姐姐','弟弟','爸爸'],'姐姐':['妹妹','哥哥','妈妈'],'弟弟':['哥哥','妹妹','爸爸'],'妹妹':['姐姐','弟弟','妈妈']}},
 new:{sub:'Повторение: <b>самые новые</b> 有 没有 和',w:[
  {c:'有',py:'yǒu',syl:['you'],tn:[3],ru:'есть, иметь',q:'есть, иметь (у меня есть…)',acc:['есть','име']},
  {c:'没有',py:'méiyǒu',syl:['mei','you'],tn:[2,3],ru:'нет, не иметь',q:'нет, не иметь (у меня нет…)',acc:['нет','не име']},
  {c:'和',py:'hé',syl:['he'],tn:[2],ru:'и',q:'и (брат и сестра)',acc:['и']}],look:{'有':['没','和','你'],'和':['有','叫','吗']}}};
let LW=window.LWB.old.w;
let LLOOK=window.LWB.old.look;
const LPH=[null,'Пиньинь → выбери перевод','Пиньинь → напиши перевод','Перевод → напиши пиньинь и тоны','Пиньинь → выбери иероглифы',
 'Слушай → выбери перевод','Слушай → напиши перевод','Перевод → выбери иероглифы','Перевод → напиши иероглифы по памяти'];
const normW=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я\s-]/g,' ').split(/[\s-]+/).filter(Boolean);
const accW=(w,v)=>{const ws=normW(v);return w.acc.some(a=>a.split(' ').every(p=>ws.some(x=>p.length<=2?x===p:x.startsWith(p))));};
// несколько лесенок в одном ДЗ (ДЗ 17 «Повторение»): LWB={ключ:{w:[слова как LW], look:{как LLOOK}, sub:'подзаголовок'}}, вызов lad(номер,'ключ')
const LWB=window.LWB||null;let LN=1,LK='',LSUB='';
const lSet=(nn,k)=>{LN=nn;LK=k||'';if(k&&LWB&&LWB[k]){LW=LWB[k].w;LLOOK=LWB[k].look||{};LSUB=LWB[k].sub||'';}};
const lAll=()=>LWB?Object.values(LWB).flatMap(b=>b.w):LW;
const lKey=()=>'l16'+LK;
const lS=()=>{const K=lKey();S[K]=S[K]||{ph:{},log:[],n:0,ok:0};LW.forEach(w=>{if(!S[K].ph[w.c])S[K].ph[w.c]=1;});return S[K];};
const lOpen7=()=>LW.every(w=>lS().ph[w.c]>=7);
const lDone=()=>LW.every(w=>lS().ph[w.c]>=9);
const lPct=()=>Math.round(LW.reduce((a,w)=>a+Math.min(lS().ph[w.c],9)-1,0)*100/(LW.length*8));
function ladHTML(cur){const L=lS();
 return `<div class="lad3${LW.length>5?' many':''}" aria-label="Лесенка">${LW.map(w=>{const p=Math.min(L.ph[w.c],9);
  return `<div class="ldr${w.c===cur?' cur':''}"><span class="zh">${w.c}</span><div class="ldst">${[1,2,3,4,5,6,7,8].map(i=>`<i class="${i<p?'ok':i===p?'now':''}${i===7?' gap':''}"></i>`).join('')}</div><em>${p>8?'✓':p+'/8'}</em></div>`;}).join('')}</div>`;}
function lad(nn,k){const n=1;if(nn!=null)lSet(nn,k);else if(!LK)LN=n;const L=lS();
 if(lDone())return lEnd();
 shell(LN,{step:lPct()+'%',sub:(LSUB||'Разминка: <b>'+LW.map(w=>w.c).join(' ')+'</b>')+': восемь ступенек. Верно — слово поднимается на ступеньку. Ошибся — спросим ещё раз, пока не запомнишь.',
  scene:`${ladHTML()}<div class="ldleg">${[1,2,3,4,5,6,7,8].map(i=>`<span><b>${i}</b> ${LPH[i]}</span>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Начать'}</button>`});
 $('#mn').onclick=()=>lRound();}
function lRound(){const L=lS();
 const Q=shuffle(LW.filter(w=>{const p=L.ph[w.c];return p<=6||(p<=8&&lOpen7());}));
 if(!Q.length)return lDone()?lEnd():lad();
 let k=0;const next=()=>{if(lDone())return lEnd();if(k>=Q.length)return lRound();const w=Q[k++];lAsk(w,L.ph[w.c],ok=>{L.n++;if(ok){L.ok++;if(L.ph[w.c]<9)L.ph[w.c]++;}
   L.log.push([w.c,L.ph[w.c]-(ok?1:0),ok?1:0]);keep();send('t'+LN+'p',{pct:lPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
function lAsk(w,p,done){const n=LN;let answered=false;window.__lw=w.c;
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
 const ruOpts=()=>[w.ru,...[...new Set(shuffle(LW.filter(x=>x!==w&&x.py!==w.py).map(x=>x.ru)).concat(shuffle(lAll().filter(x=>x.c!==w.c&&x.py!==w.py).map(x=>x.ru))))].filter(r=>r!==w.ru).slice(0,3)];
 const zhOpts=()=>[w.c,...shuffle(LLOOK[w.c]||lAll().filter(x=>x.c!==w.c&&x.c.length===w.c.length).map(x=>x.c)).slice(0,3)];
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
function lEnd(){const n=LN,L=lS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 const first=L.n?Math.round(L.ok*100/L.n):100;
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log,ph:L.ph},`<p>Все слова на вершине лесенки! Ответов: ${L.n}, верно: ${L.ok} (${first}%).</p>${miss.length?`<p>Ошибался(ась) на этих словах — можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}<button class="quiet" id="lagain">Пройти лесенку ещё раз</button>`);
 const a=$('#lagain');if(a)a.onclick=()=>{S[lKey()]=null;keep();lad();};}

