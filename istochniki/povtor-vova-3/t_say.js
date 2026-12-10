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
