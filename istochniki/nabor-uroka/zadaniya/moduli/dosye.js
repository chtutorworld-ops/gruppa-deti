/* ===== МОДУЛЬ dosye · «Досье одноклассника» (работа в парах в комнате Zoom) =====
 Что: шаги-экраны. 1) «Мои данные» (по желанию): своё имя и имена родных — чтобы правильно продиктовать собеседнику.
   2) Досье: имя собеседника → есть ли мама и папа (галочка — появляется поле для имени) → есть ли старший брат (галочка — поле).
   На каждом шаге — вопрос по-китайски с пиньинем, который надо задать. 3) Итог: мини-досье и готовый рассказ «他/她叫…» для выступления.
   Всё сохраняется, досье видно учителю в кабинете.
 Данные (dannye.js):
   DOS={hi:['你好！','nǐ hǎo!'], name:['你叫什么名字？','nǐ jiào shénme míngzi?'],
        par:['你有妈妈和爸爸吗？','nǐ yǒu māma hé bàba ma?'], ma:['你妈妈叫什么名字？','nǐ māma jiào shénme míngzi?'],
        ba:['你爸爸叫什么名字？','nǐ bàba jiào shénme míngzi?'], ge:['你有哥哥吗？','nǐ yǒu gēge ma?'], gn:['你哥哥叫什么名字？','nǐ gēge jiào shénme míngzi?']}
 TASKS: {id:'dosye', t, s, emo, rule?}.  Пример: урок 17 № 6.  Звук: вопросы (иероглифы без знаков — в audio-list.txt). */
