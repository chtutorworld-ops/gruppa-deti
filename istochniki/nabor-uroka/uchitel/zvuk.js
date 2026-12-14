// «Всё, что звучит и что нужно говорить»: по каждому заданию — из модуля (UCH[id].zvuk) или своё из urok.json (tasks[].zvuk)
(function(){const box=document.getElementById('zvk');if(!box)return;
 box.outerHTML=TASKS.slice(1).map((Tk,i)=>{const n=i+1,o=ZVUK_OVR[n],u=UCH[Tk.id]||{};let z=o||(u.zvuk?u.zvuk(n):null);if(!z)return '';
  return `<div class="kr"><div class="kh"><b>№ ${n} ${esc(Tk.t)}</b><span>${z.kh||''}</span></div><div class="kn">${z.kn||''}</div></div>`;}).join('\n');})();
