# Сборка ДЗ из каркаса одной командой (старый вид, как ДЗ 10–16).
#   python3 dz-karkas/build.py dz-18                → dz-18/index.html и dz-18/uchitel.html (для проверки)
#   python3 dz-karkas/build.py dz-18 --vylozhit     → ещё копии в public/dz-18/ и ../gruppa-deti-sait/site/dz-18/
#   --fonts ПАПКА — распакованные npm-пакеты (по умолчанию /tmp/claude-0/fonts):
#     @fontsource/onest 5.3.1 → fontsource-onest-5.3.1/, lxgw-wenkai-gb-web 1.530.0 → gb/,
#     hanzi-writer 3.7.3 → hw/hanzi-writer-3.7.3/, hanzi-writer-data 2.0.1 → hw/hanzi-writer-data-2.0.1/
#     (npm pack … && tar xzf … -C …; pip install fonttools brotli)
# Что берётся: dz-karkas/osnova/* (общее для всех ДЗ) + из папки ДЗ: dz.json (номер, задания, кабинет), файлы модулей
# (копии из dz-karkas/moduli/ с данными этого урока), dop.css (если есть), img/ (если есть).
import base64, io, json, os, re, shutil, sys
from fontTools.ttLib import TTFont
from fontTools import subset

KAR = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:]]
if not args or args[0].startswith('-'):
    sys.exit('укажи папку ДЗ: python3 dz-karkas/build.py dz-18 [--vylozhit] [--fonts ПАПКА]')
DZD = os.path.abspath(args[0] if os.path.isabs(args[0]) else os.path.join(os.getcwd(), args[0]))
if not os.path.isdir(DZD): DZD = os.path.join(os.path.dirname(KAR), args[0])
VYL = '--vylozhit' in args
D = '/tmp/claude-0/fonts'
if '--fonts' in args: D = args[args.index('--fonts') + 1]
D = D.rstrip('/') + '/'
rd = lambda *p: open(os.path.join(*p), encoding='utf-8').read()
CFG = json.loads(rd(DZD, 'dz.json'))
N = CFG['n']; HWID = CFG.get('hw', f'dz{N}'); FOLDER = CFG.get('papka', f'dz-{N}')
Z = CFG['zadaniya']
assert Z, 'в dz.json нет заданий'

# ---------- список заданий (TASKS) ----------
def jsq(s): return json.dumps(s, ensure_ascii=False)
tasks = ['const TASKS=[null,']
for i, z in enumerate(Z, 1):
    assert z.get('run'), f'у задания {i} нет run (например "lad()")'
    tasks.append(f" {{t:{jsq(z['t'])},s:{jsq(z.get('s',''))},e:{jsq(z.get('e',''))}{',opt:true' if z.get('opt') else ''}{(',b:'+jsq(z['blok'])) if z.get('blok') else ''},run:()=>{z['run']}}},")
tasks.append('];')
tasks.append('const BLOK_LEAD='+jsq(CFG.get('bloki',{}))+';')  # обязательные блоки в списке (ДЗ 18: «Повторение»): {"название":"строка под ним"}
if CFG.get('po_zhelaniyu'): tasks.append(f"const OPT_LEAD={jsq(CFG['po_zhelaniyu'])};")  # текст под «По желанию» в списке
# обязательные раньше «по желанию»: иначе номера у ребёнка и в кабинете поедут
seen_opt = False
for i, z in enumerate(Z, 1):
    if z.get('opt'): seen_opt = True
    elif seen_opt: sys.exit(f'задание {i} обязательное, но стоит после «по желанию» — переставь в dz.json')

# ---------- модули: в порядке заданий, каждый один раз; const n=… → номер задания ----------
mods, uses = [], {}
for i, z in enumerate(Z, 1):
    for m in ([z['modul']] if isinstance(z.get('modul'), str) else z.get('modul', [])):
        uses.setdefault(m, []).append((i, z['run']))
        if m not in mods: mods.append(m)
mods = CFG.get('moduli_do', []) + [m for m in mods if m not in CFG.get('moduli_do', [])]
parts = []
for m in mods:
    p = os.path.join(DZD, m)
    if not os.path.exists(p):
        p = os.path.join(KAR, 'moduli', m)
        if not os.path.exists(p): sys.exit(f'нет модуля {m} ни в папке ДЗ, ни в dz-karkas/moduli/')
        print(f'  {m}: взят из dz-karkas/moduli/ — в нём ДАННЫЕ ПРОШЛОГО ДЗ (для примеров это нормально, для нового ДЗ — нет)')
    s = rd(p)
    u = uses.get(m, [])
    if len(u) == 1 and re.search(r'\bconst n=\d+', s):
        s = re.sub(r'\bconst n=\d+', f'const n={u[0][0]}', s)
    parts.append(f'\n/* ===== модуль {m} ===== */\n' + s)

