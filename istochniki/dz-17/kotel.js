/* ================= Котёл ключей (ДЗ 17): одна часть + разные ключи → разные иероглифы ================= */
// Дарья 18.12: материал урока 17 — наши иероглифы о семье. 马 как часть — только «звучит ma» (не «лошадь»).
window.ALCH_SETS=[
 {part:'马',py:'mǎ',ru:'звучит ma',note:'马 подсказывает звучание: ma. Какой ключ даст «маму», а какой — вопрос?',
  makes:[{k:'女',ch:'妈',py:'mā',ru:'мама',extra:'我有妈妈和爸爸。 — У меня есть мама и папа.'},{k:'口',ch:'吗',py:'ma',ru:'вопрос «да или нет?»',extra:'你有哥哥吗？ — У тебя есть старший брат?'}]},
 {part:'也',py:'yě',ru:'вторая часть',note:'Одна и та же часть 也. Ключ решает: мальчик или девочка?',
  makes:[{k:'亻',ch:'他',py:'tā',ru:'он',extra:'他有妹妹。 — У него есть младшая сестра.'},{k:'女',ch:'她',py:'tā',ru:'она',extra:'她没有哥哥。 — У неё нет старшего брата.'}]},
 {part:'殳',py:'shū',ru:'оружие (几 + 又)',note:'殳 «оружие» = 几 «столик» + 又 «рука». Какой ключ: вещь ушла под воду — нет?',
  makes:[{k:'氵',ch:'没',py:'méi',ru:'нет (没有)',extra:'我没有弟弟。 — У меня нет младшего брата.'}]},
 {part:'禾',py:'hé',ru:'колос',note:'禾 hé подсказывает звучание. Какой ключ: голоса звучат вместе — «и»?',
  makes:[{k:'口',ch:'和',py:'hé',ru:'и',rs:[5,6,7],extra:'姐姐和妹妹 — старшая и младшая сестра.'}]},
 {part:'且',py:'qiě',ru:'подставка',note:'且 qiě подсказывает звучание jiě. Сестра — девочка: какой ключ?',
  makes:[{k:'女',ch:'姐',py:'jiě',ru:'старшая сестра',extra:'你有姐姐吗？ — У тебя есть старшая сестра?'}]},
 {part:'未',py:'wèi',ru:'ещё не',note:'未 wèi подсказывает звучание mèi. Младшая сестра — тоже девочка.',
  makes:[{k:'女',ch:'妹',py:'mèi',ru:'младшая сестра',extra:'我有妹妹。 — У меня есть младшая сестра.'}]}];
const KOT_N=window.ALCH_SETS.reduce((a,s)=>a+s.makes.length,0);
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
 shell(n,{step:'',sub:'Ключ подсказывает <b>смысл</b>, вторая часть — <b>звучание</b>. Брось ключ в котёл к части — получится иероглиф. Одна часть — разные ключи: 马 → 妈 и 吗, 也 → 他 и 她. Найди все 8.',
  scene:`<div id="kg"></div>`,pult:`<div class="fb" id="fb"></div><button class="quiet" id="sk">Пропустить игру</button>`});
 katMount('alchemy',$('#kg'),r=>{const f=(r.found||[]).length;const res={score:f,of:KOT_N,misses:r.misses||0,found:r.found||[]};
  later(()=>{if(KCUR){KCUR.destroy();KCUR=null;}finish(n,res,`<p>Все знаки найдены! Промахов: ${res.misses}.</p><div class="chips">${['妈 女+马','吗 口+马','他 亻+也','她 女+也','没 氵+殳','和 口+禾','姐 女+且','妹 女+未'].map(x=>`<span class="zh">${x}</span>`).join('')}</div>`);},1800);});
 $('#sk').onclick=()=>{if(confirmSkip())list();};}
const confirmSkip=()=>true;
