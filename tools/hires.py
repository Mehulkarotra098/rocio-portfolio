"""For every photo the site uses, find the largest variant (SCREEN_3X) of the same Canva image and download it to src/hires/<site-id>.<ext>."""
import re, json, os, urllib.request
s = open('D:/rocio-portfolio-study/canva.html', encoding='utf8', errors='replace').read()
groups = {}
for m in re.finditer(r'\{"type":"RASTER","id":"([A-Za-z0-9_-]+)","version":\d+,"files":\[\{"url":"_assets/(media/([0-9a-f]{32})\.(jpg|png))","urlDenied":false,"width":(\d+),"height":(\d+)', s):
    groups.setdefault(m.group(1), []).append((int(m.group(5)), int(m.group(6)), m.group(2), m.group(3)))
byfile = {f[3]: gid for gid, fs in groups.items() for f in fs}
site = open('D:/rocio-portfolio/media.js', encoding='utf8').read() + open('D:/rocio-portfolio/index.html', encoding='utf8').read()
want = sorted(set(re.findall(r'media/([0-9a-f]{32})\.(?:jpg|png)', site)))
os.makedirs('D:/rocio-portfolio-study/src/hires', exist_ok=True)
for sid in want:
    gid = byfile.get(sid)
    if not gid: print('no group', sid); continue
    best = max(groups[gid])
    ext = best[2].rsplit('.', 1)[1]
    dst = f'D:/rocio-portfolio-study/src/hires/{sid}.{ext}'
    if not os.path.exists(dst):
        req = urllib.request.Request('https://rosioailen.my.canva.site/_assets/' + best[2], headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req, timeout=120) as r: open(dst, 'wb').write(r.read())
    print(sid, '->', best[0], 'x', best[1], ext, flush=True)
