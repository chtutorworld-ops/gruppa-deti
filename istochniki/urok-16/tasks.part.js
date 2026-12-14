/* ---------- данные ---------- */
// ДЗ 15 (урок 15: 谁 и альбом 小美, 哥哥 姐姐 弟弟 妹妹, j + i/ie/iao — урок пройден целиком).
// Порядок по Дарье 11.12: фонетика → разгон (ракеты, тон за 3 секунды) → повторение → тяжёлое (перевод с письмом) → по желанию.
// Урок 16 (сценарий утверждён Дарьей 14.12): повторение → фонетика урока 15 (d/j) → y w → тоны 3+1 → 有 没 和 (разобрали слово — сразу пишем) → собери фразу.
const TASKS=[null,
 {t:'Собери комплект карточек',s:'Повторение: иероглиф + пиньинь + перевод — 谁 哥 姐 弟 妹 叫',run:()=>kit()},
 {t:'d или j?',s:'Фонетика урока 15: слушай слог — d или j?',run:()=>dict()},
 {t:'Звуки y и w',s:'y — «й», w — как английский w. Слушай слог и напиши его с тоном',run:()=>yw()},
 {t:'Тоны 3 + 1',s:'Слушай слово и выбери сочетание тонов',run:()=>t31()},
 {t:'Пишем 有',s:'Сначала ключи, потом смотри, обведи и напиши по памяти',run:()=>propis(5)},
 {t:'Пишем 没',s:'Сначала ключи, потом смотри, обведи и напиши по памяти',run:()=>propis(6)},
 {t:'Пишем 和',s:'Сначала ключи, потом смотри, обведи и напиши по памяти',run:()=>propis(7)},
 {t:'Собери фразу',s:'我有哥哥和弟弟。 我没有姐姐。 你有妹妹吗？ — из плиток',run:()=>sq()},
 {t:'Разбей ракеты нужного тона',s:'Игра про запас: разбей ракеты нужного тона',run:()=>rockets(),opt:1},
 {t:'Мемори',s:'Игра про запас: пары иероглиф + перевод',run:()=>memo(),opt:1}];
let KCUR=null,MJ=null;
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


const lvStars=(n,seed)=>{let a=seed,o=[];const rnd=()=>(a=(a*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)o.push(`${Math.round(rnd()*1400)}px ${Math.round(rnd()*1400)}px rgba(255,255,255,${(.45+rnd()*.55).toFixed(2)})`);return o.join(',');};
(()=>{const st=document.createElement('style');st.textContent=`.lvsky .s1{box-shadow:${lvStars(260,7)}}.lvsky .s2{box-shadow:${lvStars(110,99)}}.lvsky .s3{box-shadow:${lvStars(45,1234)}}`;document.head.appendChild(st);})();
const LVSKY='<div class="lvsky" aria-hidden="true"><i class="neb n1"></i><i class="neb n2"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i></div>';

/* ================= 1. Собери комплект карточек (повторение урока 15): 谁 哥 姐 弟 妹 叫 ================= */
const KIT=[['谁','shei',2,'кто?'],['哥','ge',1,'старший брат (哥哥)'],['姐','jie',3,'старшая сестра (姐姐)'],['弟','di',4,'младший брат (弟弟)'],['妹','mei',4,'младшая сестра (妹妹)'],['叫','jiao',4,'звать']];
function kit(){const n=1,L=KIT,R=L.length;let errs=0,got=0;const conf=[];const py=i=>toned(L[i][1],L[i][2]);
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
   ['h','p','r'].forEach(x=>pick[x]=null);got++;setCnt(got+' / '+R);fb(`Комплект: <span class="zh">${L[ci][0]}</span> ${pyHTML(py(ci))} — ${esc(L[ci][3])}`,'ok');playWord({'哥':'哥哥','姐':'姐姐','弟':'弟弟','妹':'妹妹','妈':'妈妈','爸':'爸爸'}[L[ci][0]]||L[ci][0]);
   if(got===R)later(()=>finish(n,{score:Math.max(0,R-Math.min(R,errs)),of:R,errs,conf:conf.slice(0,20),miss:[...new Set(conf.map(x=>x[0]))].slice(0,8)},
    `<p>${errs?`Ошибок: ${errs}. Можно повторить для закрепления.`:'Без единой ошибки!'}</p><div class="chips">${L.map(p=>`<span><span class="zh">${p[0]}</span> ${pyHTML(toned(p[1],p[2]))} ${esc(p[3])}</span>`).join('')}</div>`),900);}});}


