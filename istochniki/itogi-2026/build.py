# Итоги года 2026 для детей: python3 itogi-2026/build.py [--vylozhit]
# → itogi-2026/index.html (+ img/). --vylozhit: копии в public/itogi-2026/ и ../gruppa-deti-sait/site/itogi-2026/
# Шрифты: как в dz-karkas/build.py (/tmp/claude-0/fonts). Данные: dannye.json (podschet.py по /api/dz/list).
import base64, io, json, os, re, shutil, sys
from fontTools.ttLib import TTFont
from fontTools import subset
H = os.path.dirname(os.path.abspath(__file__)); D = '/tmp/claude-0/fonts/'
rd = lambda p: open(p, encoding='utf-8').read()
src = rd(os.path.join(H, 'src.html'))
b64 = lambda b: base64.b64encode(b).decode()
def sub_font(path, text):
    f = TTFont(path); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.ignore_missing_unicodes = True
    s = subset.Subsetter(o); s.populate(text=text); s.subset(f); bio = io.BytesIO(); f.flavor = 'woff2'; f.save(bio); return bio.getvalue()
fcss = []
lat = ''.join(chr(c) for c in range(0x20, 0x7f)) + 'āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü«»—–…·№' + ''.join(chr(c) for c in range(0x410, 0x450)) + 'Ёё'
for w in (500, 600, 700, 800):
    for s in ('latin', 'latin-ext', 'cyrillic'):
        fcss.append(f"@font-face{{font-family:Onest;font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(sub_font(D + f'fontsource-onest-5.3.1/package/files/onest-{s}-{w}-normal.woff2', lat))}) format('woff2')}}")
GB = D + 'gb/package/lxgwwenkaigb-regular/'
need = {c for c in src + rd(os.path.join(H, 'dannye.json')) if 0x2E80 <= ord(c) <= 0xFFEF}
for m in re.finditer(r'url\((\d+)\.woff2\)[^}]*unicode-range:([^;}]+)', rd(GB + 'result.min.css')):
    fn, rng = m.group(1), m.group(2); cps = set()
    for r in rng.split(','):
        r = r.strip()[2:]; a, b = (r.split('-') + [None])[:2]; a = int(a, 16); b = int(b, 16) if b else a
        cps.update(c for c in need if a <= ord(c) <= b)
    if cps:
        fcss.append(f"@font-face{{font-family:'LXGW WenKai GB';font-display:block;src:url(data:font/woff2;base64,{b64(sub_font(GB + fn + '.woff2', ''.join(cps)))}) format('woff2')}}")
        need -= cps
need = {c for c in need if c not in '，！？：。'}
if need: print('НЕТ В ШРИФТЕ:', ''.join(sorted(need)))
HWJS = rd(D + 'hw/hanzi-writer-3.7.3/package/dist/hanzi-writer.min.js').replace('https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/', './')
hzd = {c: json.loads(rd(D + f'hw/hanzi-writer-data-2.0.1/package/{c}.json')) for c in '新年快乐春节恭喜发财'}
out = (src.replace('/*__FONTCSS__*/', '\n'.join(fcss)).replace('<script>__HW__</script>', '<script>' + HWJS + '</script>')
       .replace('__HZDATA__', json.dumps(hzd, ensure_ascii=False)).replace('__DATA__', rd(os.path.join(H, 'dannye.json')))
       .replace('__PHOTO__', 'img/yali.webp')
       .replace('<script>__MESH__</script>', '<script>/* @paper-design/shaders 0.0.84, Apache-2.0, https://github.com/paper-design/shaders */' + rd(os.path.join(H, 'meshbg.js')) + '</script>'))
assert not re.search(r'https?://(fonts\.googleapis|cdn\.jsdelivr|unpkg)', out), 'внешняя ссылка'
open(os.path.join(H, 'index.html'), 'w', encoding='utf-8').write(out)
print('index.html', len(out) // 1024, 'КБ')
if '--vylozhit' in sys.argv:
    for dst in (os.path.join(H, '..', '..', 'public', 'itogi-2026'), os.path.join(H, '..', '..', '..', 'gruppa-deti-sait', 'site', 'itogi-2026')):
        os.makedirs(os.path.join(dst, 'img'), exist_ok=True)
        shutil.copy(os.path.join(H, 'index.html'), dst); [shutil.copy(os.path.join(H, 'img', f), os.path.join(dst, 'img')) for f in os.listdir(os.path.join(H, 'img'))]
        print('→', os.path.normpath(dst))
