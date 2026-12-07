/* ---------- данные ---------- */
const TASKS=[null,
 {t:'Поймай иероглиф',s:'Вспоминаем слова: карточки едут, лови нужную. Все наши иероглифы',run:()=>catchGame()},
 {t:'Собери комплект карточек',s:'Иероглиф + пиньинь + перевод: 什 么 名 字 吗 是 不 妈 爸',run:()=>kit()},
 {t:'Расставь тоны',s:'Диалог 小美 пиньинем без тонов — поставь тоны сам',run:()=>tones()},
 {t:'Разговор с 小美',s:'小美 говорит голосом, ты отвечаешь в микрофон и спрашиваешь её про маму и папу',run:()=>talk()},
 {t:'Пропись: 谁 哥 姐 弟 妹',s:'Смотри, обведи 2 раза и напиши по памяти',run:()=>propis()},
 {t:'Семейный альбом',s:'Кто на фото у 小美? Подпиши фото, а потом найди фото по фразе',run:()=>album()},
 {t:'Собери фразу',s:'他是谁？ 他是我哥哥。 你妹妹叫什么名字？ — из плиток',run:()=>sq()},
 {t:'Мемори (запасная игра)',s:'Найди пары: иероглиф + перевод. И новые слова семьи',run:()=>memo()}];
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
/* ================= 4. Разговор с 小美: ребёнок говорит в микрофон, распознавание речи браузера (zh-CN) =================
   Реплики 小美 — детский голос из урока 6 (audio/girl/). Ответ ребёнка сверяем по слогам пиньиня (pinyin-pro.js рядом со страницей):
   слово не услышано → просим сказать ещё раз; слово понято, но тон звучит как другой → подсказываем, как сказать (фраза засчитана). */
const GIRL=t=>tryURL(AUDIO+'girl/'+code(String(t).replace(/[^㐀-鿿]/g,''))+'.mp3');
const TLK=[
 {ai:'你好！我叫小美。你叫什么名字？',py:'Nǐ hǎo! Wǒ jiào Xiǎo Měi. Nǐ jiào shénme míngzi?',ru:'Привет! Меня зовут Сяо Мэй. Как тебя зовут?'},
 {kid:[['我','wo3'],['叫','jiao4'],'*'],zh:'我叫 …',py:'Wǒ jiào …',ru:'Ответь: меня зовут … (своё имя)'},
 {kid:[['你','ni3'],['妈妈','ma1 ma0'],['叫','jiao4'],['什么','shen2 me0'],['名字','ming2 zi0']],zh:'你妈妈叫什么名字？',py:'Nǐ māma jiào shénme míngzi?',ru:'Спроси, как зовут её маму'},
 {ai:'我妈妈叫王丽。你妈妈叫什么名字？',py:'Wǒ māma jiào Wáng Lì. Nǐ māma jiào shénme míngzi?',ru:'Мою маму зовут Ван Ли. А как зовут твою маму?'},
 {kid:[['我','wo3'],['妈妈','ma1 ma0'],['叫','jiao4'],'*'],zh:'我妈妈叫 …',py:'Wǒ māma jiào …',ru:'Ответь: мою маму зовут …'},
 {kid:[['你','ni3'],['爸爸','ba4 ba0'],['叫','jiao4'],['什么','shen2 me0'],['名字','ming2 zi0']],zh:'你爸爸叫什么名字？',py:'Nǐ bàba jiào shénme míngzi?',ru:'Спроси, как зовут её папу'},
 {ai:'我爸爸叫李大明。你爸爸叫什么名字？',py:'Wǒ bàba jiào Lǐ Dàmíng. Nǐ bàba jiào shénme míngzi?',ru:'Моего папу зовут Ли Даминг. А как зовут твоего папу?'},
 {kid:[['我','wo3'],['爸爸','ba4 ba0'],['叫','jiao4'],'*'],zh:'我爸爸叫 …',py:'Wǒ bàba jiào …',ru:'Ответь: моего папу зовут …'},
 {ai:'她是我妈妈吗？',photo:'mama',py:'Tā shì wǒ māma ma?',ru:'Она моя мама?'},
 {kid:[['是','shi4'],['她','ta1'],['是','shi4'],['你','ni3'],['妈妈','ma1 ma0']],zh:'是，她是你妈妈。',py:'Shì, tā shì nǐ māma.',ru:'Ответь: да, она твоя мама'},
 {ai:'他是你爸爸吗？',photo:'baba',py:'Tā shì nǐ bàba ma?',ru:'Он твой папа?'},
 {kid:[['不是','bu4 shi4'],['他','ta1'],['是','shi4'],['你','ni3'],['爸爸','ba4 ba0']],zh:'不是，他是你爸爸。',py:'Bú shì, tā shì nǐ bàba.',ru:'Ответь: нет, он твой папа (папа 小美)'},
 {ai:'是，他是我爸爸。太好了！再见！',py:'Shì, tā shì wǒ bàba. Tài hǎo le! Zàijiàn!',ru:'Да, он мой папа. Отлично! Пока!'}];
