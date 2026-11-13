/* Katha Pawale · animated portfolio
   loader, split text, reveals, scramble, counters, rotator, terminal, header + scrollspy, progress,
   cursor, magnetic buttons, network canvas, marquee, tilt, pipeline, GST run, horizontal work,
   timeline, constellation, copy. Everything respects prefers-reduced-motion. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const onVisible = (el, start, stop, threshold = 0.3) => new IntersectionObserver((en) => en.forEach((e) => (e.isIntersecting ? start() : stop())), { threshold }).observe(el);
  $('[data-year]').textContent = new Date().getFullYear();

  /* ── split text ── */
  const title = $('[data-split]');
  let ci = 0;
  $$('.line', title).forEach((line) => {
    const text = line.textContent; line.textContent = '';
    line.setAttribute('aria-hidden', 'true');
    text.split(' ').forEach((word, wi, arr) => {
      const w = document.createElement('span'); w.style.display = 'inline-block'; w.style.whiteSpace = 'nowrap';
      [...word].forEach((c) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.style.setProperty('--i', ci++); w.appendChild(s); });
      line.appendChild(w); if (wi < arr.length - 1) line.appendChild(document.createTextNode(' '));
    });
  });
  $$('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/); el.setAttribute('aria-label', el.textContent.trim()); el.textContent = '';
    words.forEach((w, i) => { const o = document.createElement('span'); o.className = 'wd'; o.setAttribute('aria-hidden', 'true'); const n = document.createElement('span'); n.textContent = w; o.style.setProperty('--i', i); o.appendChild(n); el.appendChild(o); if (i < words.length - 1) el.appendChild(document.createTextNode(' ')); });
  });

  /* ── smooth scrolling (Lenis); native scroll when reduced motion or the library is missing ── */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    document.documentElement.style.scrollBehavior = 'auto';
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  const goTo = (target) => { if (!target) return; if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : -70, duration: 1.4 }); else (target === 0 ? scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }) : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })); };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href');
    if (id === '#' ) return; e.preventDefault();
    goTo(id === '#top' ? 0 : $(id)); history.replaceState(null, '', id === '#top' ? location.pathname : id);
  });

  /* ── images fade in as they arrive (no lazy loading: everything is requested up front) ── */
  const imgs = $$('img');
  imgs.forEach((im) => { const done = () => im.classList.add('ld'); if (im.complete && im.naturalWidth) done(); else { im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); } });

  /* ── loader: progress follows real image + font loading ── */
  const loader = $('[data-loader]');
  const start = () => { document.body.classList.remove('loading'); document.body.classList.add('ready'); lenis?.start(); startCounters(); startTerm(); };
  if (reduce || sessionStorage.getItem('kp-seen')) { loader.classList.add('gone'); start(); }
  else {
    document.body.classList.add('loading'); lenis?.stop();
    const bar = $('[data-ld-bar]'), pct = $('[data-ld-pct]'), txt = $('[data-ld-text]');
    const msgs = ['booting portfolio', 'loading fonts', 'loading projects', 'connecting the automations', 'ready'];
    let fontsOk = false; (document.fonts?.ready || Promise.resolve()).then(() => (fontsOk = true));
    const t0 = performance.now(); let shown = 0;
    const tick = (t) => {
      const loaded = imgs.filter((im) => im.complete).length, real = (loaded + (fontsOk ? 1 : 0)) / (imgs.length + 1);
      const el = t - t0, target = el > 5000 ? 1 : Math.min(real, el / 1200);
      shown += (target - shown) * 0.12; if (target >= 1 && shown > 0.995) shown = 1;
      bar.style.width = shown * 100 + '%'; pct.textContent = Math.round(shown * 100); txt.textContent = msgs[Math.min(msgs.length - 1, Math.floor(shown * (msgs.length - 1)))];
      if (shown < 1) requestAnimationFrame(tick);
      else setTimeout(() => { loader.classList.add('done'); start(); try { sessionStorage.setItem('kp-seen', '1'); } catch {} setTimeout(() => loader.classList.add('gone'), 1000); }, 200);
    };
    requestAnimationFrame(tick);
  }

  /* ── reveal + scramble ── */
  const glyphs = '!<>-_\\/[]{}—=+*^?#01';
  const scramble = (el) => {
    const final = el.textContent; let f = 0; const total = 22;
    const step = () => { f++; el.textContent = [...final].map((c, i) => (c === ' ' || i < (f / total) * final.length ? c : glyphs[(Math.random() * glyphs.length) | 0])).join(''); if (f < total) requestAnimationFrame(step); else el.textContent = final; };
    step();
  };
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return; const el = en.target; el.classList.add('in'); io.unobserve(el);
    if (el.hasAttribute('data-scramble') && !reduce) scramble(el);
  }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  /* ── counters ── */
  function startCounters() {
    const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return; cio.unobserve(en.target);
      const el = en.target, target = Number(el.dataset.count), t0 = performance.now();
      if (reduce) { el.textContent = target; return; }
      const tick = (t) => { const p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(target * e); if (p < 1) requestAnimationFrame(tick); };
      setTimeout(() => requestAnimationFrame(tick), 1300);
    }), { threshold: 0.5 });
    $$('[data-count]').forEach((el) => cio.observe(el));
  }

  /* ── rotator ── */
  const rot = $('[data-rotate]');
  if (rot && !reduce) {
    const list = JSON.parse(rot.dataset.rotate), span = $('.rot-text', rot); let i = 0;
    setInterval(() => { i = (i + 1) % list.length; span.classList.remove('swap'); void span.offsetWidth; span.textContent = list[i]; span.classList.add('swap'); }, 3400);
  }

  /* ── terminal ── */
  function startTerm() {
    const term = $('[data-term]'); if (!term) return;
    const runs = [
      [['mu', '$ '], ['', 'run invoice-intake'], ['n'], ['k', '→ '], ['', 'trigger: email from supplier'], ['n'], ['k', '→ '], ['', 'AI read 9 fields · confidence '], ['ok', '0.94'], ['n'], ['k', '→ '], ['', 'gate: '], ['ok', 'auto-approved'], ['n'], ['ok', '✓ draft bill created · logged']],
      [['mu', '$ '], ['', 'run gst-reconcile --month'], ['n'], ['k', '→ '], ['', '412 lines fetched · 384 matched'], ['n'], ['k', '→ '], ['', 'mismatches: '], ['wn', '14 flagged'], ['n'], ['k', '→ '], ['', 'gate: '], ['wn', 'sent to accountant'], ['n'], ['ok', '✓ vendor list ready for review']],
      [['mu', '$ '], ['', 'run lead-mining'], ['n'], ['k', '→ '], ['', 'enriched 40 companies'], ['n'], ['k', '→ '], ['', 'scored · top 12 '], ['ok', '> 0.8'], ['n'], ['k', '→ '], ['', 'routed to owners'], ['n'], ['ok', '✓ CRM updated · logged']],
    ];
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    if (reduce) { term.innerHTML = runs[0].map(([c, t]) => (c === 'n' ? '\n' : `<span class="${c}">${esc(t)}</span>`)).join(''); return; }
    let r = 0, playing = false, timer = 0;
    const play = () => {
      const segs = runs[r]; let html = '', si = 0, ch = 0;
      const step = () => {
        if (!playing) return;
        if (si >= segs.length) { term.innerHTML = html + '<span class="cur"></span>'; r = (r + 1) % runs.length; timer = setTimeout(play, 2600); return; }
        const [c, t] = segs[si];
        if (c === 'n') { html += '\n'; si++; timer = setTimeout(step, 260); }
        else { ch++; const part = t.slice(0, ch); term.innerHTML = html + `<span class="${c}">${esc(part)}</span><span class="cur"></span>`; if (ch >= t.length) { html += `<span class="${c}">${esc(t)}</span>`; si++; ch = 0; } timer = setTimeout(step, c === 'mu' ? 10 : 22 + Math.random() * 30); }
      };
      step();
    };
    onVisible(term, () => { if (!playing) { playing = true; play(); } }, () => { playing = false; clearTimeout(timer); }, 0.2);
  }

  /* ── header: scrolled, hide on scroll down, scrollspy pill ── */
  const top = $('[data-top]'), nav = $('.nav'), pill = $('.nav-pill'), menu = $('[data-menu]');
  const navLinks = $$('.nav a:not(.nav-cta)');
  const movePill = (a) => { if (!a) { pill.style.opacity = 0; return; } pill.style.left = a.offsetLeft + 'px'; pill.style.width = a.offsetWidth + 'px'; pill.style.opacity = 1; };
  navLinks.forEach((a) => { a.addEventListener('mouseenter', () => movePill(a)); });
  nav.addEventListener('mouseleave', () => movePill($('.nav a.active')));
  const sections = navLinks.map((a) => $(a.getAttribute('href')));
  menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); document.body.style.overflow = open ? 'hidden' : ''; open ? lenis?.stop() : lenis?.start(); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; lenis?.start(); } });

  /* ── scroll-driven pieces share one rAF ── */
  const progress = $('[data-progress]');
  const portrait = $('[data-parallax]');
  const work = $('[data-hscroll]'), track = $('[data-hs-track]'), hsBar = $('[data-hs-bar]'), hsCount = $('[data-hs-count]');
  const tl = $('[data-timeline]'), tlFill = $('[data-tl-fill]'), rider = $('[data-tl-rider]'), tlItems = $$('.tl-item');
  let hsOn = false, hsDist = 0, lastY = scrollY;
  track.addEventListener('scroll', () => { if (hsOn) return; const max = track.scrollWidth - track.clientWidth, p = max > 0 ? track.scrollLeft / max : 0; hsBar.style.width = 11 + p * 89 + '%'; hsCount.textContent = String(1 + Math.round(p * (hsTotal - 1))).padStart(2, '0'); }, { passive: true });
  let hsTotal = $$('.card', track).length; $('[data-hs-total]').textContent = String(hsTotal).padStart(2, '0');
  // filter tabs: hide cards, recount, recompute the horizontal scroll length
  $$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const f = btn.dataset.filter; let k = 0;
    $$('.card', track).forEach((c) => { const show = f === 'all' || c.dataset.cat === f; c.classList.toggle('hide', !show); c.classList.remove('pop'); if (show && !reduce) { void c.offsetWidth; c.style.setProperty('--k', Math.min(k++, 6)); c.classList.add('pop'); } });
    $$('.group-label', track).forEach((g) => g.classList.toggle('hide', f !== 'all' && g.dataset.gl !== f));
    hsTotal = $$('.card:not(.hide)', track).length; $('[data-hs-total]').textContent = String(hsTotal).padStart(2, '0');
    track.scrollTo({ left: 0, behavior: 'auto' }); track.dispatchEvent(new Event('scroll'));
  }));
  // carousel: no scroll-jacking, the page height stays small. Arrows, drag, swipe, keyboard.
  const setupHS = () => { hsOn = false; work.classList.remove('hs-on'); work.style.height = ''; work.style.paddingBlock = ''; track.style.transform = ''; };
  const stepW = () => { const c = $('.card:not(.hide)', track); return c ? c.offsetWidth + 22 : 380; };
  const slide = (dir) => track.scrollBy({ left: dir * Math.max(stepW(), Math.floor(track.clientWidth / stepW()) * stepW()), behavior: reduce ? 'auto' : 'smooth' });
  $('[data-hs-prev]').addEventListener('click', () => slide(-1));
  $('[data-hs-next]').addEventListener('click', () => slide(1));
  track.tabIndex = 0; track.setAttribute('aria-label', 'Projects carousel. Use arrow keys to move.');
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); slide(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); slide(-1); } });
  const syncBtns = () => { const max = track.scrollWidth - track.clientWidth - 4; $('[data-hs-prev]').disabled = track.scrollLeft <= 4; $('[data-hs-next]').disabled = track.scrollLeft >= max; };
  track.addEventListener('scroll', syncBtns, { passive: true }); addEventListener('load', syncBtns); syncBtns();
  if (fine) { // drag with the mouse
    let down = false, sx = 0, sl = 0, moved = 0;
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('a, button, video')) return; down = true; moved = 0; sx = e.clientX; sl = track.scrollLeft; track.classList.add('dragging'); });
    addEventListener('pointermove', (e) => { if (!down) return; moved = Math.abs(e.clientX - sx); track.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('dragging'); });
    track.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  }
  /* ── build story: scroll position picks the step ── */
  const build = $('[data-build]'), stage = $('[data-stage]'), bsteps = $$('[data-bs]');
  const N = bsteps.length, layerAt = { 0: '.ly-notes', 2: '.ly-db', 3: '.ly-code', 4: '.ly-ai', 5: '.ly-test', 6: '.ly-deploy', 7: '.ly-run' };
  const urls = ['notes · current process', 'figma · wireframes', 'supabase · schema', 'localhost:3000', 'localhost:3000/automations', 'localhost:3000 · test run', 'vercel · preview build', 'your-product.com'];
  const codeLines = [['c', '// app/api/invoices/route.ts\n'], ['k', 'export async function '], ['', 'POST(req) {\n'], ['', '  const doc = '], ['k', 'await '], ['', 'extract(req)\n'], ['', '  const check = '], ['k', 'await '], ['', 'rules(doc)\n'], ['', '  '], ['k', 'if '], ['', '(check.ok) '], ['k', 'await '], ['', 'db.insert(doc)\n'], ['', '  '], ['k', 'return '], ['', 'Response.json({ '], ['s', 'status: "saved"'], ['', ' })\n}']];
  let bCur = -1, bTyping = 0, bDist = 0, bOn = false;
  const typeCode = () => {
    const pre = $('[data-code]', stage); clearInterval(bTyping); const full = codeLines.map(([c, t]) => `<span class="${c}">${t.replace(/</g, '&lt;')}</span>`);
    if (reduce) { pre.innerHTML = full.join(''); return; }
    let i = 0, ch = 0, html = '';
    bTyping = setInterval(() => { const [c, t] = codeLines[i]; ch += 2; pre.innerHTML = html + `<span class="${c}">${t.slice(0, ch).replace(/</g, '&lt;')}</span>`; if (ch >= t.length) { html += full[i]; i++; ch = 0; if (i >= codeLines.length) clearInterval(bTyping); } }, 28);
  };
  const setBuild = (k) => {
    if (k === bCur) return; bCur = k;
    for (let i = 0; i < N; i++) stage.classList.toggle('s-' + i, i <= k);
    Object.entries(layerAt).forEach(([i, sel]) => $(sel, stage).classList.toggle('on', Number(i) === k));
    bsteps.forEach((li, i) => { li.classList.toggle('on', i === k); li.classList.toggle('done', i < k); $('button', li)?.setAttribute('aria-current', i === k ? 'step' : 'false'); });
    const fl = $('[data-bsteps]'); if (fl) fl.style.setProperty('--p', k / (N - 1));
    const cap = $('.flow-cap'); if (cap) { $('[data-bs-title]').textContent = bsteps[k].dataset.t; $('[data-bs-cap]').textContent = bsteps[k].dataset.c; cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap'); }
    const u = $('[data-bs-url]', stage); u.textContent = urls[k]; $('[data-bs-lock]', stage).textContent = k === 7 ? '🔒' : '⌕';
    u.parentElement.classList.remove('flash'); void u.offsetWidth; u.parentElement.classList.add('flash');
    $('[data-bs-num]', stage).textContent = String(k + 1).padStart(2, '0');
    $$('[data-fill]', stage).forEach((b) => (b.textContent = k >= 3 ? b.dataset.fill : '—'));
    if (k === 3) typeCode(); else clearInterval(bTyping);
  };
  // autoplay while visible (no pinned scrolling): one step every STEP ms, pause on hover, click to jump
  const STEP = 3400, timerBar = $('[data-bs-timer]');
  let bTimer = 0, bVisible = false, bHover = false;
  const restartBar = () => { timerBar.style.transition = 'none'; timerBar.style.width = '0%'; void timerBar.offsetWidth; if (bVisible && !bHover && !reduce) { timerBar.style.transition = `width ${STEP}ms linear`; timerBar.style.width = '100%'; } };
  const loopBuild = () => { clearTimeout(bTimer); restartBar(); if (!bVisible || bHover || reduce) return; bTimer = setTimeout(() => { setBuild((bCur + 1) % N); loopBuild(); }, STEP); };
  const buildTick = () => {};
  bsteps.forEach((li, i) => li.addEventListener('click', () => { setBuild(i); loopBuild(); }));
  stage.addEventListener('mouseenter', () => { bHover = true; loopBuild(); }); stage.addEventListener('mouseleave', () => { bHover = false; loopBuild(); });
  if (reduce) { setBuild(N - 1); }
  else { setBuild(0); new IntersectionObserver((en) => en.forEach((e) => { const was = bVisible; bVisible = e.isIntersecting; if (bVisible && !was) loopBuild(); if (!bVisible) clearTimeout(bTimer); }), { threshold: 0.4 }).observe(stage); }

  const onScroll = () => {
    buildTick();
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    top.classList.toggle('scrolled', y > 30);
    if (!nav.classList.contains('open')) top.classList.toggle('hidden', y > lastY + 4 && y > 500);
    if (y < lastY - 4) top.classList.remove('hidden');
    lastY = y;
    // scrollspy
    let cur = null; sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = navLinks[i]; });
    navLinks.forEach((a) => a.classList.toggle('active', a === cur));
    if (fine && !nav.matches(':hover')) movePill(cur);
    // portrait parallax
    if (portrait && !reduce) { const r = portrait.getBoundingClientRect(); portrait.style.translate = `0 ${(r.top + r.height / 2 - innerHeight / 2) * -0.08}px`; }
    // horizontal work
    if (hsOn) {
      const r = work.getBoundingClientRect(), p = clamp(-r.top / (hsDist || 1), 0, 1);
      track.style.transform = `translate3d(${-p * hsDist}px,0,0)`;
      hsBar.style.width = 11 + p * 89 + '%';
      hsCount.textContent = String(1 + Math.round(p * (hsTotal - 1))).padStart(2, '0');
    }
    // timeline
    if (tl) {
      const r = tl.getBoundingClientRect(), p = clamp((innerHeight * 0.6 - r.top) / r.height, 0, 1);
      tlFill.style.transform = `scaleY(${p})`;
      rider.style.top = p * 100 + '%';
      const lineY = r.top + p * r.height;
      tlItems.forEach((it) => { const n = $('.tl-node', it).getBoundingClientRect(); it.classList.toggle('lit', n.top < lineY); });
    }
  };
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  addEventListener('resize', () => { setupHS(); onScroll(); });
  addEventListener('load', () => { setupHS(); onScroll(); });
  setupHS(); onScroll();

  /* ── cursor + magnetic ── */
  if (fine && !reduce) {
    document.body.classList.add('has-pointer');
    const dot = $('.c-dot'), ring = $('.c-ring'); let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; }, { passive: true });
    const loop = () => { rx += (x - rx) * 0.18; ry += (y - ry) * 0.18; ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); }; loop();
    document.addEventListener('pointerover', (e) => { document.body.classList.toggle('cursor-hover', !!e.target.closest('a, button, .card, .sg')); });
    $$('.magnetic').forEach((m) => {
      m.addEventListener('pointermove', (e) => { const r = m.getBoundingClientRect(); m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
      m.addEventListener('pointerleave', () => { m.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)'; m.style.transform = ''; setTimeout(() => (m.style.transition = ''), 500); });
    });
    // hero 3D tilt
    const scene = $('[data-tilt-scene] .orbit');
    addEventListener('pointermove', (e) => { if (scrollY > innerHeight) return; const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5; scene.style.transform = `rotateY(${dx * 16}deg) rotateX(${-dy * 12}deg)`; }, { passive: true });
    // card spotlight + tilt
    $$('.card').forEach((c) => {
      c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height; c.style.setProperty('--mx', px * 100 + '%'); c.style.setProperty('--my', py * 100 + '%'); c.style.transform = `translateY(-8px) rotateX(${(0.5 - py) * 8}deg) rotateY(${(px - 0.5) * 10}deg)`; });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  /* ── marquee: speed follows scroll velocity ── */
  const mq = $('[data-marquee]');
  if (mq) {
    mq.innerHTML += mq.innerHTML; // duplicate for seamless loop
    if (!reduce) {
      let off = 0, vel = 0, prevY = scrollY, dir = 1;
      const loop = () => { const dy = scrollY - prevY; prevY = scrollY; if (dy) dir = dy > 0 ? 1 : -1; vel += (Math.abs(dy) * 0.25 - vel) * 0.1; off -= (0.6 + vel) * dir; const half = mq.scrollWidth / 2; if (off <= -half) off += half; if (off > 0) off -= half; mq.style.transform = `translate3d(${off}px,0,0)`; requestAnimationFrame(loop); };
      loop();
    }
  }

  /* ── network background ── */
  const canvas = $('#net');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d'); let w, h, nodes = [], packets = [], frame = 0, prevY = scrollY, mx = 0, my = 0, tx = 0, ty = 0, running = true;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const resize = () => { w = innerWidth; h = innerHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); const n = Math.min(46, Math.round((w * h) / 30000)); nodes = Array.from({ length: n }, () => { const z = 0.35 + Math.random() * 0.65; return { x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.18 * z, vy: (Math.random() - 0.5) * 0.18 * z, z, r: 0.9 + z * 1.6, ph: Math.random() * 6.28, c: Math.random() < 0.5 ? '124,58,237' : '59,130,246' }; }); packets = []; };
    resize(); addEventListener('resize', resize);
    addEventListener('scroll', () => { const dy = scrollY - prevY; prevY = scrollY; nodes.forEach((n) => { n.y -= dy * (0.06 + 0.2 * n.z); }); }, { passive: true });
    if (fine) addEventListener('pointermove', (e) => { tx = (e.clientX / w - 0.5) * 2; ty = (e.clientY / h - 0.5) * 2; }, { passive: true });
    const px = (n) => n.x + mx * 22 * n.z, py = (n) => n.y + my * 14 * n.z;
    const draw = () => {
      if (!running) return; frame++; ctx.clearRect(0, 0, w, h); mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      const link = clamp(w / 9, 100, 160), adj = nodes.map(() => []);
      for (const n of nodes) { n.x += n.vx; n.y += n.vy + Math.sin(frame * 0.01 + n.ph) * 0.05; if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20; if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20; }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], dx = px(a) - px(b), dy = py(a) - py(b), d2 = dx * dx + dy * dy, L = link * (0.6 + 0.4 * Math.min(a.z, b.z));
        if (d2 < L * L) { adj[i].push(j); adj[j].push(i); const o = (1 - Math.sqrt(d2) / L) * 0.2 * (0.5 + 0.5 * Math.min(a.z, b.z)); const g = ctx.createLinearGradient(px(a), py(a), px(b), py(b)); g.addColorStop(0, `rgba(${a.c},${o})`); g.addColorStop(1, `rgba(${b.c},${o})`); ctx.strokeStyle = g; ctx.lineWidth = 0.7 + Math.min(a.z, b.z) * 0.6; ctx.beginPath(); ctx.moveTo(px(a), py(a)); ctx.lineTo(px(b), py(b)); ctx.stroke(); }
      }
      for (const n of nodes) { const pulse = 0.7 + 0.3 * Math.sin(frame * 0.02 + n.ph); ctx.fillStyle = `rgba(${n.z > 0.75 ? '111,227,255' : n.c},${(0.35 + 0.4 * n.z) * pulse})`; ctx.beginPath(); ctx.arc(px(n), py(n), n.r, 0, 6.283); ctx.fill(); }
      if (packets.length < 7 && frame % 26 === 0) { const i = (Math.random() * nodes.length) | 0; if (adj[i].length) packets.push({ a: i, b: adj[i][(Math.random() * adj[i].length) | 0], t: 0, v: 0.006 + Math.random() * 0.008 }); }
      packets = packets.filter((k) => { k.t += k.v; if (k.t >= 1 || !adj[k.a].includes(k.b)) return false; const a = nodes[k.a], b = nodes[k.b], x = px(a) + (px(b) - px(a)) * k.t, y = py(a) + (py(b) - py(a)) * k.t; const g = ctx.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.35, 'rgba(111,227,255,.55)'); g.addColorStop(1, 'rgba(111,227,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.283); ctx.fill(); return true; });
      requestAnimationFrame(draw);
    };
    draw();
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) requestAnimationFrame(draw); });
  }

  /* ── method pipeline ── */
  const pipe = $('[data-pipe]');
  if (pipe) {
    const sts = $$('[data-st]', pipe), person = $('.person', pipe), packet = $('[data-packet]', pipe), fill = $('[data-fill]', pipe), log = $('[data-log]', pipe);
    const xs = [70, 243, 416, 590, 763, 930];
    const items = [
      { low: false, lines: ['Invoice 1042 arrives from a known supplier', 'Rules: PDF, within limit, no duplicate', 'AI: 9 fields read, matches the order (0.94)', 'Gate: confident, continue', 'Action: draft bill created in accounting', 'Logged · 14 seconds end to end'] },
      { low: true, lines: ['Invoice 1043 arrives from a new supplier', 'Rules: new supplier, extra checks', 'AI: amount is 3× the usual order (0.61)', 'Gate: unsure, sent to a person', 'Person approved with a note · action done', 'Logged with the approval trail'] },
    ];
    let idx = 0, step = 0, playing = false, t = 0;
    const addLog = (txt, cls) => { const li = document.createElement('li'); li.textContent = txt; if (cls) li.className = cls; log.appendChild(li); while (log.children.length > 5) log.removeChild(log.firstChild); };
    const place = (x, y) => { packet.setAttribute('cx', x); packet.setAttribute('cy', y); };
    const run = () => {
      if (!playing) return;
      const it = items[idx], detour = it.low && step === 3;
      sts.forEach((s, i) => { s.classList.toggle('on', i === step); s.classList.toggle('done', i < step); });
      person.classList.toggle('on', detour);
      fill.style.strokeDashoffset = String(860 * (1 - step / 5));
      if (detour) { place(xs[3], 110); setTimeout(() => place(672, 210), 500); } else place(xs[step], 110);
      addLog(it.lines[step], detour ? 'warn' : step === 5 ? 'ok' : '');
      step++;
      if (step > 5) { step = 0; idx = (idx + 1) % items.length; t = setTimeout(() => { log.innerHTML = ''; fill.style.strokeDashoffset = '860'; place(70, 110); sts.forEach((s) => s.classList.remove('on', 'done')); t = setTimeout(run, 700); }, 2400); }
      else t = setTimeout(run, detour ? 2300 : 1400);
    };
    if (reduce) { sts.forEach((s) => s.classList.add('done')); fill.style.strokeDashoffset = '0'; place(930, 110); items[1].lines.forEach((l, i) => addLog(l, i === 3 ? 'warn' : i === 5 ? 'ok' : '')); }
    else onVisible(pipe, () => { if (!playing) { playing = true; run(); } }, () => { playing = false; clearTimeout(t); });
  }

  /* ── featured GST run ── */
  const feat = $('[data-feature]');
  if (feat) {
    const steps = $$('[data-fs]', feat), bar = $('[data-fs-bar]', feat), grid = $('[data-match]', feat);
    const N = 72, cells = Array.from({ length: N }, () => grid.appendChild(document.createElement('i')));
    const bad = new Set([7, 19, 33, 46, 58]);
    let k = 0, on = false, ft = 0;
    const paint = (stage) => cells.forEach((c, i) => { c.className = stage >= 2 ? (stage >= 3 && bad.has(i) ? 'x' : 'm') : ''; if (stage === 2 && !reduce) { c.className = ''; setTimeout(() => (c.className = 'm'), i * 14); } });
    const go = () => {
      if (!on) return;
      steps.forEach((s, i) => { s.classList.toggle('on', i === k); s.classList.toggle('done', i < k); });
      bar.style.width = `${(Math.min(k, steps.length - 1) / (steps.length - 1)) * 100}%`;
      paint(k); k++;
      if (k > steps.length) { k = 0; ft = setTimeout(go, 1800); } else ft = setTimeout(go, k === steps.length ? 2600 : 1400);
    };
    if (reduce) { steps.forEach((s) => s.classList.add('done')); bar.style.width = '100%'; paint(4); }
    else onVisible(feat, () => { if (!on) { on = true; go(); } }, () => { on = false; clearTimeout(ft); });
  }

  /* ── constellation ── */
  const con = $('[data-constellation]');
  if (con) {
    const svg = $('[data-con-lines]', con), stars = $$('span', con), btns = $$('[data-group]');
    const NS = 'http://www.w3.org/2000/svg';
    const lines = stars.map((s) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', '50%'); l.setAttribute('y1', '50%'); l.setAttribute('x2', s.style.getPropertyValue('--x')); l.setAttribute('y2', s.style.getPropertyValue('--y')); l.dataset.g = s.dataset.g; svg.appendChild(l); return l; });
    const groups = ['ai', 'auto', 'app', 'data', 'host']; let gi = 0, auto = 0, hovering = false;
    const light = (g) => { con.classList.toggle('focus', !!g); stars.forEach((s) => s.classList.toggle('on', s.dataset.g === g)); lines.forEach((l) => l.classList.toggle('on', l.dataset.g === g)); btns.forEach((b) => b.classList.toggle('on', b.dataset.group === g)); };
    btns.forEach((b) => { const g = b.dataset.group; b.addEventListener('mouseenter', () => { hovering = true; light(g); }); b.addEventListener('focus', () => { hovering = true; light(g); }); b.addEventListener('click', () => light(g)); b.addEventListener('mouseleave', () => { hovering = false; }); b.addEventListener('blur', () => { hovering = false; }); });
    if (!reduce) onVisible(con, () => { if (!auto) auto = setInterval(() => { if (!hovering) { light(groups[gi]); gi = (gi + 1) % groups.length; } }, 2200); }, () => { clearInterval(auto); auto = 0; }, 0.2);
  }

  /* ── project media: preview on hover / in view, full video in a lightbox ── */
  const medias = $$('[data-video]');
  const ensureVideo = (m) => { let v = $('video', m); if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.setAttribute('aria-hidden', 'true'); v.src = m.dataset.video; m.insertBefore(v, $('.media-tag', m)); } return v; };
  const preview = (m, on) => { if (reduce) return; const v = ensureVideo(m); if (on) { v.play().then(() => m.classList.add('playing')).catch(() => {}); } else { m.classList.remove('playing'); v.pause(); } };
  medias.forEach((m) => {
    const card = m.closest('.card');
    if (fine) { card.addEventListener('mouseenter', () => preview(m, true)); card.addEventListener('mouseleave', () => preview(m, false)); }
    else new IntersectionObserver((en) => en.forEach((e) => preview(m, e.intersectionRatio > 0.7)), { threshold: [0, 0.7, 1] }).observe(m);
  });
  const lb = $('[data-lightbox]'), lbVideo = $('[data-lb-video]'), lbTitle = $('[data-lb-title]');
  $$('[data-play]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation(); const m = b.closest('[data-video]'); preview(m, false);
    lbVideo.src = m.dataset.video; lbVideo.poster = $('img', m).src; lbTitle.textContent = b.closest('.card').querySelector('h3').textContent + ' · intro';
    lb.showModal(); lenis?.stop(); lbVideo.currentTime = 0; lbVideo.play().catch(() => {});
  }));
  const closeLb = () => { lbVideo.pause(); lb.close(); };
  $('[data-lb-close]').addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  lb.addEventListener('close', () => { lbVideo.pause(); lenis?.start(); });
  // preload every intro video in the background once the page has loaded, so hover previews start instantly
  const preloadVideos = () => { let i = 0; const nextV = () => { const m = medias[i++]; if (!m) return; const v = ensureVideo(m); let fired = false; const go = () => { if (!fired) { fired = true; nextV(); } }; v.preload = 'auto'; v.addEventListener('canplaythrough', go, { once: true }); v.addEventListener('error', go, { once: true }); v.load(); setTimeout(go, 4000); }; nextV(); };
  if (document.readyState === 'complete') setTimeout(preloadVideos, 800); else addEventListener('load', () => setTimeout(preloadVideos, 800));

  /* ── copy email ── */
  $('[data-wa]')?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); window.open('https://wa.me/' + e.currentTarget.dataset.wa, '_blank', 'noopener'); });
  const copyBtn = $('[data-copy]');
  copyBtn?.addEventListener('click', async (e) => {
    e.preventDefault(); e.stopPropagation();
    try { await navigator.clipboard.writeText(copyBtn.dataset.copy); copyBtn.textContent = 'Copied'; copyBtn.classList.add('done'); setTimeout(() => { copyBtn.textContent = 'Copy'; copyBtn.classList.remove('done'); }, 1600); }
    catch { location.href = 'mailto:' + copyBtn.dataset.copy; }
  });
})();