end = rd(KAR, 'osnova', 't_end.js'); pre_boot, boot = end.split('/*__BOOT__*/')
data_js = '\n'.join(tasks) + '\n' + rd(KAR, 'osnova', 'obshchee.js') + '\n' + rd(KAR, 'osnova', 't_pp.js') + ''.join(parts) + '\n' + pre_boot
# одинаковые имена на верхнем уровне в двух модулях = страница не запустится; ловим здесь
names = {}
for src_name, txt in [('obshchee/t_pp', rd(KAR, 'osnova', 'obshchee.js') + rd(KAR, 'osnova', 't_pp.js'))] + [(m, parts[k]) for k, m in enumerate(mods)] + [('t_end', pre_boot)]:
    for mm in re.finditer(r'^(?:const|let|var|function|async function)\s+([A-Za-z_$][\w$]*)', txt, re.M):
        names.setdefault(mm.group(1), []).append(src_name)
dup = {k: v for k, v in names.items() if len(v) > 1}
if dup: sys.exit('одно имя объявлено дважды (модули нельзя ставить вместе или переименуй): ' + '; '.join(f'{k}: {", ".join(v)}' for k, v in dup.items()))

DZJS = {'n': N, 'hw': HWID, 'zh': CFG.get('zh', ''), 'nazv': CFG['nazv'], 'podzag': CFG.get('podzag', ''), 'lead': CFG.get('lead', '')}
core = rd(KAR, 'osnova', 'core.part.js').replace('/*__DATA__*/', data_js)
css = ''.join(rd(KAR, 'osnova', f) for f in ('dz10.css', 'old.css', 'dz11.css', 'u12.css', 'u13.css', 'u14.css', 'dz13.css', 'dz14.css', 'dz15.css', 'u16.css', 'dz18.css'))
if os.path.exists(os.path.join(DZD, 'dop.css')): css += rd(DZD, 'dop.css')
head = rd(KAR, 'osnova', 'head.part.html').replace('{{N}}', str(N)).replace('{{NAZV}}', CFG['nazv'])
src = (head + css + '\n@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n</style></head><body>\n'
       '<div id="app"></div><div class="toast" id="toast"></div>\n<script>__HW__</script>\n<script>window.HZDATA=__HZDATA__;</script>\n<script>__KAT__</script>\n<script>\n'
       'const DZ=' + json.dumps(DZJS, ensure_ascii=False) + ';\n' + core + boot + '</script></body></html>\n')
kats = ['core.js'] + [k for k in CFG.get('kat', []) if k != 'core.js'] if CFG.get('kat') else []
KATJS = '\n'.join(rd(KAR, 'kat', k) for k in kats)
assert '</script' not in KATJS and '</script' not in data_js.replace('<\\/script', ''), 'в коде есть </script>'

# ---------- шрифты: Onest (подмножество) + LXGW только нужные иероглифы ----------
b64 = lambda b: base64.b64encode(b).decode()
def sub_font(path, text):
    f = TTFont(path); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.ignore_missing_unicodes = True
    s = subset.Subsetter(o); s.populate(text=text); s.subset(f); bio = io.BytesIO(); f.flavor = 'woff2'; f.save(bio); return bio.getvalue()
fcss = []
lat = ''.join(chr(c) for c in range(0x20, 0x7f)) + 'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜ«»—–…·ˉˊˇˋ№⌫＿' + ''.join(chr(c) for c in range(0x410, 0x450)) + 'Ёё'
for w in (400, 500, 600, 700):
    for s in ('latin', 'latin-ext', 'cyrillic'):
        fcss.append(f"@font-face{{font-family:Onest;font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(sub_font(D + f'fontsource-onest-5.3.1/package/files/onest-{s}-{w}-normal.woff2', lat))}) format('woff2')}}")
