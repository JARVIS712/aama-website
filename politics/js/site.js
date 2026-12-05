(() => {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const T = window.AAMA_I18N || {};
  const X = window.AAMA_I18N_X || {};
  const root = document.documentElement;
  root.classList.add('js');

  // ---------- language ----------
  const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
  const lookup = (lang, path) => {
    const [head, ...rest] = path.split('.');
    const src = head === 'x' ? X : T;
    const p = head === 'x' ? rest.join('.') : path;
    const v = get(src[lang], p);
    return v == null ? get(src.en, p) : v;
  };
  let lang = 'en';
  try { lang = localStorage.getItem('aama-lang') || 'en'; } catch {}
  if (!T[lang]) lang = 'en';

  function applyLang(l) {
    lang = l;
    root.lang = l;
    root.dataset.lang = l;
    document.querySelectorAll('[data-t]').forEach((el) => {
      const v = lookup(l, el.dataset.t);
      if (typeof v === 'string') el.textContent = v;
    });
    document.querySelectorAll('[data-t-ph]').forEach((el) => {
      const v = lookup(l, el.dataset.tPh);
      if (typeof v === 'string') el.placeholder = v;
    });
    // explainer pages have their own Tamil and Sinhala builds under ta/ and si/
    document.querySelectorAll('[data-lhref]').forEach((a) => { a.href = a.dataset.lhref + (l === 'en' ? '' : l + '/'); });
    document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    document.querySelectorAll('[data-form]').forEach((f) => f._render && f._render());
    try { localStorage.setItem('aama-lang', l); } catch {}
  }
  document.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => applyLang(b.dataset.lang)));
  applyLang(lang);

  // ---------- drawing helpers ----------
  const el = (name, attrs) => {
    const n = document.createElementNS(SVGNS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  // data-ticks="cx,cy,rOuter,rInner,count,majorEvery"
  document.querySelectorAll('[data-ticks]').forEach((g) => {
    const [cx, cy, r1, r2, n, major] = g.dataset.ticks.split(',').map(Number);
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const isMajor = major && i % major === 0;
      const inner = isMajor ? r2 - (r1 - r2) * 0.9 : r2;
      const c = Math.cos(a), s = Math.sin(a);
      d += `M${(cx + c * r1).toFixed(2)} ${(cy + s * r1).toFixed(2)}L${(cx + c * inner).toFixed(2)} ${(cy + s * inner).toFixed(2)}`;
    }
    g.appendChild(el('path', { d, stroke: 'currentColor', fill: 'none', 'stroke-width': g.closest('.dial') ? 2 : 1 }));
  });

  // data-hatch="x1,y1,x2,y2,count": short cross ticks along a line
  document.querySelectorAll('[data-hatch]').forEach((g) => {
    const [x1, y1, x2, y2, n] = g.dataset.hatch.split(',').map(Number);
    const len = Math.hypot(x2 - x1, y2 - y1);
    const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const px = -uy * 7, py = ux * 7;
    let d = '';
    for (let i = 1; i < n; i++) {
      const x = x1 + (x2 - x1) * (i / n), y = y1 + (y2 - y1) * (i / n);
      d += `M${(x - px).toFixed(1)} ${(y - py).toFixed(1)}L${(x + px).toFixed(1)} ${(y + py).toFixed(1)}`;
    }
    g.appendChild(el('path', { d, stroke: 'currentColor', fill: 'none' }));
  });

  // data-fan="x,y,length,fromDeg,toDeg,count"
  document.querySelectorAll('[data-fan]').forEach((g) => {
    const [x, y, len, a0, a1, n] = g.dataset.fan.split(',').map(Number);
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = ((a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI) / 180;
      d += `M${x} ${y}L${(x + Math.cos(a) * len).toFixed(1)} ${(y + Math.sin(a) * len).toFixed(1)}`;
    }
    const r = len, s = (a0 * Math.PI) / 180, e = (a1 * Math.PI) / 180;
    d += `M${(x + Math.cos(s) * r).toFixed(1)} ${(y + Math.sin(s) * r).toFixed(1)}A${r} ${r} 0 0 1 ${(x + Math.cos(e) * r).toFixed(1)} ${(y + Math.sin(e) * r).toFixed(1)}`;
    g.appendChild(el('path', { d }));
  });

  // data-waves="xStart,xEnd,yMid": four signals that converge on one point.
  // Redrawn with a phase that follows the scroll position, as in the reference.
  const waveSets = [...document.querySelectorAll('[data-waves]')].map((g) => {
    const [x0, x1, ym] = g.dataset.waves.split(',').map(Number);
    const lines = [0, 1, 2, 3].map(() => g.appendChild(el('polyline', {})));
    return { g, x0, x1, ym, lines };
  });
  const rows = [60, 160, 260, 360];
  const shapes = [
    (t) => Math.sin(t * 0.9) * 0.6 + 0.4 * Math.sin(t * 0.23),
    (t) => 0.55 + 0.45 * Math.sin(t * 0.11 + 1),
    () => 0.8,
    (t) => 0.4 + 0.6 * Math.abs(Math.sin(t * 0.37) * Math.cos(t * 0.13 + 2))
  ];
  function drawWaves(phase) {
    waveSets.forEach(({ x0, x1, ym, lines }) => {
      rows.forEach((yr, idx) => {
        const N = 600;
        let pts = '';
        for (let i = 0; i <= N; i++) {
          const f = i / N;
          const x = x0 + (x1 - x0) * f;
          const k = Math.max(0, (f - 0.45) / 0.55);
          const ease = k * k * (3 - 2 * k);
          const yBase = yr + (ym - yr) * ease;
          const t = i * 1.5 + phase * 40;
          const amp = 34 * (1 - ease * 0.96) * Math.abs(shapes[idx](t / 6 + phase * (idx + 1) * 0.3));
          const freq = idx === 3 ? 1.9 + Math.sin(t * 0.05) * 0.8 : 1.15;
          const noise = idx === 3 ? Math.sin(t * 2.7) * 0.35 : 0;
          const y = yBase + amp * (Math.sin(t * freq * 0.66 + phase * 6) + noise);
          pts += x.toFixed(1) + ',' + y.toFixed(1) + ' ';
        }
        lines[idx].setAttribute('points', pts);
      });
    });
  }
  drawWaves(0);

  // ---------- nav ----------
  const nav = document.querySelector('.nav');
  const btn = document.querySelector('.menu-btn');
  const menu = document.getElementById('menu');
  const setOpen = (open) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open;
  };
  btn.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // ---------- forms ----------
  document.querySelectorAll('[data-form]').forEach((form) => {
    const input = form.querySelector('input');
    const button = form.querySelector('button');
    const status = form.querySelector('.status');
    let state = 'idle';
    form._render = () => {
      const t = (k) => lookup(lang, 'deploy.' + k);
      button.textContent = state === 'sending' ? t('sendingLabel') : state === 'done' ? t('sentLabel') : t('cta');
      status.textContent = { sending: t('statusSending'), done: t('statusDone'), err: t('statusErr'), fail: t('statusFail') }[state] || '';
      status.className = 'status' + (state === 'done' ? ' ok' : state === 'err' || state === 'fail' ? ' bad' : '');
      button.disabled = input.disabled = state === 'sending' || state === 'done';
    };
    const set = (s) => { state = s; form._render(); };
    input.addEventListener('input', () => { if (state === 'err' || state === 'fail') set('idle'); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (state === 'sending') return;
      const email = input.value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) return set('err');
      set('sending');
      try {
        const res = await fetch('https://formspree.io/f/mwlevwwn', {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, language: lang, source: form.closest('.hero') ? 'hero' : 'contact' })
        });
        set(res.ok ? 'done' : 'fail');
        if (res.ok && window.posthog) window.posthog.capture('contact_submitted', { source: form.closest('.hero') ? 'hero' : 'contact', language: lang });
      } catch {
        set('fail');
      }
    });
  });

  // ---------- scroll and pointer effects ----------
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sky = document.querySelector('.hero__sky img');
  const dial = document.querySelector('.cta__dial');
  const cta = document.querySelector('.cta');
  const band = document.querySelector('.band');
  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = window.scrollY;
    if (sky) sky.style.transform = `translate3d(0, ${(y * 0.12).toFixed(1)}px, 0)`;
    if (dial && cta) dial.style.setProperty('--rot', (cta.getBoundingClientRect().top * -0.018).toFixed(2) + 'deg');
    if (band) {
      const r = band.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) drawWaves(y * 0.011);
    }
  };
  if (!still) {
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    frame();
  }

  // the temple plate tilts slightly and catches a light that follows the pointer
  const temple = document.querySelector('.mosaic__img');
  if (temple && !still && matchMedia('(hover: hover)').matches) {
    temple.addEventListener('pointermove', (e) => {
      const r = temple.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      const s = temple.style;
      s.setProperty('--ry', ((px - 0.5) * 3).toFixed(2) + 'deg');
      s.setProperty('--rx', ((0.5 - py) * 2).toFixed(2) + 'deg');
      s.setProperty('--tx', ((0.5 - px) * 14).toFixed(1) + 'px');
      s.setProperty('--ty', ((0.5 - py) * 10).toFixed(1) + 'px');
      s.setProperty('--lx', (px * 100).toFixed(1) + '%');
      s.setProperty('--ly', (py * 100).toFixed(1) + '%');
    });
    temple.addEventListener('pointerleave', () => {
      ['--ry', '--rx', '--tx', '--ty', '--lx', '--ly'].forEach((k) => temple.style.removeProperty(k));
    });
  }

  document.querySelectorAll('[data-year]').forEach((n) => (n.textContent = new Date().getFullYear()));
})();
