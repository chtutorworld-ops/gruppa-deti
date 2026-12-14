/* ===================== НАБОР УРОКА · БЛОКИ СЛАЙДОВ (уроки 12–15) =====================
 Готовые слайды презентации в утверждённом виде. В slaydy.js урока: add(блок, 'название в меню', BL.что-то(...)[, 'c12full']).
 Движок (base10.html) уже даёт: add, hd(z,p,r,cls), tpy8(пиньинь с цветом тона), CHORAL (плашка «Хором»), ZURL ('zadaniya/'), B (названия блоков).
 Правила презентации (скил §7): всё появляется по клику (.rv), кнопки внизу только листают, без команд учителю, звука нет — учитель говорит сама.
 Каталог блоков — в README.md набора, раздел «Блоки слайдов». */
const BL={};
BL.plain=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'');
BL.tone=s=>{const m={'ā':1,'á':2,'ǎ':3,'à':4,'ē':1,'é':2,'ě':3,'è':4,'ī':1,'í':2,'ǐ':3,'ì':4,'ō':1,'ó':2,'ǒ':3,'ò':4,'ū':1,'ú':2,'ǔ':3,'ù':4,'ǖ':1,'ǘ':2,'ǚ':3,'ǜ':4};for(const c of s)if(m[c])return m[c];return 0;};
BL.tp=s=>tpy8(s);
// иероглиф из черт Hanzi Writer: st — черты цветом col, st2 — второй цвет (ключ + вторая часть)
BL.hzK=(c,st,size,rest='#C3C8DA',col='#8E5BE8',st2=[],col2='#5B6BD8')=>{const D=(window.HZDATA||{})[c];if(!D)return `<span class="z" style="font-size:${size*.9}px;line-height:1">${c}</span>`;
  return `<svg class="hzsv" viewBox="0 0 1024 1024" width="${size}" height="${size}" aria-label="${c}"><g transform="translate(0,900) scale(1,-1)">${D.strokes.map((d,i)=>`<path d="${d}" fill="${st.includes(i)?col:st2.includes(i)?col2:rest}"/>`).join('')}</g></svg>`;};
// фото-полароид (картинка из prez/img/)
BL.photo=(src,cap='')=>`<div class="c14pol"><img src="${src}" alt="">${cap?`<div class="c14cap">${cap}</div>`:''}</div>`;

/* ---------- начало и конец ---------- */
// обложка: n — номер урока, title — крупно, sub — html под ним, right — html справа (фото, иероглифы)
BL.cover=({n,title,sub,right=''})=>`<div class="c11cov">
  <div class="c11cl"><div class="k2">Урок ${n}</div><div class="c11ct">${title}</div><div class="c11cs">${sub}</div></div>${right}</div>`;
// справа на обложке/в конце: сетка иероглифов
BL.hzGrid=list=>`<div class="c12cg">${list.map(z=>`<div class="nk"><span class="z">${z}</span></div>`).join('')}</div>`;
// справа на обложке: сетка фото
BL.photoGrid=srcs=>`<div class="c14cg">${srcs.map(s=>`<div class="c14pc"><img src="${s}" alt=""></div>`).join('')}</div>`;
// «Задания урока по QR-коду» (2-й слайд): tasks=[[1,'Мемори'],[2,'…']]
BL.qr=(n,tasks)=>`<div class="c12qr"><div class="c12qrl"><div class="k2">Пока все подключаются</div>
   <div class="c12qrh">Задания урока — на втором устройстве</div>
   <div class="c12qrt">${tasks.map(([k,t])=>`<div class="nk"><b>${k}</b><span>${t}</span></div>`).join('')}</div></div>
   <div class="nk c12qrb"><div class="qrbox" data-qr="${ZURL}"></div><div class="pyn" style="font-size:18px;color:#5B6BD8">Задания урока ${n}</div></div></div>`;