MOD.dosye=()=>dosye();
const DQS=(q)=>`<div class="dsmini"><span class="zh">${esc(q[0])}</span><span class="dspy">${pySent(q[1])}</span></div>`;
const DQ=(q)=>`<div class="dsq"><button class="snd sm" data-q="${esc(q[0])}" aria-label="Послушать">${IC.snd}</button><div><span class="zh">${esc(q[0])}</span><span class="dspy">${pySent(q[1])}</span></div></div>`;
function dosye(){const n=NUM.dosye,K='d'+n;S[K]=S[K]||{st:0,me:{},d:{},g:'m'};const D=S[K];
 const val=(id)=>{const e=document.getElementById(id);return e?e.value.trim():'';};
 const inp=(id,ph,v)=>`<input class="inp dsi" id="${id}" autocomplete="off" placeholder="${esc(ph)}" value="${esc(v||'')}">`;
 const chk=(id,lab,on)=>`<label class="dsc"><input type="checkbox" id="${id}"${on?' checked':''}><span>${lab}</span></label>`;
 const sounds=()=>$$('[data-q]').forEach(b=>b.onclick=()=>playPhrase(b.dataset.q,b));
 const steps=['Мои данные','Имя','Мама и папа','Старший брат','Досье'];
 const go=k=>{D.st=k;keep();draw();};
 const save=()=>send('t'+n+'p',{st:D.st,me:D.me,d:D.d});
 const nav=(back,label)=>`<div class="fb" id="fb"></div><div class="dsnav">${back?'<button class="quiet" id="bb">‹ Назад</button>':''}<button class="main" id="mn">${label}</button></div>`;
 function draw(){const k=D.st;const stp=(k+1)+' / '+steps.length;
  if(k===0){shell(n,{step:stp,sub:TT(n).rule||'Сначала, если хочешь, запиши <b>свои</b> имена: так легче продиктовать их собеседнику. Можно пропустить.',
    scene:`<div class="dsw"><h3>6.1 Мои данные</h3>
     <div class="dsr"><span>Меня зовут</span>${inp('m0','твоё имя',D.me.n||S.name)}</div>
     <div class="dsr"><span>Маму зовут</span>${inp('m1','имя мамы',D.me.ma)}</div>
     <div class="dsr"><span>Папу зовут</span>${inp('m2','имя папы',D.me.ba)}</div>
     <div class="dsr"><span>Старшего брата зовут</span>${inp('m3','если есть',D.me.ge)}</div>
     <div class="tk">Собеседник спросит тебя теми же вопросами — отвечай по-китайски: <span class="zh">我叫…</span> · <span class="zh">我妈妈叫…</span> · <span class="zh">我有哥哥。</span> / <span class="zh">我没有哥哥。</span></div></div>`,
    pult:nav(false,'Дальше: досье собеседника')});
   $('#mn').onclick=()=>{D.me={n:val('m0'),ma:val('m1'),ba:val('m2'),ge:val('m3')};keep();save();go(1);};}
  else if(k===1){shell(n,{step:stp,sub:'Задавай вопросы по-китайски и записывай ответы.',
    scene:`<div class="dsw"><h3>6.2 Поздоровайся и спроси имя</h3>${DQ(DOS.hi)}${DQ(DOS.name)}
     <div class="dsr"><span>Его / её зовут</span>${inp('d0','имя собеседника',D.d.n)}</div>
     <div class="dsg"><span>Собеседник:</span><button class="key${D.g==='m'?' on':''}" data-g="m">мальчик <span class="zh">他</span></button><button class="key${D.g==='f'?' on':''}" data-g="f">девочка <span class="zh">她</span></button></div></div>`,
    pult:nav(true,'Дальше')});sounds();
   $$('[data-g]').forEach(b=>b.onclick=()=>{D.g=b.dataset.g;keep();$$('[data-g]').forEach(x=>x.classList.toggle('on',x===b));});
   $('#bb').onclick=()=>{D.d.n=val('d0');go(0);};
   $('#mn').onclick=()=>{const v=val('d0');if(!v){fb('Запиши, как зовут собеседника','hint');shake($('#d0'));return;}D.d.n=v;keep();save();go(2);};}
  else if(k===2){shell(n,{step:stp,sub:'Есть — поставь галочку и спроси имя.',
    scene:`<div class="dsw"><h3>6.3 Мама и папа</h3>${DQ(DOS.par)}
     <div class="dsck">${chk('c1','есть мама',D.d.hm)}${chk('c2','есть папа',D.d.hb)}</div>
     <div id="f1" class="dsf"${D.d.hm?'':' hidden'}>${DQS(DOS.ma)}<div class="dsr"><span>Маму зовут</span>${inp('d1','имя мамы',D.d.ma)}</div></div>
     <div id="f2" class="dsf"${D.d.hb?'':' hidden'}>${DQS(DOS.ba)}<div class="dsr"><span>Папу зовут</span>${inp('d2','имя папы',D.d.ba)}</div></div></div>`,
    pult:nav(true,'Дальше')});sounds();
   const tg=()=>{$('#f1').hidden=!$('#c1').checked;$('#f2').hidden=!$('#c2').checked;};$('#c1').onchange=tg;$('#c2').onchange=tg;
   const keepIt=()=>{D.d.hm=$('#c1').checked;D.d.hb=$('#c2').checked;D.d.ma=D.d.hm?val('d1'):'';D.d.ba=D.d.hb?val('d2'):'';keep();};
   $('#bb').onclick=()=>{keepIt();go(1);};
   $('#mn').onclick=()=>{keepIt();if((D.d.hm&&!D.d.ma)||(D.d.hb&&!D.d.ba)){fb('Запиши имя, которое услышал(а)','hint');return;}save();go(3);};}
  else if(k===3){shell(n,{step:stp,sub:'Есть — поставь галочку и спроси имя.',
    scene:`<div class="dsw"><h3>6.4 Старший брат</h3>${DQ(DOS.ge)}
     <div class="dsck">${chk('c3','есть старший брат',D.d.hg)}</div>
     <div id="f3" class="dsf"${D.d.hg?'':' hidden'}>${DQS(DOS.gn)}<div class="dsr"><span>Брата зовут</span>${inp('d3','имя брата',D.d.ge)}</div></div></div>`,
    pult:nav(true,'Готово: моё досье')});sounds();
   $('#c3').onchange=()=>{$('#f3').hidden=!$('#c3').checked;};
   const keepIt=()=>{D.d.hg=$('#c3').checked;D.d.ge=D.d.hg?val('d3'):'';keep();};
   $('#bb').onclick=()=>{keepIt();go(2);};
   $('#mn').onclick=()=>{keepIt();if(D.d.hg&&!D.d.ge){fb('Запиши имя брата','hint');return;}save();go(4);};}
  else{const d=D.d,ta=D.g==='f'?['她','tā']:['他','tā'];
   const L=[[`${ta[0]}叫${d.n}。`,`${ta[1]} jiào ${d.n}.`]];
   if(d.hm&&d.hb)L.push([`${ta[0]}有妈妈和爸爸。`,`${ta[1]} yǒu māma hé bàba.`]);
   else if(d.hm)L.push([`${ta[0]}有妈妈。`,`${ta[1]} yǒu māma.`]);else if(d.hb)L.push([`${ta[0]}有爸爸。`,`${ta[1]} yǒu bàba.`]);
   if(d.hm&&d.ma)L.push([`${ta[0]}妈妈叫${d.ma}。`,`${ta[1]} māma jiào ${d.ma}.`]);
   if(d.hb&&d.ba)L.push([`${ta[0]}爸爸叫${d.ba}。`,`${ta[1]} bàba jiào ${d.ba}.`]);
   L.push(d.hg?[`${ta[0]}有哥哥，${ta[0]}哥哥叫${d.ge}。`,`${ta[1]} yǒu gēge, ${ta[1]} gēge jiào ${d.ge}.`]:[`${ta[0]}没有哥哥。`,`${ta[1]} méiyǒu gēge.`]);
   shell(n,{step:stp,sub:'Досье готово! Когда вернёмся из комнат, коротко расскажи о собеседнике.',
    scene:`<div class="dsw dsfin"><h3>Досье: ${esc(d.n)}</h3>
     <h3>Как рассказать о собеседнике</h3><div class="dst">${L.map(([z,p])=>`<div><span class="zh">${esc(z).replace(/[А-Яа-яЁёA-Za-z][А-Яа-яЁёA-Za-z\s-]*/g,m=>`<span class="dsnm">${m}</span>`)}</span><span class="dspy">${esc(p)}</span></div>`).join('')}</div></div>`,
    pult:nav(true,'Сохранить досье')});
   $('#bb').onclick=()=>go(3);
   $('#mn').onclick=()=>{const res={score:1,of:1,me:D.me,d:D.d,g:D.g,text:L.map(x=>x[0]).join(' ')};S[K]=Object.assign({},D,{st:4});keep();finish(n,res,`<p>Досье на <b>${esc(d.n)}</b> сохранено. Его видит учитель.</p><div class="chips">${L.map(x=>`<span class="zh">${esc(x[0])}</span>`).join('')}</div>`);};}}
 draw();}
