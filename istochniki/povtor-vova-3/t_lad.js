/* ================= Лесенка 8 ступенек — дробно (как «Тренировка: 8 фаз»), у каждого слова свои ступеньки =================
   Верно — слово поднимается на ступеньку. Ошибка — слово остаётся и спросим ещё раз в следующем круге (не откатываем).
   Звук — диктор (синтез) целым словом, записи Дарьи тут не звучат. */
const LWD={
 '你':{py:'nǐ',syl:['ni'],tn:[3],ru:'ты',acc:['ты','you'],lk:['我','他','她']},
 '我':{py:'wǒ',syl:['wo'],tn:[3],ru:'я',acc:['я','i','me'],lk:['你','他','们']},
 '他':{py:'tā',syl:['ta'],tn:[1],ru:'он',acc:['он','he'],lk:['她','你','们'],hint:'он'},
 '她':{py:'tā',syl:['ta'],tn:[1],ru:'она',acc:['она','she'],lk:['他','妈','好'],hint:'она'},
 '们':{py:'men',syl:['men'],tn:[0],ru:'много (людей): 我们, 你们',q:'много людей (как в 我们)',acc:['много','множ','мн','люд'],lk:['你','他','门']},
 '妈妈':{py:'māma',syl:['ma','ma'],tn:[1,0],ru:'мама',acc:['мам'],lk:['姐姐','妹妹','爸爸']},
 '爸爸':{py:'bàba',syl:['ba','ba'],tn:[4,0],ru:'папа',acc:['пап'],lk:['哥哥','弟弟','妈妈']},
 '哥哥':{py:'gēge',syl:['ge','ge'],tn:[1,0],ru:'старший брат',acc:['старш брат','брат старш'],lk:['弟弟','姐姐','爸爸']},
 '弟弟':{py:'dìdi',syl:['di','di'],tn:[4,0],ru:'младший брат',acc:['младш брат','брат младш'],lk:['哥哥','妹妹','爸爸']},
 '姐姐':{py:'jiějie',syl:['jie','jie'],tn:[3,0],ru:'старшая сестра',acc:['старш сестр','сестр старш'],lk:['妹妹','弟弟','妈妈']},
 '妹妹':{py:'mèimei',syl:['mei','mei'],tn:[4,0],ru:'младшая сестра',acc:['младш сестр','сестр младш'],lk:['姐姐','妈妈','弟弟']},
 '是':{py:'shì',syl:['shi'],tn:[4],ru:'являться · да',q:'являться (он есть…) · да',acc:['явля','да','есть','это'],lk:['不','谁','他']},
 '不':{py:'bù',syl:['bu'],tn:[4],ru:'не · нет',acc:['не','нет'],lk:['是','吗','爸']},
 '吗':{py:'ma',syl:['ma'],tn:[0],ru:'вопрос «да или нет?» (в конце)',q:'частица вопроса «да или нет?»',acc:['вопрос','ли'],lk:['妈','谁','们']},
 '谁':{py:'shéi',syl:['shei'],tn:[2],ru:'кто?',acc:['кто','who'],lk:['是','他','吗']}};
// какие слова и ступеньки в каком задании: [слово, от, до]
const LSET={2:[['你',1,4],['我',1,4],['他',1,4],['她',1,4],['们',1,4]],
 4:[['妈妈',1,4],['爸爸',1,4],['哥哥',1,4],['弟弟',1,4],['姐姐',1,4],['妹妹',1,4]],
 5:[['你',5,6],['我',5,6],['他',5,6],['她',5,6],['们',5,6]],
 7:[['是',1,4],['不',1,4],['吗',1,4],['谁',1,4],['妈妈',5,6],['爸爸',5,6],['哥哥',5,6],['弟弟',5,6],['姐姐',5,6],['妹妹',5,6]]};
