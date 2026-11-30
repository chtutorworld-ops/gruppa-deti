// отладка маджонга ДЗ 12: играет жадно, печатает застревания
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let stuck=0,cleared=0;
for(let run=0;run<+(process.argv[2]||5);run++){
const ctx=await b.newContext({viewport:{width:360,height:640},isMobile:true,hasTouch:true});const p=await ctx.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await ctx.route(/workers\.dev/,r=>r.fulfill({status:200,body:'{}'}));
await p.goto('http://localhost:8765/dz-12/?name=Dbg#t7');await p.waitForTimeout(400);await p.tap('#mn');await p.waitForTimeout(400);
for(let g=0;g<60;g++){const T=await p.evaluate(()=>__mj());if(!T.length){cleared++;break;}
 const f=T.filter(t=>t.free);let pr=null;for(let i=0;i<f.length&&!pr;i++)for(let j=i+1;j<f.length;j++)if(f[i].r===f[j].r){pr=[f[i],f[j]];break;}
 if(!pr){stuck++;console.log('stuck',JSON.stringify(T.map(t=>[t.r,t.x,t.y,t.z,t.free])));await p.tap('#bm');await p.waitForTimeout(200);console.log(' after mix',JSON.stringify((await p.evaluate(()=>__mj())).map(t=>[t.r,t.x,t.y,t.z,t.free])));continue;}
 const all=await p.$$('#mjb .mt');await all[pr[0].id].tap();await all[pr[1].id].tap();await p.waitForTimeout(250);
 const n=(await p.evaluate(()=>__mj())).length;if(n!==T.length-2)console.log('tap failed',pr[0].c,pr[1].c,JSON.stringify(pr));}
await ctx.close();}
console.log('cleared',cleared,'stuck',stuck);await b.close();})();
