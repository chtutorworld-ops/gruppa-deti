const VOICE_IDX=AUDIO+'voice/index.json';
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
function stopGame(){if(LVSTOP){LVSTOP();LVSTOP=null;}stopRec();}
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
function nng(n){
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
