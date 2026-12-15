
/* ================= 4. Котёл ключей (игра «Алхимия» из «Каталога возможностей») ================= */
let KCUR=null;const KCSS={};
window.KSAY=async t=>{if(t==='几')return;await playWord(t);};// 几 «столик» отдельно диктор читает jǐ — не озвучиваем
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
function kotel(){const n=4;
 shell(n,{step:'',sub:'Ключ подсказывает <b>смысл</b>, вторая часть — <b>звучание</b>. Брось ключ в котёл к части — получится иероглиф. Сначала новые: 几 + 又 = 殳, потом 没 и 和. Найди все 6.',
  scene:`<div id="kg"></div>`,pult:`<div class="fb" id="fb"></div><button class="quiet" id="sk">Пропустить игру</button>`});
 katMount('alchemy',$('#kg'),r=>{const f=(r.found||[]).length;const res={score:f,of:6,misses:r.misses||0,found:r.found||[]};
  later(()=>{if(KCUR){KCUR.destroy();KCUR=null;}finish(n,res,`<p>Все знаки найдены! Промахов: ${res.misses}.</p><div class="chips">${['殳 几+又','没 氵+殳','和 禾+口','谁 讠+隹','姐 女+且','妹 女+未'].map(x=>`<span class="zh">${x}</span>`).join('')}</div>`);},1800);});
 $('#sk').onclick=()=>{if(confirmSkip())list();};}
const confirmSkip=()=>true;
