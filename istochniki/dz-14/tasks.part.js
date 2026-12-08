/* ---------- данные ---------- */
// ДЗ 14 (урок 14 «Кто это?», пройдено до слайда 24). Порядок по Дарье: фонетика → повторение без новых слов →
// новое по одному слову (разбор + пропись) → закрепление → свой альбом и запись → игры по желанию.
const TASKS=[null,
 {t:'n или ng?',s:'Фонетика: слушай слог — без носа или носовой, потом какая финаль',run:()=>nng()},
 {t:'Подпиши пиньинь и тоны',s:'Повторение: «Привет! Меня зовут…» — подпиши пиньинь к иероглифам',run:()=>sign()},
 {t:'Разбей ракеты нужного тона',s:'Повторение: на ракетах наши иероглифы — разбей все ракеты нужного тона',run:()=>rockets()},
 {t:'Новые слова: 谁 哥 弟 姐 妹',s:'По одному слову: из чего состоит знак, пример и сразу пропись',run:()=>learn()},
 {t:'Котёл ключей',s:'Брось ключ к части-подсказке — получится иероглиф',run:()=>kotel()},
 {t:'Собери комплект карточек',s:'Иероглиф + пиньинь + перевод',run:()=>kit()},
 {t:'Альбом 小美',s:'Кто на фото? 他是我哥哥',run:()=>album()},
 {t:'Собери предложение',s:'Из иероглифов, одна плитка лишняя',run:()=>sq()},
 {t:'Мой семейный альбом',s:'Выбери родных, впиши имена, добавь фото и укрась альбом',run:()=>myAlbum()},
 {t:'Расскажи о семье — запись',s:'Прочитай рассказ по своему альбому и отправь учителю',run:()=>mono()},
 {t:'Мемори',s:'По желанию: пары иероглиф + перевод',run:()=>memo(),opt:1},
 {t:'Лесенка 8 фаз',s:'По желанию: 谁 哥哥 姐姐 弟弟 妹妹 от пиньиня до письма',run:()=>lad(),opt:1},
 {t:'Маджонг новых ключей',s:'По желанию: пары костей с одним ключом',run:()=>mahjong(),opt:1}];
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

