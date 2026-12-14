// Проверяющий для ЛЮБОЙ презентации из набора урока: все слайды открыты целиком (клик), ничего не вылезает, картинки на месте, QR ведёт в задания.
// node urok-slaydy.js http://localhost:8765/urok-16/   (скриншоты — в OUT)
// node u13slides.js [base-url]
const {chromium}=require('playwright');
const BASE=process.argv[2]||'http://localhost:8765/urok-99/';
const OUT=process.env.OUT||'/tmp/claude-0/ts';require('fs').mkdirSync(OUT,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();let bad=[];
 for(const [w,h] of [[1280,720],[1440,900]]){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});
 const p=await ctx.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.type()==='error')err.push(m.text());});
 const net=[];p.on('response',r=>{if(r.status()>=400)net.push(r.status()+' '+r.url());});
 await p.goto(BASE+'#s1');await sleep(1200);const QRLIB=await p.evaluate(()=>!!(window.qrcode||window.QRCode));if(!QRLIB)console.log('(библиотека QR не загрузилась — в контейнере cdnjs закрыт; пустые QR не считаем ошибкой)');
 const n=await p.evaluate(()=>document.querySelectorAll('#stage .slide').length);console.log(`== ${w}×${h}: слайдов ${n}`);
 for(let i=0;i<n;i++){
  if(i)await p.click('#bNext');await sleep(250);
  for(let k=0;k<20;k++){const left=await p.evaluate(()=>{const s=document.querySelector('.slide.live');return [...s.querySelectorAll('.rv')].filter(e=>!e.classList.contains('on')).length;});if(!left)break;
   await p.evaluate(()=>{const s=document.querySelector('.slide.live');s.dispatchEvent(new MouseEvent('click',{bubbles:true}));});await sleep(110);}
  await sleep(450);
  const info=await p.evaluate(()=>{const s=document.querySelector('.slide.live');const r=s.getBoundingClientRect();const out=[];
   s.querySelectorAll('*').forEach(e=>{const q=e.getBoundingClientRect();if(!q.width||!q.height)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return;
    if(q.right>r.right+3||q.bottom>r.bottom+3||q.left<r.left-3||q.top<r.top-3)out.push((typeof e.className==='string'?e.className:e.tagName)+'@'+Math.round(q.bottom-r.top)+'/'+Math.round(q.right-r.left));});
   const imgs=[...s.querySelectorAll('img')].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.getAttribute('src'));
   const qr=[...s.querySelectorAll('.qrbox')].filter(q=>!q.querySelector('svg,canvas,img')).length;
   const hzw=[...s.querySelectorAll('.hzw')].filter(q=>!q.querySelector('svg')).length;
   const qrs=[...s.querySelectorAll('.qrbox')].map(q=>q.dataset.qr);
   return {t:s.getAttribute('aria-label')||'',out:out.slice(0,3),imgs,qr,hzw,qrs};});
  await p.screenshot({path:`${OUT}/${w}-s${String(i+1).padStart(2,'0')}.png`});
  const pr=[];if(info.out.length)pr.push('ВЫЛЕЗАЕТ '+info.out.join(' | '));if(info.imgs.length)pr.push('нет картинки '+info.imgs);if(info.qr)pr.push('пустой QR');if(info.hzw)pr.push('пропись не нарисована');
  if(info.qrs.some(q=>!/zadaniya/.test(q)))pr.push('QR не на задания урока: '+info.qrs);if(info.qr&&!QRLIB)pr.pop();
  console.log(String(i+1).padStart(2),info.t.slice(0,60).replace(/\s+/g,' '),info.qrs.length?'QR '+info.qrs.join(','):'',pr.join(' · '));
  if(pr.length)bad.push(w+' слайд '+(i+1)+': '+pr.join(' · '));}
 bad.push(...err.filter(e=>QRLIB||!/ERR_TUNNEL|Failed to load resource/.test(e)).map(e=>w+' ошибка: '+e),...net.map(e=>w+' сеть: '+e));await ctx.close();}
 console.log(bad.length?bad.join('\n'):'✓ презентация чисто');await b.close();process.exit(bad.length?1:0);})();
