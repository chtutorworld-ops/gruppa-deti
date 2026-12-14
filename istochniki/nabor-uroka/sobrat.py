# Набор урока «Группа дети»: сборка урока из папки урока (без чтения прошлых уроков).
#   python3 sobrat.py ../urok-16                 — собрать в ../urok-16/gotovo/ (посмотреть, прогнать тесты)
#   python3 sobrat.py ../urok-16 --vylozhit      — то же + копия в public/urok-16/ и ../gruppa-deti-sait/site/urok-16/
#   python3 sobrat.py ../urok-16 --out /tmp/x    — собрать в другую папку
# Папка пакетов (npm pack + tar, см. README.md): переменная FONTS или /tmp/claude-0/fonts.
# Что лежит в папке урока — см. README.md («Папка урока»). Готовый пример: primer-15/.
import base64, io, json, os, re, shutil, sys
from fontTools.ttLib import TTFont
from fontTools import subset

KIT = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(KIT, '..', '..'))                      # репозиторий gruppa-deti
SAIT = os.path.abspath(os.path.join(ROOT, '..', 'gruppa-deti-sait', 'site'))
D = (os.environ.get('FONTS') or '/tmp/claude-0/fonts').rstrip('/') + '/'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
if not args: sys.exit(__doc__ if __doc__ else 'нужна папка урока')
U = os.path.abspath(args[0])
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(U, 'gotovo')
if '--out' in sys.argv: args = [a for a in args if a != OUT]
rd = lambda p: open(p, encoding='utf-8').read()
ex = lambda p: os.path.exists(p)
cfg = json.load(open(os.path.join(U, 'urok.json'), encoding='utf-8'))
N = cfg['n']; HWID = cfg.get('hw', 'u%d' % N)
URK = {k: cfg.get(k, '') for k in ('n', 'zh', 'small', 'startH', 'startP')}; URK['hw'] = HWID
TASKS = [{k: v for k, v in t.items() if k in ('id', 't', 's', 'emo', 'rule')} for t in cfg['tasks']]
ids = [t['id'] for t in cfg['tasks']]
assert len(set(ids)) == len(ids), 'одно и то же задание дважды: ' + ', '.join(ids)

# ---------- модули ----------
MODS = {}
def modfile(i):
    for p in (os.path.join(U, i + '.js'), os.path.join(KIT, 'zadaniya', 'moduli', i + '.js')):
        if ex(p): return p
    sys.exit('нет модуля «%s»: ни в папке урока, ни в nabor-uroka/zadaniya/moduli/' % i)
kid_js, uch_js, mod_css = [], [], []
for i in dict.fromkeys(ids + cfg.get('dop_moduli', [])):
    src = rd(modfile(i)); kid, _, uch = src.partition('/*__UCHITEL__*/')
    kid_js.append(kid); uch_js.append(uch)
    for p in (os.path.join(KIT, 'zadaniya', 'moduli', i + '.css'), os.path.join(U, i + '.css')):
        if ex(p): mod_css.append(rd(p))
dannye = rd(os.path.join(U, 'dannye.js'))
svoi_css = rd(os.path.join(U, 'svoi.css')) if ex(os.path.join(U, 'svoi.css')) else ''
head_js = 'const URK=%s;\nconst TASKS=[null,%s];\n' % (json.dumps(URK, ensure_ascii=False), ','.join(json.dumps(t, ensure_ascii=False) for t in TASKS))

# ---------- шрифты ----------
def sub_font(path, text):
    f = TTFont(path); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.ignore_missing_unicodes = True
    s = subset.Subsetter(o); s.populate(text=text); s.subset(f); bio = io.BytesIO(); f.flavor = 'woff2'; f.save(bio); return bio.getvalue()
