/* ---------- данные ---------- */
// Повторение 3 для Вовы (09.12, план утверждён Дарьей 10.12): 4 дня × 3 коротких блока (до 20 минут в день).
// Лесенка 8 ступенек — дробно: каждый день 3–6 слов и только 2–4 ступеньки. Цель к понедельнику — говорить фразы самому.
// Только пройденное: 你 我 好 叫 妈 爸 他 她 们 吗 是 不 什么 名字 谁 哥 弟 姐 妹; n/ng (записи Дарьи из ДЗ 14).
const DAYS=[null,{d:'Четверг',t:'Я, ты, он, она',z:[1,2,3]},{d:'Пятница',t:'Семья',z:[4,5,6]},{d:'Суббота',t:'Да или нет',z:[7,8,9]},{d:'Воскресенье',t:'Рассказываю',z:[10,11,12]}];
const TASKS=[null,
 {t:'Разгон: какой тон?',s:'Слушай слово и выбери тон',run:()=>tones(1)},
 {t:'Лесенка: 你 我 他 她 们',s:'Ступеньки 1–4: пиньинь, перевод, иероглиф',run:()=>ladder(2)},
 {t:'Фраза дня: 他是谁？',s:'Слушай → повторяй → скажи сам и запиши',run:()=>sayTask(3)},
 {t:'Лесенка: семья',s:'Ступеньки 1–4: 妈妈 爸爸 哥哥 弟弟 姐姐 妹妹',run:()=>ladder(4)},
 {t:'Лесенка на слух: 你 我 他 她 们',s:'Ступеньки 5–6: слушай и переводи',run:()=>ladder(5)},
 {t:'Скажи по фото',s:'他是我哥哥。她是我姐姐。 — скажи сам и запиши',run:()=>sayTask(6)},
 {t:'Лесенка: 是 不 吗 谁 + семья на слух',s:'是 不 吗 谁 — ступеньки 1–4, семья — 5–6',run:()=>ladder(7)},
 {t:'Да или нет?',s:'他是你哥哥吗？ — ответь 是 или 不是 и скажи вслух',run:()=>yesNo(8)},
 {t:'n или ng?',s:'Слушай слог: без носа или носовой',run:()=>nng(9)},
 {t:'Лесенка: пишу по памяти',s:'Ступеньки 7–8: 他 她 是 谁 и то, что путал',run:()=>ladder(10)},
 {t:'Как его зовут?',s:'你叫什么名字？ 他叫什么名字？ — отвечай сам',run:()=>sayTask(11)},
 {t:'Мой рассказ о семье',s:'Расскажи о своей семье и запиши — это цель к понедельнику',run:()=>story(12)}];
const NT=TASKS.filter(t=>t&&!t.opt).length, NALL=TASKS.length-1;
const dayOf=n=>DAYS.findIndex(d=>d&&d.z.includes(n));
const dayDone=d=>DAYS[d].z.every(i=>S.done[i]);
const dayOpen=d=>isTest()||d===1||[...Array(d-1).keys()].every(i=>dayDone(i+1));

const VOICE_IDX=AUDIO+'voice/index.json';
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
function stopGame(){if(LVSTOP){LVSTOP();LVSTOP=null;}stopRec();}
const GRID='<svg class="g" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#D3D8E6" stroke-width=".5" fill="none"><path d="M50 4V96M4 50H96" stroke-dasharray="2 2"/><path d="M4 4L96 96M96 4L4 96" stroke-dasharray="1.5 2.5"/></g></svg>';
function hwOpts(sz,extra){return Object.assign({width:sz,height:sz,padding:sz*.08,showOutline:false,showCharacter:false,
 outlineColor:'#DCE0EB',strokeColor:'#1E2350',drawingColor:'#5B6BD8',drawingWidth:Math.round(sz/18),highlightColor:'#8E5BE8',
 strokeAnimationSpeed:1,delayBetweenStrokes:260,charDataLoader:(ch,ok)=>ok(HZDATA[ch])},extra||{});}
