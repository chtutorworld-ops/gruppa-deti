/* ---------- данные ---------- */
// ДЗ 15 (урок 15: 谁 и альбом 小美, 哥哥 姐姐 弟弟 妹妹, j + i/ie/iao — урок пройден целиком).
// Порядок по Дарье 11.12: фонетика → разгон (ракеты, тон за 3 секунды) → повторение → тяжёлое (перевод с письмом) → по желанию.
const TASKS=[null,
 {t:'d или j?',s:'Фонетика: слушай слог — d или j, потом какой слог: ji, jie или jiao',run:()=>dict()},
 {t:'Разбей ракеты нужного тона',s:'Разгон: ракеты быстрые! Разбей только ракеты нужного тона',run:()=>rockets()},
 {t:'Тон за 3 секунды',s:'Разгон: успей нажать тон иероглифа, пока бежит полоска',run:()=>tone3()},
 {t:'Подпиши пиньинь и тоны',s:'Повторение: альбом 小美 — подпиши пиньинь и тон к каждому слову',run:()=>sign()},
 {t:'Кто это? Спроси голосом',s:'Повторение: спроси 小美 про её альбом вслух — она ответит',run:()=>ask()},
 {t:'Переведи и напиши пальцем',s:'Самое трудное: переведи фразу и напиши иероглифы пальцем, есть подсказки',run:()=>trans()},
 {t:'Лесенка 8 фаз',s:'По желанию: 谁 哥哥 姐姐 弟弟 妹妹 от пиньиня до письма',run:()=>lad(),opt:1},
 {t:'Мемори',s:'По желанию: пары иероглиф + перевод',run:()=>memo(),opt:1},
 {t:'Маджонг ключей',s:'По желанию: пары костей с одним ключом',run:()=>mahjong(),opt:1}];
