/* ---------- данные ---------- */
const TASKS=[null,
 {t:'Повторяем наши иероглифы',s:'Тренировка 8 фаз в «Карточках»',run:()=>cards()},
 {t:'Ключ подсказывает смысл',s:'Смотри, как из ключа вырастают слова',run:()=>grow()},
 {t:'Подбери ключ и напиши его',s:'Знаешь смысл — найди ключ и допиши сам',run:()=>fixKey()},
 {t:'Новые звуки: n или ng',s:'Первая тренировка: слушаем пары',run:()=>pairs()},
 {t:'Носовой или нет?',s:'Слушай и выбирай 1 или 2',run:()=>nasal()},
 {t:'Пиньинь на слух',s:'Голос учителя: z c s, g k h, n l и тоны',run:()=>hear()},
 {t:'Маджонг ключей',s:'Игра: снимай пары с одинаковым ключом',run:()=>mahjong()}];
const NT=TASKS.length-1;
const IMGS=new Set(/*__IMGS__*/[]);
const TONES={'ā':1,'á':2,'ǎ':3,'à':4,'ē':1,'é':2,'ě':3,'è':4,'ō':1,'ó':2,'ǒ':3,'ò':4,'ī':1,'í':2,'ǐ':3,'ì':4,'ū':1,'ú':2,'ǔ':3,'ù':4,'ǖ':1,'ǘ':2,'ǚ':3,'ǜ':4};
const toneOf=py=>{for(const ch of py)if(TONES[ch])return TONES[ch];return 0;};
const pyHTML=py=>`<span class="py t${toneOf(py)}">${esc(py)}</span>`;
const MK={a:['ā','á','ǎ','à'],o:['ō','ó','ǒ','ò'],e:['ē','é','ě','è'],i:['ī','í','ǐ','ì'],u:['ū','ú','ǔ','ù'],'ü':['ǖ','ǘ','ǚ','ǜ']};
function toned(base,t){if(!t)return base;const v=/a|e/.exec(base)||/ou/.exec(base)||/[iouü](?!.*[aeiouü])/.exec(base);if(!v)return base;const i=v.index,ch=base[i];return base.slice(0,i)+MK[ch][t-1]+base.slice(i+1);}
const shake=el=>{if(!el)return;el.classList.remove('hint');void el.offsetWidth;el.classList.add('hint');};

/* ---------- ключи и слова, которые показывают, как работает ключ (их НЕ учим) ---------- */
const KEYS=[['日','солнце'],['女','женщина'],['口','рот'],['亻','человек'],['子','ребёнок'],['父','отец'],['马','лошадь'],['小','маленький']];
const KNAME=Object.fromEntries(KEYS);
// [иероглиф, пиньинь, перевод, ключ, вторая часть, почему, картинка]
const WORDS=[
 ['早','zǎo','утро','日','十','Солнце только поднялось над землёй — наступило утро.','zao'],
 ['明','míng','светлый','日','月 луна','Солнце и луна вместе — светлее не бывает. Помнишь 小明? Его имя — «маленький светлый».','ming'],
 ['晒','shài','греться на солнце, сушить','日','西','Бельё сушат на солнце, и сами мы греемся на солнышке.','shai'],
 ['暖','nuǎn','тёплый','日','爰','От солнца становится тепло.','nuan'],
 ['暗','àn','тёмный','日','音 звук','Солнце спряталось — темно, ничего не видно, остаётся только слушать звуки.','an'],
 ['妹','mèi','младшая сестра','女','未','Девочка в семье, которая младше тебя.','mei'],
 ['奶','nǎi','бабушка (папина мама), а ещё «молоко»','女','乃','Женщина, которая кормит, — бабушка; и молоко тоже.','nai'],
 ['姥','lǎo','бабушка (мамина мама)','女','老 старый','Женщина, которая уже старенькая, — бабушка.','lao'],
 ['姑','gū','тётя (сестра папы)','女','古','Женщина из папиной семьи — тётя.','gu'],
 ['婆','pó','старушка, бабушка','女','波','Здесь ключ «женщина» спрятался внизу.','po'],
 ['吃','chī','есть, кушать','口','乞','Едим ртом — поэтому ключ «рот».','chi'],
 ['喝','hē','пить','口','曷','Пьём тоже ртом.','he'],
 ['唱','chàng','петь','口','昌','Поём ртом.','chang'],
 ['喊','hǎn','кричать','口','咸','Кричим ртом — громко!','han'],
 ['吹','chuī','дуть','口','欠','Дуем ртом — например, на свечи на торте.','chui'],
 ['休','xiū','отдыхать','亻','木 дерево','Человек прислонился к дереву и отдыхает.','xiu'],
 ['伙','huǒ','товарищ','亻','火 огонь','Люди у одного костра — товарищи.','huo'],
 ['伴','bàn','напарник','亻','半 половина','Человек — твоя вторая половинка в общем деле.','ban'],
 ['住','zhù','жить','亻','主 хозяин','Человек — хозяин в своём доме, он там живёт.','zhu'],
 ['体','tǐ','тело','亻','本 основа','Основа человека — его тело.','ti'],
 ['孩','hái','ребёнок','子','亥','Ключ «ребёнок» — и слово тоже про ребёнка.','hai'],
 ['孙','sūn','внук','子','小 маленький','Ребёнок + маленький: маленький ребёнок твоего ребёнка — внук.','sun'],
 ['学','xué','учиться','子','крыша школы','Ребёнок под крышей школы — учится.','xue'],
 ['李','lǐ','слива','子','木 дерево','Дерево и его «ребёнок» — плод, слива.','li'],
 ['爸','bà','папа','父','巴 (звучит ba)','Это мы уже знаем: ключ «отец» даёт смысл, 巴 — звучание.','ba'],
 ['爹','diē','папа, по-простому «батя»','父','多','Тоже папа — ключ «отец».','die'],
 ['爷','yé','дедушка','父','卩','Папа твоего папы — тоже «отец», только старший.','ye'],
 ['骑','qí','ехать верхом','马','奇','На лошади едут верхом.','qi'],
 ['驴','lǘ','осёл','马','户','Осёл — родственник лошади.','lv'],
 ['骆','luò','верблюд (в слове 骆驼)','马','各','Верблюд тоже возит людей, как лошадь.','luo'],
 ['驮','tuó','везти на спине','马','大 большой','Лошадь везёт на спине большой груз.','tuo'],
 ['少','shǎo','мало','小','丿','Маленькое, да ещё и кусочек отрезали — совсем мало.','shao'],
 ['尘','chén','пыль','小','土 земля','Маленькие частички земли — пыль.','chen']];
