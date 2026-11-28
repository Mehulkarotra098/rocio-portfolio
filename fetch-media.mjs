// Copies every photo and video from Rocío's Canva site into ./media (originals, no re-encoding), then switch BASE in media.js to './media/'.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
const src = readFileSync(new URL('./media.js', import.meta.url), 'utf8');
const base = 'https://rosioailen.my.canva.site/_assets/';
const files = new Set([...src.matchAll(/'((?:media|video)\/[0-9a-f]{32}\.(?:jpg|png))'/g)].map((m) => m[1]));
for (const m of src.matchAll(/'([0-9a-f]{32})'/g)) files.add(`video/${m[1]}.mp4`);
for (const f of ['media/b9fa7bd6a1a314375e7580733694879d.jpg', 'media/466e58814dd07092940a8179eadc8c33.jpg', 'media/f415c4b0580e068a293f0aa3a5816722.jpg', 'media/9a855e58e692d4b5a17b55bd75042b40.jpg', 'media/1c3c634dcd5f98394603d17eff792bf0.jpg', 'media/c2039f0d249eb3b08357bae627945f23.png']) files.add(f);
for (const f of files) {
  const r = await fetch(base + f); if (!r.ok) { console.log('skip', f, r.status); continue; }
  mkdirSync(new URL('./media/' + f.split('/')[0], import.meta.url), { recursive: true });
  writeFileSync(new URL('./media/' + f, import.meta.url), Buffer.from(await r.arrayBuffer())); console.log('ok', f);
}
