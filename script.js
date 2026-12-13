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