/*__UCHITEL__*/
const dosHTML=p=>{const d=p.d||{};return `собеседник: <b>${esc(d.n||'—')}</b> · мама: ${d.hm?esc(d.ma||'есть'):'нет'} · папа: ${d.hb?esc(d.ba||'есть'):'нет'} · ст. брат: ${d.hg?esc(d.ge||'есть'):'нет'}`;};
UCH.dosye={
 how:p=>`досье на ${(p.d||{}).n||'—'} заполнено`,
 cell:p=>`<td class="g">✓<small>${esc((p.d||{}).n||'')}</small></td>`,
 prog:p=>`<td class="m">шаг ${(p.st||0)+1}/5</td>`,
 det:(p,n)=>`<h4>№ ${n} ${T[n-1]}</h4><div class="bl"><div>${dosHTML(p)}</div>${p.text?`<div>рассказ: <span class="zh">${esc(p.text)}</span></div>`:''}${p.me&&p.me.n?`<div>о себе записал(а): ${esc([p.me.n,p.me.ma&&'мама '+p.me.ma,p.me.ba&&'папа '+p.me.ba,p.me.ge&&'брат '+p.me.ge].filter(Boolean).join(', '))}</div>`:''}</div>`,
 zvuk:n=>({kh:'вопросы звучат по кнопке (дети задают их друг другу сами)',kn:Object.values(DOS).map(q=>`<span class="zh">${esc(q[0])}</span> ${esc(q[1])}`).join(' · ')})};