b64 = lambda b: base64.b64encode(b).decode()
def gb_faces(text, woff='woff2'):
    GB = D + 'gb/package/lxgwwenkaigb-regular/'; rmin = rd(GB + 'result.min.css'); need = set(text); css = []
    for m in re.finditer(r'url\((\d+)\.woff2\)[^}]*unicode-range:([^;}]+)', rmin):
        cps = set()
        for r in m.group(2).split(','):
            r = r.strip()[2:]; a, b = (r.split('-') + [None])[:2]; a = int(a, 16); b = int(b, 16) if b else a
            cps.update(c for c in need if a <= ord(c) <= b)
        if cps:
            css.append("@font-face{font-family:'LXGW WenKai GB';font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % b64(sub_font(GB + m.group(1) + '.woff2', ''.join(cps))))
            need -= cps
    miss = {c for c in need if 0x3400 <= ord(c) <= 0x9FFF}
    if miss: print('НЕТ В ШРИФТЕ:', ''.join(sorted(miss)))
    return css
HWD = D + 'hw/hanzi-writer-data-2.0.1/package/'
def hzdata(text):
    return {c: json.load(open(HWD + c + '.json', encoding='utf-8')) for c in sorted(set(text)) if 0x3400 <= ord(c) <= 0x9FFF and ex(HWD + c + '.json')}
HWJS = rd(D + 'hw/hanzi-writer-3.7.3/package/dist/hanzi-writer.min.js')

# ---------- 1. задания урока ----------
Z = os.path.join(KIT, 'zadaniya')
css = ''.join(rd(os.path.join(Z, f)) for f in ('dz10.css', 'old.css', 'dz11.css', 'u12.css', 'u13.css', 'u14.css')) + ''.join(mod_css) + svoi_css
core = rd(os.path.join(Z, 'core.js'))
konec = rd(os.path.join(Z, '_konec.js'))
data = dannye + '\n' + rd(os.path.join(Z, 'obshchee.js')) + '\n' + '\n'.join(kid_js) + '\n' + konec
boot = data.split('/*__BOOT__*/')
assert len(boot) == 2, 'BOOT'
src = (rd(os.path.join(Z, 'head.html')).replace('__TITLE__', 'Задания урока %d' % N) + css
       + '\n@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n</style></head><body>\n'
       '<div id="app"></div><div class="toast" id="toast"></div>\n<script>__HW__</script>\n<script>window.HZDATA=__HZDATA__;</script>\n<script>\n'
       + core.replace('/*__URK__*/', head_js).replace('/*__DATA__*/', boot[0]) + boot[1] + '</script></body></html>\n')
fcss = []
lat = ''.join(chr(c) for c in range(0x20, 0x7f)) + 'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÜ«»—–…·ˉˊˇˋ№⌫＿' + ''.join(chr(c) for c in range(0x410, 0x450)) + 'Ёё'
for w in (400, 500, 600, 700):
    for sc in ('latin', 'latin-ext', 'cyrillic'):
        fcss.append("@font-face{font-family:Onest;font-weight:%d;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}" % (w, b64(sub_font(D + 'fontsource-onest-5.3.1/package/files/onest-%s-%d-normal.woff2' % (sc, w), lat))))
hz = {c for c in src if ord(c) > 0x2E7F and c not in '⌫＿'}
fcss += gb_faces(hz)
out = (src.replace('/*__FONTCSS__*/', '\n'.join(fcss)).replace('<script>__HW__</script>', '<script>' + HWJS.replace('https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/', './') + '</script>')
       .replace('__HZDATA__', json.dumps(hzdata(dannye + json.dumps(TASKS, ensure_ascii=False)), ensure_ascii=False)))
assert not re.search(r'https?://(fonts\.googleapis|cdn\.jsdelivr|unpkg)', out), 'внешняя ссылка в заданиях'
import subprocess, tempfile
def js_check(html, what):                      # ловим ошибки сборки сразу: два одинаковых имени, опечатки в синтаксисе
    for k, m in enumerate(re.findall(r'<script>(.*?)</script>', html, re.S)):
        if len(m) < 200 or 'HanziWriter' in m[:300]: continue
        with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f: f.write(m)
        r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True); os.unlink(f.name)
        if r.returncode: sys.exit('ОШИБКА в скрипте (%s): %s' % (what, (r.stderr.strip().split('\n') + [''])[:5]))