const TLK_ALB={mama:'img/f-mama.webp',baba:'img/f-baba.webp'};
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
function talk(){const n=4;let k=0,score=0,heard=0,noMic=false;const ans=[],miss=[],log=[];
 const bub=(who,html)=>{log.push(`<div class="tb ${who}">${who==='ai'?'<img class="tav" src="img/f-xiaomei.webp" alt="">':''}<div class="tbx">${html}</div></div>`);};
 const draw=(say,pultHTML)=>{const keepY=$('.tlk')?scrollY:null;shell(n,{step:(k+1<=TLK.length?Math.min(k+1,TLK.length):TLK.length)+' / '+TLK.length,sub:'Поговори с 小美 про маму и папу! Она говорит голосом. Когда твоя очередь — нажми на микрофон и скажи фразу по-китайски.',
   scene:`<div class="tlk" id="tlk">${log.join('')}</div>${say||''}`,pult:pultHTML});
  if(keepY!=null)scrollTo(0,keepY);// страница не прыгает: остаёмся там же, где ребёнок нажимал
  const t=$('#tlk');if(t)t.scrollTop=t.scrollHeight;
  $$('.tlk .trp').forEach(b=>b.onclick=()=>GIRL(TLK[+b.dataset.i].ai));};
 const aiHTML=(L,i)=>`${L.ai?`<span class="zh">${esc(L.ai)}</span>`:''}${L.py?`<small class="py">${pySent(L.py)}</small>`:''}<small class="tru">${esc(L.ru)}</small>${(L.photo||L.show)?`<img class="tph" src="${TLK_ALB[L.photo||L.show]}" alt="фото">`:''}${L.ai?`<button class="trp" data-i="${i}" aria-label="Послушать ещё раз">${IC.snd}</button>`:''}`;
 const next=()=>{if(k>=TLK.length)return end();const L=TLK[k];
  if(!L.kid){bub('ai',aiHTML(L,k));draw(`<div class="tsay tsw"><small>Сейчас говорит 小美</small><b>🎧 Слушай</b><span class="py">Послушай и нажми «Дальше»</span><small class="tru">Повторить фразу — кнопка 🔊 у её сообщения</small></div>`,`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Слушай 小美…</button>`);
   const go=()=>{const mn=$('#mn');if(!mn)return;mn.disabled=false;mn.textContent=k+1<TLK.length?'Дальше':'Готово';mn.onclick=()=>{k++;next();};
    if(TLK[k+1]&&TLK[k+1].kid&&!TLK[k+1].ai){k++;next();}};
   if(L.ai){const kk=k;GIRL(L.ai).then(()=>{if(k===kk)later(go,250);});later(()=>{if(k===kk&&$('#mn')&&$('#mn').disabled)go();},9000);}else later(go,600);
   return;}
  kidTurn(L);};
 const kidTurn=L=>{let tries=0,solved=false,listening=false;const spec=tlkSpec(L.kid);
  const sayBox=`<div class="tsay"><small>Твоя очередь:</small><b class="zh">${esc(L.zh)}</b><span class="py">${pySent(L.py)}</span><small class="tru">${esc(L.ru)}</small></div>`;
  draw(sayBox,`<div class="fb" id="fb"></div><button class="main tmic" id="mic">${IC.mic||'🎙️'} Нажми и скажи</button><button class="quiet" id="sk" hidden>Пропустить эту фразу</button>`);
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
  finish(n,{score,of,miss,ans,mic:!noMic},`<p>小美 поняла с первой попытки: ${score} из ${of} фраз.</p>${noMic?'<p>Микрофон не работал — фразы сказаны вслух без проверки.</p>':''}${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${esc(m)}</span>`).join('')}</div>`:''}`);};
 next();}

