// Кабинет учителя урока 12: данные по кнопке «Обновить», клик по имени открывает карточку, отчёт родителям
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/urok-12/uchitel/';
const DATA={subs:[{sid:'a',name:'Семён',parts:{t1:{score:32,of:36,pct:100,miss:['巴'],log:[['巴',1,0],['女',1,1]]},t2:{score:10,of:12,errs:3,miss:['她','吗']},t3:{score:30,of:34,pct:100,miss:['吗'],log:[['吗',3,0],['是',1,1]]},
 t4:{score:40,of:43,miss:['nǐhǎo'],ans:[['hǎo','hāo',0],['nǐ','nǐ',1]]},t5:{score:9,of:12,miss:['bīng'],ans:[['bīng','bīn · bīng',false],['mín','mín',true]]}}},
 {sid:'b',name:'Афина',parts:{t1p:{pct:40,ph:{'女':3,'口':2}},t3p:{pct:40,ph:{'是':4,'不':3,'吗':2}},t4p:{score:20,of:43,ans:[]}}},{sid:'c',name:'учитель',parts:{t1:{score:1,of:1}}}]};
(async()=>{const b=await chromium.launch();let bad=[];
 for(const [w,h] of [[1440,900],[390,844]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
  let calls=0;await p.route(/workers\.dev\/api/,r=>{calls++;r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(DATA)});});
  await p.route(/fonts\.g/,r=>r.fulfill({status:200,body:''}));
  await p.goto(BASE);await p.waitForTimeout(800);if(calls)bad.push('загрузка без кнопки');
  await p.click('#ref');await p.waitForTimeout(500);
  const rows=await p.$$eval('#tb tr',e=>e.length);if(rows!==3)bad.push('строк таблицы '+rows+' (нужно 2 ребёнка + шапка)');
  await p.click('td.nm[data-open="a"]');await p.waitForTimeout(600);if(!await p.$('.dc.op[data-sid="a"]'))bad.push('клик по имени не открыл карточку');
  const rep=await p.$eval('.dc.op .rep',e=>e.textContent);if(!/Выполнено: 100%/.test(rep))bad.push('отчёт: '+rep.slice(0,80));
  await p.click('.dc[data-sid="b"]>button');await p.evaluate(()=>document.querySelectorAll('details.more').forEach(d=>d.open=true));
  const t=await p.textContent('body');if(!/1\. bīng/.test(t))bad.push('нет полного текста диктанта');if(!/что говорить/.test(t))bad.push('нет блока «что говорить»');if(!/18\. táng/.test(t))bad.push('нет 18 слогов диктанта');if(!/ещё идёт/.test(t))bad.push('нет промежуточного прогресса лесенки');
  const hx=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(hx>2&&w>500)bad.push('горизонтальная прокрутка');
  await p.screenshot({path:`/tmp/claude-0/t12/uchitel-${w}.png`,fullPage:true});bad.push(...er);}
 console.log(bad.length?bad.join('\n'):'✓ кабинет чисто');await b.close();process.exit(bad.length?1:0);})();
