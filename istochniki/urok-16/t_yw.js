/* ================= 3. Звуки y и w: правило (два звука) → диктант: слушай и напиши слог с тоном ================= */
// Дарья 14.12: y — «й», w — как английский w. Правило орфографии (i → yi и т. п.) НЕ давать.
// Берём только слоги, где y и w слышны: ya ye yao you · wa wo wei (без yi, yu, wu).
const YW=[['yā','鸭'],['yá','牙'],['yǎ','雅'],['yà','亚'],['yē','椰'],['yé','爷'],['yě','也'],['yè','夜'],
 ['yāo','腰'],['yáo','摇'],['yǎo','咬'],['yào','要'],['yōu','优'],['yóu','油'],['yǒu','有'],['yòu','又'],
 ['wā','挖'],['wá','娃'],['wǎ','瓦'],['wà','袜'],['wō','窝'],['wǒ','我'],['wò','握'],['wēi','威'],['wéi','围'],['wěi','尾'],['wèi','位']];
const YWR=['yā','yě','yào','yǒu','wā','wǒ','wèi','wéi'];// карточки правила
const ywC=py=>YW.find(x=>x[0]===py)[1];
function ywWhy(want,got){const W=splitS(want.txt),G=splitS(got.txt),out=[];
 if(/[а-яё]/i.test(got.txt))out.push('Печатай латинскими буквами');
 else if(W.ini!==G.ini)out.push(W.ini==='y'?'Начало слога: слышишь «й»? Это y':W.ini==='w'?'Начало слога: слышишь w, как в английском? Это w':'Начало слога не то');
 else if(W.fin!==G.fin)out.push('Конец слога не тот — послушай ещё раз');
 if(want.tone!==got.tone)out.push('Тон: ровно (1), вверх (2), ямкой (3) или вниз (4)?');
 return out.join('. ');}
function yw(){const n=3;S.p3=S.p3||0;
 const step1=()=>ruleStep(n,{sub:'Два новых звука. Нажми на каждый слог и послушай.',
   html:`<div class="yw16r"><div class="yw16c"><span class="py">y</span><p>«<b>й</b>»</p></div><div class="yw16c w"><span class="py">w</span><p>как английский <b>w</b></p></div></div>
    <div class="anc">${[['y',YWR.slice(0,4)],['w',YWR.slice(4)]].map(([f,L])=>`<div class="sgb gf anb"><div class="anh"><span class="py">${f}</span></div>
     <div class="anx">${L.map(p=>`<button class="key sk gf" data-snd="${ywC(p)}"><span class="py">${p}</span></button>`).join('')}</div></div>`).join('')}</div>`,
   need:8,btn:'Дальше: напиши, что слышишь',play:(c,el)=>playDict(c,el),onGo:()=>{S.p3=1;keep();step2();}});
 const step2=()=>{const ys=shuffle(YW.filter(x=>x[0][0]==='y')),ws=shuffle(YW.filter(x=>x[0][0]==='w'));
  // разные финали: по одному слогу на финаль, потом добираем
  const pickF=(L,k)=>{const out=[],seen=new Set();for(const x of L){const f=splitS(plain(x[0])).fin;if(!seen.has(f)){seen.add(f);out.push(x);}}for(const x of L)if(out.length<k&&!out.includes(x))out.push(x);return out.slice(0,k);};
  const items=shuffle([...pickF(ys,4),...pickF(ws,4)]);let k=0,score=0;const miss=[],ans=[];
  const one=()=>{if(k>=items.length){S.p3=0;keep();return finish(n,{score,of:items.length,miss,ans},sumMiss(score,items.length,miss.map(pyHTML)));}
   const [py,c]=items[k],want={txt:plain(py),tone:toneOf(py)};let tries=0,answered=false;
   shell(n,{step:(k+1)+' / '+items.length,sub:'Послушай слог и напиши его латинскими буквами, потом выбери тон.',
    scene:`<div class="yw16q"><button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div id="pp" class="pp"></div></div>`,
    pult:`<div class="fb" id="fb"></div><button class="main soft" id="ag">${IC.snd} Послушать ещё раз</button><button class="main" id="mn" disabled>Проверить</button>`});
   const P=pyPad($('#pp')),mn=$('#mn');const play=()=>playDict(c,$('#ps'));$('#ps').onclick=play;$('#ag').onclick=play;later(play,350);
   P.onChange=()=>{if(!answered)mn.disabled=!P.ready();};P.onChange();
   mn.onclick=()=>{if(answered){k++;one();return;}const g=P.get();
    if(g.txt===want.txt&&g.tone===want.tone){answered=true;if(!tries)score++;ans.push([py,g.txt+g.tone,!tries]);P.lock();P.show(py);fb('Верно: '+pyHTML(py),'ok');mn.textContent=k+1<items.length?'Дальше':'Готово';later(play,150);return;}
    tries++;ans.push([py,g.txt+g.tone,false]);if(tries===1)miss.push(py);
    if(tries>=2){answered=true;P.lock();P.show(py);fb('Запомни: '+pyHTML(py)+' — послушай ещё раз','hint');mn.textContent=k+1<items.length?'Дальше':'Готово';later(play,150);return;}
    P.clear();fb(ywWhy(want,g)+'. Набери слог заново','hint');};};
  one();};
 (S.p3===1?step2:step1)();}