/* ================= 1. n или ng? Сначала конец слога, потом финаль (ТОЛЬКО записи учителя) ================= */
const NG_N=['bin1','bin4','lin2','lin3','lin4','min2','min3','nin2','pin1','pin2','ban1','gan3','kan4','lan3','man2','pan4','tan2','zhan1','ben1','ben3','chen2','fen1','men2','pen4','shen3','zhen4'];
const NG_G=['bing1','bing4','ling2','ling3','ling4','ming2','ming3','ning2','ping1','ping2','ting1','ding4','bang1','gang3','kang4','lang3','mang2','pang4','tang2','zhang1','beng1','beng3','cheng2','feng1','meng2','peng4','sheng3','zheng4'];
const NG_O=['dong1','dong3','dong4','tong1','tong2','tong3','tong4','nong2','long2','long3','gong1','gong3','kong1','kong3','hong2','zhong1'];
const FIN_N=['in','an','en'],FIN_G=['ing','ang','eng','ong'];
const finOf=id=>{const b=id.replace(/[1-4]$/,'');return [...FIN_G,...FIN_N].find(f=>b.endsWith(f));};
function nng(){const n=1;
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

/* ================= 2. Подпиши пиньинь и тоны: связный текст из пройденного (без новых слов урока 14) ================= */
// [иероглифы, пиньинь по слогам (тон цифрой), перевод]; имена — с пиньинем, их не подписываем
const SG_TEXT=[['你好','ni3 hao3','привет'],'！',['我','wo3','я'],['叫','jiao4','звать'],['小美','#Xiǎo Měi'],'。',
 ['她','ta1','она'],['是','shi4','являться'],['我','wo3'],['妈妈','ma1 ma0','мама'],'，',['她','ta1'],['叫','jiao4'],['王丽','#Wáng Lì'],'。',
 ['他','ta1','он'],['是','shi4'],['我','wo3'],['爸爸','ba4 ba0','папа'],'，',['他','ta1'],['叫','jiao4'],['李大明','#Lǐ Dàmíng'],'。',
 ['你','ni3','ты'],['叫','jiao4'],['什么','shen2 me0','что? какой?'],['名字','ming2 zi0','имя'],'？'];
const SG_RU='Привет! Меня зовут Сяо Мэй. Она моя мама, её зовут Ван Ли. Он мой папа, его зовут Ли Даминг. А как зовут тебя?';
const sgSyl=w=>w[1].split(' ').map(x=>({b:x.slice(0,-1),t:+x.slice(-1)}));
const sgPy=w=>w[1][0]==='#'?w[1].slice(1):sgSyl(w).map(s=>toned(s.b,s.t)).join('');
function sign(){const n=2;S.s2=S.s2||{ok:{},tries:{}};const A=S.s2;
 const ask=SG_TEXT.map((w,i)=>[w,i]).filter(([w])=>Array.isArray(w)&&w[1][0]!=='#');
 const firstOf={};ask.forEach(([w,i])=>{if(firstOf[w[0]]==null)firstOf[w[0]]=i;});
 const Q=Object.values(firstOf);// каждое слово спрашиваем один раз, повторы подписываются сами
 const textHTML=cur=>`<div class="sgt">${SG_TEXT.map((w,i)=>{if(!Array.isArray(w))return '';const pn=typeof SG_TEXT[i+1]==='string'?`<span class="sgp">${SG_TEXT[i+1]}</span>`:'';
   const fixed=w[1][0]==='#',known=fixed||A.ok[w[0]];
   return `<span class="sgw${i===cur?' cur':''}${fixed?' fix':''}"><small class="py">${known?(fixed?esc(sgPy(w)):pySent(sgSyl(w).map(s=>toned(s.b,s.t)).join(' '))):'&nbsp;'}</small><b class="zh">${w[0]}</b></span>${pn}`;}).join('').replace(/(<span class="sgw[^]*?<\/b><\/span>)(<span class="sgp">[^<]*<\/span>)?/g,'<span class="sgg">$1$2</span>')}</div>`;
 const next=()=>{const cur=Q.find(i=>!A.ok[SG_TEXT[i][0]]);
  if(cur==null)return end();
  const w=SG_TEXT[cur],sy=sgSyl(w);let answered=false;A.tries[w[0]]=A.tries[w[0]]||0;
  shell(n,{step:(Q.indexOf(cur)+1)+' / '+Q.length,sub:'Подпиши <b>пиньинь</b> и <b>тон</b> к выделенному слову.',
   scene:textHTML(cur)+`<div id="pp" class="pp sgpp"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const P=sy.length>1?pyPad2($('#pp'),sy.length):pyPad($('#pp'),{neutral:true});const mn=$('#mn');fb(`<span class="zh">${w[0]}</span> — «${esc(w[2]||'')}»`,'');
  P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
  
  mn.onclick=()=>{if(answered){const y=scrollY;next();if($('.sgt'))scrollTo(0,y);return;}const g=P.get();const tx=g.txt.replace(/\s/g,''),tns=sy.length>1?g.tones:[g.tone];
   const okT=tx===sy.map(s=>s.b).join(''),okN=tns.every((t,i)=>t===sy[i].t);
   if(okT&&okN){answered=true;A.ok[w[0]]=A.tries[w[0]]?2:1;keep();P.lock();P.show(sgPy(w));fb('Верно! <span class="zh">'+w[0]+'</span> — '+pyHTML(sgPy(w)),'ok');mn.textContent='Дальше';
    const y=scrollY;$('.sgt').outerHTML=textHTML(-1);scrollTo(0,y);return;}
   A.tries[w[0]]++;keep();
   const why=[];if(!okT)why.push(/[а-яё]/i.test(tx)?'печатай латинскими буквами':'буквы не те');if(!okN)why.push(sy.length>1?'тоны не те (второй слог в словах вроде māma — нулевой тон)':'тон не тот');
   if(A.tries[w[0]]>=2){answered=true;A.ok[w[0]]=3;keep();P.lock();P.show(sgPy(w));fb(`Запомни: <span class="zh">${w[0]}</span> — ${pyHTML(sgPy(w))}`,'hint');mn.textContent='Дальше';
    const y=scrollY;$('.sgt').outerHTML=textHTML(-1);scrollTo(0,y);return;}
   fb('Почти: '+why.join(', ')+'. Попробуй ещё раз','hint');};};
 const end=()=>{const words=Q.map(i=>SG_TEXT[i]);const ok=words.filter(w=>A.ok[w[0]]===1).length;const miss=words.filter(w=>A.ok[w[0]]!==1).map(w=>w[0]+' '+sgPy(w));
  const res={score:ok,of:words.length,miss,ans:words.map(w=>[w[0],sgPy(w),A.ok[w[0]]])};S.s2=null;keep();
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
  onChange:null,show:py=>{const v=box.querySelector('#pyv');if(v)v.innerHTML=`<span class="py">${esc(py)}</span>`;}};
 draw();return api;}

const lvStars=(n,seed)=>{let a=seed,o=[];const rnd=()=>(a=(a*16807)%2147483647)/2147483647;for(let i=0;i<n;i++)o.push(`${Math.round(rnd()*1400)}px ${Math.round(rnd()*1400)}px rgba(255,255,255,${(.45+rnd()*.55).toFixed(2)})`);return o.join(',');};
(()=>{const st=document.createElement('style');st.textContent=`.lvsky .s1{box-shadow:${lvStars(260,7)}}.lvsky .s2{box-shadow:${lvStars(110,99)}}.lvsky .s3{box-shadow:${lvStars(45,1234)}}`;document.head.appendChild(st);})();
const LVSKY='<div class="lvsky" aria-hidden="true"><i class="neb n1"></i><i class="neb n2"></i><i class="s1"></i><i class="s2"></i><i class="s3"></i></div>';

const VOICE_IDX=AUDIO+'voice/index.json';

/* ================= 3. Разбей ракеты нужного тона (повторение: только иероглифы до урока 14) ================= */
// [иероглиф, пиньинь, тон, перевод]. 不 не берём: в 不是 он меняет тон.
const RK=[['妈','mā',1,'мама'],['他','tā',1,'он'],['她','tā',1,'она'],
 ['什','shén',2,'что (什么)'],['名','míng',2,'имя (名字)'],
 ['你','nǐ',3,'ты'],['我','wǒ',3,'я'],['好','hǎo',3,'хорошо'],['小','xiǎo',3,'маленький (小美)'],
 ['叫','jiào',4,'звать'],['爸','bà',4,'папа'],['是','shì',4,'являться'],['字','zì',4,'иероглиф (名字)']];
const RK_ROUNDS=[4,1,3,2];// порядок раундов: какой тон разбиваем
const RK_NEED=5;// сколько ракет нужного тона разбить в раунде
const RKWORD={'什':'什么','名':'名字','字':'名字'};
const rocketSVG=(col,i)=>`<svg class="rks" viewBox="0 0 60 128" aria-hidden="true"><defs><linearGradient id="rkb${i}" x1="0" x2="1"><stop offset="0" stop-color="#C9CFE8"/><stop offset=".45" stop-color="#FFFFFF"/><stop offset="1" stop-color="#AEB6D6"/></linearGradient></defs>
 <path d="M30 4C44 18 48 40 48 62v30H12V62C12 40 16 18 30 4z" fill="url(#rkb${i})"/><path d="M30 4C38 12 42 22 44 30H16c2-8 6-18 14-26z" fill="${col}"/>
 <path d="M12 74L2 96v8l10-6zM48 74l10 22v8l-10-6z" fill="${col}"/><rect x="20" y="92" width="20" height="8" rx="2" fill="#6F78A0"/>
 <path class="rkf" d="M21 100q9 28 9 28t9-28z" fill="#FFB46B"/><path class="rkf2" d="M26 100q4 15 4 15t4-15z" fill="#FFF1C9"/></svg>`;
let RKSTOP=null;
function rockets(){const n=3;let r=0;const res={rounds:[],errs:0,missed:0};
 const rule=()=>{shell(n,{step:'',sub:'Наверху написано, ракеты какого тона разбить. Нажимай <b>только</b> на ракеты этого тона! Ошибёшься — подскажу тон.',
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
   const o={el,c:c[0],t:c[2],py:c[1],ru:c[3],y:H()+10,v:(H()/(3.9-Math.min(r,3)*.3))*(0.85+Math.random()*.3),alive:true,lane,id:id++};R.push(o);
   el.onpointerdown=e=>{e.preventDefault();if(!o.alive||paused||!alive)return;
    if(o.t===tone){o.alive=false;hit++;el.classList.add('boom');playWord(RKWORD[o.c]||o.c);$('#rkh').textContent=hit;
     fb(`<span class="zh">${o.c}</span> ${pyHTML(o.py)} — ${tone} тон`,'ok');later(()=>el.parentNode&&el.parentNode.removeChild(el),520);
     if(hit>=RK_NEED){alive=false;$$('.rk').forEach(b=>b.classList.add('gone'));res.rounds.push({tone,errs,missed,wrong});res.errs+=errs;res.missed+=missed;r++;
      later(()=>{shell(n,{step:'раунд '+r+' / '+RK_ROUNDS.length,sub:'',scene:`<div class="fin-box fade"><div class="bigc">${IC.ok}</div><h2>Все ракеты ${tone} тона разбиты!</h2><p>${errs?`Ошибок: ${errs}.`:'Без ошибок!'}</p></div>`,
        pult:`<button class="main" id="mn">${r<RK_ROUNDS.length?'Следующий раунд: '+RK_ROUNDS[r]+' тон':'Готово'}</button>`});$('#mn').onclick=round;},900);}}
    else{errs++;if(!wrong.includes(o.c))wrong.push(o.c);el.classList.remove('no');void el.offsetWidth;el.classList.add('no');
     fb(`<span class="zh">${o.c}</span> ${pyHTML(o.py)} — это <b>${o.t} тон</b>. Ищи ${tone} тон!`,'hint');}};};
  const step=ts=>{if(!alive||!field.isConnected)return;const dt=last?Math.min(.05,(ts-last)/1000):0;last=ts;
   if(!paused){spawnT-=dt;if(spawnT<=0){spawn();spawnT=.62-Math.min(r,3)*.04;}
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


/* ================= 4. Новые слова по одному: разбор знака → пример → пропись (смотри, обведи, по памяти) =================
   Тексты разбора — как на слайдах урока 14 (Дарья их показывала). Каждую часть называем: ключ — название и смысл, вторая часть — тоже. */
const KCOL='#E0457B',PCOL='#4C5FD5';
const LN=[
 {c:'谁',py:'shéi',ru:'кто?',k:[0,1],p:[2,3,4,5,6,7,8,9],
  parts:[['讠','ключ «речь»',KCOL],['隹','ключ «короткохвостая птица», zhuī',PCOL]],
  story:[`<b style="color:${KCOL}">讠</b> «речь» — «кто?» мы <b>спрашиваем словами</b>.`,`<b style="color:${PCOL}">隹</b> zhuī — тоже ключ: древний рисунок <b>птицы с коротким хвостом</b>. В 谁 он подсказывает <b>звучание</b>.`],
  ex:['他是谁？','tā shì shéi?','Кто он?'],rule:'谁 стоит там же, где ответ: 他是谁？ — 他是我哥哥。'},
 {c:'哥',py:'gē',ru:'старший брат (哥哥 gēge)',k:[0,1,2,3,4],p:[5,6,7,8,9],
  parts:[['可','kě',KCOL],['可','kě',PCOL]],
  story:['Два одинаковых знака <b>可</b> kě — звучит похоже на <b>gē</b>.',`<b>可</b> = <b>丁</b> «гвоздь» + <b>口</b> «рот». Ключ всего знака — <b>口</b>, но со смыслом «брат» он <b>не связан</b>: здесь это подсказка к звучанию.`],
  ex:['他是我哥哥。','tā shì wǒ gēge.','Он мой старший брат.']},
 {c:'弟',py:'dì',ru:'младший брат (弟弟 dìdi)',k:[2,3,4],p:[0,1,5,6],
  parts:[['弓','ключ «лук»',KCOL],['丷 丨 丿','палка',PCOL]],
  story:['Древний рисунок: <b>верёвка</b>, намотанная на <b>палку</b> виток за витком — <b>по порядку</b>.',`Ключ <b style="color:${KCOL}">弓</b> «лук» — это витки верёвки. По порядку рождения он после меня — <b>младший брат</b>.`],
  ex:['他是我弟弟。','tā shì wǒ dìdi.','Он мой младший брат.']},
 {c:'姐',py:'jiě',ru:'старшая сестра (姐姐 jiějie)',k:[0,1,2],p:[3,4,5,6,7],
  parts:[['女','ключ «женщина» — знакомый!',KCOL],['且','qiě, «подставка»',PCOL]],
  story:[`<b style="color:${KCOL}">女</b> «женщина» — сестра <b>девочка</b>. Этот ключ ты знаешь по <span class="zh">妈</span> и <span class="zh">她</span>!`,`<b style="color:${PCOL}">且</b> qiě — древний рисунок <b>подставки</b>. Здесь он подсказывает <b>звучание</b>: qiě — jiě.`],
  ex:['她是我姐姐。','tā shì wǒ jiějie.','Она моя старшая сестра.']},
 {c:'妹',py:'mèi',ru:'младшая сестра (妹妹 mèimei)',k:[0,1,2],p:[3,4,5,6,7],
  parts:[['女','ключ «женщина» — знакомый!',KCOL],['未','wèi, «ещё не»',PCOL]],
  story:[`<b style="color:${KCOL}">女</b> «женщина» — сестра <b>девочка</b>.`,`<b style="color:${PCOL}">未</b> wèi = <b>木</b> «дерево» + ещё одна черта сверху: <b>молодые ветки, которые ещё не выросли</b>. Младшая сестра ещё не выросла! И wèi подсказывает <b>звучание</b>: mèi.`],
  ex:['她是我妹妹。','tā shì wǒ mèimei.','Она моя младшая сестра.']}];
function hzParts(c,k,p,sz){const d=HZDATA[c];if(!d)return `<span class="zh" style="font-size:${sz*.8}px">${c}</span>`;
 return `<svg class="lnsv" viewBox="0 -40 1024 1064" width="${sz}" height="${sz}" aria-label="${c}"><g transform="scale(1,-1) translate(0,-900)">${d.strokes.map((s,i)=>`<path d="${s}" fill="${k.includes(i)?KCOL:p.includes(i)?PCOL:'#232746'}"/>`).join('')}</g></svg>`;}
const LNST=['Смотри, как пишется','Обведи по контуру','Напиши по памяти'];
function learn(){const n=4;S.l4n=S.l4n||{i:0,st:0,errs:0,log:[]};const A=S.l4n;
 const step=()=>{if(A.i>=LN.length){const res={score:A.log.filter(x=>x[2]).length,of:LN.length,errs:A.errs,log:A.log};S.l4n=null;keep();
   return finish(n,res,`<p>Все 5 новых знаков разобраны и прописаны: <span class="zh">谁 哥 弟 姐 妹</span>.</p>${A.errs?`<p>Ошибок в чертах: ${A.errs}. Можно прописать ещё раз на листочке.</p>`:'<p>Без ошибок в чертах!</p>'}`);}
  const L=LN[A.i];
  if(A.st===0){// разбор
   shell(n,{step:'слово '+(A.i+1)+' / '+LN.length+' · разбор',sub:'Из чего состоит знак? Нажми на пример, чтобы послушать.',
    scene:`<div class="ln"><div class="lnh">${hzParts(L.c,L.k,L.p,112)}<div class="lnw"><span class="py">${esc(L.py)}</span><b>${esc(L.ru)}</b>
      <div class="lnp">${L.parts.map(([z,t,col],j)=>`${j?'<i>+</i>':''}<span><b class="zh" style="color:${col}">${z}</b><small>${esc(t)}</small></span>`).join('')}</div></div></div>
     <div class="lns">${L.story.map(s=>`<p>${s}</p>`).join('')}</div>
     <button class="lnex" id="ex"><span class="snd sm">${IC.snd}</span><span><b class="zh">${L.ex[0]}</b><small class="py">${pySent(L.ex[1])}</small><small>${esc(L.ex[2])}</small></span></button>
     ${L.rule?`<div class="lnr">${L.rule.replace(/([㐀-鿿？。]+)/g,'<span class="zh">$1</span>')}</div>`:''}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: пропись ${L.c}</button>`});
   const ex=$('#ex');ex.onclick=()=>playPhrase(L.ex[0],ex.querySelector('.snd'));later(()=>playPhrase(L.ex[0],ex.querySelector('.snd')),500);
   $('#mn').onclick=()=>{A.st=1;keep();step();};return;}
  const st=A.st-1;// 0 смотри, 1 обведи, 2 по памяти
  shell(n,{step:'слово '+(A.i+1)+' / '+LN.length+' · пропись '+(st+1)+' / 3',sub:'',
   scene:`<div class="lq">${st===2?'':`<b class="zh" style="font-size:34px">${L.c}</b>`} <span class="py">${esc(L.py)}</span> <small>«${esc(L.ru)}»</small></div><div class="tk"><b>${LNST[st]}</b></div><div class="wbox" id="wb">${GRID}<div class="hw" id="hw"></div></div>`,
   pult:`<div class="fb" id="fb"></div>${st===0?'<button class="quiet" id="rp">↻ Ещё раз</button>':''}${st===2?'<button class="quiet" id="dk">Не помню — покажи</button>':''}<button class="main" id="mn"${st===0?'':' disabled'}>${st===2?(A.i+1<LN.length?'Следующее слово':'Готово'):'Дальше'}</button>`});
  const box=$('#hw'),mn=$('#mn');const go=()=>{A.st++;if(A.st>3){A.st=0;A.i++;}keep();const y=scrollY;step();scrollTo(0,y);};
  if(!window.HanziWriter||!HZDATA[L.c]){mn.disabled=false;mn.onclick=go;return;}
  const sz=box.clientWidth||260;
  if(st===0){const hw=HanziWriter.create(box,L.c,hwOpts(sz,{showOutline:true}));const an=()=>{hw.hideCharacter();hw.animateCharacter();};later(an,300);$('#rp').onclick=an;mn.onclick=go;return;}
  let mist=0,done=false;const hw=HanziWriter.create(box,L.c,hwOpts(sz,{showOutline:st<2}));
  hw.quiz({showHintAfterMisses:st<2?1:2,highlightOnComplete:true,
   onMistake:()=>{if(!box.isConnected)return;mist++;fb('Не та черта — посмотри подсказку и продолжай','hint');},
   onCorrectStroke:()=>{if(box.isConnected&&!done)fb('Так, дальше','ok');},
   onComplete:()=>{if(!box.isConnected||done)return;done=true;A.errs+=mist;const d=$('#dk');if(d)d.remove();
    if(st===2)A.log.push([L.c,mist,mist===0]);keep();
    fb(mist?'Готово · были ошибки в чертах':'Отлично, без ошибок!',mist?'hint':'ok');mn.disabled=false;mn.onclick=go;}});
  const dk=$('#dk');if(dk)dk.onclick=()=>{if(done)return;done=true;dk.remove();try{hw.cancelQuiz()}catch(e){}A.errs++;A.log.push([L.c,'показ',false]);keep();
   fb('Смотри, как он пишется, и потом напиши на листочке','hint');hw.showOutline();hw.animateCharacter({onComplete:()=>{mn.disabled=false;mn.onclick=go;}});};};
 step();}

/* ================= 2. Собери комплект карточек (из урока 11): иероглиф + пиньинь + перевод ================= */
const KIT=[['谁','shei',2,'кто?'],['哥','ge',1,'старший брат'],['姐','jie',3,'старшая сестра'],['弟','di',4,'младший брат'],['妹','mei',4,'младшая сестра'],['是','shi',4,'являться'],['叫','jiao',4,'звать']];
function kit(){const n=6,L=KIT,R=L.length;let errs=0,got=0;const conf=[];const py=i=>toned(L[i][1],L[i][2]);
 const C={h:shuffle(L.map((_,i)=>i)),p:shuffle(L.map((_,i)=>i)),r:shuffle(L.map((_,i)=>i))};const pick={h:null,p:null,r:null};
 const face=(k,i)=>k==='h'?`<span class="zh">${L[i][0]}</span>`:k==='p'?pyHTML(py(i)):`<span>${esc(L[i][3])}</span>`;
 shell(n,{step:'0 / '+R,sub:'Нажми <b>иероглиф</b>, его <b>пиньинь</b> и <b>перевод</b> — получится комплект. Собери все 7.',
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
   ['h','p','r'].forEach(x=>pick[x]=null);got++;setCnt(got+' / '+R);fb(`Комплект: <span class="zh">${L[ci][0]}</span> ${pyHTML(py(ci))} — ${esc(L[ci][3])}`,'ok');playWord({'哥':'哥哥','姐':'姐姐','弟':'弟弟','妹':'妹妹'}[L[ci][0]]||L[ci][0]);
   if(got===R)later(()=>finish(n,{score:Math.max(0,R-Math.min(R,errs)),of:R,errs,conf:conf.slice(0,20),miss:[...new Set(conf.map(x=>x[0]))].slice(0,8)},
    `<p>${errs?`Ошибок: ${errs}. Можно повторить для закрепления.`:'Без единой ошибки!'}</p><div class="chips">${L.map(p=>`<span><span class="zh">${p[0]}</span> ${pyHTML(toned(p[1],p[2]))} ${esc(p[3])}</span>`).join('')}</div>`),900);}});}

/* ================= 2. Семейный альбом 小美: подпиши фото (6) → найди фото по фразе (6) ================= */
const FAMW={'爸爸':['bàba','папа','他','m',0],'妈妈':['māma','мама','她','f',0],'哥哥':['gēge','старший брат','他','m',1],'姐姐':['jiějie','старшая сестра','她','f',1],'弟弟':['dìdi','младший брат','他','m',-1],'妹妹':['mèimei','младшая сестра','她','f',-1]};
const FAMP={'爸爸':'img/f-baba.webp','妈妈':'img/f-mama.webp','哥哥':'img/f-gege.webp','姐姐':'img/f-jiejie.webp','弟弟':'img/f-didi.webp','妹妹':'img/f-meimei.webp'};
const FAMK=Object.keys(FAMW);
function famWhy(want,got){const W=FAMW[want],G=FAMW[got];
 if(W[3]!==G[3])return W[3]==='m'?'На фото мальчик или девочка? Посмотри ещё раз':'На фото девочка или мальчик? Посмотри ещё раз';
 if(W[4]===0||G[4]===0)return W[4]===0?'Посмотри на возраст: это взрослый — мама или папа':'Это не взрослый — это брат или сестра 小美';
 return W[4]>0?'Он(а) <b>старше</b> 小美 или младше? Старше — значит 哥哥 / 姐姐':'Он(а) <b>младше</b> 小美 или старше? Младше — значит 弟弟 / 妹妹';}
function album(){const n=7;const A=shuffle(FAMK.slice()),Bq=shuffle(FAMK.slice()).slice(0,3);let k=0,score=0;const miss=[],ans=[];const N=A.length+Bq.length;
 const done=()=>finish(n,{score,of:N,miss,ans},`<p>С первой попытки: ${score} из ${N}.</p><div class="chips">${FAMK.map(w=>`<span><span class="zh">${w}</span> ${esc(FAMW[w][1])}</span>`).join('')}</div>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.map(esc).join(' · ')}</span></p>`:''}`);
 const say=w=>`${FAMW[w][2]}是我${w}`;
 const one=()=>{if(k>=N)return done();
  if(k<A.length){// 2.1 подпиши фото
   const w=A[k],t=FAMW[w][2];let tries=0,solved=false;
   shell(n,{step:'7.1 · '+(k+1)+' / '+A.length,sub:'Альбом 小美. <b>Кто на фото?</b> Ответь за 小美: «他是我…» — нажми слово',
    scene:`<div class="alw"><div class="alpol"><img src="${FAMP[w]}" alt=""></div><div class="alq"><span class="zh">${t}是谁？</span><span class="py">${pySent('tā shì shéi?')}</span></div></div>`,
    pult:`<div class="fb" id="fb"></div><div class="alk" id="kk">${shuffle(FAMK.slice()).map(x=>`<button class="alb" data-v="${x}"><b class="zh">${x}</b><small>${esc(FAMW[x][0])}</small></button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alb').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фото '+w,g,!tries]);b.classList.add('ok');
     fb(`<span class="zh">${say(w)}。</span> <i>${esc(FAMW[w][2]==='他'?'tā':'tā')} shì wǒ ${esc(FAMW[w][0])}</i>`,'ok');playPhrase(say(w));const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фото '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);fb(famWhy(w,g),'hint');}});
  }else{// 2.2 найди фото по фразе
   const i=k-A.length,w=Bq[i];let tries=0,solved=false;const opts=shuffle(FAMK.slice());
   shell(n,{step:'7.2 · '+(i+1)+' / '+Bq.length,sub:'<b>Найди фото</b>: о ком говорит 小美?',
    scene:`<div class="alf"><span class="zh">${say(w)}。</span><span class="py">${pySent('tā shì wǒ '+FAMW[w][0]+'.')}</span></div><div class="alg" id="kk">${opts.map(x=>`<button class="alp" data-v="${x}"><img src="${FAMP[x]}" alt="фото"></button>`).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
   $$('#kk .alp').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
    if(g===w){solved=true;if(!tries)score++;ans.push(['фраза '+w,g,!tries]);b.classList.add('ok');fb(`Верно: <span class="zh">${w}</span> — ${esc(FAMW[w][1])}`,'ok');const mn=$('#mn');mn.disabled=false;mn.onclick=()=>{k++;one();};}
    else{tries++;if(tries===1){miss.push(w);ans.push(['фраза '+w,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);
     fb(`Это <span class="zh">${g}</span> — ${esc(FAMW[g][1])}. А нужен <span class="zh">${w}</span>: ${FAMW[w][3]==='m'?'мальчик':'девочка'}, ${FAMW[w][4]>0?'старше 小美':FAMW[w][4]<0?'младше 小美':'взрослый'}`,'hint');}});}};
 one();}

/* ================= 3. Собери фразу (плитки, есть лишние) ================= */
const SQPY={'他':'tā','她':'tā','我':'wǒ','你':'nǐ','是':'shì','谁':'shéi','吗':'ma','叫':'jiào','什么':'shénme','名字':'míngzi','哥哥':'gēge','姐姐':'jiějie','弟弟':'dìdi','妹妹':'mèimei'};
// новые слова подписаны пиньинем, знакомые — без; одна плитка лишняя
const SQNEW=['谁','哥哥','姐姐','弟弟','妹妹'];
const SQ=[['Кто он?',['他','是','谁'],['吗'],'？'],['Он мой старший брат.',['他','是','我','哥哥'],['谁'],'。'],
 ['Кто она?',['她','是','谁'],['吗'],'？'],['Она моя младшая сестра.',['她','是','我','妹妹'],['姐姐'],'。'],
 ['Он мой младший брат.',['他','是','我','弟弟'],['吗'],'。'],['Она моя старшая сестра.',['她','是','我','姐姐'],['妹妹'],'。']];
const SIBS=['哥哥','姐姐','弟弟','妹妹'];
function sq(){const n=8;let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=SQ.length)return finish(n,{score,of:SQ.length,miss,ans},`<p>С первой попытки: ${score} из ${SQ.length}.</p><p>Главное: <span class="zh">谁</span> стоит там же, где ответ — <span class="zh">他是谁？ → 他是我哥哥。</span></p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [ru,right,traps,pn]=SQ[k];const bank=shuffle(right.concat(traps)).map((t,i)=>({t,i}));let line=[],tries=0,solved=false;
  shell(n,{step:(k+1)+' / '+SQ.length,sub:'Собери предложение: нажимай плитки по порядку. Одна плитка лишняя — не бери её! Новые слова подписаны пиньинем.',
   scene:`<div class="sqq">«${esc(ru)}»</div><div class="sql" id="sql"></div><div class="sqb" id="sqb"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const tile=(x,cls)=>`<button class="sqt${cls?' '+cls:''}${SQNEW.includes(x.t)?'':' old'}" data-i="${x.i}"><b class="zh">${esc(x.t)}</b>${SQNEW.includes(x.t)?`<small>${esc(SQPY[x.t])}</small>`:''}</button>`;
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
   if(got.includes('吗'))h=right.includes('谁')?'<span class="zh">吗</span> тут не нужен: вопрос уже задаёт <span class="zh">谁</span>.':'Это ответ, а не вопрос: <span class="zh">吗</span> не нужен.';
   else if(got.includes('谁')&&!right.includes('谁'))h='Это ответ, а не вопрос: <span class="zh">谁</span> «кто?» тут лишний.';
   else if(got.includes('什么')&&!right.includes('什么'))h='Спрашиваем «кто?» — это <span class="zh">谁</span>, а не <span class="zh">什么</span>.';
   else if(sib&&gsib&&gsib!==sib)h=`Не тот брат или сестра: <span class="zh">${gsib}</span> — ${esc(FAMW[gsib][1])}. Прочитай ещё раз: «${esc(ru)}»`;
   else if(got.length<right.length)h='Не хватает плитки — прочитай фразу ещё раз';
   else if(right.includes('谁'))h='Порядок как в ответе: <span class="zh">他是我哥哥</span> → <span class="zh">他是谁</span>. 谁 стоит в конце';
   else if(right.includes('叫'))h='Порядок: кто → <span class="zh">叫</span> → <span class="zh">什么</span> → <span class="zh">名字</span>';
   else h='Порядок: кто → <span class="zh">是</span> → <span class="zh">我</span> → кто он мне';
   shake($('#sql'));fb(h,'hint');};
  draw();};
 one();}

/* ================= 4. Мемори — запасная игра (из урока 11) ================= */
const MEM=[['谁','кто?'],['哥哥','старший брат'],['姐姐','старшая сестра'],['弟弟','младший брат'],['妹妹','младшая сестра'],['妈妈','мама'],['爸爸','папа'],['他','он'],['她','она'],['是','являться · да'],['什么','что? какой?'],['名字','имя']];
function memo(){const n=11,L=MEM,NP=L.length;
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
function lad(){const n=12;const L=lS();
 if(lDone())return lEnd();
 shell(n,{step:lPct()+'%',sub:'Новые слова <b>谁 哥哥 姐姐 弟弟 妹妹</b>: восемь ступенек. Верно — слово поднимается на ступеньку. Ошибся — спросим ещё раз, пока не запомнишь.',
  scene:`${ladHTML()}<div class="ldleg">${[1,2,3,4,5,6,7,8].map(i=>`<span><b>${i}</b> ${LPH[i]}</span>`).join('')}</div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn">${L.n?'Продолжить':'Начать'}</button>`});
 $('#mn').onclick=()=>lRound();}
function lRound(){const L=lS();
 const Q=shuffle(LW.filter(w=>{const p=L.ph[w.c];return p<=6||(p<=8&&lOpen7());}));
 if(!Q.length)return lDone()?lEnd():lad();
 let k=0;const next=()=>{if(lDone())return lEnd();if(k>=Q.length)return lRound();const w=Q[k++];lAsk(w,L.ph[w.c],ok=>{L.n++;if(ok){L.ok++;if(L.ph[w.c]<9)L.ph[w.c]++;}
   L.log.push([w.c,L.ph[w.c]-(ok?1:0),ok?1:0]);keep();send('t12p',{pct:lPct(),ph:L.ph,n:L.n,ok:L.ok});next();});};
 next();}
function lAsk(w,p,done){const n=12;let answered=false;window.__lw=w.c;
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
function lEnd(){const n=12,L=lS();const miss=[...new Set(L.log.filter(x=>!x[2]).map(x=>x[0]))];
 const first=L.n?Math.round(L.ok*100/L.n):100;
 finish(n,{score:L.ok,of:L.n,pct:100,miss,log:L.log,ph:L.ph},`<p>Все слова на вершине лесенки! Ответов: ${L.n}, верно: ${L.ok} (${first}%).</p>${miss.length?`<p>Ошибался(ась) на этих словах — можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}<button class="quiet" id="lagain">Пройти лесенку ещё раз</button>`);
 const a=$('#lagain');if(a)a.onclick=()=>{S.l12=null;keep();lad();};}


/* ================= 13. Маджонг новых ключей (по желанию): 讠 隹 女 且 未 弓 ================= */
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
function mahjong(){const n=13;S.m13=S.m13||{r:0,hints:0,mixes:0,errs:0,secs:0};const M=S.m13;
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


const NM_F={'анна':'安娜','мария':'玛丽亚','елена':'叶莲娜','ольга':'奥尔加','наталья':'娜塔莉娅','наталия':'娜塔莉娅','татьяна':'塔季扬娜','ирина':'伊琳娜','светлана':'斯韦特兰娜','екатерина':'叶卡捷琳娜','юлия':'尤利娅','анастасия':'阿纳斯塔西娅','марина':'玛丽娜','оксана':'奥克萨娜','людмила':'柳德米拉','галина':'加琳娜','надежда':'娜杰日达','валентина':'瓦莲京娜','вера':'薇拉','любовь':'柳博芙','нина':'尼娜','алина':'阿琳娜','кристина':'克里斯蒂娜','виктория':'维多利亚','ксения':'克谢尼娅','дарья':'达莉娅','евгения':'叶夫根尼娅','алёна':'阿廖娜','алена':'阿廖娜','яна':'雅娜','лариса':'拉丽莎','альбина':'阿尔宾娜','валерия':'瓦列里娅','полина':'波琳娜','александра':'亚历山德拉','анжела':'安热拉','инна':'英娜','жанна':'冉娜','олеся':'奥列霞','ульяна':'乌里扬娜','диана':'戴安娜','тамара':'塔玛拉','зоя':'卓娅','лилия':'莉莉娅','регина':'雷吉娜','эльвира':'埃尔维拉','гульнара':'古丽娜拉','айгуль':'艾古丽','гузель':'古泽丽','венера':'维涅拉','лейла':'莱拉','динара':'迪娜拉','залина':'扎丽娜','зарина':'扎里娜','мадина':'玛迪娜','амина':'阿米娜','камила':'卡米拉','эльмира':'埃尔米拉','фатима':'法蒂玛','елизавета':'叶莉扎薇塔','софья':'索菲娅','софия':'索菲娅','вероника':'韦罗妮卡','маргарита':'玛格丽塔','карина':'卡琳娜','ангелина':'安格林娜','рената':'雷纳塔','милена':'米莲娜','майя':'玛娅','кира':'基拉','лиана':'莉安娜','алсу':'阿尔苏','снежана':'斯涅扎娜','василиса':'瓦西里萨','злата':'兹拉塔','эвелина':'埃韦莉娜','таисия':'塔伊西娅','афина':'阿菲娜'};
const NM_M={'александр':'亚历山大','алексей':'阿列克谢','андрей':'安德烈','сергей':'谢尔盖','дмитрий':'德米特里','иван':'伊万','михаил':'米哈伊尔','владимир':'弗拉基米尔','николай':'尼古拉','павел':'帕维尔','евгений':'叶夫根尼','максим':'马克西姆','артём':'阿尔乔姆','артем':'阿尔乔姆','денис':'杰尼斯','роман':'罗曼','игорь':'伊戈尔','олег':'奥列格','виктор':'维克多','юрий':'尤里','антон':'安东','руслан':'鲁斯兰','тимур':'帖木儿','ринат':'里纳特','рустам':'鲁斯塔姆','рустем':'鲁斯捷姆','ильдар':'伊尔达尔','марат':'马拉特','айдар':'艾达尔','азат':'阿扎特','рамиль':'拉米尔','ренат':'列纳特','эдуард':'爱德华','вадим':'瓦季姆','константин':'康斯坦丁','станислав':'斯坦尼斯拉夫','вячеслав':'维亚切斯拉夫','валерий':'瓦列里','василий':'瓦西里','пётр':'彼得','петр':'彼得','георгий':'格奥尔基','григорий':'格里戈里','илья':'伊利亚','кирилл':'基里尔','никита':'尼基塔','егор':'叶戈尔','глеб':'格列布','анатолий':'阿纳托利','борис':'鲍里斯','геннадий':'根纳季','леонид':'列昂尼德','ярослав':'雅罗斯拉夫','арсений':'阿尔谢尼','даниил':'丹尼尔','данил':'达尼尔','фёдор':'费奥多尔','федор':'费奥多尔','семён':'谢苗','семен':'谢苗','тимофей':'季莫费','владислав':'弗拉季斯拉夫','ахмед':'艾哈迈德','магомед':'马戈梅德','мурат':'穆拉特','шамиль':'沙米尔','арсен':'阿尔森','альберт':'阿尔贝特','камиль':'卡米尔','тагир':'塔吉尔','фарид':'法里德','рафаэль':'拉斐尔','эльдар':'埃尔达尔','дамир':'达米尔','радмир':'拉德米尔','султан':'苏尔坦','ислам':'伊斯拉姆','расул':'拉苏尔','ильяс':'伊利亚斯','артур':'阿尔图尔','эрик':'埃里克','аркадий':'阿尔卡季','филипп':'菲利普','матвей':'马特维','марк':'马克','лев':'列夫','степан':'斯捷潘','виталий':'维塔利','олжас':'奥尔扎斯','нурлан':'努尔兰','ильнур':'伊利努尔','радик':'拉季克','айрат':'艾拉特','булат':'布拉特','тимерхан':'季梅尔汉','вова':'沃瓦','саша':'萨沙'};
// pinyin of every character the names can use
const NM_PY={'安':'ān','娜':'nà','玛':'mǎ','丽':'lì','亚':'yà','叶':'yè','莲':'lián','奥':'ào','尔':'ěr','加':'jiā','塔':'tǎ','莉':'lì','娅':'yà','季':'jì','扬':'yáng','伊':'yī','琳':'lín','斯':'sī','韦':'wéi','特':'tè','兰':'lán','卡':'kǎ','捷':'jié','尤':'yóu','利':'lì','阿':'ā','纳':'nà','西':'xī','克':'kè','萨':'sà','柳':'liǔ','德':'dé','米':'mǐ','拉':'lā','杰':'jié','日':'rì','达':'dá','瓦':'wǎ','京':'jīng','薇':'wēi','博':'bó','芙':'fú','尼':'ní','里':'lǐ','蒂':'dì','维':'wéi','多':'duō','谢':'xiè','夫':'fū','根':'gēn','廖':'liào','雅':'yǎ','莎':'shā','宾':'bīn','列':'liè','波':'bō','山':'shān','热':'rè','英':'yīng','冉':'rǎn','霞':'xiá','乌':'wū','戴':'dài','卓':'zhuó','雷':'léi','吉':'jí','埃':'āi','古':'gǔ','艾':'ài','泽':'zé','涅':'niè','莱':'lái','迪':'dí','扎':'zhā','法':'fǎ','索':'suǒ','菲':'fēi','妮':'nī','格':'gé','苏':'sū','兹':'zī','大':'dà','烈':'liè','盖':'gài','万':'wàn','哈':'hā','弗':'fú','基':'jī','古':'gǔ','帕':'pà','马':'mǎ','姆':'mǔ','乔':'qiáo','罗':'luó','曼':'màn','戈':'gē','东':'dōng','鲁':'lǔ','帖':'tiè','木':'mù','儿':'ér','爱':'ài','华':'huá','康':'kāng','坦':'tǎn','丁':'dīng','切':'qiè','彼':'bǐ','得':'dé','布':'bù','托':'tuō','鲍':'bào','昂':'áng','丹':'dān','费':'fèi','苗':'miáo','莫':'mò','迈':'mài','梅':'méi','穆':'mù','沙':'shā','森':'sēn','贝':'bèi','斐':'fěi','图':'tú','普':'pǔ','潘':'pān','巴':'bā','比':'bǐ','别':'bié','沃':'wò','武':'wǔ','佳':'jiā','久':'jiǔ','杜':'dù','代':'dài','若':'ruò','茹':'rú','佐':'zuǒ','祖':'zǔ','济':'jì','贾':'jiǎ','科':'kē','库':'kù','洛':'luò','卢':'lú','缪':'miù','诺':'nuò','努':'nǔ','内':'nèi','恩':'ēn','佩':'pèi','皮':'pí','留':'liú','瑟':'sè','夏':'xià','福':'fú','富':'fù','霍':'huò','胡':'hú','赫':'hè','希':'xī','察':'chá','措':'cuò','楚':'chǔ','采':'cǎi','齐':'qí','茨':'cí','恰':'qià','丘':'qiū','奇':'qí','绍':'shào','舒':'shū','舍':'shě','什':'shí','晓':'xiǎo','休':'xiū','厄':'è','约':'yuē','汉':'hàn','沃':'wò','乌':'wū','易':'yì','耶':'yē','拜':'bài','捷':'jié','秋':'qiū','涅':'niè','叶':'yè','翁':'wēng'};
// syllable table: consonant + vowel → character ('' = consonant alone)
const NM_T={
 '':{'а':'阿','о':'奥','у':'乌','ы':'厄','э':'埃','е':'叶','и':'伊','я':'亚','ю':'尤','ё':'约'},
 'б':{'а':'巴','о':'博','у':'布','ы':'贝','э':'贝','е':'别','и':'比','я':'比亚','ю':'比尤','ё':'比奥','':'布'},
 'в':{'а':'瓦','о':'沃','у':'武','ы':'维','э':'韦','е':'韦','и':'维','я':'维亚','ю':'维尤','ё':'维奥','':'夫'},
 'г':{'а':'加','о':'戈','у':'古','ы':'格','э':'格','е':'格','и':'吉','я':'吉亚','ю':'久','ё':'戈','':'格'},
 'д':{'а':'达','о':'多','у':'杜','ы':'德','э':'代','е':'杰','и':'季','я':'佳','ю':'久','ё':'乔','':'德'},
 'ж':{'а':'扎','о':'若','у':'茹','ы':'日','э':'热','е':'热','и':'日','я':'扎','ю':'茹','ё':'若','':'日'},
 'з':{'а':'扎','о':'佐','у':'祖','ы':'济','э':'泽','е':'泽','и':'济','я':'贾','ю':'久','ё':'佐','':'兹'},
 'к':{'а':'卡','о':'科','у':'库','ы':'克','э':'克','е':'克','и':'基','я':'基亚','ю':'丘','ё':'乔','':'克'},
 'л':{'а':'拉','о':'洛','у':'卢','ы':'雷','э':'莱','е':'列','и':'利','я':'利亚','ю':'柳','ё':'廖','':'尔'},
 'м':{'а':'马','о':'莫','у':'穆','ы':'梅','э':'梅','е':'梅','и':'米','я':'米亚','ю':'缪','ё':'苗','':'姆'},
 'н':{'а':'纳','о':'诺','у':'努','ы':'内','э':'内','е':'涅','и':'尼','я':'尼亚','ю':'纽','ё':'尼奥','':'恩'},
 'п':{'а':'帕','о':'波','у':'普','ы':'佩','э':'佩','е':'佩','и':'皮','я':'皮亚','ю':'皮尤','ё':'皮奥','':'普'},
 'р':{'а':'拉','о':'罗','у':'鲁','ы':'雷','э':'雷','е':'列','и':'里','я':'里亚','ю':'留','ё':'廖','':'尔'},
 'с':{'а':'萨','о':'索','у':'苏','ы':'瑟','э':'塞','е':'谢','и':'西','я':'夏','ю':'休','ё':'晓','':'斯'},
 'т':{'а':'塔','о':'托','у':'图','ы':'特','э':'特','е':'捷','и':'季','я':'佳','ю':'久','ё':'乔','':'特'},
 'ф':{'а':'法','о':'福','у':'富','ы':'菲','э':'费','е':'费','и':'菲','я':'菲亚','ю':'菲尤','ё':'菲奥','':'夫'},
 'х':{'а':'哈','о':'霍','у':'胡','ы':'赫','э':'赫','е':'赫','и':'希','я':'希亚','ю':'休','ё':'霍','':'赫'},
 'ц':{'а':'察','о':'措','у':'楚','ы':'齐','э':'采','е':'采','и':'齐','я':'齐亚','ю':'丘','ё':'措','':'茨'},
 'ч':{'а':'恰','о':'乔','у':'丘','ы':'奇','э':'切','е':'切','и':'奇','я':'恰','ю':'丘','ё':'乔','':'奇'},
 'ш':{'а':'沙','о':'绍','у':'舒','ы':'希','э':'舍','е':'舍','и':'希','я':'沙','ю':'舒','ё':'绍','':'什'},
 'щ':{'а':'夏','о':'晓','у':'休','ы':'希','э':'谢','е':'谢','и':'希','я':'夏','ю':'休','ё':'晓','':'希'}};
Object.assign(NM_PY,{'历':'lì','林':'lín','塞':'sài','纽':'niǔ','奥':'ào'});
const NM_FEM={'纳':'娜','马':'玛','利':'莉','里':'丽','沙':'莎','亚':'娅','尼亚':'妮娅'};
function nmTranslit(ru,fem){const w=ru.toLowerCase().replace(/[^а-яё]/g,'');let out='',i=0;const V='аоуыэеияюё';
 while(i<w.length){const c=w[i],nx=w[i+1]||'';
  if(c==='ь'||c==='ъ'){i++;continue;}
  if(c==='й'){out+=(i===w.length-1?'伊':'伊');i++;continue;}
  if(V.includes(c)){let s=NM_T[''][c];if(fem&&c==='я'&&i===w.length-1)s='娅';out+=s;i++;continue;}
  const row=NM_T[c];if(!row){i++;continue;}
  if(V.includes(nx)){let s=row[nx];const last=i+2>=w.length;
   if(fem&&last){if(c==='н'&&nx==='а')s='娜';else if(c==='ш'&&nx==='а')s='莎';else if(c==='м'&&nx==='а')s='玛';else if(nx==='я')s=s.replace(/亚$/,'娅');}
   if(fem&&!last&&(c==='л'&&nx==='и'))s='莉';if(fem&&c==='р'&&nx==='и')s='丽';
   out+=s;i+=2;continue;}
  out+=row[''];i++;}
 return out.slice(0,7);}
function nmName(ru,fem){const k=ru.trim().toLowerCase().replace(/ё/g,m=>m);const D=fem?NM_F:NM_M;
 let hz=D[k]||D[k.replace(/ё/g,'е')]||NM_F[k]||NM_M[k],dict=!!hz;if(!hz)hz=nmTranslit(ru,fem);
 const py=[...hz].map(c=>NM_PY[c]||'');return {ru:ru.trim(),hz,py,dict};}
const KIDS=[{ru:'Радмир',hz:'拉德米尔',py:['lā','dé','mǐ','ěr']},{ru:'Султан',hz:'苏尔坦',py:['sū','ěr','tǎn']},{ru:'Вова',al:['владимир','вова','володя'],hz:'弗拉基米尔',py:['fú','lā','jī','mǐ','ěr']},{ru:'Афина',hz:'阿菲娜',py:['ā','fēi','nà']},{ru:'Семён',al:['семен','семён','сёма','сема'],hz:'谢苗',py:['xiè','miáo']}];
function meName(){const v=(S.name||'').toLowerCase().replace(/ё/g,'е');const k=KIDS.find(x=>v.startsWith(x.ru.toLowerCase().replace(/ё/g,'е').slice(0,3))||(x.al||[]).some(a=>v.startsWith(a.replace(/ё/g,'е'))));
 if(k)return {ru:k.ru,hz:k.hz,py:k.py};const first=(S.name||'').trim().split(/\s+/)[0]||'';const fem=/[ая]$/i.test(first);return nmName(first,fem);}


/* ================= 5. Котёл ключей (игра «Алхимия» из «Каталога возможностей») ================= */
let KCUR=null;const KCSS={};
window.KSAY=async t=>{await playWord(t);};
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
function kotel(){const n=5;
 shell(n,{step:'',sub:'Ключ подсказывает <b>смысл</b>, вторая часть — <b>звучание</b>. Брось ключ в котёл к части — получится иероглиф. Найди все 7.',
  scene:`<div id="kg"></div>`,pult:`<div class="fb" id="fb"></div><button class="quiet" id="sk">Пропустить игру</button>`});
 katMount('alchemy',$('#kg'),r=>{const f=(r.found||[]).length;const res={score:f,of:7,misses:r.misses||0,found:r.found||[]};
  later(()=>{if(KCUR){KCUR.destroy();KCUR=null;}finish(n,res,`<p>Все знаки найдены! Промахов: ${res.misses}.</p><div class="chips">${['谁 讠+隹','姐 女+且','妹 女+未','妈 女+马','吗 口+马','爸 父+巴'].map(x=>`<span class="zh">${x}</span>`).join('')}</div>`);},1800);});
 $('#sk').onclick=()=>{if(confirmSkip())list();};}
const confirmSkip=()=>true;

/* ================= 9. Мой семейный альбом: родные → имена по-китайски → фото → оформление → отправить ================= */
const FAMD=[['baba','爸爸','bàba','папа','他'],['mama','妈妈','māma','мама','她'],['gege','哥哥','gēge','старший брат','他'],['jiejie','姐姐','jiějie','старшая сестра','她'],['didi','弟弟','dìdi','младший брат','他'],['meimei','妹妹','mèimei','младшая сестра','她']];
const FAMM=Object.fromEntries(FAMD.map(f=>[f[0],f]));
const ACOL={ame:['Аметист','#5B3FA8','#8E6FE0','#fff'],sap:['Сапфир','#22408F','#4C78D8','#fff'],lav:['Лаванда','#B9A8EC','#E2D9FA','#2C2248'],
 plum:['Слива','#4E2352','#86478A','#fff'],rose:['Пыльная роза','#A35C78','#D6A0B6','#fff'],night:['Ночь','#22213A','#4A4766','#fff']};
const PETS=[['mao','猫','māo','кошка',''],['gou','狗','gǒu','собака','']];
PETS.forEach(p=>FAMM[p[0]]=p);
const AFR={pol:'Полароид',gold:'Двойная',round:'Круг',tape:'Скотч',arch:'Арка',thin:'Тонкая'};
const AFC={white:['Белая','#FFFFFF'],gold:['Золото','#C9A96A'],silver:['Серебро','#B8BCC8'],lav:['Лаванда','#B9A8EC'],rose:['Роза','#D6A0B6'],sap:['Сапфир','#4C78D8'],plum:['Слива','#86478A'],ink:['Чернила','#2A2748']};
const sv=(b,w,h)=>`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w||400} ${h||500}' preserveAspectRatio='xMidYMid slice'>${b}</svg>`).replace(/'/g,'%27')}')`;
const lgr=(id,a)=>`<linearGradient id='${id}' x1='0' y1='0' x2='0' y2='1'>${a.map((c,i)=>`<stop offset='${i/(a.length-1)}' stop-color='${c}'/>`).join('')}</linearGradient>`;
const STARP=[[30,40,1.6],[90,90,1],[150,30,1.3],[210,70,2],[270,20,1],[340,60,1.5],[380,120,1],[60,160,1.2],[130,200,1.8],[190,150,1],[250,190,1.3],[320,170,1],[20,260,1],[110,300,1.4],[170,250,1],[230,320,1.7],[300,280,1.1],[370,240,1.5],[50,360,1.3],[140,400,1],[200,380,1.2],[280,420,1.6],[350,380,1],[80,460,1.4],[240,470,1],[360,470,1.3]];
const lan=(x,y,s)=>`<g transform='translate(${x} ${y}) scale(${s})'><path d='M0 ${-y/s}V-26' stroke='#E2B84C' stroke-width='${1.4/s}'/><rect x='-9' y='-28' width='18' height='5' rx='2' fill='#E2B84C'/><ellipse rx='22' ry='19' fill='#D2456C'/><ellipse rx='22' ry='19' fill='url(#lg)'/><path d='M0-19v38M-11-16q-6 16 0 32M11-16q6 16 0 32' stroke='#8E1F43' stroke-width='1.4' fill='none' opacity='.7'/><rect x='-9' y='18' width='18' height='5' rx='2' fill='#E2B84C'/><path d='M-3 23v12M0 23v14M3 23v12' stroke='#E2B84C' stroke-width='1.2'/></g>`;
const ABG={
 col:['Цвет альбома',null],
 akv:['Акварель',sv(`<defs><filter id='w' x='-30%' y='-30%' width='160%' height='160%'><feTurbulence type='fractalNoise' baseFrequency='.013' numOctaves='3' seed='7'/><feDisplacementMap in='SourceGraphic' scale='80'/><feGaussianBlur stdDeviation='5'/></filter></defs><rect width='400' height='500' fill='#FBF8F3'/><g filter='url(#w)' opacity='.85'><circle cx='60' cy='70' r='120' fill='#C9B8F2'/><circle cx='350' cy='160' r='105' fill='#A9CBF5'/><circle cx='280' cy='450' r='135' fill='#EBC0D3'/><circle cx='30' cy='420' r='95' fill='#B7A3EE'/><circle cx='200' cy='260' r='60' fill='#DCD3F7'/></g>`)],
 paper:['Бумага',sv(`<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45 0 0 0 0 .38 0 0 0 0 .3 0 0 0 .13 0'/></filter><rect width='400' height='500' fill='#F5EFE3'/><rect width='400' height='500' filter='url(#n)'/><rect x='14' y='14' width='372' height='472' fill='none' stroke='#C9A96A' stroke-width='1.5' opacity='.6'/>`)],
 mount:['Горы',sv(`<defs>${lgr('s',['#251C58','#6E53C4','#E9B9CF'])}</defs><rect width='400' height='500' fill='url(#s)'/><circle cx='300' cy='130' r='34' fill='#FCEBD0'/><circle cx='300' cy='130' r='60' fill='#FCEBD0' opacity='.15'/><path d='M0 320L70 240 120 285 190 200 260 275 320 225 400 295V500H0z' fill='#5A46A8' opacity='.7'/><path d='M0 375L60 315 130 365 210 295 280 355 350 315 400 345V500H0z' fill='#3E2F86' opacity='.92'/><path d='M0 440L90 392 170 432 250 380 330 425 400 400V500H0z' fill='#22194F'/><rect y='330' width='400' height='30' fill='#fff' opacity='.06'/>`)],
 lant:['Фонарики',sv(`<defs>${lgr('s',['#17133A','#3B2E7E','#5B45A6'])}<radialGradient id='lg' cx='.35' cy='.35' r='.7'><stop offset='0' stop-color='#FFD3A8' stop-opacity='.75'/><stop offset='1' stop-color='#D2456C' stop-opacity='0'/></radialGradient></defs><rect width='400' height='500' fill='url(#s)'/>${[[40,380,14],[120,300,22],[300,420,16],[350,260,10],[200,460,9]].map(([x,y,r])=>`<circle cx='${x}' cy='${y}' r='${r}' fill='#FFD3A8' opacity='.12'/>`).join('')}${lan(70,120,1.1)}${lan(200,80,.8)}${lan(330,150,1.25)}${lan(140,230,.6)}${lan(260,260,.7)}`)],
 stars:['Звёзды',sv(`<defs>${lgr('s',['#141133','#2F2672','#5A4BA8'])}</defs><rect width='400' height='500' fill='url(#s)'/>${STARP.map(([x,y,r])=>`<circle cx='${x}' cy='${y}' r='${r}' fill='#fff' opacity='${.5+r/4}'/>`).join('')}<path d='M330 80c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z' fill='#FCEBD0'/><path d='M70 330c1 6 3 8 9 9-6 1-8 3-9 9-1-6-3-8-9-9 6-1 8-3 9-9z' fill='#FCEBD0'/>`)],
 sakura:['Цветы сливы',sv(`<defs>${lgr('s',['#FBEFF4','#F1E9FB'])}</defs><rect width='400' height='500' fill='url(#s)'/><path d='M400 40C330 70 290 110 250 170S170 250 120 270M290 112c-20-30-30-45-60-55M210 220c10 30 5 50-10 70' stroke='#6B4A5A' stroke-width='6' fill='none' stroke-linecap='round'/>${[[330,62,1],[262,150,1.2],[230,60,.9],[190,232,1],[140,262,.85],[200,286,.8],[300,100,.7],[60,420,.9],[340,430,1.1]].map(([x,y,s])=>`<g transform='translate(${x} ${y}) scale(${s})'>${[0,72,144,216,288].map(a=>`<ellipse cy='-9' rx='7' ry='9' fill='#F4B6CB' stroke='#E08AAB' stroke-width='1' transform='rotate(${a})'/>`).join('')}<circle r='3.5' fill='#E8A23C'/></g>`).join('')}`)]};
const ADARK={mount:1,lant:1,stars:1};
const bgCss=A=>{const b=ABG[A.bg]&&ABG[A.bg][1];if(b)return `background:${b} center/cover`;const c=ACOL[A.color]||ACOL.ame;return `background:linear-gradient(160deg,${c[1]},${c[2]})`;};
const COVS=['mount','lant','sakura','stars','akv'];
const AST={
 star:'<svg viewBox="0 0 48 48"><path d="M24 3l6 13 14 1.6-10.6 9.6 3 14L24 34l-12.4 7.2 3-14L4 17.6 18 16z" fill="#F2C14E" stroke="#B98A1E" stroke-width="2" stroke-linejoin="round"/></svg>',
 heart:'<svg viewBox="0 0 48 48"><path d="M24 42S5 30 5 17a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 13-19 25-19 25z" fill="#E4608C" stroke="#A3214F" stroke-width="2"/></svg>',
 cloud:'<svg viewBox="0 0 48 48"><path d="M13 36a9 9 0 0 1-1-18 12 12 0 0 1 23 2 8 8 0 0 1 1 16z" fill="#fff" stroke="#8FA4D8" stroke-width="2.4"/></svg>',
 lantern:'<svg viewBox="0 0 48 48"><path d="M24 2v6" stroke="#B98A1E" stroke-width="2.4"/><rect x="17" y="7" width="14" height="4" rx="1.5" fill="#E2B84C"/><ellipse cx="24" cy="24" rx="15" ry="13" fill="#C8355E"/><path d="M24 11v26M15 14q-4 10 0 20M33 14q4 10 0 20" stroke="#8E1F43" stroke-width="1.6" fill="none"/><rect x="17" y="36" width="14" height="4" rx="1.5" fill="#E2B84C"/><path d="M22 40v6M26 40v6" stroke="#E2B84C" stroke-width="2"/></svg>',
 flower:'<svg viewBox="0 0 48 48"><g fill="#F6B8CF" stroke="#D97AA0" stroke-width="1.6">'+[0,72,144,216,288].map(a=>`<ellipse cx="24" cy="12" rx="7" ry="10" transform="rotate(${a} 24 24)"/>`).join('')+'</g><circle cx="24" cy="24" r="5" fill="#F2C14E"/></svg>',
 moon:'<svg viewBox="0 0 48 48"><path d="M30 5a19 19 0 1 0 13 30A16 16 0 0 1 30 5z" fill="#F7E3A1" stroke="#C9A74A" stroke-width="2"/></svg>',
 spark:'<svg viewBox="0 0 48 48"><path d="M24 4c2 12 8 18 20 20-12 2-18 8-20 20-2-12-8-18-20-20 12-2 18-8 20-20z" fill="#B9A8EC" stroke="#6A4FB8" stroke-width="1.8"/></svg>',
 note:'<svg viewBox="0 0 48 48"><path d="M18 34V10l20-5v24" stroke="#4C5FD5" stroke-width="3" fill="none"/><ellipse cx="13" cy="35" rx="6" ry="4.5" fill="#4C5FD5"/><ellipse cx="33" cy="30" rx="6" ry="4.5" fill="#4C5FD5"/></svg>',
 bow:'<svg viewBox="0 0 48 48"><path d="M24 22C16 10 5 10 5 20s11 10 19 2zM24 22c8-12 19-12 19-2s-11 10-19 2z" fill="#E98AAE" stroke="#A3214F" stroke-width="1.8"/><path d="M21 25l-6 17 5-2 3 4 1-19M27 25l6 17-5-2-3 4-1-19" fill="#D9668F" stroke="#A3214F" stroke-width="1.6" stroke-linejoin="round"/><circle cx="24" cy="23" r="4.5" fill="#F4B6CB" stroke="#A3214F" stroke-width="1.6"/></svg>',
 crown:'<svg viewBox="0 0 48 48"><path d="M6 36L4 14l11 9 9-15 9 15 11-9-2 22z" fill="#F2C14E" stroke="#B98A1E" stroke-width="2" stroke-linejoin="round"/><rect x="6" y="36" width="36" height="6" rx="2" fill="#E2B84C" stroke="#B98A1E" stroke-width="2"/><circle cx="24" cy="28" r="3.5" fill="#C8355E"/><circle cx="14" cy="30" r="2.5" fill="#4C78D8"/><circle cx="34" cy="30" r="2.5" fill="#4C78D8"/></svg>',
 butterfly:'<svg viewBox="0 0 48 48"><path d="M24 22C18 6 4 6 5 16s9 10 19 8zM24 22c6-16 20-16 19-6s-9 10-19 8z" fill="#9E86EC" stroke="#5B3FA8" stroke-width="1.6"/><path d="M24 25c-8 0-15 4-13 11s9 2 13-8zM24 25c8 0 15 4 13 11s-9 2-13-8z" fill="#80BDF7" stroke="#3D63B8" stroke-width="1.6"/><path d="M24 14v26" stroke="#2C2248" stroke-width="2.6" stroke-linecap="round"/><path d="M24 14l-4-6M24 14l4-6" stroke="#2C2248" stroke-width="1.4"/></svg>',
 fan:'<svg viewBox="0 0 48 48"><path d="M24 40L5 20a26 26 0 0 1 38 0z" fill="#B9A8EC" stroke="#5B3FA8" stroke-width="1.8" stroke-linejoin="round"/>'+[-36,-18,0,18,36].map(a=>`<path d="M24 40V12" stroke="#5B3FA8" stroke-width="1.2" transform="rotate(${a} 24 40)"/>`).join('')+'<path d="M12 22q12-8 24 0" stroke="#C8355E" stroke-width="2" fill="none"/><circle cx="24" cy="40" r="3" fill="#E2B84C"/></svg>',
 paw:'<svg viewBox="0 0 48 48"><g fill="#8E6FE0" stroke="#4E3596" stroke-width="1.4"><ellipse cx="24" cy="32" rx="11" ry="9"/><ellipse cx="11" cy="20" rx="4.5" ry="6"/><ellipse cx="19" cy="12" rx="4.5" ry="6"/><ellipse cx="29" cy="12" rx="4.5" ry="6"/><ellipse cx="37" cy="20" rx="4.5" ry="6"/></g></svg>',
 camera:'<svg viewBox="0 0 48 48"><rect x="5" y="14" width="38" height="26" rx="5" fill="#4C5FD5" stroke="#22408F" stroke-width="2"/><path d="M17 14l3-5h8l3 5" fill="#4C5FD5" stroke="#22408F" stroke-width="2" stroke-linejoin="round"/><circle cx="24" cy="27" r="8" fill="#DCE4FA" stroke="#22408F" stroke-width="2"/><circle cx="24" cy="27" r="3.5" fill="#22408F"/><circle cx="37" cy="19" r="1.8" fill="#F2C14E"/></svg>',
 kite:'<svg viewBox="0 0 48 48"><path d="M24 3l15 15-15 17L9 18z" fill="#E4608C" stroke="#A3214F" stroke-width="1.8" stroke-linejoin="round"/><path d="M24 3v32M9 18h30" stroke="#A3214F" stroke-width="1.2"/><path d="M24 35q-4 4 0 6t0 6" stroke="#5B3FA8" stroke-width="1.6" fill="none"/><path d="M21 39l3 1 3-1M21 44l3 1 3-1" stroke="#F2C14E" stroke-width="2"/></svg>',
 bamboo:'<svg viewBox="0 0 48 48"><g stroke="#3F7F7A" stroke-width="1.6"><rect x="15" y="4" width="8" height="40" rx="3" fill="#7CC4BE"/><path d="M15 16h8M15 30h8"/><path d="M23 14q10-6 18-4-8 6-18 6M23 28q8-2 14 2-8 2-14 0" fill="#5CC2BE"/></g></svg>'};
const ASTN={star:'звезда',heart:'сердце',cloud:'облако',lantern:'фонарик',flower:'цветок',moon:'луна',spark:'искра',note:'нота',bow:'бантик',crown:'корона',butterfly:'бабочка',fan:'веер',paw:'лапка',camera:'фотоаппарат',kite:'воздушный змей',bamboo:'бамбук'};
const AMAX=6;
const alS=()=>{S.alb=S.alb||{fam:[],pets:[],names:{},photo:{},color:'ame',frame:'pol',fc:'white',bg:'akv',cov:'mount',st:['star','flower'],step:1};const A=S.alb;
 A.pets=A.pets||[];A.fc=A.fc||'white';A.bg=A.bg||'col';A.cov=A.cov||'mount';return A;};
const pyJ=a=>(a||[]).map((x,i)=>i&&/^[aoeāáǎàōóǒòēéěè]/.test(x)?"'"+x:x).join('');
const nmCap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const alKeys=A=>(A.fam||[]).concat(A.pets||[]);
// кусочки альбома (и для ребёнка, и для кабинета учителя)
function alStk(A,i,two){const st=(A.st||[]).filter(k=>AST[k]);if(!st.length)return '';
 let h=`<i class="ast a${i%4}">${AST[st[i%st.length]]}</i>`;if(two&&st.length>1)h+=`<i class="ast a${(i+2)%4}">${AST[st[(i+1)%st.length]]}</i>`;return h;}
function alPhoto(A,k,i,src,two){const f=FAMM[k],ph=src(k);return `<div class="aph">${ph?`<img src="${ph}" alt="">`:`<span class="apn"><b class="zh">${f[1]}</b></span>`}${alStk(A,i,two)}</div>`;}
function alText(A,k){const f=FAMM[k],nm=A.names[k]||{};
 if(!f[4])return `<span class="zh"><b class="apet">${f[1]}</b> ${esc(nm.hz||'…')}</span><small class="py">${esc(`${f[2]} · ${nmCap(pyJ(nm.py))}`)}</small><small>${esc(nmCap(f[3]))}: ${esc(nm.ru||'')}</small>`;
 return `<span class="zh">${f[4]}是我${f[1]}。${f[4]}叫${esc(nm.hz||'…')}。</span><small class="py">${esc(`Tā shì wǒ ${f[2]}. Tā jiào ${nmCap(pyJ(nm.py))}.`)}</small><small>${esc(nmCap(f[3]))}: ${esc(nm.ru||'')}</small>`;}
function alCover(A,src){const c=ACOL[A.color]||ACOL.ame,me=A.me||meName();const ph=A.cov==='ph'&&src('cov');const sc=ABG[A.cov]&&ABG[A.cov][1];
 return `<div class="acov" style="--a1:${c[1]};--a2:${c[2]};--af:${c[3]}"><div class="acim" style="${ph?'':`background:${sc||ABG.mount[1]} center/cover`}">${ph?`<img src="${ph}" alt="">`:''}${alStk(A,0)}</div>
  <div class="acpl"><small>Мой альбом</small><b class="zh">我叫${esc(me.hz)}</b><span class="py">Wǒ jiào ${esc(nmCap(pyJ(me.py)))}</span><span>${esc(me.ru)}</span></div></div>`;}
function albumHTML(A,src){const c=ACOL[A.color]||ACOL.ame;const fc=(AFC[A.fc]||AFC.white)[1];
 return `<div class="alb2${ADARK[A.bg]?' dark':''}" style="${bgCss(A)};--a1:${c[1]};--a2:${c[2]};--af:${c[3]};--fc:${fc}">${alCover(A,src)}
  ${alKeys(A).map((k,i)=>`<div class="apg fr-${A.frame}">${alPhoto(A,k,i+1,src)}<div class="atx">${alText(A,k)}</div></div>`).join('')}</div>`;}
// книжечка: листы перелистываются
function bookHTML(A,src){const c=ACOL[A.color]||ACOL.ame;const fc=(AFC[A.fc]||AFC.white)[1],me=A.me||meName();
 const pg=(h,cl)=>`<div class="bpg ${cl||''}">${h}</div>`;
 const P=[pg(alCover(A,src),'bcov'),pg(`<div class="bin"><small>Моя семья</small><b class="zh">我叫${esc(me.hz)}</b><span class="py">Wǒ jiào ${esc(nmCap(pyJ(me.py)))}</span><span>${esc(me.ru)}</span>${alStk(A,1,1)}</div>`,'bbg')];
 alKeys(A).forEach((k,i)=>P.push(pg(`<div class="bpc fr-${A.frame}">${alPhoto(A,k,i+2,src,1)}<div class="atx">${alText(A,k)}</div></div>`,'bbg')));
 if(P.length%2)P.push(pg(`<div class="bin bend">${alStk(A,3,1)}<b class="zh">再见！</b><span class="py">Zàijiàn!</span></div>`,'bbg'));
 P.push(pg(`<div class="bback"><b class="zh">${esc(me.hz)}</b></div>`,'bcov2'));if(P.length%2)P.splice(P.length-1,0,pg('','bbg'));
 const L=[];for(let j=0;j<P.length;j+=2)L.push(`<div class="blf" data-j="${j/2}"><div class="bfa">${P[j]}</div><div class="bba">${P[j+1]}</div></div>`);
 return `<div class="bkw"><div class="bk${ADARK[A.bg]?' dark':''}" data-at="0" style="--bgp:${(ABG[A.bg]&&ABG[A.bg][1])||'none'};--a1:${c[1]};--a2:${c[2]};--af:${c[3]};--fc:${fc}">${L.join('')}</div>
  <div class="bknav"><button class="bkb" data-d="-1" aria-label="Назад">‹</button><span class="bkn"></span><button class="bkb" data-d="1" aria-label="Дальше">›</button></div></div>`;}
function bookMount(w){const bk=w.querySelector('.bk'),L=[...bk.querySelectorAll('.blf')],N=L.length;let at=0;
 const set=()=>{bk.dataset.at=at;bk.classList.toggle('closed0',at===0);bk.classList.toggle('closedN',at===N);
  L.forEach((l,j)=>{l.classList.toggle('fl',j<at);l.style.zIndex=j<at?j+1:N-j;});
  w.querySelector('.bkn').textContent=at===0?'Обложка':at===N?'Конец':`${at*2}–${at*2+1} из ${N*2}`;
  w.querySelector('[data-d="-1"]').disabled=at===0;w.querySelector('[data-d="1"]').disabled=at===N;};
 const go=d=>{at=Math.max(0,Math.min(N,at+d));set();};
 w.querySelectorAll('.bkb').forEach(b=>b.onclick=()=>go(+b.dataset.d));
 bk.onclick=e=>{const r=bk.getBoundingClientRect();go(e.clientX>r.left+r.width/2?1:-1);};
 let sx=null;bk.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;},{passive:true});
 bk.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>40){e.preventDefault();go(dx<0?1:-1);}});
 set();return go;}
// сжимаем фото в телефоне: длинная сторона 560 px, JPEG — чтобы быстро отправилось
function shrink(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,560/Math.max(im.width,im.height));
 const cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',.8));};im.src=fr.result;};fr.readAsDataURL(file);});}
const dataBlob=u=>{const [h,b]=u.split(',');const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:(h.match(/data:([^;]+)/)||[])[1]||'image/jpeg'});};
async function upload(item,blob){if(isTest())return true;if(!S.sid)return false;
 for(let k=0;k<3;k++){try{const r=await fetch(API+'audio?hw='+HW_ID+'&sid='+encodeURIComponent(S.sid)+'&item='+item,{method:'POST',headers:{'Content-Type':blob.type||'audio/webm'},body:blob});if(r.ok)return true;}catch(e){}await new Promise(r=>setTimeout(r,1500*(k+1)));}
 return false;}
