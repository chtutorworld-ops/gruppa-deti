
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
const AFR={pol:'Полароид',gold:'Золотая рамка',round:'Круг',tape:'Скотч'};
const AST={
 star:'<svg viewBox="0 0 48 48"><path d="M24 3l6 13 14 1.6-10.6 9.6 3 14L24 34l-12.4 7.2 3-14L4 17.6 18 16z" fill="#F2C14E" stroke="#B98A1E" stroke-width="2" stroke-linejoin="round"/></svg>',
 heart:'<svg viewBox="0 0 48 48"><path d="M24 42S5 30 5 17a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 13-19 25-19 25z" fill="#E4608C" stroke="#A3214F" stroke-width="2"/></svg>',
 cloud:'<svg viewBox="0 0 48 48"><path d="M13 36a9 9 0 0 1-1-18 12 12 0 0 1 23 2 8 8 0 0 1 1 16z" fill="#fff" stroke="#8FA4D8" stroke-width="2.4"/></svg>',
 lantern:'<svg viewBox="0 0 48 48"><path d="M24 2v6" stroke="#B98A1E" stroke-width="2.4"/><rect x="17" y="7" width="14" height="4" rx="1.5" fill="#E2B84C"/><ellipse cx="24" cy="24" rx="15" ry="13" fill="#C8355E"/><path d="M24 11v26M15 14q-4 10 0 20M33 14q4 10 0 20" stroke="#8E1F43" stroke-width="1.6" fill="none"/><rect x="17" y="36" width="14" height="4" rx="1.5" fill="#E2B84C"/><path d="M22 40v6M26 40v6" stroke="#E2B84C" stroke-width="2"/></svg>',
 flower:'<svg viewBox="0 0 48 48"><g fill="#F6B8CF" stroke="#D97AA0" stroke-width="1.6">'+[0,72,144,216,288].map(a=>`<ellipse cx="24" cy="12" rx="7" ry="10" transform="rotate(${a} 24 24)"/>`).join('')+'</g><circle cx="24" cy="24" r="5" fill="#F2C14E"/></svg>',
 moon:'<svg viewBox="0 0 48 48"><path d="M30 5a19 19 0 1 0 13 30A16 16 0 0 1 30 5z" fill="#F7E3A1" stroke="#C9A74A" stroke-width="2"/></svg>',
 spark:'<svg viewBox="0 0 48 48"><path d="M24 4c2 12 8 18 20 20-12 2-18 8-20 20-2-12-8-18-20-20 12-2 18-8 20-20z" fill="#B9A8EC" stroke="#6A4FB8" stroke-width="1.8"/></svg>',
 note:'<svg viewBox="0 0 48 48"><path d="M18 34V10l20-5v24" stroke="#4C5FD5" stroke-width="3" fill="none"/><ellipse cx="13" cy="35" rx="6" ry="4.5" fill="#4C5FD5"/><ellipse cx="33" cy="30" rx="6" ry="4.5" fill="#4C5FD5"/></svg>'};
const ASTN={star:'звезда',heart:'сердце',cloud:'облако',lantern:'фонарик',flower:'цветок',moon:'луна',spark:'искра',note:'нота'};
const alS=()=>{S.alb=S.alb||{fam:[],names:{},photo:{},color:'ame',frame:'pol',st:['star','flower'],step:1};return S.alb;};
const pyJ=a=>(a||[]).map((x,i)=>i&&/^[aoeāáǎàōóǒòēéěè]/.test(x)?"'"+x:x).join('');
const nmCap=s=>s?s[0].toUpperCase()+s.slice(1):s;
// одна страница альбома (и для ребёнка, и для кабинета учителя)
function albumHTML(A,src){const c=ACOL[A.color]||ACOL.ame,me=A.me||meName();const st=(A.st||[]).filter(k=>AST[k]);
 const stk=(i)=>st.length?`<i class="ast a${i%4}">${AST[st[i%st.length]]}</i>`:'';
 const page=(k,i)=>{const f=FAMM[k],nm=A.names[k]||{};const ph=src(k);
  return `<div class="apg fr-${A.frame}"><div class="aph">${ph?`<img src="${ph}" alt="">`:`<span class="apn"><b class="zh">${f[1]}</b></span>`}${stk(i+1)}</div>
   <div class="atx"><span class="zh">${f[4]}是我${f[1]}。${f[4]}叫${esc(nm.hz||'…')}。</span><small class="py">${esc(`Tā shì wǒ ${f[2]}. Tā jiào ${nmCap(pyJ(nm.py))}.`)}</small><small>${esc(f[3][0].toUpperCase()+f[3].slice(1))}: ${esc(nm.ru||'')}</small></div></div>`;};
 return `<div class="alb2" style="--a1:${c[1]};--a2:${c[2]};--af:${c[3]}"><div class="acov">${stk(0)}<small>Мой альбом</small><b class="zh">我叫${esc(me.hz)}</b><span class="py">Wǒ jiào ${esc(nmCap(pyJ(me.py)))}</span><span>${esc(me.ru)}</span></div>
  ${A.fam.map((k,i)=>page(k,i)).join('')}</div>`;}