let KCUR=null;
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
let VOK=null;const vokLoad=()=>VOK?Promise.resolve(VOK):fetch(VOICE_IDX,{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(j=>VOK=j||{});

/* ================= 4. Подпиши пиньинь и тоны: альбом 小美 (слова урока 14) ================= */
// [иероглифы, пиньинь по слогам (тон цифрой), перевод]; имена — с пиньинем, их не подписываем
const SG_TEXT=[['你好','ni3 hao3','привет'],'！',['我','wo3','я'],['叫','jiao4','звать'],['小美','#Xiǎo Měi'],'。',
 ['他','ta1','он'],['是','shi4','являться'],['谁','shei2','кто?'],'？',['他','ta1'],['是','shi4'],['我','wo3'],['哥哥','ge1 ge0','старший брат'],'，',['他','ta1'],['叫','jiao4'],['','#Dàlóng'],'。',
 ['她','ta1','она'],['是','shi4'],['我','wo3'],['姐姐','jie3 jie0','старшая сестра'],'，',['她','ta1'],['叫','jiao4'],['','#Nàna'],'。',
 ['他','ta1'],['是','shi4'],['我','wo3'],['弟弟','di4 di0','младший брат'],'，',['他','ta1'],['叫','jiao4'],['','#Dōngdong'],'。',
 ['她','ta1'],['是','shi4'],['我','wo3'],['妹妹','mei4 mei0','младшая сестра'],'，',['她','ta1'],['叫','jiao4'],['','#Tiántian'],'。',
 ['你','ni3','ты'],['叫','jiao4'],['什么','shen2 me0','что? какой?'],['名字','ming2 zi0','имя'],'？'];
const SG_RU='Привет! Меня зовут Сяо Мэй. Кто он? Он мой старший брат, его зовут Далун. Она моя старшая сестра, её зовут Нана. Он мой младший брат, его зовут Дундун. Она моя младшая сестра, её зовут Тяньтянь. А как зовут тебя?';
const sgSyl=w=>w[1].split(' ').map(x=>({b:x.slice(0,-1),t:+x.slice(-1)}));
const sgPy=w=>w[1][0]==='#'?w[1].slice(1):sgSyl(w).map(s=>toned(s.b,s.t)).join('');
function sign(){const n=4;S.s4=S.s4||{ok:{},tries:{}};const A=S.s4;
 const ask=SG_TEXT.map((w,i)=>[w,i]).filter(([w])=>Array.isArray(w)&&w[1][0]!=='#');
 const firstOf={};ask.forEach(([w,i])=>{if(firstOf[w[0]]==null)firstOf[w[0]]=i;});
 const Q=Object.values(firstOf);// каждое слово спрашиваем один раз, повторы подписываются сами
 const textHTML=cur=>`<div class="sgt">${SG_TEXT.map((w,i)=>{if(!Array.isArray(w))return '';const pn=typeof SG_TEXT[i+1]==='string'?`<span class="sgp">${SG_TEXT[i+1]}</span>`:'';
   const fixed=w[1][0]==='#',known=fixed||A.ok[w[0]];
   if(!w[0])return `<span class="sgw fix nmo"><small class="py">&nbsp;</small><b class="sgnm">${esc(sgPy(w))}</b></span>${pn}`;
   return `<span class="sgw${i===cur?' cur':''}${fixed?' fix':''}"><small class="py">${known?(fixed?esc(sgPy(w)):pySent(sgSyl(w).map(s=>toned(s.b,s.t)).join(' '))):'&nbsp;'}</small><b class="zh">${w[0]}</b></span>${pn}`;}).join('').replace(/(<span class="sgw[^]*?<\/b><\/span>)(<span class="sgp">[^<]*<\/span>)?/g,'<span class="sgg">$1$2</span>')}</div>`;
 const next=()=>{const cur=Q.find(i=>!A.ok[SG_TEXT[i][0]]);
  if(cur==null)return end();
  const w=SG_TEXT[cur],sy=sgSyl(w);let answered=false;A.tries[w[0]]=A.tries[w[0]]||0;
  shell(n,{step:(Q.indexOf(cur)+1)+' / '+Q.length,sub:'',
   scene:textHTML(cur)+`<div id="pp" class="pp sgpp"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const P=sy.length>1?pyPad2($('#pp'),sy.length):pyPad($('#pp'),{neutral:true});const mn=$('#mn');fb(`Подпиши: <span class="zh">${w[0]}</span> — «${esc(w[2]||'')}»`,'');
  P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  
  mn.onclick=()=>{if(answered){const y=scrollY;next();if($('.sgt'))scrollTo(0,y);return;}const g=P.get();const tx=g.txt.replace(/\s/g,''),tns=sy.length>1?g.tones:[g.tone];
   const okT=tx===sy.map(s=>s.b).join(''),okN=tns.every((t,i)=>t===sy[i].t);
   if(okT&&okN){answered=true;A.ok[w[0]]=A.tries[w[0]]?2:1;keep();P.lock();P.show(sgPy(w));fb('Верно! <span class="zh">'+w[0]+'</span> — '+pyHTML(sgPy(w)),'ok');mn.textContent='Дальше';
    const y=scrollY;$('.sgt').outerHTML=textHTML(-1);scrollTo(0,y);return;}
   A.tries[w[0]]++;(A.got=A.got||{})[w[0]]=(A.got[w[0]]||[]).concat(g.txt+' '+tns.join(','));keep();
   const why=[];if(!okT)why.push(/[а-яё]/i.test(tx)?'печатай латинскими буквами':'буквы не те');if(!okN)why.push(sy.length>1?(sy.some(x=>x.t===0)?'тоны не те (второй слог тут нулевой тон)':sy.every(x=>x.t===3)?'тоны не те (пишем 3 + 3, хотя говорим 2 + 3)':'тоны не те'):'тон не тот');
   if(A.tries[w[0]]>=2){answered=true;A.ok[w[0]]=3;keep();P.lock();P.show(sgPy(w));fb(`Запомни: <span class="zh">${w[0]}</span> — ${pyHTML(sgPy(w))}`,'hint');mn.textContent='Дальше';
    const y=scrollY;$('.sgt').outerHTML=textHTML(-1);scrollTo(0,y);return;}
   P.clear();fb('Почти: '+why.join(', ')+'. Набери слово заново','hint');};};
 const end=()=>{const words=Q.map(i=>SG_TEXT[i]);const ok=words.filter(w=>A.ok[w[0]]===1).length;const miss=words.filter(w=>A.ok[w[0]]!==1).map(w=>w[0]+' '+sgPy(w));
  const res={score:ok,of:words.length,miss,ans:words.map(w=>[w[0],sgPy(w),A.ok[w[0]],((A.got||{})[w[0]]||[])])};S.s4=null;keep();
  finish(n,res,`<p>С первой попытки: ${ok} из ${words.length}.</p>${textHTML(-1).replace('class="sgt"','class="sgt sm"')}<div class="sgru">${esc(SG_RU)}</div>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);};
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
  clear:()=>{txt='';tones.fill(-1);draw();},onChange:null,show:py=>{const v=box.querySelector('#pyv');if(v)v.innerHTML=`<span class="py">${esc(py)}</span>`;}};
 draw();return api;}

const lvStars=(n,seed)=>{let a=seed,o=[];const rnd=()=>(a=(a*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)o.push(`${Math.round(rnd()*1400)}px ${Math.round(rnd()*1400)}px rgba(255,255,255,${(.45+rnd()*.55).toFixed(2)})`);return o.join(',');};
(()=>{const st=document.createElement('style');st.textContent=`.lvsky .s1{box-shadow:${lvStars(260,7)}}.lvsky .s2{box-shadow:${lvStars(110,99)}}.lvsky .s3{box-shadow:${lvStars(45,1234)}}`;document.head.appendChild(st);})();
const LVSKY='<div class="lvsky" aria-hidden="true"><i class="neb n1"></i><i class="neb n2"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i></div>';

const VOICE_IDX=AUDIO+'voice/index.json';

/* ================= 2. Разбей ракеты нужного тона — БЫСТРЫЕ (Дарья 11.12: «ракеты, только скорость быстрее») ================= */
// [иероглиф, пиньинь, тон, перевод]. 不 не берём: в 不是 он меняет тон. Нулевые (们 吗 么) не берём.
const RK=[['妈','mā',1,'мама'],['他','tā',1,'он'],['她','tā',1,'она'],['哥','gē',1,'старший брат (哥哥)'],
 ['什','shén',2,'что (什么)'],['名','míng',2,'имя (名字)'],['谁','shéi',2,'кто?'],
 ['你','nǐ',3,'ты'],['我','wǒ',3,'я'],['好','hǎo',3,'хорошо'],['小','xiǎo',3,'маленький (小美)'],['美','měi',3,'красивый (小美)'],['姐','jiě',3,'старшая сестра (姐姐)'],
 ['叫','jiào',4,'звать'],['爸','bà',4,'папа'],['是','shì',4,'являться'],['字','zì',4,'иероглиф (名字)'],['弟','dì',4,'младший брат (弟弟)'],['妹','mèi',4,'младшая сестра (妹妹)']];
const RK_ROUNDS=[4,1,3,2];// порядок раундов: какой тон разбиваем
const RK_NEED=5;// сколько ракет нужного тона разбить в раунде
const RKWORD={'什':'什么','名':'名字','字':'名字','哥':'哥哥','姐':'姐姐','弟':'弟弟','妹':'妹妹','美':'小美'};
const rocketSVG=(col,i)=>`<svg class="rks" viewBox="0 0 60 128" aria-hidden="true"><defs><linearGradient id="rkb${i}" x1="0" x2="1"><stop offset="0" stop-color="#C9CFE8"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#AEB6D6"/></linearGradient></defs>
 <path d="M30 4C44 18 48 40 48 62v30H12V62C12 40 16 18 30 4z" fill="url(#rkb${i})"/><path d="M30 4C38 12 42 22 44 30H16c2-8 6-18 14-26z" fill="${col}"/>
 <path d="M12 74L2 96v8l10-6zM48 74l10 22v8l-10-6z" fill="${col}"/><rect x="20" y="92" width="20" height="8" rx="2" fill="#6F78A0"/>
 <path class="rkf" d="M21 100q9 28 9 28t9-28z" fill="#FFB46B"/><path class="rkf2" d="M26 100q4 15 4 15t4-15z" fill="#FFF1C9"/></svg>`;
let RKSTOP=null;
function rockets(){const n=2;let r=0;const res={rounds:[],errs:0,missed:0};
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

/* ================= 1. d или j? → ji / jie / jiao с тоном (голос диктанта, один на всё задание) ================= */
// пары d / j: одна финаль и один тон, меняется только инициаль
const DJ=[['dī','低','jī','鸡'],['dí','敌','jí','急'],['dǐ','底','jǐ','挤'],['dì','地','jì','记'],['diē','爹','jiē','街'],['dié','碟','jié','洁'],['diāo','雕','jiāo','交'],['diào','掉','jiào','叫']];
const DJSYL=DJ.flatMap(([d,dc,j,jc])=>[{py:d,c:dc,f:'d'},{py:j,c:jc,f:'j'}]);
// j + i / ie / iao во всех тонах
const JF={i:['鸡','急','挤','记'],ie:['街','洁','姐','借'],iao:['交','嚼','脚','叫']};
const JSYL=[];Object.entries(JF).forEach(([f,cs])=>cs.forEach((c,t)=>JSYL.push({f,t:t+1,c,py:toned('j'+f,t+1)})));
const jpy=(f,t)=>toned('j'+f,t);
function dict(){const n=1;S.p1=S.p1||0;
 const step1=()=>ruleStep(n,{sub:'Вспомним правило. Нажми на каждый слог и послушай.',
   html:`<div class="dj15r"><div class="dj15c"><span class="py">d</span><p>как «<b>Д</b>» в «<b>Д</b>митрий»</p></div><div class="dj15c j"><span class="py">j</span><p>«<b>дзь</b>», как в «<b>Д</b>имочка»</p><small>проверочные слова: <b>Дима</b>, <b>дюшес</b></small></div></div>
    <div class="anc">${[['d',[0,4,6,3]],['j',[0,4,6,3]]].map(([f,ix])=>`<div class="sgb gf anb"><div class="anh"><span class="py">${f}</span></div>
     <div class="anx">${ix.map(i=>{const p=DJ[i];return `<button class="key sk gf" data-snd="${f==='d'?p[1]:p[3]}"><span class="py">${f==='d'?p[0]:p[2]}</span></button>`;}).join('')}</div></div>`).join('')}</div>`,
   need:8,btn:'Дальше: d или j?',play:(c,el)=>playDict(c,el),onGo:()=>{S.p1=1;keep();step2();}});
 let r2=null;
 const step2=()=>{const items=shuffle([...shuffle(DJSYL.filter(s=>s.f==='d')).slice(0,4),...shuffle(DJSYL.filter(s=>s.f==='j')).slice(0,4)]).map(s=>({...s,id:s.py,miss:s.py}));
  quiz(n,items,{cols:2,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="syl" id="sy">&nbsp;</div><div class="tk">d или j?</div>`,
   keys:()=>[{v:'d',cls:'dj15k',html:'<span class="py" style="font-size:34px">d</span><small>«Дмитрий»</small>'},{v:'j',cls:'dj15k',html:'<span class="py" style="font-size:34px">j</span><small>«Димочка»</small>'}],
   isRight:(it,x)=>x.v===it.f,
   okText:it=>{const sy=$('#sy');if(sy)sy.innerHTML=pyHTML(it.py);return `Да, это <b>${it.f}</b>: ${pyHTML(it.py)}`;},
   hint:it=>it.f==='j'?'Слышишь мягкое «дзь», как в «Димочка»? Послушай ещё раз':'Тут твёрдое «д», как в «Дмитрий». Послушай ещё раз',
   save:(s,o,m,a)=>{r2=[s,o,m,a];S.r1=r2;S.p1=2;keep();step3();}});};
 const step3=()=>{const pick=shuffle(JSYL).slice(0,8);
  const items=pick.map(s=>{const ot=shuffle([1,2,3,4].filter(t=>t!==s.t))[0];const of=shuffle(['i','ie','iao'].filter(f=>f!==s.f))[0];
   return {...s,id:s.py,miss:s.py,oth:[jpy(s.f,ot),jpy(of,s.t)]};});
  quiz(n,items,{cols:3,audio:(it,el)=>playDict(it.c,el),
   scene:it=>`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="tk">Какой слог ты слышишь? Смотри и на конец слога, и на тон</div>`,
   keys:it=>shuffle([it.py,...it.oth]).map(p=>({v:p,html:pyHTML(p).replace('class="py','style="font-size:30px" class="py')})),
   isRight:(it,x)=>x.v===it.py,
   okText:it=>`Да, это ${pyHTML(it.py)}`,
   hint:(it,x)=>{const g=plain(x.v),w=plain(it.py);return g!==w?(w==='jiao'?'Конец слога: слышишь «яо»? Послушай ещё раз':w==='jie'?'Конец слога: слышишь «иэ»? Послушай ещё раз':'Конец слога: просто i. Послушай ещё раз'):'Слог верный, а тон? Ровно (1), вверх (2), ямкой (3) или вниз (4)';},
   save:(s3,o3,m3,a3)=>{const [s2,o2,m2,a2]=r2||S.r1||[0,0,[],[]];S.p1=0;S.r1=null;keep();
    finish(n,{score:s2+s3,of:o2+o3,miss:[...m2,...m3],ans:[...a2.map(x=>['dj',...x]),...a3.map(x=>['jt',...x])]},sumMiss(s2+s3,o2+o3,[...m2,...m3].map(pyHTML)));}});};
 [step1,step1,step2,step3][S.p1===1?2:S.p1===2?3:0]();}

/* ================= 3. Тон за 3 секунды: карточка иероглифа → успей нажать тон (Дарья 11.12) =================
   20 карточек (все знакомые иероглифы с тоном 1–4). Верно — звук и следующая. Ошибся или не успел — показываем
   верный тон и пиньинь со звуком, карточка вернётся в конце (один раз). */
const T3_SEC=3, T3_N=20;
function tone3(){const n=3;
 const rule=()=>{shell(n,{step:'',sub:'Выскочит иероглиф — за <b>3 секунды</b> нажми его тон. Не успел или ошибся — покажу правильный тон, и этот иероглиф вернётся в конце.',
   scene:`<div class="t3rule">${[1,2,3,4].map(t=>`<div class="t3r"><span class="tsvw">${TSVG(t)}</span><b>${t} тон</b></div>`).join('')}</div>
    <div class="tk">${T3_N} карточек. Готов? Палец над кнопками!</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Старт</button>`});$('#mn').onclick=go;};
 let deck=[],k=0,score=0,late=0;const miss=[],ans=[],back=new Set();
 const go=()=>{const base=shuffle(RK);deck=base.concat(shuffle(RK).slice(0,Math.max(0,T3_N-base.length))).slice(0,T3_N).map(x=>({c:x,re:false}));
  // два одинаковых подряд не ставим
  for(let i=1;i<deck.length;i++)if(deck[i].c[0]===deck[i-1].c[0]){const j=(i+2)%deck.length;[deck[i],deck[j]]=[deck[j],deck[i]];}
  k=0;score=0;late=0;miss.length=0;ans.length=0;back.clear();frame();one();};
 const frame=()=>{shell(n,{step:'1 / '+deck.length,sub:'',
   scene:`<div class="t3card" id="tc"><span class="zh" id="tz"></span><small class="py" id="tpy">&nbsp;</small></div><div class="t3bar"><i id="tbar"></i></div>`,
   pult:`<div class="fb" id="fb"></div><div class="keys k4 t3k">${[1,2,3,4].map(t=>`<button class="key tkey" data-t="${t}" aria-label="${t}-й тон">${TSVG(t)}<small>${t} тон</small></button>`).join('')}</div>`});};
 // экран рисуем один раз, дальше меняем только карточку — страница не мигает и не прыгает
 const one=()=>{if(k>=deck.length)return end();if(!$('.t3k'))frame();const it=deck[k],c=it.c;let done=false;
  setCnt((k+1)+' / '+deck.length+(it.re?' · ещё раз':''));fb('','');
  const tc=$('#tc');tc.classList.toggle('pop',false);void tc.offsetWidth;tc.classList.add('pop');$('#tz').textContent=c[0];$('#tpy').innerHTML='&nbsp;';
  $$('.t3k .key').forEach(b=>{b.disabled=false;b.className='key tkey';});
  const bar=$('#tbar');bar.style.transition='none';bar.style.width='100%';void bar.offsetWidth;bar.style.transition=`width ${T3_SEC}s linear`;bar.style.width='0%';
  const show=(ok,why)=>{done=true;$$('.t3k .key').forEach(b=>{b.disabled=true;if(+b.dataset.t===c[2])b.classList.add(ok?'ok':'ans');});
   bar.style.width=getComputedStyle(bar).width;bar.style.transition='none';
   $('#tpy').innerHTML=pyHTML(c[1]);playWord(RKWORD[c[0]]||c[0]);
   if(ok){fb(`${pyHTML(c[1])} — ${c[2]} тон`,'ok');later(()=>{k++;one();},900);}
   else{fb(why,'hint');if(!it.re&&!back.has(c[0])){back.add(c[0]);deck.push({c,re:true});}
    later(()=>{k++;one();},1900);}};
  const tm=later(()=>{if(done)return;late++;if(!it.re){if(!miss.includes(c[0]))miss.push(c[0]);ans.push([c[0],c[2],'не успел',0]);}
   show(false,`Не успел! <span class="zh">${c[0]}</span> ${pyHTML(c[1])} — <b>${c[2]} тон</b>`);},T3_SEC*1000);
  $$('.t3k .key').forEach(b=>b.onclick=()=>{if(done)return;clearTimeout(tm);const t=+b.dataset.t;
   if(t===c[2]){if(!it.re){score++;ans.push([c[0],c[2],t,1]);}show(true);}
   else{b.classList.add('bad');if(!it.re){if(!miss.includes(c[0]))miss.push(c[0]);ans.push([c[0],c[2],t,0]);}
    show(false,`<span class="zh">${c[0]}</span> ${pyHTML(c[1])} — это <b>${c[2]} тон</b>, а не ${t}`);}});};
 const end=()=>{const of=T3_N;
  finish(n,{score,of,late,miss,ans},`<p>Верно за 3 секунды: ${score} из ${of}.${late?` Не успел(а): ${late}.`:''}</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x"><span class="zh">${m}</span> ${pyHTML(RK.find(x=>x[0]===m)[1])}</span>`).join('')}</div>`:''}`);};
 rule();}
addEventListener('keydown',e=>{if(!$('.t3k')||!/^[1-4]$/.test(e.key))return;const b=$$('.t3k .key')[+e.key-1];if(b&&!b.disabled){e.preventDefault();e.stopImmediatePropagation();b.click();}},true);

const GIRL=t=>tryURL(AUDIO+'girl/'+code(String(t).replace(/[^㐀-鿿]/g,''))+'.mp3');
/* ================= 5. Кто это? Спроси голосом (Дарья 11.12): ребёнок САМ задаёт вопросы 小美 про её альбом =================
   Распознавание речи браузера (zh-CN) + pinyin-pro.js рядом со страницей; ответы 小美 — детский голос (audio/girl/).
   Имена родных 小美 — только пиньинем (иероглифы имён не проходили), в звуке — целиком. */
const SIBQ=[['gege','他','哥哥','gēge','ge1 ge0','старший брат','大龙','Dàlóng'],['jiejie','她','姐姐','jiějie','jie3 jie0','старшая сестра','娜娜','Nàna'],
 ['didi','他','弟弟','dìdi','di4 di0','младший брат','东东','Dōngdong'],['meimei','她','妹妹','mèimei','mei4 mei0','младшая сестра','甜甜','Tiántian']];
const TLK=[
 {kid:[['你好','ni3 hao3'],['你','ni3'],['叫','jiao4'],['什么','shen2 me0'],['名字','ming2 zi0']],zh:'你好！你叫什么名字？',py:'Nǐ hǎo! Nǐ jiào shénme míngzi?',ru:'Поздоровайся и спроси, как её зовут',photo:'xiaomei'},
 {ai:'你好！我叫小美。',py:'Nǐ hǎo! Wǒ jiào Xiǎo Měi.',ru:'Привет! Меня зовут Сяо Мэй.'}];
SIBQ.forEach(([k,ta,w,wpy,wsy,wru,nhz,npy])=>{const he=ta==='他';
 TLK.push({kid:[[ta,'ta1'],['是','shi4'],['谁','shei2']],zh:ta+'是谁？',py:'Tā shì shéi?',ru:`Спроси, кто ${he?'он':'она'} на фото`,photo:k});
 TLK.push({ai:ta+'是我'+w+'。',py:`Tā shì wǒ ${wpy}.`,ru:`${he?'Он':'Она'} мой${he?'':'я'} ${wru}.`,show:k});
 TLK.push({kid:[[ta,'ta1'],['叫','jiao4'],['什么','shen2 me0'],['名字','ming2 zi0']],zh:ta+'叫什么名字？',py:'Tā jiào shénme míngzi?',ru:`Спроси, как ${he?'его':'её'} зовут`,photo:k});
 TLK.push({ai:ta+'叫'+nhz+'。',txt:ta+'叫 '+npy+'。',py:`Tā jiào ${npy}.`,ru:`${he?'Его':'Её'} зовут ${({Dàlóng:'Далун',Nàna:'Нана',Dōngdong:'Дундун',Tiántian:'Тяньтянь'})[npy]}.`,show:k});});
TLK.push({ai:'太好了！再见！',py:'Tài hǎo le! Zàijiàn!',ru:'Отлично! Пока!'});
const TLK_ALB={xiaomei:'img/f-xiaomei.webp',gege:'img/f-gege.webp',jiejie:'img/f-jiejie.webp',didi:'img/f-didi.webp',meimei:'img/f-meimei.webp'};
const TNAME={1:'1-й',2:'2-й',3:'3-й',4:'4-й'};
const THOW={1:'начни выше и держи голос ровно, на одной высокой ноте',2:'веди голос снизу вверх, как будто удивлённо переспрашиваешь «да?»',3:'опусти голос низко, в «ямку»',4:'начни высоко и резко брось голос вниз, как команду'};
let PYLIB=null;
function pyLib(){if(PYLIB)return PYLIB;PYLIB=new Promise(res=>{if(window.pinyinPro)return res(window.pinyinPro);const s=document.createElement('script');s.src='pinyin-pro.js';s.onload=()=>res(window.pinyinPro||null);s.onerror=()=>res(null);document.head.appendChild(s);});return PYLIB;}
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
// разбор: [{b:'ma',t:1,w:номер слова,s:номер слога}] и '*' — любое (имя)
function tlkSpec(kid){const out=[];kid.forEach((W,w)=>{if(W==='*'){out.push({any:1,w});return;}W[1].split(' ').forEach((sy,s)=>{const m=/^([a-zü]+)(\d)$/.exec(sy);out.push({b:m[1],t:+m[2],w,s});});});return out;}
const tlkNorm=b=>b==='shui'?'shei':b.replace(/v/g,'ü');
function tlkSyl(lib,text){const zh=String(text).replace(/[，。！？、,.!?\s]/g,'');if(!zh)return [];
 return lib.pinyin(zh,{toneType:'num',type:'array',v:false}).map(x=>{const m=/^([a-zü]+)(\d?)$/i.exec(x);return m?{b:tlkNorm(m[1].toLowerCase()),t:+(m[2]||0)}:{b:x.toLowerCase(),t:-1};});}
// сверка одной версии распознавания с ожидаемой фразой
function tlkCheck(spec,got){let j=0;const miss=[],tone=[];
 for(let i=0;i<spec.length;i++){const e=spec[i];
  if(e.any){const nx=spec.slice(i+1).find(x=>!x.any);let k=j;if(nx){while(k<got.length&&got[k].b!==nx.b)k++;}else k=got.length;if(k-j<1)miss.push(e);j=k;continue;}
  let k=j;while(k<got.length&&got[k].b!==e.b)k++;
  if(k>=got.length){miss.push(e);continue;}
  const g=got[k].t;if(e.t&&g&&g!==e.t&&!(e.t===3&&g===2)&&e.b!=='bu'&&g>0)tone.push({e,g});j=k+1;}
 return {miss,tone,cost:miss.length*10+tone.length};}
function ask(){const n=5;let hintN=0;let k=0,score=0,heard=0,noMic=false;const ans=[],miss=[],log=[];
 const bub=(who,html)=>{log.push(`<div class="tb ${who}">${who==='ai'?'<img class="tav" src="img/f-xiaomei.webp" alt="">':''}<div class="tbx">${html}</div></div>`);};
 const draw=(say,pultHTML)=>{const keepY=$('.tlk')?scrollY:null;shell(n,{step:(k+1<=TLK.length?Math.min(k+1,TLK.length):TLK.length)+' / '+TLK.length,sub:'Спроси 小美 про её альбом! Нажми на микрофон и задай вопрос по-китайски — она ответит голосом. Забыл, как сказать, — нажми «Подсказка».',
   scene:`<div class="tlk" id="tlk">${log.join('')}</div>${say||''}`,pult:pultHTML});
  if(keepY!=null)scrollTo(0,keepY);// страница не прыгает: остаёмся там же, где ребёнок нажимал
  const t=$('#tlk');if(t)t.scrollTop=t.scrollHeight;
  $$('.tlk .trp').forEach(b=>b.onclick=()=>GIRL(TLK[+b.dataset.i].ai));};
 const aiHTML=(L,i)=>`${L.ai?`<span class="zh">${esc(L.txt||L.ai)}</span>`:''}${L.py?`<small class="py">${pySent(L.py)}</small>`:''}<small class="tru">${esc(L.ru)}</small>${(L.photo||L.show)?`<img class="tph" src="${TLK_ALB[L.photo||L.show]}" alt="фото">`:''}${L.ai?`<button class="trp" data-i="${i}" aria-label="Послушать ещё раз">${IC.snd}</button>`:''}`;
 const next=()=>{if(k>=TLK.length)return end();const L=TLK[k];
  if(!L.kid){bub('ai',aiHTML(L,k));draw(`<div class="tsay tsw"><small>Сейчас говорит 小美</small><b>🎧 Слушай</b><span class="py">Послушай и нажми «Дальше»</span><small class="tru">Повторить фразу — кнопка 🔊 у её сообщения</small></div>`,`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Слушай 小美…</button>`);
   const go=()=>{const mn=$('#mn');if(!mn)return;mn.disabled=false;mn.textContent=k+1<TLK.length?'Дальше':'Готово';mn.onclick=()=>{k++;next();};
    if(TLK[k+1]&&TLK[k+1].kid&&!TLK[k+1].ai){k++;next();}};
   if(L.ai){const kk=k;GIRL(L.ai).then(()=>{if(k===kk)later(go,250);});later(()=>{if(k===kk&&$('#mn')&&$('#mn').disabled)go();},9000);}else later(go,600);
   return;}
  kidTurn(L);};
 const kidTurn=L=>{let tries=0,solved=false,listening=false;const spec=tlkSpec(L.kid);
  let hl=0;const sayBox=()=>`<div class="tsay ask">${L.photo?`<img class="tph" src="${TLK_ALB[L.photo]}" alt="фото">`:''}<div><small>Твоя очередь:</small><b class="aru">${esc(L.ru)}</b>${hl>=1?`<b class="zh">${esc(L.zh)}</b>`:''}${hl>=2?`<span class="py">${pySent(L.py)}</span>`:''}${hl<2?`<button class="quiet ahint" id="ah">💡 Подсказка${hl?': пиньинь':''}</button>`:''}</div></div>`;
  draw(sayBox(),`<div class="fb" id="fb"></div><button class="main tmic" id="mic">${IC.mic||'🎙️'} Нажми и скажи</button><button class="quiet" id="sk" hidden>Пропустить эту фразу</button>`);
  const hookH=()=>{const h=$('#ah');if(h)h.onclick=()=>{hl++;hintN++;if(!L.hn)L.hn=0;L.hn++;const t=$('.tsay.ask');if(t){t.outerHTML=sayBox();hookH();}};};hookH();
  if(!SRC||noMic){noMicMode();return;}
  const mic=$('#mic'),sk=$('#sk');
  sk.onclick=()=>{if(solved)return;solved=true;ans.push([L.zh,'пропущено',false,'']);if(!miss.includes(L.zh))miss.push(L.zh);bub('me',`<span class="zh">${esc(L.zh)}</span><small class="tru">пропущено</small>`);k++;next();};
  const fail=(h)=>{tries++;if(tries===1){ans.push([L.zh,h.got||'—',false,h.txt]);if(!miss.includes(L.zh))miss.push(L.zh);}fb(h.txt,'hint');shake($('.tsay'));mic.disabled=false;mic.classList.remove('on');mic.innerHTML=(IC.mic||'🎙️')+' Скажи ещё раз';if(tries>=2)sk.hidden=false;};
  mic.onclick=async()=>{if(solved||listening)return;listening=true;mic.disabled=true;mic.classList.add('on');mic.innerHTML='Слушаю… говори';fb('','');
   const lib=await pyLib();let r;try{r=new SRC();}catch(e){noMic=true;noMicMode();return;}
   r.lang='zh-CN';r.interimResults=false;r.maxAlternatives=5;r.continuous=false;let got=null,err='';
   r.onresult=e=>{const res=e.results[0];got=[];for(let i=0;i<res.length;i++)got.push(res[i].transcript);};
   r.onerror=e=>{err=e.error||'error';};
   r.onend=()=>{listening=false;if(solved)return;
    if(err==='not-allowed'||err==='service-not-allowed'){fail({txt:'Микрофон не разрешён. Разреши доступ к микрофону (значок в адресной строке) и нажми ещё раз.'});return;}
    if(err==='network'||err==='audio-capture'){noMic=true;fb('Распознавание речи сейчас не отвечает. Скажи фразу вслух и нажми «Я сказал(а)».','hint');noMicMode(true);return;}
    if(!got||!got.length||!lib){fail({txt:lib?'Я тебя не услышала. Нажми и говори погромче, ближе к микрофону.':'Не загрузилась проверка. Нажми ещё раз.'});return;}
    let best=null;got.forEach(t=>{const c=tlkCheck(spec,tlkSyl(lib,t));c.text=t;if(!best||c.cost<best.cost)best=c;});
    heard++;
    if(best.miss.length){const m=best.miss[0];const W=L.kid[m.w];
     fail({got:best.text,txt:W==='*'?`Я услышала «${esc(best.text)}». После <span class="zh">${esc(L.zh.replace(' …',''))}</span> скажи имя.`:`Я услышала «<span class="zh">${esc(best.text)}</span>», но не поняла слово <span class="zh">${W[0]}</span> (${esc(W[1].split(' ').map(x=>toned(x.replace(/\d/,''),+x.slice(-1))).join(''))}). Скажи всю фразу ещё раз, чётко.`});return;}
    solved=true;if(!tries)score++;
    const th=best.tone.map(x=>{const W=L.kid[x.e.w];const sy=toned(x.e.b,x.e.t);return `В слове <span class="zh">${W[0]}</span> слог <b>${esc(sy)}</b> прозвучал как ${TNAME[x.g]} тон. Нужен ${TNAME[x.e.t]}: ${THOW[x.e.t]}.`;});
    if(!tries)ans.push([L.zh,best.text,true,th.join(' ')]);else if(th.length)ans[ans.length-1][3]+=' · потом: '+th.join(' ');
    bub('me',`<span class="zh">${esc(best.text)}</span>`);
    const t=$('#tlk');if(t){t.insertAdjacentHTML('beforeend',log[log.length-1]);t.scrollTop=t.scrollHeight;}
    fb(th.length?'Поняла тебя! '+th.join(' '):'Поняла тебя! Молодец, всё чётко.',th.length?'tone':'ok');
    mic.disabled=false;mic.classList.remove('on');mic.innerHTML=k+1<TLK.length?'Дальше':'Готово';mic.onclick=()=>{k++;next();};
    sk.hidden=true;};
   try{r.start();}catch(e){listening=false;noMic=true;noMicMode();}};
  const noMicMode=(keepMsg)=>{const mic=$('#mic');if(!keepMsg)fb('Здесь браузер не умеет слушать речь (лучше открыть в Chrome или Edge). Скажи фразу вслух и нажми «Я сказал(а)».','hint');
   mic.disabled=false;mic.classList.remove('on');mic.innerHTML='Я сказал(а) вслух';mic.onclick=()=>{if(solved)return;solved=true;ans.push([L.zh,'без микрофона',false,'']);bub('me',`<span class="zh">${esc(L.zh)}</span><small class="tru">сказал(а) вслух</small>`);k++;next();};};};
 const end=()=>{const of=TLK.filter(x=>x.kid).length;
  finish(n,{score,of,miss,ans,mic:!noMic,hints:hintN},`<p>小美 поняла с первой попытки: ${score} из ${of} вопросов.${hintN?` Подсказок: ${hintN}.`:''}</p>${noMic?'<p>Микрофон не работал — фразы сказаны вслух без проверки.</p>':''}${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${esc(m)}</span>`).join('')}</div>`:''}`);};
 next();}


/* ================= 6. Переведи и напиши пальцем (самое трудное, Дарья 11.12) =================
   Русская фраза → ребёнок пишет иероглифы по одному пальцем (HanziWriter quiz, без контура).
   Подсказки ступеньками: 1) пиньинь всей фразы; 2) к текущему иероглифу: пиньинь и смысл + первая черта;
   3) контур иероглифа — обвести. В кабинет уходит, сколько подсказок взял и где ошибался. */
const TR=[
 {ru:'Кто она?',zh:'她是谁？',py:'Tā shì shéi?'},
 {ru:'Он мой старший брат.',zh:'他是我哥哥。',py:'Tā shì wǒ gēge.'},
 {ru:'Как её зовут?',zh:'她叫什么名字？',py:'Tā jiào shénme míngzi?'},
 {ru:'Она твоя старшая сестра?',zh:'她是你姐姐吗？',py:'Tā shì nǐ jiějie ma?'},
 {ru:'Мою младшую сестру зовут Сяо Мэй.',zh:'我妹妹叫小美。',py:'Wǒ mèimei jiào Xiǎo Měi.'},
 {ru:'Он твой младший брат?',zh:'他是你弟弟吗？',py:'Tā shì nǐ dìdi ma?'}];
const TRC={'他':['tā','он'],'她':['tā','она'],'是':['shì','являться'],'谁':['shéi','кто?'],'我':['wǒ','я'],'你':['nǐ','ты'],'哥':['gē','哥哥 — старший брат'],
 '姐':['jiě','姐姐 — старшая сестра'],'弟':['dì','弟弟 — младший брат'],'妹':['mèi','妹妹 — младшая сестра'],'叫':['jiào','звать'],'什':['shén','什么 — что? какой?'],
 '么':['me','什么 — что? какой?'],'名':['míng','名字 — имя'],'字':['zi','名字 — имя'],'吗':['ma','вопрос «да или нет?»'],'小':['xiǎo','小美 — Сяо Мэй'],'美':['měi','小美 — Сяо Мэй']};
const trHz=z=>[...z].filter(c=>/[㐀-鿿]/.test(c));
function trans(){const n=6;S.tr6=S.tr6||{i:0,c:0,log:[],py:0};const A=S.tr6;
 const step=()=>{if(A.i>=TR.length)return end();
  const T=TR[A.i],H=trHz(T.zh);if(A.c>=H.length){A.i++;A.c=0;A.py=0;keep();return sentDone(T);}
  const ch=H[A.c];let hl=0,mist=0,done=false;
  const cells=H.map((c,j)=>`<span class="trc${j<A.c?' ok':j===A.c?' cur':''}">${j<A.c?c:''}</span>`).join('');
  shell(n,{step:'фраза '+(A.i+1)+' / '+TR.length+' · знак '+(A.c+1)+' / '+H.length,sub:'Напиши фразу по-китайски пальцем, по одному знаку. Не помнишь — подсказка.',
   scene:`<div class="trq"><b>«${esc(T.ru)}»</b>${A.py?`<span class="py">${pySent(T.py)}</span>`:''}<div class="trcs">${cells}<span class="trpu">${T.zh.slice(-1)}</span></div></div>
    <div class="trh" id="trh"></div>
    <div class="wbox trwb" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="trbt">${A.py?'':'<button class="quiet" id="h0">💡 Пиньинь фразы</button>'}<button class="quiet" id="h1">💡 Подсказка к знаку</button></div><button class="main" id="mn" disabled>Дальше</button>`});
  const box=$('#hw'),mn=$('#mn');
  const go=()=>{A.c++;keep();const y=scrollY;step();scrollTo(0,y);};
  const logIt=how=>{A.log.push([A.i,ch,mist,hl,how]);keep();};
  if(!window.HanziWriter||!HZDATA[ch]){fb('Напиши <span class="zh">'+ch+'</span> на листочке','hint');mn.disabled=false;mn.onclick=()=>{logIt('лист');go();};return;}
  const sz=box.clientWidth||260;
  const hw=HanziWriter.create(box,ch,hwOpts(sz,{showOutline:false}));
  const quiz=()=>hw.quiz({showHintAfterMisses:hl>=2?1:3,highlightOnComplete:true,
   onMistake:()=>{if(!box.isConnected||done)return;mist++;fb(mist>=3&&hl<2?'Не та черта. Возьми подсказку, если не помнишь знак':'Не та черта — попробуй ещё','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!done)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||done)return;done=true;logIt('написал');
    $('.trc.cur').textContent=ch;$('.trc.cur').classList.add('ok');
    fb((mist||hl?'Готово: ':'Отлично! ')+'<span class="zh">'+ch+'</span> '+pyHTML(TRC[ch]?TRC[ch][0]:''),mist||hl?'hint':'ok');
    const b=$('#h1');if(b)b.disabled=true;mn.disabled=false;mn.onclick=go;later(()=>{if($('#hw')===box)go();},1100);}});
  quiz();
  const h0=$('#h0');if(h0)h0.onclick=()=>{A.py=1;keep();h0.remove();$('.trq b').insertAdjacentHTML('afterend',`<span class="py">${pySent(T.py)}</span>`);};
  $('#h1').onclick=()=>{if(done)return;hl++;const I=TRC[ch]||['',''];
   if(hl===1){$('#trh').innerHTML=`<span>Этот знак: ${pyHTML(I[0])} — ${esc(I[1])}</span>`;$('#h1').textContent='💡 Покажи контур';fb('Смотри: первая черта подсвечена','hint');try{hw.cancelQuiz();}catch(e){}quiz();setTimeout(()=>{try{hw.highlightStroke(0)}catch(e){}},200);}
   else{$('#h1').remove();try{hw.cancelQuiz();}catch(e){}hw.showOutline();fb('Обведи по контуру','hint');quiz();}};};
 const sentDone=T=>{const L=A.log.filter(x=>x[0]===A.i-1);const ok=L.every(x=>!x[2]&&!x[3]);
  shell(n,{step:'фраза '+A.i+' / '+TR.length+' готова',sub:'',
   scene:`<div class="trq done"><b class="zh">${esc(T.zh)}</b><span class="py">${pySent(T.py)}</span><small>«${esc(T.ru)}»</small>${lsnBtn(T.zh,'Прослушать фразу')}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${A.i<TR.length?'Следующая фраза':'Готово'}</button>`});
  fb(ok?'Вся фраза без подсказок и ошибок!':'Фраза написана!','ok');later(()=>playPhrase(T.zh),300);$('#mn').onclick=step;};
 const end=()=>{const L=A.log;const clean=TR.map((_,i)=>L.filter(x=>x[0]===i).every(x=>!x[2]&&!x[3])).filter(Boolean).length;
  const hints=L.reduce((a,x)=>a+x[3],0),errs=L.reduce((a,x)=>a+x[2],0);
  const miss=[...new Set(L.filter(x=>x[3]>=2||x[2]>=3).map(x=>x[1]))];
  const res={score:clean,of:TR.length,hints,errs,miss,log:L};S.tr6=null;keep();
  finish(n,res,`<p>Все ${TR.length} фраз переведены и написаны! Без подсказок и ошибок: ${clean} из ${TR.length}.</p>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.join(' ')}</span></p>`:''}`);};
 step();}

/* ================= 4. Лесенка 8 фаз: 什么 и 名字 (как «Тренировка: 8 фаз» в «Тренировке лексики и иероглифики») =================
   Верно — слово поднимается на ступеньку. Ошибка — остаётся и спросим ещё раз в следующем круге (не откатываем).
   Ступеньки 7–8 открываются, когда все слова прошли 1–6. Звук — диктор (синтез) целым словом, записи Дарьи тут не звучат. */
const LW=[
 {c:'谁',py:'shéi',syl:['shei'],tn:[2],ru:'кто?',q:'кто?',acc:['кто','who']},
 {c:'哥哥',py:'gēge',syl:['ge','ge'],tn:[1,0],ru:'старший брат',q:'старший брат',acc:['старш брат','брат старш']},
 {c:'姐姐',py:'jiějie',syl:['jie','jie'],tn:[3,0],ru:'старшая сестра',q:'старшая сестра',acc:['старш сестр','сестр старш']},
 {c:'弟弟',py:'dìdi',syl:['di','di'],tn:[4,0],ru:'младший брат',q:'младший брат',acc:['младш брат','брат младш']},
 {c:'妹妹',py:'mèimei',syl:['mei','mei'],tn:[4,0],ru:'младшая сестра',q:'младшая сестра',acc:['младш сестр','сестр младш']}];
const LLOOK={'谁':['他','她','是'],'哥哥':['姐姐','弟弟','爸爸'],'姐姐':['妹妹','哥哥','妈妈'],'弟弟':['哥哥','妹妹','爸爸'],'妹妹':['姐姐','弟弟','妈妈']};
const LPH=[null,'Пиньинь → выбери перевод','Пиньинь → напиши перевод','Перевод → напиши пиньинь и тоны','Пиньинь → выбери иероглифы',
 'Слушай → выбери перевод','Слушай → напиши перевод','Перевод → выбери иероглифы','Перевод → напиши иероглифы по памяти'];
const normW=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я\s-]/g,' ').split(/[\s-]+/).filter(Boolean);
const accW=(w,v)=>{const ws=normW(v);return w.acc.some(a=>a.split(' ').every(p=>ws.some(x=>p.length<=2?x===p:x.startsWith(p))));};
const lS=()=>{S.l12=S.l12||{ph:{},log:[],n:0,ok:0};LW.forEach(w=>{if(!S.l12.ph[w.c])S.l12.ph[w.c]=1;});return S.l12;};
const lOpen7=()=>LW.every(w=>lS().ph[w.c]>=7);
const lDone=()=>LW.every(w=>lS().ph[w.c]>=9);
const lPct=()=>Math.round(LW.reduce((a,w)=>a+Math.min(lS().ph[w.c],9)-1,0)*100/(LW.length*8));
function ladHTML(cur){const L=lS();
 return `<div class="lad3" aria-label="Лесенка">${LW.map(w=>{const p=Math.min(L.ph[w.c],9);
  return `<div class="ldr${w.c===cur?' cur':''}"><span class="zh">${w.c}</span><div class="ldst">${[1,2,3,4,5,6,7,8].map(i=>`<i class="${i<p?'ok':i===p?'now':''}${i===7?' gap':''}"></i>`).join('')}</div><em>${p>8?'✓':p+'/8'}</em></div>`;}).join('')}</div>`;}
function lad(){const n=7;const L=lS();
 if(lDone())return lEnd();
 shell(n,{step:lPct()+'%',sub:'Новые слова <b>谁 哥哥 姐姐 弟弟 妹妹</b>: восемь ступенек. Верно — слово поднимается на ступеньку. Ошибся — спросим ещё раз, пока не запомнишь.',
  scene:`${ladHTML()}<div class="ldleg">${[1,2,3,4,5,6,7,8].map(i=>`<span><b>${i}</b> ${LPH[i]}</span>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Начать'}</button>`});
 $('#mn').onclick=()=>lRound();}
function lRound(){const L=lS();
 const Q=shuffle(LW.filter(w=>{const p=L.ph[w.c];return p<=6||(p<=8&&lOpen7());}));
 if(!Q.length)return lDone()?lEnd():lad();
 let k=0;const next=()=>{if(lDone())return lEnd();if(k>=Q.length)return lRound();const w=Q[k++];lAsk(w,L.ph[w.c],ok=>{L.n++;if(ok){L.ok++;if(L.ph[w.c]<9)L.ph[w.c]++;}
   L.log.push([w.c,L.ph[w.c]-(ok?1:0),ok?1:0]);keep();send('t7p',{pct:lPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
function lAsk(w,p,done){const n=7;let answered=false;window.__lw=w.c;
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
function lEnd(){const n=7,L=lS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 const first=L.n?Math.round(L.ok*100/L.n):100;
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log,ph:L.ph},`<p>Все слова на вершине лесенки! Ответов: ${L.n}, верно: ${L.ok} (${first}%).</p>${miss.length?`<p>Ошибался(ась) на этих словах — можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}<button class="quiet" id="lagain">Пройти лесенку ещё раз</button>`);
 const a=$('#lagain');if(a)a.onclick=()=>{S.l12=null;keep();lad();};}


/* ================= 8. Мемори (по желанию) ================= */
const MEM=[['谁','кто?'],['哥哥','старший брат'],['姐姐','старшая сестра'],['弟弟','младший брат'],['妹妹','младшая сестра'],['妈妈','мама'],['爸爸','папа'],['他','он'],['她','она'],['是','являться · да'],['什么','что? какой?'],['名字','имя']];
function memo(){const n=8,L=MEM,NP=L.length;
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


/* ================= 9. Маджонг ключей (по желанию): 讠 隹 女 且 未 弓 ================= */
// пара = две свободные кости с одним ключом. Кость — сам ключ или иероглиф, где этот ключ выделен цветом.
const MJK=[['讠','речь'],['隹','короткохвостая птица'],['女','женщина'],['且','подставка'],['未','ещё не'],['弓','лук']];
const MJKN=Object.fromEntries(MJK);
// [иероглиф, ключ, черты ключа] — только наши иероглифы
const MJT={'讠':[['讠',null],['谁',[0,1]]],'隹':[['隹',null],['谁',[2,3,4,5,6,7,8,9]]],'女':[['女',null],['姐',[0,1,2]],['妹',[0,1,2]],['妈',[0,1,2]],['她',[0,1,2]]],
 '且':[['且',null],['姐',[3,4,5,6,7]]],'未':[['未',null],['妹',[3,4,5,6,7]]],'弓':[['弓',null],['弟',[2,3,4]]]};
const MJI={'谁':['shéi','кто?'],'姐':['jiě','старшая сестра'],'妹':['mèi','младшая сестра'],'弟':['dì','младший брат'],'妈':['mā','мама'],'她':['tā','она']};
const MJ_ROUNDS=[{rads:['讠','隹','女','且','未','弓'],color:true},{rads:['讠','隹','女','且','未','弓'],color:false}];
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
function mahjong(){const n=9;S.m13=S.m13||{r:0,hints:0,mixes:0,errs:0,secs:0};const M=S.m13;
 const rule=()=>{shell(n,{step:'правила',sub:'Пасьянс <b>маджонг</b> из ключей новых иероглифов. Правила короткие:',
   scene:`<div class="mjr"><div class="mjk">${MJK.map(([k,nm])=>`<span><b class="zh">${k}</b><small>${esc(nm)}</small></span>`).join('')}</div><ol>
    <li><b>Пара</b> — две кости с <b>одним ключом</b>: ключ <span class="zh kc">女</span> и <span class="zh">姐</span>, где он живёт.</li>
    <li>В <span class="zh">谁</span> два ключа: 讠 и 隹. Смотри, какой <b>выделен цветом</b>.</li>
    <li>Бери только <b>свободную</b> кость: сверху пусто и открыт бок. Зажатые темнее.</li>
    <li>Застрял — «Подсказка» или «Перемешать».</li></ol>
    <div class="mjdemo" id="dm"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть: раунд ${M.r+1} из ${MJ_ROUNDS.length}</button>`});
  const dm=$('#dm');const demo=[[{c:'女'},0,0,0,1,MJ_COLS[2]],[{c:'弟',s:[2,3,4]},1,0,0,0,MJ_COLS[3]],[{c:'姐',s:[0,1,2]},2,0,0,1,MJ_COLS[2]],[{c:'谁',s:[0,1]},1,0,1,1,MJ_COLS[1]]];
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
   const NP={'女':4,'讠':3,'隹':3,'且':2,'未':2,'弓':2};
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
   const r={score:MJ_ROUNDS.length,of:MJ_ROUNDS.length,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs};S.m13=null;keep();
   finish(n,r,`<p>Оба раунда пройдены! Время: ${fmt(r.secs)} · подсказки: ${r.hints} · перемешивания: ${r.mixes} · неверные пары: ${r.errs}.</p><div class="chips">${MJK.map(([k,nm])=>`<span><span class="zh">${k}</span> ${esc(nm)}</span>`).join('')}</div>`);}
  MJ=()=>{alive=false;clearInterval(tick);};window.__mj=()=>tiles.filter(t=>t.alive).map(t=>({c:t.item.c,r:t.item.r,x:t.x,y:t.y,z:t.z,free:t.free,id:t.id}));
  deal();};
 if(M.r>0)play();else rule();}



/* ================= список, старт, итоги ================= */
const MAIN=[...Array(NALL).keys()].map(i=>i+1).filter(i=>!TASKS[i].opt),OPT=[...Array(NALL).keys()].map(i=>i+1).filter(i=>TASKS[i].opt);
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>ДЗ 15 · 姐姐 и 叫</h2>
  <p class="lead">Сначала звуки d и j, потом разгон на скорость, повторение альбома 小美 и в конце самое трудное — перевод. Делай по номерам.</p>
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
  <h2 class="opth">По желанию</h2><p class="lead">Эти игры — дополнительно, если хочется ещё потренироваться.</p>
  <div class="olist">${OPT.map(n=>tileHTML(n,first)).join('')}</div>
  <div class="foot"><button class="main" id="go">${first?'Задание '+first+': '+esc(TASKS[first].t)+' →':'🏁 Мои итоги'}</button>${first?'<button class="quiet" id="rs">🏁 Мои итоги</button>':''}</div></div></div>`;
 $$('.tile').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());topOn();
 $('#go').onclick=()=>first?TASKS[first].run():results();if($('#rs'))$('#rs').onclick=results;}
function results(){clearTimers();stopGame();const D=MAIN.filter(i=>S.done[i]),X=MAIN.filter(i=>!S.done[i]),OD=OPT.filter(i=>S.done[i]);send('itogi',{done:D.length,of:NT,left:X,opt:OD});
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}${y&&r&&r.of>1?`<small>верно: ${r.score} из ${r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  ${X.length?`<div class="left"><h3>Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  <h3>По желанию</h3><div class="rl">${OPT.map(i=>`<div class="ri ${S.done[i]?'y':'o'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}</span>${S.done[i]?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Играть →</button>`}</div>`).join('')}</div>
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

