// Кабинет «Повторения 3»: таблица по дням, карточка ребёнка, записи — на подставных данных; телефон и компьютер, без ошибок консоли.
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/povtor-vova-3/uchitel/';
const subs=[{sid:'s1',name:'Вова к',updated:Date.now(),parts:{t1:{score:6,of:8,miss:['我 wǒ']},t2:{score:20,of:24,miss:['他','她'],log:[]},t3:{score:2,of:3,miss:['他们是谁？'],rec:3,hint:1},t4p:{pct:40},t12:{score:1,of:1,sec:21,fam:['妈妈','爸爸'],text:'你好！我叫弗拉基米尔。她是我妈妈。他是我爸爸。'}}}];
const aud={s1:{t3_0_0:{},t3_1_0:{},t3_1_1:{},mono:{}}};
(async()=>{const b=await chromium.launch();let bad=0;
 for(const [w,h] of [[390,844],[1366,900]]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();const err=[];
  p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))err.push(m.text());});
  await ctx.route(/workers\.dev\/api\/dz\/list/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({subs,aud})}));
  await p.goto(BASE);await p.click('#ref');await p.waitForSelector('td.nm[data-sid]');
  const t=await p.textContent('#dos');for(const x of ['Вова к','他们是谁','рассказ','妈妈 爸爸'])if(!t.includes(x)){err.push('нет в карточке: '+x);}
  const cells=await p.$$eval('#tb tr:nth-child(3) td',e=>e.length);if(cells!==14)err.push('ячеек '+cells);
  await p.screenshot({path:`/tmp/claude-0/tpv3/uchitel-${w}.png`,fullPage:true});
  console.log(w+': '+(err.length?err.join(' | '):'чисто'));bad+=err.length;await ctx.close();}
 await b.close();process.exit(bad?1:0);})();
