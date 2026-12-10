const dataBlob=u=>{const [h,b]=u.split(',');const bin=atob(b);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:(h.match(/data:([^;]+)/)||[])[1]||'image/jpeg'});};
async function upload(item,blob){if(isTest())return true;if(!S.sid)return false;
 for(let k=0;k<3;k++){const ac=window.AbortController?new AbortController():null;const tm=setTimeout(()=>{try{ac&&ac.abort()}catch(e){}},12000);
  try{const r=await fetch(API+'audio?hw='+HW_ID+'&sid='+encodeURIComponent(S.sid)+'&item='+item,{method:'POST',headers:{'Content-Type':blob.type||'audio/webm'},body:blob,signal:ac?ac.signal:undefined});clearTimeout(tm);if(r.ok)return true;}catch(e){clearTimeout(tm);}await new Promise(r=>setTimeout(r,1500*(k+1)));}
 return false;}
// запасной путь, если сервер недоступен: файл, который ребёнок пересылает учителю
const TRL={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ы:'y',э:'e',ю:'yu',я:'ya'};
const fnm=()=>(S.name||'').toLowerCase().trim().split('').map(c=>TRL[c]!=null?TRL[c]:c).join('').replace(/[^a-z0-9 -]/g,'').trim().replace(/\s+/g,'-')||'uchenik';
async function saveFile(name,blob){try{const f=new File([blob],name,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true;}}catch(e){if(e&&e.name==='AbortError')return false;}
 const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);return true;}
function recBox(box,item,maxS,onSent,onNoMic){box.innerHTML=`<div class="rbc"><button class="rmic" id="mic" aria-label="Записать">${IC.mic}</button><div class="rtm" id="tmr">0:00</div><div id="rv"></div></div>`;
 const mic=box.querySelector('#mic'),rv=box.querySelector('#rv'),tmr=box.querySelector('#tmr');let chunks=[],t0=0,tick=0,blob=null;
 mic.onclick=async()=>{if(REC&&REC.state==='recording'){REC.stop();return;}
  try{try{curA&&curA.pause()}catch(e){}if(!STREAM||!STREAM.active)STREAM=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1}});}
  catch(e){rv.innerHTML=`<div class="tk">Микрофон не открылся. Разреши доступ к микрофону (значок рядом с адресом сайта) и нажми ещё раз.</div>`;return;}
  const type=['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
  try{REC=new MediaRecorder(STREAM,type?{mimeType:type,audioBitsPerSecond:48000}:undefined);}catch(e){toast('Этот браузер не умеет записывать звук');return;}
  chunks=[];REC.ondataavailable=e=>e.data.size&&chunks.push(e.data);
  REC.onstop=()=>{clearInterval(tick);mic.classList.remove('on');mic.innerHTML=IC.mic;const dur=(Date.now()-t0)/1000;if(dur<1.5){toast('Слишком коротко — прочитай всё целиком');return;}
   blob=new Blob(chunks,{type:(REC.mimeType||type||'audio/webm').split(';')[0]});const u=URL.createObjectURL(blob);
   rv.innerHTML=`<p class="tk">Послушай себя:</p><audio controls src="${u}"></audio><button class="main" id="snd">Отправить учителю</button><button class="quiet" id="re">Перезаписать</button>`;
   rv.querySelector('#re').onclick=()=>{rv.innerHTML='';tmr.textContent='0:00';};
   rv.querySelector('#snd').onclick=async()=>{const b=rv.querySelector('#snd');b.disabled=true;b.textContent='Отправляю…';const ok=await upload(item,blob);
    if(!ok){b.disabled=false;b.textContent='Отправить ещё раз';toast('Не получилось отправить: сервер недоступен.');
     if(!rv.querySelector('#fl')){b.insertAdjacentHTML('afterend','<p class="tk">Не отправляется? Сохрани запись файлом и перешли её учителю (Telegram, WhatsApp, почта).</p><button class="main" id="fl">💾 Сохранить запись файлом</button>');
      rv.querySelector('#fl').onclick=async()=>{const ext=/mp4/.test(blob.type)?'m4a':/ogg/.test(blob.type)?'ogg':'webm';if(await saveFile('rasskaz-'+fnm()+'.'+ext,blob))onSent(Math.round(dur),1);};}
     return;}
    onSent(Math.round(dur));};};
  REC.start(1000);t0=Date.now();mic.classList.add('on');mic.innerHTML=IC.pause;rv.innerHTML='';
  tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);if(!document.body.contains(tmr)){clearInterval(tick);try{REC.stop()}catch(e){}return;}tmr.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=maxS&&REC.state==='recording')REC.stop();},250);};}
