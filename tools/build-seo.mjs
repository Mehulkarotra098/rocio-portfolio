// Builds everything search engines and AI assistants read, from index.html (the Spanish page, the one we edit):
//   - the <head> SEO block of index.html (title, description, hreflang, Open Graph, JSON-LD incl. the FAQ)
//   - en.html: the same page in English (served at /en), with the Spanish kept in data-es so the switch still works
//   - sitemap.xml (both languages + images), robots.txt and llms.txt
// Run after any copy change:  node tools/build-seo.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://rosioailen.me/';
const URL = { es: SITE, en: SITE + 'en' };
const TODAY = new Date().toISOString().slice(0, 10);
// Structured data wants a full date and time (Search Console flags a plain date); Buenos Aires time, as she is there.

const IMG = (id, w) => `${SITE}media/p/${id}-${w}.webp`;
const SHARE_V = 2; // bump when og*.jpg change, so WhatsApp / Facebook fetch the new image
const SAME_AS = ['https://www.instagram.com/rochyailen/', 'https://www.tiktok.com/@rosioailen', 'https://www.youtube.com/@rosioailen', 'https://rosioailen.my.canva.site/'];
const EMAIL = 'rochiaramirez@gmail.com';

// ---- Her photos and videos, for Google Images (credit + how to license) and video results (2 Dec 2026) ----
const MANIFEST = JSON.parse(((s) => s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1))(readFileSync(join(ROOT, 'media/manifest.js'), 'utf8')));
const MEDIA_JS = readFileSync(join(ROOT, 'media.js'), 'utf8');
// window.WORK / window.PHOTOS are plain literals: evaluate them in an empty scope
const W = new Function('const window = {};' + MEDIA_JS + '; return window;')();
const VIDEOS_LIVE = '2026-11-28T00:00:00-03:00'; // all 28 videos were first published on this site on 28 Nov 2026 (git history)
const isoDur = (s) => { const t = Math.round(s); return `PT${Math.floor(t / 60) ? Math.floor(t / 60) + 'M' : ''}${t % 60}S`; };
const big = (id) => { const m = MANIFEST.p[id]; const w = (m.ws || [m.w]).at(-1); return { url: IMG(id, w), width: w, height: Math.round(m.h * (w / m.w)) }; };
// The four portraits in the hero and "about" (with their alt text from the page), then the 14 gallery photos.
const PORTRAITS = ['b9fa7bd6a1a314375e7580733694879d', '466e58814dd07092940a8179eadc8c33', 'f415c4b0580e068a293f0aa3a5816722', '9a855e58e692d4b5a17b55bd75042b40'];
const ALTS = { // the portraits' alt text on the page, and the same in English
  es: ['Rocío sentada frente a un lago, bajo una glicina', 'Rocío sonriendo en un café, con una tetera naranja', 'Rocío con pañuelo y anteojos de sol frente a casas de colores junto al mar', 'Retrato de Rocío de cerca, con sombra rosa y pecas'],
  en: ['Rocío sitting by a lake, under a wisteria', 'Rocío smiling in a café, with an orange teapot', 'Rocío in a headscarf and sunglasses by colourful houses on the sea', 'Close-up portrait of Rocío, with pink eyeshadow and freckles'],
};
const GALLERY = W.PHOTOS.map((s) => s.match(/([0-9a-f]{32})/)[1]).filter((id) => MANIFEST.p[id]);

