/* ===== МОДУЛЬ diktant-2 · «Диктант: 1 или 2?» на записях учителя (урок 12: без носа / носовой) =====
 Что: правило, потом учитель «диктует» слоги (только записи Дарьи audio/voice/<id>.wav, синтезатор не подмешиваем), ребёнок выбирает 1 или 2.
   Порядок слогов одинаковый у всех — учитель может диктовать сама по списку из кабинета. Если записей ещё нет — «Задание откроется чуть позже».
 Данные (dannye.js):
   DICT=['bing1','mang2', …]   — id записей (слог + цифра тона); в voice/index.json должны быть
   D2={re2:'ng$', n1:'без носа', s1:'in · an · en', n2:'носовой', s2:'ing · ang · eng', q:'Какой это звук: без носа или носовой?',
       rule:'html правила (строка над полем)', scene:'html карточек правила',
       ok1:' — без носа, язык подушечкой', ok2:' — носовой, язык назад', no1:' — без носа: в конце n, …', no2:' — носовой: в конце ng, …'}
      re2 — регулярное выражение (строкой): слог из группы 2.
 TASKS: {id:'diktant-2', t, s, emo, rule?}.  Пример: урок 12 № 5. Записи учителя — через zapis/ (группа слогов урока). */
MOD['diktant-2']=()=>dict2();
const dParse=id=>{const m=/^([a-z]+)([1-4])$/.exec(id);const base=m[1],t=+m[2];return {id,base,t,py:toned(base,t),...splitS(base)};};
async function dict2(){const n=NUM['diktant-2'];shell(n,{step:'',scene:'<div class="tk">Загружаю голос учителя…</div>'});
 let have=null;try{const r=await fetch(VOICE+'index.json',{cache:'no-store'});if(r.ok)have=await r.json();}catch(e){}
 if(S.cur!==n)return;
 const items=DICT.filter(id=>!have||have[id]).map(dParse);
 if(!items.length){shell(n,{step:'',scene:'<div class="tk">Задание откроется чуть позже: учитель ещё записывает слоги.</div>',pult:'<button class="main" id="mn">К списку заданий</button>'});$('#mn').onclick=list;return;}
 let k=0,score=0;const miss=[],ans=[];
 const rule=()=>{shell(n,{step:'правило',sub:TT(n).rule||D2.rule,
   scene:`${D2.scene}<div class="tk">Учитель скажет ${items.length} слогов. Слушай и выбирай: <b>1</b> — ${D2.n1}, <b>2</b> — ${D2.n2}.</div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn">Начать</button>`});$('#mn').onclick=one;};
 const one=()=>{if(k>=items.length)return finish(n,{score,of:items.length,miss,ans},
   `<p>С первого раза: ${score} из ${items.length}.</p>${miss.length?`<p>Можно повторить для закрепления:</p><div class="chips">${miss.map(m=>`<span class="x">${pyHTML(m)}</span>`).join('')}</div>`:''}`);
  const it=items[k];const nas=new RegExp(D2.re2).test(it.base);let tries=0;
  shell(n,{step:(k+1)+' / '+items.length,sub:`Послушай голос учителя. ${D2.q}`,
   scene:`<button class="snd" id="ps" aria-label="Послушать">${IC.snd}</button><div class="nzc"><button class="nzb" data-v="1"><b>1</b><span>${D2.n1}</span><small>${D2.s1}</small></button><button class="nzb" data-v="2"><b>2</b><span>${D2.n2}</span><small>${D2.s2}</small></button></div>`,
   pult:`<div class="fb" id="fb"></div><button class="main" id="mn" disabled>Дальше</button>`});
  const play=()=>playVoice(it.id,$('#ps'));$('#ps').onclick=play;later(play,350);
  const mn=$('#mn');let done=false;
  $$('.nzb').forEach(bt=>bt.onclick=()=>{if(done)return;const ok=(bt.dataset.v==='2')===nas;
   if(ok){done=true;bt.classList.add('ok');if(!tries)score++;ans.push([it.py,nas?D2.n2:D2.n1,!tries]);
    fb('Верно: '+pyHTML(it.py)+(nas?D2.ok2:D2.ok1),'ok');later(()=>playVoice(it.id),150);}
   else{tries++;if(tries===1)miss.push(it.py);bt.classList.add('no');
    if(tries>=1){done=true;ans.push([it.py,nas?D2.n1:D2.n2,false]);$$('.nzb').forEach(x=>{if((x.dataset.v==='2')===nas)x.classList.add('ok');});
     fb('Это '+pyHTML(it.py)+(nas?D2.no2:D2.no1),'hint');later(()=>playVoice(it.id),150);}}
   if(done){mn.disabled=false;mn.textContent=k+1<items.length?'Дальше':'Готово';mn.onclick=()=>{k++;one();};}});};
 rule();}
/*__UCHITEL__*/
UCH['diktant-2']={
 how:p=>`диктант: с первого раза ${p.score} из ${p.of}`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}: с первого раза ${p.score}/${p.of}</h4><div class="bl">${(p.ans||[]).map(r=>`<div class="${r[2]?'':'no'}">${r[2]?'✓':'✗'} <span class="py">${esc(r[0])}</span> — ${esc(r[1])}</div>`).join('')}</div>`,
 zvuk:n=>({kh:'голос учителя (ваши записи); порядок одинаковый у всех — можно диктовать самой',kn:DICT.map((id,i)=>{const m=/^([a-zü]+)(\d)$/.exec(id);const py=toned(m[1],+m[2]);return `${i+1}. <b>${py}</b> (${new RegExp(D2.re2).test(m[1])?2:1})`;}).join(' · ')})};
