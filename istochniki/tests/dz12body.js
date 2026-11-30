  try{
   await p.goto(BASE+'?name='+encodeURIComponent('Проверка '+v));await sleep(500);await shot('0-list');
   const W=await p.evaluate(()=>Object.fromEntries(WORDS.map(w=>[w[0],w])));
   // ---- 1. карточки
   await tapS('.tile[data-n="1"]');await p.waitForSelector('.kc1');await fits('1');await shot('1-start');
   if(!await p.$eval('#mn',e=>e.disabled))log.bad.push('1: «дальше» открыто без карточек');
   const href=await p.$eval('#go',e=>e.href);if(!/\/kartochki\/\?name=.+#3$/.test(href))log.bad.push('1: ссылка на карточки '+href);
   await p.evaluate(()=>{localStorage.setItem('zh-kc12-done',JSON.stringify({3:'100%'}));dispatchEvent(new Event('focus'));});await sleep(200);
   await en();await tapS('#mn');await done(1);await next();
   // ---- 2. ключ прорастает
   for(let g=0;g<200;g++){if(await p.$('.fin-box'))break;await p.waitForSelector('#mn');await sleep(150);
    if(await p.$('.gk')){if(g===0){await fits('2 ключ');await shot('2-key');}await tapS('#mn');continue;}
    if(await p.$('.gw')){await en('#mn',8000);if(g<3){await fits('2 слово');await shot('2-word-'+g);}const y0=await ys();await tapS('#mn');await sleep(100);if(await ys()<y0-5)log.jump.push('2: прыжок наверх');continue;}
    if(await p.$('.gq')){const c=await p.$eval('.gq svg',e=>e.getAttribute('aria-label'));const ru=W[c][2];await fits('2 вопрос');
     const btns=await p.$$('.gqk');let right=null,wrong=null;for(const b of btns){const t=await b.textContent();if(t===ru)right=b;else wrong=wrong||b;}
     if(!right)throw new Error('2: нет ответа '+ru);if(g<12&&wrong){await tap(wrong);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('2: ошибка без подсказки');await shot('2-hint');}
     await tap(right);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('2: верный ответ не принят');await en();await tapS('#mn');continue;}
    await sleep(200);}
   await done(2);await next();
   // ---- 3. подбери ключ и напиши
   for(let k=0;k<10;k++){await p.waitForSelector('.fk');await sleep(200);await fits('3.'+(k+1));const c=await p.$eval('#fz svg',e=>e.getAttribute('aria-label'));const K=W[c][3];
    if(k===0){await shot('3-start');await tapS(`.fk:not([data-k="${K}"])`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('3: неверный ключ без подсказки');}
    await tapS(`.fk[data-k="${K}"]`);await p.waitForSelector('#hw svg',{timeout:8000});await sleep(300);await fits('3.'+(k+1)+' пишет');
    if(k===0){await shot('3-write');await wrongStroke();if(!await p.$('#fb.hint'))log.bad.push('3: неверная черта без подсказки');}
    if(k===1){await tapS('#hn');await p.waitForSelector('#hw svg');await sleep(300);await shot('3-hint');}
    const y0=await ys();await draw(K);await sleep(900);if(Math.abs(await ys()-y0)>5)log.jump.push('3: страница сдвинулась после ключа '+y0+'→'+(await ys()));
    if(!await p.$('#fz .kk'))log.bad.push('3: иероглиф не собран');if(k===0)await shot('3-done');await en();await tapS('#mn');}
   await done(3);await next();
   // ---- 4. пары n / ng
   for(let g=0;g<3;g++){await p.waitForSelector('.nr');await fits('4 правило '+g);if(g===0)await shot('4-rule');await tapS('#mn');
    for(let i=0;i<4;i++){await p.waitForSelector('.npk');await fits('4 пара');if(g===0&&i===0)await shot('4-pair');
     if(!await p.$eval('#mn',e=>e.disabled))log.bad.push('4: дальше без прослушивания');
     for(const b of await p.$$('.npk')){await tap(b);await sleep(250);}await en();await tapS('#mn');}}
   await done(4);await next();
   // ---- 5. носовой или нет
   await p.waitForSelector('.nr');await fits('5 правило');await tapS('#mn');
   for(let k=0;k<16;k++){await p.waitForSelector('.nk');await sleep(500);await fits('5.'+(k+1));const id=log.lastVoice;if(!/^[a-z]+[1-4]$/.test(id||''))throw new Error('5: не услышал запись');
    const ng=/ng[1-4]$/.test(id);if(k===0){await shot('5-q');await tapS(`.nk[data-v="${ng?0:1}"]`);await sleep(200);if(!await p.$('#fb.hint'))log.bad.push('5: ошибка без подсказки');await shot('5-hint');}
    await tapS(`.nk[data-v="${ng?1:0}"]`);await sleep(200);if(!await p.$('#fb.ok'))log.bad.push('5: '+id+' не принят');await en();log.lastVoice=null;await tapS('#mn');}
   await done(5);await next();
   // ---- 6. пиньинь на слух
   await p.waitForSelector('.pyd',{timeout:8000});
   for(let k=0;k<10;k++){await sleep(450);await fits('6.'+(k+1));const id=log.lastVoice;const m=/^([a-z]+)([1-4])$/.exec(id||'');if(!m)throw new Error('6: не услышал запись учителя');
    if(k===0){await typePy('xx',1);const y0=await ys();await tapS('#mn');await sleep(250);if(!await p.$('#fb.hint'))log.bad.push('6: ошибка без подсказки');if(await ys()<y0-5)log.jump.push('6: прыжок');await shot('6-hint');
     for(let i=0;i<2;i++)await tap(await p.$('.pk[data-k="⌫"]'));}
    await typePy(m[1],+m[2]);await tapS('#mn');await sleep(250);if(!await p.$('#fb.ok'))log.bad.push('6: '+id+' не принят');await en();await tapS('#mn');await sleep(100);}
   await done(6);await next();
   // ---- 7. маджонг
   await p.waitForSelector('.mjdemo');await fits('7 правила');await shot('7-rule');await tapS('#mn');
   const RAD=await p.evaluate(()=>{const o={};for(const [r,l] of Object.entries(MJ_RADS))l.forEach(c=>o[c]=r);return o;});
   const fr=async()=>p.$$eval('#mjb .mt',e=>e.map((x,i)=>({c:x.getAttribute('aria-label'),i,free:x.classList.contains('free')&&!x.classList.contains('gone')})).filter(x=>x.free));
   const tile=async i=>(await p.$$('#mjb .mt'))[i];
   for(let r=0;r<2;r++){await p.waitForSelector('#mjb .mt');await sleep(400);await fits('7 раунд '+(r+1));await shot('7-board-'+r);
    if(r===0){const bl=await p.$('#mjb .mt.blk');if(bl){await tap(bl);await sleep(150);const t=await p.$eval('#mjm',e=>e.textContent);if(!/зажата/.test(t))log.bad.push('7: нажатие на зажатую без объяснения');}
     const f=await fr();const a=f[0],b=f.find(x=>RAD[x.c]!==RAD[a.c]);
     if(b){await tap(await tile(a.i));await tap(await tile(b.i));await sleep(200);const t=await p.$eval('#mjm',e=>e.textContent);if(!/Ключи разные/.test(t))log.bad.push('7: неверная пара без объяснения');await shot('7-wrong');await tap(await tile(b.i));await sleep(100);}
     await tapS('#bh');await sleep(200);if(!await p.$('.mt.hint'))log.bad.push('7: подсказка не подсветила');}
    for(let g=0;g<70;g++){if(!await p.$('#mjb .mt:not(.gone)'))break;const f=await fr();let pr=null;
     for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(RAD[f[i].c]===RAD[f[j].c]){pr=[f[i],f[j]];break;}
     if(!pr){await tapS('#bm');await sleep(300);continue;}
     await tap(await tile(pr[0].i));await tap(await tile(pr[1].i));await sleep(350);if(g===0&&r===0)await shot('7-match');}
    if(await p.$('#mjb .mt:not(.gone)'))console.log('MJ',v,JSON.stringify(await p.evaluate(()=>__mj())),await p.$eval('#mjm',e=>e.textContent));if(r===0){await p.waitForSelector('.fin-box',{timeout:5000});await shot('7-round');await tapS('#mn');}}
   await done(7);await tapS('#nx');await sleep(500);await shot('8-itogi');
   const t=await p.textContent('body');if(!/Все 7 заданий сделаны/.test(t))log.bad.push('итоги: не все задания отмечены');
   await tapS('#go');await sleep(300);const dn=await p.$$eval('.tile.done',e=>e.length);if(dn!==7)log.bad.push('список: готово '+dn+' из 7');
