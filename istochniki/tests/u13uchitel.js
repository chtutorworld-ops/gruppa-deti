// Кабинет учителя урока 13: данные по кнопке «Обновить», клик по имени открывает карточку, отчёт родителям, полный текст «что говорить»
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/urok-13/uchitel/';
const DATA={subs:[{sid:'a',name:'Семён',parts:{t1:{score:3,of:4,errs:5,log:[['什',0,true],['么','показ',false],['名',0,true],['字',2,false]]},t2:{score:7,of:8,ans:[['Как тебя зовут?','你叫什么名字',true],['Как зовут твою маму?','你妈妈你叫什么名字',false]]},t3:{score:2,of:2,errs:3,hints:1,mixes:0,secs:200},t4:{score:12,of:12,moves:19,errs:7,sec:95}}},
 {sid:'b',name:'Афина',parts:{t1:{score:4,of:4,errs:0,log:[]},t3p:{r:1,errs:1,secs:80}}},{sid:'c',name:'учитель',parts:{t1:{score:1,of:1}}}]};
(async()=>{const b=await chromium.launch();let bad=[];
 for(const [w,h] of [[1440,900],[390,844]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
  let calls=0,hw='';await p.route(/workers\.dev\/api/,r=>{calls++;hw=r.request().url();r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(DATA)});});
  await p.route(/fonts\.g/,r=>r.fulfill({status:200,body:''}));
  await p.goto(BASE);await p.waitForTimeout(800);if(calls)bad.push('загрузка без кнопки');
  await p.click('#ref');await p.waitForTimeout(500);if(!/hw=u13/.test(hw))bad.push('читает не u13: '+hw);
  const rows=await p.$$eval('#tb tr',e=>e.length);if(rows!==3)bad.push('строк таблицы '+rows+' (нужно 2 ребёнка + шапка)');
  await p.click('td.nm[data-open="a"]');await p.waitForTimeout(600);if(!await p.$('.dc.op[data-sid="a"]'))bad.push('клик по имени не открыл карточку');
  const rep=await p.$eval('.dc.op .rep',e=>e.textContent);if(!/Выполнено: 100%/.test(rep)||!/Урок 13/.test(rep))bad.push('отчёт: '+rep.slice(0,80));
  await p.click('.dc[data-sid="b"]>button');const rb=await p.$eval('.dc[data-sid="b"] .rep',e=>e.textContent);if(!/№ 2, № 3, № 4/.test(rb))bad.push('нет «нужно доделать № 2»');
  await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));
  const t=await p.textContent('body');
  for(const k of ['что говорить','pīn pín pǐn pìn','bīn–bīng','fēn chéng běn pèng','zhāng','你叫什么名字','просил(а) показать','你妈妈你叫什么名字','крышка с точкой','раунд 1/2'])if(!t.includes(k))bad.push('нет текста: '+k);
  if(/Повторяем ключи|Лесенка|Расставь тоны/.test(t))bad.push('остались задания урока 12');
  const hx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(hx>2&&w>500)bad.push('горизонтальная прокрутка');
  await p.screenshot({path:`/tmp/claude-0/t13/uchitel-${w}.png`,fullPage:true});bad.push(...er);}
 console.log(bad.length?bad.join('\n'):'✓ кабинет чисто');await b.close();process.exit(bad.length?1:0);})();