const vpy=id=>{const m=/^([a-z]+)([1-4])$/.exec(id);return toned(m[1],+m[2]);};
// какие записи Дарьи есть на сайте (audio/voice/index.json) — чтобы ong появился сам, когда она его запишет
let VOK=null;const vokLoad=()=>VOK?Promise.resolve(VOK):fetch(VOICE_IDX,{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>VOK=j||{});

/* ================= 1. n или ng? Сначала конец слога, потом финаль (ТОЛЬКО записи учителя) ================= */
const NG_N=['bin1','bin4','lin2','lin3','lin4','min2','min3','nin2','pin1','pin2','ban1','gan3','kan4','lan3','man2','pan4','tan2','zhan1','ben1','ben3','chen2','fen1','men2','pen4','shen3','zhen4'];
const NG_G=['bing1','bing4','ling2','ling3','ling4','ming2','ming3','ning2','ping1','ping2','ting1','ding4','bang1','gang3','kang4','lang3','mang2','pang4','tang2','zhang1','beng1','beng3','cheng2','feng1','meng2','peng4','sheng3','zheng4'];
const NG_O=['dong1','dong3','dong4','tong1','tong2','tong3','tong4','nong2','long2','long3','gong1','gong3','kong1','kong3','hong2','zhong1'];
const FIN_N=['in','an','en'],FIN_G=['ing','ang','eng','ong'];
const finOf=id=>{const b=id.replace(/[1-4]$/,'');return [...FIN_G,...FIN_N].find(f=>b.endsWith(f));};
function nng(n){
 vokLoad().then(V=>{const ong=NG_O.filter(id=>V[id]);
  const finals=['in','an','en','ing','ang','eng'].concat(ong.length>=2?['ong']:[]);
  // 8 слогов: по одному на каждую финаль, остальное добираем, n и ng поровну
  const pick=f=>shuffle([...NG_N,...NG_G,...ong].filter(id=>finOf(id)===f));
  let items=finals.map(f=>pick(f)[0]);const used=new Set(items);
  while(items.length<8){const nOK=items.filter(i=>FIN_N.includes(finOf(i))).length;const pool=shuffle((nOK<4?NG_N:[...NG_G,...ong]).filter(i=>!used.has(i)));if(!pool.length)break;items.push(pool[0]);used.add(pool[0]);}
  items=shuffle(items);
  let k=0,score=0;const miss=[],ans=[];
  const rule=()=>{shell(n,{step:'',sub:'Слушай слог. <b>Шаг 1:</b> конец без носа (<b>-n</b>) или носовой (<b>-ng</b>)? <b>Шаг 2:</b> какая финаль?',
    scene:`<div class="srule nr"><div class="nrl"><span class="nb1">-n: in · an · en</span><span class="nb2">-ng: ing · ang · eng${ong.length>=2?' · ong':''}</span></div><p><b>-n</b>: кончик языка за верхними зубами.<br><b>-ng</b>: язык уходит назад, как черепашка прячет голову.</p></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=one;};
  const one=()=>{if(k>=items.length)return finish(n,{score,of:items.length,miss,ans,ong:ong.length>=2},`<p>Верно с первого раза: ${score} из ${items.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);
   const id=items[k],want=finOf(id),wantG=/g$/.test(want);let first=true,solved=false,stage=1;const got=[];
   const keysHTML=()=>stage===1?`<div class="keys k2 ng1"><button class="key nk nb1" data-v="n"><b>-n</b><small>без носа</small></button><button class="key nk nb2" data-v="ng"><b>-ng</b><small>носовой</small></button></div>`
    :`<div class="keys k${wantG?(finals.includes('ong')?4:3):3} ng2">${(wantG?FIN_G.filter(f=>finals.includes(f)):FIN_N).map(f=>`<button class="key nk ${wantG?'nb2':'nb1'}" data-f="${f}"><b>${f}</b></button>`).join('')}</div>`;
   const draw=()=>{shell(n,{step:(k+1)+' / '+items.length+' · шаг '+stage,sub:stage===1?'Шаг 1: без носа или носовой?':'Шаг 2: какая финаль?',
     scene:`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="tk" id="pa">${stage===2?`конец <b>${wantG?'-ng':'-n'}</b> ✓`:'&nbsp;'}</div>`,
     pult:`<div class="fb" id="fb"></div>${keysHTML()}<button class="main soft" id="mn">${IC.snd} Послушать ещё раз</button>`});
    const play=()=>playVoice(id,$('#ps'));$('#ps').onclick=play;$('#mn').onclick=play;if(stage===1)later(play,350);
    $$('.ng1 .key').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v==='ng';got.push(b.dataset.v);
     if(g===wantG){b.classList.add('ok');stage=2;later(()=>{const y=scrollY;draw();scrollTo(0,y);},450);}
     else{if(first){first=false;miss.push(vpy(id));}shake(b);fb('Послушай конец ещё раз: язык остаётся у зубов или уходит назад?','hint');}});
    $$('.ng2 .key').forEach(b=>b.onclick=()=>{if(solved)return;const f=b.dataset.f;got.push(f);
     if(f===want){solved=true;b.classList.add('ok');if(first)score++;ans.push([vpy(id),got.join(' · '),first]);$('#pa').innerHTML=pyHTML(vpy(id));
      fb((first?'Верно! ':'Да. ')+pyHTML(vpy(id))+' — финаль <b>'+want+'</b>','ok');$$('.ng2 .key').forEach(q=>q.disabled=true);
      const mn=$('#mn');mn.className='main';mn.innerHTML=k+1<items.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};}
     else{if(first){first=false;miss.push(vpy(id));}shake(b);fb('Послушай гласную в середине: i, a, e или o?','hint');}});};
   draw();};
  rule();});}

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

const dataBlob=u=>{const [h,b]=u.split(',');const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:(h.match(/data:([^;]+)/)||[])[1]||'image/jpeg'});};
async function upload(item,blob){if(isTest())return true;if(!S.sid)return false;
 for(let k=0;k<3;k++){const ac=window.AbortController?new AbortController():null;const tm=setTimeout(()=>{try{ac&&ac.abort()}catch(e){}},12000);
  try{const r=await fetch(API+'audio?hw='+HW_ID+'&sid='+encodeURIComponent(S.sid)+'&item='+item,{method:'POST',headers:{'Content-Type':blob.type||'audio/webm'},body:blob,signal:ac?ac.signal:undefined});clearTimeout(tm);if(r.ok)return true;}catch(e){clearTimeout(tm);}await new Promise(r=>setTimeout(r,1500*(k+1)));}
 return false;}
