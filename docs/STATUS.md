# Status: v3 polish (28 Nov 2026)

## What changed
- **Speed.** All media self-hosted (was streamed from Canva). Cards show a poster at once and play a 4 s, 540 px loop only while on screen (max 2 on phones, 3 on desktop, after 0.35 s on screen). The viewer streams the byte-identical original with sound, one download at a time. Full scroll: about 15.5 MB on a phone and 23 MB on desktop; LCP under 1 s on a 12 Mbps line (desktop LCP waits for the intro loader).
- **Image quality.** Photos rebuilt from Canva's largest copies (SCREEN_3X, up to 1800 px wide), AVIF + WebP with srcset, never upscaled. The ~700 px ones are screenshots that never existed larger.
- **Header.** Glass pill with the full name lockup, live REC dot, section links with a current-section dot, ES/EN, "Trabajemos juntos"; turns dark over dark sections. A new phone menu (it had none: links just vanished on phones).
- **Cursor.** A camera viewfinder: dot plus corner brackets; frames links in red; grows to "● VER" over videos and "ABRIR" over the platform screens; switches colour on dark sections.
- **Footer.** Big name lockup, call to action, sections, socials, contact, a live Buenos Aires clock (GMT−3, for clients abroad), "Diseñado por U Scale", back to top, viewfinder corners.
- **Platforms section** (Mehul's screenshot: cards cut off). The next section was painting over the tilted cards; fixed. Each card now shows her real content: a phone playing a TikTok reel, her Instagram profile grid, a YouTube player with a vertical clip and three Shorts.
- **Signature.** The "R" of the handwritten Rocío no longer clips.
- **Reel.** Category tabs are Instagram-style highlights with a frame from each category; duration chips; on phones a two-column grid instead of sideways swipe rows.
- **Copy.** Matched to her Canva wording; brand count is the exact 30 (was "+25"); "Familia" added to Lifestyle.
- **Clients.** "Tu brief en 10 segundos" builder in Contact writes a ready email. Non-Spanish browsers open in English.
- Reduced motion is now calm motion, not static; `?motion=full` and `?motion=off` overrides. Grain overlay removed (repaint cost on every scroll).

## Open questions for Mehul / Rocío
1. Instagram facts: followers, average views, best-performing reels and any brand results. Real numbers are the strongest client magnet; the site has none yet. (Instagram can't be read from this machine.)
2. Rights holder for image metadata (EXIF/XMP licence fields): "Rocío Ramírez"?
3. A WhatsApp number or booking link for brands?
4. ~~Custom domain~~ Done: https://rosioailen.me (GoDaddy DNS points at GitHub Pages; github.io redirects there).

# Custom domain + SEO / AEO / GEO (28 Nov 2026, branch `custom-domain`)

- **Domain.** rosioailen.me (GoDaddy). Canonical, share, schema and sitemap URLs all point at it; CNAME file added. GoDaddy DNS points at GitHub Pages (4 A + 4 AAAA records, www as a CNAME).
- **English page at /en** (en.html, generated). Brands that search in English ("Spanish UGC creator", "UGC creator Argentina") now have a real English page to land on, linked to the Spanish one with hreflang. The root still switches to English in place for non-Spanish visitors, but crawlers always get each page's own language.
- **FAQ section** ("Lo que las marcas suelen preguntar" / "What brands usually ask"), above Contact: what UGC is and what she makes, English, the 30 brands by category, where she is, background and kit, how to start. Only facts from her Canva site. AI assistants and Google quote answers like these.
- **Structured data.** Person (job, languages, skills, UBA, Buenos Aires, contact point for brand partnerships, her four services, socials), ProfilePage, WebSite and FAQPage, in both languages.
- **sitemap.xml** with both languages and self-hosted images; **robots.txt** open to search engines and AI crawlers; **llms.txt**, a plain summary for AI assistants.
- **Source of truth:** edit index.html (Spanish, with data-en for English), then run `node tools/build-seo.mjs`. It rewrites the head block, en.html, sitemap, robots and llms.txt. Never edit en.html by hand.

## Off-site (what moves the needle most, needs Mehul / Rocío)
1. Put https://rosioailen.me in her Instagram, TikTok and YouTube bios.
2. Google Search Console: add a Domain property for rosioailen.me (verify with a TXT record at GoDaddy), submit sitemap.xml. Same in Bing Webmaster Tools (it feeds ChatGPT search and Copilot).
3. Profiles on the UGC marketplaces brands search (e.g. Billo, Insense, JoinBrands, Collabstr), each linking to the site, with the same name, photo and one-line description.
4. Real numbers (followers, views, results) would make the strongest FAQ and schema additions.