/* ================= 1. Поймай иероглиф (из урока 12): все наши иероглифы + 什 么 名 字 ================= */
const HZC=HZ.concat([['什','shen',2,'что (в 什么)'],['么','me',0,'в 什么'],['名','ming',2,'имя (в 名字)'],['字','zi',4,'иероглиф (в 名字)']]);
const HZCM=Object.fromEntries(HZC.map(h=>[h[0],h]));
const LV_TRAP={'妈':['吗','她','好'],'吗':['妈','叫','们'],'他':['她','你','们'],'她':['他','妈','好'],'你':['们','他','我'],'们':['你','他','什'],'好':['她','妈','你'],'我':['你','好','是'],'叫':['吗','好','爸'],'爸':['妈','他','叫'],'是':['不','我','好'],'不':['是','你','们'],'什':['么','你','们'],'么':['什','们','吗'],'名':['字','妈','叫'],'字':['名','好','她']};
const LVWORD={'什':'什么','么':'什么','名':'名字','字':'名字'};
const LVPAL='o';
const lvCard=(z,i,demo)=>`<button class="lv-card" data-z="${z}" style="--lv-k:${(i%4)*-0.37}s"${demo?' tabindex="-1"':''}><i class="lb b1"></i><i class="lb b2"></i><i class="lb b3"></i><i class="lb b4"></i><i class="la"></i><i class="lg"></i><span class="zh">${z}</span></button>`;
const lvStars=(n,seed)=>{let a=seed,o=[];const rnd=()=>(a=(a*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)o.push(`${Math.round(rnd()*1400)}px ${Math.round(rnd()*1400)}px rgba(255,255,255,${(.45+rnd()*.55).toFixed(2)})`);return o.join(',');};
(()=>{const st=document.createElement('style');st.textContent=`.lvsky .s1{box-shadow:${lvStars(260,7)}}.lvsky .s2{box-shadow:${lvStars(110,99)}}.lvsky .s3{box-shadow:${lvStars(45,1234)}}`;document.head.appendChild(st);})();
const LVSKY='<div class="lvsky" aria-hidden="true"><i class="neb n1"></i><i class="neb n2"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i></div>';
function lvLane(list,{dur,rev,demo}){const q=list.length;
 return `<div class="lv-slider" style="--lv-w:var(--lv-card);--lv-q:${q};--lv-d:${dur}s"${rev?' data-rev="1"':''}><div class="lv-list">${list.map((z,i)=>`<div class="lv-item" style="--lv-p:${i+1}">${lvCard(z,i+(rev?3:0),demo)}</div>`).join('')}</div></div>`;}
function catchGame(){const n=1,ROUNDS=12;const order=shuffle(HZC.map(h=>h[0]));let r=0,score=0,errs=0;const miss=[],ans=[];let paused=false;
 const rule=()=>{shell(n,{step:'',sub:'Сверху написано, какой иероглиф найти. Карточки едут — <b>успей нажать</b> нужную! С каждым раундом быстрее.',
   scene:`<div class="lvarena" data-pal="${LVPAL}">${LVSKY}<div class="lvdemo">${lvLane(['你','妈','吗','什','么','名','字','是'],{dur:14,rev:false,demo:true})}</div></div><div class="tk">Осторожно: рядом едут похожие — <span class="zh">妈 吗</span>, <span class="zh">他 她</span>, <span class="zh">什 么</span>, <span class="zh">名 字</span>.</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть</button>`});$('#mn').onclick=round;};
 const round=()=>{if(r>=ROUNDS)return end();const c=order[r%order.length],h=HZCM[c];const byPy=r%3===2&&h[2]>0&&HZC.filter(x=>x[1]===h[1]&&x[2]===h[2]).length===1;
  const dur=Math.max(5.6,13-r*0.65);let tries=0,solved=false;
  const traps=LV_TRAP[c].filter(x=>HZCM[x]);const others=shuffle(HZC.map(x=>x[0]).filter(x=>x!==c&&!traps.includes(x)));
  const A=shuffle([c,...traps.slice(0,2),...others.slice(0,5)]),B=shuffle([traps[2]||others[5],traps[0],...others.slice(5,11)]).slice(0,8);
  shell(n,{step:'раунд '+(r+1)+' / '+ROUNDS,sub:'',
   scene:`<div class="lvarena" data-pal="${LVPAL}">${LVSKY}<div class="lvq"><small>Найди</small><b>${byPy?pyHTML(toned(h[1],h[2])):'«'+esc(h[3])+'»'}</b></div>
    <div class="lvw${paused?' lv-paused':''}" id="lvw">${lvLane(A,{dur,rev:false})+lvLane(B,{dur:dur*1.15,rev:true})}</div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="lvbar"><span>✓ ${score}</span><button class="quiet" id="pz">${paused?IC.play+' Продолжить':IC.pause+' Пауза'}</button></div>`});
  $('#pz').onclick=()=>{paused=!paused;$('#lvw').classList.toggle('lv-paused',paused);$('#pz').innerHTML=paused?IC.play+' Продолжить':IC.pause+' Пауза';};
  $$('.lv-card').forEach(b=>b.onclick=()=>{if(solved||paused)return;const v=b.dataset.z;
   if(v===c){solved=true;b.classList.add('lv-ok');$('#lvw').classList.add('lv-paused');if(!tries)score++;ans.push([c,tries]);playWord(LVWORD[c]||c);
    fb(`Поймал: <span class="zh">${c}</span> ${pyHTML(toned(h[1],h[2]))} «${esc(h[3])}»`,'ok');r++;later(round,1100);}
   else{tries++;errs++;if(tries===1)miss.push(c);b.classList.remove('lv-no');void b.offsetWidth;b.classList.add('lv-no');
    fb(`Это <span class="zh">${v}</span> «${esc(HZCM[v][3])}». Ищи ${byPy?pyHTML(toned(h[1],h[2])):'«'+esc(h[3])+'»'}`,'hint');
    if(tries>=2)$$(`.lv-card[data-z="${c}"]`).forEach(q=>q.classList.add('lv-help'));}});};
 const end=()=>{finish(n,{score,of:ROUNDS,errs,miss,ans},`<p>Поймано с первой попытки: ${score} из ${ROUNDS}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${[...new Set(miss)].map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}`);};
 LVSTOP=()=>{};rule();}


/* ================= 2. Собери комплект карточек (из урока 11): иероглиф + пиньинь + перевод ================= */
const KIT=[['什','shen',2,'что (в 什么)'],['么','me',0,'(в 什么)'],['名','ming',2,'имя (в 名字)'],['字','zi',4,'иероглиф (в 名字)'],['吗','ma',0,'вопрос (частица)'],['是','shi',4,'являться · да'],['不','bu',4,'не, нет'],['妈','ma',1,'мама'],['爸','ba',4,'папа']];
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
   ['h','p','r'].forEach(x=>pick[x]=null);got++;setCnt(got+' / '+R);fb(`Комплект: <span class="zh">${L[ci][0]}</span> ${pyHTML(py(ci))} — ${esc(L[ci][3])}`,'ok');playWord({'什':'什么','么':'什么','名':'名字','字':'名字'}[L[ci][0]]||L[ci][0]);
   if(got===R)later(()=>finish(n,{score:Math.max(0,R-Math.min(R,errs)),of:R,errs,conf:conf.slice(0,20),miss:[...new Set(conf.map(x=>x[0]))].slice(0,8)},
    `<p>${errs?`Ошибок: ${errs}. Можно повторить для закрепления.`:'Без единой ошибки!'}</p><div class="chips">${L.map(p=>`<span><span class="zh">${p[0]}</span> ${pyHTML(toned(p[1],p[2]))} ${esc(p[3])}</span>`).join('')}</div>`),900);}});}