// запасной путь, если сервер недоступен: файл, который ребёнок пересылает учителю
const TRL={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ы:'y',э:'e',ю:'yu',я:'ya'};
const fnm=()=>(S.name||'').toLowerCase().trim().split('').map(c=>TRL[c]!=null?TRL[c]:c).join('').replace(/[^a-z0-9 -]/g,'').trim().replace(/\s+/g,'-')||'uchenik';
async function saveFile(name,blob){try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true;}}catch(e){if(e&&e.name==='AbortError')return false;}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true;}
function recBox(box,item,maxS,onSent,onNoMic){box.innerHTML=`<div class="rbc"><button class="rmic" id="mic" aria-label="Записать">${IC.mic}</button><div class="rtm" id="tmr">0:00</div><div id="rv"></div></div>`;
 const mic=box.querySelector('#mic'),rv=box.querySelector('#rv'),tmr=box.querySelector('#tmr');let chunks=[],t0=0,tick=0,blob=null;
 mic.onclick=async()=>{if(REC&&REC.state==='recording'){REC.stop();return;}
  try{try{curA&&curA.pause()}catch(e){}if(!STREAM||!STREAM.active)STREAM=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});}
  catch(e){rv.innerHTML=`<div class="tk">Микрофон не открылся. Разреши доступ к микрофону (значок рядом с адресом сайта) и нажми ещё раз.</div>`;return;}
  const type=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
  try{REC=new MediaRecorder(STREAM,type?{mimeType:type,audioBitsPerSecond:48000}:undefined);}catch(e){toast('Этот браузер не умеет записывать звук');return;}
  chunks=[];REC.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  REC.onstop=()=>{clearInterval(tick);mic.classList.remove('on');mic.innerHTML=IC.mic;const dur=(Date.now()-t0)/1000;if(dur<1.5){toast('Слишком коротко — прочитай всё целиком');return;}
   blob=new Blob(chunks,{type:(REC.mimeType||type||'audio/webm').split(';')[0]});const u=URL.createObjectURL(blob);
   rv.innerHTML=`<p class="tk">Послушай себя:</p><audio controls src="${u}"></audio><button class="main" id="snd">Отправить учителю</button><button class="quiet" id="re">Перезаписать</button>`;
   rv.querySelector('#re').onclick=()=>{rv.innerHTML='';tmr.textContent='0:00';};
   rv.querySelector('#snd').onclick=async()=>{const b=rv.querySelector('#snd');b.disabled=true;b.textContent='Отправляю…';const ok=await upload(item,blob);
    if(!ok){b.disabled=false;b.textContent='Отправить ещё раз';toast('Не получилось отправить: сервер недоступен.');
     if(!rv.querySelector('#fl')){b.insertAdjacentHTML('afterend','<p class="tk">Не отправляется? Сохрани запись файлом и перешли её учителю (Telegram, WhatsApp, почта).</p><button class="main" id="fl">💾 Сохранить запись файлом</button>');
      rv.querySelector('#fl').onclick=async()=>{const ext=/mp4/.test(blob.type)?'m4a':/ogg/.test(blob.type)?'ogg':'webm';if(await saveFile('rasskaz-'+fnm()+'.'+ext,blob))onSent(Math.round(dur),1);};}
     return;}
    onSent(Math.round(dur));};};
  REC.start(1000);t0=Date.now();mic.classList.add('on');mic.innerHTML=IC.pause;rv.innerHTML='';
  tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);if(!document.body.contains(tmr)){clearInterval(tick);try{REC.stop()}catch(e){}return;}tmr.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=maxS&&REC.state==='recording')REC.stop();},250);};}

/* ---------- звук фразы: несколько готовых mp3 подряд (каждая фраза целиком, не из слогов) ---------- */
const sayParts=t=>String(t).split(/[，,！!。]/).map(bare).filter(Boolean);
async function playSeq(list,el){for(const t of list){const ok=await playWord(t,el);if(!ok)return false;}return true;}
const playZh=(t,el)=>playSeq(sayParts(t),el);
const FIMG={'爸爸':'img/f-baba.webp','妈妈':'img/f-mama.webp','哥哥':'img/f-gege.webp','姐姐':'img/f-jiejie.webp','弟弟':'img/f-didi.webp','妹妹':'img/f-meimei.webp','小美':'img/f-xiaomei.webp'};
const FAM={'爸爸':['他','bàba','папа','Он мой папа.'],'妈妈':['她','māma','мама','Она моя мама.'],'哥哥':['他','gēge','старший брат','Он мой старший брат.'],
 '姐姐':['她','jiějie','старшая сестра','Она моя старшая сестра.'],'弟弟':['他','dìdi','младший брат','Он мой младший брат.'],'妹妹':['她','mèimei','младшая сестра','Она моя младшая сестра.']};
const famLine=k=>({zh:`${FAM[k][0]}是我${k}。`,py:`Tā shì wǒ ${FAM[k][1]}.`,ru:FAM[k][3],img:FIMG[k]});
const ME={zh:'我叫弗拉基米尔。',py:'Wǒ jiào Fúlājīmǐ’ěr.',ru:'Меня зовут Владимир.'};

