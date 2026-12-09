/* урок 15: «На сцене» — альбом ребёнка из ДЗ 14 прямо в презентации (данные берутся один раз, по нажатию на имя) */
(function(){
const API15=/workers\.dev$/.test(location.hostname)?'/api/dz/':'https://gruppa-deti.ch-tutor-world.workers.dev/api/dz/';
const ALIAS={'Радмир':['радмир'],'Султан':['султан'],'Вова':['вова','владимир','vova'],'Афина':['афина'],'Семён':['семён','семен']};
const isT=n=>/^(учитель|учительница|teacher|тест|проверка)/i.test((n||'').trim());
let SUBS15=null,LOADING=null;
const load=()=>{if(SUBS15)return Promise.resolve(SUBS15);if(LOADING)return LOADING;
 LOADING=fetch(API15+'list?hw=dz14&_='+Date.now()).then(r=>{if(!r.ok)throw r.status;return r.json();}).then(j=>{SUBS15=(j.subs||[]).filter(s=>!isT(s.name));mark();return SUBS15;}).catch(e=>{LOADING=null;throw e;});return LOADING;};
const first=n=>String(n||'').trim().split(/\s+/)[0].toLowerCase();
const find=k=>{const al=ALIAS[k]||[k.toLowerCase()];const c=(SUBS15||[]).filter(s=>al.includes(first(s.name))&&s.parts&&s.parts.t9&&s.parts.t9.fam);
 c.sort((a,b)=>((b.parts.t9.ts||0)-(a.parts.t9.ts||0)));return c[0]||null;};
function mark(){document.querySelectorAll('.c15kid').forEach(b=>{const s=find(b.dataset.alb);b.classList.toggle('none',!s);const sm=b.querySelector('small');if(sm)sm.textContent=s?'открыть альбом':'альбома нет';});}
let box=null;
function ui(){if(box)return box;box=document.createElement('div');box.className='ashow';box.innerHTML='<button class="x" type="button">✕ Закрыть</button><div class="ashb"></div>';document.body.appendChild(box);
 box.querySelector('.x').onclick=close;return box;}
function close(){if(box)box.classList.remove('on');}
async function open(k,btn){const b=ui();const body=b.querySelector('.ashb');b.classList.add('on');b.scrollTop=0;body.innerHTML=`<div class="amsg">Открываю альбом: ${esc(k)}…</div>`;
 try{await load();}catch(e){body.innerHTML='<div class="amsg">Нет связи с хранилищем альбомов. Закройте и нажмите на имя ещё раз.</div>';return;}
 const s=find(k);if(!s){body.innerHTML=`<div class="amsg">${esc(k)} ещё не прислал(а) альбом.<br>Рассказываем по плану на слайде, без фото.</div>`;return;}
 const A=Object.assign({},s.parts.t9);const src=kk=>(A.photos||[]).includes(kk)?API15+'play?hw=dz14&sid='+encodeURIComponent(s.sid)+'&item=ph_'+kk:'';
 body.innerHTML=`<div class="shbk"><div class="shnm">${esc(k)}</div>${bookHTML(A,src)}</div>`;bookMount(body.querySelector('.bkw'));if(btn)btn.classList.add('done');}
document.addEventListener('click',e=>{const b=e.target.closest('.c15kid');if(!b)return;e.stopPropagation();open(b.dataset.alb,b);},true);
// пока альбом открыт, стрелки листают книжку, а не слайды
addEventListener('keydown',e=>{if(!box||!box.classList.contains('on'))return;if(e.key==='Escape'){close();e.preventDefault();}e.stopImmediatePropagation();},true);
})();
