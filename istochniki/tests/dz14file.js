// Сервер недоступен → альбом и запись сохраняются файлом, учитель открывает альбом из файла.
const { chromium } = require('playwright');
const fs = require('fs');
const BASE = process.argv[2] || 'http://localhost:8765/dz-14/';
const OUT = process.env.OUT || '/tmp/claude-0/t14file';
fs.mkdirSync(OUT, { recursive: true });
const photo = 'data:image/jpeg;base64,' + fs.readFileSync(__dirname + '/foto.jpg').toString('base64');
(async () => {
  const br = await chromium.launch();
  const errs = [];
  for (const vp of [{ n: 'phone', w: 390, h: 844, m: true }, { n: 'desk', w: 1280, h: 800, m: false }]) {
    const ctx = await br.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.m, hasTouch: vp.m, acceptDownloads: true });
    const pg = await ctx.newPage();
    pg.on('pageerror', e => errs.push(vp.n + ': ' + e.message));
    await pg.route(/workers\.dev\/api\//, r => r.abort('connectionrefused'));
    await pg.addInitScript(({ photo }) => {
      if (localStorage.getItem('zh-dz14')) return;
      localStorage.setItem('zh-dz14', JSON.stringify({ name: 'Проба Сервера', sid: 'sfiletest', done: {}, queue: [],
        alb: { fam: ['mama', 'baba'], pets: [], names: { mama: { hz: '丽', py: ['lì'], ru: 'Ли' }, baba: { hz: '明', py: ['míng'], ru: 'Мин' } },
          photo: { mama: photo, baba: photo }, color: 'green', frame: 'arch', fc: 'red', bg: 'kosm', cov: 'city', st: ['star'], step: 6 } }));
    }, { photo });
    await pg.goto(BASE + '#9');
    await pg.waitForTimeout(800);
    const t9 = await pg.$('.tile[data-n="9"]'); if (t9) await t9.click();
    await pg.waitForSelector('#mn');
    const t0 = Date.now();
    await pg.click('#mn');
    await pg.waitForSelector('#fl', { timeout: 120000 });
    console.log(vp.n, 'кнопка файла появилась через', Math.round((Date.now() - t0) / 1000), 'с');
    const fit = await pg.evaluate(() => { const b = document.querySelector('#fl').getBoundingClientRect(); return b.right <= innerWidth + 1 && b.left >= -1; });
    if (!fit) errs.push(vp.n + ': кнопка файла не помещается');
    await pg.screenshot({ path: `${OUT}/${vp.n}-fail.png` });
    const [dl] = await Promise.all([pg.waitForEvent('download'), pg.click('#fl')]);
    const f = `${OUT}/${vp.n}-${dl.suggestedFilename()}`; await dl.saveAs(f);
    console.log(vp.n, 'файл', dl.suggestedFilename(), fs.statSync(f).size, 'байт');
    await pg.waitForTimeout(600);
    await pg.screenshot({ path: `${OUT}/${vp.n}-saved.png` });
    const done = await pg.evaluate(() => !!JSON.parse(localStorage.getItem('zh-dz14')).done[9]);
    if (!done) errs.push(vp.n + ': задание 9 не отмечено');
    // учитель открывает файл
    const tp = await ctx.newPage();
    tp.on('pageerror', e => errs.push(vp.n + ' кабинет: ' + e.message));
    await tp.goto(BASE + 'uchitel/');
    await tp.setInputFiles('#fin', f);
    await tp.waitForSelector('#albs [data-sh]');
    console.log(vp.n, 'кабинет:', await tp.textContent('#fst'));
    await tp.screenshot({ path: `${OUT}/${vp.n}-uch.png`, fullPage: false });
    await tp.click('#albs [data-sh]');
    await tp.waitForSelector('#show.on .bkw');
    const imgs = await tp.evaluate(() => [...document.querySelectorAll('#show img')].filter(i => i.complete && i.naturalWidth > 0).length + [...document.querySelectorAll('#show [style*="data:image"]')].length);
    console.log(vp.n, 'фото в книжке:', imgs);
    if (!imgs) errs.push(vp.n + ': в книжке нет фото');
    await tp.screenshot({ path: `${OUT}/${vp.n}-book.png` });
    await tp.reload(); await tp.waitForSelector('#albs [data-sh]', { timeout: 5000 }).then(() => console.log(vp.n, 'после перезагрузки альбом на месте')).catch(() => errs.push(vp.n + ': альбом пропал после перезагрузки'));
    await ctx.close();
  }
  await br.close();
  console.log(errs.length ? 'ОШИБКИ:\n' + errs.join('\n') : 'ЧИСТО');
})();
