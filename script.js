(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nav: border on scroll, mobile menu, active link
  const nav = document.querySelector('[data-nav]');
  const menu = document.querySelector('[data-menu]');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }));
  const links = [...nav.querySelectorAll('.nav-links a')];
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) spy.observe(s); });

  // Reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Featured videos play while on screen
  const vio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting && !reduce) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    });
  }, { threshold: .4 });
  document.querySelectorAll('video[data-autoplay]').forEach(v => vio.observe(v));

  // Card videos play on hover
  document.querySelectorAll('.card-media[data-video]').forEach(m => {
    let v;
    const card = m.closest('.card');
    card.addEventListener('mouseenter', () => {
      if (reduce) return;
      if (!v) {
        v = document.createElement('video');
        Object.assign(v, { src: m.dataset.video, muted: true, loop: true, playsInline: true });
        v.setAttribute('aria-hidden', 'true');
        m.insertBefore(v, m.querySelector('.play'));
      }
      v.play().then(() => m.classList.add('playing')).catch(() => {});
    });
    card.addEventListener('mouseleave', () => { if (v) { v.pause(); m.classList.remove('playing'); } });
  });

  // Project filters
  const buttons = document.querySelectorAll('[data-filter]');
  const groups = document.querySelectorAll('[data-group]');
  buttons.forEach(b => b.addEventListener('click', () => {
    buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.filter;
    groups.forEach(g => { g.hidden = f !== 'all' && g.dataset.group !== f; });
  }));
})();