// «Работаем в кабинете: задание № …»: nums=[[1,'Мемори','Найди пары']], QR ведёт сразу в первое задание
BL.cab=(nums,title,sub)=>`${hd('','',title,'left')}
  <div class="c12cab">${nums.map(([k,t,d])=>`<div class="nk c12ci"><div class="c11tn"><span>Задание</span><b>№ ${k}</b></div><b>${t}</b><small>${d}</small></div>`).join('')}
   <div class="nk c12cq"><div class="qrbox" data-qr="${ZURL}#${nums[0][0]}" data-size="150" style="width:166px;height:166px;padding:8px"></div><small>${sub||'Открой кабинет на телефоне'}</small></div></div>`;
// конец урока
BL.end=({n,sub,right=''})=>BL.cover({n,title:'Урок окончен!',sub,right});

/* ---------- фонетика: открытые самостоятельные и хор ---------- */
// «Разгон: какой тон?» — учитель говорит слог, дети показывают тон пальцами; по клику ответ
BL.razgonTon=(list,title='Разгон: какой тон? Покажи пальцами 1, 2, 3 или 4')=>`${hd('','',title,'left')}
  <div class="c14dict c15rt">${list.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="c15b"><b>${BL.plain(s)}</b><div class="rv"><span class="syl u12s">${BL.tp(s)}</span><em>${BL.tone(s)}</em></div></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь тон пальцами. По клику открывается ответ</div>`;
// подсветка финали в слоге: fins=[['ie','n0'],['iao','ng']] — класс n0 (первый цвет) / ng (второй)
BL.fin=(s,fins)=>{const p=BL.plain(s);for(const [f,cls] of fins.slice().sort((a,b)=>b[0].length-a[0].length)){const i=p.search(new RegExp(f+'$'));if(i>=0)return `<span class="syl u12s">${s.slice(0,i)}<b class="${cls}">${s.slice(i)}</b></span>`;}return `<span class="syl u12s">${s}</span>`;};
// легенда двух финалей: [['ie','«иэ»','n0'],['iao','«яо»','ng']]
BL.leg=L=>`<span class="c12leg">${L.map(([f,ru,cls])=>`<b class="${cls}">${f}</b> ${ru}`).join(' · ')}</span>`;
// новая финаль: f, ru — как звучит, how — как сказать, ex — 8 слогов (с 5-го — по клику)
BL.finSlide=(f,ru,how,ex,mark=/^j/)=>`${hd('','',`Финаль ${f}`,'left')}
  <div class="c15fn"><div class="nk c15fb"><span class="c15f">${f}</span><b>«${ru}»</b><small>${how}</small></div>
   <div class="c15fx">${ex.map((s,i)=>`<div class="nk${i>3?' rv':''}${mark&&mark.test(s)?' jj':''}"><span class="syl u12s">${BL.tp(s)}</span></div>`).join('')}</div></div>`;
// «Слушай разницу»: пары слогов, меняется одно (финаль/инициаль); fins — для подсветки, note — вывод по клику
BL.pary=(title,pairs,fins,leg,note)=>`${hd('','',title,'left')}${leg?BL.leg(leg):''}
  <div class="c12pr c15pr">${pairs.map(([x,y],i)=>`<div class="nk${i?' rv':''}">${BL.fin(x,fins)}<i>—</i>${BL.fin(y,fins)}<span class="u9tn">${i+1}</span></div>`).join('')}</div>
  ${note?`<div class="c12note nk rv">${note}</div>`:''}`;
// «Хором»: цепочки слогов (с 3-й — по клику)
BL.hor=(title,chains,fins,leg)=>`${hd('','',title,'left')}${CHORAL}${leg?BL.leg(leg):''}
  <div class="c12ch c15ch">${chains.map((g,i)=>`<div class="nk${i>1?' rv':''}">${g.map(s=>BL.fin(s,fins)).join('<i class="ar">›</i>')}</div>`).join('')}</div>`;
// одна цепочка хором крупно (j + i: jī jí jǐ jì)
BL.horOne=(title,chain)=>`${hd('','',title,'left')}${CHORAL}
  <div class="c15one"><div class="nk">${chain.map(s=>`<span class="syl u12s">${BL.tp(s)}</span>`).join('<i class="ar">›</i>')}</div></div>`;
