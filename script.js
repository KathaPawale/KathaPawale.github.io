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

// ===== The mission: scroll story =====
(() => {
  const mission = document.querySelector('[data-mission]');
  if (!mission) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => mission.querySelector(s);
  const stage = $('[data-stage]');
  const bgs = [...mission.querySelectorAll('[data-bg]')];
  const tbLinks = [...mission.querySelectorAll('[data-tb]')];
  const tbFill = $('[data-tb-fill]');
  const bar = mission.querySelector('.timeline-bar');
  const clockEl = $('[data-clock]'), phaseEl = $('[data-phase]');
  const ORDER = ['pad', 'ground', 'assembly', 'test', 'go', 'orbit'];
  const PHASE = { pad: 'Launch pad', ground: 'Ground', assembly: 'Assembly', test: 'Static fire', go: 'Go / No-Go poll', orbit: 'Orbit' };
  // Mission clock: seconds relative to launch (negative = before launch)
  const CLOCK = { pad: -72 * 3600, ground: -48 * 3600, assembly: -24 * 3600, test: -6 * 3600, go: -10 * 60, orbit: 8 * 60 + 42 };

  let ch = '', t = CLOCK.pad, launched = false, decided = null;

  const fmt = s => {
    const sign = s < 0 ? '−' : '+';
    const a = Math.abs(Math.round(s));
    const h = String(Math.floor(a / 3600)).padStart(2, '0');
    const m = String(Math.floor(a % 3600 / 60)).padStart(2, '0');
    const sec = String(a % 60).padStart(2, '0');
    return `T${sign}${h}:${m}:${sec}`;
  };
  const renderClock = () => { clockEl.textContent = fmt(t); };
  setInterval(() => {
    // Before launch the clock counts down; after launch it counts up. A hold freezes it.
    if (decided === 'hold' && ch === 'go') return;
    t += 1;
    renderClock();
  }, 1000);

  const showBg = name => bgs.forEach(b => b.classList.toggle('on', b.dataset.bg === name));

  // Assembly: light each stage in turn
  const stages = [...mission.querySelectorAll('[data-stages] li')];
  let stageTimer, si = 0;
  const runStages = () => {
    clearInterval(stageTimer);
    stages.forEach((s, i) => s.classList.toggle('hot', reduce ? true : i === 0));
    if (reduce) return;
    si = 0;
    stageTimer = setInterval(() => { si = (si + 1) % stages.length; stages.forEach((s, i) => s.classList.toggle('hot', i === si)); }, 1600);
  };

  // Static fire: tick the checks one by one
  const checks = [...mission.querySelectorAll('[data-checks] li')];
  let checksRun = false;
  const runChecks = () => {
    if (checksRun) return;
    checksRun = true;
    checks.forEach((c, i) => setTimeout(() => c.classList.add('done'), reduce ? 0 : 500 + i * 650));
  };

  // Go / No-Go poll
  const pollItems = [...mission.querySelectorAll('[data-poll] li')];
  const pollState = $('[data-poll-state]');
  const goBtn = $('[data-give-go]'), holdBtn = $('[data-hold]');
  const note = $('[data-console-note]');
  const goTitle = $('[data-go-title]'), goText = $('[data-go-text]');
  const TITLE0 = goTitle.textContent, TEXT0 = goText.textContent;
  let pollTimers = [];
  const runPoll = () => {
    pollTimers.forEach(clearTimeout); pollTimers = [];
    decided = null; launched = false;
    goTitle.textContent = TITLE0; goText.textContent = TEXT0;
    pollState.textContent = 'Polling…'; pollState.className = '';
    pollItems.forEach(li => li.classList.remove('show'));
    goBtn.disabled = holdBtn.disabled = true;
    goBtn.textContent = 'Give the go'; holdBtn.hidden = false;
    note.textContent = 'Waiting for the poll to finish.';
    t = CLOCK.go; renderClock();
    showBg('go');
    pollItems.forEach((li, i) => pollTimers.push(setTimeout(() => li.classList.add('show'), reduce ? 0 : 600 + i * 700)));
    pollTimers.push(setTimeout(() => {
      pollState.textContent = '3 GO · 1 NO-GO';
      note.textContent = 'One check is unsure. Flight director, your call.';
      goBtn.disabled = holdBtn.disabled = false;
    }, reduce ? 0 : 600 + pollItems.length * 700 + 300));
  };
  goBtn.addEventListener('click', () => {
    if (decided) { runPoll(); return; }
    decided = 'go'; launched = true;
    pollState.textContent = 'GO for launch'; pollState.className = 'final-go';
    goTitle.textContent = 'Liftoff.';
    goText.textContent = 'You checked the GSTIN and gave the go. The invoice is paid, the vendor is updated, and the log records who said yes and when.';
    note.textContent = 'Approved by you. Logged.';
    t = 0; renderClock();
    showBg('liftoff');
    holdBtn.hidden = true; goBtn.textContent = 'Run the poll again';
  });
  holdBtn.addEventListener('click', () => {
    if (decided) return;
    decided = 'hold';
    pollState.textContent = 'HOLD'; pollState.className = 'final-hold';
    goTitle.textContent = 'Hold.';
    goText.textContent = 'You held it. The invoice goes back to the vendor with a note about the GSTIN. Nothing went out unseen.';
    note.textContent = 'Held by you. Sent back with a note. Logged.';
    holdBtn.hidden = true; goBtn.textContent = 'Run the poll again';
  });

  // Chapter changes
  const enter = name => {
    if (name === ch) return;
    ch = name;
    stage.dataset.ch = name;
    const idx = ORDER.indexOf(name);
    tbLinks.forEach(a => {
      const i = ORDER.indexOf(a.dataset.tb);
      a.classList.toggle('active', i === idx);
      a.classList.toggle('passed', i < idx);
    });
    tbFill.style.width = (idx / (ORDER.length - 1) * 100) + '%';
    phaseEl.textContent = PHASE[name];
    clearInterval(stageTimer);

    if (name === 'go') {
      if (!decided) runPoll();
      else { showBg(launched ? 'liftoff' : 'go'); }
      return;
    }
    showBg(name);
    if (!(name === 'orbit' && launched)) { t = CLOCK[name]; renderClock(); }
    if (name === 'orbit' && t < CLOCK.orbit) { t = CLOCK.orbit; renderClock(); }
    if (name === 'assembly') runStages();
    if (name === 'test') runChecks();
  };

  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) enter(e.target.dataset.chapter); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  mission.querySelectorAll('[data-chapter]').forEach(c => cio.observe(c));
  enter('pad');

  // Timeline bar only while the story is on screen
  const bio = new IntersectionObserver(([e]) => bar.classList.toggle('on', e.isIntersecting), { rootMargin: '-40% 0px -40% 0px' });
  bio.observe(mission);
})();