/* ================= 3. Расставь тоны (из урока 12): новый диалог 小美 про имя и семью ================= */
// слово: [пиньинь без тонов, тоны слогов, перевод, 1 = имя (тоны уже стоят)]
const TD=[
 ['Сяо Мэй','Привет! Меня зовут Сяо Мэй. Как тебя зовут?',[['ni hao',[3,3],'привет'],['wo',[3],'я'],['jiao',[4],'звать'],['xiao',[3],'Сяо',1],['mei',[3],'Мэй',1],['ni',[3],'ты'],['jiao',[4],'звать'],['shen me',[2,0],'что? какой?'],['ming zi',[2,0],'имя']]],
 ['Сяо Мин','Меня зовут Сяо Мин. Как зовут твою маму?',[['wo',[3],'я'],['jiao',[4],'звать'],['xiao',[3],'Сяо',1],['ming',[2],'Мин',1],['ni',[3],'ты'],['ma ma',[1,0],'мама'],['jiao',[4],'звать'],['shen me',[2,0],'что? какой?'],['ming zi',[2,0],'имя']]],
 ['Сяо Мэй','Мою маму зовут Ван Ли.',[['wo',[3],'я'],['ma ma',[1,0],'мама'],['jiao',[4],'звать'],['wang',[2],'Ван',1],['li',[4],'Ли',1]]],
 ['Сяо Мин','Как зовут твоего папу?',[['ni',[3],'ты'],['ba ba',[4,0],'папа'],['jiao',[4],'звать'],['shen me',[2,0],'что? какой?'],['ming zi',[2,0],'имя']]],
 ['Сяо Мэй','Моего папу зовут Ли Даминг.',[['wo',[3],'я'],['ba ba',[4,0],'папа'],['jiao',[4],'звать'],['li',[3],'Ли',1],['da ming',[4,2],'Даминг',1]]],
 ['Сяо Мин','Она твоя мама?',[['ta',[1],'она'],['shi',[4],'являться'],['ni',[3],'ты'],['ma ma',[1,0],'мама'],['ma',[0],'вопросительная частица']]],
 ['Сяо Мэй','Нет, она не моя мама.',[['bu shi',[2,4],'нет, не является'],['ta',[1],'она'],['bu shi',[2,4],'не является'],['wo',[3],'я'],['ma ma',[1,0],'мама']]],
 ['Сяо Мин','Он твой папа?',[['ta',[1],'он'],['shi',[4],'являться'],['ni',[3],'ты'],['ba ba',[4,0],'папа'],['ma',[0],'вопросительная частица']]],
 ['Сяо Мэй','Да, он мой папа.',[['shi',[4],'да'],['ta',[1],'он'],['shi',[4],'являться'],['wo',[3],'я'],['ba ba',[4,0],'папа']]]];
