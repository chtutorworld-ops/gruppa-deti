/* ================= Заселяем дом (новый формат, Дарья 18.12, ДЗ 17) =================
   Звучит фраза о семье («小明有哥哥和妹妹，没有姐姐»). Ребёнок нажимает, кто живёт в доме (фото 哥哥 姐姐 弟弟 妹妹),
   и «Проверить». Кого «没有» — того в дом не берём. Текст фразы — по кнопке «Показать текст» (это подсказка, уходит в кабинет).
   Данные: DMW={слово:[пиньинь, перевод, фото]}; DMR=[[хозяин (иероглифы), фраза, пиньинь, перевод, [кто живёт]]].
   Звук фраз — диктор целиком (tools/audio-list.txt, без знаков препинания). Фото — img/f-*.webp (альбом 小美). */
const DMW={'哥哥':['gēge','старший брат','img/f-gege.webp'],'姐姐':['jiějie','старшая сестра','img/f-jiejie.webp'],'弟弟':['dìdi','младший брат','img/f-didi.webp'],'妹妹':['mèimei','младшая сестра','img/f-meimei.webp']};
const DMR=[
 ['小明','小明有哥哥和妹妹。','Xiǎo Míng yǒu gēge hé mèimei.','У Сяо Мина есть старший брат и младшая сестра.',['哥哥','妹妹']],
 ['小美','小美有姐姐，没有哥哥。','Xiǎo Měi yǒu jiějie, méiyǒu gēge.','У Сяо Мэй есть старшая сестра, старшего брата нет.',['姐姐']],
 ['他','他有弟弟和妹妹。','Tā yǒu dìdi hé mèimei.','У него есть младший брат и младшая сестра.',['弟弟','妹妹']],
 ['她','她没有姐姐，她有哥哥和弟弟。','Tā méiyǒu jiějie, tā yǒu gēge hé dìdi.','У неё нет старшей сестры, у неё есть старший брат и младший брат.',['哥哥','弟弟']],
 ['他','他有姐姐和妹妹，没有弟弟。','Tā yǒu jiějie hé mèimei, méiyǒu dìdi.','У него есть старшая сестра и младшая сестра, младшего брата нет.',['姐姐','妹妹']]];
function dom(){const n=8;let k=0,score=0;const miss=[],ans=[];let hints=0;
 const one=()=>{if(k>=DMR.length)return finish(n,{score,of:DMR.length,miss,ans,hints},`<p>С первой попытки: ${score} из ${DMR.length}.${hints?` Текст открывал(а): ${hints} раз.`:''}</p><p>Главное: <span class="zh">有</span> — есть, живёт в доме; <span class="zh">没有</span> — нет.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x zh">${esc(m)}</span>`).join('')}</div>`:''}`);
  const [who,ph,py,ru,live]=DMR[k];const inH=new Set();let first=true,solved=false,shown=false;
  shell(n,{step:(k+1)+' / '+DMR.length,sub:'Слушай фразу и <b>засели дом</b>: нажми всех, кто есть в этой семье. Кого <span class="zh">没有</span> — не бери.',
   scene:`<div class="dmw"><div class="dmh"><div class="dmroof"><span class="zh">${esc(who)}</span><small>чей дом</small></div><div class="dmwin" id="win"></div></div>
    <div class="dmph"><button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="dmtx" id="tx"><button class="quiet" id="sh">Показать текст</button></div></div>
    <div class="dmp" id="pp">${shuffle(Object.keys(DMW)).map(w=>`<button class="dmc" data-w="${w}"><img src="${DMW[w][2]}" alt=""><b class="zh">${w}</b><small>${esc(DMW[w][1])}</small></button>`).join('')}</div></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Проверить</button>`});
  const play=()=>playPhrase(ph,$('#ps'));$('#ps').onclick=play;later(play,400);
  $('#sh').onclick=()=>{shown=true;hints++;$('#tx').innerHTML=`<span class="zh">${esc(ph)}</span>`;};
  const draw=()=>{$('#win').innerHTML=inH.size?[...inH].map(w=>`<div class="dmin"><img src="${DMW[w][2]}" alt=""><b class="zh">${w}</b></div>`).join(''):'<span class="dme">пока никого</span>';
   $$('.dmc').forEach(b=>b.classList.toggle('on',inH.has(b.dataset.w)));if(!solved){const mn=$('#mn');mn.disabled=!inH.size;}};
  $$('.dmc').forEach(b=>b.onclick=()=>{if(solved)return;const w=b.dataset.w;inH.has(w)?inH.delete(w):inH.add(w);fb('','');draw();});
  $('#mn').onclick=()=>{if(solved){k++;one();return;}
   const got=[...inH].sort(),want=live.slice().sort(),ok=got.join()===want.join();
   if(ok){solved=true;if(first)score++;ans.push([ph,got.join(' '),first]);$('#tx').innerHTML=`<span class="zh">${esc(ph)}</span><span class="py">${esc(py)}</span><small>${esc(ru)}</small>`;
    fb('Верно! Все на месте','ok');$$('.dmc').forEach(b=>b.disabled=true);const mn=$('#mn');mn.textContent=k+1<DMR.length?'Дальше':'Готово';play();return;}
   if(first){first=false;miss.push(ph);ans.push([ph,got.join(' '),false]);}
   const extra=got.filter(w=>!want.includes(w)),lack=want.filter(w=>!got.includes(w));
   shake($('#win'));fb(extra.length?`<span class="zh">${extra[0]}</span> — ${esc(DMW[extra[0]][1])}. В этой семье такого нет: послушай, где <span class="zh">没有</span>`:`Кого-то не хватает: послушай ещё раз, кто <span class="zh">有</span>`,'hint');play();};
  draw();};
 one();}