function myAlbum(){const n=9;const A=alS();A.me=meName();const NS=6;
 const go=s=>{A.step=s;keep();const y=scrollY;draw();scrollTo(0,Math.min(y,scrollY+0));};
 const card=([k,z,p,r])=>`<button class="afk${alKeys(A).includes(k)?' on':''}" data-k="${k}"><b class="zh">${z}</b><span class="py">${esc(p)}</span><small>${esc(r)}</small><i>${IC.ok}</i></button>`;
 const pick=(sel,cb)=>$$(sel).forEach(b=>b.onclick=()=>{$$(sel).forEach(x=>x.classList.toggle('on',x===b));cb(b);keep();});
 const draw=()=>{const s=A.step||1;
  if(s===1){// кто в семье + питомцы
   shell(n,{step:`9.1 / ${NS}`,sub:'<b>Кто в твоей семье?</b> Выбери, кого поместить в альбом (можно и всех).',
    scene:`<div class="afam">${FAMD.map(card).join('')}</div><h3 class="apt">Бонус: питомцы <small>если есть</small></h3><div class="afam apets">${PETS.map(card).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: имена</button>`});
   $$('.afk').forEach(b=>b.onclick=()=>{const k=b.dataset.k,isP=PETS.some(p=>p[0]===k),key=isP?'pets':'fam',src=isP?PETS:FAMD;
    A[key]=A[key].includes(k)?A[key].filter(x=>x!==k):src.map(f=>f[0]).filter(x=>x===k||A[key].includes(x));keep();b.classList.toggle('on');upd();});
   const upd=()=>{$('#mn').disabled=A.fam.length<1;fb(A.fam.length?'В альбоме: '+alKeys(A).map(k=>FAMM[k][1]).join(' · '):'Выбери хотя бы одного из родных','');};upd();
   $('#mn').onclick=()=>go(2);return;}
  if(s===2){// имена
   shell(n,{step:`9.2 / ${NS}`,sub:'Впиши <b>имена</b> русскими буквами — они превратятся в китайские, как на уроке.',
    scene:`<div class="anm">${alKeys(A).map(k=>{const f=FAMM[k],nm=A.names[k];return `<label class="anr"><span><b class="zh">${f[1]}</b><small>${esc(f[3])}</small></span><input class="inp" data-k="${k}" maxlength="20" placeholder="${f[4]?'Имя':'Кличка'}" value="${esc(nm?nm.ru:'')}"><em data-o="${k}">${nm?`<b class="zh">${esc(nm.hz)}</b> <span class="py">${esc(nmCap(pyJ(nm.py)))}</span>`:''}</em></label>`;}).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: фото</button><button class="quiet" id="bk2">Назад</button>`});
   const fem=k=>FAMM[k][4]==='她';
   $$('.anm .inp').forEach(i=>i.oninput=()=>{fb('','');const k=i.dataset.k,v=i.value.trim();const o=$(`[data-o="${k}"]`);
    if(/[а-яё]{2}/i.test(v)){A.names[k]=nmName(nmCap(v),fem(k));o.innerHTML=`<b class="zh">${esc(A.names[k].hz)}</b> <span class="py">${esc(nmCap(pyJ(A.names[k].py)))}</span>`;}else{delete A.names[k];o.innerHTML='';}keep();});
   $('#bk2').onclick=()=>go(1);
   $('#mn').onclick=()=>{const left=alKeys(A).filter(k=>!A.names[k]);if(left.length){fb('Впиши имя русскими буквами: '+left.map(k=>FAMM[k][3]).join(', '),'hint');return;}go(3);};return;}
  if(s===3){// фото
   shell(n,{step:`9.3 / ${NS}`,sub:'Добавь <b>фото</b> родных, если хочешь. Можно и без фото — тогда будет красивая карточка.',
    scene:`<div class="aphs">${alKeys(A).map(k=>{const f=FAMM[k],ph=A.photo[k];return `<div class="apc"><div class="apf">${ph?`<img src="${ph}" alt="">`:`<b class="zh">${f[1]}</b>`}</div><small>${esc(f[3])} · ${esc(A.names[k].ru)}</small>
     <label class="quiet apb">${ph?'Заменить фото':'Добавить фото'}<input type="file" accept="image/*" data-k="${k}" hidden></label>${ph?`<button class="quiet apx" data-x="${k}">Убрать</button>`:''}</div>`;}).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: обложка</button><button class="quiet" id="bk2">Назад</button>`});
   $$('.aphs input[type=file]').forEach(i=>i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;fb('Загружаю фото…','');
    try{A.photo[i.dataset.k]=await shrink(f);try{keep();}catch(e){}fb('Фото добавлено','ok');const y=scrollY;draw();scrollTo(0,y);}catch(e){fb('Это фото не открылось — попробуй другое','hint');}});
   $$('.apx').forEach(b=>b.onclick=()=>{delete A.photo[b.dataset.x];keep();const y=scrollY;draw();scrollTo(0,y);});
   $('#bk2').onclick=()=>go(2);$('#mn').onclick=()=>go(4);return;}
  const prev=()=>{$('#apv').innerHTML=albumHTML(Object.assign({},A,{fam:A.fam.slice(0,1),pets:[]}),k=>A.photo[k]);};
  if(s===4){// обложка, фон, цвет
   const cg=()=>{const c=ACOL[A.color]||ACOL.ame;return `linear-gradient(135deg,${c[1]},${c[2]})`;};
   shell(n,{step:`9.4 / ${NS}`,sub:'Выбери <b>обложку</b> и <b>фон</b> страниц.',
    scene:`<div class="ados"><h3>Обложка</h3><div class="acvs">${COVS.map(k=>`<button class="acvb${A.cov===k?' on':''}" data-v="${k}"><i style="background:${ABG[k][1]} center/cover"></i><small>${ABG[k][0]}</small></button>`).join('')}
      <label class="acvb acvp${A.cov==='ph'?' on':''}"><i>${A.photo.cov?`<img src="${A.photo.cov}" alt="">`:'<b>+</b>'}</i><small>${A.photo.cov?'Моё фото':'Своё фото'}</small><input type="file" accept="image/*" data-k="cov" hidden></label></div>
     <h3>Фон страниц</h3><div class="abgs">${Object.entries(ABG).map(([k,[t,b]])=>`<button class="abgb${A.bg===k?' on':''}" data-b="${k}"><i style="background:${b?b+' center/cover':cg()}"></i><small>${t}</small></button>`).join('')}</div>
     <h3>Цвет альбома</h3><div class="aco">${Object.entries(ACOL).map(([k,c])=>`<button class="acb${A.color===k?' on':''}" data-c="${k}" style="--a1:${c[1]};--a2:${c[2]}"><i></i><small>${c[0]}</small></button>`).join('')}</div>
     <h3>Так будет выглядеть</h3><div id="apv" class="apv"></div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: рамки и стикеры</button><button class="quiet" id="bk2">Назад</button>`});
   pick('.acvs button',b=>{A.cov=b.dataset.v;$('.acvp').classList.remove('on');prev();});
   $('.acvp input').onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;fb('Загружаю фото…','');
    try{A.photo.cov=await shrink(f);A.cov='ph';keep();const y=scrollY;draw();scrollTo(0,y);fb('Фото на обложке','ok');}catch(er){fb('Это фото не открылось — попробуй другое','hint');}};
   pick('.abgb',b=>{A.bg=b.dataset.b;prev();});
   pick('.acb',b=>{A.color=b.dataset.c;$('.abgb[data-b="col"] i').style.background=cg();prev();});
   prev();$('#bk2').onclick=()=>go(3);$('#mn').onclick=()=>go(5);return;}
  if(s===5){// рамки и стикеры
   shell(n,{step:`9.5 / ${NS}`,sub:'Укрась альбом: <b>рамки</b> для фото и <b>стикеры</b>.',
    scene:`<div class="ados"><h3>Рамка для фото</h3><div class="afr">${Object.entries(AFR).map(([k,t])=>`<button class="afb${A.frame===k?' on':''}" data-f="${k}"><i class="fr-${k}"><span></span></i><small>${t}</small></button>`).join('')}</div>
     <h3>Цвет рамки</h3><div class="afcs">${Object.entries(AFC).map(([k,[t,c]])=>`<button class="afcb${A.fc===k?' on':''}" data-fc="${k}"><i style="background:${c}"></i><small>${t}</small></button>`).join('')}</div>
     <h3>Стикеры <small>(до ${AMAX})</small></h3><div class="ast2">${Object.keys(AST).map(k=>`<button class="asb${A.st.includes(k)?' on':''}" data-s="${k}" aria-label="${ASTN[k]}">${AST[k]}</button>`).join('')}</div>
     <h3>Так будет выглядеть</h3><div id="apv" class="apv"></div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: мой альбом</button><button class="quiet" id="bk2">Назад</button>`});
   const fcs=()=>$('.afr').style.setProperty('--fc',(AFC[A.fc]||AFC.white)[1]);fcs();
   pick('.afb',b=>{A.frame=b.dataset.f;prev();});
   pick('.afcb',b=>{A.fc=b.dataset.fc;fcs();prev();});
   $$('.asb').forEach(b=>b.onclick=()=>{const k=b.dataset.s;if(A.st.includes(k))A.st=A.st.filter(x=>x!==k);else{if(A.st.length>=AMAX){fb(`Можно до ${AMAX} стикеров — убери один`,'hint');return;}A.st.push(k);}keep();b.classList.toggle('on');fb('','');prev();});
   prev();$('#bk2').onclick=()=>go(4);$('#mn').onclick=()=>go(6);return;}
  // 6: книжечка и отправка
  shell(n,{step:`9.6 / ${NS}`,sub:'Твой альбом готов! Полистай книжечку и отправь учителю — на уроке ты её покажешь.',
   scene:`<div class="abk">${bookHTML(A,k=>A.photo[k])}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Отправить учителю</button><button class="quiet" id="bk2">Изменить оформление</button>`});
  bookMount($('.abk .bkw'));
  $('#bk2').onclick=()=>go(4);
  $('#mn').onclick=async()=>{const mn=$('#mn');mn.disabled=true;mn.textContent='Отправляю…';let ok=true;const ph=[];
   const keys=alKeys(A).concat(A.cov==='ph'?['cov']:[]);
   for(const k of keys){if(!A.photo[k])continue;const sent=await upload('ph_'+k,dataBlob(A.photo[k]));if(sent)ph.push(k);else ok=false;}
   if(!ok){mn.disabled=false;mn.textContent='Отправить ещё раз';fb('Не все фото отправились. Проверь интернет и нажми ещё раз.','hint');return;}
   const res={score:1,of:1,fam:A.fam,pets:A.pets,names:A.names,me:A.me,color:A.color,frame:A.frame,fc:A.fc,bg:A.bg,cov:A.cov,st:A.st,photos:ph};A.sent=Date.now();keep();
   finish(n,res,`<p>Альбом отправлен учителю! На уроке ты сможешь его показать.</p><p>Теперь задание 10: расскажи о семье по своему альбому.</p>`);};};
 draw();}
