/* Rocío Ramírez, v2: phone first.
   Story player (hero), TikTok-style feed (work), photo deck / table, physics kit, scroll motion. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const M = window.MEDIA, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desk = () => innerWidth >= 1024;
  const touch = matchMedia('(hover: none)').matches;
  let lang = 'es', lenis = null;
  const t = (es, en) => (lang === 'en' ? en : es);
  const ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l7 7-7 7v-4c-6 0-9 2-11 6 1-6 4-10 11-11V4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  };
  const avatar = `url("${M.img(window.AVATAR)}")`;
  $$('.nav__av, .story__av').forEach((e) => (e.style.backgroundImage = avatar));
  $$('img[data-p]').forEach((i) => { i.src = M.img(i.dataset.p); i.loading = 'lazy'; i.decoding = 'async'; });

  /* =========================================================
     1. STORY PLAYER (hero)
     Photos 5 s; videos play to their end, up to 8 s. Tap right: next. Tap left: back.
     Hold: pause. Sound button: unmute videos. Pauses off screen and in hidden tabs.
     ========================================================= */
  const story = (() => {
    const root = $('.story'), wrap = $('.story__slides'), bars = $('.story__bars'), cap = $('.story__cap'), snd = $('.story__snd');
    const PHOTO = 5000, VMAX = 8000;
    let i = 0, t0 = 0, elapsed = 0, dur = PHOTO, paused = false, held = false, visible = true, sound = false, raf = 0;
    const slides = STORY.map((s, k) => {
      const el = document.createElement('div'); el.className = 'story__slide';
      if (s.v) el.innerHTML = `<video muted playsinline preload="${k < 2 ? 'auto' : 'none'}" ${M.poster(s.v) ? `poster="${M.poster(s.v)}"` : ''} data-src="${M.vid(s.v)}"></video>`;
      else el.innerHTML = `<img src="${M.img(s.p)}" alt="" ${k ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`;
      wrap.appendChild(el);
      const b = document.createElement('span'); b.innerHTML = '<i></i>'; bars.appendChild(b);
      return { el, s, bar: $('i', b), v: $('video', el) };
    });
    const load = (k) => { const x = slides[(k + slides.length) % slides.length]; if (x && x.v && !x.v.src) { x.v.src = x.v.dataset.src; x.v.load(); } };
    function show(k) {
      const prev = slides[i]; if (prev.v) prev.v.pause();
      i = (k + slides.length) % slides.length;
      const cur = slides[i];
      slides.forEach((x, n) => { x.el.classList.toggle('is-on', n === i); x.bar.style.transform = `scaleX(${n < i ? 1 : 0})`; });
      cap.textContent = t(cur.s.es, cur.s.en);
      elapsed = 0; t0 = performance.now(); dur = PHOTO;
      snd.hidden = !cur.v;
      if (cur.v) {
        load(i); cur.v.currentTime = 0; cur.v.muted = !sound;
        const setDur = () => { dur = Math.min(VMAX, (cur.v.duration || 8) * 1000); };
        cur.v.duration ? setDur() : cur.v.addEventListener('loadedmetadata', setDur, { once: true });
        if (!paused && visible) cur.v.play().catch(() => {});
      }
      load(i + 1);
    }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      if (paused || held || !visible) { t0 = now - elapsed; return; }
      const cur = slides[i];
      // a video that is still buffering holds the clock, so the bar never runs ahead of the picture
      if (cur.v && (cur.v.readyState < 3 || cur.v.paused)) { if (cur.v.paused && cur.v.readyState >= 2) cur.v.play().catch(() => {}); t0 = now - elapsed; return; }
      elapsed = now - t0;
      cur.bar.style.transform = `scaleX(${Math.min(1, elapsed / dur)})`;
      if (elapsed >= dur) show(i + 1);
    }
    function hold(on) {
      held = on; root.classList.toggle('is-held', on);
      const v = slides[i].v; if (v) on ? v.pause() : visible && v.play().catch(() => {});
    }
    // tap zones: a short press moves, a long press pauses
    let downAt = 0, timer = 0;
    $$('.story__nav').forEach((b) => {
      b.addEventListener('pointerdown', () => { downAt = performance.now(); timer = setTimeout(() => hold(true), 220); });
      const end = (go) => () => { clearTimeout(timer); const long = performance.now() - downAt > 220; if (held) hold(false); else if (!long && go) show(i + go); };
      b.addEventListener('pointerup', end(b.classList.contains('story__nav--next') ? 1 : -1));
      b.addEventListener('pointerleave', () => { clearTimeout(timer); if (held) hold(false); });
      b.addEventListener('pointercancel', () => { clearTimeout(timer); if (held) hold(false); });
      b.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') show(i + 1); else if (e.key === 'ArrowLeft') show(i - 1);
      else if (e.key === ' ') { e.preventDefault(); paused = !paused; const v = slides[i].v; if (v) paused ? v.pause() : v.play().catch(() => {}); }
    });
    root.tabIndex = 0;
    snd.addEventListener('click', () => {
      sound = !sound; snd.classList.toggle('is-on', sound); snd.setAttribute('aria-label', sound ? t('Silenciar', 'Mute') : t('Activar sonido', 'Turn sound on'));
      const v = slides[i].v; if (v) { v.muted = !sound; v.play().catch(() => {}); }
    });
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting; const v = slides[i].v;
      if (v) visible ? v.play().catch(() => {}) : v.pause();
    }, { threshold: 0.25 }).observe(root);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
    return { start() { show(0); if (!still) raf = requestAnimationFrame(frame); }, relabel() { cap.textContent = t(slides[i].s.es, slides[i].s.en); }, muteForFeed() { if (sound) snd.click(); } };
  })();

  /* =========================================================
     2. THE FEED (work)
     Only the reel on screen plays; the next one is loaded early. Tap: pause. Double tap: like.
     Sound follows you from reel to reel. Category chips jump. Desktop: side panel + thumbnails.
     ========================================================= */
  const feed = (() => {
    const box = $('.feed'), cats = $('.cats'), thumbs = $('.feed__thumbs');
    const items = WORK.flatMap((c) => c.v.map((id) => ({ id, c })));
    let sound = false, active = -1;
    WORK.forEach((c) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.k = c.k; b.dataset.en = c.en; b.textContent = c.es;
      b.addEventListener('click', () => go(items.findIndex((x) => x.c.k === c.k), true));
      cats.appendChild(b);
    });
    items.forEach((it, n) => {
      const r = document.createElement('article'); r.className = 'reel'; r.dataset.n = n;
      const p = M.poster(it.id);
      r.innerHTML = `<span class="reel__load">Rocío</span>
        <video muted loop playsinline preload="none" ${p ? `poster="${p}"` : ''} data-src="${M.vid(it.id)}"></video>
        <div class="reel__info"><p class="reel__user"><i></i>rochyailen</p><p class="reel__cat" data-en="${it.c.en}">${it.c.es}</p>
          <p class="reel__brands">${it.c.brands.slice(0, 4).map((b) => `<span>${b}</span>`).join('')}</p>
          <p class="reel__music"><span data-en="original sound, rochyailen">sonido original, rochyailen</span></p></div>
        <div class="reel__rail">
          <button class="reel__btn reel__btn--like" type="button" aria-label="Me gusta" aria-pressed="false">${ICON.heart}</button>
          <button class="reel__btn reel__btn--snd" type="button" aria-label="Activar sonido"><i></i></button>
          <button class="reel__btn reel__btn--share" type="button" aria-label="Compartir este portfolio">${ICON.share}</button>
        </div>
        <div class="reel__bar"><i></i></div>`;
      $('.reel__user i', r).style.backgroundImage = avatar;
      box.appendChild(r);
      it.el = r; it.v = $('video', r); it.bar = $('.reel__bar i', r);
      it.v.addEventListener('loadeddata', () => r.classList.add('is-ready'), { once: true });
      if (thumbs) {
        const tb = document.createElement('button'); tb.type = 'button'; tb.setAttribute('aria-label', `${it.c.es}, video ${n + 1}`);
        tb.innerHTML = p ? `<img src="${p}" alt="" loading="lazy">` : `<video muted playsinline preload="metadata" src="${M.vid(it.id)}#t=0.5"></video>`;
        tb.addEventListener('click', () => go(n, true));
        thumbs.appendChild(tb); it.thumb = tb;
      }
    });
    const load = (n) => { const it = items[n]; if (it && !it.v.src) { it.v.src = it.v.dataset.src; it.v.preload = 'auto'; } };
    function activate(n) {
      if (n === active || n < 0) return;
      const prev = items[active]; if (prev) prev.v.pause();
      active = n; const it = items[n];
      load(n); load(n + 1);
      it.v.muted = !sound; it.v.currentTime = 0; it.v.play().catch(() => {});
      $$('.cats button').forEach((b) => b.classList.toggle('is-on', b.dataset.k === it.c.k));
      const on = $('.cats .is-on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still ? 'auto' : 'smooth' });
      $('.feed__n').textContent = `${String(n + 1).padStart(2, '0')} / ${items.length}`;
      $('.feed__cat').textContent = t(it.c.es, it.c.en);
      $('.feed__brands').innerHTML = it.c.brands.map((b) => `<li>${b}</li>`).join('');
      items.forEach((x) => x.thumb && x.thumb.classList.toggle('is-on', x === it));
      if (it.thumb && desk()) it.thumb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      $$('.reel__btn--snd').forEach((b) => b.classList.toggle('is-on', sound));
    }
    function go(n, bring) {
      if (n < 0 || n >= items.length) return;
      if (bring) bringIntoView();
      box.scrollTo({ top: items[n].el.offsetTop, behavior: still ? 'auto' : 'smooth' });
    }
    function bringIntoView() {
      const r = box.getBoundingClientRect();
      if (Math.abs(r.top - (desk() ? (innerHeight - r.height) / 2 : 0)) < 4) return;
      const y = scrollY + r.top - (desk() ? (innerHeight - r.height) / 2 : 0);
      lenis ? lenis.scrollTo(y, { duration: 1 }) : scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' });
    }
    // which reel is on screen
    let inView = false;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && inView) activate(+e.target.dataset.n); }), { root: box, threshold: 0.6 });
    items.forEach((it) => io.observe(it.el));
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      const it = items[active];
      if (inView) { if (active < 0) activate(Math.round(box.scrollTop / box.clientHeight)); else it.v.play().catch(() => {}); story.muteForFeed(); }
      else if (it) it.v.pause();
    }, { threshold: 0.35 }).observe(box);
    // progress bars
    (function tick() { const it = items[active]; if (it && it.v.duration) it.bar.style.transform = `scaleX(${it.v.currentTime / it.v.duration})`; requestAnimationFrame(tick); })();
    // tap to pause, double tap to like (with a heart where you tapped)
    let lastTap = 0, tapTimer = 0;
    box.addEventListener('click', (e) => {
      const r = e.target.closest('.reel'); if (!r || e.target.closest('.reel__rail')) return;
      const it = items[+r.dataset.n], now = performance.now();
      if (now - lastTap < 280) {
        clearTimeout(tapTimer); lastTap = 0;
        like(it, true);
        const h = document.createElement('span'); h.className = 'reel__heart'; h.innerHTML = ICON.heart.replace('fill="none"', 'fill="currentColor"');
        const b = r.getBoundingClientRect(); h.style.left = e.clientX - b.left + 'px'; h.style.top = e.clientY - b.top + 'px';
        r.appendChild(h); setTimeout(() => h.remove(), 950);
        return;
      }
      lastTap = now;
      tapTimer = setTimeout(() => { it.v.paused ? it.v.play().catch(() => {}) : it.v.pause(); r.classList.toggle('is-paused', it.v.paused); }, 280);
    });
    function like(it, on) {
      const b = $('.reel__btn--like', it.el), v = on ?? b.getAttribute('aria-pressed') !== 'true';
      b.classList.toggle('is-on', v); b.setAttribute('aria-pressed', v);
    }
    box.addEventListener('click', (e) => {
      const b = e.target.closest('.reel__btn'); if (!b) return;
      const it = items[+b.closest('.reel').dataset.n];
      if (b.classList.contains('reel__btn--like')) like(it);
      if (b.classList.contains('reel__btn--snd')) { sound = !sound; it.v.muted = !sound; if (it.v.paused) it.v.play().catch(() => {}); $$('.reel__btn--snd').forEach((x) => { x.classList.toggle('is-on', sound); x.setAttribute('aria-label', sound ? t('Silenciar', 'Mute') : t('Activar sonido', 'Turn sound on')); }); }
      if (b.classList.contains('reel__btn--share')) {
        const url = location.href.split('#')[0] + '#feed';
        if (navigator.share) navigator.share({ title: 'Rocío Ramírez, UGC', url }).catch(() => {});
        else navigator.clipboard?.writeText(url).then(() => toast(t('Link copiado', 'Link copied')));
      }
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); go(active + 1); }
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(active - 1); }
      else if (e.key.toLowerCase() === 'm') $('.reel__btn--snd', items[active].el).click();
    });
    // on phones, settle the page so the feed fills the screen when you stop near it
    if (touch) {
      let st = 0;
      addEventListener('scroll', () => {
        clearTimeout(st);
        st = setTimeout(() => { const r = box.getBoundingClientRect(); if (Math.abs(r.top) > 6 && Math.abs(r.top) < innerHeight * 0.3) scrollTo({ top: scrollY + r.top, behavior: 'smooth' }); }, 140);
      }, { passive: true });
    }
    return { relabel() { const it = items[active]; if (it) $('.feed__cat').textContent = t(it.c.es, it.c.en); } };
  })();

  function toast(msg) {
    const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; document.body.appendChild(d);
    requestAnimationFrame(() => d.classList.add('is-on')); setTimeout(() => { d.classList.remove('is-on'); setTimeout(() => d.remove(), 400); }, 1600);
  }

  /* =========================================================
     3. BRANDS MARQUEE
     ========================================================= */
  const allBrands = [...new Set(WORK.flatMap((c) => c.brands))];
  const row = (l) => l.map((b) => `<span>${b}</span><b></b>`).join('');
  const [r1, r2] = $$('.marq__row');
  r1.innerHTML = row(allBrands) + row(allBrands);
  const back = [...allBrands].reverse(); r2.innerHTML = row(back) + row(back);

  /* =========================================================
     4. PHOTOS: a deck you flick through on phones, prints you move around a table on desktop
     ========================================================= */
  const photos = (() => {
    const table = $('.table'), count = $('.photos__count'), N = PHOTOS.length;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const prints = PHOTOS.map((id, n) => {
      const f = document.createElement('figure'); f.className = 'print';
      f.innerHTML = `<img src="${M.img(id)}" alt="${t('Foto de contenido de Rocío', 'Content photo by Rocío')} ${n + 1}" loading="lazy" decoding="async" draggable="false"><figcaption>${String(n + 1).padStart(2, '0')} / ${N}</figcaption>`;
      table.appendChild(f);
      return { f, x: 0, y: 0, r: 0 };
    });
    let mode = '', order = prints.slice(), z = 10, seen = 1;
    const put = (p, ms = 0) => { p.f.style.transition = ms ? `transform ${ms}ms cubic-bezier(.22,1,.36,1)` : 'none'; p.f.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`; };
    function layout() {
      const m = desk() ? 'table' : 'deck';
      if (m === mode) return; mode = m;
      if (mode === 'deck') {
        order.forEach((p, k) => { p.x = 0; p.y = 0; p.r = k === order.length - 1 ? 0 : rnd(-7, 7); p.f.style.zIndex = k + 1; put(p); });
        count.textContent = `1 / ${N}`;
      } else {
        // scatter across the table in a loose grid so every print shows
        const W = table.clientWidth, H = table.clientHeight, cols = Math.max(4, Math.floor(W / 230)), rows = Math.ceil(N / cols);
        prints.forEach((p, k) => {
          const c = k % cols, r = Math.floor(k / cols);
          p.x = ((c + 0.5) / cols - 0.5) * (W - 240) + rnd(-24, 24);
          p.y = ((r + 0.5) / rows - 0.5) * (H - 330) + rnd(-20, 20);
          p.r = rnd(-12, 12); p.f.style.zIndex = k + 1; put(p);
        });
        count.textContent = '';
      }
    }
    layout(); addEventListener('resize', () => { mode = ''; layout(); });
    // dragging (pointer events; a flick on phones, a free drag with a little inertia on desktop)
    prints.forEach((p) => {
      let sx = 0, sy = 0, ox = 0, oy = 0, vx = 0, lastX = 0, lastT = 0, on = false;
      p.f.addEventListener('pointerdown', (e) => {
        if (mode === 'deck' && p !== order[order.length - 1]) return;
        on = true; p.f.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = p.x; oy = p.y; lastX = e.clientX; lastT = performance.now(); vx = 0;
        if (mode === 'table') p.f.style.zIndex = ++z;
        p.f.classList.add('is-drag');
      });
      p.f.addEventListener('pointermove', (e) => {
        if (!on) return;
        const now = performance.now(); vx = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
        p.x = ox + e.clientX - sx; p.y = oy + e.clientY - sy;
        p.r = mode === 'deck' ? (p.x / 14) : p.r + vx * 0.6;
        put(p);
      });
      const up = () => {
        if (!on) return; on = false; p.f.classList.remove('is-drag');
        if (mode === 'deck') {
          if (Math.abs(p.x) > 90 || Math.abs(vx) > 0.6) {
            const dir = Math.sign(p.x || vx); p.x = dir * innerWidth * 1.2; p.r = dir * 30; put(p, 380);
            setTimeout(() => {
              order.pop(); order.unshift(p);
              order.forEach((q, k) => (q.f.style.zIndex = k + 1));
              p.x = 0; p.y = 0; p.r = (Math.random() - 0.5) * 14; put(p);
              const top = order[order.length - 1]; top.r = 0; put(top, 300);
              seen = (seen % N) + 1; count.textContent = `${seen} / ${N}`;
              if (navigator.vibrate) navigator.vibrate(8);
            }, 380);
          } else { p.x = 0; p.y = 0; p.r = 0; put(p, 450); }
        } else {
          p.x += vx * 120; p.r = Math.max(-18, Math.min(18, p.r)); put(p, 600);
        }
      };
      p.f.addEventListener('pointerup', up); p.f.addEventListener('pointercancel', up);
    });
    return { enter() { if (!window.gsap || still) return; gsap.from($$('.print'), { y: -120, scale: 1.25, opacity: 0, duration: 1.1, stagger: 0.05, ease: 'expo.out', clearProps: 'opacity,scale' }); } };
  })();

  /* =========================================================
     5. KIT: tags with real physics. Drag them; on phones, tilt to slide them.
     ========================================================= */
  const kit = (() => {
    const box = $('.kit__box'), tags = $$('.kit__tags li'), btn = $('.kit__tilt');
    if (!window.Matter || still) return { start() {} };
    const { Engine, Bodies, Composite, Body, Constraint, Runner } = Matter;
    let engine, runner, bodies = [], walls = [], started = false, W = 0, H = 0;
    function walls_() {
      W = box.clientWidth; H = box.clientHeight;
      if (walls.length) Composite.remove(engine.world, walls);
      const T = 200;
      walls = [Bodies.rectangle(W / 2, H + T / 2, W * 3, T, { isStatic: true }), Bodies.rectangle(-T / 2, H / 2 - 400, T, H * 3, { isStatic: true }), Bodies.rectangle(W + T / 2, H / 2 - 400, T, H * 3, { isStatic: true })];
      Composite.add(engine.world, walls);
    }
    function start() {
      if (started) return; started = true;
      engine = Engine.create(); engine.gravity.y = 1;
      box.classList.add('is-physics');
      walls_();
      bodies = tags.map((el, k) => {
        const w = el.offsetWidth, h = el.offsetHeight;
        const b = Bodies.rectangle(40 + Math.random() * (W - 80), -60 - k * 70, w, h, { chamfer: { radius: h / 2 - 1 }, restitution: 0.35, friction: 0.4, angle: (Math.random() - 0.5) * 0.8 });
        b.el = el; b.w = w; b.h = h; return b;
      });
      Composite.add(engine.world, bodies);
      runner = Runner.create(); Runner.run(runner, engine);
      (function sync() { bodies.forEach((b) => (b.el.style.transform = `translate(${b.position.x - b.w / 2}px, ${b.position.y - b.h / 2}px) rotate(${b.angle}rad)`)); requestAnimationFrame(sync); })();
      // drag a tag: a spring between the finger and the tag
      bodies.forEach((b) => {
        let c = null;
        const at = (e) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
        b.el.addEventListener('pointerdown', (e) => {
          b.el.setPointerCapture(e.pointerId); const p = at(e);
          c = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: 0.12, damping: 0.08, length: 0 });
          Composite.add(engine.world, c);
        });
        b.el.addEventListener('pointermove', (e) => { if (c) c.pointA = at(e); });
        const up = () => { if (c) { Composite.remove(engine.world, c); c = null; } };
        b.el.addEventListener('pointerup', up); b.el.addEventListener('pointercancel', up);
      });
      // tilt
      const tilt = (e) => { if (e.gamma == null) return; engine.gravity.x = Math.max(-1, Math.min(1, e.gamma / 35)); engine.gravity.y = Math.max(0.25, Math.min(1, (e.beta ?? 60) / 60)); };
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        btn.hidden = false;
        btn.addEventListener('click', () => DeviceOrientationEvent.requestPermission().then((s) => { if (s === 'granted') { addEventListener('deviceorientation', tilt); btn.hidden = true; } }).catch(() => {}));
      } else addEventListener('deviceorientation', tilt);
      addEventListener('resize', () => { walls_(); bodies.forEach((b) => Body.setPosition(b, { x: Math.min(W - 30, Math.max(30, b.position.x)), y: Math.min(b.position.y, H - 30) })); });
      new IntersectionObserver(([e]) => { e.isIntersecting ? Runner.run(runner, engine) : Runner.stop(runner); }).observe(box);
    }
    return { start };
  })();

  /* =========================================================
     6. LANGUAGE, EMAIL, CURSOR, DOCK, NAV
     ========================================================= */
  const big = $('[data-split]');
  const split = () => { big.innerHTML = big.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' '); };
  big.dataset.es = big.textContent.trim(); split();
  $$('[data-en]').forEach((e) => { if (!e.dataset.es) e.dataset.es = e.textContent; });
  $('.nav__lang').addEventListener('click', (ev) => {
    lang = lang === 'es' ? 'en' : 'es';
    document.documentElement.lang = lang === 'es' ? 'es' : 'en';
    $$('.nav__lang span').forEach((s, i) => s.classList.toggle('is-on', (i === 1) === (lang === 'en')));
    ev.currentTarget.setAttribute('aria-label', lang === 'es' ? 'Change language to English' : 'Cambiar el idioma a español');
    $$('[data-en]').forEach((e) => { e.textContent = lang === 'en' ? e.dataset.en : e.dataset.es; });
    split(); words(); story.relabel(); feed.relabel();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });
  const mail = $('.contact__mail');
  mail.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(mail.dataset.mail); } catch (e) { location.href = 'mailto:' + mail.dataset.mail; return; }
    const h = $('.contact__hint', mail); h.textContent = t('Copiado ✓', 'Copied ✓');
    setTimeout(() => { h.textContent = lang === 'en' ? h.dataset.en : h.dataset.es; }, 1800);
  });
  const cur = $('.cursor');
  if (!touch && cur) {
    let x = -100, y = -100, cx = x, cy = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; });
    (function loop() { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', (e) => {
      const s = e.target.closest('.story'), f = e.target.closest('.feed'), p = e.target.closest('.print'), k = e.target.closest('.kit__tags li');
      const label = s ? t('Tocá', 'Tap') : f ? 'Play' : p || k ? t('Arrastrá', 'Drag') : '';
      cur.classList.toggle('is-big', !!label); $('span', cur).textContent = label;
    });
  }
  // the phone nav hides while her Story is the screen; the dock appears after it and hides at the contact section
  const nav = $('.nav'), dock = $('.dock');
  let heroIn = true, contactIn = false, feedIn = false;
  // full-screen moments (her Story, the feed) get the whole screen on phones
  const chrome = () => { nav.classList.toggle('is-hidden', (heroIn || feedIn) && !desk()); dock.classList.toggle('is-hidden', heroIn || contactIn || feedIn); };
  new IntersectionObserver(([e]) => { feedIn = e.isIntersecting; chrome(); }, { threshold: 0.55 }).observe($('.feed'));
  new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; chrome(); }, { threshold: 0.15 }).observe($('.hero'));
  new IntersectionObserver(([e]) => { contactIn = e.isIntersecting; chrome(); }, { threshold: 0.1 }).observe($('.contact'));
  addEventListener('resize', chrome);

  // the about line lights up word by word as you read it
  let words = () => {};
  const done = () => { document.body.classList.remove('is-loading'); story.start(); };

  // kit and photo entrances without GSAP
  const once = (el, fn, th = 0.3) => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { fn(); o.disconnect(); } }, { threshold: th }).observe(el);
  once($('.kit__box'), () => kit.start(), 0.35);
  once($('.table'), () => photos.enter(), 0.2);

  if (!window.gsap || still) {
    document.body.classList.add('is-still'); $('.loader')?.remove(); done();
    $$('.about__big .w').forEach((w) => (w.style.opacity = 1));
    return;
  }

  /* =========================================================
     7. MOTION
     ========================================================= */
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !touch) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((tm) => lenis.raf(tm * 1000)); gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const target = a.getAttribute('href') === '#top' ? 0 : $(a.getAttribute('href')); if (target === null) return;
    e.preventDefault(); lenis ? lenis.scrollTo(target, { duration: 1.4 }) : (target === 0 ? scrollTo({ top: 0, behavior: 'smooth' }) : target.scrollIntoView({ behavior: 'smooth' }));
  }));

  // loader: the camera records for a moment, then the frame opens onto her Story
  const first = $('.hero__first');
  first.innerHTML = [...first.textContent].map((c) => `<span class="ch">${c}</span>`).join('');
  const t0 = performance.now(), clock = $('.loader__t');
  (function tick() { const ms = performance.now() - t0; clock.textContent = `00:00:${String(Math.floor(ms / 1000)).padStart(2, '0')}:${String(Math.floor((ms % 1000) / 41.7)).padStart(2, '0')}`; if (document.body.classList.contains('is-loading')) requestAnimationFrame(tick); })();
  gsap.set('.loader', { clipPath: 'inset(0 0 0% 0)' });
  gsap.timeline({ delay: 0.15 })
    .to('.loader__name span', { y: 0, duration: 0.8, stagger: 0.06, ease: 'expo.out' })
    .to('.loader__frame', { inset: '1.5vmin', duration: 0.8, ease: 'expo.inOut' }, '+=0.2')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut', onStart: done }, '-=0.3')
    .from('.story', { scale: desk() ? 0.85 : 1.08, opacity: 0, duration: 1.4, ease: 'expo.out' }, '-=0.6')
    .from('.hero__first .ch', { yPercent: 110, rotate: 6, opacity: 0, duration: 1.2, stagger: 0.06, ease: 'expo.out' }, '-=1.2')
    .from('.hero__hi, .hero__last, .hero__role, .hero__tags li, .stamp, .swipe', { y: 20, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out' }, '-=0.9')
    .add(() => $('.loader')?.remove());

  // hero: on desktop the phone tilts toward the pointer; on scroll the name drifts
  if (!touch) {
    const s = $('.story');
    addEventListener('pointermove', (e) => { if (!desk()) return; const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5; gsap.to(s, { rotateY: dx * 10, rotateX: -dy * 8, transformPerspective: 1200, duration: 1, ease: 'power3.out' }); });
  }
  gsap.to('.hero__first', { yPercent: desk() ? 30 : 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.stamp', { rotate: 200, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // about
  words = () => {
    const w = $$('.about__big .w');
    ScrollTrigger.getById('words')?.kill();
    ScrollTrigger.create({ id: 'words', trigger: '.about__big', start: 'top 82%', end: 'bottom 45%', scrub: true, onUpdate: (s) => { const k = Math.round(s.progress * w.length); w.forEach((x, i) => (x.style.opacity = i < k ? 1 : 0.13)); } });
  };
  words();
  $$('.arch').forEach((f, i) => {
    gsap.fromTo(f, { clipPath: 'inset(100% 0 0 0 round 200px 200px 18px 18px)' }, { clipPath: 'inset(0% 0 0 0 round 0px)', duration: 1.4, ease: 'expo.out', delay: i * 0.12, scrollTrigger: { trigger: '.about__row', start: 'top 85%' } });
    gsap.fromTo($('img', f), { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.fromTo('.about__sign', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.about__row', start: 'top 60%' } });
  $$('.fact b[data-count]').forEach((b) => {
    const n = +b.dataset.count, pre = b.dataset.pre || '', o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 88%' }, onUpdate: () => (b.textContent = pre + Math.round(o.v)) });
  });

  // audience: the cards are dealt
  gsap.from('.plat', { y: 90, rotate: (i) => [-7, 5, -4][i], opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.plats', start: 'top 88%' } });
  gsap.from('.aud__big > *', { yPercent: 60, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: '.aud__big', start: 'top 85%' } });

  // feed: the phone rises into place
  gsap.from('.work__title > *', { yPercent: 70, opacity: 0, stagger: 0.08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.work__title', start: 'top 85%' } });
  if (desk()) gsap.from('.feed', { y: 120, rotate: -4, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.work__stage', start: 'top 85%' } });

  // marquee leans with your scroll speed
  ScrollTrigger.create({ trigger: '.brands', start: 'top bottom', end: 'bottom top', onUpdate: (s) => gsap.to('.marq', { skewX: gsap.utils.clamp(-12, 12, s.getVelocity() / -250), duration: 0.4, overwrite: true }) });

  // contact
  gsap.from('.contact__big > *', { xPercent: (i) => (i ? 25 : -25), opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.contact__big', start: 'top 88%' } });
  gsap.fromTo('.contact__sign', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.contact__sign', start: 'top 90%' } });
  $$('.h2').forEach((h) => gsap.from(h, { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%' } }));
  addEventListener('load', () => ScrollTrigger.refresh());
})();
