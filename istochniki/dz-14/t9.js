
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