/* ================= 10. Рассказ о семье по своему альбому — запись для учителя ================= */
function monoLines(A){const me=A.me||meName();const L=[['你好！我叫'+me.hz+'。','Nǐ hǎo! Wǒ jiào '+nmCap(pyJ(me.py))+'.','Привет! Меня зовут '+me.ru+'.']];
 A.fam.forEach(k=>{const f=FAMM[k],nm=A.names[k]||{};L.push([`${f[4]}是我${f[1]}，${f[4]}叫${nm.hz}。`,`Tā shì wǒ ${f[2]}, tā jiào ${nmCap(pyJ(nm.py))}.`,`${f[4]==='她'?'Она моя':'Он мой'} ${f[3]}, ${f[4]==='她'?'её':'его'} зовут ${nm.ru}.`]);});
 L.push(['你叫什么名字？','Nǐ jiào shénme míngzi?','А как тебя зовут?']);return L;}
function mono(){const n=10;const A=S.alb;
 if(!A||!A.fam||!A.fam.length||!A.fam.every(k=>A.names[k])){shell(n,{step:'',sub:'Рассказ строится по твоему альбому.',
   scene:`<div class="fin-box"><h2>Сначала сделай задание 9</h2><p>Выбери родных и впиши их имена в альбом — и рассказ появится здесь сам.</p></div>`,
   pult:`<button class="main" id="mn">Задание 9: Мой семейный альбом</button>`});$('#mn').onclick=()=>TASKS[9].run();return;}
 const L=monoLines(A);
 shell(n,{step:'',sub:'Прочитай рассказ <b>вслух</b> и запиши себя: нажми на микрофон, прочитай всё подряд, нажми «стоп». Можно перезаписать.',
  scene:`<div class="mono">${L.map(([z,p,r])=>`<div class="mnl"><span class="zh">${esc(z)}</span><small class="py">${esc(p)}</small><small>${esc(r)}</small></div>`).join('')}</div><div id="rb" class="rbx"></div>`,
  pult:`<div class="fb" id="fb"></div><button class="quiet" id="nm">Не получается записать — расскажу на уроке</button>`});
 recBox($('#rb'),'mono',120,sec=>finish(n,{score:1,of:1,sec,text:L.map(x=>x[0]).join('')},`<p>Запись отправлена учителю (${sec} сек.). Молодец!</p>`),
  ()=>finish(n,{score:0,of:1,noMic:true,text:L.map(x=>x[0]).join('')},'<p>Хорошо! Расскажи это учителю на уроке.</p>'));
 $('#nm').onclick=()=>finish(n,{score:0,of:1,noMic:true,text:L.map(x=>x[0]).join('')},'<p>Хорошо! Расскажи это учителю на уроке.</p>');}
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
    if(!ok){b.disabled=false;b.textContent='Отправить ещё раз';toast('Не получилось отправить. Проверь интернет и нажми ещё раз.');return;}
    onSent(Math.round(dur));};};
  REC.start(1000);t0=Date.now();mic.classList.add('on');mic.innerHTML=IC.pause;rv.innerHTML='';
  tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);if(!document.body.contains(tmr)){clearInterval(tick);try{REC.stop()}catch(e){}return;}tmr.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=maxS&&REC.state==='recording')REC.stop();},250);};}


/* ================= список, старт, итоги ================= */
const MAIN=[...Array(NALL).keys()].map(i=>i+1).filter(i=>!TASKS[i].opt),OPT=[...Array(NALL).keys()].map(i=>i+1).filter(i=>TASKS[i].opt);
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>ДЗ 14 · Кто это?</h2>
  <p class="lead">Сначала фонетика и повторение, потом новые слова 谁 哥 弟 姐 妹 и твой семейный альбом. Делай по номерам.</p>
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

