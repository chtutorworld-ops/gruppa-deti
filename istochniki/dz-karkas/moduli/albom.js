/* ================= Альбом 小美: слышит фразу и находит фото (ДЗ 17) =================
   小美 (детский голос, audio/girl/) рассказывает о семье: «我有哥哥，他叫大龙。» Ребёнок находит фото того, о ком она говорит.
   Текст фразы показываем ПОСЛЕ ответа (иначе иероглифы подсказывают). Фото — img/f-*.webp (альбом 小美 из ДЗ 14).
   Данные: ALW={слово:[пиньинь, перевод, фото, мальчик/девочка 'm'|'f', возраст 1 старше / -1 младше / 0 взрослый]};
   ALR=[[фраза голосом 小美, пиньинь, перевод, кто на фото]]. Реплики — tools/audio-girl.txt. */
const ALW={'爸爸':['bàba','папа','img/f-baba.webp','m',0],'妈妈':['māma','мама','img/f-mama.webp','f',0],'哥哥':['gēge','старший брат','img/f-gege.webp','m',1],
 '姐姐':['jiějie','старшая сестра','img/f-jiejie.webp','f',1],'弟弟':['dìdi','младший брат','img/f-didi.webp','m',-1],'妹妹':['mèimei','младшая сестра','img/f-meimei.webp','f',-1]};
const ALR=[['我有哥哥，他叫大龙。','Wǒ yǒu gēge, tā jiào Dàlóng.','У меня есть старший брат, его зовут Далун.','哥哥'],
 ['我有姐姐，她叫娜娜。','Wǒ yǒu jiějie, tā jiào Nàna.','У меня есть старшая сестра, её зовут Нана.','姐姐'],
 ['我有弟弟，他叫东东。','Wǒ yǒu dìdi, tā jiào Dōngdong.','У меня есть младший брат, его зовут Дундун.','弟弟'],
 ['我有妹妹。','Wǒ yǒu mèimei.','У меня есть младшая сестра.','妹妹'],
 ['我爸爸叫李大明。','Wǒ bàba jiào Lǐ Dàmíng.','Моего папу зовут Ли Дамин.','爸爸'],
 ['我妈妈叫王丽。','Wǒ māma jiào Wáng Lì.','Мою маму зовут Ван Ли.','妈妈']];
const GIRLV=(t,el)=>tryURL(AUDIO+'girl/'+code(String(t).replace(/[^㐀-鿿]/g,''))+'.mp3',el);
const alWhy=(w,g)=>{const W=ALW[w],G=ALW[g];
 if(W[3]!==G[3])return W[3]==='m'?'小美 говорит о мальчике или мужчине — послушай ещё раз':'小美 говорит о девочке или женщине — послушай ещё раз';
 if(W[4]===0||G[4]===0)return W[4]===0?'Это взрослый: послушай — 爸爸 или 妈妈?':'Это не взрослый — брат или сестра 小美';
 return W[4]>0?'Он(а) <b>старше</b> 小美 — это 哥哥 или 姐姐':'Он(а) <b>младше</b> 小美 — это 弟弟 или 妹妹';};
function alb(){const n=11;let k=0,score=0;const miss=[],ans=[];const R=shuffle(ALR);
 const one=()=>{if(k>=R.length)return finish(n,{score,of:R.length,miss,ans},`<p>С первой попытки: ${score} из ${R.length}.</p><div class="chips">${Object.keys(ALW).map(w=>`<span><span class="zh">${w}</span> ${esc(ALW[w][1])}</span>`).join('')}</div>${miss.length?`<p>Можно повторить для закрепления: <span class="zh">${miss.map(esc).join(' · ')}</span></p>`:''}`);
  const [ph,py,ru,w]=R[k];let first=true,solved=false;const opts=shuffle(Object.keys(ALW));
  shell(n,{step:(k+1)+' / '+R.length,sub:'<span class="zh">小美</span> рассказывает о семье. <b>Найди фото</b>: о ком она говорит?',
   scene:`<div class="alf"><button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><span id="tx" class="alq0">Слушай 小美</span></div><div class="alg" id="kk">${opts.map(x=>`<button class="alp" data-v="${x}"><img src="${ALW[x][2]}" alt="фото"></button>`).join('')}</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
  const play=()=>GIRLV(ph,$('#ps'));$('#ps').onclick=play;later(play,400);
  $$('#kk .alp').forEach(b=>b.onclick=()=>{if(solved)return;const g=b.dataset.v;
   if(g===w){solved=true;if(first)score++;ans.push([ph,g,first]);b.classList.add('ok');
    $('#tx').innerHTML=`<span class="zh">${esc(ph)}</span><span class="py">${esc(py)}</span><small>${esc(ru)}</small>`;
    fb(`Верно: <span class="zh">${w}</span> — ${esc(ALW[w][1])}`,'ok');const mn=$('#mn');mn.disabled=false;mn.textContent=k+1<R.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};return;}
   if(first){first=false;miss.push(w);ans.push([ph,g,false]);}b.classList.add('no');shake(b);later(()=>b.classList.remove('no'),700);fb(alWhy(w,g),'hint');play();});};
 one();}
