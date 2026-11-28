// Share images (og.jpg for /, og-en.jpg for /en): the card WhatsApp, Instagram DMs, LinkedIn, X and Facebook show.
// Built so it works both ways:
//   - wide (1200x630, Facebook / LinkedIn / X / big WhatsApp previews): details left and right
//   - square (WhatsApp's small preview crops the middle 630x630): her face and name fill it on their own
// Run:  node tools/share-image.mjs   (needs playwright + sharp from D:/rocio-portfolio-tools and the hires photo)
import { createRequire } from 'node:module';
const require = createRequire('D:/rocio-portfolio-tools/package.json');
const { chromium } = require('playwright');
const sharp = require('sharp');

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
const PHOTO = 'D:/rocio-portfolio-study/src/hires/466e58814dd07092940a8179eadc8c33.jpg'; // her, smiling, in a café (her own photo)
// square crop around her face (face sits a little above the middle, so the name band never touches it)
const face = await sharp(PHOTO).extract({ left: 270, top: 380, width: 1100, height: 1100 }).resize(1260, 1260).jpeg({ quality: 90 }).toBuffer();
const FACE = 'data:image/jpeg;base64,' + face.toString('base64');

const T = {
  es: { file: 'og.jpg', kicker: 'Creadora UGC', cats: 'Moda,<br>viajes,<br>beauty &amp;<br>lifestyle.', place: 'Buenos Aires, Argentina', langs: 'Español / English', brands: 'marcas, de Adidas a Marc Jacobs', alt: 'Rocío Ramírez, creadora de contenido UGC' },
  en: { file: 'og-en.jpg', kicker: 'UGC creator', cats: 'Fashion,<br>travel,<br>beauty &amp;<br>lifestyle.', place: 'Buenos Aires, Argentina', langs: 'Spanish / English', brands: 'brands, from Adidas to Marc Jacobs', alt: 'Rocío Ramírez, UGC content creator' },
};

const html = (t) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..600&family=Hanken+Grotesk:wght@500;600;700&family=Homemade+Apple&display=block" rel="stylesheet">
<style>
  :root { --cream:#efe9e4; --paper:#f7f2ec; --cocoa:#2b1d16; --cocoa-2:#5b463b; --rec:#e2574c; --butter:#f0d98c; --blush:#e8c3b6; }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:1200px; height:630px; overflow:hidden; background:var(--cream); color:var(--cocoa); font-family:'Hanken Grotesk',sans-serif; position:relative; }
  .side { position:absolute; top:0; bottom:0; width:285px; padding:46px 34px 44px 44px; display:flex; flex-direction:column; justify-content:space-between; }
  .l { left:0; } .r { right:0; padding:46px 44px 44px 36px; text-align:right; align-items:flex-end; }
  .kick { font:700 13px/1 'Hanken Grotesk'; letter-spacing:.26em; text-transform:uppercase; display:flex; align-items:center; gap:10px; }
  .dot { width:10px; height:10px; border-radius:50%; background:var(--rec); display:inline-block; flex:none; }
  .cats { font:italic 400 46px/1.02 'Bodoni Moda',serif; letter-spacing:-.02em; }
  .small { font:600 15px/1.45 'Hanken Grotesk'; color:var(--cocoa-2); }
  .big { font:500 150px/.8 'Bodoni Moda',serif; font-variation-settings:'opsz' 6; letter-spacing:-.03em; }
  .brands { font:600 17px/1.35 'Hanken Grotesk'; color:var(--cocoa-2); max-width:190px; margin-top:14px; }
  .url { font:700 19px/1 'Hanken Grotesk'; letter-spacing:.01em; display:flex; align-items:center; gap:9px; }
  .langs { display:inline-flex; border:1.5px solid var(--cocoa); border-radius:999px; padding:7px 14px; font:700 12px/1 'Hanken Grotesk'; letter-spacing:.18em; }

  .photo { position:absolute; left:285px; top:0; width:630px; height:630px; background:url(${FACE}) center/cover; }
  .photo::after { content:''; position:absolute; inset:0; background:linear-gradient(180deg, rgba(43,29,22,.18) 0%, rgba(43,29,22,0) 22%, rgba(43,29,22,0) 54%, rgba(43,29,22,.72) 100%); }
  .vf i { position:absolute; width:34px; height:34px; border:3px solid var(--paper); z-index:2; }
  .vf i:nth-child(1) { left:24px; top:24px; border-right:0; border-bottom:0; }
  .vf i:nth-child(2) { right:24px; top:24px; border-left:0; border-bottom:0; }
  .vf i:nth-child(3) { left:24px; bottom:24px; border-right:0; border-top:0; }
  .vf i:nth-child(4) { right:24px; bottom:24px; border-left:0; border-top:0; }
  .rec { position:absolute; left:72px; top:37px; z-index:2; color:var(--paper); font:700 14px/1 'Hanken Grotesk'; letter-spacing:.2em; display:flex; align-items:center; gap:8px; }
  .bat { position:absolute; right:72px; top:36px; z-index:2; width:30px; height:15px; border:2px solid var(--paper); border-radius:3px; }
  .bat::before { content:''; position:absolute; inset:2px 6px 2px 2px; background:var(--paper); border-radius:1px; }
  .bat::after { content:''; position:absolute; right:-6px; top:3px; width:3px; height:5px; background:var(--paper); border-radius:0 2px 2px 0; }
  .name { position:absolute; left:0; right:0; bottom:44px; z-index:2; text-align:center; color:var(--paper); }
  .name b { display:block; font:italic 400 132px/.86 'Bodoni Moda',serif; letter-spacing:-.04em; text-shadow:0 2px 30px rgba(43,29,22,.35); }
  .name span { display:block; margin-top:14px; font:700 17px/1 'Hanken Grotesk'; letter-spacing:.62em; padding-left:.62em; }
  .hola { position:absolute; left:842px; top:118px; z-index:3; background:var(--butter); color:var(--cocoa); font:400 24px/1 'Homemade Apple',cursive; padding:16px 18px 8px; border-radius:10px; transform:rotate(7deg); box-shadow:0 8px 22px rgba(43,29,22,.18); }
</style></head><body>
  <div class="side l">
    <p class="kick"><i class="dot"></i>${t.kicker}</p>
    <p class="cats">${t.cats}</p>
    <div><p class="small">${t.place}</p><p class="small">${t.langs}</p></div>
  </div>
  <div class="photo">
    <div class="vf"><i></i><i></i><i></i><i></i></div>
    <p class="rec"><i class="dot"></i>REC</p><span class="bat"></span>
    <p class="name"><b>Rocío</b><span>RAMÍREZ</span></p>
  </div>
  <p class="hola">hola!</p>
  <div class="side r">
    <span class="langs">ES · EN</span>
    <div><p class="big">30</p><p class="brands">${t.brands}</p></div>
    <p class="url"><i class="dot"></i>rosioailen.me</p>
  </div>
</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.LOCALAPPDATA + '/ms-playwright/chromium-1248/chrome-win64/chrome.exe' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
for (const t of Object.values(T)) {
  await page.setContent(html(t), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: 'png' });
  await sharp(png).resize(1200, 630, { kernel: 'lanczos3' })
    .withExif({ IFD0: { ImageDescription: t.alt + ' · rosioailen.me', Artist: 'Rocío Ramírez (photo) · U Scale (design)' } })
    .jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: '4:4:4' }).toFile(ROOT + t.file);
  console.log(t.file, require('fs').statSync(ROOT + t.file).size, 'bytes');
}
await browser.close();