const T = {
  es: {
    locale: 'es_AR', alt: 'en_US', inLanguage: 'es-AR', og: 'og.jpg',
    title: 'Rocío Ramírez · UGC Creator en Argentina | Creadora de contenido',
    desc: 'Creadora de contenido UGC en Buenos Aires, Argentina: videos y fotos de moda, viajes, beauty, lifestyle, tech y hogar, en español e inglés. 30 marcas, de Adidas, Dove y Marc Jacobs a BBVA y Mercado Libre.',
    ogDesc: 'Videos y fotos UGC de moda, viajes, beauty y lifestyle desde Buenos Aires, en español e inglés.',
    twDesc: 'Creadora UGC en Buenos Aires, en español e inglés. Adidas, Dove, Marc Jacobs, BBVA, Mercado Libre y más.',
    ogAlt: 'Rocío Ramírez, creadora de contenido UGC, sonriendo en un café. Moda, viajes, beauty y lifestyle; 30 marcas.',
    job: 'Creadora de contenido UGC',
    person: 'Creadora de contenido UGC en Capital Federal, Buenos Aires, Argentina. Hace videos UGC, fotos y storytelling de moda, viajes, beauty, lifestyle, tech y hogar, en español e inglés, para 30 marcas como Adidas, Dove, Marc Jacobs, BBVA y Mercado Libre. Diseñadora audiovisual de la UBA, con más de 3 años creando UGC.',
    knows: ['Contenido UGC', 'Videos UGC', 'Storytelling', 'Contenido de moda', 'Contenido de viajes', 'Contenido de beauty', 'Contenido de lifestyle', 'Contenido de tech', 'Contenido de hogar', 'Diseño audiovisual', 'TikTok', 'Instagram Reels', 'YouTube Shorts'],
    contact: 'Colaboraciones con marcas',
    services: [['Videos UGC', 'Verticales 9:16, listos para TikTok, Reels y anuncios.'], ['Contenido en fotos', 'Fotos curadas y aesthetic de tu producto en la vida real.'], ['Storytelling', 'Historias que hacen vivir tu marca, como para Dove y BBVA.'], ['Español e inglés', 'Contenido en los dos idiomas, para Argentina y el mundo.']],
    lang: [['Español', 'es'], ['Inglés', 'en']],
  },
  en: {
    locale: 'en_US', alt: 'es_AR', inLanguage: 'en', og: 'og-en.jpg',
    title: 'Rocío Ramírez · UGC Creator in Argentina | Spanish & English',
    desc: 'UGC creator in Buenos Aires, Argentina, making videos and photos in Spanish and English: fashion, travel, beauty, lifestyle, tech and home. 30 brands, from Adidas, Dove and Marc Jacobs to BBVA and Mercado Libre.',
    ogDesc: 'Spanish and English UGC videos and photos from Buenos Aires: fashion, travel, beauty and lifestyle.',
    twDesc: 'UGC creator in Buenos Aires, in Spanish and English. Adidas, Dove, Marc Jacobs, BBVA, Mercado Libre and more.',
    ogAlt: 'Rocío Ramírez, UGC content creator, smiling in a café. Fashion, travel, beauty and lifestyle; 30 brands.',
    job: 'UGC content creator',
    person: 'UGC content creator in Capital Federal, Buenos Aires, Argentina. She makes UGC videos, photos and storytelling for fashion, travel, beauty, lifestyle, tech and home brands, in Spanish and English, and has created content for 30 brands including Adidas, Dove, Marc Jacobs, BBVA and Mercado Libre. Audiovisual designer from the University of Buenos Aires (UBA), creating UGC for over 3 years.',
    knows: ['UGC content', 'UGC videos', 'Storytelling', 'Fashion content', 'Travel content', 'Beauty content', 'Lifestyle content', 'Tech content', 'Home content', 'Audiovisual design', 'TikTok', 'Instagram Reels', 'YouTube Shorts'],
    contact: 'Brand partnerships',
    services: [['UGC videos', 'Vertical 9:16, ready for TikTok, Reels and ads.'], ['Photo content', 'Curated, aesthetic photos of your product in real life.'], ['Storytelling', 'Stories that bring your brand to life, as for Dove and BBVA.'], ['Spanish and English', 'Content in both languages, for Argentina and the world.']],
    lang: [['Spanish', 'es'], ['English', 'en']],
  },
};

/* ---------- small HTML helpers (the markup is hand-written and regular, so a scanner is enough) ---------- */
const VOID = new Set(['input', 'img', 'br', 'meta', 'link', 'source', 'hr']);
const decAttr = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const encAttr = (s) => s.replace(/&(?!(amp|lt|gt|quot|#\d+);)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function closeOf(html, tag, from) { // index of the matching </tag> for an element whose start tag ends at `from`
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi'); re.lastIndex = from; let depth = 1, m;
  while ((m = re.exec(html))) { depth += m[1] ? -1 : 1; if (!depth) return m.index; }
  throw new Error('unclosed <' + tag + '>');
}

// Swap every data-en element to English (keeping the Spanish in data-es), and aria-label / placeholder twins.
function toEnglish(html) {
  let out = '', i = 0; const re = /<([a-z0-9]+)\b[^>]*\sdata-en="([^"]*)"[^>]*>/gi; let m;
  while ((m = re.exec(html))) {
    const tag = m[1].toLowerCase(); if (VOID.has(tag)) continue;
    const open = m[0], start = m.index + open.length, end = closeOf(html, tag, start), inner = html.slice(start, end);
    out += html.slice(i, m.index) + open.replace(/>$/, ` data-es="${encAttr(inner)}">`) + decAttr(m[2]);
    i = end; re.lastIndex = end;
  }
  out += html.slice(i);
  out = out.replace(/<[a-z0-9]+\b[^>]*\sdata-en-aria="[^"]*"[^>]*>/gi, (t) => {
    const en = t.match(/data-en-aria="([^"]*)"/)[1], es = (t.match(/\saria-label="([^"]*)"/) || [])[1];
    return es === undefined ? t : t.replace(/\saria-label="[^"]*"/, ` aria-label="${en}" data-es-aria="${es}"`);
  });
  out = out.replace(/<[a-z0-9]+\b[^>]*\sdata-en-ph="[^"]*"[^>]*>/gi, (t) => {
    const en = t.match(/data-en-ph="([^"]*)"/)[1], es = (t.match(/\splaceholder="([^"]*)"/) || [])[1];
    return es === undefined ? t : t.replace(/\splaceholder="[^"]*"/, ` placeholder="${en}" data-es-ph="${es}"`);
  });
  return out;
}