// «По очереди»: группы слогов на 5 учеников, номер отмечается кликом
BL.poOcheredi=(title,groups,fins,leg)=>`${hd('','',title,'left')}<div class="mode ind">🎤 По очереди · включи микрофон</div>${leg?BL.leg(leg):''}
  <div class="c12solo">${groups.map((g,i)=>`<div class="nk"><button class="sxn" data-tick aria-label="Отметить ученика ${i+1}">${i+1}</button><div class="c12sg">${g.map(s=>BL.fin(s,fins)).join('')}</div></div>`).join('')}</div>`;
// открытая самостоятельная «1 или 2?»: opts=[['ie','«иэ»','n0'],['iao','«яо»','ng']], list — слоги, which(s) → 1 или 2
BL.sam12=(title,opts,list,which,fins)=>`${hd('','',title,'left')}
  <div class="c12sc">${opts.map(([f,ru,cls],k)=>`<div class="nk c12sl"><span class="c12f">${k+1}</span><b class="${cls}">${f}</b><small>${ru}</small></div>`).join('')}</div>
  <div class="c12sa">${list.map((s,i)=>`<div class="nk"><span>${i+1}</span><div class="rv">${BL.fin(s,fins)}<em>${which(s)}</em></div></div>`).join('')}</div>
  <div class="c12note sm">Учитель говорит слог — ты показываешь 1 или 2. По клику открывается ответ</div>`;
// открытая самостоятельная «кто это? 1 / 2 / 3» по фото: items=[[фото, ['哥哥','弟弟','妹妹'], номер верного 1–3]]
BL.sam123foto=(title,items)=>`${hd('','',title,'left')}
  <div class="c14sc">${items.map(([src,v,a],i)=>`<div class="nk"><span class="c12n">${i+1}</span>${BL.photo(src)}<div class="c14v">${v.map((w,j)=>`<div><b>${j+1}</b><span class="z">${w}</span>${j+1===a?'<i class="rv">✓</i>':''}</div>`).join('')}</div></div>`).join('')}</div>
  <div class="c12note sm">По клику подсвечивается правильный ответ</div>`;

/* ---------- иероглифы и фразы ---------- */
// разбор знака по ключам: k1 — черты ключа (розовый), k2 — второй части (синий); parts — html частей (BL.part … BL.PL …), story — история (с .rv)
BL.part=(z,col,t)=>`<b class="z" style="color:${col}">${z}</b><small>${t}</small>`;
BL.PL='<i>+</i>';
BL.hzSlide=(c,py,ru,k1,k2,parts,story)=>`${hd('','',`${c} ${py} — ${ru}`,'left')}
  <div class="c12hz one">
   <div class="nk c12hc">${BL.hzK(c,k1,250,'#C3C8DA','#FF5C8A',k2,'#5B6BD8')}<div class="c12hp">${parts}</div></div>
   <div class="c12story nk rv"><div class="c12st">Из чего состоит</div>${story}</div></div>`;
// «Вопрос → ответ» по фото (альбом): items=[[фото, 'вопрос иероглифами', 'ответ иероглифами', 'ответ пиньинем']], ответ по клику; ind — по очереди
BL.voprosFoto=(title,items,ind=true)=>`${hd('','',title,'left')}${ind?'<div class="mode ind">🎤 По очереди · включи микрофон</div>':''}
  <div class="c14alb">${items.map(([src,q,a,p])=>`<div class="nk">${BL.photo(src)}<div class="c14aq"><span class="z">${q}</span></div><div class="c14aa rv"><span class="z">${a}</span>${p?`<span class="pyn">${BL.tp(p)}</span>`:''}</div></div>`).join('')}</div>`;
// фразы по клику: [['我叫 …','wǒ jiào …'], …]
BL.frazy=(title,list,note)=>`${hd('','',title,'left')}
  <div class="c15ph">${list.map(([z,p])=>`<div class="nk rv"><span class="z">${z}</span><span class="pyn">${BL.tp(p)}</span></div>`).join('')}</div>
  ${note?`<div class="c12note nk rv">${note}</div>`:''}`;
