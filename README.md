# Rocío Ramírez: portfolio site

Static site (index.html, style.css, main.js, media.js, media/). Published by GitHub Pages from `main` (.github/workflows/pages.yml).

## Media (all self-hosted, all from her Canva portfolio rosioailen.my.canva.site)

| Folder | What | Why |
|---|---|---|
| `media/v/` | the 28 full videos, byte-identical to Canva's originals (H.264/AAC, already fast-start) | played full screen, with sound, in the viewer |
| `media/t/` | 5-second preview loops, 540 px wide, no audio | the cards: posters show at once, loops play only on screen (max 2 on phones, 3 on desktop) |
| `media/i/` | poster for each video = its first frame, AVIF + WebP | the loop starts without a jump |
| `media/p/` | photos as AVIF + WebP at widths up to the largest Canva copy (SCREEN_3X), never upscaled | sharp on retina screens |
| `media/manifest.js` | sizes, durations and colours, read by main.js | |
| `og.jpg`, `og-en.jpg` | share banners, 1200×630 (Spanish / English): her face and name fill the middle square, so WhatsApp’s square crop works too | built by `node tools/share-image.mjs`; bump `SHARE_V` in tools/build-seo.mjs after a change |

To rebuild (needs Python, Node, sharp and ffmpeg):

1. `python tools/fetch.py` downloads the original videos, posters and photos into `D:/rocio-portfolio-study/src` (it reads the video list made from the Canva page data).
2. `python tools/hires.py` downloads the largest copy of each photo.
3. `node tools/media.mjs` writes `media/` and `og.jpg`.

## Behaviour

- Bilingual ES / EN. Spanish browsers get Spanish, everyone else English; `?lang=en` / `?lang=es` and the switch override (remembered on that device).
- Motion: GSAP 3.12.5 + ScrollTrigger + Lenis from CDN. Reduced motion = calmer motion, not none. `?motion=full` forces full motion, `?motion=off` gives a static page.
- The brief builder in Contact writes a ready email (mailto) from the chips picked.
