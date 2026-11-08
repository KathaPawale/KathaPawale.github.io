/* Katha Pawale · portfolio interactions: network background, reveals, counters, rotator, pipeline demo, filters, copy. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelector('[data-year]').textContent = new Date().getFullYear();

  // Mobile menu
  const menu = document.querySelector('[data-menu]'), nav = document.querySelector('.nav');
  menu.addEventListener('click', () => { const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.9) el.classList.add('in'); else io.observe(el); });

  // Counters
  const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return; cio.unobserve(en.target);
    const el = en.target, target = Number(el.dataset.count), t0 = performance.now();
    if (reduce) { el.textContent = target; return; }
    const tick = (t) => { const p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(target * e); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach((el) => cio.observe(el));

  // Rotating phrase
  const rot = document.querySelector('[data-rotate]');
  if (rot && !reduce) {
    const list = JSON.parse(rot.dataset.rotate), span = rot.querySelector('.rot-text'); let i = 0;
    setInterval(() => { i = (i + 1) % list.length; span.classList.remove('swap'); void span.offsetWidth; span.textContent = list[i]; span.classList.add('swap'); }, 3200);
  }

  // Cursor glow
  const glow = document.querySelector('.cursor-glow');
  if (matchMedia('(pointer: fine)').matches && !reduce) {
    document.body.classList.add('has-pointer');
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    const loop = () => { gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12; glow.style.left = gx + 'px'; glow.style.top = gy + 'px'; requestAnimationFrame(loop); };
    loop();
  }

  // Network background
  const canvas = document.getElementById('net');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let w, h, nodes = [], packets = [], frame = 0, lastY = scrollY, mx = 0, my = 0, tx = 0, ty = 0;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const resize = () => {
      w = innerWidth; h = innerHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(44, Math.round((w * h) / 32000));
      nodes = Array.from({ length: n }, () => { const z = 0.35 + Math.random() * 0.65; return { x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.16 * z, vy: (Math.random() - 0.5) * 0.16 * z, z, r: 0.9 + z * 1.6, ph: Math.random() * 6.28 }; });
      packets = [];
    };
    resize(); addEventListener('resize', resize);
    addEventListener('scroll', () => { const dy = scrollY - lastY; lastY = scrollY; nodes.forEach((n) => { n.y -= dy * (0.08 + 0.22 * n.z); }); }, { passive: true });
    if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', (e) => { tx = (e.clientX / w - 0.5) * 2; ty = (e.clientY / h - 0.5) * 2; }, { passive: true });
    const px = (n) => n.x + mx * 20 * n.z, py = (n) => n.y + my * 12 * n.z;
    const draw = () => {
      frame++; ctx.clearRect(0, 0, w, h); mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      const link = Math.min(150, Math.max(100, w / 10)); const adj = nodes.map(() => []);
      for (const n of nodes) { n.x += n.vx; n.y += n.vy + Math.sin(frame * 0.01 + n.ph) * 0.05; if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20; if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20; }
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], dx = px(a) - px(b), dy = py(a) - py(b), d2 = dx * dx + dy * dy, L = link * (0.6 + 0.4 * Math.min(a.z, b.z));
        if (d2 < L * L) { adj[i].push(j); adj[j].push(i); const o = (1 - Math.sqrt(d2) / L) * 0.14 * (0.5 + 0.5 * Math.min(a.z, b.z)); const g = ctx.createLinearGradient(px(a), py(a), px(b), py(b)); g.addColorStop(0, `rgba(59,107,255,${o})`); g.addColorStop(1, `rgba(124,92,255,${o})`); ctx.strokeStyle = g; ctx.lineWidth = 0.7 + Math.min(a.z, b.z) * 0.6; ctx.beginPath(); ctx.moveTo(px(a), py(a)); ctx.lineTo(px(b), py(b)); ctx.stroke(); }
      }
      for (const n of nodes) { const pulse = 0.7 + 0.3 * Math.sin(frame * 0.02 + n.ph); const g = ctx.createRadialGradient(px(n), py(n), 0, px(n), py(n), n.r * 6); g.addColorStop(0, `rgba(111,227,255,${0.14 * pulse * n.z})`); g.addColorStop(1, 'rgba(111,227,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px(n), py(n), n.r * 6, 0, 6.283); ctx.fill(); ctx.fillStyle = `rgba(${n.z > 0.7 ? '111,227,255' : '59,107,255'},${(0.3 + 0.4 * n.z) * pulse})`; ctx.beginPath(); ctx.arc(px(n), py(n), n.r, 0, 6.283); ctx.fill(); }
      if (packets.length < 6 && frame % 30 === 0) { const i = Math.floor(Math.random() * nodes.length); if (adj[i].length) packets.push({ a: i, b: adj[i][Math.floor(Math.random() * adj[i].length)], t: 0, v: 0.006 + Math.random() * 0.008 }); }
      packets = packets.filter((k) => { k.t += k.v; if (k.t >= 1 || !adj[k.a].includes(k.b)) return false; const a = nodes[k.a], b = nodes[k.b], x = px(a) + (px(b) - px(a)) * k.t, y = py(a) + (py(b) - py(a)) * k.t; const g = ctx.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.35, 'rgba(111,227,255,0.55)'); g.addColorStop(1, 'rgba(111,227,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, 6.283); ctx.fill(); return true; });
      if (!document.hidden) requestAnimationFrame(draw);
    };
    draw();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(draw); });
  }

  // Pipeline demo: two items, one routine, one that needs a person
  const pipe = document.querySelector('[data-pipe]');
  if (pipe) {
    const sts = [...pipe.querySelectorAll('[data-st]')], person = pipe.querySelector('.person'), packet = pipe.querySelector('[data-packet]'), fill = pipe.querySelector('[data-fill]'), log = pipe.querySelector('[data-log]');
    const xs = [70, 243, 416, 590, 763, 930];
    const items = [
      { low: false, lines: ['Invoice 1042 arrives from a known supplier', 'Rules: PDF, within limit, no duplicate', 'AI: 9 fields read, matches the order (0.94)', 'Gate: confident, continue', 'Action: draft bill created in accounting', 'Logged · 14 seconds end to end'] },
      { low: true, lines: ['Invoice 1043 arrives from a new supplier', 'Rules: new supplier, extra checks', 'AI: amount is 3× the usual order (0.61)', 'Gate: unsure, sent to a person', 'Person approved with a note · action done', 'Logged with the approval trail'] },
    ];
    let idx = 0, step = 0, playing = false, t = 0;
    const addLog = (txt, cls) => { const li = document.createElement('li'); li.textContent = txt; if (cls) li.className = cls; log.appendChild(li); while (log.children.length > 4) log.removeChild(log.firstChild); };
    const place = (x, y) => { packet.setAttribute('cx', x); packet.setAttribute('cy', y); };
    const run = () => {
      if (!playing) return;
      const it = items[idx];
      sts.forEach((s, i) => { s.classList.toggle('on', i === step); s.classList.toggle('done', i < step); });
      person.classList.toggle('on', it.low && step === 3);
      fill.style.strokeDashoffset = String(860 * (1 - step / 5));
      place(xs[step], it.low && step === 3 ? 170 : 110);
      if (it.low && step === 3) place(710, 170);
      addLog(it.lines[step], step === 3 && it.low ? 'warn' : step === 5 ? 'ok' : '');
      step++;
      if (step > 5) { step = 0; idx = (idx + 1) % items.length; t = setTimeout(() => { log.innerHTML = ''; fill.style.strokeDashoffset = '860'; run(); }, 2600); }
      else t = setTimeout(run, step === 4 && it.low ? 2200 : 1400);
    };
    if (reduce) { sts.forEach((s) => s.classList.add('done')); fill.style.strokeDashoffset = '0'; items[1].lines.forEach((l, i) => addLog(l, i === 3 ? 'warn' : i === 5 ? 'ok' : '')); }
    else new IntersectionObserver((en) => { const vis = en.some((e) => e.isIntersecting); if (vis && !playing) { playing = true; run(); } else if (!vis) { playing = false; clearTimeout(t); } }, { threshold: 0.3 }).observe(pipe);
  }

  // Featured case: cycle the GST run
  const feat = document.querySelector('[data-feature]');
  if (feat) {
    const steps = [...feat.querySelectorAll('[data-fs]')], bar = feat.querySelector('[data-fs-bar]'); let k = 0, on = false, ft = 0;
    const go = () => { if (!on) return; steps.forEach((s, i) => { s.classList.toggle('on', i === k); s.classList.toggle('done', i < k); }); bar.style.width = `${(k / (steps.length - 1)) * 100}%`; k++; if (k > steps.length) { k = 0; ft = setTimeout(go, 1800); } else ft = setTimeout(go, k === steps.length ? 2400 : 1300); };
    if (reduce) { steps.forEach((s) => s.classList.add('done')); bar.style.width = '100%'; }
    else new IntersectionObserver((en) => { const vis = en.some((e) => e.isIntersecting); if (vis && !on) { on = true; go(); } else if (!vis) { on = false; clearTimeout(ft); } }, { threshold: 0.3 }).observe(feat);
  }

  // Project filters
  const filters = document.querySelectorAll('[data-filter]'), cards = document.querySelectorAll('[data-grid] .card');
  filters.forEach((b) => b.addEventListener('click', () => {
    filters.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    const f = b.dataset.filter; cards.forEach((c) => { c.classList.toggle('hide', f !== 'all' && !c.dataset.tags.includes(f)); });
  }));

  // Card tilt (desktop)
  if (matchMedia('(pointer: fine)').matches && !reduce) cards.forEach((c) => {
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `translateY(-6px) rotateX(${-y * 6}deg) rotateY(${x * 8}deg)`; });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });

  // Copy email
  const copyBtn = document.querySelector('[data-copy-btn]');
  copyBtn?.addEventListener('click', async (e) => {
    e.preventDefault(); e.stopPropagation();
    const text = document.querySelector('[data-copy]').dataset.copy;
    try { await navigator.clipboard.writeText(text); copyBtn.textContent = 'Copied'; copyBtn.classList.add('done'); setTimeout(() => { copyBtn.textContent = 'Copy'; copyBtn.classList.remove('done'); }, 1600); } catch { location.href = 'mailto:' + text; }
  });
})();