const TPART=[[0,1,2,3],[4,5,6,7,8]];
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

/* ================= 1. Пропись: 什 么 名 字 (смотри → обведи 2 раза → по памяти) ================= */
const PR=[['谁','shéi','кто?'],['哥','gē','старший брат (哥哥)'],['姐','jiě','старшая сестра (姐姐)'],['弟','dì','младший брат (弟弟)'],['妹','mèi','младшая сестра (妹妹)']];
const PRST=['Смотри, как пишется','Обведи по контуру','Ещё раз по контуру','Напиши по памяти'];
function propis(){const n=5;let ci=0,st=0,errs=0;const log=[];
 const step=()=>{if(ci>=PR.length)return finish(n,{score:log.filter(x=>x[2]).length,of:PR.length,errs,log},`<p>Все 5 знаков прописаны: <span class="zh">谁 哥 姐 弟 妹</span>.</p>${errs?`<p>Ошибок в чертах: ${errs}. Пропиши ещё раз на листочке те, где ошибался.</p>`:'<p>Без ошибок в чертах! 🏆</p>'}`);
  const [c,py,ru]=PR[ci];
  shell(n,{step:(ci+1)+' / '+PR.length+' · '+(st+1)+' / 4',sub:'',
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

/* ================= 2. Семейный альбом 小美: подпиши фото (6) → найди фото по фразе (6) ================= */
const FAMW={'爸爸':['bàba','папа','他','m',0],'妈妈':['māma','мама','她','f',0],'哥哥':['gēge','старший брат','他','m',1],'姐姐':['jiějie','старшая сестра','她','f',1],'弟弟':['dìdi','младший брат','他','m',-1],'妹妹':['mèimei','младшая сестра','她','f',-1]};
const FAMP={'爸爸':'img/f-baba.webp','妈妈':'img/f-mama.webp','哥哥':'img/f-gege.webp','姐姐':'img/f-jiejie.webp','弟弟':'img/f-didi.webp','妹妹':'img/f-meimei.webp'};
const FAMK=Object.keys(FAMW);
function famWhy(want,got){const W=FAMW[want],G=FAMW[got];
 if(W[3]!==G[3])return W[3]==='m'?'На фото мальчик или девочка? Посмотри ещё раз':'На фото девочка или мальчик? Посмотри ещё раз';
 if(W[4]===0||G[4]===0)return W[4]===0?'Посмотри на возраст: это взрослый — мама или папа':'Это не взрослый — это брат или сестра 小美';
 return W[4]>0?'Он(а) <b>старше</b> 小美 или младше? Старше — значит 哥哥 / 姐姐':'Он(а) <b>младше</b> 小美 или старше? Младше — значит 弟弟 / 妹妹';}
function album(){const n=6;const A=shuffle(FAMK.slice()),Bq=shuffle(FAMK.slice());let k=0,score=0;const miss=[],ans=[];const N=A.length+Bq.length;
 const done=()=>finish(n,{score,of:N,miss,ans},`<p>С первой попытки: ${score} из ${N}.</p><div class="chips">${FAMK.map(w=>`<span><span class="zh">${w}</span> ${esc(FAMW[w][1])}</span>`).join('')}</div>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.map(esc).join(' · ')}</span></p>`:''}`);
 const say=w=>`${FAMW[w][2]}是我${w}`;
 const one=()=>{if(k>=N)return done();
  if(k<A.length){// 2.1 подпиши фото
   const w=A[k],t=FAMW[w][2];let tries=0,solved=false;
   shell(n,{step:'2.1 · '+(k+1)+' / '+A.length,sub:'Альбом 小美. <b>Кто на фото?</b> Ответь за 小美: «他是我…» — нажми слово',
    scene:`<div class="alw"><div class="alpol"><img src="${FAMP[w]}" alt=""></div><div class="alq"><span class="zh">${t}是谁？</span><span class="py">${pySent('tā shì shéi?')}</span></div></div>`,
    pult:`<div class="fb" id="fb"></div><div class="alk" id="kk">${shuffle(FAMK.slice()).map(x=>`<button class="alb" data-v="${x}"><b class="zh">${x}</b><small>${esc(FAMW[x][0])}</small></button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alb').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фото '+w,g,!tries]);b.classList.add('ok');
     fb(`<span class="zh">${say(w)}。</span> <i>${esc(FAMW[w][2]==='他'?'tā':'tā')} shì wǒ ${esc(FAMW[w][0])}</i>`,'ok');playPhrase(say(w));const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фото '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);fb(famWhy(w,g),'hint');}});
  }else{// 2.2 найди фото по фразе
   const i=k-A.length,w=Bq[i];let tries=0,solved=false;const opts=shuffle(FAMK.slice());
   shell(n,{step:'2.2 · '+(i+1)+' / '+Bq.length,sub:'<b>Найди фото</b>: о ком говорит 小美?',
    scene:`<div class="alf"><span class="zh">${say(w)}。</span><span class="py">${pySent('tā shì wǒ '+FAMW[w][0]+'.')}</span></div><div class="alg" id="kk">${opts.map(x=>`<button class="alp" data-v="${x}"><img src="${FAMP[x]}" alt="фото"></button>`).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alp').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фраза '+w,g,!tries]);b.classList.add('ok');fb(`Верно: <span class="zh">${w}</span> — ${esc(FAMW[w][1])}`,'ok');const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фраза '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);
     fb(`Это <span class="zh">${g}</span> — ${esc(FAMW[g][1])}. А нужен <span class="zh">${w}</span>: ${FAMW[w][3]==='m'?'мальчик':'девочка'}, ${FAMW[w][4]>0?'старше 小美':FAMW[w][4]<0?'младше 小美':'взрослый'}`,'hint');}});}};
 one();}

