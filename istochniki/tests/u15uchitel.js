// Кабинет учителя урока 15: данные по кнопке «Обновить», клик по имени открывает карточку, отчёт родителям, полный текст «что говорить»
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/urok-15/uchitel/';
const DATA={subs:[{sid:'a',name:'Семён',parts:{t1:{score:7,of:7,moves:11,errs:4,sec:75,conf:[['哥哥','фото: младший брат']]},t2:{score:9,of:9,errs:2,conf:[['谁','jiào · звать']]},
  t3:{score:40,of:43,miss:['gēge','bú shì']},t4:{score:13,of:16,miss:['jiè','dì'],ans:[['dj','jiē','j',true],['dj','dì','d',false],['jt','jiě','jiě',true],['jt','jiào','jiào',false]]}}},
 {sid:'b',name:'Афина',parts:{t3p:{score:20,of:43},t1:{score:7,of:7,moves:9,errs:2,sec:50}}},{sid:'c',name:'учитель',parts:{t4:{score:1,of:1}}}]};
(async()=>{const b=await chromium.launch();let bad=[];
 for(const [w,h] of [[1440,900],[390,844]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
  let calls=0,hw='';await p.route(/workers\.dev\/api/,r=>{calls++;hw=r.request().url();r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(DATA)});});
  await p.route(/fonts\.g/,r=>r.fulfill({status:200,body:''}));
  await p.goto(BASE);await p.waitForTimeout(800);if(calls)bad.push('загрузка без кнопки');
  await p.click('#ref');await p.waitForTimeout(500);if(!/hw=u15/.test(hw))bad.push('читает не u15: '+hw);
  const rows=await p.$$eval('#tb tr',e=>e.length);if(rows!==3)bad.push('строк таблицы '+rows+' (нужно 2 ребёнка + шапка)');
  await p.click('td.nm[data-open="a"]');await p.waitForTimeout(600);if(!await p.$('.dc.op[data-sid="a"]'))bad.push('клик по имени не открыл карточку');
  const rep=await p.$eval('.dc.op .rep',e=>e.textContent);if(!/Выполнено: 100%/.test(rep)||!/Урок 15/.test(rep))bad.push('отчёт: '+rep.slice(0,80));
  await p.click('.dc[data-sid="b"]>button');const rb=await p.$eval('.dc[data-sid="b"] .rep',e=>e.textContent);if(!/№ 2, № 3, № 4/.test(rb))bad.push('нет «нужно доделать № 2, № 3, № 4»');
  await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));
  const t=await p.textContent('body');
  for(const k of ['что говорить','bīng','fǎng','Дмитрий','Димочка','дюшес','biē–biāo','jiāo jiáo jiǎo jiào','miáo tiě jiē diào','wó jiějie','Lǐ Dàmíng','Tiántian','На сцене','Мемори: семья 小美','Диктант: d или j?','jiào · звать','фото: младший брат','со 2-й попытки','tā shì shéi','Dōngdong'])
   if(!t.includes(k))bad.push('нет на странице: '+k);
  if(/Разговор с 小美|Поймай иероглиф|Пропись: 谁/.test(t))bad.push('остались задания урока 14');
  const hx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(hx>2&&w>500)bad.push('горизонтальная прокрутка');
  await p.screenshot({path:`/tmp/claude-0/t15/uchitel-${w}.png`,fullPage:true});bad.push(...er);}
 console.log(bad.length?bad.join('\n'):'✓ кабинет чисто');await b.close();process.exit(bad.length?1:0);})();
