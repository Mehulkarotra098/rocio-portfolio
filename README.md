# Rocío Ramírez: portfolio site

Static site (index.html, style.css, main.js, media.js). Open index.html, or upload the folder to any static host (Vercel, Netlify, GitHub Pages).

- Content and media come from her Canva portfolio (rosioailen.my.canva.site). The photos and videos still load from her Canva hosting, at original quality.
- To self-host the media (recommended before launch): on a computer with internet, run `node fetch-media.mjs` in this folder (copies the originals into ./media, no re-encoding), then in media.js set `window.BASE = './media/';` and change the five hero/about image addresses in index.html from the Canva address to `media/...`.
- Bilingual: ES / EN switch in the top bar (data-en attributes hold the English).
- Motion: GSAP 3.12.5 + ScrollTrigger + Lenis from CDN; with reduced motion or without the libraries, everything shows static.