/* ================= 3. Собери фразу (плитки, есть лишние) ================= */
const SQPY={'他':'tā','她':'tā','我':'wǒ','你':'nǐ','是':'shì','谁':'shéi','吗':'ma','叫':'jiào','什么':'shénme','名字':'míngzi','哥哥':'gēge','姐姐':'jiějie','弟弟':'dìdi','妹妹':'mèimei'};
const SQ=[['Кто он?',['他','是','谁'],['吗'],'？'],['Кто она?',['她','是','谁'],['什么'],'？'],
 ['Он мой старший брат.',['他','是','我','哥哥'],['弟弟'],'。'],['Она моя старшая сестра.',['她','是','我','姐姐'],['妹妹'],'。'],
 ['Он мой младший брат.',['他','是','我','弟弟'],['哥哥'],'。'],['Она моя младшая сестра.',['她','是','我','妹妹'],['姐姐'],'。'],
 ['Как зовут твоего старшего брата?',['你','哥哥','叫','什么','名字'],['吗'],'？'],['Как зовут твою младшую сестру?',['你','妹妹','叫','什么','名字'],['谁'],'？']];
const SIBS=['哥哥','姐姐','弟弟','妹妹'];
function sq(){const n=7;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=SQ.length)return finish(n,{score,of:SQ.length,miss,ans},`<p>С первой попытки: ${score} из ${SQ.length}.</p><p>Главное: <span class="zh">谁</span> стоит там же, где ответ — <span class="zh">他是谁？ → 他是我哥哥。</span></p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [ru,right,traps,pn]=SQ[k];const bank=shuffle(right.concat(traps)).map((t,i)=>({t,i}));let line=[],tries=0,solved=false;
  shell(n,{step:(k+1)+' / '+SQ.length,sub:'Собери фразу по-китайски: нажимай плитки по порядку. Лишнюю плитку не бери!',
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
   if(got.includes('吗'))h='<span class="zh">吗</span> тут не нужен: вопрос уже задаёт '+(right.includes('谁')?'<span class="zh">谁</span>':'<span class="zh">什么</span>')+'.';
   else if(got.includes('谁')&&!right.includes('谁'))h='<span class="zh">谁</span> тут лишний: вопрос уже задаёт <span class="zh">什么</span>.';
   else if(got.includes('什么')&&!right.includes('什么'))h='Спрашиваем «кто?» — это <span class="zh">谁</span>, а не <span class="zh">什么</span>.';
   else if(sib&&gsib&&gsib!==sib)h=`Не тот брат или сестра: <span class="zh">${gsib}</span> — ${esc(FAMW[gsib][1])}. Прочитай ещё раз: «${esc(ru)}»`;
   else if(got.length<right.length)h='Не хватает плитки — прочитай фразу ещё раз';
   else if(right.includes('谁'))h='Порядок как в ответе: <span class="zh">他是我哥哥</span> → <span class="zh">他是谁</span>. 谁 стоит в конце';
   else if(right.includes('叫'))h='Порядок: кто → <span class="zh">叫</span> → <span class="zh">什么</span> → <span class="zh">名字</span>';
   else h='Порядок: кто → <span class="zh">是</span> → <span class="zh">我</span> → кто он мне';
   shake($('#sql'));fb(h,'hint');};
  draw();};
 one();}

/* ================= 3. Маджонг ключей новых иероглифов: 十 夕 子 亻 宀 口 (по игре из ДЗ 12 / «Каталога возможностей») ================= */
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
function mahjong(){const n=3;S.m3=S.m3||{r:0,hints:0,mixes:0,errs:0,secs:0};const M=S.m3;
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
  function win(){clearInterval(tick);alive=false;M.secs+=t0?Math.round((performance.now()-t0)/1000):0;sfx('win');M.r++;keep();send('t3p',{r:M.r,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs});
   if(M.r<MJ_ROUNDS.length){shell(n,{step:'раунд '+M.r+' готов',sub:'',scene:`<div class="fin-box"><div class="bigc">${IC.ok}</div><h2>Все кости сняты!</h2><p>Раунд ${M.r} из ${MJ_ROUNDS.length}. Дальше ключи будут одного цвета — смотри на форму.</p></div>`,
     pult:`<button class="main" id="mn">Раунд ${M.r+1}</button>`});$('#mn').onclick=play;return;}
   const r={score:MJ_ROUNDS.length,of:MJ_ROUNDS.length,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs};S.m3=null;keep();
   finish(n,r,`<p>Оба раунда пройдены! Время: ${fmt(r.secs)} · подсказки: ${r.hints} · перемешивания: ${r.mixes} · неверные пары: ${r.errs}.</p><div class="chips">${MJK.map(([k,nm])=>`<span><span class="zh">${k}</span> ${esc(nm)}</span>`).join('')}</div>`);}
  MJ=()=>{alive=false;clearInterval(tick);};window.__mj=()=>tiles.filter(t=>t.alive).map(t=>({c:t.item.c,r:t.item.r,x:t.x,y:t.y,z:t.z,free:t.free,id:t.id}));
  deal();};
 if(M.r>0)play();else rule();}

/* ================= 4. Мемори — запасная игра (из урока 11) ================= */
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

/* ================= список, старт, итоги ================= */
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>Кто это?</h2>
  <p class="lead">Сначала вспоминаем слова и говорим с 小美, потом новое: пропись 谁 哥 姐 弟 妹, семейный альбом, собери фразу. Делай по номерам.</p>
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
