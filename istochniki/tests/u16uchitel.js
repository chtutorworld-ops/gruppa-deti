// Кабинет учителя урока 16: данные по кнопке «Обновить», клик по имени открывает карточку, отчёт родителям, полный текст «что говорить»
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/urok-16/uchitel/';
const DATA={subs:[{sid:'a',name:'Семён',parts:{t1:{score:6,of:6,errs:2,conf:[['谁','jiào · звать']]},t2:{score:9,of:10,miss:['jī'],ans:[['dj','jī','d',false],['dj','dì','d',true]]},
  t3:{score:6,of:8,miss:['yǒu'],ans:[['yǒu','xa1',false],['wā','wa1',true]]},t4:{score:9,of:10,miss:['手机'],ans:[['手机','3 + 4',false]]},
  t5:{score:1,of:1,errs:0,mem:0,c:'有'},t6:{score:0,of:1,errs:1,mem:'показ',c:'没'},t7:{score:0,of:1,errs:2,mem:2,c:'和'},t8:{score:7,of:8,miss:['我没有姐姐。'],ans:[['У меня нет старшей сестры.','我不姐姐',false]]},
  t9:{score:10,of:12,errs:2},t10:{score:10,of:10,moves:14,errs:4,sec:60}}},
 {sid:'b',name:'Афина',parts:{t1:{score:6,of:6,errs:0}}},{sid:'c',name:'учитель',parts:{t4:{score:1,of:1}}}]};
(async()=>{const b=await chromium.launch();let bad=[];
 for(const [w,h] of [[1440,900],[390,844]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
  let calls=0,hw='';await p.route(/workers\.dev\/api/,r=>{calls++;hw=r.request().url();r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(DATA)});});
  await p.goto(BASE);await p.waitForTimeout(800);if(calls)bad.push('загрузка без кнопки');
  await p.click('#ref');await p.waitForTimeout(500);if(!/hw=u16/.test(hw))bad.push('читает не u16: '+hw);
  const rows=await p.$$eval('#tb tr',e=>e.length);if(rows!==3)bad.push('строк таблицы '+rows);
  const cols=await p.$$eval('#tb tr:first-child th',e=>e.length);if(cols!==12)bad.push('столбцов '+cols+' (имя, %, 8 заданий, 2 по желанию)');
  await p.click('td.nm[data-open="a"]');await p.waitForTimeout(600);if(!await p.$('.dc.op[data-sid="a"]'))bad.push('клик по имени не открыл карточку');
  const rep=await p.$eval('.dc.op .rep',e=>e.textContent);if(!/Выполнено: 100%/.test(rep)||!/Урок 16/.test(rep)||!/по желанию № 9/.test(rep))bad.push('отчёт: '+rep.slice(0,120));
  await p.click('.dc[data-sid="b"]>button');const rb=await p.$eval('.dc[data-sid="b"] .rep',e=>e.textContent);if(!/№ 2, № 3, № 4, № 5, № 6, № 7, № 8\./.test(rb))bad.push('нет «нужно доделать № 2…№ 8»: '+rb);
  await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));
  const t=await p.textContent('body');
  for(const k of ['что говорить','Дмитрий','Димочка','jī','diāo','yā yá yǎ yà','wēi wéi wěi wèi','1 yā wéi yǒu wà','有妈妈 yǒu māma','首都 shǒudū','1 手机 有妈妈 北京','Чем различаются','你有姐姐吗','我没有哥哥。我有姐姐和妹妹。','только существительные','𠂇','殳','禾','我没有哥哥和姐姐','Lǐ Dàmíng','Tiántian','xa1','по памяти — с подсказкой','我不姐姐'])
   if(!t.includes(k))bad.push('нет на странице: '+k);
  if(/ie \/ iao|Мемори: семья 小美|Расставь тоны/.test(t))bad.push('остались задания урока 15');
  const hx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(hx>2&&w>500)bad.push('горизонтальная прокрутка');
  await p.screenshot({path:`/tmp/claude-0/u16uch-${w}.png`,fullPage:true});bad.push(...er);}
 console.log(bad.length?bad.join('\n'):'✓ кабинет чисто');await b.close();process.exit(bad.length?1:0);})();