// воскресенье: 他 她 是 谁 + до 3 слов, на которых ошибался за неделю
function sunSet(){if(S.sun)return S.sun;const cnt={};[2,4,5,7].forEach(n=>{const L=S['lad'+n]||(S.done[n]&&S.done[n].log?{log:S.done[n].log}:null);(L&&L.log||[]).forEach(x=>{if(!x[2])cnt[x[0]]=(cnt[x[0]]||0)+1;});});
 const base=['他','她','是','谁'],extra=Object.keys(cnt).filter(c=>!base.includes(c)).sort((a,b)=>cnt[b]-cnt[a]).slice(0,3);
 S.sun=[...base,...(extra.length?extra:['哥哥','妹妹'])].map(c=>[c,7,8]);keep();return S.sun;}
const LPH=[null,'Пиньинь → выбери перевод','Пиньинь → напиши перевод','Перевод → напиши пиньинь и тоны','Пиньинь → выбери иероглифы',
 'Слушай → выбери перевод','Слушай → напиши перевод','Перевод → выбери иероглифы','Перевод → напиши иероглифы по памяти'];
const normW=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я\s-]/g,' ').split(/[\s-]+/).filter(Boolean);
const accW=(w,v)=>{const ws=normW(v);return w.acc.some(a=>a.split(' ').every(p=>ws.some(x=>p.length<=2?x===p:x.startsWith(p))));};
const LSUB={2:'Слова <b>你 我 他 她 们</b>. Главное — не путать <b>他</b> «он» и <b>她</b> «она»: у 她 слева ключ 女 «женщина».',
 4:'<b>Ключ 女 «женщина»</b> есть в 妈 姐 妹 — это мама и сёстры. В 哥 弟 爸 его нет — это папа и братья. Так не перепутаешь 姐姐 и 弟弟.',
 5:'Те же слова 你 我 他 她 们 — теперь <b>на слух</b>.',
 7:'<b>是 不 吗 谁</b> — ступеньки 1–4. Семья — ступеньки 5–6 на слух.',
 10:'Самая высокая ступенька: <b>выбери и напиши иероглиф по памяти</b>. Не помнишь — нажми «покажи», потом напишешь ещё раз.'};
function ladData(n){return (n===10?sunSet():LSET[n]).map(([c,a,b])=>Object.assign({c,a,b},LWD[c],{q:LWD[c].q||LWD[c].ru}));}
function lS(n){const W=ladData(n);S['lad'+n]=S['lad'+n]||{ph:{},log:[],n:0,ok:0};const L=S['lad'+n];W.forEach(w=>{if(!L.ph[w.c])L.ph[w.c]=w.a;});return L;}
const lDone=n=>{const L=lS(n);return ladData(n).every(w=>L.ph[w.c]>w.b);};
const lPct=n=>{const L=lS(n),W=ladData(n);const all=W.reduce((s,w)=>s+w.b-w.a+1,0),got=W.reduce((s,w)=>s+Math.min(L.ph[w.c],w.b+1)-w.a,0);return Math.round(got*100/all);};
function ladHTML(n,cur){const L=lS(n);
 const W=ladData(n).filter(w=>!cur||w.c===cur);return `<div class="lad3${W.length>6?' many':''}" aria-label="Лесенка">${ladData(n).filter(w=>!cur||w.c===cur).map(w=>{const p=L.ph[w.c];
  return `<div class="ldr${w.c===cur?' cur':''}"><span class="zh">${w.c}</span><div class="ldst">${[1,2,3,4,5,6,7,8].map(i=>`<i class="${i<w.a?'pre':i<p?'ok':i===p?'now':i>w.b?'post':''}"></i>`).join('')}</div><em>${p>w.b?'✓':p+'/'+w.b}</em></div>`;}).join('')}</div>`;}