/* ================= 1. Разгон: какой тон? ================= */
const TW=[['他','ta',1],['我','wo',3],['是','shi',4],['谁','shei',2],['妈','ma',1],['叫','jiao',4],['你','ni',3],['爸','ba',4]];
function tones(n){const items=shuffle(TW).map(([c,b,t])=>({id:c,c,b,t,miss:c+' '+toned(b,t)}));
 quiz(n,items,{cols:4,
  scene:it=>`<div class="lzr"><button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><b class="zh lzh">${it.c}</b></div><div class="tk">${esc(it.b)} — какой тон?</div>`,
  keys:()=>[1,2,3,4].map(t=>({v:t,html:`${TSVG(t)}<small>${t} тон</small>`,cls:'pt'})),
  isRight:(it,x)=>x.v===it.t,
  hint:(it,x)=>x.v===3?'Третий тон — с ямкой вниз. Послушай ещё раз':'Послушай ещё раз: ровно (1), вверх (2), ямкой (3) или вниз (4)?',
  okText:it=>`Верно! <span class="zh">${it.c}</span> ${pyHTML(toned(it.b,it.t))} — ${it.t}-й тон`,
  audio:(it,el)=>playWord(it.c,el),
  save:(score,of,miss,ans)=>finish(n,{score,of,miss,ans},sumMiss(score,of,miss))});}

/* ================= «Скажи сам»: лесенка речи в 3 шага =================
   Шаг 1 — слушай и повторяй (иероглифы + пиньинь + перевод). Шаг 2 — без пиньиня. Шаг 3 — только по-русски: скажи сам и запиши,
   потом сравни с образцом. Сначала шаг 1 для всех фраз, потом шаг 2, потом шаг 3 (так фраза возвращается несколько раз). */
const SAY={
 3:{sub:'<b>他</b> tā — «он», <b>她</b> tā — «она». Звучат одинаково, пишутся по-разному. <b>谁</b> shéi — «кто?». Вопрос «кто?» ставим в конец: 他是谁？',
  items:[{zh:'他是谁？',py:'Tā shì shéi?',ru:'Кто он?'},{zh:'她是谁？',py:'Tā shì shéi?',ru:'Кто она?'},{zh:'他们是谁？',py:'Tāmen shì shéi?',ru:'Кто они?'}]},
 6:{sub:'Смотри на фото: это мальчик или девочка — <b>他</b> или <b>她</b>? Старше или младше? Представь, что это твоя семья.',
  items:['哥哥','姐姐','弟弟','妹妹'].map(famLine)},
 11:{sub:'Вопрос <b>叫什么名字？</b> — «как зовут?». Отвечаем так же, только вместо <b>什么名字</b> ставим имя.',
  items:[{q:{zh:'你叫什么名字？',py:'Nǐ jiào shénme míngzi?',ru:'Как тебя зовут?'},...ME},
   {q:{zh:'他叫什么名字？',py:'Tā jiào shénme míngzi?',ru:'Как его зовут?'},zh:'他叫小明。',py:'Tā jiào Xiǎo Míng.',ru:'Его зовут Сяо Мин.'},
   {q:{zh:'她叫什么名字？',py:'Tā jiào shénme míngzi?',ru:'Как её зовут?'},zh:'她叫小美。',py:'Tā jiào Xiǎo Měi.',ru:'Её зовут Сяо Мэй.',img:FIMG['小美']}]}};
