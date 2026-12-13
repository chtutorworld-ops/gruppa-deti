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