hz = {c for c in src + KATJS if 0x2E80 <= ord(c) <= 0xFFEF and c not in '⌫＿\uFE0F'}
GB = D + 'gb/package/lxgwwenkaigb-regular/'
need = set(hz)
for m in re.finditer(r'url\((\d+)\.woff2\)[^}]*unicode-range:([^;}]+)', rd(GB, 'result.min.css')):
    fn, rng = m.group(1), m.group(2); cps = set()
    for r in rng.split(','):
        r = r.strip()[2:]; a, b = (r.split('-') + [None])[:2]; a = int(a, 16); b = int(b, 16) if b else a
        cps.update(c for c in need if a <= ord(c) <= b)
    if cps:
        fcss.append(f"@font-face{{font-family:'LXGW WenKai GB';font-display:block;src:url(data:font/woff2;base64,{b64(sub_font(GB + fn + '.woff2', ''.join(cps)))}) format('woff2')}}")
        need -= cps
if need: print('НЕТ В ШРИФТЕ:', ''.join(sorted(need)))

# ---------- данные черт Hanzi Writer: знаки для прописи / разбора / маджонга (dz.json "cherty") ----------
HWJS = rd(D + 'hw/hanzi-writer-3.7.3/package/dist/hanzi-writer.min.js').replace('https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/', './')
HWD = D + 'hw/hanzi-writer-data-2.0.1/package/'
hzd, nohw = {}, []
for c in dict.fromkeys(CFG.get('cherty', '')):
    if c.strip():
        if os.path.exists(HWD + c + '.json'): hzd[c] = json.loads(rd(HWD + c + '.json'))
        else: nohw.append(c)
if nohw: print('нет данных черт (пропись/разбор этих знаков не нарисуются):', ''.join(nohw))
out = (src.replace('/*__FONTCSS__*/', '\n'.join(fcss)).replace('<script>__HW__</script>', '<script>' + HWJS + '</script>')
       .replace('__HZDATA__', json.dumps(hzd, ensure_ascii=False)).replace('<script>__KAT__</script>', '<script>' + KATJS + '</script>'))
assert not re.search(r'https?://(fonts\.googleapis|cdn\.jsdelivr|unpkg)', out), 'внешняя ссылка в странице ребёнка'
open(os.path.join(DZD, 'index.html'), 'w', encoding='utf-8').write(out)

# ---------- кабинет учителя ----------
UJ = {'n': N, 'hw': HWID, 'nazv': CFG['nazv'], 'tip': CFG.get('kabinet_podskazka', ''),
      'zadaniya': [{'t': z['t'], 'opt': bool(z.get('opt'))} for z in Z], 'zvuk': CFG.get('zvuk', [])}
if not UJ['zvuk']: print('ВНИМАНИЕ: в dz.json пусто "zvuk" — в кабинете нет полного текста того, что звучит (правило Дарьи 25.11)')
uch = rd(KAR, 'osnova', 'uchitel.shablon.html').replace('{{N}}', str(N)).replace('/*__DZ__*/null', json.dumps(UJ, ensure_ascii=False))
open(os.path.join(DZD, 'uchitel.html'), 'w', encoding='utf-8').write(uch)

extra = []
if os.path.isdir(os.path.join(DZD, 'img')): extra.append('img')
if any(m.startswith('sprosi-golosom') for m in mods):
    extra.append('pinyin-pro.js'); shutil.copyfile(os.path.join(KAR, 'osnova', 'pinyin-pro.js'), os.path.join(DZD, 'pinyin-pro.js'))
if VYL:
    ISTO = os.path.dirname(KAR)
    for root in (os.path.join(ISTO, '..', 'public'), os.path.join(ISTO, '..', '..', 'gruppa-deti-sait', 'site')):
        if not os.path.isdir(root): print('нет папки', root); continue
        z = os.path.join(root, FOLDER); u = os.path.join(z, 'uchitel')
        os.makedirs(u, exist_ok=True)
        shutil.copyfile(os.path.join(DZD, 'index.html'), os.path.join(z, 'index.html'))
        shutil.copyfile(os.path.join(DZD, 'uchitel.html'), os.path.join(u, 'index.html'))
        if 'img' in extra: shutil.copytree(os.path.join(DZD, 'img'), os.path.join(z, 'img'), dirs_exist_ok=True)
        if 'pinyin-pro.js' in extra: shutil.copyfile(os.path.join(KAR, 'osnova', 'pinyin-pro.js'), os.path.join(z, 'pinyin-pro.js'))
        print('выложено в', os.path.normpath(z))
print(f'ДЗ {N}: {len(Z)} заданий ({sum(1 for z in Z if z.get("opt"))} по желанию), модули: {", ".join(mods)}; {len(out)//1024} КБ, иероглифов {len(hz)}, черт {len(hzd)}')