const STEPN=['','Слушай и повторяй вслух','Без пиньиня: скажи вслух','Только по-русски: скажи сам и запиши'];
function sayTask(n){const D=SAY[n];const key='say'+n;
 const A=S[key]=S[key]||{st:1,k:0,q:null,ok:[],miss:[],rec:0,hint:0,again:{}};
 const items=D.items;
 if(A.st===1&&A.k===0&&!A.started){shell(n,{step:'',sub:D.sub,
   scene:`<div class="say"><div class="stp">${[1,2,3].map(i=>`<i></i>`).join('')}</div><div class="tk">Три ступеньки: <b>1</b> слушай и повторяй → <b>2</b> без пиньиня → <b>3</b> только по-русски, скажи сам и запиши.<br>Фраз: ${items.length}. Говори вслух, громко — так запоминается.</div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=()=>{A.started=1;keep();step();};return;}
 step();
 function done(){const of=items.length;const score=items.filter((_,i)=>!A.miss.includes(i)).length;
  const res={score,of,miss:A.miss.map(i=>items[i].zh),rec:A.rec,hint:A.hint,text:items.map(x=>(x.q?x.q.zh+' → ':'')+x.zh)};S[key]=null;keep();
  finish(n,res,`<p>Ты сказал(а) сам(а) все ${of} фраз${of<5?'ы':''}${A.rec?`, записей отправлено: ${A.rec}`:''}.</p><div class="stl">${items.map(x=>`<div class="sl"><button class="snd sm" data-zh="${esc(x.zh)}">${IC.snd}</button><div><span class="zh">${esc(x.zh)}</span><small>${esc(x.py)} · ${esc(x.ru)}</small></div></div>`).join('')}</div>${res.miss.length?`<p>Можно повторить для закрепления: <span class="zh">${res.miss.map(esc).join(' · ')}</span></p>`:''}`);
  $$('[data-zh]').forEach(b=>b.onclick=()=>playZh(b.dataset.zh,b));}
 function nextStep(){A.k++;if(A.st===3&&A.q&&A.q.length){A.q.shift();}
  if(A.st<3&&A.k>=items.length){A.st++;A.k=0;if(A.st===3)A.q=items.map((_,i)=>i);}
  keep();if(A.st===3&&(!A.q||!A.q.length))return done();const y=scrollY;step();scrollTo(0,y);}
 function step(){const st=A.st;const i=st===3?(A.q=A.q||items.map((_,i)=>i))[0]:A.k;if(i==null)return done();const it=items[i];
  const qH=it.q?`<div class="sq"><button class="snd sm" id="pq" aria-label="Вопрос">${IC.snd}</button><span class="zh">${esc(it.q.zh)}</span>${st===1?`<br><span class="py">${esc(it.q.py)}</span>`:''}<br><small>${esc(it.q.ru)}</small></div>`:'';
  const img=it.img?`<div class="sph"><img src="${it.img}" alt=""></div>`:'';
  const left=st===3?A.q.length:items.length-A.k;
  const body=st===1?`<b class="zh sz">${esc(it.zh)}</b><div class="sp py">${pySent(it.py)}</div><div class="sr">${esc(it.ru)}</div>`
   :st===2?`<b class="zh sz">${esc(it.zh)}</b><div class="sr">${esc(it.ru)}</div>`
   :`<div class="sr">${esc(it.ru)}</div><div class="shid" id="hid">скажи по-китайски</div><div id="rv"></div>`;
  shell(n,{step:'ступенька '+st+' · осталось '+left,sub:'<b>Ступенька '+st+':</b> '+STEPN[st],
   scene:`<div class="say"><div class="stp">${[1,2,3].map(x=>`<i class="${x<st?'ok':x===st?'now':''}"></i>`).join('')}</div>${img}${qH}${body}</div>`,
   pult:`<div class="fb" id="fb"></div>`+(st===1?`<button class="quiet" id="ag">${IC.snd} Послушать ещё раз</button><button class="main" id="mn" disabled>Я повторил(а) вслух</button>`
    :st===2?`<button class="quiet" id="ag">${IC.snd} Не помню, как звучит — послушать</button><button class="main" id="mn">Я сказал(а) вслух</button>`
    :`<div id="mr"></div><button class="quiet" id="nr">Не получается записать — скажу вслух и проверю</button>`)});
  const pq=$('#pq'),ag=$('#ag'),mn=$('#mn');
  const playAll=async()=>{if(it.q&&st<3)await playZh(it.q.zh,pq);else if(it.q&&st===3){await playZh(it.q.zh,pq);return;}const r=await playZh(it.zh,$('.sz'));if(mn&&st===1)mn.disabled=false;return r;};
  if(pq)pq.onclick=()=>playZh(it.q.zh,pq);
  if(st===1){ag.onclick=playAll;later(playAll,350);later(()=>{if(mn)mn.disabled=false;},6000);mn.onclick=nextStep;fb('Слушай и повторяй вслух, как диктор','');}
  else if(st===2){ag.onclick=()=>{A.hint++;keep();playZh(it.zh,ag);};mn.onclick=()=>{playZh(it.zh);nextStep();};if(it.q)later(()=>playZh(it.q.zh,pq),350);fb('Скажи вслух сам, потом нажми кнопку — услышишь, как надо','');}
  else{if(it.q)later(()=>playZh(it.q.zh,pq),350);
   const reveal=()=>{const nr=$('#nr');if(nr)nr.remove();$('#hid').outerHTML=`<b class="zh sz">${esc(it.zh)}</b><div class="sp py">${pySent(it.py)}</div>`;playZh(it.zh,$('.sz'));
    $('#pult').insertAdjacentHTML('beforeend',`<div class="keys k2" id="sc"><button class="key" data-v="1">✓ Сказал(а) так же</button><button class="key" data-v="0">✗ Ошибся — потренирую ещё</button></div>`);
    fb('Сравни с образцом. Честно: так же?','');
    $$('#sc .key').forEach(b=>b.onclick=()=>{const ok=b.dataset.v==='1';
     if(!ok){if(!A.miss.includes(i))A.miss.push(i);A.again[i]=(A.again[i]||0)+1;if(A.again[i]<=2)A.q.push(i);}
     keep();nextStep();});};
   miniRec($('#mr'),'t'+n+'_'+i+'_'+(A.again[i]||0),ok=>{if(ok){A.rec++;keep();}reveal();});
   $('#nr').onclick=reveal;fb('Нажми на микрофон, скажи фразу по-китайски, нажми ещё раз — стоп','');}}}

/* запись одной фразы: микрофон → стоп → сразу отправляем учителю (в фоне) */
function miniRec(box,item,onDone){box.innerHTML=`<div class="mrec"><button class="rmic" id="mic" aria-label="Записать">${IC.mic}</button><div class="tk" id="mst">Нажми и говори</div></div>`;
 const mic=box.querySelector('#mic'),st=box.querySelector('#mst');let chunks=[],t0=0,tick=0,fin=false;
 mic.onclick=async()=>{if(fin)return;if(REC&&REC.state==='recording'){REC.stop();return;}
  try{try{curA&&curA.pause()}catch(e){}if(!STREAM||!STREAM.active)STREAM=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});}
  catch(e){st.textContent='Микрофон не открылся. Разреши доступ к микрофону или нажми кнопку ниже.';return;}
  const type=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
  try{REC=new MediaRecorder(STREAM,type?{mimeType:type,audioBitsPerSecond:48000}:undefined);}catch(e){st.textContent='Этот браузер не умеет записывать звук — нажми кнопку ниже.';return;}
  chunks=[];REC.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  REC.onstop=()=>{clearInterval(tick);mic.classList.remove('on');mic.innerHTML=IC.mic;const dur=(Date.now()-t0)/1000;if(dur<0.8){st.textContent='Слишком коротко — нажми и скажи фразу целиком';return;}
   fin=true;const blob=new Blob(chunks,{type:(REC.mimeType||type||'audio/webm').split(';')[0]});
   box.innerHTML=`<div class="mrec"><div class="tk">Ты сказал(а):</div><audio controls src="${URL.createObjectURL(blob)}"></audio><div class="tk" id="mup">Отправляю учителю…</div></div>`;
   upload(item,blob).then(ok=>{const u=document.getElementById('mup');if(u)u.textContent=ok?'✓ Запись у учителя':'Сервер не ответил — запись сохранилась только тут';});
   onDone(true);};
  REC.start(500);t0=Date.now();mic.classList.add('on');mic.innerHTML=IC.pause;st.textContent='Говори… нажми ещё раз — стоп';
  tick=setInterval(()=>{if(!document.body.contains(mic)){clearInterval(tick);try{REC.stop()}catch(e){}return;}if((Date.now()-t0)>15000&&REC.state==='recording')REC.stop();},250);};}

/* ================= 8. Да или нет? Фото + вопрос с 吗 → выбери ответ → скажи вслух ================= */
const YN=[{k:'哥哥',q:'他是你哥哥吗？',qpy:'Tā shì nǐ gēge ma?',qru:'Он твой старший брат?',r:'是。',o:['是。','不是，他是我弟弟。','不是，她是我姐姐。']},
 {k:'弟弟',q:'他是你哥哥吗？',qpy:'Tā shì nǐ gēge ma?',qru:'Он твой старший брат?',r:'不是，他是我弟弟。',o:['是。','不是，他是我弟弟。','不是，他是我爸爸。']},
 {k:'姐姐',q:'她是你妹妹吗？',qpy:'Tā shì nǐ mèimei ma?',qru:'Она твоя младшая сестра?',r:'不是，她是我姐姐。',o:['是。','不是，她是我姐姐。','不是，她是我妈妈。']},
 {k:'妈妈',q:'她是你妈妈吗？',qpy:'Tā shì nǐ māma ma?',qru:'Она твоя мама?',r:'是。',o:['是。','不是，她是我姐姐。','不是，他是我爸爸。']}];
const YPY={'是。':'Shì.','不是，他是我弟弟。':'Bú shì, tā shì wǒ dìdi.','不是，她是我姐姐。':'Bú shì, tā shì wǒ jiějie.','不是，他是我爸爸。':'Bú shì, tā shì wǒ bàba.','不是，她是我妈妈。':'Bú shì, tā shì wǒ māma.'};
const YRU={'是。':'Да.','不是，他是我弟弟。':'Нет, он мой младший брат.','不是，她是我姐姐。':'Нет, она моя старшая сестра.','不是，他是我爸爸。':'Нет, он мой папа.','不是，她是我妈妈。':'Нет, она моя мама.'};
function yesNo(n){const items=shuffle(YN);let k=0,score=0,rec=0;const miss=[],ans=[];
 const rule=()=>{shell(n,{step:'',sub:'Вопрос с <b>吗</b> в конце — это вопрос «да или нет?».',
   scene:`<div class="say"><div class="stl"><div class="sl"><span></span><div><span class="zh">是。</span><small>Shì. — Да.</small></div></div><div class="sl"><span></span><div><span class="zh">不是，他是我弟弟。</span><small>Bú shì, tā shì wǒ dìdi. — Нет, он мой младший брат.</small></div></div></div>
    <div class="tk">Ответил «нет» — скажи, кто это на самом деле. <b>不</b> перед 4-м тоном читается <b>bú</b>: 不是 bú shì.<br>Представь, что это твой альбом.</div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=one;};
 const one=()=>{if(k>=items.length)return finish(n,{score,of:items.length,miss,ans,rec},`<p>Верно с первого раза: ${score} из ${items.length}${rec?`, записей отправлено: ${rec}`:''}.</p>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.map(esc).join(' · ')}</span></p>`:''}`);
  const it=items[k],opts=shuffle(it.o);let first=true,solved=false;
  shell(n,{step:(k+1)+' / '+items.length,sub:'Послушай вопрос и выбери ответ по фото',
   scene:`<div class="say"><div class="sph"><img src="${FIMG[it.k]}" alt=""></div><div class="sq"><button class="snd sm" id="pq" aria-label="Вопрос">${IC.snd}</button><span class="zh">${esc(it.q)}</span><br><span class="py">${esc(it.qpy)}</span><br><small>${esc(it.qru)}</small></div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="keys k1" id="yk">${opts.map((o,i)=>`<button class="key" data-i="${i}"><span class="zh">${esc(o)}</span></button>`).join('')}</div><div id="mr"></div>`});
  const pq=$('#pq');pq.onclick=()=>playZh(it.q,pq);later(()=>playZh(it.q,pq),350);
  $$('#yk .key').forEach(b=>b.onclick=()=>{if(solved)return;const v=opts[+b.dataset.i];
   if(v===it.r){solved=true;b.classList.add('ok');if(first)score++;ans.push([it.k,it.q,v,first]);$$('#yk .key').forEach(x=>x.disabled=true);
    fb(`Верно! <span class="zh">${esc(v)}</span> ${esc(YPY[v])} — ${esc(YRU[v])}`,'ok');playZh(v);
    later(()=>{$('#yk').remove();fb('Теперь <b>скажи ответ вслух сам</b> и запиши: нажми на микрофон','');
     miniRec($('#mr'),'t'+n+'_'+it.k,ok=>{if(ok)rec++;nx();});
     $('#mr').insertAdjacentHTML('afterend','<button class="quiet" id="nr">Сказал(а) вслух без записи</button>');$('#nr').onclick=nx;},1200);}
   else{shake(b);if(first){first=false;miss.push(it.q+' → '+it.r);}
    fb(v==='是。'?'Посмотри на фото: это правда он(а)? Если нет — 不是 и скажи, кто это':it.r==='是。'?'Посмотри на фото: вопрос угадал! Значит, ответ «да»':'Посмотри на фото внимательно: кто это?','hint');}});
  const nx=()=>{const b=$('#nr');if(b)b.remove();if($('#gn'))return;$('#pult').insertAdjacentHTML('beforeend',`<button class="main" id="gn">${k+1<items.length?'Дальше':'Готово'}</button>`);$('#gn').onclick=()=>{k++;const y=scrollY;one();scrollTo(0,y);};};};
 rule();}

/* ================= 12. Мой рассказ о семье: выбери родных → послушай → прочитай без пиньиня → расскажи сам и запиши ================= */
function storyLines(fam){return [{zh:'你好！我叫弗拉基米尔。',py:'Nǐ hǎo! Wǒ jiào Fúlājīmǐ’ěr.',ru:'Привет! Меня зовут Владимир.'},...fam.map(famLine)];}
function story(n){const A=S.st12=S.st12||{fam:null,step:0,peek:0};
 if(!A.fam||!A.step){let sel=new Set(A.fam||[]);
  shell(n,{step:'шаг 1 из 4',sub:'Кто в твоей семье? Выбери всех (можно и тех, кого нет, — придумай).',
   scene:`<div class="fam6">${Object.keys(FAM).map(k=>`<button class="${sel.has(k)?'on':''}" data-k="${k}"><img src="${FIMG[k]}" alt=""><span class="zh">${k}</span><small>${FAM[k][2]}</small></button>`).join('')}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" ${sel.size>=2?'':'disabled'}>Дальше</button>`});
  const mn=$('#mn');$$('.fam6 button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('on',sel.has(k));mn.disabled=sel.size<2;fb(sel.size<2?'Выбери хотя бы двоих':'','');});
  mn.onclick=()=>{A.fam=Object.keys(FAM).filter(k=>sel.has(k));A.step=2;keep();story(n);};return;}
 const L=storyLines(A.fam);
 const row=(x,i,mode)=>`<div class="sl" data-i="${i}"><button class="snd sm" data-p="${i}" aria-label="Послушать">${IC.snd}</button><div>${mode==='ru'?`<span class="zh hz" id="h${i}" hidden>${esc(x.zh)}</span><b>${esc(x.ru)}</b>`:`<span class="zh">${esc(x.zh)}</span><small>${mode==='py'?esc(x.py)+' · ':''}${esc(x.ru)}</small>`}</div></div>`;
 if(A.step===2){const heard=new Set();
  shell(n,{step:'шаг 2 из 4',sub:'Послушай каждую строчку и повтори вслух.',scene:`<div class="stl">${L.map((x,i)=>row(x,i,'py')).join('')}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
  const mn=$('#mn');const upd=()=>{const l=L.length-heard.size;mn.disabled=l>0;fb(l>0?'Нажми 🔊 у каждой строчки. Осталось: '+l:'Всё прослушано','');};
  $$('[data-p]').forEach(b=>b.onclick=()=>{const i=+b.dataset.p;playZh(L[i].zh,b);heard.add(i);b.closest('.sl').classList.add('ok');upd();});upd();
  mn.onclick=()=>{A.step=3;keep();story(n);};}
 else if(A.step===3){shell(n,{step:'шаг 3 из 4',sub:'Прочитай весь рассказ вслух <b>без пиньиня</b>. Забыл слово — нажми 🔊.',scene:`<div class="stl">${L.map((x,i)=>row(x,i,'zh')).join('')}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Я прочитал(а) вслух</button>`});
  $$('[data-p]').forEach(b=>b.onclick=()=>{A.peek++;keep();playZh(L[+b.dataset.p].zh,b);});$('#mn').onclick=()=>{A.step=4;keep();story(n);};}
 else{shell(n,{step:'шаг 4 из 4',sub:'Теперь <b>расскажи сам</b> по русским подсказкам и запиши: нажми на микрофон, расскажи всё подряд, нажми «стоп». Забыл — нажми на строчку, подскажем.',
   scene:`<div class="stl">${L.map((x,i)=>row(x,i,'ru').replace(/<button class="snd sm"[^]*?<\/button>/,'<span></span>')).join('')}</div><div id="rb" class="rbx"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="quiet" id="nm">Не получается записать — расскажу на уроке</button>`});
  $$('.stl .sl').forEach(r=>r.onclick=()=>{const h=r.querySelector('.hz');if(h&&h.hidden){h.hidden=false;A.peek++;keep();}});
  const text=L.map(x=>x.zh).join('');
  const end=(res,html)=>{S.st12=null;keep();finish(n,res,html);};
  recBox($('#rb'),'mono',120,(sec,f)=>end({score:1,of:1,sec,file:f?1:0,peek:A.peek,fam:A.fam,text},f?'<p><b>Запись сохранена файлом.</b> Перешли её учителю в Telegram или WhatsApp. Молодец!</p>':`<p>Рассказ отправлен учителю (${sec} сек.). Молодец — в понедельник расскажешь так же!</p>`),
   ()=>end({score:0,of:1,noMic:true,fam:A.fam,text},'<p>Хорошо! Расскажи это учителю на уроке.</p>'));
  $('#nm').onclick=()=>end({score:0,of:1,noMic:true,fam:A.fam,text},'<p>Хорошо! Расскажи это учителю на уроке.</p>');}}


/* ================= список, старт, итоги ================= */
const MAIN=[...Array(NALL).keys()].map(i=>i+1).filter(i=>!TASKS[i].opt),OPT=[...Array(NALL).keys()].map(i=>i+1).filter(i=>TASKS[i].opt);
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>Повторение к понедельнику</h2>
  <p class="lead">Четыре дня: четверг, пятница, суббота, воскресенье. Каждый день — 3 коротких задания (минут 15–20 на всё). Цель — в понедельник сказать о своей семье по-китайски.</p>
  <input class="inp" id="nm" autocomplete="given-name" placeholder="Имя и буква фамилии" value="${esc(S.name||'')}">
  <button class="main" id="go">Начать →</button></div></div>`;
 const go=()=>{const v=$('#nm').value.trim();if(!v){$('#nm').focus();toast('Напиши своё имя');return;}
  if(v!==S.name){S.name=v;S.sid=S.sid||('s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));}keep();flush();list();};
 $('#go').onclick=go;$('#nm').onkeydown=e=>{if(e.key==='Enter')go();};}
const tileHTML=(n,first)=>{const T=TASKS[n],dn=!!S.done[n],lk=!dayOpen(dayOf(n)),now=!dn&&!lk&&n===first;
 return `<button class="ti n tile${dn?' done':lk?' todo lock':now?' hot':' todo'}" data-n="${n}"${lk?' data-lock="1"':''}><span class="no">${n}</span><span class="tt"><b>${EMO[n]} ${esc(T.t)}</b><small>${esc(T.s)}</small></span>${dn?'<span class="st">✓ готово</span>':lk?'<span class="st">🔒</span>':''}</button>`;};
function list(){clearTimers();stopGame();try{curA&&curA.pause()}catch(e){}if(!S.name)return start();S.cur=0;keep();
 const first=MAIN.find(i=>!S.done[i]);
 $('#app').innerHTML=`<div class="scr list fade">${topHTML()}${pbarHTML()}<div class="pan n">
  <h2>Задания по дням</h2><p class="lead">Делай <b>по номерам</b>, один день — 3 задания. Следующий день откроется, когда сделан предыдущий.${isTest()?'<br><b>Режим учителя: всё открыто, ничего не сохраняется.</b>':''}</p>
  ${DAYS.slice(1).map((D,j)=>{const d=j+1,op=dayOpen(d),dd=dayDone(d);return `<div class="dayh${op?'':' lock'}">${D.d}<small>${esc(D.t)}</small>${dd?'<span class="dk">✓ день готов</span>':op?'':'<span class="dk" style="color:#9AA1B8">🔒 после дня «'+DAYS[d-1].d+'»</span>'}</div><div class="olist">${D.z.map(n=>tileHTML(n,first)).join('')}</div>`;}).join('')}
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>{if(b.dataset.lock){toast('Сначала сделай задания дня «'+DAYS[dayOf(+b.dataset.n)-1].d+'»');return;}TASKS[+b.dataset.n].run();});topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=MAIN.filter(i=>S.done[i]),X=MAIN.filter(i=>!S.done[i]),OD=OPT.filter(i=>S.done[i]);send('itogi',{done:D.length,of:NT,left:X,opt:OD});
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${DAYS[dayOf(i)].d}: ${EMO[i]} ${esc(TASKS[i].t)}${y&&r&&r.of>1?`<small>верно: ${r.score} из ${r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  ${X.length?`<div class="left"><h3>Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  <div class="foot"><button class="main" id="go">К списку заданий</button></div></div></div>`;
 $$('.go').forEach(b=>b.onclick=()=>dayOpen(dayOf(+b.dataset.n))?TASKS[+b.dataset.n].run():toast('Сначала сделай задания предыдущего дня'));$('#go').onclick=list;topOn();}

/* клавиатура на компьютере: цифры выбирают ответ, Enter — главная кнопка */
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
 if(/^[1-9]$/.test(e.key)){const k=$$('.keys .key:not(.pt):not(.tkey), #kk [data-v]')[+e.key-1];if(k&&!k.disabled){k.click();e.preventDefault();}}
 else if(e.key==='Enter'){const m=$('#mn')||$('#nx')||$('#go');if(m&&!m.disabled){m.click();e.preventDefault();}}});

/*__BOOT__*/
try{const q=new URLSearchParams(location.search).get('name');if(q){if(q!==S.name){S.name=q;S.sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}keep();}}catch(e){}
flush();
const h=location.hash.match(/^#t?(\d+)$/);
if(S.name&&h&&TASKS[+h[1]]&&dayOpen(dayOf(+h[1])))TASKS[+h[1]].run();else list();

