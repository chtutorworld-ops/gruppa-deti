/* ---------- данные ---------- */
const TASKS=[null,
 {t:'Мемори: семья 小美',s:'Найди пары: фото и слово. Вспоминаем 谁 哥哥 姐姐 弟弟 妹妹 妈妈 爸爸',run:()=>memo()},
 {t:'Собери комплект карточек',s:'Иероглиф + пиньинь + перевод: 谁 哥 姐 弟 妹 妈 爸 叫 是',run:()=>kit()},
 {t:'Расставь тоны',s:'Диалог про альбом 小美 пиньинем без тонов — поставь тоны сам',run:()=>tones()},
 {t:'Диктант: d или j?',s:'Слушай слог: d или j? Потом выбери слог с тоном: ji, jie или jiao',run:()=>dict()}];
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


IC.mic='<svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>';
let MJ=null;
/* ================= 1. Мемори: фото родственника + слово ================= */
const MEM=[['谁','кто?'],['哥哥','img/f-gege.webp'],['姐姐','img/f-jiejie.webp'],['弟弟','img/f-didi.webp'],['妹妹','img/f-meimei.webp'],['妈妈','img/f-mama.webp'],['爸爸','img/f-baba.webp']];
const MEMRU={'谁':'кто?','哥哥':'старший брат','姐姐':'старшая сестра','弟弟':'младший брат','妹妹':'младшая сестра','妈妈':'мама','爸爸':'папа'};
function memo(){const n=1,L=MEM,NP=L.length;
 const cards=shuffle(L.flatMap(([a,b],i)=>[{i,k:'zh',t:a},/\.webp$/.test(b)?{i,k:'ph',t:b}:{i,k:'ru',t:b}]));
 shell(n,{step:'пар: 0 / '+NP,sub:'Открывай по <b>две</b> карточки: найди к слову фото из альбома 小美 (а к <span class="zh">谁</span> — перевод).',
  scene:`<div class="mhud"><span>⏱ <b id="mt">0:00</b></span><span>ходов: <b id="mm">0</b></span></div><div class="mem m15" id="mg">${cards.map((c,j)=>`<button class="mc" data-j="${j}" aria-label="Карточка ${j+1}"><span class="mcb"><i>汉</i></span>${c.k==='ph'?`<span class="mcf ph"><img src="${c.t}" alt=""></span>`:`<span class="mcf ${c.k}">${esc(c.t)}</span>`}</button>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div>`});
 let open=[],moves=0,pairs=0,errs=0,lock=false;const t0=Date.now(),conf=[];
 const tick=()=>{const s=Math.floor((Date.now()-t0)/1000);const el=$('#mt');if(!el)return;el.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');later(tick,1000);};tick();
 const lbl=c=>c.k==='ph'?'фото: '+MEMRU[L[c.i][0]]:c.t;
 $$('.mc').forEach(b=>b.onclick=()=>{if(lock||b.classList.contains('up'))return;const c=cards[+b.dataset.j];
  b.classList.add('up');open.push([b,c]);if(open.length<2)return;moves++;$('#mm').textContent=moves;const [[b1,c1],[b2,c2]]=open;open=[];
  if(c1.i===c2.i){pairs++;setCnt('пар: '+pairs+' / '+NP);later(()=>{b1.classList.add('ok');b2.classList.add('ok');},250);
   const z=L[c1.i][0];playWord(z);fb(`<span class="zh">${esc(z)}</span> — «${esc(MEMRU[z])}»`,'ok');if(pairs===NP)later(end,1400);}
  else{errs++;lock=true;conf.push([lbl(c1),lbl(c2)]);b1.classList.add('no');b2.classList.add('no');fb('Не пара — запомни, где они лежат','hint');
   later(()=>{b1.classList.remove('up','no');b2.classList.remove('up','no');lock=false;},950);}});
 function end(){const sec=Math.round((Date.now()-t0)/1000);const hw=moves%10===1&&moves%100!==11?'ход':(moves%10>=2&&moves%10<=4&&(moves%100<12||moves%100>14))?'хода':'ходов';
  finish(n,{score:NP,of:NP,moves,errs,sec,conf:conf.slice(0,20)},`<p>Все ${NP} пар найдены за ${moves} ${hw} · ${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}</p><div class="chips">${L.map(([a])=>`<span><span class="zh">${esc(a)}</span> ${esc(MEMRU[a])}</span>`).join('')}</div>`);}}

/* ================= 2. Собери комплект карточек (из урока 14): семья + 叫 是: иероглиф + пиньинь + перевод ================= */
const KIT=[['谁','shei',2,'кто?'],['哥','ge',1,'старший брат (哥哥)'],['姐','jie',3,'старшая сестра (姐姐)'],['弟','di',4,'младший брат (弟弟)'],['妹','mei',4,'младшая сестра (妹妹)'],['妈','ma',1,'мама'],['爸','ba',4,'папа'],['叫','jiao',4,'звать'],['是','shi',4,'являться · да']];
function kit(){const n=2,L=KIT,R=L.length;let errs=0,got=0;const conf=[];const py=i=>toned(L[i][1],L[i][2]);
 const C={h:shuffle(L.map((_,i)=>i)),p:shuffle(L.map((_,i)=>i)),r:shuffle(L.map((_,i)=>i))};const pick={h:null,p:null,r:null};
 const face=(k,i)=>k==='h'?`<span class="zh">${L[i][0]}</span>`:k==='p'?pyHTML(py(i)):`<span>${esc(L[i][3])}</span>`;
 shell(n,{step:'0 / '+R,sub:'Нажми <b>иероглиф</b>, его <b>пиньинь</b> и <b>перевод</b> — получится комплект. Собери все 9.',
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

/* ================= 3. Расставь тоны (из урока 14): диалог про альбом 小美 ================= */
// слово: [пиньинь без тонов, тоны слогов, перевод, 1 = имя (тоны уже стоят)]
const TD=[
 ['Сяо Мин','Кто он?',[['ta',[1],'он'],['shi',[4],'являться'],['shei',[2],'кто?']]],
 ['Сяо Мэй','Он мой старший брат.',[['ta',[1],'он'],['shi',[4],'являться'],['wo',[3],'я'],['ge ge',[1,0],'старший брат']]],
 ['Сяо Мин','Как его зовут?',[['ta',[1],'он'],['jiao',[4],'звать'],['shen me',[2,0],'что? какой?'],['ming zi',[2,0],'имя']]],
 ['Сяо Мэй','Его зовут Далун.',[['ta',[1],'он'],['jiao',[4],'звать'],['da long',[4,2],'Далун',1]]],
 ['Сяо Мин','А она? Она твоя младшая сестра?',[['ta',[1],'она'],['shi',[4],'являться'],['ni',[3],'ты'],['mei mei',[4,0],'младшая сестра'],['ma',[0],'вопросительная частица']]],
 ['Сяо Мэй','Нет, она моя старшая сестра. Её зовут Нана.',[['bu shi',[2,4],'нет, не является'],['ta',[1],'она'],['shi',[4],'являться'],['wo',[3],'я'],['jie jie',[3,0],'старшая сестра'],['ta',[1],'она'],['jiao',[4],'звать'],['na na',[4,0],'Нана',1]]],
 ['Сяо Мин','Как зовут твоего младшего брата?',[['ni',[3],'ты'],['di di',[4,0],'младший брат'],['jiao',[4],'звать'],['shen me',[2,0],'что? какой?'],['ming zi',[2,0],'имя']]],
 ['Сяо Мэй','Моего младшего брата зовут Дундун.',[['wo',[3],'я'],['di di',[4,0],'младший брат'],['jiao',[4],'звать'],['dong dong',[1,0],'Дундун',1]]]];
const TPART=[[0,1,2,3],[4,5,6,7]];
const TSYL=[];TD.forEach((L,l)=>L[2].forEach((W,w)=>W[0].split(' ').forEach((b,s)=>TSYL.push({l,w,s,b,t:W[1][s],cap:!!W[3]&&s===0,fix:!!W[3]}))));
const TQ=TSYL.filter(x=>!x.fix).length;
const wPy=W=>{const sy=W[0].split(' ');const sep=/^(ni hao|bu shi)$/.test(W[0])?' ':'';return sy.map((b,i)=>`<span class="t${W[1][i]}">${esc(toned(b,W[1][i]))}</span>`).join(sep);};
const tShow=(x,t)=>{const v=t==null||t<0?x.b:toned(x.b,t);return x.cap?v[0].toUpperCase()+v.slice(1):v;};
function tones(){const n=3;S.t3=S.t3||{a:{},part:0};const A=S.t3;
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
  if(wrongW.some(W=>W[1].includes(0)))notes.push('ma (вопрос), второй слог в māma, bàba, а ещё me в shénme и zi в míngzi — <b>нулевой тон</b>, без значка.');
  if(wrongW.some(W=>W[1].join()==='3,3'))notes.push('nǐ hǎo пишем 3 + 3, хотя говорим 2 + 3.');
  tKey=null;shell(n,{step:'проверка',sub:'',
   scene:`<div class="tres"><b>Верно ${ok} из ${TQ}</b>${ok===TQ?'<span>Ни одной ошибки!</span>':'<span>Ошибки — красным: зачёркнут твой тон, рядом правильный.</span>'}</div>
    <div class="tdlg">${TD.map((_,l)=>line(l)).join('')}</div>
    ${wrongW.length?`<div class="twl"><h3>Запомни, как правильно:</h3>${words}${notes.length?`<div class="tnote">${notes.join('<br>')}</div>`:''}</div>`:''}`,
   pult:`<button class="main" id="mn">Готово</button><button class="quiet" id="ag">Расставить тоны ещё раз</button>`});
  $('#mn').onclick=()=>{S.t3=null;keep();finish(n,res,`<p>Тоны верно: ${ok} из ${TQ}.</p>${res.miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${res.miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);};
  $('#ag').onclick=()=>{send('t3try_'+Date.now().toString(36),res);S.t3={a:{},part:0};keep();draw();};
  send('t3p',res);};
 draw();}
let tKey=null;addEventListener('keydown',e=>{if(tKey)tKey(e);},true);

/* ================= 4. Диктант: d или j? → ji / jie / jiao с тоном (голос диктанта, один на всё задание) ================= */
// пары d / j: одна финаль и один тон, меняется только инициаль
const DJ=[['dī','低','jī','鸡'],['dí','敌','jí','急'],['dǐ','底','jǐ','挤'],['dì','地','jì','记'],['diē','爹','jiē','街'],['dié','碟','jié','洁'],['diāo','雕','jiāo','交'],['diào','掉','jiào','叫']];
const DJSYL=DJ.flatMap(([d,dc,j,jc])=>[{py:d,c:dc,f:'d'},{py:j,c:jc,f:'j'}]);
// j + i / ie / iao во всех тонах
const JF={i:['鸡','急','挤','记'],ie:['街','洁','姐','借'],iao:['交','嚼','脚','叫']};
const JSYL=[];Object.entries(JF).forEach(([f,cs])=>cs.forEach((c,t)=>JSYL.push({f,t:t+1,c,py:toned('j'+f,t+1)})));
const jpy=(f,t)=>toned('j'+f,t);
function dict(){const n=4;S.p4=S.p4||0;
 const step1=()=>ruleStep(n,{sub:'Вспомним правило. Нажми на каждый слог и послушай.',
   html:`<div class="dj15r"><div class="dj15c"><span class="py">d</span><p>как «<b>Д</b>» в «<b>Д</b>митрий»</p></div><div class="dj15c j"><span class="py">j</span><p>«<b>дзь</b>», как в «<b>Д</b>имочка»</p><small>проверочные слова: <b>Дима</b>, <b>дюшес</b></small></div></div>
    <div class="anc">${[['d',[0,4,6,3]],['j',[0,4,6,3]]].map(([f,ix])=>`<div class="sgb gf anb"><div class="anh"><span class="py">${f}</span></div>
     <div class="anx">${ix.map(i=>{const p=DJ[i];return `<button class="key sk gf" data-snd="${f==='d'?p[1]:p[3]}"><span class="py">${f==='d'?p[0]:p[2]}</span></button>`;}).join('')}</div></div>`).join('')}</div>`,
   need:8,btn:'Дальше: d или j?',play:(c,el)=>playDict(c,el),onGo:()=>{S.p4=1;keep();step2();}});
 let r2=null;
 const step2=()=>{const items=shuffle([...shuffle(DJSYL.filter(s=>s.f==='d')).slice(0,4),...shuffle(DJSYL.filter(s=>s.f==='j')).slice(0,4)]).map(s=>({...s,id:s.py,miss:s.py}));
  quiz(n,items,{cols:2,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="syl" id="sy">&nbsp;</div><div class="tk">d или j?</div>`,
   keys:()=>[{v:'d',cls:'dj15k',html:'<span class="py" style="font-size:34px">d</span><small>«Дмитрий»</small>'},{v:'j',cls:'dj15k',html:'<span class="py" style="font-size:34px">j</span><small>«Димочка»</small>'}],
   isRight:(it,x)=>x.v===it.f,
   okText:it=>{const sy=$('#sy');if(sy)sy.innerHTML=pyHTML(it.py);return `Да, это <b>${it.f}</b>: ${pyHTML(it.py)}`;},
   hint:it=>it.f==='j'?'Слышишь мягкое «дзь», как в «Димочка»? Послушай ещё раз':'Тут твёрдое «д», как в «Дмитрий». Послушай ещё раз',
   save:(s,o,m,a)=>{r2=[s,o,m,a];S.r4=r2;S.p4=2;keep();step3();}});};
 const step3=()=>{const pick=shuffle(JSYL).slice(0,8);
  const items=pick.map(s=>{const ot=shuffle([1,2,3,4].filter(t=>t!==s.t))[0];const of=shuffle(['i','ie','iao'].filter(f=>f!==s.f))[0];
   return {...s,id:s.py,miss:s.py,oth:[jpy(s.f,ot),jpy(of,s.t)]};});
  quiz(n,items,{cols:3,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="tk">Какой слог ты слышишь? Смотри и на конец слога, и на тон</div>`,
   keys:it=>shuffle([it.py,...it.oth]).map(p=>({v:p,html:pyHTML(p).replace('class="py','style="font-size:30px" class="py')})),
   isRight:(it,x)=>x.v===it.py,
   okText:it=>`Да, это ${pyHTML(it.py)}`,
   hint:(it,x)=>{const g=plain(x.v),w=plain(it.py);return g!==w?(w==='jiao'?'Конец слога: слышишь «яо»? Послушай ещё раз':w==='jie'?'Конец слога: слышишь «иэ»? Послушай ещё раз':'Конец слога: просто i. Послушай ещё раз'):'Слог верный, а тон? Ровно (1), вверх (2), ямкой (3) или вниз (4)';},
   save:(s3,o3,m3,a3)=>{const [s2,o2,m2,a2]=r2||S.r4||[0,0,[],[]];S.p4=0;S.r4=null;keep();
    finish(n,{score:s2+s3,of:o2+o3,miss:[...m2,...m3],ans:[...a2.map(x=>['dj',...x]),...a3.map(x=>['jt',...x])]},sumMiss(s2+s3,o2+o3,[...m2,...m3].map(pyHTML)));}});};
 [step1,step1,step2,step3][S.p4===1?2:S.p4===2?3:0]();}

/* ================= список, старт, итоги ================= */
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>j: 姐姐 и 叫</h2>
  <p class="lead">Сначала вспоминаем семью 小美, потом новый звук j: диктант d или j. Делай по номерам.</p>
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
const h=location.hash.match(/^#t?(\d+)$/);
if(S.name&&h&&TASKS[+h[1]])TASKS[+h[1]].run();else list();
