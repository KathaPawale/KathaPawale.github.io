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

  /* ── game-style intro: emblem → burst → name slam → power-up bar → PRESS START → warp ── */
  const loader = $('[data-loader]');
  const start = () => { document.body.classList.remove('loading'); document.body.classList.add('ready'); lenis?.start(); startCounters(); startTerm(); };
  if (reduce || sessionStorage.getItem('kp-seen')) { loader.classList.add('gone'); start(); }
  else {
    document.body.classList.add('loading'); lenis?.stop();
    const bar = $('[data-ld-bar]'), pct = $('[data-ld-pct]'), txt = $('[data-ld-text]'), tip = $('[data-in-tip]'), sub = $('[data-in-sub]');
    const name = $('[data-in-name]'); const label = name.textContent; name.setAttribute('aria-label', label); name.textContent = '';
    [...label].forEach((ch, i) => { const s = document.createElement('span'); s.className = 'l'; s.textContent = ch === ' ' ? ' ' : ch; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); name.appendChild(s); });
    const phase = (p) => loader.classList.add(p);
    // canvas: drifting stars, a particle burst, then a warp on exit
    const cv = $('[data-in-fx]'), cx = cv.getContext('2d'); let W = 0, H = 0, warp = 0, alive = true; const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const stars = Array.from({ length: 160 }, () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random() }));
    let sparks = [];
    const burst = () => { for (let i = 0; i < 90; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 7; sparks.push({ x: W / 2, y: H * 0.36, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, c: Math.random() < 0.5 ? '111,227,255' : Math.random() < 0.5 ? '124,58,237' : '59,130,246' }); } };
    const draw = () => {
      if (!alive) return; cx.fillStyle = `rgba(3,4,13,${warp ? 0.25 : 0.35})`; cx.fillRect(0, 0, W, H);
      const sp = 0.0025 + warp * 0.06;
      for (const s of stars) {
        const px = W / 2 + (s.x / s.z) * W * 0.35, py = H / 2 + (s.y / s.z) * H * 0.35; s.z -= sp; if (s.z <= 0.02) { s.z = 1; s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; continue; }
        const nx = W / 2 + (s.x / s.z) * W * 0.35, ny = H / 2 + (s.y / s.z) * H * 0.35, a = Math.min(1, (1 - s.z) * 1.4);
        cx.strokeStyle = `rgba(165,180,252,${a})`; cx.lineWidth = warp ? 2 : 1.2; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(nx + (nx - px) * warp * 4, ny + (ny - py) * warp * 4); cx.stroke();
      }
      sparks = sparks.filter((p) => { p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96; p.l -= 0.018; cx.fillStyle = `rgba(${p.c},${p.l})`; cx.fillRect(p.x, p.y, 3, 3); return p.l > 0; });
      requestAnimationFrame(draw);
    };
    draw();
    // real loading progress drives the power-up bar
    let fontsOk = false; (document.fonts?.ready || Promise.resolve()).then(() => (fontsOk = true));
    const tips = ['TIP: every automation has an approval gate.', 'TIP: hover a project to watch it run.', 'TIP: the Process section builds a product in 8 steps.', 'TIP: press Enter to start.'];
    const msgs = ['POWERING UP', 'LOADING SKILLS', 'LOADING PROJECTS', 'CONNECTING AGENTS', 'READY'];
    let shown = 0, t0 = 0, ready = false, done = false, ti = 0, tipTimer = 0, autoT = 0;
    const tick = (t) => {
      if (!t0) t0 = t; const loaded = imgs.filter((im) => im.complete).length, real = (loaded + (fontsOk ? 1 : 0)) / (imgs.length + 1);
      const el = t - t0, target = el > 1500 ? 1 : Math.min(Math.max(real, el / 1500), el / 900);
      shown += (target - shown) * 0.22; if (target >= 1 && shown > 0.995) shown = 1;
      bar.style.width = shown * 100 + '%'; pct.textContent = Math.round(shown * 100); txt.textContent = msgs[Math.min(msgs.length - 1, Math.floor(shown * (msgs.length - 1)))];
      if (shown < 1) requestAnimationFrame(tick); else setTimeout(onReady, 250);
    };
    const typeSub = (text) => { let i = 0; const go = () => { sub.textContent = text.slice(0, ++i); if (i < text.length) setTimeout(go, 32); }; go(); };
    const onReady = () => { if (ready) return; ready = true; clearInterval(tipTimer); phase('p5'); autoT = setTimeout(exit, 1200); };
    const exit = (fast) => {
      if (done) return; done = true; clearTimeout(autoT); clearInterval(tipTimer); warp = fast ? 1 : 0.2;
      const ramp = () => { if (warp < 1) { warp = Math.min(1, warp + 0.06); requestAnimationFrame(ramp); } }; ramp();
      setTimeout(() => { phase('go'); document.body.classList.add('intro-enter'); start(); try { sessionStorage.setItem('kp-seen', '1'); } catch {} }, fast ? 60 : 420);
      setTimeout(() => { alive = false; loader.classList.add('gone'); document.body.classList.remove('intro-enter'); removeEventListener('keydown', onKey); }, fast ? 900 : 1400);
    };
    const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ready ? exit() : exit(true); } if (e.key === 'Escape') exit(true); };
    addEventListener('keydown', onKey);
    $('[data-in-start]').addEventListener('click', () => exit());
    $('[data-in-skip]').addEventListener('click', () => exit(true));
    loader.addEventListener('click', (e) => { if (ready && !e.target.closest('button')) exit(); });
    // timeline
    setTimeout(() => phase('p1'), 60);
    setTimeout(() => { phase('p2'); burst(); loader.classList.add('shake'); setTimeout(() => loader.classList.remove('shake'), 460); }, 800);
    setTimeout(() => { phase('p3'); typeSub('AI AUTOMATION · AGENTS · UI/UX'); }, 1000);
    setTimeout(() => { phase('p4'); requestAnimationFrame(tick); tipTimer = setInterval(() => { ti = (ti + 1) % tips.length; tip.textContent = tips[ti]; tip.classList.remove('swap'); void tip.offsetWidth; tip.classList.add('swap'); }, 1000); }, 1400);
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

  /* ── run tracker: the page is one automation run, stage by stage ── */
  const run = $('[data-run]');
  if (run) {
    const stages = $$('[data-stage-n]'), list = $('[data-run-list]', run), fill = $('[data-run-fill]', run);
    const items = stages.map((sec) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = sec.id ? '#' + sec.id : '#top';
      a.innerHTML = `<b>${sec.dataset.stageN}</b><span>${sec.dataset.stageL}</span>`;
      li.appendChild(a); list.appendChild(li); return li;
    });
    let cur = -1;
    const track = () => {
      const mid = innerHeight * 0.5; let i = 0;
      stages.forEach((sec, k) => { if (sec.getBoundingClientRect().top <= mid) i = k; });
      const r = stages[i].getBoundingClientRect(), next = stages[i + 1];
      const span = next ? next.getBoundingClientRect().top - r.top : r.height;
      const part = clamp((mid - r.top) / Math.max(span, 1), 0, 1);
      fill.style.transform = `scaleY(${(i + (next ? part : 1)) / (stages.length - 1)})`;
      if (i !== cur) { items.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); }); cur = i; }
    };
    addEventListener('scroll', track, { passive: true }); addEventListener('resize', track); track();
  }

  /* ── manifesto: words light up with scroll ── */
  const mf = $('[data-mf]');
  if (mf) {
    mf.setAttribute('aria-label', mf.textContent.replace(/\s+/g, ' ').trim());
    const words = [];
    const wrap = (text, hl, parent) => text.split(/(\s+)/).forEach((part) => {
      if (!part) return; if (/^\s+$/.test(part)) { parent.appendChild(document.createTextNode(' ')); return; }
      const s = document.createElement('span'); s.className = 'mw' + (hl ? ' hl' : ''); s.textContent = part; s.setAttribute('aria-hidden', 'true'); parent.appendChild(s); words.push(s);
    });
    [...mf.childNodes].forEach((n) => { const hl = n.nodeType === 1; const text = n.textContent; n.remove(); wrap(text, hl, mf); });
    if (reduce) words.forEach((w) => w.classList.add('lit'));
    else {
      let last = -1;
      const paint = () => {
        const r = mf.getBoundingClientRect(), vh = innerHeight;
        const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.32), 0, 1);
        const n = Math.round(p * words.length);
        if (n !== last) { words.forEach((w, i) => w.classList.toggle('lit', i < n)); last = n; }
      };
      addEventListener('scroll', paint, { passive: true }); addEventListener('resize', paint); paint();
    }
  }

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
    setInterval(() => { i = (i + 1) % list.length; span.classList.remove('swap'); void span.offsetWidth; span.textContent = list[i]; span.classList.add('swap'); }, 2200);
  }

  /* ── terminal ── */
  function startTerm() {
    const term = $('[data-term]'); if (!term) return;
    const runs = [
      [['mu', '$ '], ['', 'run invoice-intake'], ['n'], ['k', '→ '], ['', 'trigger: email from supplier'], ['n'], ['k', '→ '], ['', 'AI read 9 fields · confidence '], ['ok', '0.94'], ['n'], ['k', '→ '], ['', 'gate: '], ['ok', 'auto-approved'], ['n'], ['ok', '✓ draft bill created · logged']],
      [['mu', '$ '], ['', 'run talent-mining --role finance'], ['n'], ['k', '→ '], ['', '30 profiles fetched'], ['n'], ['k', '→ '], ['', 'scored · top 8 '], ['ok', '> 0.8'], ['n'], ['k', '→ '], ['', 'gate: '], ['wn', 'sent to recruiter'], ['n'], ['ok', '✓ shortlist ready']],
      [['mu', '$ '], ['', 'run lead-mining'], ['n'], ['k', '→ '], ['', 'enriched 40 companies'], ['n'], ['k', '→ '], ['', 'scored · top 12 '], ['ok', '> 0.8'], ['n'], ['k', '→ '], ['', 'routed to owners'], ['n'], ['ok', '✓ CRM updated · logged']],
    ];
    const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    if (reduce) { term.innerHTML = runs[0].map(([c, t]) => (c === 'n' ? '\n' : `<span class="${c}">${esc(t)}</span>`)).join(''); return; }
    let r = 0, playing = false, timer = 0;
    const play = () => {
      const segs = runs[r]; let html = '', si = 0, ch = 0;
      const step = () => {
        if (!playing) return;
        if (si >= segs.length) { term.innerHTML = html + '<span class="cur"></span>'; r = (r + 1) % runs.length; timer = setTimeout(play, 1000); return; }
        const [c, t] = segs[si];
        if (c === 'n') { html += '\n'; si++; timer = setTimeout(step, 140); }
        else { ch++; const part = t.slice(0, ch); term.innerHTML = html + `<span class="${c}">${esc(part)}</span><span class="cur"></span>`; if (ch >= t.length) { html += `<span class="${c}">${esc(t)}</span>`; si++; ch = 0; } timer = setTimeout(step, c === 'mu' ? 8 : 11 + Math.random() * 30); }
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
  const work = $('[data-hscroll]'), track = $('[data-hs-track]');
  const tl = $('[data-timeline]'), tlFill = $('[data-tl-fill]'), rider = $('[data-tl-rider]'), tlItems = $$('.tl-item');
  let lastY = scrollY;
  // work grid: filter tabs + "show all"; no sideways scrolling
  const LIMIT = () => (innerWidth >= 1100 ? 8 : innerWidth >= 640 ? 6 : 4);
  const moreBtn = $('[data-more]'); let filt = 'all', expanded = false;
  const paintGrid = (animate) => {
    const list = $$('.card', track).filter((c) => filt === 'all' || c.dataset.cat === filt);
    const lim = expanded ? Infinity : LIMIT(); let k = 0;
    // FLIP: remember where the visible cards were, so the ones that stay can glide to their new place
    const first = new Map(); if (!reduce) $$('.card:not(.hide)', track).forEach((c) => first.set(c, c.getBoundingClientRect()));
    $$('.card', track).forEach((c) => {
      const i = list.indexOf(c), show = i > -1 && i < lim, was = !c.classList.contains('hide');
      c.classList.toggle('hide', !show); c.classList.remove('pop');
      if (show && !was && !reduce && first.size) { c.classList.remove('pre', 'seen'); void c.offsetWidth; c.style.setProperty('--k', Math.min(k++, 8)); c.classList.add('pop'); }
    });
    if (animate) first.forEach((r, c) => {
      if (c.classList.contains('hide')) return; const n = c.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
      if (Math.abs(dx) + Math.abs(dy) > 1) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.22,1,.36,1)' });
    });
    moreBtn.hidden = list.length <= LIMIT();
    $('span', moreBtn).textContent = expanded ? 'Show fewer' : `Show all ${list.length}`; moreBtn.setAttribute('aria-expanded', String(expanded));
  };
  $$('[data-filter]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    filt = btn.dataset.filter; expanded = false; paintGrid(true);
  }));
  moreBtn.addEventListener('click', () => { const was = expanded; expanded = !expanded; paintGrid(false); if (was) goTo(work); });
  let lastLim = LIMIT(); addEventListener('resize', () => { if (LIMIT() !== lastLim) { lastLim = LIMIT(); paintGrid(false); } });
  paintGrid(false);
  const setupHS = () => {};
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
    bTyping = setInterval(() => { const [c, t] = codeLines[i]; ch += 4; pre.innerHTML = html + `<span class="${c}">${t.slice(0, ch).replace(/</g, '&lt;')}</span>`; if (ch >= t.length) { html += full[i]; i++; ch = 0; if (i >= codeLines.length) clearInterval(bTyping); } }, 22);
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
  const STEP = 1600, timerBar = $('[data-bs-timer]');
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
      const loop = () => { const dy = scrollY - prevY; prevY = scrollY; if (dy) dir = dy > 0 ? 1 : -1; vel += (Math.abs(dy) * 0.25 - vel) * 0.1; off -= (0.95 + vel) * dir; const half = mq.scrollWidth / 2; if (off <= -half) off += half; if (off > 0) off -= half; mq.style.transform = `translate3d(${off}px,0,0)`; requestAnimationFrame(loop); };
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
      if (detour) { place(xs[3], 110); setTimeout(() => place(672, 210), 300); } else place(xs[step], 110);
      addLog(it.lines[step], detour ? 'warn' : step === 5 ? 'ok' : '');
      step++;
      if (step > 5) { step = 0; idx = (idx + 1) % items.length; t = setTimeout(() => { log.innerHTML = ''; fill.style.strokeDashoffset = '860'; place(70, 110); sts.forEach((s) => s.classList.remove('on', 'done')); t = setTimeout(run, 300); }, 1000); }
      else t = setTimeout(run, detour ? 1100 : 700);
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
    const paint = (stage) => cells.forEach((c, i) => { c.className = stage >= 2 ? (stage >= 3 && bad.has(i) ? 'x' : 'm') : ''; if (stage === 2 && !reduce) { c.className = ''; setTimeout(() => (c.className = 'm'), i * 7); } });
    const go = () => {
      if (!on) return;
      steps.forEach((s, i) => { s.classList.toggle('on', i === k); s.classList.toggle('done', i < k); });
      bar.style.width = `${(Math.min(k, steps.length - 1) / (steps.length - 1)) * 100}%`;
      paint(k); k++;
      if (k > steps.length) { k = 0; ft = setTimeout(go, 1000); } else ft = setTimeout(go, k === steps.length ? 1500 : 800);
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
    if (!reduce) onVisible(con, () => { if (!auto) auto = setInterval(() => { if (!hovering) { light(groups[gi]); gi = (gi + 1) % groups.length; } }, 1400); }, () => { clearInterval(auto); auto = 0; }, 0.2);
  }

  /* ── project media: preview on hover / in view, full video in a lightbox ── */
  const medias = $$('[data-video]');
  const ensureVideo = (m) => { let v = $('video', m); if (!v) { v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.setAttribute('aria-hidden', 'true'); v.src = m.dataset.video; m.insertBefore(v, $('.media-tag', m)); } return v; };
  const preview = (m, on) => { if (reduce) return; const v = ensureVideo(m); v.playbackRate = 1.5; if (on) { v.play().then(() => m.classList.add('playing')).catch(() => {}); } else { m.classList.remove('playing'); v.pause(); } };
  medias.forEach((m) => {
    const card = m.closest('.card');
    if (fine) { card.addEventListener('mouseenter', () => preview(m, true)); card.addEventListener('mouseleave', () => preview(m, false)); }
    else new IntersectionObserver((en) => en.forEach((e) => preview(m, e.intersectionRatio > 0.7)), { threshold: [0, 0.7, 1] }).observe(m);
  });
  const lb = $('[data-lightbox]'), lbVideo = $('[data-lb-video]'), lbTitle = $('[data-lb-title]');
  $$('[data-play]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation(); const m = b.closest('[data-video]'); preview(m, false);
    lbVideo.src = m.dataset.video; lbVideo.poster = $('img', m).src; lbTitle.textContent = b.closest('.card').querySelector('h3').textContent + ' · intro';
    lb.showModal(); lenis?.stop(); lbVideo.currentTime = 0; lbVideo.playbackRate = 1.25; lbVideo.play().catch(() => {});
  }));
  const closeLb = () => { lbVideo.pause(); lb.close(); };
  $('[data-lb-close]').addEventListener('click', closeLb);
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  lb.addEventListener('close', () => { lbVideo.pause(); lenis?.start(); });
  // preload every intro video in the background once the page has loaded, so hover previews start instantly
  const preloadVideos = () => { let i = 0; const nextV = () => { const m = medias[i++]; if (!m) return; const v = ensureVideo(m); let fired = false; const go = () => { if (!fired) { fired = true; nextV(); } }; v.preload = 'auto'; v.addEventListener('canplaythrough', go, { once: true }); v.addEventListener('error', go, { once: true }); v.load(); setTimeout(go, 4000); }; nextV(); };
  if (document.readyState === 'complete') setTimeout(preloadVideos, 800); else addEventListener('load', () => setTimeout(preloadVideos, 800));

  /* ── skill inventory: tabs, tiles pop in, XP bar; auto-cycles until the visitor picks a class ── */
  const inv = $('[data-inv]');
  if (inv) {
    const tabsI = $$('[data-inv-tab]', inv), tiles = $$('[data-inv-grid] li', inv), xp = $('[data-inv-xp]', inv), mx = Number(getComputedStyle(inv).getPropertyValue('--max')) || 9;
    let cur = -1, autoI = 0, touched = false;
    const show = (i) => {
      if (i === cur) return; cur = i; const t = tabsI[i], g = t.dataset.invTab; let k = 0;
      tabsI.forEach((b) => b.setAttribute('aria-selected', String(b === t)));
      tiles.forEach((li) => { const on = li.dataset.g === g; li.classList.toggle('off', !on); li.classList.remove('pop'); if (on && !reduce) { void li.offsetWidth; li.style.setProperty('--k', k++); li.classList.add('pop'); } });
      $('[data-inv-title]', inv).textContent = t.dataset.title; $('[data-inv-n]', inv).textContent = t.dataset.n;
      xp.style.width = (Number(t.dataset.n) / mx) * 100 + '%';
    };
    tabsI.forEach((b, i) => { b.addEventListener('click', () => { touched = true; clearInterval(autoI); show(i); }); b.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); tabsI[(i + 1) % tabsI.length].focus(); tabsI[(i + 1) % tabsI.length].click(); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); const j = (i - 1 + tabsI.length) % tabsI.length; tabsI[j].focus(); tabsI[j].click(); } }); });
    show(0);
    if (!reduce) onVisible(inv, () => { if (!touched && !autoI) autoI = setInterval(() => show((cur + 1) % tabsI.length), 1800); }, () => { clearInterval(autoI); autoI = 0; }, 0.35);
  }

  /* ── copy email ── */
  $('[data-wa]')?.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); window.open('https://wa.me/' + e.currentTarget.dataset.wa, '_blank', 'noopener'); });
  const copyBtn = $('[data-copy]');
  copyBtn?.addEventListener('click', async (e) => {
    e.preventDefault(); e.stopPropagation();
    try { await navigator.clipboard.writeText(copyBtn.dataset.copy); copyBtn.textContent = 'Copied'; copyBtn.classList.add('done'); setTimeout(() => { copyBtn.textContent = 'Copy'; copyBtn.classList.remove('done'); }, 1600); }
    catch { location.href = 'mailto:' + copyBtn.dataset.copy; }
  });

  /* ── work grid: cards rise in with a 3D tilt as they scroll into view ── */
  if (!reduce) {
    const cards = $$('.card', track); cards.forEach((c) => { if (!c.classList.contains('hide')) c.classList.add('pre'); });
    const rio = new IntersectionObserver((entries) => {
      let k = 0;
      entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((e) => { const c = e.target; rio.unobserve(c); if (!c.classList.contains('pre')) return; c.style.setProperty('--k', k++); c.classList.replace('pre', 'seen'); });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    cards.forEach((c) => rio.observe(c));
  }

  /* ── selected work: autoplaying product stage (wipe, typed URL, scramble title, chip pop, 3D tilt) ── */
  const sc = $('[data-showcase]');
  if (sc) {
    const items = $$('.sc-item', sc), list = $('.sc-list', sc), stage = $('[data-sc-stage]', sc), win = $('[data-sc-window]', sc), screen = $('[data-sc-screen]', sc);
    const urlEl = $('[data-sc-url]', sc), big = $('[data-sc-big]', sc), info = $('.sc-info', sc);
    const tEl = $('[data-sc-title]', sc), dEl = $('[data-sc-desc]', sc), sEl = $('[data-sc-status]', sc), lEl = $('[data-sc-link]', sc), cEl = $('[data-sc-chips]', sc);
    let cur = -1, typeT = 0;
    items.forEach((b) => { b.style.setProperty('--h', b.dataset.h); b.parentElement.style.setProperty('--h', b.dataset.h); });
    // details open under the active project in the list on wide screens, under the window on small ones
    const placeInfo = () => { const target = innerWidth >= 900 && cur > -1 ? items[cur].parentElement : stage; if (info.parentElement !== target) target.appendChild(info); };
    addEventListener('resize', placeInfo);
    sc.style.setProperty('--dur', '6500ms');
    const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    const typeUrl = (txt) => {
      clearTimeout(typeT); if (reduce) { urlEl.textContent = txt; return; }
      let i = 0; urlEl.textContent = ''; const step = () => { urlEl.textContent = txt.slice(0, ++i); if (i < txt.length) typeT = setTimeout(step, 26); }; typeT = setTimeout(step, 300);
    };
    const show = (i, user) => {
      if (i === cur) return; const firstShow = cur === -1; cur = i; const b = items[i], d = b.dataset, name = $('b', b).textContent;
      items.forEach((x, k) => { x.setAttribute('aria-pressed', String(k === i)); x.classList.remove('run'); });
      if (!reduce) { void b.offsetWidth; b.classList.add('run'); }
      stage.style.setProperty('--h', d.h);
      const layer = document.createElement('div'); layer.className = 'sc-layer' + (reduce ? '' : ' in') + (d.vid ? '' : ' still');
      const img = new Image(); img.src = d.img; img.alt = name + ' screenshot'; layer.appendChild(img);
      if (d.vid && !reduce) {
        const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.poster = d.img; v.src = d.vid; v.setAttribute('aria-hidden', 'true');
        v.addEventListener('loadeddata', () => { v.playbackRate = 1.25; if (sc.classList.contains('vis')) v.play().catch(() => {}); }, { once: true });
        layer.appendChild(v);
      }
      screen.appendChild(layer);
      const old = $$('.sc-layer', screen).slice(0, -1);
      setTimeout(() => old.forEach((o) => { $('video', o)?.pause(); o.parentNode?.removeChild(o); }), reduce ? 0 : 1000);
      placeInfo();
      if (!reduce) { restart(screen, 'flash'); restart(big, 'swap'); restart(info, 'swap'); }
      typeUrl(d.url);
      big.textContent = String(i + 1).padStart(2, '0');
      tEl.textContent = name; if (!reduce && !firstShow) scramble(tEl);
      dEl.textContent = d.desc; sEl.textContent = d.status; sEl.className = 'tag' + (d.st === 'live' ? ' live' : '');
      if (d.link) { lEl.href = d.link; lEl.hidden = false; } else { lEl.removeAttribute('href'); lEl.hidden = true; }
      cEl.textContent = ''; d.chips.split('|').forEach((c, k) => { const li = document.createElement('li'); li.textContent = c; li.style.setProperty('--i', k); cEl.appendChild(li); });
      if (list.scrollWidth > list.clientWidth + 4) list.scrollTo({ left: b.parentElement.offsetLeft - list.offsetLeft - 8, behavior: user || reduce ? 'auto' : 'smooth' });
    };
    items.forEach((b, i) => {
      b.addEventListener('click', () => show(i, true));
      $('.sc-prog i', b).addEventListener('animationend', () => { if (cur === i) show((i + 1) % items.length); });
    });
    list.addEventListener('keydown', (e) => {
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!dir) return;
      e.preventDefault(); const n = (cur + dir + items.length) % items.length; show(n, true); items[n].focus();
    });
    const grid = $('.sc-grid', sc);
    grid.addEventListener('mouseenter', () => sc.classList.add('paused'));
    grid.addEventListener('mouseleave', () => sc.classList.remove('paused'));
    grid.addEventListener('focusin', () => sc.classList.add('paused'));
    grid.addEventListener('focusout', () => sc.classList.remove('paused'));
    onVisible(sc, () => { sc.classList.add('vis'); $$('.sc-layer video', screen).forEach((v) => v.play().catch(() => {})); },
      () => { sc.classList.remove('vis'); $$('.sc-layer video', screen).forEach((v) => v.pause()); }, 0.25);
    if (fine && !reduce) {
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        win.style.setProperty('--ry', `${(px - 0.5) * 14}deg`); win.style.setProperty('--rx', `${(0.5 - py) * 10}deg`);
        win.style.setProperty('--gx', `${px * 100}%`); win.style.setProperty('--gy', `${py * 100}%`);
      });
      stage.addEventListener('pointerleave', () => ['--rx', '--ry', '--gx', '--gy'].forEach((k) => win.style.removeProperty(k)));
    }
    show(0);
  }
})();
