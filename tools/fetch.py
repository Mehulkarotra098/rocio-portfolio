"""Download original videos, their poster frames and every photo the site uses from Rocío's Canva site into D:/rocio-portfolio-study/src."""
import json, re, os, urllib.request
BASE = 'https://rosioailen.my.canva.site/_assets/'
OUT = 'D:/rocio-portfolio-study/src/'
vids = json.load(open('D:/rocio-portfolio-study/videos.json'))
files = []
for v in vids:
    files.append('video/' + v['id'] + '.mp4')
    if v['poster']: files.append(v['poster'])
site = open('D:/rocio-portfolio/media.js', encoding='utf8').read() + open('D:/rocio-portfolio/index.html', encoding='utf8').read()
files += sorted(set(re.findall(r'((?:media|video)/[0-9a-f]{32}\.(?:jpg|png))', site)))
for f in files:
    dst = OUT + f
    if os.path.exists(dst) and os.path.getsize(dst) > 0: continue
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    req = urllib.request.Request(BASE + f, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        with urllib.request.urlopen(req, timeout=120) as r: data = r.read()
        open(dst, 'wb').write(data); print('ok', f, len(data) // 1024, 'KB', flush=True)
    except Exception as e:
        print('FAIL', f, e, flush=True)