function faq(html) { // [{q, a}] read from the FAQ markup
  return [...html.matchAll(/<details class="faq__q"[^>]*>([\s\S]*?)<\/details>/g)].map(([, d]) => ({
    q: text(d.match(/<summary[^>]*>([\s\S]*?)<\/summary>/)[1]),
    a: [...d.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((p) => text(p[1])).join(' '),
  }));
}

/* ---------- the head block ---------- */
function head(l, qa) {
  const t = T[l], url = URL[l], id = (h) => SITE + h;
  // Image metadata: who made it, the credit line, and where to ask about using it (her contact section).
  const imgMeta = { creator: { '@id': id('#rocio') }, creditText: 'Rocío Ramírez', acquireLicensePage: url + '#contacto' };
  const images = [...PORTRAITS, ...GALLERY].map((pid, i) => {
    const b = big(pid);
    return { '@type': 'ImageObject', '@id': url + '#img-' + pid.slice(0, 8), contentUrl: b.url, url: b.url, width: b.width, height: b.height,
      ...(i < PORTRAITS.length && ALTS[l][i] ? { caption: ALTS[l][i] } : {}), ...imgMeta };
  });
  // Her UGC videos, one VideoObject each, named by category (the site groups them by category, not by brand).
  const videos = W.WORK.flatMap((g) => g.v.filter((v) => MANIFEST.v[v]).map((v, n) => {
    const m = MANIFEST.v[v], cat = g[l], brands = g.brands.join(', '), pw = (m.pw || [360]).at(-1);
    return { '@type': 'VideoObject', '@id': url + '#video-' + v.slice(0, 8),
      name: l === 'es' ? `Video UGC de ${cat.toLowerCase()} ${n + 1} · Rocío Ramírez` : `${cat} UGC video ${n + 1} · Rocío Ramírez`,
      description: l === 'es' ? `Video UGC vertical de ${cat.toLowerCase()} creado por Rocío Ramírez, creadora de contenido en Buenos Aires. Su trabajo de ${cat.toLowerCase()} incluye marcas como ${brands}.`
                              : `Vertical ${cat.toLowerCase()} UGC video by Rocío Ramírez, a content creator in Buenos Aires. Her ${cat.toLowerCase()} work includes brands such as ${brands}.`,
      thumbnailUrl: `${SITE}media/i/${v}-${pw}.webp`, contentUrl: `${SITE}media/v/${v}.mp4`, uploadDate: VIDEOS_LIVE, duration: isoDur(m.d),
      width: m.w, height: m.h, inLanguage: t.inLanguage, creator: { '@id': id('#rocio') }, isPartOf: { '@id': url + '#webpage' } };
  }));
  const graph = [
    { '@type': 'WebSite', '@id': id('#website'), url: SITE, name: 'Rocío Ramírez', alternateName: ['Rocío Ramírez UGC', 'rosioailen'], inLanguage: ['es-AR', 'en'], publisher: { '@id': id('#rocio') } },
    { '@type': 'ProfilePage', '@id': url + '#webpage', url, name: t.title, description: t.desc, inLanguage: t.inLanguage, dateModified: TODAY + 'T00:00:00-03:00',
      isPartOf: { '@id': id('#website') }, about: { '@id': id('#rocio') }, mainEntity: { '@id': id('#rocio') },
      primaryImageOfPage: { '@id': url + '#img-466e5881' }, image: images.map((x) => ({ '@id': x['@id'] })), video: videos.map((x) => ({ '@id': x['@id'] })) },
    { '@type': 'Person', '@id': id('#rocio'), name: 'Rocío Ramírez', alternateName: ['rochyailen', 'rosioailen'], jobTitle: t.job, description: t.person,
      url: SITE, email: 'mailto:' + EMAIL, image: { '@id': url + '#img-466e5881' },
      knowsLanguage: t.lang.map(([name, code]) => ({ '@type': 'Language', name, alternateName: code })), knowsAbout: t.knows,
      hasOccupation: { '@type': 'Occupation', name: t.job, occupationLocation: { '@type': 'City', name: 'Buenos Aires' } },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad de Buenos Aires', alternateName: 'UBA' },
      address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressRegion: 'Capital Federal', addressCountry: 'AR' },
      contactPoint: { '@type': 'ContactPoint', contactType: t.contact, email: EMAIL, availableLanguage: ['es', 'en'] },
      makesOffer: t.services.map(([name, description]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description, serviceType: 'UGC', provider: { '@id': id('#rocio') } } })),
      sameAs: SAME_AS },
    { '@type': 'FAQPage', '@id': url + '#faq', url, inLanguage: t.inLanguage, isPartOf: { '@id': url + '#webpage' },
      mainEntity: qa.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ...images, ...videos,
  ];
  const ld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `<!-- seo:start (written by tools/build-seo.mjs: edit there) -->
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="es" href="${URL.es}">
<link rel="alternate" hreflang="en" href="${URL.en}">
<link rel="alternate" hreflang="x-default" href="${URL.es}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="author" content="Rocío Ramírez">
<meta name="theme-color" content="#EFE9E4">
<meta property="og:type" content="profile">
<meta property="profile:first_name" content="Rocío"><meta property="profile:last_name" content="Ramírez">
<meta property="og:site_name" content="Rocío Ramírez">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.ogDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${t.locale}"><meta property="og:locale:alternate" content="${t.alt}">
<meta property="og:image" content="${SITE}${t.og}?v=${SHARE_V}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.title)}">
<meta name="twitter:description" content="${esc(t.twDesc)}">
<meta name="twitter:image" content="${SITE}${t.og}?v=${SHARE_V}">
<meta name="twitter:image:alt" content="${esc(t.ogAlt)}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-48.png" sizes="48x48" type="image/png">
<link rel="icon" href="/icon-96.png" sizes="96x96" type="image/png">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="sitemap" type="application/xml" href="sitemap.xml">
<script type="application/ld+json">${ld}</script>
<!-- seo:end -->`;
}

