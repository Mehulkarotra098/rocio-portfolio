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
      <div class="chap__clips">${c.v.map((id) => `<button class="clip" type="button" aria-label="Video de ${c.es}: tocá para el sonido"><span class="clip__load">Rocío</span><video muted loop playsinline preload="none" data-src="${B}video/${id}.mp4"></video><span class="clip__snd"><i></i><span data-en="Sound">Sonido</span></span></button>`).join('')}${(c.stills || []).map((s) => `<div class="clip clip--still is-ready"><img src="${B}${s}" alt="Contenido de ${c.es}" loading="lazy"></div>`).join('')}</div>`;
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
  $$('button.clip').forEach((c) => c.addEventListener('click', () => {
    const v = $('video', c), on = !c.classList.contains('is-sound');
    $$('.clip.is-sound').forEach((o) => { o.classList.remove('is-sound'); $('video', o).muted = true; });
    if (on) { if (!v.src) v.src = v.dataset.src; v.muted = false; v.currentTime = 0; v.play().catch(() => {}); c.classList.add('is-sound'); }
  }));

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
      cur.classList.toggle('is-big', !!c); $('span', cur).textContent = c ? (lang === 'en' ? 'Sound' : 'Sonido') : '';
      cur.style.background = !c && a ? 'var(--rec)' : '';
    });
  } else cur.remove();

  const done = () => document.body.classList.remove('is-loading');
  if (!window.gsap || still) { $('.loader').remove(); done(); $$('.about__big .w').forEach((w) => (w.style.opacity = 1)); return; }

  /* ---------- motion ---------- */
  gsap.registerPlugin(ScrollTrigger);
  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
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
    const st = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => { const x = s.progress * dist() + innerWidth * 0.4; let on = WORK[0].k; $$('.chap').forEach((c) => { if (c.offsetLeft < x) on = c.id.slice(2); }); $$('.work__tabs button').forEach((b) => b.classList.toggle('is-on', b.dataset.k === on)); } } });
    $$('.clip').forEach((c) => gsap.fromTo(c, { rotate: 4, y: 60 }, { rotate: 0, y: 0, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: st, start: 'left right', end: 'left 55%', scrub: true } }));
    $$('.chap__label h3').forEach((h) => gsap.from(h, { xPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: h, containerAnimation: st, start: 'left right', end: 'left 60%', scrub: true } }));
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
  $$('.h2, .work__title').forEach((h) => gsap.from(h, { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } }));
  addEventListener('load', () => ScrollTrigger.refresh());
})();
