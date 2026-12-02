(() => {
  const M = window.MEDIA || { v: {}, p: {} };
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const qs = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const calm = qs.get('motion') === 'full' ? false : reduce; // reduced motion = calm, not off
  const off = qs.get('motion') === 'off';
  const desk = matchMedia('(min-width: 821px)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  let lang = 'es';
  const T = (es, en) => (lang === 'en' ? en : es);

  /* ---------- image helpers (AVIF + WebP, sizes from the manifest, never upscaled) ---------- */
  const idOf = (p) => (p.match(/[0-9a-f]{32}/) || [''])[0];
  function pic(id, sizes, alt, { eager = false, dir = 'p', cls = '' } = {}) {
    const p = dir === 'p' ? M.p[id] : M.v[id] && { ws: M.v[id].pw, w: M.v[id].w, h: M.v[id].h, color: M.v[id].c };
    if (!p) return '';
    const set = (e) => p.ws.map((w) => `media/${dir}/${id}-${w}.${e} ${w}w`).join(', ');
    const mid = p.ws.find((w) => w >= 700) || p.ws[p.ws.length - 1];
    const h = Math.round((p.h / p.w) * mid);
    return `<picture><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><img class="${cls}" src="media/${dir}/${id}-${mid}.webp" srcset="${set('webp')}" sizes="${sizes}" width="${mid}" height="${h}" alt="${alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" style="background:${p.color}"></picture>`;
  }
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;

  /* ---------- fill the platform cards with her real content ---------- */
  $$('[data-pic]').forEach((el) => { el.innerHTML = pic(el.dataset.pic, el.dataset.sizes || '200px', el.dataset.alt || '', { dir: el.dataset.dir || 'p' }); });
  $$('[data-live]').forEach((el) => {
    const id = el.dataset.live;
    el.insertAdjacentHTML('afterbegin', pic(id, el.dataset.sizes || '240px', '', { dir: 'i' }) + `<video muted loop playsinline preload="none" data-src="media/t/${id}.mp4" aria-hidden="true"></video>`);
  });
  const ig = $('.plat__grid');
  if (ig) ig.innerHTML = PHOTOS.slice(0, 6).map((p) => pic(idOf(p), '(max-width: 960px) 30vw, 10vw', '')).join('');

  /* ---------- the reel ---------- */
  const track = $('.work__track'), tabs = $('.work__tabs');
  WORK.forEach((c) => {
    const n = c.v.length + (c.stills ? c.stills.length : 0);
    const art = document.createElement('article');
    art.className = 'chap'; art.id = 'w-' + c.k;
    const clips = c.v.map((id) => {
      const d = M.v[id] ? `<span class="clip__dur">${fmt(M.v[id].d)}</span>` : '';
      return `<button class="clip live" type="button" data-id="${id}" aria-label="${c.es}: ver el video completo con sonido">${pic(id, '(max-width: 820px) 46vw, 270px', '', { dir: 'i' })}<video muted loop playsinline preload="none" data-src="media/t/${id}.mp4" aria-hidden="true"></video>${d}<span class="clip__snd"><i></i><span data-en="Watch">Ver</span></span></button>`;
    }).join('');
    const stills = (c.stills || []).map((s) => `<div class="clip clip--still">${M.p[idOf(s)] ? pic(idOf(s), '(max-width: 820px) 46vw, 270px', `Contenido de ${c.es}`) : `<img src="${window.BASE}${s}" alt="Contenido de ${c.es}" loading="lazy">`}</div>`).join('');
    art.innerHTML = `<div class="chap__label"><div><h3 data-en="${c.en}">${c.es}</h3><ul class="chap__brands">${c.brands.map((b) => `<li>${b}</li>`).join('')}</ul></div><p class="chap__count" data-en="${n} pieces">${n} piezas</p></div><div class="chap__clips">${clips}${stills}</div>`;
    track.appendChild(art);
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-k="${c.k}"><span class="ring">${pic(c.v[0], '66px', '', { dir: 'i' })}</span><span class="lbl" data-en="${c.en}">${c.es}</span></button>`;
    tabs.appendChild(li);
  });

  /* ---------- video playback: posters show at once; short loops play only while on screen ---------- */
  // at most 2 (phone) or 3 (desktop) loops play: the ones nearest the centre that have stayed on screen for 0.35 s
  // (a fast flick past a card downloads nothing); hover plays at once
  const MAX = desk ? 3 : 2, DWELL = 350, seen = new Map(), playing = new Set();
  let hovered = null, pickT = 0, lastPick = 0;
  const vOf = (el) => $('video', el);
  function play(el) {
    const v = vOf(el); if (!v || playing.has(el)) return;
    if (!v.src) v.src = v.dataset.src;
    playing.add(el);
    v.addEventListener('playing', () => playing.has(el) && el.classList.add('is-playing'), { once: true });
    v.play().catch(() => { playing.delete(el); });
  }
  function stop(el) { const v = vOf(el); playing.delete(el); el.classList.remove('is-playing'); if (v && !v.paused) v.pause(); }
  function pick() {
    if (document.documentElement.classList.contains('is-viewing')) return;
    lastPick = performance.now();
    const cx = innerWidth / 2, cy = innerHeight / 2, now = performance.now();
    const ready = [...seen].filter(([, t]) => now - t >= DWELL).map(([el]) => el);
    if (ready.length < seen.size) { clearTimeout(pickT); pickT = setTimeout(pick, DWELL); }
    const ranked = ready.map((el) => { const r = el.getBoundingClientRect(); return [el, Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy)]; }).sort((a, b) => a[1] - b[1]);
    const keep = new Set(ranked.slice(0, MAX).map((x) => x[0]));
    if (hovered) keep.add(hovered);
    [...playing].forEach((el) => { if (!keep.has(el)) stop(el); });
    keep.forEach(play);
  }
  // throttled, not debounced: smooth scrolling fires every frame, so a debounce would never run while it glides
  const schedule = () => { const wait = 200 - (performance.now() - lastPick); clearTimeout(pickT); pickT = setTimeout(pick, Math.max(0, wait)); };
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.intersectionRatio >= 0.5) { if (!seen.has(e.target)) seen.set(e.target, performance.now()); } else { seen.delete(e.target); if (e.target !== hovered) stop(e.target); }
    schedule();
  }), { threshold: [0, 0.5, 1] });
  $$('.live').forEach((el) => {
    vio.observe(el);
    if (fine) {
      el.addEventListener('pointerenter', () => { hovered = el; play(el); });
      el.addEventListener('pointerleave', () => { hovered = null; schedule(); });
    }
  });
  addEventListener('scroll', schedule, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) [...playing].forEach(stop); else schedule(); });

  /* ---------- full-screen viewer: the original file with sound, swipe through all like TikTok ---------- */
  const ALL = WORK.flatMap((c) => c.v.map((id) => ({ id, c })));
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  let viewer = null, vItems = [], vActive = -1, vSound = true, lastFocus = null, rafV = 0;
  function buildViewer() {
    viewer = document.createElement('div');
    viewer.className = 'viewer'; viewer.setAttribute('role', 'dialog'); viewer.setAttribute('aria-modal', 'true'); viewer.setAttribute('aria-label', T('Videos de Rocío', 'Rocío’s videos'));
    viewer.innerHTML = `<div class="viewer__list" tabindex="0" data-lenis-prevent></div><button class="viewer__close" type="button" aria-label="${T('Cerrar', 'Close')}">✕</button>`;
    const list = $('.viewer__list', viewer);
    vItems = ALL.map((it, n) => {
      const r = document.createElement('article'); r.className = 'vreel'; r.dataset.n = n;
      r.innerHTML = `<div class="vreel__frame">${pic(it.id, 'min(100vw, 56.25svh)', '', { dir: 'i' })}<video loop playsinline preload="none" data-src="media/v/${it.id}.mp4"></video><span class="vreel__spin"></span>
        <div class="vreel__info"><p class="vreel__user">@rochyailen</p><p class="vreel__cat">${T(it.c.es, it.c.en)}</p><p class="vreel__brands">${it.c.brands.slice(0, 4).map((b) => `<span>${b}</span>`).join('')}</p></div>
        <div class="vreel__rail"><button class="vreel__btn vreel__like" type="button" aria-label="${T('Me gusta', 'Like')}" aria-pressed="false">${HEART}</button><button class="vreel__btn vreel__snd is-on" type="button" aria-label="${T('Sonido', 'Sound')}"><i></i></button></div>
        <p class="vreel__n">${n + 1} / ${ALL.length}</p><div class="vreel__bar"><i></i></div></div>`;
      list.appendChild(r);
      const v = $('video', r);
      v.addEventListener('waiting', () => r.classList.add('is-waiting'));
      v.addEventListener('playing', () => r.classList.remove('is-waiting'));
      v.addEventListener('canplaythrough', () => { if (+r.dataset.n === vActive) prefetch(vActive + 1); });
      return { r, v, bar: $('.vreel__bar i', r) };
    });
    document.body.appendChild(viewer);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && viewer.classList.contains('is-open')) activate(+e.target.dataset.n); }), { root: list, threshold: 0.6 });
    vItems.forEach((x) => io.observe(x.r));
    let lastTap = 0, tapT = 0;
    list.addEventListener('click', (e) => {
      const r = e.target.closest('.vreel'); if (!r) return; const x = vItems[+r.dataset.n];
      const btn = e.target.closest('.vreel__btn');
      if (btn) {
        if (btn.classList.contains('vreel__like')) like(r);
        else { vSound = !vSound; x.v.muted = !vSound; $$('.vreel__snd', viewer).forEach((b) => b.classList.toggle('is-on', vSound)); }
        return;
      }
      const now = performance.now();
      if (now - lastTap < 280) {
        clearTimeout(tapT); lastTap = 0; like(r, true);
        const h = document.createElement('span'); h.className = 'vreel__heart'; h.innerHTML = HEART.replace('fill="none"', 'fill="currentColor"');
        const b = r.getBoundingClientRect(); h.style.left = e.clientX - b.left + 'px'; h.style.top = e.clientY - b.top + 'px'; r.appendChild(h); setTimeout(() => h.remove(), 950);
        return;
      }
      lastTap = now; tapT = setTimeout(() => { x.v.paused ? x.v.play().catch(() => {}) : x.v.pause(); r.classList.toggle('is-paused', x.v.paused); }, 280);
    });
    function like(r, on) { const b = $('.vreel__like', r), v = on ?? b.getAttribute('aria-pressed') !== 'true'; b.classList.toggle('is-on', v); b.setAttribute('aria-pressed', v); }
    $('.viewer__close', viewer).addEventListener('click', () => (history.state && history.state.viewer ? history.back() : close()));
    viewer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') $('.viewer__close', viewer).click();
      if (e.key === 'ArrowDown') { e.preventDefault(); go(vActive + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); go(vActive - 1); }
    });
  }
  // one download line: the reel on screen loads first; the next one is fetched only once this one can play through
  function prefetch(n) { const x = vItems[n]; if (x && !x.v.src) { x.v.preload = 'auto'; x.v.src = x.v.dataset.src; } }
  function release(x) {
    if (!x || !x.v.src) return;
    const b = x.v.buffered, got = b.length && x.v.duration ? b.end(b.length - 1) / x.v.duration : 0;
    if (got < 0.25) { x.v.removeAttribute('src'); x.v.load(); }
  }
  function activate(n) {
    if (n === vActive) return;
    const p = vItems[vActive]; if (p) p.v.pause();
    vItems.forEach((x, i) => { if (Math.abs(i - n) > 1) release(x); });
    vActive = n; const x = vItems[n];
    if (!x.v.src) { x.v.preload = 'auto'; x.v.src = x.v.dataset.src; }
    if (x.v.readyState < 3) x.r.classList.add('is-waiting');
    x.v.muted = !vSound; x.v.currentTime = 0; x.r.classList.remove('is-paused');
    x.v.play().catch(() => { x.v.muted = true; vSound = false; $$('.vreel__snd', viewer).forEach((b) => b.classList.remove('is-on')); x.v.play().catch(() => {}); });
    if (x.v.readyState >= 4) prefetch(n + 1);
  }
  function tickV() { const x = vItems[vActive]; if (x && x.v.duration) x.bar.style.transform = `scaleX(${x.v.currentTime / x.v.duration})`; rafV = requestAnimationFrame(tickV); }
  function go(n) { if (n < 0 || n >= vItems.length) return; vItems[n].r.scrollIntoView({ behavior: 'smooth' }); }
  function open(n) {
    if (!viewer) buildViewer();
    lastFocus = document.activeElement;
    [...playing].forEach(stop);
    viewer.classList.add('is-open'); document.documentElement.classList.add('is-viewing');
    if (window.__lenis) window.__lenis.stop();
    vActive = -1; vItems[n].r.scrollIntoView({ behavior: 'instant' }); activate(n);
    $('.viewer__list', viewer).focus({ preventScroll: true });
    history.pushState({ viewer: true }, '');
    cancelAnimationFrame(rafV); tickV();
    if (!store.get('rr-hint')) { store.set('rr-hint', 1); const h = document.createElement('p'); h.className = 'viewer__hint'; h.textContent = T('Deslizá para ver más ↕', 'Swipe for more ↕'); viewer.appendChild(h); setTimeout(() => h.remove(), 3400); }
  }
  function close() {
    if (!viewer || !viewer.classList.contains('is-open')) return;
    const x = vItems[vActive]; if (x) x.v.pause(); vActive = -1; cancelAnimationFrame(rafV);
    viewer.classList.remove('is-open'); document.documentElement.classList.remove('is-viewing');
    if (window.__lenis) window.__lenis.start();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
    schedule();
  }
  addEventListener('popstate', close);
  $$('button.clip').forEach((c) => c.addEventListener('click', () => open(ALL.findIndex((x) => x.id === c.dataset.id))));

  /* ---------- brands ---------- */
  const all = [...new Set(WORK.flatMap((c) => c.brands))];
  $$('[data-brand-count]').forEach((el) => (el.textContent = all.length));
  const row = (list) => list.map((b) => `<span>${b}</span><b></b>`).join('');
  const [r1, r2] = $$('.marq__row');
  r1.innerHTML = row(all) + row(all);
  const back = [...all].reverse(); r2.innerHTML = row(back) + row(back);

  /* ---------- photos in three columns ---------- */
  const cols = $('.photos__cols');
  const C = [0, 1, 2].map(() => { const d = document.createElement('div'); d.className = 'photos__col'; cols.appendChild(d); return d; });
  const ncol = matchMedia('(max-width: 640px)').matches ? 2 : 3;
  PHOTOS.forEach((p, i) => { const f = document.createElement('figure'); f.className = 'ph'; f.innerHTML = pic(idOf(p), '(max-width: 640px) 46vw, 30vw', T('Foto de contenido de Rocío', 'Content photo by Rocío')); C[i % ncol].appendChild(f); });
  if (ncol === 2) C[2].remove();

  /* ---------- split the about line into words ---------- */
  const big = $('[data-split]');
  const split = () => { big.innerHTML = big.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' '); };
  if (!big.dataset.es) big.dataset.es = big.textContent.trim(); split();

  /* ---------- language: / is Spanish, /en is English (built by tools/build-seo.mjs, which keeps the Spanish in data-es).
     On / a non-Spanish browser switches to English in place; crawlers always get the page's own language. ?lang= and the switch override. ---------- */
  $$('[data-en]').forEach((e) => { if (!e.dataset.es) e.dataset.es = e.innerHTML; });
  $$('[data-en-aria]').forEach((e) => { if (!e.dataset.esAria) e.dataset.esAria = e.getAttribute('aria-label'); });
  $$('[data-en-ph]').forEach((e) => { if (!e.dataset.esPh) e.dataset.esPh = e.placeholder; });
  function setLang(l, user) {
    lang = l; document.documentElement.lang = l === 'en' ? 'en' : 'es';
    $$('.nav__lang span').forEach((s, i) => s.classList.toggle('is-on', (i === 1) === (l === 'en')));
    $$('.nav__lang').forEach((b) => b.setAttribute('aria-label', l === 'es' ? 'Change language to English' : 'Cambiar el idioma a español'));
    $$('[data-en]').forEach((e) => { e.innerHTML = l === 'en' ? e.dataset.en : e.dataset.es; });
    $$('[data-en-aria]').forEach((e) => e.setAttribute('aria-label', l === 'en' ? e.dataset.enAria : e.dataset.esAria));
    $$('[data-en-ph]').forEach((e) => { e.placeholder = l === 'en' ? e.dataset.enPh : e.dataset.esPh; });
    document.title = l === 'en' ? 'Rocío Ramírez · UGC Creator in Argentina | Spanish & English' : 'Rocío Ramírez · UGC Creator en Argentina | Creadora de contenido';
    split(); if (user) store.set('rr-lang', l);
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  const pageLang = document.documentElement.lang.startsWith('en') ? 'en' : 'es';
  const bot = /bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(navigator.userAgent);
  const browserLang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  const want = qs.get('lang') || store.get('rr-lang') || (bot || pageLang === 'en' ? pageLang : browserLang);
  if (want === 'en' || pageLang === 'en') setLang(want);
  // FAQ answers change the page height: re-measure the scroll scenes
  $$('.faq__q').forEach((d) => d.addEventListener('toggle', () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); }));
  $$('.nav__lang').forEach((b) => b.addEventListener('click', () => setLang(lang === 'es' ? 'en' : 'es', true)));

  /* ---------- copy email ---------- */
  const mail = $('.contact__mail');
  mail.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail.dataset.mail); } catch (e) { location.href = 'mailto:' + mail.dataset.mail; return; }
    const h = $('.contact__hint', mail); h.textContent = T('Copiado ✓', 'Copied ✓');
    setTimeout(() => { h.innerHTML = lang === 'en' ? h.dataset.en : h.dataset.es; }, 1800);
  });

  /* ---------- brief: pick what you need, it writes the email for you ---------- */
  const brief = $('.brief');
  if (brief) brief.addEventListener('submit', (e) => {
    e.preventDefault();
    const pickd = (n) => $$(`input[name="${n}"]:checked`, brief).map((i) => (lang === 'en' ? i.dataset.en || i.value : i.value));
    const what = pickd('what'), cat = pickd('cat'), brand = $('input[name="brand"]', brief).value.trim();
    const subject = lang === 'en' ? `UGC brief${brand ? ' · ' + brand : ''}` : `Brief UGC${brand ? ' · ' + brand : ''}`;
    const body = lang === 'en'
      ? `Hi Rocío!\n\nI'm writing from ${brand || '[brand]'}.\nWe're looking for: ${what.join(', ') || '[content type]'}\nCategory: ${cat.join(', ') || '[category]'}\n\nIdea / dates / budget:\n\n\nThanks!`
      : `¡Hola Rocío!\n\nTe escribo de ${brand || '[marca]'}.\nBuscamos: ${what.join(', ') || '[tipo de contenido]'}\nCategoría: ${cat.join(', ') || '[categoría]'}\n\nIdea / fechas / presupuesto:\n\n\n¡Gracias!`;
    location.href = `mailto:rochiaramirez@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Buenos Aires clock in the footer ---------- */
  const clock = $('[data-clock]');
  if (clock) { const f = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }); const t = () => (clock.textContent = f.format(new Date())); t(); setInterval(t, 20000); }

  /* ---------- header: turns dark over dark sections, marks the current section ---------- */
  const nav = $('.nav');
  const darks = $$('main [data-theme="dark"], footer[data-theme="dark"]');
  let navRaf = 0;
  const navTone = () => { navRaf = 0; const y = nav.getBoundingClientRect().top + nav.offsetHeight / 2; nav.classList.toggle('is-dark', darks.some((d) => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom >= y; })); };
  addEventListener('scroll', () => { if (!navRaf) navRaf = requestAnimationFrame(navTone); }, { passive: true });
  navTone();
  const links = $$('.nav__links a');
  const secIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = $(a.getAttribute('href')); if (s) secIO.observe(s); });

  /* ---------- phone menu ---------- */
  const burger = $('.nav__burger'), menu = $('.menu');
  const setMenu = (on) => {
    document.documentElement.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', on); menu.setAttribute('aria-hidden', !on);
    menu.inert = !on; if (window.__lenis) on ? window.__lenis.stop() : window.__lenis.start();
    if (on) setTimeout(() => $('a', menu).focus({ preventScroll: true }), 350);
  };
  menu.inert = true;
  burger.addEventListener('click', () => setMenu(!document.documentElement.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.documentElement.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });

  /* ---------- cursor: a viewfinder that frames what you point at ---------- */
  const cur = $('.cursor');
  if (fine && !off) {
    document.documentElement.classList.add('has-cursor');
    const dot = $('.cursor__dot', cur), vf = $('.cursor__vf', cur), lbl = $('.cursor__lbl b', cur);
    let x = -100, y = -100, fx = x, fy = y, raf = 0;
    const loop = () => {
      fx += (x - fx) * 0.22; fy += (y - fy) * 0.22;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`; vf.style.transform = `translate3d(${fx}px, ${fy}px, 0)`;
      raf = Math.abs(x - fx) + Math.abs(y - fy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; cur.classList.remove('is-hidden'); if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.add('is-hidden'));
    addEventListener('pointerdown', () => cur.classList.add('is-down')); addEventListener('pointerup', () => cur.classList.remove('is-down'));
    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      const media = t.closest('button.clip, .plat__screen');
      const link = !media && t.closest('a, button, label, summary, .contact__mail');
      cur.classList.toggle('is-media', !!media); cur.classList.toggle('is-link', !!link);
      cur.classList.toggle('is-dark', !!t.closest('[data-theme="dark"], .plat--tt, .viewer, .menu'));
      if (media) lbl.textContent = media.matches('.clip') ? T('Ver', 'Watch') : T('Abrir', 'Open');
    });
  } else cur.remove();

  /* ---------- pinned contact button on phones ---------- */
  const dock = $('.dock');
  if (dock) {
    let heroIn = true, endIn = false;
    const upd = () => dock.classList.toggle('is-hidden', heroIn || endIn);
    new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; upd(); }, { threshold: 0.2 }).observe($('.hero'));
    const endIO = new IntersectionObserver((es) => { es.forEach((e) => (e.target.dataset.in = e.isIntersecting ? 1 : '')); endIn = !!($('.contact').dataset.in || $('.foot').dataset.in); upd(); }, { threshold: 0 });
    endIO.observe($('.contact')); endIO.observe($('.foot'));
  }

  const done = () => document.body.classList.remove('is-loading');
  if (!window.gsap || off) { document.documentElement.classList.add('no-gsap'); $('.loader').remove(); done(); $$('.about__big .w').forEach((w) => (w.style.opacity = 1)); return; }

  /* ---------- motion ---------- */
  gsap.registerPlugin(ScrollTrigger);
  let lenis;
  if (window.Lenis && !calm) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update); lenis.on('scroll', schedule); window.__lenis = lenis;
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  const jump = (t, off = 0) => (lenis ? lenis.scrollTo(t, { offset: off, duration: 1.6 }) : (typeof t === 'number' ? scrollTo({ top: t, behavior: 'smooth' }) : t.scrollIntoView({ behavior: 'smooth' })));
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const h = a.getAttribute('href'), t = h.length > 1 && $(h); if (t) { e.preventDefault(); jump(t); } }));

  /* hero name letters */
  const first = $('.hero__first');
  first.innerHTML = [...first.textContent].map((c) => `<span class="ch">${c}</span>`).join('');

  /* loader: the camera records for a moment, then the frame opens onto the hero (shorter when reduced motion is on) */
  const t0 = performance.now(), clockL = $('.loader__t');
  const tick = () => { const ms = performance.now() - t0; clockL.textContent = `00:00:${String(Math.floor(ms / 1000)).padStart(2, '0')}:${String(Math.floor((ms % 1000) / 41.6)).padStart(2, '0')}`.slice(0, 11); if (document.body.classList.contains('is-loading')) requestAnimationFrame(tick); };
  tick();
  const k = calm ? 0.5 : 1;
  const intro = gsap.timeline({ delay: 0.15 });
  intro.to('.loader__name span', { y: 0, duration: 0.9 * k, stagger: 0.07 * k, ease: 'expo.out' })
    .to('.loader__frame', { inset: '2vmin', duration: 1 * k, ease: 'expo.inOut' }, '+=' + 0.3 * k)
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1 * k, ease: 'expo.inOut', onStart: done }, '-=' + 0.35 * k)
    .from('.card', { y: calm ? '6vh' : '40vh', rotate: 0, opacity: 0, duration: 1.5 * k, stagger: 0.08, ease: 'expo.out' }, '-=0.6')
    .from('.hero__first .ch', { yPercent: calm ? 30 : 120, opacity: 0, rotate: calm ? 0 : 8, duration: 1.3 * k, stagger: 0.06 * k, ease: 'expo.out' }, '-=' + 1.3 * k)
    .from('.hero__last, .hero__meta > *, .stamp, .sticker--hola, .hero__scroll, .nav', { y: 24, opacity: 0, duration: 0.9 * k, stagger: 0.06 * k, ease: 'power3.out', clearProps: 'transform,opacity' }, '-=' + 0.9 * k)
    .add(() => $('.loader').remove());
  gsap.set('.loader', { clipPath: 'inset(0 0 0% 0)' });

  /* hero: cards lean toward the pointer */
  const cards = $$('.card');
  if (fine) {
    const qx = cards.map((c) => gsap.quickTo(c, 'x', { duration: 1.2, ease: 'power3.out' })), qy = cards.map((c) => gsap.quickTo(c, 'y', { duration: 1.2, ease: 'power3.out' }));
    addEventListener('pointermove', (e) => { const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5; cards.forEach((c, i) => { qx[i](dx * 40 * c.dataset.depth); qy[i](dy * 30 * c.dataset.depth); }); }, { passive: true });
  }
  if (!calm) gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.card--l', { yPercent: -30, rotate: -18 }, 0)
    .to('.card--r', { yPercent: -45, rotate: 16 }, 0)
    .to('.card--c', { yPercent: -12, scale: 0.9 }, 0)
    .to('.hero__first', { yPercent: 40, letterSpacing: '0.04em', opacity: 0.2 }, 0)
    .to('.stamp', { rotate: 120 }, 0);

  /* about: words light up as you read */
  ScrollTrigger.create({ trigger: '.about__big', start: 'top 80%', end: 'bottom 40%', scrub: true,
    onUpdate: (s) => { const w = $$('.about__big .w'), n = Math.round(s.progress * w.length); w.forEach((x, i) => (x.style.opacity = i < n ? 1 : 0.14)); } });
  $$('.reveal-clip').forEach((f) => {
    gsap.fromTo(f, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 85%' } });
    gsap.fromTo($('img', f), { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.fact', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.about__facts', start: 'top 80%' } });

  /* platforms: dealt like cards, then each screen settles in */
  gsap.from('.plat', { y: calm ? 30 : 110, rotate: (i) => (calm ? 0 : [-5, 3, -3][i]), opacity: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out', clearProps: 'transform', scrollTrigger: { trigger: '.where__cards', start: 'top 85%' } });
  gsap.from('.plat__screen > *', { scale: 0.92, opacity: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.where__cards', start: 'top 75%' } });

  /* the reel: a pinned horizontal film strip on desktop */
  const pin = $('.work__pin');
  if (desk) {
    const dist = () => track.scrollWidth - innerWidth;
    const st = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => { schedule(); const x = s.progress * dist() + innerWidth * 0.4; let on = WORK[0].k; $$('.chap').forEach((c) => { if (c.offsetLeft < x) on = c.id.slice(2); }); $$('.work__tabs button').forEach((b) => b.classList.toggle('is-on', b.dataset.k === on)); } } });
    if (!calm) $$('.clip').forEach((c) => gsap.fromTo(c, { rotate: 4, y: 60 }, { rotate: 0, y: 0, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: st, start: 'left right', end: 'left 55%', scrub: true } }));
    $$('.chap__label h3').forEach((h) => gsap.from(h, { y: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: h, containerAnimation: st, start: 'left right', end: 'left 60%', scrub: true } }));
    $$('.work__tabs button').forEach((b) => b.addEventListener('click', () => {
      const c = $('#w-' + b.dataset.k), s = st.scrollTrigger, p = Math.min(1, (c.offsetLeft - 40) / dist());
      jump(s.start + (s.end - s.start) * Math.max(0, p));
    }));
  } else {
    $$('.work__tabs button').forEach((b) => b.addEventListener('click', () => jump($('#w-' + b.dataset.k), -90)));
    $$('.chap').forEach((c) => gsap.from($$('.clip', c), { y: 60, opacity: 0, stagger: 0.06, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 85%' } }));
    const chapIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) $$('.work__tabs button').forEach((b) => b.classList.toggle('is-on', 'w-' + b.dataset.k === e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    $$('.chap').forEach((c) => chapIO.observe(c));
  }

  /* marquee leans with scroll speed */
  if (!calm) ScrollTrigger.create({ trigger: '.brands', start: 'top bottom', end: 'bottom top', onUpdate: (s) => gsap.to('.marq', { skewX: gsap.utils.clamp(-12, 12, s.getVelocity() / -250), duration: 0.4, overwrite: true }) });

  /* photos: columns travel at different speeds */
  $$('.photos__col').forEach((c, i) => gsap.fromTo(c, { y: [60, 180, 100][i] * (calm ? 0.3 : 1) }, { y: [-60, -160, -40][i] * (calm ? 0.3 : 1), ease: 'none', scrollTrigger: { trigger: '.photos__cols', start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.ph').forEach((p) => gsap.from(p, { scale: 0.88, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 92%' } }));

  /* kit tags drop in and settle */
  gsap.from('.kit__tags li', { y: calm ? 20 : -140, rotate: () => (calm ? 0 : gsap.utils.random(-25, 25)), opacity: 0, stagger: 0.07, duration: 1.1, ease: calm ? 'power2.out' : 'bounce.out', scrollTrigger: { trigger: '.kit__tags', start: 'top 80%' } });

  /* contact: the big line slides in, the signature writes itself, the brief card lands */
  gsap.from('.contact__big > *', { xPercent: (i) => (i ? 30 : -30) * (calm ? 0.2 : 1), opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.contact__big', start: 'top 85%' } });
  gsap.fromTo('.sticker--sign', { clipPath: 'inset(-30% 100% -30% -30%)' }, { clipPath: 'inset(-30% -30% -30% -30%)', duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.contact', start: 'top 50%' }, onComplete: () => gsap.set('.sticker--sign', { clearProps: 'clipPath' }) });
  gsap.from('.brief', { y: 60, rotate: calm ? 0 : 2, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.brief', start: 'top 88%' } });

  /* footer: the name rises into the closing frame */
  gsap.from('.foot__name > *', { yPercent: 60, opacity: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 80%' } });
  gsap.from('.foot__frame i', { scale: 2.2, opacity: 0, duration: 1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 70%' } });

  /* headings rise */
  gsap.from('.offer__list li', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.offer__list', start: 'top 85%' } });
  $$('.h2, .work__title').forEach((h) => gsap.from(h, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