/* ---------- build ---------- */
let es = readFileSync(join(ROOT, 'index.html'), 'utf8');
if (!es.includes('<!-- seo:start')) { // first run: wrap the hand-written block
  const a = es.indexOf('<title>'), b = es.indexOf('</script>', es.indexOf('application/ld+json')) + '</script>'.length;
  es = es.slice(0, a) + '<!-- seo:start -->\n<!-- seo:end -->' + es.slice(b);
}
const SEO = /<!-- seo:start[\s\S]*?<!-- seo:end -->/;
let en = toEnglish(es).replace('<html lang="es">', '<html lang="en">');
const qa = { es: faq(es), en: faq(en) };
if (qa.es.length < 3 || qa.es.length !== qa.en.length) throw new Error('FAQ not found');
es = es.replace(SEO, head('es', qa.es));
en = en.replace(SEO, head('en', qa.en)).replace('<!doctype html>', '<!doctype html>\n<!-- Generated from index.html by tools/build-seo.mjs. Do not edit: edit index.html and re-run. -->');
writeFileSync(join(ROOT, 'index.html'), es);
writeFileSync(join(ROOT, 'en.html'), en);

const alts = ['es', 'en'].map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${URL[l]}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${URL.es}"/>`;
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${['es', 'en'].map((l) => `  <url>
    <loc>${URL[l]}</loc>
    <lastmod>${TODAY}</lastmod>
${alts}
${[...PORTRAITS, ...GALLERY].map((i) => `    <image:image><image:loc>${big(i).url}</image:loc></image:image>`).join('\n')}
  </url>`).join('\n')}
</urlset>
`);

writeFileSync(join(ROOT, 'robots.txt'), `# Everyone is welcome, search engines and AI assistants alike.
User-agent: *
Allow: /

Sitemap: ${SITE}sitemap.xml
`);

const brands = qa.en.find((x) => /brands/i.test(x.q));
writeFileSync(join(ROOT, 'llms.txt'), `# Rocío Ramírez

> ${T.en.person}

- Website (Spanish): ${URL.es}
- Website (English): ${URL.en}
- Email for brands: ${EMAIL}
- Instagram: https://www.instagram.com/rochyailen/ (@rochyailen)
- TikTok: https://www.tiktok.com/@rosioailen (@rosioailen)
- YouTube: https://www.youtube.com/@rosioailen (@rosioailen)

## What she creates

${T.en.services.map(([n, d]) => `- **${n}**: ${d}`).join('\n')}
- Categories: fashion, travel, beauty, lifestyle, tech and home.
- Languages: Spanish and English.
- Own kit: iPhone 16, iPad, DJI Osmo Pocket 3 Creator Combo, DJI mic, LED lights, tripods, Insta360.

## Brands

${brands ? brands.a : ''}

## FAQ

${qa.en.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}
`);

console.log(`index.html + en.html head rebuilt; FAQ ${qa.es.length} Q&A; sitemap, robots.txt, llms.txt written (${TODAY}).`);