function ladder(n){if(lDone(n))return lEnd(n);const L=lS(n);const st=[...new Set(ladData(n).flatMap(w=>[...Array(w.b-w.a+1).keys()].map(i=>w.a+i)))].sort();
 shell(n,{step:lPct(n)+'%',sub:LSUB[n],
  scene:`${ladHTML(n)}<div class="ldleg">${st.map(i=>`<span><b>${i}</b> ${LPH[i]}</span>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Начать'}</button>`});
 $('#mn').onclick=()=>lRound(n);}
function lRound(n){const L=lS(n);
 const Q=shuffle(ladData(n).filter(w=>L.ph[w.c]<=w.b));
 if(!Q.length)return lEnd(n);
 let k=0;const next=()=>{if(lDone(n))return lEnd(n);if(k>=Q.length)return lRound(n);const w=Q[k++];const y=scrollY;lAsk(n,w,L.ph[w.c],ok=>{L.n++;if(ok){L.ok++;L.ph[w.c]++;}
   L.log.push([w.c,L.ph[w.c]-(ok?1:0),ok?1:0]);keep();send('t'+n+'p',{pct:lPct(n),ph:L.ph,n:L.n,ok:L.ok});next();});scrollTo(0,y);};
 next();}
function lAsk(n,w,p,done){let answered=false;window.__lw=w.c;const W=ladData(n);
 const head=(main,sub)=>`${p===3||p===8?'':ladHTML(n,w.c)}<div class="lq" data-w="${p}"><small>Ступенька ${p} · ${esc(LPH[p])}</small>${main}<span>${sub}</span></div>`;
 const big=(t,cls)=>`<b class="${cls}">${t}</b>`;
 const pyW=`<span class="py">${esc(w.py)}</span>`;
 const verdict=(ok,extra)=>{answered=true;
  fb(ok?`Верно! <span class="zh">${w.c}</span> ${pyW} «${esc(w.ru)}»`:`Запомни: <span class="zh">${w.c}</span> ${pyW} «${esc(w.ru)}»${extra||''}`,ok?'ok':'hint');
  if(p>=5||ok)playWord(w.c);
  const mn=$('#mn');mn.className='main';mn.disabled=false;mn.innerHTML='Дальше';mn.onclick=()=>done(ok);};
 const choose=(opts,right,zh,html)=>{const a=shuffle(opts);
  shell(n,{step:lPct(n)+'%',sub:'',scene:html,pult:`<div class="fb" id="fb"></div><div class="keys k2">${a.map((o,i)=>`<button class="key${zh?' zhk':''}" data-i="${i}">${zh?`<span class="zh">${o}</span>`:esc(o)}</button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
  $$('.keys .key').forEach(b=>b.onclick=()=>{if(answered)return;const v=a[+b.dataset.i],ok=v===right;b.classList.add(ok?'ok':'hint');
   if(!ok)$$('.keys .key').forEach(x=>{if(a[+x.dataset.i]===right)x.classList.add('ok');});$$('.keys .key').forEach(x=>x.disabled=true);verdict(ok);});};
 const typeRu=html=>{shell(n,{step:lPct(n)+'%',sub:'',scene:html+'<input class="inp" id="an" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Перевод по-русски">',
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Проверить</button>`});
  const inp=$('#an');const go=()=>{if(answered)return;const v=inp.value.trim();if(!v){toast('Напиши перевод');return;}inp.disabled=true;
   verdict(accW(w,v),accW(w,v)?'':` · ты написал(а): «${esc(v)}»`);};
  $('#mn').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();answered?$('#mn').click():go();}};};
 const ALLRU=Object.values(LWD).map(x=>x.ru);
 const ruOpts=()=>{const pool=W.filter(x=>x!==w&&x.ru!==w.ru).map(x=>x.ru);const more=ALLRU.filter(r=>r!==w.ru&&!pool.includes(r));return [w.ru,...shuffle(pool).slice(0,3),...shuffle(more)].slice(0,4);};
 const zhOpts=()=>[w.c,...shuffle(w.lk).slice(0,3)];
 // 他 и 她 звучат одинаково: на ступеньке «пиньинь → иероглиф» подсказываем смысл
 const pyHint=w.hint?`${pyW} <small class="lhint">(${esc(w.hint)})</small>`:pyW;
 const snd=`<button class="snd sm" id="ps" aria-label="Послушать">${IC.snd}</button>`;
 if(p===1)choose(ruOpts(),w.ru,false,head(big(pyW,'lpy'),w.hint?'他 и 她 читаются одинаково — смотри на иероглиф. Что это значит?':'Что это значит?')+(w.hint?`<div class="lzr"><b class="zh lzh">${w.c}</b></div>`:''));
 else if(p===2)typeRu(head(big(pyW,'lpy'),w.hint?'他 и 她 читаются одинаково — смотри на иероглиф. Напиши перевод':'Напиши, что это значит, по-русски')+(w.hint?`<div class="lzr"><b class="zh lzh">${w.c}</b></div>`:''));
 else if(p===3){shell(n,{step:lPct(n)+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),'Напечатай пиньинь и выбери тон'+(w.syl.length>1?'ы':''))+'<div id="pp" class="pp"></div>',
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const P=pyPad2($('#pp'),w.syl.length),mn=$('#mn');P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  mn.onclick=()=>{if(answered)return;const g=P.get();const tx=g.txt.replace(/\s/g,'');const okT=tx===w.syl.join(''),okN=g.tones.every((t,i)=>t===w.tn[i]);P.lock();P.show(w.py);
   const why=[];if(!okT)why.push('буквы: '+esc(w.syl.join('')));if(!okN)why.push('тон: '+w.tn.map(t=>t?t+'-й':'нулевой').join(' + '));
   verdict(okT&&okN,okT&&okN?'':` · ты напечатал(а): ${esc(tx)} (${g.tones.map(t=>t?t:'0').join(' + ')}) · верно ${why.join(', ')}`);};}
 else if(p===4)choose(zhOpts(),w.c,true,head(big(pyHint,'lpy'),'Выбери иероглиф'));
 else if(p===5||p===6){const html=head(`<div class="lzr">${snd}<b class="zh lzh">${w.c}</b></div>`,p===5?'Послушай и выбери перевод':'Послушай и напиши перевод');
  if(p===5)choose(ruOpts(),w.ru,false,html);else typeRu(html);
  const ps=$('#ps');ps.onclick=()=>playWord(w.c,ps);later(()=>playWord(w.c,ps),300);}
 else if(p===7)choose(zhOpts(),w.c,true,head(big('«'+esc(w.q)+'»','lru'),'Выбери иероглиф'));
 else{const cs=[...w.c];let ci=0,mist=0,shown=false;
  const cell=()=>{shell(n,{step:lPct(n)+'%',sub:'',scene:head(big('«'+esc(w.q)+'»','lru'),cs.length>1?`Напиши по памяти: знак ${ci+1} из ${cs.length}`:'Напиши по памяти')+`<div class="w2">${cs.map((c,i)=>`<span class="zh ${i<ci?'':'q'}">${i<ci?c:'?'}</span>`).join('')}</div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="quiet" id="dk">Не помню — покажи</button><button class="main" id="mn" disabled>Дальше</button>`});
   const c=cs[ci],box=$('#hw');let fin=false;
   const nextC=()=>{ci++;if(ci<cs.length){const y=scrollY;cell();scrollTo(0,y);}else later(()=>verdict(mist<=1&&!shown,shown?' · подсмотрел(а) образец, напишем ещё раз':mist?' · были ошибки в чертах, напишем ещё раз':''),300);};
   if(!window.HanziWriter||!HZDATA[c]){verdict(false);return;}
   const hw=HanziWriter.create(box,c,hwOpts(box.clientWidth||260));
   hw.quiz({showHintAfterMisses:1,highlightOnComplete:true,onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
    onCorrectStroke:()=>{if(box.isConnected&&!fin)fb('Так, дальше','ok');},
    onComplete:()=>{if(!box.isConnected||fin)return;fin=true;const d=$('#dk');if(d)d.remove();later(nextC,350);}});
   $('#dk').onclick=()=>{if(fin)return;fin=true;shown=true;$('#dk').remove();try{hw.cancelQuiz()}catch(e){}hw.hideCharacter();fb('Смотри, как он пишется','hint');
    hw.animateCharacter({onComplete:()=>{if(box.isConnected)later(nextC,500);}});};};
  cell();}}
function lEnd(n){const L=lS(n);const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 const first=L.n?Math.round(L.ok*100/L.n):100;
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log,ph:L.ph},`<p>Все слова поднялись по лесенке! Ответов: ${L.n}, верно: ${L.ok} (${first}%).</p>${miss.length?`<p>Ошибался(ась) на этих словах — можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}`);}