js_check(out, 'задания')
zd = os.path.join(OUT, 'zadaniya'); os.makedirs(zd, exist_ok=True)
open(os.path.join(zd, 'index.html'), 'w', encoding='utf-8').write(out)
if ex(os.path.join(U, 'img')): shutil.copytree(os.path.join(U, 'img'), os.path.join(zd, 'img'), dirs_exist_ok=True)
if 'razgovor' in ids: shutil.copyfile(os.path.join(Z, 'pinyin-pro.js'), os.path.join(zd, 'pinyin-pro.js'))
print('задания: KB', len(out) // 1024, 'иероглифов', len(hz))

# ---------- 2. кабинет учителя ----------
tasks_ext = [dict(t, **{'_n': i + 1}) for i, t in enumerate(cfg['tasks'])]
mini = rd(os.path.join(KIT, 'uchitel', 'mini.js'))
uch = rd(os.path.join(KIT, 'uchitel', 'shablon.html'))
zv_pre = rd(os.path.join(U, 'uchitel-prez.html')) if ex(os.path.join(U, 'uchitel-prez.html')) else ''
zv_js = 'const ZVUK_OVR=%s;\n' % json.dumps({str(t['_n']): t['zvuk'] for t in tasks_ext if t.get('zvuk')}, ensure_ascii=False)
uch = (uch.replace('__N__', str(N)).replace('__TIP__', cfg.get('tip', ''))
       .replace('__ZVUK__', zv_pre + '\n<div id="zvk"></div>')
       .replace('/*__DATA__*/', head_js + mini + dannye + '\nconst UCH={};\n' + '\n'.join(uch_js) + zv_js + rd(os.path.join(KIT, 'uchitel', 'zvuk.js'))))
js_check(uch, 'кабинет')
ud = os.path.join(OUT, 'uchitel'); os.makedirs(ud, exist_ok=True)
open(os.path.join(ud, 'index.html'), 'w', encoding='utf-8').write(uch)
print('кабинет: KB', len(uch) // 1024)

# ---------- 3. презентация ----------
P = os.path.join(U, 'prez')
if ex(os.path.join(P, 'slaydy.js')):
    sys.path.insert(0, os.path.join(KIT, '..'))
    from fixfonts import fix as fixfonts
    KP = os.path.join(KIT, 'prez')
    s = rd(os.path.join(KP, 'base10.html'))
    a = s.index('/* ===================== УРОК 10 · ДЕТЕКТИВНАЯ'); b = s.index('/* ---------- engine ---------- */')
    s = s[:a] + rd(os.path.join(KP, 'bloki.js')) + '\n' + rd(os.path.join(P, 'slaydy.js')) + '\n\n' + s[b:]
    pcss = ''.join(rd(os.path.join(KP, f)) for f in ('s11.css', 's12.css', 's14.css', 's15.css')) + (rd(os.path.join(P, 'svoi.css')) if ex(os.path.join(P, 'svoi.css')) else '')
    i = s.index('</style>\n\n<div id="stage">'); s = s[:i] + pcss + s[i:]
    s = s.replace('<title>Урок 10 — Детективная история</title>', '<title>%s</title>' % cfg.get('prezTitle', 'Урок %d' % N))
    s = s.replace("'lesson10-slide'", "'lesson%d-slide'" % N).replace('gruppa-deti-sait/urok-10/', 'gruppa-deti-sait/urok-%d/' % N)
    assert 'lesson10' not in s
    s = s.replace('<script src="audio-map.js"></script>\n', '')
    if ex(os.path.join(P, 'dop.py')):            # своё для урока: dop(s, ctx) → s (например, альбом из ДЗ на сцене)
        ns = {}; exec(compile(rd(os.path.join(P, 'dop.py')), 'dop.py', 'exec'), ns)
        s = ns['dop'](s, {'P': P, 'ROOT': ROOT, 'U': U, 'rd': rd})
    hzp = {c for c in s if ord(c) > 0x2E7F} | set('，。！？：；、（）·…—')
    old = "@font-face{font-family:'LXGW WenKai GB';src:url(data:font/woff;base64,__FONT_GB__) format('woff');font-display:block}"
    assert old in s; s = s.replace(old, '\n'.join(gb_faces(hzp)))
    s = s.replace('__HW__', HWJS).replace('__HZDATA__', json.dumps(hzdata(rd(os.path.join(P, 'slaydy.js'))), ensure_ascii=False))
    s, nf = fixfonts(s)
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(s)
    if ex(os.path.join(P, 'img')): shutil.copytree(os.path.join(P, 'img'), os.path.join(OUT, 'img'), dirs_exist_ok=True)
    print('презентация: KB', len(s) // 1024, 'иероглифов', len(hzp))

# ---------- выкладка ----------
if '--vylozhit' in sys.argv:
    for root in (os.path.join(ROOT, 'public'), SAIT):
        if os.path.isdir(root):
            shutil.copytree(OUT, os.path.join(root, 'urok-%d' % N), dirs_exist_ok=True); print('→', os.path.join(root, 'urok-%d' % N))
