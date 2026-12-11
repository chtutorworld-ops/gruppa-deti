const GIRL=t=>tryURL(AUDIO+'girl/'+code(String(t).replace(/[^㐀-鿿]/g,''))+'.mp3');
/* ================= 5. Кто это? Спроси голосом (Дарья 11.12): ребёнок САМ задаёт вопросы 小美 про её альбом =================
   Распознавание речи браузера (zh-CN) + pinyin-pro.js рядом со страницей; ответы 小美 — детский голос (audio/girl/).
   Имена родных 小美 — только пиньинем (иероглифы имён не проходили), в звуке — целиком. */
const SIBQ=[['gege','他','哥哥','gēge','ge1 ge0','старший брат','大龙','Dàlóng'],['jiejie','她','姐姐','jiějie','jie3 jie0','старшая сестра','娜娜','Nàna'],
 ['didi','他','弟弟','dìdi','di4 di0','младший брат','东东','Dōngdong'],['meimei','她','妹妹','mèimei','mei4 mei0','младшая сестра','甜甜','Tiántian']];
const TLK=[
 {kid:[['你好','ni3 hao3'],['你','ni3'],['叫','jiao4'],['什么','shen2 me0'],['名字','ming2 zi0']],zh:'你好！你叫什么名字？',py:'Nǐ hǎo! Nǐ jiào shénme míngzi?',ru:'Поздоровайся и спроси, как её зовут',photo:'xiaomei'},
 {ai:'你好！我叫小美。',py:'Nǐ hǎo! Wǒ jiào Xiǎo Měi.',ru:'Привет! Меня зовут Сяо Мэй.'}];
SIBQ.forEach(([k,ta,w,wpy,wsy,wru,nhz,npy])=>{const he=ta==='他';
 TLK.push({kid:[[ta,'ta1'],['是','shi4'],['谁','shei2']],zh:ta+'是谁？',py:'Tā shì shéi?',ru:`Спроси, кто ${he?'он':'она'} на фото`,photo:k});
 TLK.push({ai:ta+'是我'+w+'。',py:`Tā shì wǒ ${wpy}.`,ru:`${he?'Он':'Она'} мой${he?'':'я'} ${wru}.`,show:k});
 TLK.push({kid:[[ta,'ta1'],['叫','jiao4'],['什么','shen2 me0'],['名字','ming2 zi0']],zh:ta+'叫什么名字？',py:'Tā jiào shénme míngzi?',ru:`Спроси, как ${he?'его':'её'} зовут`,photo:k});
 TLK.push({ai:ta+'叫'+nhz+'。',txt:ta+'叫 '+npy+'。',py:`Tā jiào ${npy}.`,ru:`${he?'Его':'Её'} зовут ${({Dàlóng:'Далун',Nàna:'Нана',Dōngdong:'Дундун',Tiántian:'Тяньтянь'})[npy]}.`,show:k});});
TLK.push({ai:'太好了！再见！',py:'Tài hǎo le! Zàijiàn!',ru:'Отлично! Пока!'});
const TLK_ALB={xiaomei:'img/f-xiaomei.webp',gege:'img/f-gege.webp',jiejie:'img/f-jiejie.webp',didi:'img/f-didi.webp',meimei:'img/f-meimei.webp'};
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
function ask(){const n=5;let hintN=0;let k=0,score=0,heard=0,noMic=false;const ans=[],miss=[],log=[];
 const bub=(who,html)=>{log.push(`<div class="tb ${who}">${who==='ai'?'<img class="tav" src="img/f-xiaomei.webp" alt="">':''}<div class="tbx">${html}</div></div>`);};
 const draw=(say,pultHTML)=>{const keepY=$('.tlk')?scrollY:null;shell(n,{step:(k+1<=TLK.length?Math.min(k+1,TLK.length):TLK.length)+' / '+TLK.length,sub:'Спроси 小美 про её альбом! Нажми на микрофон и задай вопрос по-китайски — она ответит голосом. Забыл, как сказать, — нажми «Подсказка».',
   scene:`<div class="tlk" id="tlk">${log.join('')}</div>${say||''}`,pult:pultHTML});
  if(keepY!=null)scrollTo(0,keepY);// страница не прыгает: остаёмся там же, где ребёнок нажимал
  const t=$('#tlk');if(t)t.scrollTop=t.scrollHeight;
  $$('.tlk .trp').forEach(b=>b.onclick=()=>GIRL(TLK[+b.dataset.i].ai));};
 const aiHTML=(L,i)=>`${L.ai?`<span class="zh">${esc(L.txt||L.ai)}</span>`:''}${L.py?`<small class="py">${pySent(L.py)}</small>`:''}<small class="tru">${esc(L.ru)}</small>${(L.photo||L.show)?`<img class="tph" src="${TLK_ALB[L.photo||L.show]}" alt="фото">`:''}${L.ai?`<button class="trp" data-i="${i}" aria-label="Послушать ещё раз">${IC.snd}</button>`:''}`;
 const next=()=>{if(k>=TLK.length)return end();const L=TLK[k];
  if(!L.kid){bub('ai',aiHTML(L,k));draw(`<div class="tsay tsw"><small>Сейчас говорит 小美</small><b>🎧 Слушай</b><span class="py">Послушай и нажми «Дальше»</span><small class="tru">Повторить фразу — кнопка 🔊 у её сообщения</small></div>`,`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Слушай 小美…</button>`);
   const go=()=>{const mn=$('#mn');if(!mn)return;mn.disabled=false;mn.textContent=k+1<TLK.length?'Дальше':'Готово';mn.onclick=()=>{k++;next();};
    if(TLK[k+1]&&TLK[k+1].kid&&!TLK[k+1].ai){k++;next();}};
   if(L.ai){const kk=k;GIRL(L.ai).then(()=>{if(k===kk)later(go,250);});later(()=>{if(k===kk&&$('#mn')&&$('#mn').disabled)go();},9000);}else later(go,600);
   return;}
  kidTurn(L);};
 const kidTurn=L=>{let tries=0,solved=false,listening=false;const spec=tlkSpec(L.kid);
  let hl=0;const sayBox=()=>`<div class="tsay ask">${L.photo?`<img class="tph" src="${TLK_ALB[L.photo]}" alt="фото">`:''}<div><small>Твоя очередь:</small><b class="aru">${esc(L.ru)}</b>${hl>=1?`<b class="zh">${esc(L.zh)}</b>`:''}${hl>=2?`<span class="py">${pySent(L.py)}</span>`:''}${hl<2?`<button class="quiet ahint" id="ah">💡 Подсказка${hl?': пиньинь':''}</button>`:''}</div></div>`;
  draw(sayBox(),`<div class="fb" id="fb"></div><button class="main tmic" id="mic">${IC.mic||'🎙️'} Нажми и скажи</button><button class="quiet" id="sk" hidden>Пропустить эту фразу</button>`);
  const hookH=()=>{const h=$('#ah');if(h)h.onclick=()=>{hl++;hintN++;if(!L.hn)L.hn=0;L.hn++;const t=$('.tsay.ask');if(t){t.outerHTML=sayBox();hookH();}};};hookH();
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
  finish(n,{score,of,miss,ans,mic:!noMic,hints:hintN},`<p>小美 поняла с первой попытки: ${score} из ${of} вопросов.${hintN?` Подсказок: ${hintN}.`:''}</p>${noMic?'<p>Микрофон не работал — фразы сказаны вслух без проверки.</p>':''}${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${esc(m)}</span>`).join('')}</div>`:''}`);};
 next();}