const WM=Object.fromEntries(WORDS.map(w=>[w[0],w]));
// номера черт ключа (порядок Hanzi Writer); где ключ в словаре другой — свои
const KEY_OVR={'李':[4,5,6],'早':[0,1,2,3]};
const keyStrokes=c=>KEY_OVR[c]||((HZDATA[c]||{}).radStrokes)||[];
// иероглиф из черт: ключ фиолетовым; opt.hideKey — ключ спрятан; opt.grow — остальные черты появляются по одной
function hzSvg(c,{hideKey=false,grow=false,cls=''}={}){const d=HZDATA[c];if(!d)return `<span class="zh">${c}</span>`;const ks=keyStrokes(c);
 return `<svg class="hzs ${cls}" viewBox="0 -40 1024 1064" aria-label="${c}"><g transform="scale(1,-1) translate(0,-900)">${d.strokes.map((p,i)=>{const k=ks.includes(i);
  return `<path d="${p}" class="${k?(hideKey?'kh':'kk'):(grow?'gr':'ot')}" data-i="${i}"/>`;}).join('')}</g></svg>`;}
const keySvg=k=>hzSvg(k,{cls:'only'}).replace(/class="ot"/g,'class="kk"');
const imgHTML=(w,big)=>IMGS.has(w[6])?`<img class="wimg${big?' big':''}" src="img/${w[6]}.webp" alt="">`:'';

/* ================= 1. Повторяем наши иероглифы: карточки, 8 фаз ================= */
function kcDone(){try{const d=JSON.parse(localStorage.getItem('zh-kc12-done')||'{}');return d[3]||'';}catch(e){return '';}}
function cards(){const n=1;const url='../kartochki/?name='+encodeURIComponent(S.name||'')+'#3';const st=kcDone();
 shell(n,{step:'',sub:'Повтори все наши 12 иероглифов в «Карточках»: задание <b>«Тренировка: 8 фаз»</b>. Проходи, пока не будет 100%.',
  scene:`<div class="kc1"><div class="kc1z zh">你 我 好 叫 妈 爸<br>他 她 们 吗 是 不</div>
   <p>${st?'В «Карточках» у тебя уже <b>'+esc(st)+'</b> — отлично!':'Нажми кнопку — «Карточки» откроются в новой вкладке. Когда дойдёшь до 100%, вернись сюда.'}</p></div>`,
  pult:`<div class="fb" id="fb"></div><a class="main" id="go" href="${url}" target="_blank" rel="noopener">Открыть «Карточки» →</a>
   <button class="main" id="mn" ${st?'':'disabled'}>Я прошёл тренировку — дальше</button><button class="quiet" id="other">Я уже прошёл на другом телефоне или компьютере</button>`});
 const chk=()=>{const s=kcDone();if(s){$('#mn').disabled=false;fb('В «Карточках» у тебя '+esc(s)+' ✓','ok');}else fb('Тренировку в «Карточках» пока не вижу. Пройди её до 100%','hint');return s;};
 $('#go').onclick=()=>{later(()=>{fb('Когда закончишь, вернись на эту вкладку','');},400);};
 addEventListener('focus',function f(){if(S.cur!==n||!$('#mn')){removeEventListener('focus',f);return;}if(kcDone())chk();});
 $('#mn').onclick=()=>{const s=chk();if(s)finish(n,{score:1,of:1,kc:s},'<p>Наши 12 иероглифов повторены.</p>');};
 $('#other').onclick=()=>finish(n,{score:1,of:1,kc:'другое устройство'},'<p>Хорошо! Учитель увидит твою тренировку в своём кабинете.</p>');}

