(() => {
  const B = window.BASE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = matchMedia('(min-width: 821px)').matches;
  let lang = 'es';

  /* ---------- build the reel ---------- */
  const track = $('.work__track'), tabs = $('.work__tabs');
  WORK.forEach((c) => {
    const n = c.v.length + (c.stills ? c.stills.length : 0);
    const art = document.createElement('article');
    art.className = 'chap'; art.id = 'w-' + c.k;
    art.innerHTML = `<div class="chap__label"><div><h3 data-en="${c.en}">${c.es}</h3><ul class="chap__brands">${c.brands.map((b) => `<li>${b}</li>`).join('')}</ul></div><p class="chap__count" data-en="${n} pieces">${n} piezas</p></div>
      <div class="chap__clips">${c.v.map((id) => `<button class="clip" type="button" aria-label="Video de ${c.es}: abrir en pantalla completa con sonido"><span class="clip__load">Rocío</span><video muted loop playsinline preload="none" data-src="${B}video/${id}.mp4"></video><span class="clip__snd"><i></i><span data-en="Watch">Ver</span></span><span class="clip__bar"><i></i></span></button>`).join('')}${(c.stills || []).map((s) => `<div class="clip clip--still is-ready"><img src="${B}${s}" alt="Contenido de ${c.es}" loading="lazy"></div>`).join('')}</div>`;
    track.appendChild(art);
    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-k="${c.k}" data-en="${c.en}">${c.es}</button>`;
    tabs.appendChild(li);
  });

  /* videos: load and play only while on screen; tap for sound (one at a time) */
  const vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src) { v.src = v.dataset.src; v.addEventListener('loadeddata', () => v.parentElement.classList.add('is-ready'), { once: true }); }
      v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: '200px 400px' });
  $$('.clip video').forEach((v) => vio.observe(v));
  /* progress line on every playing card */
  (function bars() { $$('button.clip.is-ready').forEach((c) => { const v = $('video', c); if (v.duration) $('.clip__bar i', c).style.transform = `scaleX(${v.currentTime / v.duration})`; }); requestAnimationFrame(bars); })();

  /* full-screen viewer: tap a card to watch it big, with sound, and swipe through all of them like TikTok */
  const ALL = WORK.flatMap((c) => c.v.map((id) => ({ id, c })));
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  let viewer = null, vItems = [], vActive = -1, vSound = true, lastFocus = null;
  function buildViewer() {
    viewer = document.createElement('div');
    viewer.className = 'viewer'; viewer.setAttribute('role', 'dialog'); viewer.setAttribute('aria-modal', 'true'); viewer.setAttribute('aria-label', 'Videos de Rocío');
    viewer.innerHTML = `<div class="viewer__list" tabindex="0" data-lenis-prevent></div><button class="viewer__close" type="button" aria-label="Cerrar">✕</button>`;
    const list = $('.viewer__list', viewer);
    vItems = ALL.map((it, n) => {
      const r = document.createElement('article'); r.className = 'vreel'; r.dataset.n = n;
      r.innerHTML = `<div class="vreel__frame"><span class="vreel__load">Rocío</span><video loop playsinline preload="none" data-src="${B}video/${it.id}.mp4"></video>
        <div class="vreel__info"><p class="vreel__user">@rochyailen</p><p class="vreel__cat">${lang === 'en' ? it.c.en : it.c.es}</p><p class="vreel__brands">${it.c.brands.slice(0, 4).map((b) => `<span>${b}</span>`).join('')}</p></div>
        <div class="vreel__rail"><button class="vreel__btn vreel__like" type="button" aria-label="Me gusta" aria-pressed="false">${HEART}</button><button class="vreel__btn vreel__snd is-on" type="button" aria-label="Sonido"><i></i></button></div>
        <p class="vreel__n">${n + 1} / ${ALL.length}</p><div class="vreel__bar"><i></i></div></div>`;
      list.appendChild(r);
      const v = $('video', r); v.addEventListener('loadeddata', () => r.classList.add('is-ready'), { once: true });
      return { r, v, bar: $('.vreel__bar i', r) };
    });
    document.body.appendChild(viewer);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && viewer.classList.contains('is-open')) activate(+e.target.dataset.n); }), { root: list, threshold: 0.6 });
    vItems.forEach((x) => io.observe(x.r));
    (function tick() { const x = vItems[vActive]; if (x && x.v.duration) x.bar.style.transform = `scaleX(${x.v.currentTime / x.v.duration})`; requestAnimationFrame(tick); })();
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
    $('.viewer__close', viewer).addEventListener('click', () => history.state && history.state.viewer ? history.back() : close());
    viewer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') $('.viewer__close', viewer).click();
      if (e.key === 'ArrowDown') { e.preventDefault(); go(vActive + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); go(vActive - 1); }
    });
  }
  const load = (n) => { const x = vItems[n]; if (x && !x.v.src) { x.v.src = x.v.dataset.src; x.v.preload = 'auto'; } };
  function activate(n) {
    if (n === vActive) return; const p = vItems[vActive]; if (p) p.v.pause();
    vActive = n; const x = vItems[n]; load(n); load(n + 1);
    x.v.muted = !vSound; x.v.currentTime = 0; x.r.classList.remove('is-paused'); x.v.play().catch(() => { x.v.muted = true; x.v.play().catch(() => {}); });
  }
  function go(n) { if (n < 0 || n >= vItems.length) return; vItems[n].r.scrollIntoView({ behavior: 'smooth' }); }
  function open(n) {
    if (!viewer) buildViewer();
    lastFocus = document.activeElement;
    $$('.clip video').forEach((v) => v.pause());
    viewer.classList.add('is-open'); document.documentElement.classList.add('is-viewing');
    if (window.__lenis) window.__lenis.stop();
    vActive = -1; vItems[n].r.scrollIntoView({ behavior: 'instant' }); activate(n);
    $('.viewer__list', viewer).focus({ preventScroll: true });
    history.pushState({ viewer: true }, '');
  }
  function close() {
    if (!viewer || !viewer.classList.contains('is-open')) return;
    const x = vItems[vActive]; if (x) x.v.pause(); vActive = -1;
    viewer.classList.remove('is-open'); document.documentElement.classList.remove('is-viewing');
    if (window.__lenis) window.__lenis.start();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  addEventListener('popstate', close);
  $$('button.clip').forEach((c) => {
    const id = $('video', c).dataset.src.split('/').pop().replace('.mp4', '');
    c.addEventListener('click', () => open(ALL.findIndex((x) => x.id === id)));
  });

  /* brands marquee */
  const all = [...new Set(WORK.flatMap((c) => c.brands))];
  const row = (list) => list.map((b) => `<span>${b}</span><b></b>`).join('');
  const [r1, r2] = $$('.marq__row');
  r1.innerHTML = row(all) + row(all);
  const back = [...all].reverse(); r2.innerHTML = row(back) + row(back);

  /* photos in three columns */
  const cols = $('.photos__cols');
  const C = [0, 1, 2].map(() => { const d = document.createElement('div'); d.className = 'photos__col'; cols.appendChild(d); return d; });
  PHOTOS.forEach((p, i) => { const f = document.createElement('figure'); f.className = 'ph'; f.innerHTML = `<img src="${B}${p}" alt="Foto de contenido de Rocío" loading="lazy">`; C[i % 3].appendChild(f); });

  /* split the about line into words */
  const big = $('[data-split]');
  const split = () => { big.innerHTML = big.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' '); };
  big.dataset.es = big.textContent.trim(); split();

  /* language switch */
  $$('[data-en]').forEach((e) => { if (!e.dataset.es) e.dataset.es = e.textContent; });
  $('.nav__lang').addEventListener('click', (ev) => {
    lang = lang === 'es' ? 'en' : 'es';
    document.documentElement.lang = lang;
    $$('.nav__lang span').forEach((s, i) => s.classList.toggle('is-on', (i === 1) === (lang === 'en')));
    ev.currentTarget.setAttribute('aria-label', lang === 'es' ? 'Change language to English' : 'Cambiar el idioma a español');
    $$('[data-en]').forEach((e) => { e.textContent = lang === 'en' ? e.dataset.en : e.dataset.es; });
    split(); if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  /* copy email */
  const mail = $('.contact__mail');
  mail.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail.dataset.mail); } catch (e) { location.href = 'mailto:' + mail.dataset.mail; return; }
    const h = $('.contact__hint', mail); h.textContent = lang === 'en' ? 'Copied ✓' : 'Copiado ✓';
    setTimeout(() => { h.textContent = lang === 'en' ? h.dataset.en : h.dataset.es; }, 1800);
  });

  /* cursor */
  const cur = $('.cursor');
  if (matchMedia('(hover: hover)').matches) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; });
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); }; loop();
    document.addEventListener('pointerover', (e) => {
      const c = e.target.closest('button.clip'), a = e.target.closest('a, .contact__mail, .work__tabs button');
      cur.classList.toggle('is-big', !!c); $('span', cur).textContent = c ? (lang === 'en' ? 'Watch' : 'Ver') : '';
      cur.style.background = !c && a ? 'var(--rec)' : '';
    });
  } else cur.remove();

  const dock = $('.dock');
  if (dock) {
    let heroIn = true, contactIn = false;
    const upd = () => dock.classList.toggle('is-hidden', heroIn || contactIn);
    new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; upd(); }, { threshold: 0.2 }).observe($('.hero'));
    new IntersectionObserver(([e]) => { contactIn = e.isIntersecting; upd(); }, { threshold: 0.1 }).observe($('.contact'));
  }
  const done = () => document.body.classList.remove('is-loading');
  if (!window.gsap || still) { $('.loader').remove(); done(); $$('.about__big .w').forEach((w) => (w.style.opacity = 1)); return; }

  /* ---------- motion ---------- */
  gsap.registerPlugin(ScrollTrigger);
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)), smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update); window.__lenis = lenis;
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => { const t = $(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: 0, duration: 1.6 }); } }));
  }

  /* hero name letters */
  const first = $('.hero__first');
  first.innerHTML = [...first.textContent].map((c) => `<span class="ch">${c}</span>`).join('');

  /* loader: the camera records for a moment, then the frame opens onto the hero */
  const t0 = performance.now(), clock = $('.loader__t');
  const tick = () => { const ms = performance.now() - t0; clock.textContent = `00:00:${String(Math.floor(ms / 1000)).padStart(2, '0')}:${String(Math.floor((ms % 1000) / 41.6)).padStart(2, '0')}`.slice(0, 11); if (document.body.classList.contains('is-loading')) requestAnimationFrame(tick); };
  tick();
  const intro = gsap.timeline({ delay: 0.2 });
  intro.to('.loader__name span', { y: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out' })
    .to('.loader__frame', { inset: '2vmin', duration: 1, ease: 'expo.inOut' }, '+=0.35')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut', onStart: done }, '-=0.35')
    .from('.card', { y: '40vh', rotate: 0, opacity: 0, duration: 1.5, stagger: 0.08, ease: 'expo.out' }, '-=0.6')
    .from('.hero__first .ch', { yPercent: 120, opacity: 0, rotate: 8, duration: 1.3, stagger: 0.06, ease: 'expo.out' }, '-=1.3')
    .from('.hero__last, .hero__meta > *, .stamp, .sticker--hola, .hero__scroll, .nav', { y: 24, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out' }, '-=0.9')
    .add(() => $('.loader').remove());
  gsap.set('.loader', { clipPath: 'inset(0 0 0% 0)' });

  /* hero: cards follow the pointer and drift apart as you scroll */
  const cards = $$('.card');
  addEventListener('pointermove', (e) => {
    const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
    cards.forEach((c) => gsap.to(c, { x: dx * 40 * c.dataset.depth, y: dy * 30 * c.dataset.depth, duration: 1.2, ease: 'power3.out', overwrite: 'auto' }));
  });
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.card--l', { yPercent: -30, rotate: -18 }, 0)
    .to('.card--r', { yPercent: -45, rotate: 16 }, 0)
    .to('.card--c', { yPercent: -12, scale: 0.9 }, 0)
    .to('.hero__first', { yPercent: 40, letterSpacing: '0.04em', opacity: 0.2 }, 0)
    .to('.stamp', { rotate: 120 }, 0);

  /* about: words light up as you read */
  ScrollTrigger.create({ trigger: '.about__big', start: 'top 80%', end: 'bottom 40%', scrub: true,
    onUpdate: (s) => { const w = $$('.about__big .w'), k = Math.round(s.progress * w.length); w.forEach((x, i) => (x.style.opacity = i < k ? 1 : 0.14)); } });
  $$('.reveal-clip').forEach((f) => {
    gsap.fromTo(f, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 85%' } });
    gsap.fromTo($('img', f), { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.fact', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.about__facts', start: 'top 80%' } });

  /* platforms rise like cards being dealt */
  gsap.from('.plat', { y: 120, rotate: (i) => [-6, 4, -3][i], opacity: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.where__cards', start: 'top 85%' } });

  /* the reel: a pinned horizontal film strip on desktop */
  const pin = $('.work__pin');
  if (desk) {
    const dist = () => track.scrollWidth - innerWidth;
    const st = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => { const x = s.progress * dist() + innerWidth * 0.4; let on = WORK[0].k; $$('.chap').forEach((c) => { if (c.offsetLeft < x) on = c.id.slice(2); }); $$('.work__tabs button').forEach((b) => b.classList.toggle('is-on', b.dataset.k === on)); } } });
    $$('.clip').forEach((c) => gsap.fromTo(c, { rotate: 4, y: 60 }, { rotate: 0, y: 0, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: st, start: 'left right', end: 'left 55%', scrub: true } }));
    $$('.chap__label h3').forEach((h) => gsap.from(h, { y: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: h, containerAnimation: st, start: 'left right', end: 'left 60%', scrub: true } }));
    $$('.work__tabs button').forEach((b) => b.addEventListener('click', () => {
      const c = $('#w-' + b.dataset.k), s = st.scrollTrigger, p = Math.min(1, (c.offsetLeft - 40) / dist());
      const y = s.start + (s.end - s.start) * Math.max(0, p);
      lenis ? lenis.scrollTo(y, { duration: 1.6 }) : scrollTo({ top: y, behavior: 'smooth' });
    }));
  } else {
    $$('.work__tabs button').forEach((b) => b.addEventListener('click', () => { const c = $('#w-' + b.dataset.k); lenis ? lenis.scrollTo(c, { offset: -80 }) : c.scrollIntoView({ behavior: 'smooth' }); }));
    $$('.chap').forEach((c) => gsap.from($$('.clip', c), { y: 80, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 85%' } }));
  }

  /* marquee leans with scroll speed */
  ScrollTrigger.create({ trigger: '.brands', start: 'top bottom', end: 'bottom top', onUpdate: (s) => gsap.to('.marq', { skewX: gsap.utils.clamp(-12, 12, s.getVelocity() / -250), duration: 0.4, overwrite: true }) });

  /* photos: columns travel at different speeds */
  $$('.photos__col').forEach((c, i) => gsap.fromTo(c, { y: [60, 180, 100][i] }, { y: [-60, -160, -40][i], ease: 'none', scrollTrigger: { trigger: '.photos__cols', start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.ph').forEach((p) => gsap.from(p, { scale: 0.86, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 92%' } }));

  /* kit tags drop in and settle */
  gsap.from('.kit__tags li', { y: -140, rotate: () => gsap.utils.random(-25, 25), opacity: 0, stagger: 0.07, duration: 1.1, ease: 'bounce.out', scrollTrigger: { trigger: '.kit__tags', start: 'top 80%' } });

  /* contact: the big line slides in, the signature writes itself */
  gsap.from('.contact__big > *', { xPercent: (i) => (i ? 30 : -30), opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.contact__big', start: 'top 85%' } });
  gsap.fromTo('.sticker--sign', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.contact', start: 'top 50%' } });

  /* headings rise from a mask */
  gsap.from('.offer__list li', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.offer__list', start: 'top 85%' } });
  $$('.h2, .work__title').forEach((h) => gsap.from(h, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  addEventListener('load', () => ScrollTrigger.refresh());
})();
