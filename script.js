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
  const cards = document.querySelectorAll('[data-grid] .card');
  buttons.forEach(b => b.addEventListener('click', () => {
    buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.filter;
    cards.forEach(c => { c.hidden = f !== 'all' && c.dataset.cat !== f; });
  }));
})();