/* ================= 2. Ключ подсказывает смысл (теория) ================= */
function grow(){const n=2;S.g2=S.g2||{k:0,w:-1,ok:0,all:0,miss:[]};const G=S.g2;
 if(G.k>=KEYS.length)return end();
 const [K,kn]=KEYS[G.k],list=WORDS.filter(w=>w[3]===K);
 const stepTxt=`ключ ${G.k+1} / ${KEYS.length}`;
 if(G.w<0){// знакомство с ключом
  shell(n,{step:stepTxt,sub:G.k===0?'Ключ подсказывает <b>смысл</b> иероглифа. Посмотри, какие слова «вырастают» из одного ключа и как ключ помогает угадать их смысл. <b>Учить эти слова не нужно</b> — так просто устроен язык.':'Следующий ключ.',
   scene:`<div class="gk"><div class="gkz">${keySvg(K)}</div><div><small>Ключ</small><b>«${esc(kn)}»</b><span>Из него вырастут ${list.length} ${list.length>4?'слов':'слова'}</span></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Смотреть, что вырастет</button>`});
  $('#mn').onclick=()=>{G.w=0;keep();grow();};return;}
 if(G.w<list.length){const w=list[G.w];
  shell(n,{step:stepTxt+' · '+(G.w+1)+' из '+list.length,sub:`Ключ <b class="kc">${K}</b> «${esc(kn)}» → к нему дорастают черты…`,
   scene:`<div class="gw"><div class="gwz" id="gz">${hzSvg(w[0],{grow:true})}</div><div class="gwi" id="gi">${imgHTML(w,true)}</div></div>
    <div class="gwt" id="gt"><div class="gwh"><span class="py">${esc(w[1])}</span><b>${esc(w[2])}</b></div>
    <div class="gwf"><span class="zh kc">${K}</span> ${esc(kn)} + <span class="zh">${esc(w[4].split(' ')[0])}</span>${w[4].includes(' ')?' '+esc(w[4].split(' ').slice(1).join(' ')):''}</div><p>${esc(w[5])}</p></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
  const gr=$$('#gz .gr');gr.forEach((p,i)=>later(()=>p.classList.add('on'),450+i*190));
  later(()=>{$('#gt').classList.add('on');$('#gi').classList.add('on');const mn=$('#mn');mn.disabled=false;},650+gr.length*190);
  $('#mn').onclick=()=>{G.w++;keep();grow();};return;}
 // мини-проверка: что значит одно из слов этого ключа
 const q=list[(G.k*3)%list.length],opts=shuffle(list.length>=3?[q,...shuffle(list.filter(x=>x!==q)).slice(0,2)]:[q,...shuffle(WORDS.filter(x=>x[3]!==K)).slice(0,2)]);
 let first=true,solved=false;
 shell(n,{step:stepTxt+' · проверка',sub:'Вспомни: что значит этот иероглиф?',
  scene:`<div class="gq">${hzSvg(q[0])}<span class="py">${esc(q[1])}</span></div>`,
  pult:`<div class="fb" id="fb"></div><div class="keys k1">${opts.map((o,i)=>`<button class="key gqk" data-i="${i}">${esc(o[2])}</button>`).join('')}</div><button class="main" id="mn" disabled>Дальше</button>`});
 $$('.gqk').forEach(b=>b.onclick=()=>{if(solved)return;const o=opts[+b.dataset.i];
  if(o===q){solved=true;b.classList.add('ok');G.all++;if(first)G.ok++;else G.miss.push(q[0]);keep();send('t2p',{k:G.k,ok:G.ok,all:G.all,miss:G.miss});
   fb(`Да! <span class="zh">${q[0]}</span> — ${esc(q[2])}. Ключ <span class="zh kc">${K}</span> «${esc(kn)}» подсказал смысл`,'ok');$$('.gqk').forEach(x=>x.disabled=true);
   const mn=$('#mn');mn.disabled=false;mn.innerHTML=G.k+1<KEYS.length?'Следующий ключ':'Готово';mn.onclick=()=>{G.k++;G.w=-1;keep();grow();};}
  else{first=false;shake(b);fb('Нет, подумай ещё. Смысл подсказывает ключ «'+esc(kn)+'»','hint');}});
 function end(){const r={score:G.ok,of:G.all||KEYS.length,miss:G.miss};S.g2=null;keep();
  finish(n,r,`<p>Ты посмотрел все ${KEYS.length} ключей и ${WORDS.length} слов. Проверки с первого раза: ${r.score} из ${r.of}.</p><p class="tk">Эти слова <b>учить не нужно</b> — они только показывают, как ключ подсказывает смысл.</p>`);}}

/* ================= 3. Подбери ключ и напиши его ================= */
const FIX=['早','吃','妹','休','孩','骑','爷','喊','暖','尘'];
function fixKey(){const n=3;S.f3=S.f3||{q:shuffle(FIX),i:0,ok:0,miss:[],ans:[]};const F=S.f3;
 if(F.i>=F.q.length)return end();
 const c=F.q[F.i],w=WM[c],K=w[3];let st=0,clean=true;
 const opts=shuffle([K,...shuffle(KEYS.map(k=>k[0]).filter(k=>k!==K)).slice(0,3)]);
 const draw=()=>{
  shell(n,{step:(st===2?F.i:F.i+1)+' / '+F.q.length,sub:st===0?'Смысл ты знаешь, а ключа не хватает. <b>Какой ключ</b> подходит по смыслу?':st===1?'Верно! Теперь <b>напиши этот ключ сам</b> — пальцем или мышкой.':'Иероглиф собран!',
   scene:`<div class="fx"><div class="fxz" id="fz">${hzSvg(c,{hideKey:st<2})}</div><div class="fxi">${imgHTML(w)}<b>«${esc(w[2])}»</b></div></div>
    ${st===1?`<div class="wbox fxw" id="wb">${GRID}<div class="hw" id="hw"></div></div>`:st===2?`<div class="wbox fxw fxd">${GRID}<div class="hw">${keySvg(K)}</div></div>`:''}`,
   pult:`<div class="fb" id="fb"></div>${st===0?`<div class="keys k4">${opts.map(k=>`<button class="key fk" data-k="${k}"><span class="zh">${k}</span><small>${esc(KNAME[k])}</small></button>`).join('')}</div>`:''}
    ${st===1?'<button class="quiet" id="hn">Не помню, как пишется — покажи</button>':st===2?'<div class="quiet" style="visibility:hidden" aria-hidden="true">.</div>':''}<button class="main" id="mn" ${st===2?'':'disabled'}>${(st===2?F.i:F.i+1)<F.q.length?'Дальше':'Готово'}</button>`});
  // пустая клетка на месте ключа
  if(st<2){const svg=$('#fz svg');try{const ks=$$('#fz .kh');if(ks.length){let x1=1e9,y1=1e9,x2=-1e9,y2=-1e9;ks.forEach(p=>{const b=p.getBBox();x1=Math.min(x1,b.x);y1=Math.min(y1,b.y);x2=Math.max(x2,b.x+b.width);y2=Math.max(y2,b.y+b.height);});
   const g=svg.querySelector('g');const r=document.createElementNS('http://www.w3.org/2000/svg','rect');r.setAttribute('x',x1-30);r.setAttribute('y',y1-30);r.setAttribute('width',x2-x1+60);r.setAttribute('height',y2-y1+60);r.setAttribute('rx',40);r.setAttribute('class','khole');g.appendChild(r);}}catch(e){}}
  if(st===0)$$('.fk').forEach(b=>b.onclick=()=>{const k=b.dataset.k;
   if(k===K){st=1;fb('','');draw();fb(`Да: ключ <span class="zh kc">${K}</span> «${esc(KNAME[K])}». Теперь напиши его`,'ok');}
   else{if(clean){clean=false;F.miss.push(c);}shake(b);fb(`<span class="zh">${k}</span> — «${esc(KNAME[k])}». Слово значит «${esc(w[2])}» — какой ключ подходит?`,'hint');}});
  if(st===1){let hint=false;
   const go=outline=>writeBox($('#hw'),K,{outline,hintAfter:outline?1:2},{mist:()=>fb('Не та черта. Подсказка появится сама','hint'),ok:()=>fb('Так, дальше','ok'),
    done:m=>{F.ans.push([c,clean,m,hint]);if(clean&&m<=1&&!hint)F.ok++;F.i++;keep();send('t3p',{i:F.i,ok:F.ok,ans:F.ans,miss:F.miss});st=2;const y=scrollY;draw();scrollTo(0,y);
     $$('#fz .kk').forEach((p,i)=>{p.style.opacity=0;later(()=>{p.style.opacity='';p.classList.add('pop');},120+i*160);});
     fb(`<span class="zh">${c}</span> ${pyHTML(w[1])} «${esc(w[2])}»: ${esc(w[5])}`,'ok');$('#mn').onclick=fixKey;}});
   go(false);$('#hn').onclick=()=>{hint=true;$('#hn').remove();$('#hw').innerHTML='';fb('Обведи по светлому образцу','hint');go(true);};}};
 draw();
 function end(){const r={score:F.ok,of:F.q.length,miss:[...new Set(F.miss)],ans:F.ans};S.f3=null;keep();
  finish(n,r,`<p>Ключ подобран и написан у всех ${r.of} иероглифов. Без ошибок: ${r.score} из ${r.of}.</p>${r.miss.length?`<p>Ключ угадал не с первого раза:</p><div class="chips">${r.miss.map(m=>`<span class="x zh">${m}</span>`).join('')}</div>`:''}`);}}
const GRID='<svg class="g" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#D3D8E6" stroke-width=".5" fill="none"><path d="M50 4V96M4 50H96" stroke-dasharray="2 2"/><path d="M4 4L96 96M96 4L4 96" stroke-dasharray="1.5 2.5"/></g></svg>';
function hwOpts(sz,extra){return Object.assign({width:sz,height:sz,padding:sz*.08,showOutline:false,showCharacter:false,
 outlineColor:'#DCE0EB',strokeColor:'#5B3FA8',drawingColor:'#5B6BD8',drawingWidth:Math.round(sz/18),highlightColor:'#8E5BE8',
 strokeAnimationSpeed:1,delayBetweenStrokes:260,charDataLoader:(ch,ok)=>ok(HZDATA[ch])},extra||{});}
function writeBox(box,c,{outline=false,hintAfter=3}={},on={}){const sz=box.clientWidth||240;let mist=0;
 if(!window.HanziWriter||!HZDATA[c]){later(()=>on.done&&on.done(0),300);return null;}
 const w=HanziWriter.create(box,c,hwOpts(sz,{showOutline:outline}));
 w.quiz({showHintAfterMisses:hintAfter,highlightOnComplete:true,
  onMistake:()=>{if(!box.isConnected)return;mist++;on.mist&&on.mist(mist);},
  onCorrectStroke:()=>box.isConnected&&on.ok&&on.ok(),
  onComplete:()=>{if(!box.isConnected)return;on.done&&on.done(mist);}});
 return w;}

/* ================= 4. Новые звуки: первое знакомство (записи учителя) ================= */
const PGR=[{h:'in и ing',a:'in',b:'ing',
  rule:'<b>in</b> — язык как у <b>n</b>: кончик прижат за верхними зубами, а на <b>i</b> лицо уходит в улыбку.<br><b>ing</b> — язык уходит <b>назад</b>, как черепашка прячет голову, кончик не заворачиваем. Звук идёт в нос.',
  p:[['bin1','bing1'],['min2','ming2'],['lin3','ling3'],['pin1','ping1']]},
 {h:'an и ang',a:'an',b:'ang',rule:'<b>an</b> — язык как у <b>n</b>, кончик за верхними зубами.<br><b>ang</b> — язык уходит <b>назад</b>, как черепашка прячет голову. Звук идёт в нос.',
  p:[['ban1','bang1'],['man2','mang2'],['lan3','lang3'],['kan4','kang4']]},
 {h:'en и eng',a:'en',b:'eng',rule:'<b>en</b> — язык как у <b>n</b>, кончик за верхними зубами.<br><b>eng</b> — язык уходит <b>назад</b>, как черепашка прячет голову. Звук идёт в нос.',
  p:[['ben1','beng1'],['men2','meng2'],['fen1','feng1'],['pen4','peng4']]}];
const vpy=id=>{const m=/^([a-z]+)([1-4])$/.exec(id);return toned(m[1],+m[2]);};
function pairs(){const n=4;S.p4=S.p4||{g:0,i:-1};const P=S.p4;
 if(P.g>=PGR.length){S.p4=null;keep();return finish(n,{score:12,of:12},'<p>Ты послушал все 12 пар. Дальше — тренировка «Носовой или нет?».</p>');}
 const G=PGR[P.g];
 if(P.i<0){shell(n,{step:'часть '+(P.g+1)+' / 3',sub:'Новые звуки. Это <b>первая тренировка</b>: просто слушаем и сравниваем.',
   scene:`<div class="srule nr"><h3>${G.h}</h3><p>${G.rule}</p><div class="nrl"><span class="nb1">${G.a} — без носа</span><span class="nb2">${G.b} — носовой</span></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Слушать пары</button>`});
  $('#mn').onclick=()=>{P.i=0;keep();pairs();};return;}
 if(P.i>=G.p.length){P.g++;P.i=-1;keep();return pairs();}
 const [a,b]=G.p[P.i];
 shell(n,{step:G.h+' · '+(P.i+1)+' / '+G.p.length,sub:'Нажми на <b>обе</b> карточки и сравни. Слушай, куда уходит конец слога.',
  scene:`<div class="np"><button class="npk nb1" data-snd="${a}">${IC.snd}<b>${pyHTML(vpy(a))}</b><small>без носа</small></button><button class="npk nb2" data-snd="${b}">${IC.snd}<b>${pyHTML(vpy(b))}</b><small>носовой</small></button></div>`,
  pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
 const heard=new Set(),mn=$('#mn');
 const upd=()=>{if(heard.size>=2){mn.disabled=false;fb('Слышишь разницу? Можно нажимать ещё','ok');}else fb('Нажми на каждую карточку','');};
 $$('.npk').forEach(bt=>bt.onclick=()=>{playVoice(bt.dataset.snd,bt);heard.add(bt.dataset.snd);bt.classList.add('ok');upd();});
 mn.onclick=()=>{P.i++;keep();pairs();};upd();}

/* ================= 5. Носовой или нет? (записи учителя) ================= */
const NAS_N=['bin4','min3','lin2','nin2','pin2','ban1','tan2','gan3','zhan1','pan4','ben3','chen2','shen3','zhen4','men2','fen1'];
const NAS_G=['bing4','ming3','ling2','ning2','ping2','ting1','ding4','bang1','tang2','gang3','zhang1','pang4','beng3','cheng2','sheng3','zheng4','meng2','feng1'];
function nasal(){const n=5;const items=shuffle([...shuffle(NAS_N).slice(0,8).map(id=>({id,ng:false})),...shuffle(NAS_G).slice(0,8).map(id=>({id,ng:true}))]);
 let k=0,score=0;const miss=[],ans=[];
 const rule=()=>{shell(n,{step:'',sub:'Послушай слог и реши: конец <b>без носа</b> (n) или <b>носовой</b> (ng)?',
   scene:`<div class="srule nr"><div class="nrl"><span class="nb1">1 — без носа: in an en</span><span class="nb2">2 — носовой: ing ang eng</span></div><p>Носовой: язык уходит назад, как черепашка прячет голову.</p></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=one;};
 const one=()=>{if(k>=items.length)return finish(n,{score,of:items.length,miss,ans},`<p>Верно с первого раза: ${score} из ${items.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);
  const it=items[k];let first=true,solved=false;
  shell(n,{step:(k+1)+' / '+items.length,sub:'Без носа или носовой?',
   scene:`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="tk" id="pa">&nbsp;</div>`,
   pult:`<div class="fb" id="fb"></div><div class="keys k2"><button class="key nk nb1" data-v="0"><b>1</b> без носа<small>in · an · en</small></button><button class="key nk nb2" data-v="1"><b>2</b> носовой<small>ing · ang · eng</small></button></div><button class="main soft" id="mn">${IC.snd} Послушать ещё раз</button>`});
  const play=()=>playVoice(it.id,$('#ps'));$('#ps').onclick=play;$('#mn').onclick=play;later(play,350);
  $$('.nk').forEach(b=>b.onclick=()=>{if(solved)return;const v=b.dataset.v==='1';
   if(v===it.ng){solved=true;b.classList.add('ok');if(first)score++;ans.push([vpy(it.id),first]);$('#pa').innerHTML=pyHTML(vpy(it.id));
    fb((first?'Верно! ':'Да. ')+pyHTML(vpy(it.id))+(it.ng?' — носовой, язык ушёл назад':' — без носа, язык как у n'),'ok');$$('.nk').forEach(q=>q.disabled=true);
    const mn=$('#mn');mn.className='main';mn.innerHTML=k+1<items.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};}
   else{if(first){first=false;miss.push(vpy(it.id));}shake(b);fb('Послушай ещё раз: куда уходит язык в конце?','hint');play();}});};
 rule();}

/* ================= 6. Пиньинь на слух (ТОЛЬКО записи учителя), как в ДЗ 11 ================= */
const TPATH={1:'M6 8H34',2:'M6 22L34 6',3:'M6 6Q20 34 34 8',4:'M6 6L34 22',0:''};
const TSVG=t=>`<svg class="tsv t${t}" viewBox="0 0 40 28" aria-hidden="true">${t?`<path d="${TPATH[t]}"/>`:'<circle cx="20" cy="14" r="5"/>'}</svg>`;
const KBR=['qwertyuiop','asdfghjkl','zxcvbnmü'];
function pyPad(box,{neutral=false}={}){let txt='',tone=-1,locked=false;
 box.innerHTML=`<div class="pyd" id="pyd"><span class="pyv" id="pyv"></span><i class="imcur"></i><span class="pym" id="pym"></span></div>
  <div class="pkb">${KBR.map(r=>`<div>${[...r].map(ch=>`<button class="pk" data-k="${ch}">${ch}</button>`).join('')}${r==='zxcvbnmü'?'<button class="pk bs" data-k="⌫" aria-label="Стереть">⌫</button>':''}</div>`).join('')}</div>
  <div class="ptl">Тон:</div><div class="keys k${neutral?5:4} ptk">${[1,2,3,4].concat(neutral?[0]:[]).map(t=>`<button class="key pt" data-t="${t}" aria-label="${t?t+'-й тон':'лёгкий тон'}">${TSVG(t)}<small>${t?t+' тон':'лёгкий'}</small></button>`).join('')}</div>`;
 const draw=()=>{const v=box.querySelector('#pyv');if(!v)return;v.textContent=txt;box.querySelector('#pym').innerHTML=tone>=0?`<span class="t${tone}">${tone?tone+' тон':'лёгкий тон'}</span>`:'';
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
  onChange:null,show:(py)=>{const v=box.querySelector('#pyv');if(v){v.innerHTML=pyHTML(py);box.querySelector('#pym').innerHTML='';}}};
 draw();return api;}
const INI_ALL=['zh','ch','sh','b','p','m','f','d','t','n','l','g','k','h','z','c','s','j','q','x','r','y','w'];
const splitS=s=>{const i=INI_ALL.find(x=>s.startsWith(x))||'';return {ini:i,fin:s.slice(i.length)};};
const PAIRS_ASP=[['b','p'],['d','t'],['g','k'],['z','c'],['zh','ch']];
const isPair=(a,b,L)=>L.some(([x,y])=>(a===x&&b===y)||(a===y&&b===x));
function pyWhy(want,got){const W=splitS(want.txt),G=splitS(got.txt);const out=[];
 if(W.ini!==G.ini){
  if(isPair(W.ini,G.ini,PAIRS_ASP))out.push('Начало слога: слышишь выдох? Предыхательный или нет?');
  else if(isPair(W.ini,G.ini,[['z','zh'],['c','ch'],['s','sh']]))out.push('Начало слога: z c s или zh ch sh? Это разные строчки');
  else if(isPair(W.ini,G.ini,[['n','l']]))out.push('Начало слога: n или l? Послушай ещё раз');
  else out.push('Начало слога (инициаль) не та');}
 if(W.fin!==G.fin&&!out.length)out.push('Конец слога (финаль) не тот');
 if(want.tone!==got.tone)out.push('Тон: ровно (1), вверх (2), ямкой (3) или вниз (4)?');
 return out.join('. ');}
const INI1=['b','p','m','f','d','t','n','l','g','k','h'],INI2=['z','c','s','zh','ch','sh'],INI=[...INI1,...INI2];
const FIN_ORDER=['a','o','u','i','e'];
const VOICE_DEF='ca1 ca2 ca3 ca4 chi1 ci1 ci2 ci3 ci4 cu1 cu2 cu3 cu4 ga1 ga2 ga3 ga4 ge1 ge2 ge3 ge4 gu1 gu2 gu3 gu4 ha1 ha2 ha3 ha4 he1 he2 he3 he4 hu1 hu2 hu3 hu4 ka1 ka2 ka3 ka4 ke1 ke2 ke3 ke4 ku1 ku2 ku3 ku4 la1 la2 la3 la4 le4 li1 li2 li3 li4 lu1 lu2 lu3 lu4 na1 na2 na3 na4 ne4 ni1 ni2 ni3 ni4 nu1 nu2 nu3 nu4 sa1 sa2 sa3 sa4 shi1 si1 si2 si3 si4 su1 su2 su3 su4 za1 za2 za3 za4 zhi1 zi1 zi2 zi3 zi4 zu1 zu2 zu3 zu4'.split(' ');
function parseV(id){const m=/^([a-z]+)([1-4])$/.exec(id);if(!m)return null;const base=m[1],t=+m[2];
 const ini=['zh','ch','sh',...INI].find(x=>base.startsWith(x));if(!ini)return null;const fin=base.slice(ini.length);
 if(!FIN_ORDER.includes(fin))return null;return {id,base,ini,fin,t,py:toned(base,t)};}
const HARD=[['z','c','s'],['zh','ch','sh'],['g','k','h'],['n','l']];
let VPOOL=null;
async function voicePool(){if(VPOOL)return VPOOL;let ids=VOICE_DEF;
 try{const r=await fetch(VOICE+'index.json',{cache:'no-store'});if(r.ok){const j=await r.json();const k=Object.keys(j);if(k.length)ids=k;}}catch(e){}
 VPOOL=ids.map(parseV).filter(s=>s&&HARD.flat().includes(s.ini));return VPOOL;}
function pickHear(pool){const want=[['z','c','s'],['z','c','s'],['z','c','s'],['zh','ch','sh'],['g','k','h'],['g','k','h'],['g','k','h'],['n','l'],['n','l'],['zh','ch','sh']];
 const out=[],tc={};
 for(const grp of want){const c=shuffle(pool.filter(s=>grp.includes(s.ini)&&!out.includes(s)&&!out.some(o=>o.base===s.base)));
  const s=c.find(x=>(tc[x.t]||0)<3)||c[0];if(s){out.push(s);tc[s.t]=(tc[s.t]||0)+1;}}
 return shuffle(out);}
async function hear(){const n=6;shell(n,{step:'',scene:'<div class="tk">Загружаю голос учителя…</div>'});
 const pool=await voicePool();if(S.cur!==n)return;
 const items=pickHear(pool);let k=0,score=0;const miss=[],ans=[];
 const one=()=>{if(k>=items.length)return finish(n,{score,of:items.length,miss,ans},
   `<p>С первого раза: ${score} из ${items.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);
  const it=items[k];let tries=0;const typed=[];
  shell(n,{step:(k+1)+' / '+items.length,sub:'Послушай голос учителя. Напечатай слог буквами и выбери тон.',
   scene:`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div id="pp" class="pp"></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const play=()=>playVoice(it.id,$('#ps'));$('#ps').onclick=play;later(play,350);
  const P=pyPad($('#pp'));const mn=$('#mn');P.onChange=()=>{if(!mn.dataset.nx)mn.disabled=!P.ready();};P.onChange();
  const next=()=>{mn.dataset.nx=1;mn.disabled=false;mn.innerHTML=k+1<items.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};};
  mn.onclick=()=>{const g=P.get();g.txt=g.txt.replace(/v/g,'ü');typed.push(toned(g.txt,g.tone)||g.txt);
   if(g.txt===it.base&&g.tone===it.t){if(!tries)score++;ans.push([it.py,typed.join(' · '),!tries]);P.lock();P.show(it.py);
    fb((tries?'Верно: ':'Верно с первого раза: ')+pyHTML(it.py)+(it.fin==='i'&&INI2.includes(it.ini)?' · после '+it.ini+' буква i читается «ы»':''),'ok');later(()=>playVoice(it.id),150);next();return;}
   tries++;if(tries===1)miss.push(it.py);
   if(tries>=2){ans.push([it.py,typed.join(' · '),false]);P.lock();P.show(it.py);fb('Правильно: '+pyHTML(it.py)+'. '+pyWhy({txt:it.base,tone:it.t},g),'hint');later(()=>playVoice(it.id),150);next();}
   else{fb(pyWhy({txt:it.base,tone:it.t},g)+'. Послушай и исправь','hint');shake($('#pyd'));}};};
 one();}

/* ================= 7. Маджонг ключей — по игре из «Каталога возможностей» Дарьи (games/mahjong.js) ================= */
// у каждой кости ровно один «наш» ключ (знаки с двумя нашими ключами, как 妈 好 你, сюда не берём)
const MJ_RADS={'日':['早','明','晒','暖','暗','是'],'女':['妹','奶','姥','姑','婆','她'],'口':['吃','喝','唱','喊','吹','叫'],'亻':['休','伙','伴','住','体','他','们'],
 '子':['孩','孙','学','李'],'马':['骑','驴','骆','驮'],'父':['爸','爹','爷']};
const MJ_OUR={'是':['shì','являться · да'],'她':['tā','она'],'叫':['jiào','звать'],'他':['tā','он'],'们':['men','много людей']};
const mjInfo=c=>WM[c]?[WM[c][1],WM[c][2]]:MJ_OUR[c]||['',''];
const MJ_ROUNDS=[{rads:['日','女','口','亻'],color:true},{rads:['子','马','父','口'],color:false}];
const MJ_COLS=['#2F80C4','#B8345E','#7152C2','#159C94'],MJ_SOFT='#7A6FB0';
// раскладка: [x,y,z], 32 кости, 3 слоя
const MJ_LAYOUT=(()=>{const L=[],row=(y,a,b,z=0)=>{for(let x=a;x<=b;x++)L.push([x,y,z]);};
 row(0,1,5);row(1,0,6);row(2,0,6);row(3,1,5);row(1,2,4,1);row(2,2,4,1);L.push([3,1,2],[3,2,2]);return L;})();
let MJ=null;
let AC=null;function sfx(kind){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain();const f={click:660,ok:880,no:220,win:990}[kind]||600;
 o.frequency.value=f;o.type=kind==='no'?'triangle':'sine';g.gain.setValueAtTime(.0001,AC.currentTime);g.gain.exponentialRampToValueAtTime(.12,AC.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+(kind==='win'?.5:.18));
 o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+.6);if(kind==='ok'){const o2=AC.createOscillator();o2.frequency.value=1320;o2.connect(g);o2.start(AC.currentTime+.08);o2.stop(AC.currentTime+.3);}}catch(e){}}
function mjFace(c,col){const d=HZDATA[c];if(!d)return `<span class="zh">${c}</span>`;const ks=keyStrokes(c);
 return `<svg viewBox="0 -40 1024 1064"><g transform="scale(1,-1) translate(0,-900)">${d.strokes.map((p,i)=>`<path d="${p}" fill="${ks.includes(i)?col:'#232746'}"/>`).join('')}</g></svg>`;}
function mahjong(){const n=7;S.m7=S.m7||{r:0,hints:0,mixes:0,errs:0,secs:0};const M=S.m7;
 const rule=()=>{shell(n,{step:'правила',sub:'Это пасьянс <b>маджонг</b>. Прочитай правила — они короткие.',
   scene:`<div class="mjr"><ol>
    <li><b>Пара</b> — две кости с <b>одинаковым ключом</b>, иероглифы могут быть разные: <span class="zh">早</span> и <span class="zh">明</span> — пара, ключ <span class="zh kc">日</span>.</li>
    <li>Брать можно только <b>свободную</b> кость: сверху пусто и открыт левый или правый бок. Зажатые — темнее.</li>
    <li>Нажми на две кости с одним ключом — пара исчезнет. Сними все кости!</li>
    <li>Застрял — «Подсказка», «Перемешать», «Отмена».</li></ol>
    <div class="mjdemo" id="dm"></div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Играть: раунд ${M.r+1} из ${MJ_ROUNDS.length}</button>`});
  // живой пример: ряд из 3 костей + одна сверху
  const dm=$('#dm');const demo=[['早',0,0,0,1],['伙',1,0,0,0],['明',2,0,0,1],['吃',1,0,1,1]];
  dm.innerHTML=demo.map(([c,x,y,z,f])=>`<div class="mt z${z} ${f?'free':'blk'}" style="left:${x*58+z*8+10}px;top:${16-z*10}px;z-index:${z*10+x}">${mjFace(c,{'早':MJ_COLS[0],'明':MJ_COLS[0],'伙':MJ_COLS[3],'吃':MJ_COLS[1]}[c])}</div>`).join('')+'<div class="mjdl"><span>свободна</span><span>зажата</span><span>свободна</span></div>';
  $('#mn').onclick=()=>play();};
 const play=()=>{const R=MJ_ROUNDS[M.r];
  shell(n,{step:'раунд '+(M.r+1)+' / '+MJ_ROUNDS.length,sub:R.color?'Пара — две свободные кости с одним ключом. Цвет ключа подсказывает пару.':'Раунд посложнее: ключи одного цвета — смотри на <b>форму</b> ключа.',
   scene:`<div class="mjw" id="mjw"><div class="mjb" id="mjb"></div><div class="mjs"><div class="mjc" id="mjc"></div><div class="mjm" id="mjm"></div>
    <div class="mjbt"><button class="quiet" id="bh">Подсказка</button><button class="quiet" id="bm">Перемешать</button><button class="quiet" id="bu">Отмена</button></div></div></div>`,
   pult:`<div class="fb" id="fb"></div><div class="mjst"><span>Кости: <b id="ml">32</b></span><span>Время: <b id="mt">0:00</b></span></div>`});
  const board=$('#mjb'),msgEl=$('#mjm'),cardsEl=$('#mjc');
  const rads=R.rads,colorOf={};const cs=shuffle(MJ_COLS);rads.forEach((r,i)=>colorOf[r]=R.color?cs[i]:MJ_SOFT);
  const cardCol=r=>R.color?colorOf[r]:'#5B4BA0';
  let tiles=[],sel=null,hist=[],busy=false,t0=0,tick=null,done={},alive=true;
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const msg=h=>{msgEl.innerHTML=h;};
  // геометрия (как в каталоге)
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
  // размер кости — по ширине поля (в настоящих пикселях)
  const bw=board.clientWidth||340;const TW=Math.max(38,Math.min(68,Math.floor((bw-24)/7.4))),TH=Math.round(TW*1.32),TX=Math.round(TW*.12),TY=Math.round(TW*.15);
  board.style.height=(4*(TH+2)+2*TY+18)+'px';
  const OX=Math.round((bw-7*(TW+2)-2*TX)/2),OY=2*TY+6;
  const posX=t=>OX+t.x*(TW+2)+t.z*TX,posY=t=>OY+t.y*(TH+2)-t.z*TY;
  board.style.setProperty('--tw',TW+'px');board.style.setProperty('--th',TH+'px');
  function deal(){board.innerHTML='';tiles=[];sel=null;hist=[];rads.forEach(r=>done[r]=0);
   const slots=MJ_LAYOUT.map(([x,y,z])=>({x,y,z}));const prs=[];const pools={};
   const nextC=r=>{if(!pools[r]||!pools[r].length)pools[r]=shuffle(MJ_RADS[r]);return pools[r].pop();};
   for(let i=0;i<slots.length/2;i++){const r=rads[i%rads.length];prs.push([{c:nextC(r),r},{c:nextC(r),r}]);}
   rads.forEach(r=>{done[r+'_t']=prs.filter(p=>p[0].r===r).length;});
   const map=solve(slots,prs);
   slots.forEach((s,i)=>{const t=Object.assign(s,{id:i,item:map.get(s),alive:true,free:false});
    t.el=document.createElement('button');t.el.className='mt z'+t.z;t.el.innerHTML=mjFace(t.item.c,colorOf[t.item.r])+(R.color?`<i class="dot" style="background:${colorOf[t.item.r]}"></i>`:'');
    t.el.style.left=posX(t)+'px';t.el.style.top=posY(t)+'px';t.el.style.zIndex=t.z*100+t.y*10+(10-t.x);t.el.setAttribute('aria-label',t.item.c);
    t.el.onclick=()=>pick(t);board.appendChild(t.el);tiles.push(t);});
   cards();refresh();msg('Нажми на свободную кость, потом на вторую с тем же ключом.');}
  function cards(){cardsEl.innerHTML=rads.map(r=>`<div class="rc" data-r="${r}" style="--c:${cardCol(r)}"><span class="k zh">${r}</span><span class="rnm">${esc(KNAME[r])}</span><span class="rcn">${done[r]} / ${done[r+'_t']}</span></div>`).join('');}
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
   msg(`Ключи разные: <b class="zh" style="color:${cardCol(a.item.r)}">${a.item.r}</b> ${esc(KNAME[a.item.r])} и <b class="zh" style="color:${cardCol(b.item.r)}">${b.item.r}</b> ${esc(KNAME[b.item.r])}.`);
   a.el.classList.remove('sel');sel=b;b.el.classList.add('sel');}
  function match(a,b){const r=a.item.r;a.alive=b.alive=false;hist.push([a,b]);done[r]++;sfx('ok');
   [a,b].forEach(x=>{x.el.classList.add('gone');x.el.classList.remove('sel','hint');});
   const words=a.item.c===b.item.c?[a.item.c]:[a.item.c,b.item.c];
   msg(`<div class="mjf"><b class="zh" style="color:${cardCol(r)}">${r}</b> ${esc(KNAME[r])}</div><div class="ws">${words.map(c=>{const [p,ru]=mjInfo(c);return `<span><b class="zh">${c}</b> <i>${esc(p)}</i> ${esc(ru)}</span>`;}).join('')}</div>`);
   const card=cardsEl.querySelector(`[data-r="${r}"]`);if(card){card.querySelector('.rcn').textContent=done[r]+' / '+done[r+'_t'];card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');}
   refresh();if(tiles.every(t=>!t.alive)){busy=true;later(win,900);}}
  $('#bh').onclick=()=>{if(busy)return;const p=findPair();if(!p){msg('Ходов нет. Нажми «Перемешать».');return;}M.hints++;keep();
   p.forEach(t=>{t.el.classList.remove('hint');void t.el.offsetWidth;t.el.classList.add('hint');});later(()=>p.forEach(t=>t.el.classList.remove('hint')),3100);
   msg(`Посмотри на подсвеченные кости: у обеих ключ <b class="zh" style="color:${cardCol(p[0].item.r)}">${p[0].item.r}</b>.`);};
  $('#bu').onclick=()=>{if(busy||!hist.length)return;const [a,b]=hist.pop();a.alive=b.alive=true;done[a.item.r]--;if(sel){sel.el.classList.remove('sel');sel=null;}
   [a,b].forEach(t=>t.el.classList.remove('gone'));cards();refresh();msg('Ход отменён.');};
  $('#bm').onclick=()=>{if(busy)return;const live=tiles.filter(t=>t.alive);if(live.length<2)return;const byR={};live.forEach(t=>{(byR[t.item.r]=byR[t.item.r]||[]).push(t.item);});
   const prs=[];Object.values(byR).forEach(l=>{l=shuffle(l);for(let i=0;i+1<l.length;i+=2)prs.push([l[i],l[i+1]]);});let map=solve(live,prs);
   if(!map){// кости застряли друг на друге: раскладываем оставшиеся в нижний слой, по центру
    const flat=MJ_LAYOUT.filter(q=>q[2]===0).map(([x,y])=>({x,y})).sort((a,b)=>(Math.abs(a.y-1.5)+Math.abs(a.x-3)/3)-(Math.abs(b.y-1.5)+Math.abs(b.x-3)/3));
    live.forEach((t,i)=>{t.x=flat[i].x;t.y=flat[i].y;t.z=0;t.el.className='mt z0';t.el.style.left=posX(t)+'px';t.el.style.top=posY(t)+'px';t.el.style.zIndex=t.y*10+(10-t.x);});
    map=solve(live,prs);}
   if(!map)return;M.mixes++;keep();
   if(sel){sel.el.classList.remove('sel');sel=null;}live.forEach(t=>{t.item=map.get(t);t.el.setAttribute('aria-label',t.item.c);t.el.innerHTML=mjFace(t.item.c,colorOf[t.item.r])+(R.color?`<i class="dot" style="background:${colorOf[t.item.r]}"></i>`:'');});
   refresh();msg('Перемешано. Решение точно есть.');};
  function win(){clearInterval(tick);alive=false;M.secs+=t0?Math.round((performance.now()-t0)/1000):0;sfx('win');M.r++;keep();send('t7p',{r:M.r,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs});
   if(M.r<MJ_ROUNDS.length){shell(n,{step:'раунд '+M.r+' готов',sub:'',scene:`<div class="fin-box"><div class="bigc">${IC.ok}</div><h2>Все кости сняты!</h2><p>Раунд ${M.r} из ${MJ_ROUNDS.length}. Дальше ключи будут одного цвета — смотри на форму.</p></div>`,
     pult:`<button class="main" id="mn">Раунд ${M.r+1}</button>`});$('#mn').onclick=play;return;}
   const r={score:MJ_ROUNDS.length,of:MJ_ROUNDS.length,hints:M.hints,mixes:M.mixes,errs:M.errs,secs:M.secs};S.m7=null;keep();
   finish(n,r,`<p>Оба раунда пройдены! Время: ${fmt(r.secs)} · подсказки: ${r.hints} · перемешивания: ${r.mixes} · неверные пары: ${r.errs}.</p>`);}
  MJ=()=>{alive=false;clearInterval(tick);};window.__mj=()=>tiles.filter(t=>t.alive).map(t=>({c:t.item.c,r:t.item.r,x:t.x,y:t.y,z:t.z,free:t.free,id:t.id}));
  deal();};
 if(M.r>0)play();else rule();}
function stopGame(){if(MJ){MJ();MJ=null;}}

/* ================= список, старт, итоги ================= */
function start(){clearTimers();
 $('#app').innerHTML=`<div class="scr start fade">${topHTML()}<div class="pan n" style="text-align:center"><h2>Как тебя зовут?</h2>
  <p class="lead">Ключи, новые звуки, пиньинь на слух и игра маджонг. Семь заданий, можно делать в несколько заходов.</p>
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
 const line=(i,y)=>{const r=S.done[i];return `<div class="ri ${y?'y':'x'}"><span class="num">${i}</span><span>${EMO[i]} ${esc(TASKS[i].t)}${y&&r?`<small>${i===1?'карточки: '+esc(r.kc):i===4?'все пары прослушаны':i===7?'оба раунда пройдены':'верно: '+r.score+' из '+r.of}</small>`:''}</span>${y?'<span class="st">✓</span>':`<button class="go" data-n="${i}">Сделать →</button>`}</div>`;};
 $('#app').innerHTML=`<div class="scr res fade">${topHTML()}${pbarHTML()}<div class="pan n"><div class="top"><h1>🏁 ${esc(S.name||'')}, сделано ${D.length} из ${NT}</h1></div>
  ${X.length?`<div class="left"><h3>⏳ Ещё не доделано (${X.length}):</h3><div class="rl">${X.map(i=>line(i,0)).join('')}</div></div>`:`<div class="allok">🏆 Все ${NT} заданий сделаны! Учитель увидит результаты.</div>`}
  ${D.length?`<h3>✓ Сделано</h3><div class="rl">${D.map(i=>line(i,1)).join('')}</div>`:''}
  <div class="foot"><button class="main" id="go">К списку заданий</button></div></div></div>`;
 $$('.go').forEach(b=>b.onclick=()=>TASKS[+b.dataset.n].run());$('#go').onclick=list;topOn();}

addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;
 if(/^[1-9]$/.test(e.key)){const k=$$('.keys .key:not(.pt)')[+e.key-1];if(k&&!k.disabled){k.click();e.preventDefault();}}
 else if(e.key==='Enter'){const m=$('#mn')||$('#nx')||$('#go');if(m&&!m.disabled){m.click();e.preventDefault();}}});

/*__BOOT__*/
try{const q=new URLSearchParams(location.search).get('name');if(q){if(q!==S.name){S.name=q;S.sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}keep();}}catch(e){}
flush();
const h=location.hash.match(/^#t(\d+)$/);
if(S.name&&h&&TASKS[+h[1]])TASKS[+h[1]].run();else list();
