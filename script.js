(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Nav ----------
  const nav = document.querySelector('[data-nav]');
  const menu = document.querySelector('[data-menu]');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  const navLinks = [...nav.querySelectorAll('.nav-links a')];
  navLinks.forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }));
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) spy.observe(s); });

  // ---------- Reveal ----------
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // ---------- Case-study videos play while visible ----------
  const vio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !reduce) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    });
  }, { threshold: .4 });
  document.querySelectorAll('video[data-autoplay]').forEach(v => vio.observe(v));

  // ---------- Project filters ----------
  const fButtons = document.querySelectorAll('[data-filter]');
  const groups = document.querySelectorAll('[data-group]');
  fButtons.forEach(b => b.addEventListener('click', () => {
    fButtons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    groups.forEach(g => { g.hidden = b.dataset.filter !== 'all' && g.dataset.group !== b.dataset.filter; });
  }));
})();

// ===== The mission: chapter UI (the 3D scene lives in assets/js/launch.js) =====
(() => {
  const mission = document.querySelector('[data-mission]');
  if (!mission) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => mission.querySelector(s);
  const stage = $('[data-stage]');
  const tbLinks = [...mission.querySelectorAll('[data-tb]')];
  const tbFill = $('[data-tb-fill]');
  const bar = mission.querySelector('.timeline-bar');
  const clockEl = $('[data-clock]'), phaseEl = $('[data-phase]');
  const ORDER = ['pad', 'ground', 'assembly', 'test', 'go', 'liftoff', 'orbit'];
  const PHASE = { pad: 'Launch pad', ground: 'Parts', assembly: 'Assembly', test: 'Static fire', go: 'Go / No-Go poll', liftoff: 'Ascent', orbit: 'Orbit' };
  const CLOCK = { pad: -72 * 3600, ground: -48 * 3600, assembly: -24 * 3600, test: -6 * 3600, go: -10 * 60, liftoff: 0, orbit: 8 * 60 + 42 };
  const L = () => window.__launch || { held: false };

  let ch = '', t = CLOCK.pad, decided = null;
  const fmt = s => {
    const sign = s < 0 ? '−' : '+', a = Math.abs(Math.round(s));
    return `T${sign}${String(Math.floor(a / 3600)).padStart(2, '0')}:${String(Math.floor(a % 3600 / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`;
  };
  const renderClock = () => { clockEl.textContent = fmt(t); };
  setInterval(() => { if (!(decided === 'hold' && (ch === 'go' || ch === 'liftoff'))) { t += 1; renderClock(); } }, 1000);

  // Assembly list <-> pins on the rocket
  const stageItems = [...mission.querySelectorAll('[data-stages] li')];
  const pins = [...mission.querySelectorAll('[data-pin]')];
  const hot = n => {
    stageItems.forEach(li => li.classList.toggle('hot', li.dataset.stageN === String(n)));
    pins.forEach(p => p.classList.toggle('hot', p.dataset.pin === String(n)));
  };
  let hovering = false, cyc, ci = 0;
  stageItems.forEach(li => {
    li.tabIndex = 0;
    const on = () => { hovering = true; hot(li.dataset.stageN); };
    const off = () => { hovering = false; };
    li.addEventListener('mouseenter', on); li.addEventListener('focus', on);
    li.addEventListener('mouseleave', off); li.addEventListener('blur', off);
  });
  const cycle = () => { clearInterval(cyc); if (reduce) return; cyc = setInterval(() => { if (!hovering) { ci = ci % 6 + 1; hot(ci); } }, 1800); };

  // Static fire checks
  const checks = [...mission.querySelectorAll('[data-checks] li')];
  let checksRun = false;
  const runChecks = () => { if (checksRun) return; checksRun = true; checks.forEach((c, i) => setTimeout(() => c.classList.add('done'), reduce ? 0 : 500 + i * 600)); };

  // Go / No-Go poll
  const pollItems = [...mission.querySelectorAll('[data-poll] li')];
  const pollState = $('[data-poll-state]');
  const goBtn = $('[data-give-go]'), holdBtn = $('[data-hold]'), go2 = $('[data-give-go-2]');
  const note = $('[data-console-note]'), heldNote = $('[data-held-note]');
  const goTitle = $('[data-go-title]'), goText = $('[data-go-text]');
  const TITLE0 = goTitle.textContent, TEXT0 = goText.textContent;
  let pollTimers = [];
  const setHeld = v => { L().held = v; heldNote.hidden = !v; };
  const runPoll = () => {
    pollTimers.forEach(clearTimeout); pollTimers = [];
    decided = null; setHeld(false);
    goTitle.textContent = TITLE0; goText.textContent = TEXT0;
    pollState.textContent = 'Polling…'; pollState.className = '';
    pollItems.forEach(li => li.classList.remove('show'));
    goBtn.disabled = holdBtn.disabled = true; goBtn.textContent = 'Give the go'; holdBtn.hidden = false;
    note.textContent = 'Waiting for the poll to finish.';
    pollItems.forEach((li, i) => pollTimers.push(setTimeout(() => li.classList.add('show'), reduce ? 0 : 500 + i * 650)));
    pollTimers.push(setTimeout(() => {
      pollState.textContent = '3 GO · 1 NO-GO';
      note.textContent = 'One check is unsure. Your call: give the go, or keep scrolling to give it.';
      goBtn.disabled = holdBtn.disabled = false;
    }, reduce ? 0 : 500 + pollItems.length * 650 + 250));
  };
  const giveGo = () => {
    decided = 'go'; setHeld(false);
    pollState.textContent = 'GO for launch'; pollState.className = 'final-go';
    note.textContent = 'Approved by you. Logged.';
    holdBtn.hidden = true; goBtn.textContent = 'Run the poll again';
    document.getElementById('ch-liftoff').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  goBtn.addEventListener('click', () => { if (decided === 'go') { runPoll(); return; } giveGo(); });
  go2.addEventListener('click', giveGo);
  holdBtn.addEventListener('click', () => {
    if (decided) return;
    decided = 'hold'; setHeld(true);
    pollState.textContent = 'HOLD'; pollState.className = 'final-hold';
    goTitle.textContent = 'Hold.';
    goText.textContent = 'You held it. The invoice goes back to the vendor with a note about the GSTIN, and the rocket stays on the pad. Nothing went out unseen.';
    note.textContent = 'Held by you. Sent back with a note. Logged.';
    holdBtn.hidden = true; goBtn.textContent = 'Give the go after all';
  });

  const enter = name => {
    if (name === ch) return;
    const prev = ch; ch = name;
    stage.dataset.ch = name;
    const idx = ORDER.indexOf(name);
    tbLinks.forEach(a => { const i = ORDER.indexOf(a.dataset.tb); a.classList.toggle('active', i === idx); a.classList.toggle('passed', i < idx); });
    tbFill.style.width = (idx / (ORDER.length - 1) * 100) + '%';
    phaseEl.textContent = PHASE[name];
    clearInterval(cyc);
    if (name === 'go' && !decided) runPoll();
    // Scrolling past the poll without holding counts as the go
    if (name === 'liftoff' && prev === 'go' && !decided) { decided = 'go'; pollState.textContent = 'GO for launch'; pollState.className = 'final-go'; note.textContent = 'You scrolled on: go given. Logged.'; holdBtn.hidden = true; goBtn.disabled = false; goBtn.textContent = 'Run the poll again'; }
    if (!(name === 'liftoff' && decided === 'hold')) { t = CLOCK[name]; renderClock(); }
    if (name === 'assembly') { hot(1); ci = 1; cycle(); }
    if (name === 'test') runChecks();
  };

  const cio = new IntersectionObserver(entries => { entries.forEach(e => { if (e.isIntersecting) enter(e.target.dataset.chapter); }); }, { rootMargin: '-50% 0px -50% 0px' });
  mission.querySelectorAll('[data-chapter]').forEach(c => cio.observe(c));
  enter('pad');
  const bio = new IntersectionObserver(([e]) => bar.classList.toggle('on', e.isIntersecting), { rootMargin: '-40% 0px -40% 0px' });
  bio.observe(mission);
})();

// ===== Opening: launch sequence =====
(() => {
  const intro = document.querySelector('[data-intro]');
  if (!intro) return;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (root.classList.contains('intro-seen')) { intro.classList.add('gone'); return; }
  root.classList.add('intro-open');
  const q = s => intro.querySelector(s);
  const startBtn = q('[data-intro-start]'), skipBtn = q('[data-intro-skip]');
  const bar = q('[data-intro-bar]'), pct = q('[data-intro-pct]'), txt = q('[data-intro-text]');
  const checks = [...intro.querySelectorAll('[data-intro-checks] li')];
  const sub = q('[data-intro-sub]'), clock = q('[data-intro-clock]');

  // star streaks
  const cv = q('[data-intro-stars]'), ctx = cv.getContext('2d');
  let W, H, stars = [], raf, alive = true;
  const size = () => { W = cv.width = innerWidth * devicePixelRatio; H = cv.height = innerHeight * devicePixelRatio; };
  size(); addEventListener('resize', size);
  for (let i = 0; i < 260; i++) stars.push({ a: Math.random() * Math.PI * 2, r: Math.random() * 600, v: .6 + Math.random() * 2.4 });
  let boost = 1;
  const draw = () => {
    if (!alive) return;
    ctx.fillStyle = 'rgba(7,9,13,.35)'; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H * .45, k = devicePixelRatio;
    for (const s of stars) {
      const r0 = s.r; s.r += s.v * boost * k; if (s.r > Math.hypot(W, H) / 1.4) { s.r = Math.random() * 40; s.a = Math.random() * Math.PI * 2; }
      const x0 = cx + Math.cos(s.a) * r0, y0 = cy + Math.sin(s.a) * r0, x1 = cx + Math.cos(s.a) * s.r, y1 = cy + Math.sin(s.a) * s.r;
      ctx.strokeStyle = `rgba(200,215,255,${Math.min(.9, s.r / 500)})`; ctx.lineWidth = k * (s.r > 300 ? 1.4 : .8);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    }
    raf = requestAnimationFrame(draw);
  };
  if (!reduce) draw();

  // typed subtitle
  const line = 'AI AUTOMATION · AGENTS · UI/UX';
  let ti = 0;
  const type = () => { if (ti <= line.length) { sub.textContent = line.slice(0, ti++); setTimeout(type, reduce ? 0 : 55); } };
  type();

  // systems check + clock
  let t10 = 10;
  const clockTimer = setInterval(() => { if (t10 > 3) t10--; clock.textContent = `T−00:00:${String(t10).padStart(2, '0')} · LAUNCH SEQUENCE`; }, 700);
  const DUR = reduce ? 0 : 2400, t0 = performance.now();
  const tick = now => {
    const p = DUR ? Math.min(1, (now - t0) / DUR) : 1;
    bar.style.width = (p * 100) + '%'; pct.textContent = Math.round(p * 100);
    checks.forEach((c, i) => c.classList.toggle('ok', p >= (i + 1) / checks.length - .001));
    if (p < 1) requestAnimationFrame(tick);
    else { txt.textContent = 'ALL SYSTEMS GO'; startBtn.disabled = false; startBtn.focus({ preventScroll: true }); }
  };
  requestAnimationFrame(tick);

  const finish = () => {
    if (intro.classList.contains('leaving')) return;
    clearInterval(clockTimer);
    intro.classList.add('leaving');
    try { sessionStorage.setItem('kp-intro', '1'); } catch (e) {}
    setTimeout(() => { intro.classList.add('gone'); alive = false; cancelAnimationFrame(raf); root.classList.remove('intro-open'); }, reduce ? 0 : 850);
  };
  const launch = () => {
    if (startBtn.disabled) return;
    startBtn.disabled = true;
    if (reduce) return finish();
    const cd = document.createElement('div'); cd.className = 'countdown'; intro.appendChild(cd);
    q('.intro-in').style.opacity = '0'; q('.intro-in').style.transition = 'opacity .3s';
    let n = 3; boost = 3;
    const step = () => { if (n === 0) { cd.textContent = ''; boost = 12; setTimeout(finish, 250); return; } cd.textContent = n; clock.textContent = `T−00:00:0${n} · LAUNCH SEQUENCE`; n--; setTimeout(step, 420); };
    step();
  };
  startBtn.addEventListener('click', launch);
  skipBtn.addEventListener('click', finish);
  addEventListener('keydown', e => {
    if (intro.classList.contains('gone')) return;
    if (e.key === 'Enter') { e.preventDefault(); launch(); }
    if (e.key === 'Escape') finish();
  });
})();

// ===== Projects: mission tabs =====
(() => {
  const tabs = [...document.querySelectorAll('[data-mtab]')];
  if (!tabs.length) return;
  const select = (t, focus) => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
    document.querySelectorAll('[data-mpanel]').forEach(p => { p.hidden = p.dataset.mpanel !== t.dataset.mtab; });
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
})();

// ===== Journey: rocket rides the line =====
(() => {
  const line = document.querySelector('[data-jline]');
  if (!line) return;
  const fill = line.querySelector('[data-jl-fill]'), rocket = line.querySelector('[data-jl-rocket]');
  const items = [...line.querySelectorAll('.jl-item')];
  const update = () => {
    const r = line.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
    const y = p * r.height;
    fill.style.height = y + 'px'; rocket.style.top = y + 'px';
    items.forEach(it => it.classList.toggle('lit', it.offsetTop + 34 <= y + 2));
  };
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update); update();
})();