// сжимаем фото в телефоне: длинная сторона 560 px, JPEG — чтобы быстро отправилось
function shrink(file){return new Promise((res,rej)=>{const fr=new FileReader();fr.onerror=rej;fr.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,560/Math.max(im.width,im.height));
 const cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);res(cv.toDataURL('image/jpeg',.8));};im.src=fr.result;};fr.readAsDataURL(file);});}
const dataBlob=u=>{const [h,b]=u.split(',');const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:(h.match(/data:([^;]+)/)||[])[1]||'image/jpeg'});};
async function upload(item,blob){if(isTest())return true;if(!S.sid)return false;
 for(let k=0;k<3;k++){try{const r=await fetch(API+'audio?hw='+HW_ID+'&sid='+encodeURIComponent(S.sid)+'&item='+item,{method:'POST',headers:{'Content-Type':blob.type||'audio/webm'},body:blob});if(r.ok)return true;}catch(e){}await new Promise(r=>setTimeout(r,1500*(k+1)));}
 return false;}
function myAlbum(){const n=9;const A=alS();A.me=meName();
 const go=s=>{A.step=s;keep();const y=scrollY;draw();scrollTo(0,Math.min(y,scrollY+0));};
 const draw=()=>{const s=A.step||1;
  if(s===1){// кто в семье
   shell(n,{step:'9.1 / 5',sub:'<b>Кто в твоей семье?</b> Выбери, кого поместить в альбом (можно и всех).',
    scene:`<div class="afam">${FAMD.map(([k,z,p,r])=>`<button class="afk${A.fam.includes(k)?' on':''}" data-k="${k}"><b class="zh">${z}</b><span class="py">${esc(p)}</span><small>${esc(r)}</small><i>${IC.ok}</i></button>`).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: имена</button>`});
   $$('.afk').forEach(b=>b.onclick=()=>{const k=b.dataset.k;A.fam=A.fam.includes(k)?A.fam.filter(x=>x!==k):FAMD.map(f=>f[0]).filter(x=>x===k||A.fam.includes(x));keep();b.classList.toggle('on');upd();});
   const upd=()=>{$('#mn').disabled=A.fam.length<1;fb(A.fam.length?'В альбоме: '+A.fam.map(k=>FAMM[k][1]).join(' · '):'Выбери хотя бы одного','');};upd();
   $('#mn').onclick=()=>go(2);return;}
  if(s===2){// имена
   shell(n,{step:'9.2 / 5',sub:'Впиши <b>имена</b> русскими буквами — они превратятся в китайские, как на уроке.',
    scene:`<div class="anm">${A.fam.map(k=>{const f=FAMM[k],nm=A.names[k];return `<label class="anr"><span><b class="zh">${f[1]}</b><small>${esc(f[3])}</small></span><input class="inp" data-k="${k}" maxlength="20" placeholder="Имя" value="${esc(nm?nm.ru:'')}"><em data-o="${k}">${nm?`<b class="zh">${esc(nm.hz)}</b> <span class="py">${esc(nmCap(pyJ(nm.py)))}</span>`:''}</em></label>`;}).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: фото</button><button class="quiet" id="bk2">Назад</button>`});
   const fem=k=>FAMM[k][4]==='她';
   $$('.anm .inp').forEach(i=>i.oninput=()=>{fb('','');const k=i.dataset.k,v=i.value.trim();const o=$(`[data-o="${k}"]`);
    if(/[а-яё]{2}/i.test(v)){A.names[k]=nmName(nmCap(v),fem(k));o.innerHTML=`<b class="zh">${esc(A.names[k].hz)}</b> <span class="py">${esc(nmCap(pyJ(A.names[k].py)))}</span>`;}else{delete A.names[k];o.innerHTML='';}keep();});
   $('#bk2').onclick=()=>go(1);
   $('#mn').onclick=()=>{const left=A.fam.filter(k=>!A.names[k]);if(left.length){fb('Впиши имя русскими буквами: '+left.map(k=>FAMM[k][3]).join(', '),'hint');return;}go(3);};return;}
  if(s===3){// фото
   shell(n,{step:'9.3 / 5',sub:'Добавь <b>фото</b> родных, если хочешь. Можно и без фото — тогда будет красивая карточка.',
    scene:`<div class="aphs">${A.fam.map(k=>{const f=FAMM[k],ph=A.photo[k];return `<div class="apc"><div class="apf">${ph?`<img src="${ph}" alt="">`:`<b class="zh">${f[1]}</b>`}</div><small>${esc(f[3])} · ${esc(A.names[k].ru)}</small>
     <label class="quiet apb">${ph?'Заменить фото':'Добавить фото'}<input type="file" accept="image/*" data-k="${k}" hidden></label>${ph?`<button class="quiet apx" data-x="${k}">Убрать</button>`:''}</div>`;}).join('')}</div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: оформление</button><button class="quiet" id="bk2">Назад</button>`});
   $$('.aphs input[type=file]').forEach(i=>i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;fb('Загружаю фото…','');
    try{A.photo[i.dataset.k]=await shrink(f);try{keep();}catch(e){}fb('Фото добавлено','ok');const y=scrollY;draw();scrollTo(0,y);}catch(e){fb('Это фото не открылось — попробуй другое','hint');}});
   $$('.apx').forEach(b=>b.onclick=()=>{delete A.photo[b.dataset.x];keep();const y=scrollY;draw();scrollTo(0,y);});
   $('#bk2').onclick=()=>go(2);$('#mn').onclick=()=>go(4);return;}
  if(s===4){// оформление
   const prev=()=>{$('#apv').innerHTML=albumHTML(Object.assign({},A,{fam:A.fam.slice(0,1)}),k=>A.photo[k]);};
   shell(n,{step:'9.4 / 5',sub:'Укрась альбом: <b>цвет</b>, <b>рамки</b> для фото и <b>стикеры</b>.',
    scene:`<div class="ados"><h3>Цвет альбома</h3><div class="aco">${Object.entries(ACOL).map(([k,c])=>`<button class="acb${A.color===k?' on':''}" data-c="${k}" style="--a1:${c[1]};--a2:${c[2]}"><i></i><small>${c[0]}</small></button>`).join('')}</div>
     <h3>Рамка для фото</h3><div class="afr">${Object.entries(AFR).map(([k,t])=>`<button class="afb${A.frame===k?' on':''}" data-f="${k}"><i class="fr-${k}"><span></span></i><small>${t}</small></button>`).join('')}</div>
     <h3>Стикеры <small>(до 4)</small></h3><div class="ast2">${Object.keys(AST).map(k=>`<button class="asb${A.st.includes(k)?' on':''}" data-s="${k}" aria-label="${ASTN[k]}">${AST[k]}</button>`).join('')}</div>
     <h3>Так будет выглядеть</h3><div id="apv" class="apv"></div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Дальше: посмотреть альбом</button><button class="quiet" id="bk2">Назад</button>`});
   $$('.acb').forEach(b=>b.onclick=()=>{A.color=b.dataset.c;keep();$$('.acb').forEach(x=>x.classList.toggle('on',x===b));prev();});
   $$('.afb').forEach(b=>b.onclick=()=>{A.frame=b.dataset.f;keep();$$('.afb').forEach(x=>x.classList.toggle('on',x===b));prev();});
   $$('.asb').forEach(b=>b.onclick=()=>{const k=b.dataset.s;if(A.st.includes(k))A.st=A.st.filter(x=>x!==k);else{if(A.st.length>=4){fb('Можно до 4 стикеров — убери один','hint');return;}A.st.push(k);}keep();b.classList.toggle('on');fb('','');prev();});
   prev();$('#bk2').onclick=()=>go(3);$('#mn').onclick=()=>go(5);return;}
  // 5: весь альбом и отправка
  shell(n,{step:'9.5 / 5',sub:'Твой альбом готов! Посмотри и отправь учителю — на уроке ты его покажешь.',
   scene:albumHTML(A,k=>A.photo[k]),
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Отправить учителю</button><button class="quiet" id="bk2">Изменить оформление</button>`});
  $('#bk2').onclick=()=>go(4);
  $('#mn').onclick=async()=>{const mn=$('#mn');mn.disabled=true;mn.textContent='Отправляю…';let ok=true;const ph=[];
   for(const k of A.fam){if(!A.photo[k])continue;const sent=await upload('ph_'+k,dataBlob(A.photo[k]));if(sent)ph.push(k);else ok=false;}
   if(!ok){mn.disabled=false;mn.textContent='Отправить ещё раз';fb('Не все фото отправились. Проверь интернет и нажми ещё раз.','hint');return;}
   const res={score:1,of:1,fam:A.fam,names:A.names,me:A.me,color:A.color,frame:A.frame,st:A.st,photos:ph};A.sent=Date.now();keep();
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
