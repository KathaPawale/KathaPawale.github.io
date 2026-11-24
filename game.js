/* Katha Pawale · game layer
   HUD (level + XP bar), level banners as each section opens, sections warp in, achievements,
   cursor spark trail, click shockwave + "+XP" pop, cursor light. Respects prefers-reduced-motion. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ── levels = page sections ── */
  const secs = [$('.hero'), ...$$('main > section.section')].filter(Boolean);
  const names = secs.map((s, i) => (i === 0 ? 'Start' : ($('.kicker', s)?.textContent.trim() || s.id || 'Level')));
  const total = secs.length;
  const pad = (n) => String(n).padStart(2, '0');

  /* ── HUD ── */
  const hud = el('div', 'hud', `<div class="hud-row"><span class="hud-lv">LVL <b data-hud-n>01</b><i>/${pad(total)}</i></span><span class="hud-name" data-hud-name>Start</span></div><div class="hud-xp"><i data-hud-bar></i></div><div class="hud-row hud-sub"><span>XP <b data-hud-xp>0</b></span><span data-hud-pct>0%</span></div>`);
  hud.setAttribute('aria-hidden', 'true');
  document.body.appendChild(hud);
  const hudN = $('[data-hud-n]'), hudName = $('[data-hud-name]'), hudBar = $('[data-hud-bar]'), hudXp = $('[data-hud-xp]'), hudPct = $('[data-hud-pct]');
  let xp = 0, xpShown = 0, cur = 0;
  const addXp = (n) => { xp += n; };
  const xpLoop = () => { if (Math.abs(xp - xpShown) > 0.5) { xpShown += (xp - xpShown) * 0.15; hudXp.textContent = Math.round(xpShown).toLocaleString(); } requestAnimationFrame(xpLoop); };
  xpLoop();

  /* ── level banner ── */
  const banner = el('div', 'lv-banner', '<div class="lv-stripe"></div><div class="lv-text"><span class="lv-k">LEVEL <b data-lv-n></b></span><strong data-lv-name></strong></div>');
  banner.setAttribute('aria-hidden', 'true');
  document.body.appendChild(banner);
  let bannerT = 0;
  const showBanner = (i) => {
    if (reduce || document.body.classList.contains('loading')) return;
    $('[data-lv-n]', banner).textContent = pad(i + 1); $('[data-lv-name]', banner).textContent = names[i];
    banner.classList.remove('run'); void banner.offsetWidth; banner.classList.add('run');
    clearTimeout(bannerT); bannerT = setTimeout(() => banner.classList.remove('run'), 1500);
  };

  /* ── achievements ── */
  const toasts = el('div', 'toasts'); toasts.setAttribute('aria-live', 'polite'); document.body.appendChild(toasts);
  const got = new Set();
  const achieve = (id, title, text, bonus = 100) => {
    if (got.has(id)) return; got.add(id); addXp(bonus);
    const t = el('div', 'toast', `<span class="t-ico">🏆</span><span><small>Achievement unlocked · +${bonus} XP</small><b>${title}</b><em>${text}</em></span>`);
    toasts.appendChild(t); requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); t.classList.add('out'); setTimeout(() => t.remove(), 600); }, 3600);
  };

  /* ── sections warp in the first time they open ── */
  const seen = new Set([0]);
  const prep = (s) => [...s.children].filter((c) => c.offsetParent !== null || getComputedStyle(c).position === 'fixed');
  if (!reduce) secs.slice(1).forEach((s) => { const r = s.getBoundingClientRect(); if (r.top > innerHeight * 0.9) s.classList.add('lv-wait'); });
  const enter = (i) => {
    const s = secs[i]; if (!s.classList.contains('lv-wait')) return;
    s.classList.remove('lv-wait');
    prep(s).forEach((c, k) => c.animate(
      [{ opacity: 0, transform: 'perspective(1200px) translateY(90px) rotateX(14deg) scale(.94)', filter: 'blur(6px)' },
       { opacity: 1, transform: 'none', filter: 'blur(0)' }],
      { duration: 1100, delay: k * 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  };
  const lio = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return; const i = secs.indexOf(en.target);
    enter(i);
    if (!seen.has(i)) { seen.add(i); addXp(150); }
    if (seen.size === total) achieve('all', 'Completionist', 'You explored every level.', 300);
  }), { threshold: 0.18 });
  secs.forEach((s) => lio.observe(s));

  /* ── current level + XP bar follow scroll ── */
  let ticking = false; const bannered = new Set([0]);
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
    hudBar.style.transform = `scaleX(${p})`; hudPct.textContent = Math.round(p * 100) + '%';
    const mid = innerHeight * 0.45; let k = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) k = i; });
    if (k !== cur) { cur = k; hudN.textContent = pad(k + 1); hudName.textContent = names[k]; hud.classList.remove('bump'); void hud.offsetWidth; hud.classList.add('bump'); if (!bannered.has(k)) { bannered.add(k); showBanner(k); } }
    hud.classList.toggle('dim', p > 0.97);
    if (p > 0.25) achieve('steps', 'First steps', 'A quarter of the way in.', 50);
    if (secs[k]?.id === 'showcase') achieve('loot', 'Treasure found', 'You reached the selected work.', 100);
    if (p > 0.985) achieve('end', 'Quest complete', 'You reached the end. Say hi below!', 200);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  let clicks = 0;
  document.addEventListener('click', (e) => {
    const hit = e.target.closest('a, button, .card'); if (!hit) return;
    addXp(10); if (++clicks === 8) achieve('click', 'Button masher', 'You clicked around a lot. Nice.', 80);
    if (hit.matches('a[href^="mailto:"], a[href*="linkedin"]')) achieve('hi', 'Party member', 'Thanks for reaching out!', 250);
  });

  if (reduce || !fine) return;

  /* ── cursor light + spark trail + click shockwave ── */
  const light = el('div', 'g-light'); light.setAttribute('aria-hidden', 'true'); document.body.appendChild(light);
  const cv = el('canvas', 'g-fx'); cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const cx = cv.getContext('2d'); const dpr = Math.min(devicePixelRatio || 1, 1.5); let W = 0, H = 0;
  const size = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener('resize', size);
  const cols = ['111,227,255', '124,58,237', '59,130,246', '167,139,250'];
  let parts = [], rings = [], pops = [], mx = W / 2, my = H / 2, lx = mx, ly = my, gx = mx, gy = my, running = false;
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  addEventListener('pointermove', (e) => {
    mx = e.clientX; my = e.clientY; const dx = mx - lx, dy = my - ly, sp = Math.hypot(dx, dy);
    const n = Math.min(4, Math.floor(sp / 10));
    for (let i = 0; i < n; i++) { const t = i / Math.max(1, n); parts.push({ x: lx + dx * t, y: ly + dy * t, vx: (Math.random() - 0.5) * 1.2 - dx * 0.02, vy: (Math.random() - 0.5) * 1.2 - dy * 0.02, l: 1, s: 1.5 + Math.random() * 2.2, c: cols[(Math.random() * cols.length) | 0] }); }
    if (parts.length > 260) parts.splice(0, parts.length - 260);
    lx = mx; ly = my; kick();
  }, { passive: true });
  addEventListener('pointerdown', (e) => {
    const x = e.clientX, y = e.clientY;
    rings.push({ x, y, r: 4, l: 1 }, { x, y, r: 0, l: 1.3 });
    for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, v = 2 + Math.random() * 5; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, s: 2 + Math.random() * 2, c: cols[(Math.random() * cols.length) | 0] }); }
    if (e.target.closest('a, button, .card')) pops.push({ x, y, l: 1, t: '+10 XP' });
    kick();
  });
  const frame = () => {
    cx.clearRect(0, 0, W, H);
    gx += (mx - gx) * 0.08; gy += (my - gy) * 0.08; light.style.transform = `translate(${gx}px, ${gy}px)`;
    cx.globalCompositeOperation = 'lighter';
    parts = parts.filter((p) => { p.x += p.vx; p.y += p.vy; p.vx *= 0.94; p.vy = p.vy * 0.94 + 0.03; p.l -= 0.028; if (p.l <= 0) return false; cx.fillStyle = `rgba(${p.c},${p.l})`; cx.beginPath(); cx.arc(p.x, p.y, p.s * p.l, 0, 6.283); cx.fill(); return true; });
    rings = rings.filter((r) => { r.r += 3.2; r.l -= 0.035; if (r.l <= 0) return false; cx.strokeStyle = `rgba(111,227,255,${Math.min(1, r.l)})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(r.x, r.y, r.r, 0, 6.283); cx.stroke(); return true; });
    cx.globalCompositeOperation = 'source-over';
    pops = pops.filter((p) => { p.y -= 1.1; p.l -= 0.02; if (p.l <= 0) return false; cx.font = '700 14px "JetBrains Mono", monospace'; cx.textAlign = 'center'; cx.fillStyle = `rgba(111,227,255,${p.l})`; cx.shadowColor = 'rgba(124,58,237,.8)'; cx.shadowBlur = 10; cx.fillText(p.t, p.x, p.y - 18); cx.shadowBlur = 0; return true; });
    const still = Math.abs(mx - gx) < 0.5 && Math.abs(my - gy) < 0.5;
    if (parts.length || rings.length || pops.length || !still) requestAnimationFrame(frame); else running = false;
  };
  kick();
})();