/* ================= 2. d или j? (фонетика урока 15; голос диктанта, один на всё задание) ================= */
// пары d / j: одна финаль и один тон, меняется только инициаль
const DJ=[['dī','低','jī','鸡'],['dí','敌','jí','急'],['dǐ','底','jǐ','挤'],['dì','地','jì','记'],['diē','爹','jiē','街'],['dié','碟','jié','洁'],['diāo','雕','jiāo','交'],['diào','掉','jiào','叫']];
const DJSYL=DJ.flatMap(([d,dc,j,jc])=>[{py:d,c:dc,f:'d'},{py:j,c:jc,f:'j'}]);
function dict(){const n=2;S.p2=S.p2||0;
 const step1=()=>ruleStep(n,{sub:'Вспомним правило. Нажми на каждый слог и послушай.',
   html:`<div class="dj15r"><div class="dj15c"><span class="py">d</span><p>как «<b>Д</b>» в «<b>Д</b>митрий»</p></div><div class="dj15c j"><span class="py">j</span><p>«<b>дзь</b>», как в «<b>Д</b>имочка»</p><small>проверочные слова: <b>Дима</b>, <b>дюшес</b></small></div></div>
    <div class="anc">${[['d',[0,4,6,3]],['j',[0,4,6,3]]].map(([f,ix])=>`<div class="sgb gf anb"><div class="anh"><span class="py">${f}</span></div>
     <div class="anx">${ix.map(i=>{const p=DJ[i];return `<button class="key sk gf" data-snd="${f==='d'?p[1]:p[3]}"><span class="py">${f==='d'?p[0]:p[2]}</span></button>`;}).join('')}</div></div>`).join('')}</div>`,
   need:8,btn:'Дальше: d или j?',play:(c,el)=>playDict(c,el),onGo:()=>{S.p2=1;keep();step2();}});
 const step2=()=>{const items=shuffle([...shuffle(DJSYL.filter(s=>s.f==='d')).slice(0,5),...shuffle(DJSYL.filter(s=>s.f==='j')).slice(0,5)]).map(s=>({...s,id:s.py,miss:s.py}));
  quiz(n,items,{cols:2,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="syl" id="sy">&nbsp;</div><div class="tk">d или j?</div>`,
   keys:()=>[{v:'d',cls:'dj15k',html:'<span class="py" style="font-size:34px">d</span><small>«Дмитрий»</small>'},{v:'j',cls:'dj15k',html:'<span class="py" style="font-size:34px">j</span><small>«Димочка»</small>'}],
   isRight:(it,x)=>x.v===it.f,
   okText:it=>{const sy=$('#sy');if(sy)sy.innerHTML=pyHTML(it.py);return `Да, это <b>${it.f}</b>: ${pyHTML(it.py)}`;},
   hint:it=>it.f==='j'?'Слышишь мягкое «дзь», как в «Димочка»? Послушай ещё раз':'Тут твёрдое «д», как в «Дмитрий». Послушай ещё раз',
   save:(s,o,m,a)=>{S.p2=0;keep();finish(n,{score:s,of:o,miss:m,ans:a.map(x=>['dj',...x])},sumMiss(s,o,m.map(pyHTML)));}});};
 (S.p2===1?step2:step1)();}

/* ================= 3. Звуки y и w: правило (два звука) → диктант: слушай и напиши слог с тоном ================= */
// Дарья 14.12: y — «й», w — как английский w. Правило орфографии (i → yi и т. п.) НЕ давать.
// Берём только слоги, где y и w слышны: ya ye yao you · wa wo wei (без yi, yu, wu).
const YW=[['yā','鸭'],['yá','牙'],['yǎ','雅'],['yà','亚'],['yē','椰'],['yé','爷'],['yě','也'],['yè','夜'],
 ['yāo','腰'],['yáo','摇'],['yǎo','咬'],['yào','要'],['yōu','优'],['yóu','油'],['yǒu','有'],['yòu','又'],
 ['wā','挖'],['wá','娃'],['wǎ','瓦'],['wà','袜'],['wō','窝'],['wǒ','我'],['wò','握'],['wēi','威'],['wéi','围'],['wěi','尾'],['wèi','位']];
const YWR=['yā','yě','yào','yǒu','wā','wǒ','wèi','wéi'];// карточки правила
const ywC=py=>YW.find(x=>x[0]===py)[1];
function ywWhy(want,got){const W=splitS(want.txt),G=splitS(got.txt),out=[];
 if(/[а-яё]/i.test(got.txt))out.push('Печатай латинскими буквами');
 else if(W.ini!==G.ini)out.push(W.ini==='y'?'Начало слога: слышишь «й»? Это y':W.ini==='w'?'Начало слога: слышишь w, как в английском? Это w':'Начало слога не то');
 else if(W.fin!==G.fin)out.push('Конец слога не тот — послушай ещё раз');
 if(want.tone!==got.tone)out.push('Тон: ровно (1), вверх (2), ямкой (3) или вниз (4)?');
 return out.join('. ');}
function yw(){const n=3;S.p3=S.p3||0;
 const step1=()=>ruleStep(n,{sub:'Два новых звука. Нажми на каждый слог и послушай.',
   html:`<div class="yw16r"><div class="yw16c"><span class="py">y</span><p>«<b>й</b>»</p></div><div class="yw16c w"><span class="py">w</span><p>как английский <b>w</b></p></div></div>
    <div class="anc">${[['y',YWR.slice(0,4)],['w',YWR.slice(4)]].map(([f,L])=>`<div class="sgb gf anb"><div class="anh"><span class="py">${f}</span></div>
     <div class="anx">${L.map(p=>`<button class="key sk gf" data-snd="${ywC(p)}"><span class="py">${p}</span></button>`).join('')}</div></div>`).join('')}</div>`,
   need:8,btn:'Дальше: напиши, что слышишь',play:(c,el)=>playDict(c,el),onGo:()=>{S.p3=1;keep();step2();}});
 const step2=()=>{const ys=shuffle(YW.filter(x=>x[0][0]==='y')),ws=shuffle(YW.filter(x=>x[0][0]==='w'));
  // разные финали: по одному слогу на финаль, потом добираем
  const pickF=(L,k)=>{const out=[],seen=new Set();for(const x of L){const f=splitS(plain(x[0])).fin;if(!seen.has(f)){seen.add(f);out.push(x);}}for(const x of L)if(out.length<k&&!out.includes(x))out.push(x);return out.slice(0,k);};
  const items=shuffle([...pickF(ys,4),...pickF(ws,4)]);let k=0,score=0;const miss=[],ans=[];
  const one=()=>{if(k>=items.length){S.p3=0;keep();return finish(n,{score,of:items.length,miss,ans},sumMiss(score,items.length,miss.map(pyHTML)));}
   const [py,c]=items[k],want={txt:plain(py),tone:toneOf(py)};let tries=0,answered=false;
   shell(n,{step:(k+1)+' / '+items.length,sub:'Послушай слог и напиши его латинскими буквами, потом выбери тон.',
    scene:`<div class="yw16q"><button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div id="pp" class="pp"></div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main soft" id="ag">${IC.snd} Послушать ещё раз</button><button class="main" id="mn" disabled>Проверить</button>`});
   const P=pyPad($('#pp')),mn=$('#mn');const play=()=>playDict(c,$('#ps'));$('#ps').onclick=play;$('#ag').onclick=play;later(play,350);
   P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
   mn.onclick=()=>{if(answered){k++;one();return;}const g=P.get();
    if(g.txt===want.txt&&g.tone===want.tone){answered=true;if(!tries)score++;ans.push([py,g.txt+g.tone,!tries]);P.lock();P.show(py);fb('Верно: '+pyHTML(py),'ok');mn.textContent=k+1<items.length?'Дальше':'Готово';later(play,150);return;}
    tries++;ans.push([py,g.txt+g.tone,false]);if(tries===1)miss.push(py);
    if(tries>=2){answered=true;P.lock();P.show(py);fb('Запомни: '+pyHTML(py)+' — послушай ещё раз','hint');mn.textContent=k+1<items.length?'Дальше':'Готово';later(play,150);return;}
    P.clear();fb(ywWhy(want,g)+'. Набери слог заново','hint');};};
  one();};
 (S.p3===1?step2:step1)();}

/* ================= 4. Тоны 3 + 1: правило со звуком → слушай слово и выбери сочетание тонов ================= */
// [слово, пиньинь, перевод, сочетание]. 3 + 1 — новое; остальные — знакомые слова для сравнения.
const T31=[['手机','shǒujī','телефон','3 + 1'],['老师','lǎoshī','учитель','3 + 1'],['好吃','hǎochī','вкусно','3 + 1'],['北京','Běijīng','Пекин','3 + 1'],['首都','shǒudū','столица','3 + 1'],['很高','hěn gāo','очень высокий','3 + 1'],
 ['我叫','wǒ jiào','меня зовут','3 + 4'],['姐姐','jiějie','старшая сестра','3 + 0'],['不是','bú shì','нет, не является','2 + 4'],['哥哥','gēge','старший брат','1 + 0']];
const T31K=['3 + 1','3 + 4','3 + 0','2 + 4','1 + 0','1 + 3'];
function t31(){const n=4;S.p4=S.p4||0;
 const step1=()=>ruleStep(n,{sub:'3-й тон перед 1-м — <b>неполный</b>: голос уходит вниз и <b>не поднимается</b>, сразу ровный высокий 1-й. Нажми на каждое слово и послушай.',
   html:`<div class="t31r"><div class="t31c"><b>3</b><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 14Q18 36 30 34"/></svg><small>вниз — и всё</small></div><i>+</i><div class="t31c"><b>1</b><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M6 8H54"/></svg><small>ровно высоко</small></div></div>
    <div class="t31w">${T31.slice(0,6).map(([z,p,r])=>`<button class="key t31k" data-snd="${z}"><span class="zh">${z}</span>${pyHTML(p)}<small>${esc(r)}</small></button>`).join('')}</div>`,
   need:6,btn:'Дальше: угадай тоны',play:(z,el)=>playWord(z,el),onGo:()=>{S.p4=1;keep();step2();}});
 const step2=()=>{const items=shuffle(T31).map(([z,p,r,k])=>({z,p,r,k,id:z,miss:z}));
  quiz(n,items,{cols:2,audio:(it,el)=>playWord(it.z,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="t31q"><span class="zh">${it.z}</span><span class="py" id="sy">${esc(plain(it.p))}</span><small>${esc(it.r)}</small></div><div class="tk">Какие тоны?</div>`,
   keys:it=>shuffle([it.k,...shuffle(T31K.filter(x=>x!==it.k)).slice(0,3)]).map(v=>({v,html:`<b style="font-size:28px">${v}</b>`})),
   isRight:(it,x)=>x.v===it.k,
   okText:it=>{const sy=$('#sy');if(sy)sy.outerHTML=pyHTML(it.p);return `Да: <span class="zh">${it.z}</span> ${pyHTML(it.p)} — ${it.k}`;},
   hint:(it,x)=>it.k==='3 + 1'?'Первый слог низко, второй ровно высоко. Послушай ещё раз':'Послушай ещё раз: какой тон у первого слога, какой у второго?',
   save:(s,o,m,a)=>{S.p4=0;keep();finish(n,{score:s,of:o,miss:m,ans:a},sumMiss(s,o,m.map(z=>`<span class="zh">${z}</span>`)));}});};
 (S.p4===1?step2:step1)();}

/* ================= 5–7. Пишем 有 / 没 / 和: сначала ключи (Дарья 14.12: «ребята видят ключи перед тем как писать») → смотри → обведи 2 раза → по памяти ================= */
// [знак, пиньинь, перевод, черты 1-й части, черты 2-й части, части, объяснение]
const PRK='#FF5C8A',PRB='#5B6BD8';
const PRD={
 5:['有','yǒu','есть, иметь',[0,1],[2,3,4,5],[['𠂇','рука (как 又)',PRK],['月','здесь «мясо»',PRB]],
  '<p><b style="color:#FF5C8A">𠂇</b> — это <b>рука</b> (так пишется 又 «рука» сверху знака).</p><p><b style="color:#5B6BD8">月</b> — здесь не «луна», а <b>кусок мяса</b>.</p><p><b>Рука держит мясо</b> — значит, у меня <b>есть</b>.</p>'],
 6:['没','méi','нет, не имеет (没有)',[0,1,2],[3,4,5,6],[['氵','вода',PRK],['殳','shū = 几 + 又 «рука»',PRB]],
  '<p><b style="color:#FF5C8A">氵</b> — ключ «<b>вода</b>».</p><p><b style="color:#5B6BD8">殳</b> shū — тоже ключ: сверху <b>几</b>, снизу <b>又</b> «<b>рука</b>».</p><p>Первый смысл: вещь <b>ушла под воду</b>, рука её не достанет — <b>исчезло, нет</b>. Поэтому <span class="zh">没有</span> — «нет, не имею».</p>'],
 7:['和','hé','и',[0,1,2,3,4],[5,6,7],[['禾','hé «колос»',PRB],['口','рот',PRK]],
  '<p><b style="color:#FF5C8A">口</b> — ключ «<b>рот</b>»: говорим, звучим.</p><p><b style="color:#5B6BD8">禾</b> hé — тоже ключ: <b>колос</b> на поле (丿 + 木 «дерево»). Он подсказывает <b>звучание</b>: hé.</p><p>Голоса звучат <b>вместе</b> — отсюда «<b>и</b>».</p><p class="pr16rule"><span class="zh">和</span> соединяет <b>только существительные</b>: <span class="zh">哥哥和弟弟</span>, <span class="zh">姐姐和妹妹</span>.</p>']};
const hzParts=(c,k1,k2,size)=>{const D=HZDATA[c];if(!D)return `<span class="zh" style="font-size:${size*.9}px">${c}</span>`;
 return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${k1.includes(i)?(PRD_COL[c]||[PRK,PRB])[0]:k2.includes(i)?(PRD_COL[c]||[PRK,PRB])[1]:'#C3C8DA'}"/>`).join('')}</g></svg>`;};
const PRD_COL={'和':[PRB,PRK]};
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

/* ================= 8. Собери фразу с 有 没有 和 (плитки, есть лишняя) ================= */
const SQPY={'他':'tā','她':'tā','我':'wǒ','你':'nǐ','是':'shì','谁':'shéi','吗':'ma','不':'bù','有':'yǒu','没有':'méiyǒu','和':'hé','哥哥':'gēge','姐姐':'jiějie','弟弟':'dìdi','妹妹':'mèimei'};
const SQ=[['У меня есть старший брат.',['我','有','哥哥'],['是'],'。'],['У меня нет старшей сестры.',['我','没有','姐姐'],['不'],'。'],
 ['У меня есть старший брат и младший брат.',['我','有','哥哥','和','弟弟'],['是'],'。'],['У тебя есть младшая сестра?',['你','有','妹妹','吗'],['谁'],'？'],
 ['У неё есть старшая сестра и младшая сестра.',['她','有','姐姐','和','妹妹'],['没有'],'。'],['У него нет младшего брата.',['他','没有','弟弟'],['不'],'。'],
 ['У тебя есть старший брат?',['你','有','哥哥','吗'],['是'],'？'],['У меня есть старшая сестра и младший брат.',['我','有','姐姐','和','弟弟'],['哥哥'],'。']];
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
   $('#sqb').innerHTML=bank.map(x=>line.includes(x)?`<span class="sqt gap"></span>`:tile(x)).join('');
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


const VOICE_IDX=AUDIO+'voice/index.json';

/* ================= 9. Разбей ракеты нужного тона (игра про запас; как в ДЗ 15, + 有 没 和) ================= */
// [иероглиф, пиньинь, тон, перевод]. 不 не берём: в 不是 он меняет тон. Нулевые (们 吗 么) не берём.
const RK=[['妈','mā',1,'мама'],['他','tā',1,'он'],['她','tā',1,'она'],['哥','gē',1,'старший брат (哥哥)'],
 ['什','shén',2,'что (什么)'],['名','míng',2,'имя (名字)'],['谁','shéi',2,'кто?'],['没','méi',2,'нет, не имеет (没有)'],['和','hé',2,'и'],
 ['你','nǐ',3,'ты'],['我','wǒ',3,'я'],['好','hǎo',3,'хорошо'],['小','xiǎo',3,'маленький (小美)'],['美','měi',3,'красивый (小美)'],['姐','jiě',3,'старшая сестра (姐姐)'],['有','yǒu',3,'есть, иметь'],
 ['叫','jiào',4,'звать'],['爸','bà',4,'папа'],['是','shì',4,'являться'],['字','zì',4,'иероглиф (名字)'],['弟','dì',4,'младший брат (弟弟)'],['妹','mèi',4,'младшая сестра (妹妹)']];
const RK_ROUNDS=[4,1,3,2];// порядок раундов: какой тон разбиваем
const RK_NEED=5;// сколько ракет нужного тона разбить в раунде
const RKWORD={'没':'没有','什':'什么','名':'名字','字':'名字','哥':'哥哥','姐':'姐姐','弟':'弟弟','妹':'妹妹','美':'小美'};
const rocketSVG=(col,i)=>`<svg class="rks" viewBox="0 0 60 128" aria-hidden="true"><defs><linearGradient id="rkb${i}" x1="0" x2="1"><stop offset="0" stop-color="#C9CFE8"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#AEB6D6"/></linearGradient></defs>
 <path d="M30 4C44 18 48 40 48 62v30H12V62C12 40 16 18 30 4z" fill="url(#rkb${i})"/><path d="M30 4C38 12 42 22 44 30H16c2-8 6-18 14-26z" fill="${col}"/>
 <path d="M12 74L2 96v8l10-6zM48 74l10 22v8l-10-6z" fill="${col}"/><rect x="20" y="92" width="20" height="8" rx="2" fill="#6F78A0"/>
 <path class="rkf" d="M21 100q9 28 9 28t9-28z" fill="#FFB46B"/><path class="rkf2" d="M26 100q4 15 4 15t4-15z" fill="#FFF1C9"/></svg>`;
let RKSTOP=null;
function rockets(){const n=9;let r=0;const res={rounds:[],errs:0,missed:0};
 const rule=()=>{shell(n,{step:'',sub:'Наверху написано, ракеты какого тона разбить. Нажимай <b>только</b> на ракеты этого тона! Ошибёшься — подскажу тон. <b>Ракеты стали быстрее!</b>',
   scene:`<div class="rkrule">${[1,2,3,4].map(t=>`<div class="rkr"><span class="tsvw">${TSVG(t)}</span><b>${t} тон</b><span class="zh">${RK.filter(x=>x[2]===t).map(x=>x[0]).join(' ')}</span></div>`).join('')}</div>
    <div class="tk">4 раунда: в каждом разбей ${RK_NEED} ракет нужного тона.</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть</button>`});$('#mn').onclick=round;};
 const round=()=>{if(r>=RK_ROUNDS.length)return end();const tone=RK_ROUNDS[r];let hit=0,errs=0,missed=0,paused=false,alive=true,last=0,spawnT=0,id=0;const wrong=[];
  shell(n,{step:'раунд '+(r+1)+' / '+RK_ROUNDS.length,sub:'',
   scene:`<div class="lvarena rkarena" id="rka">${LVSKY}<div class="lvq rkq"><small>Разбей ракеты</small><b><span class="tsvw">${TSVG(tone)}</span> ${tone} тона</b><em><b id="rkh">0</b> / ${RK_NEED}</em></div><div class="rkfield" id="rkf"></div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="lvbar"><span id="rkm">&nbsp;</span><button class="quiet" id="pz">${IC.pause} Пауза</button></div>`});
  const field=$('#rkf'),arena=$('#rka');const R=[];
  const H=()=>field.clientHeight||400,W=()=>field.clientWidth||340;
  // в воздухе почти всегда есть ракета нужного тона; остальные — другие тоны
  const pickC=()=>{const want=R.filter(x=>x.alive&&x.t===tone).length===0||Math.random()<.4;const pool=RK.filter(x=>want?x[2]===tone:x[2]!==tone);return pool[Math.random()*pool.length|0];};
  const spawn=()=>{const c=pickC();const w=Math.round(Math.min(84,Math.max(62,W()/5.2)));const lanes=Math.max(3,Math.floor((W()-16)/(w+10)));
   const busy=R.filter(x=>x.alive&&x.y>H()-w*2.4).map(x=>x.lane);const free=[...Array(lanes).keys()].filter(i=>!busy.includes(i));if(!free.length)return;
   const lane=free[Math.random()*free.length|0];const x=8+lane*((W()-16-w)/(lanes-1||1));
   const el=document.createElement('button');el.className='rk';el.style.width=w+'px';el.style.left=x+'px';el.setAttribute('aria-label','Ракета '+c[0]);
   const col=['#8E5BE8','#5B6BD8','#3D88E0','#B8345E','#664796'][id%5];
   el.innerHTML=rocketSVG(col,id)+`<span class="zh">${c[0]}</span>`;field.appendChild(el);
   const o={el,c:c[0],t:c[2],py:c[1],ru:c[3],y:H()+10,v:(H()/(2.2-Math.min(r,3)*.15))*(0.88+Math.random()*.24),alive:true,lane,id:id++};R.push(o);
   el.onpointerdown=e=>{e.preventDefault();if(!o.alive||paused||!alive)return;
    if(o.t===tone){o.alive=false;hit++;el.classList.add('boom');playWord(RKWORD[o.c]||o.c);$('#rkh').textContent=hit;
     fb(`<span class="zh">${o.c}</span> ${pyHTML(o.py)} — ${tone} тон`,'ok');later(()=>el.parentNode&&el.parentNode.removeChild(el),520);
     if(hit>=RK_NEED){alive=false;$$('.rk').forEach(b=>b.classList.add('gone'));res.rounds.push({tone,errs,missed,wrong});res.errs+=errs;res.missed+=missed;r++;
      later(()=>{shell(n,{step:'раунд '+r+' / '+RK_ROUNDS.length,sub:'',scene:`<div class="fin-box fade"><div class="bigc">${IC.ok}</div><h2>Все ракеты ${tone} тона разбиты!</h2><p>${errs?`Ошибок: ${errs}.`:'Без ошибок!'}</p></div>`,
        pult:`<button class="main" id="mn">${r<RK_ROUNDS.length?'Следующий раунд: '+RK_ROUNDS[r]+' тон':'Готово'}</button>`});$('#mn').onclick=round;},900);}}
    else{errs++;if(!wrong.includes(o.c))wrong.push(o.c);el.classList.remove('no');void el.offsetWidth;el.classList.add('no');
     fb(`<span class="zh">${o.c}</span> ${pyHTML(o.py)} — это <b>${o.t} тон</b>. Ищи ${tone} тон!`,'hint');}};};
  const step=ts=>{if(!alive||!field.isConnected)return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;
   if(!paused){spawnT-=dt;if(spawnT<=0){spawn();spawnT=.48-Math.min(r,3)*.03;}
    for(const o of R){if(!o.alive)continue;o.y-=o.v*dt;o.el.style.transform=`translateY(${o.y}px)`;
     if(o.y<-o.el.offsetHeight){o.alive=false;o.el.parentNode&&o.el.parentNode.removeChild(o.el);if(o.t===tone){missed++;$('#rkm').textContent='Улетело ракет '+tone+' тона: '+missed;}}}}
   requestAnimationFrame(step);};
  requestAnimationFrame(step);
  $('#pz').onclick=()=>{paused=!paused;arena.classList.toggle('lv-paused',paused);$('#pz').innerHTML=paused?IC.play+' Продолжить':IC.pause+' Пауза';};
  RKSTOP=()=>{alive=false;};};
 const end=()=>{const wrong=[...new Set(res.rounds.flatMap(x=>x.wrong))];
  finish(n,{score:Math.max(0,RK_ROUNDS.length*RK_NEED-res.errs),of:RK_ROUNDS.length*RK_NEED,errs:res.errs,missed:res.missed,rounds:res.rounds,miss:wrong},
   `<p>Все 4 раунда пройдены! Ошибок: ${res.errs}.</p><div class="chips">${[1,2,3,4].map(t=>`<span><b>${t} тон:</b> <span class="zh">${RK.filter(x=>x[2]===t).map(x=>x[0]).join(' ')}</span></span>`).join('')}</div>${wrong.length?`<p>Можно повторить тоны этих знаков: <span class="zh">${wrong.join(' ')}</span></p>`:''}`);};
 rule();}

/* ================= 10. Мемори (игра про запас) ================= */
const MEM=[['有','есть, иметь'],['没有','нет, не имеет'],['和','и'],['谁','кто?'],['哥哥','старший брат'],['姐姐','старшая сестра'],['弟弟','младший брат'],['妹妹','младшая сестра'],['叫','звать'],['是','являться · да']];
function memo(){const n=10,L=MEM,NP=L.length;
 const cards=shuffle(L.flatMap(([a,ru],i)=>[{i,k:'zh',t:a},{i,k:'ru',t:ru}]));
 shell(n,{step:'пар: 0 / '+NP,sub:'Открывай по <b>две</b> карточки и найди к иероглифу его перевод.',
  scene:`<div class="mhud"><span>⏱ <b id="mt">0:00</b></span><span>ходов: <b id="mm">0</b></span></div><div class="mem" id="mg">${cards.map((c,j)=>`<button class="mc" data-j="${j}" aria-label="Карточка ${j+1}"><span class="mcb"><i>汉</i></span><span class="mcf ${c.k}${c.t.length>8?' long':''}">${esc(c.t)}</span></button>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div>`});
 let open=[],moves=0,pairs=0,errs=0,lock=false;const t0=Date.now(),conf=[];
 const tick=()=>{const s=Math.floor((Date.now()-t0)/1000);const el=$('#mt');if(!el)return;el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');later(tick,1000);};tick();
 $$('.mc').forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('up'))return;const c=cards[+b.dataset.j];
  b.classList.add('up');open.push([b,c]);if(open.length<2)return;moves++;$('#mm').textContent=moves;const [[b1,c1],[b2,c2]]=open;open=[];
  if(c1.i===c2.i){pairs++;setCnt('пар: '+pairs+' / '+NP);later(()=>{b1.classList.add('ok');b2.classList.add('ok');},250);
   const z=L[c1.i][0];playWord(z);fb(`<span class="zh">${esc(z)}</span> — «${esc(L[c1.i][1])}»`,'ok');if(pairs===NP)later(end,1400);}
  else{errs++;lock=true;conf.push([c1.t,c2.t]);b1.classList.add('no');b2.classList.add('no');fb('Не пара — запомни, где они лежат','hint');
   later(()=>{b1.classList.remove('up','no');b2.classList.remove('up','no');lock=false;},950);}});
 function end(){const sec=Math.round((Date.now()-t0)/1000);const hw=moves%10===1&&moves%100!==11?'ход':(moves%10>=2&&moves%10<=4&&(moves%100<12||moves%100>14))?'хода':'ходов';
  finish(n,{score:NP,of:NP,moves,errs,sec,conf:conf.slice(0,20)},`<p>Все ${NP} пар найдены за ${moves} ${hw} · ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}</p><div class="chips">${L.map(([a,ru])=>`<span><span class="zh">${esc(a)}</span> ${esc(ru)}</span>`).join('')}</div>`);}}



/* ================= список, старт, итоги ================= */
const MAIN=[...Array(NALL).keys()].map(i=>i+1).filter(i=>!TASKS[i].opt),OPT=[...Array(NALL).keys()].map(i=>i+1).filter(i=>TASKS[i].opt);
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>Урок 16 · 我有… / 我没有…</h2>
  <p class="lead">Задания открываем по ходу урока: учитель скажет номер. Делай по номерам.</p>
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
  <h2 class="opth">Игры про запас</h2><p class="lead">Если останется время — учитель скажет.</p>
  <div class="olist">${OPT.map(n=>tileHTML(n,first)).join('')}</div>
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=MAIN.filter(i=>S.done[i]),X=MAIN.filter(i=>!S.done[i]),OD=OPT.filter(i=>S.done[i]);send('itogi',{done:D.length,of:NT,left:X,opt:OD});
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}${y&&r&&r.of>1?`<small>верно: ${r.score} из ${r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  ${X.length?`<div class="left"><h3>Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  <h3>Игры про запас</h3><div class="rl">${OPT.map(i=>`<div class="ri ${S.done[i]?'y':'o'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}</span>${S.done[i]?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Играть →</button>`}</div>`).join('')}</div>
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