// ===== The line: scroll story =====
(() => {
  const story = document.querySelector('[data-story]');
  if (!story) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => story.querySelector(s);
  const scene = $('[data-scene]'), world = $('[data-world]');
  const train = $('[data-train]'), train2 = $('[data-train2]');
  const railNav = story.querySelector('.linemap');
  const ORDER = ['platform', 'yard', 'track', 'signal', 'mainline'];
  const railLinks = [...story.querySelectorAll('[data-rail]')];
  const SVGNS = 'http://www.w3.org/2000/svg';
  const LABELS = {
    platform: ['Invoices', 'Forms', 'Reports'],
    yard: ['Copy', 'Check', 'Chase'],
    track: ['Read', 'Route', 'Draft'],
    signal: ['Inv. 1042', 'GSTIN ?', '₹48,200'],
    mainline: ['Tracker', 'Reports', 'QA'],
  };
  const HOME = 40, AT_SIGNAL = 600, GONE_RIGHT = 1750, GONE_LEFT = -760;

  // Sleepers: the part right of the station is laid in the Track chapter
  const sl = $('[data-sleepers]');
  let k = 0;
  for (let x = 6; x < 1600; x += 36) {
    const r = document.createElementNS(SVGNS, 'rect');
    Object.entries({ x, y: 740, width: 16, height: 14, rx: 2 }).forEach(([a, v]) => r.setAttribute(a, v));
    r.setAttribute('class', 'sleeper' + (x > 780 ? ' new' : ''));
    if (x > 780) r.style.transitionDelay = (k++ * 0.04) + 's';
    sl.appendChild(r);
  }

  // Fill the screen on wide displays, show the whole line on tall ones
  const fit = () => world.setAttribute('preserveAspectRatio', innerWidth / innerHeight < 1.15 ? 'xMidYMax meet' : 'xMidYMax slice');
  fit();
  addEventListener('resize', fit);

  let ch = '', pushes = 0, decided = null, autoState = 'idle', lastX = HOME, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  const setLabels = arr => arr.forEach((t, i) => { $(`[data-w="${i}"]`).textContent = t; });
  const setSignal = s => {
    scene.classList.toggle('sig-red', s === 'red');
    scene.classList.toggle('sig-green', s === 'green');
  };
  const setX = (x, { instant = false, dur = 1 } = {}) => {
    if (instant || reduce) {
      train.style.transition = 'none';
      train.style.transform = `translate(${x}px,0)`;
      train.getBoundingClientRect();
      train.style.transition = '';
    } else {
      train.style.transitionDuration = dur + 's';
      train.style.transform = `translate(${x}px,0)`;
      if (Math.abs(x - lastX) > 2) {
        scene.classList.add('moving');
        later(() => scene.classList.remove('moving'), dur * 1000);
      }
    }
    lastX = x;
  };

  // Yard: push it by hand
  const pushNote = $('[data-push-note]');
  $('[data-push]').addEventListener('click', () => {
    pushes++;
    if (pushes >= 6) {
      pushes = 0;
      pushNote.textContent = 'Back where it started. Tomorrow, the same again.';
    } else {
      pushNote.textContent = [
        '',
        'It moved a little. Now push it again.',
        'And again. This is most people’s Monday.',
        'Pushed 3 times. Still in the yard.',
        'Pushed 4 times. The track still ends here.',
        'Pushed 5 times. One more?',
      ][pushes];
    }
    setX(HOME + pushes * 14, { dur: .6 });
  });

  // Track: highlight the six parts on the scene
  const parts = [...story.querySelectorAll('[data-part]')];
  const pins = [...story.querySelectorAll('[data-pin]')];
  let hotIdx = 0, hovering = false, cycle;
  const hot = n => {
    parts.forEach(p => p.classList.toggle('hot', p.dataset.part === String(n)));
    pins.forEach(p => p.classList.toggle('hot', p.dataset.pin === String(n)));
  };
  parts.forEach(p => {
    p.tabIndex = 0;
    const on = () => { hovering = true; hot(p.dataset.part); };
    const off = () => { hovering = false; };
    p.addEventListener('mouseenter', on); p.addEventListener('focus', on);
    p.addEventListener('mouseleave', off); p.addEventListener('blur', off);
  });
  const startCycle = () => {
    clearInterval(cycle);
    if (reduce) return;
    cycle = setInterval(() => { if (!hovering) { hotIdx = hotIdx % 6 + 1; hot(hotIdx); } }, 1700);
  };

  // Signal: one runs through, one waits for you
  const log1 = $('[data-log1]'), log2 = $('[data-log2]');
  const approve = $('[data-approve]'), sendback = $('[data-sendback]');
  const decideNote = $('[data-decide-note]');
  const log2Status = () => log2.querySelector('b');
  const setButtons = on => { approve.disabled = !on; sendback.disabled = !on; };

  const runSignal = () => {
    clearTimers();
    decided = null;
    autoState = 'running';
    setLabels(LABELS.signal);
    log1.classList.remove('show'); log2.classList.remove('show');
    log2Status().textContent = 'waiting for you'; log2Status().className = 'wait';
    decideNote.textContent = 'The train is on its way.';
    approve.textContent = 'Approve'; sendback.hidden = false;
    setButtons(false);
    setX(GONE_LEFT, { instant: true });
    if (reduce) {
      setSignal('red'); log1.classList.add('show'); log2.classList.add('show');
      setX(AT_SIGNAL, { instant: true });
      autoState = 'waiting'; setButtons(true); decideNote.textContent = 'Your call.';
      return;
    }
    setSignal('green');
    train2.classList.remove('run'); train2.getBoundingClientRect(); train2.classList.add('run');
    later(() => log1.classList.add('show'), 1500);
    later(() => { setSignal('red'); log2.classList.add('show'); setX(AT_SIGNAL, { dur: 2.6 }); }, 3300);
    later(() => { autoState = 'waiting'; setButtons(true); decideNote.textContent = 'Your call.'; }, 5900);
  };

  const replay = () => { approve.onclick = null; runSignal(); };
  approve.addEventListener('click', () => {
    if (autoState === 'done') return replay();
    if (autoState !== 'waiting') return;
    decided = 'approve'; autoState = 'done';
    setSignal('green');
    log2Status().textContent = 'approved by you'; log2Status().className = 'ok';
    decideNote.textContent = 'Approved. It runs on, and the log shows who said yes.';
    setX(GONE_RIGHT, { dur: 2.6 });
    sendback.hidden = true; approve.textContent = 'Run it again';
  });
  sendback.addEventListener('click', () => {
    if (autoState !== 'waiting') return;
    decided = 'back'; autoState = 'done';
    log2Status().textContent = 'sent back with a note'; log2Status().className = 'wait';
    decideNote.textContent = 'Sent back to the vendor. Nothing went out unseen.';
    setX(GONE_LEFT, { dur: 2.2 });
    sendback.hidden = true; approve.textContent = 'Run it again';
  });

  // Mainline: departures board flaps once
  let flapped = false;
  const flap = () => {
    if (flapped || reduce) return;
    flapped = true;
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    story.querySelectorAll('[data-flap]').forEach((el, i) => {
      const final = el.textContent;
      let n = 0;
      const t = setInterval(() => {
        n++;
        el.textContent = final.split('').map((c, j) => (c === ' ' || j < n - i * 2) ? c : chars[Math.random() * chars.length | 0]).join('');
        if (n - i * 2 > final.length) { clearInterval(t); el.textContent = final; }
      }, 38);
    });
  };

  // Chapter changes
  const enter = name => {
    if (name === ch) return;
    const prev = ch;
    ch = name;
    scene.dataset.ch = name;
    scene.classList.toggle('built', !['platform', 'yard'].includes(name));
    railLinks.forEach(a => {
      a.classList.toggle('active', a.dataset.rail === name);
      a.classList.toggle('passed', ORDER.indexOf(a.dataset.rail) < ORDER.indexOf(name));
    });
    clearInterval(cycle);
    if (prev === 'signal' && autoState === 'running') { clearTimers(); autoState = 'idle'; train2.classList.remove('run'); }

    if (name === 'signal') {
      if (autoState === 'idle') runSignal();
      else {
        setLabels(LABELS.signal);
        setSignal(decided === 'approve' ? 'green' : 'red');
        setX(decided === 'approve' ? GONE_RIGHT : decided === 'back' ? GONE_LEFT : AT_SIGNAL, { instant: true });
      }
      return;
    }
    setLabels(LABELS[name]);
    setSignal(name === 'mainline' ? 'green' : null);
    if (name === 'mainline') { flap(); return; }
    if (name === 'track') { hot(hotIdx || 1); startCycle(); }
    const from = prev === 'signal' || prev === 'mainline';
    setX(name === 'yard' ? HOME + pushes * 14 : HOME, { instant: from && lastX !== HOME && (lastX > 1000 || lastX < -100), dur: 1 });
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) enter(e.target.dataset.chapter); });
  }, { rootMargin: '-50% 0px -50% 0px' });
  story.querySelectorAll('[data-chapter]').forEach(c => io.observe(c));
  enter('platform');

  // Chapter rail shows only while the story is on screen
  const railIO = new IntersectionObserver(([e]) => railNav.classList.toggle('on', e.isIntersecting), { rootMargin: '-40% 0px -40% 0px' });
  railIO.observe(story);
})();
