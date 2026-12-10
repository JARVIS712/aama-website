// Page interactions. Everything degrades to a static page without JS
// and respects prefers-reduced-motion.

import { initAnalytics, track } from './analytics';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

/* ---------- Mobile nav ---------- */
function initNav() {
  const nav = $('#nav');
  const btn = $('.nav-toggle', nav!);
  if (!nav || !btn) return;
  const set = (open: boolean) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  $$('.nav-links a', nav).forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && set(false));
}

/* ---------- Hero: cell wipe between company photos ---------- */
function initHero() {
  const stage = $('#stage');
  if (!stage) return;
  const imgs: string[] = JSON.parse(stage.dataset.imgs || '[]');
  const pics = imgs.map((s) => { const i = new Image(); i.src = s; return i; });
  // Give the wipe cells the same cover crop the background uses.
  const fit = (n: number) => {
    const p = pics[n];
    if (!p.naturalWidth) return;
    const W = stage.clientWidth, H = stage.clientHeight;
    const k = Math.max(W / p.naturalWidth, H / p.naturalHeight);
    const bw = p.naturalWidth * k, bh = p.naturalHeight * k;
    stage.style.setProperty('--bw', `${bw}px`);
    stage.style.setProperty('--bh', `${bh}px`);
    stage.style.setProperty('--ox', `${(W - bw) / 2}px`);
    stage.style.setProperty('--oy', `${(H - bh) / 2}px`);
  };

  const cells = $('.cells', stage)!;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 12; c++) {
    const cell = document.createElement('i');
    cell.style.setProperty('--cx', String(c));
    cell.style.setProperty('--cy', String(r));
    cells.appendChild(cell);
  }
  const bg = $('.bg', stage)!;
  const sets = $$('.set', stage);
  const tabsEl = $('.tabs')!;
  const tabs = $$('.tab', tabsEl);
  let cur = 0, busy = false, visible = true;
  let timer: number | undefined;
  const WIPE = 17 * 24 + 320 + 60;

  if (!reduce) {
    // Reveal the first photo cell by cell.
    stage.style.setProperty('--cellbg', 'var(--bg)');
    stage.classList.add('snap', 'wipe');
    void stage.offsetWidth;
    stage.classList.remove('snap');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      stage.classList.remove('wipe');
      setTimeout(() => stage.style.setProperty('--cellbg', 'transparent'), WIPE + 100);
    }));
  }

  const go = (n: number) => {
    if (n === cur || busy) return;
    busy = true;
    stage.style.setProperty('--cellbg', 'transparent');
    fit(n);
    stage.style.setProperty('--next', `url(${imgs[n]})`);
    sets[cur].classList.remove('is-on');
    tabs.forEach((t, i) => {
      t.classList.toggle('is-on', i === n);
      t.setAttribute('aria-selected', i === n ? 'true' : 'false');
    });
    stage.setAttribute('aria-label', sets[n].dataset.alt || '');
    stage.classList.add('wipe');
    setTimeout(() => {
      bg.style.backgroundImage = `url(${imgs[n]})`;
      stage.classList.add('snap');
      stage.classList.remove('wipe');
      void stage.offsetWidth;
      stage.classList.remove('snap');
      sets[n].classList.add('is-on');
      cur = n;
      busy = false;
    }, reduce ? 0 : WIPE);
  };
  const arm = () => {
    clearInterval(timer);
    if (reduce) { tabsEl.classList.add('paused'); return; }
    timer = window.setInterval(() => {
      if (visible && !document.hidden) go((cur + 1) % imgs.length);
    }, 8000);
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => {
    track('company_tab_selected', { company: t.dataset.company });
    go(i); arm();
  }));
  tabsEl.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    const n = (cur + (k === 'ArrowRight' ? 1 : imgs.length - 1)) % imgs.length;
    go(n); tabs[n].focus(); arm();
  });
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(stage);
  arm();
}

/* ---------- Isometric stack ---------- */
function initStack() {
  const svg = $<SVGSVGElement>('#stack');
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const cx = 517, cy = 350, N = 7, s = 40, ax = s * Math.cos(Math.PI / 6), ay = s * 0.5, TH = 9;
  const C = { g: '#1D3B3A', e: '#2F8F76', ink: '#0C1312', face: '#F5F8F6', tint: '#D9E5E1', wl: '#D0DED9', wr: '#BFD1CB' };
  type P = [number, number];
  const iso = (i: number, j: number): P => [cx + (i - j) * ax, cy + (i + j) * ay];
  const pts = (a: P[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const mk = (t: string, a: Record<string, string | number>, p: Element = svg) => {
    const e = document.createElementNS(NS, t);
    for (const k in a) e.setAttribute(k, String(a[k]));
    p.appendChild(e);
    return e;
  };
  const set = (e: Element, a: Record<string, string | number>) => { for (const k in a) e.setAttribute(k, String(a[k])); };
  const cell = (i: number, j: number, m = 0): P[] => [iso(i + m, j + m), iso(i + 1 - m, j + m), iso(i + 1 - m, j + 1 - m), iso(i + m, j + 1 - m)];
  const up = (a: P[], h: number): P[] => a.map((p) => [p[0], p[1] - h]);

  const defs = mk('defs', {});
  const pat = mk('pattern', { id: 'hatch', width: 5, height: 5, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(60)' }, defs);
  mk('rect', { width: 5, height: 5, fill: C.face }, pat);
  mk('line', { x1: 0, y1: 0, x2: 0, y2: 5, stroke: C.g, 'stroke-width': 1.5 }, pat);

  const A = iso(0, 0), B = iso(N, 0), Cc = iso(N, N), D = iso(0, N);
  const line = { stroke: C.g, 'stroke-width': 1, 'stroke-linejoin': 'round' };

  const block = (g: Element, i: number, j: number, h: number, top: string, strong: boolean) => {
    const b = cell(i, j, 0.2), t = up(b, h);
    mk('polygon', { points: pts([b[3], b[2], t[2], t[3]]), fill: strong ? '#2A6B5C' : C.wl, ...line }, g);
    mk('polygon', { points: pts([b[2], b[1], t[1], t[2]]), fill: strong ? C.g : C.wr, ...line }, g);
    mk('polygon', { points: pts(t), fill: top, ...line }, g);
  };

  const plate = (k: number) => {
    const g = mk('g', {});
    mk('polygon', { points: pts([D, Cc, [Cc[0], Cc[1] + TH], [D[0], D[1] + TH]]), fill: C.wl, ...line }, g);
    mk('polygon', { points: pts([Cc, B, [B[0], B[1] + TH], [Cc[0], Cc[1] + TH]]), fill: C.wr, ...line }, g);
    let d = 'M' + pts([A, B, Cc, D]).split(' ').join(' L') + 'Z';
    if (k === 1) d += ' M' + pts(cell(5, 5)).split(' ').join(' L') + 'Z';
    mk('path', { d, fill: C.face, 'fill-opacity': 0.93, 'fill-rule': 'evenodd' }, g);
    if (k === 1) for (let q = 0; q < N; q++) if (q !== 5) mk('polygon', { points: pts(cell(5, q)), fill: C.tint }, g);
    for (let n = 1; n < N; n++) {
      const a = iso(n, 0), b = iso(n, N), c = iso(0, n), e = iso(N, n);
      mk('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.g, 'stroke-opacity': 0.2 }, g);
      mk('line', { x1: c[0], y1: c[1], x2: e[0], y2: e[1], stroke: C.g, 'stroke-opacity': 0.2 }, g);
    }
    if (k === 0) {
      [[2, 1], [3, 4], [1, 5], [4, 2], [0, 2]].forEach((m) =>
        mk('polygon', { points: pts(cell(m[0], m[1])), fill: C.e, 'fill-opacity': 0.22, stroke: C.e, 'stroke-width': 1 }, g));
      mk('polygon', { points: pts(cell(5, 5)), fill: C.g, stroke: C.g, 'stroke-width': 1 }, g);
    }
    if (k === 1) {
      const h = cell(5, 5);
      mk('polygon', { points: pts([h[0], h[1], [h[1][0], h[1][1] + TH], [h[0][0], h[0][1] + TH]]), fill: C.wl, ...line }, g);
      mk('polygon', { points: pts([h[0], h[3], [h[3][0], h[3][1] + TH], [h[0][0], h[0][1] + TH]]), fill: C.wr, ...line }, g);
      mk('polygon', { points: pts(h), fill: 'none', ...line, 'stroke-width': 1.2 }, g);
      mk('polygon', { points: pts(cell(5, 3)), fill: 'url(#hatch)', ...line, 'stroke-width': 1.2 }, g);
      mk('polygon', { points: pts(cell(5, 1)), fill: C.ink, stroke: C.ink, 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, g);
    }
    if (k === 2) {
      [[1, 2], [3, 0], [0, 5], [2, 4], [3, 3]].forEach((m) => block(g, m[0], m[1], 10, C.face, false));
      [[5, 1], [5, 3], [5, 5]].forEach((m) => block(g, m[0], m[1], 12, C.e, true));
    }
    mk('polygon', { points: pts([A, B, Cc, D]), fill: 'none', ...line, 'stroke-width': 1.3 }, g);
    return g;
  };

  const plates = [plate(0), plate(1), plate(2)];
  const ov = mk('g', {});
  const xEnd = B[0] + 58, xGl = B[0] + 74;
  const yF = (x: number, z: number) => (cy + N * ay - z) + N * ay * (1 - Math.abs(x - cx) / (N * ax));

  const posts = [D[0], B[0]].map((x) => mk('line', { x1: x, x2: x, stroke: C.g, 'stroke-width': 1, 'stroke-dasharray': '3 5', 'stroke-opacity': 0.7 }, ov));

  type Req = { j: number; t: 'media' | 'service' | 'product'; label: string; x: number; y: number; h1: Element; v1: Element; h2?: Element; v2?: Element; lead: Element; end: Element; mark: Element; gl: Element; tx: Element; an?: Element };
  const reqs: Req[] = ([
    { j: 1, t: 'media', label: 'Media' },
    { j: 3, t: 'service', label: 'Services' },
    { j: 5, t: 'product', label: 'Products' },
  ] as const).map((q, idx) => {
    const b = iso(5.5, q.j + 0.5);
    const dash = { x1: b[0], x2: b[0], stroke: C.g, 'stroke-width': 1.2, 'stroke-dasharray': '2 4' };
    const solid = { x1: b[0], x2: b[0], stroke: C.g, 'stroke-width': 1.6 };
    const r: Req = {
      ...q, x: b[0], y: b[1],
      h1: mk('line', dash, ov), v1: mk('line', solid, ov),
      lead: null as unknown as Element, end: null as unknown as Element, mark: null as unknown as Element,
      gl: null as unknown as Element, tx: null as unknown as Element,
    };
    if (q.t === 'product') { r.h2 = mk('line', dash, ov); r.v2 = mk('line', solid, ov); }
    r.lead = mk('line', { stroke: C.ink, 'stroke-opacity': 0.5 }, ov);
    r.end = mk('circle', { r: 2.5, cx: xEnd, fill: C.ink }, ov);
    r.mark = mk('circle', { r: 4.5, cx: b[0], fill: '#fff', stroke: C.g, 'stroke-width': 1.6 }, ov);
    r.gl = mk('rect', { x: xGl, width: 10, height: 10, fill: q.t === 'product' ? C.e : q.t === 'service' ? 'url(#hatch)' : C.ink, stroke: q.t === 'service' ? C.g : 'none' }, ov);
    r.tx = mk('text', { x: xGl + 19 }, ov);
    r.tx.textContent = q.label;
    if (!reduce) {
      const dot = mk('circle', { r: 3.5, cx: b[0], cy: -40, opacity: 0, fill: C.e }, ov);
      r.an = mk('animate', { attributeName: 'cy', dur: '3.6s', begin: `${idx * 0.5}s`, repeatCount: 'indefinite', keyTimes: '0;0.55;1', calcMode: 'spline', keySplines: '.4 0 .6 1;0 0 1 1' }, dot);
      mk('animate', { attributeName: 'opacity', dur: '3.6s', begin: `${idx * 0.5}s`, repeatCount: 'indefinite', keyTimes: '0;0.08;0.55;0.7;1', values: '0;1;1;0;0' }, dot);
    }
    return r;
  });

  const labels = [
    { t: 'Engineering', d: ['Shared AI, data', 'and security'] },
    { t: 'Companies', d: ['Five teams,', 'one standard'] },
    { t: 'People', d: ['Students, readers,', 'voters, businesses'] },
  ].map((p) => ({
    lead: mk('line', { x1: D[0] - 8, x2: D[0] - 58, stroke: C.ink, 'stroke-opacity': 0.5 }, ov),
    end: mk('circle', { r: 2.5, cx: D[0] - 58, fill: C.ink }, ov),
    tt: Object.assign(mk('text', { x: D[0] - 74, 'text-anchor': 'end', class: 'lt' }, ov), { textContent: p.t }),
    d1: Object.assign(mk('text', { x: D[0] - 74, 'text-anchor': 'end', class: 'ld' }, ov), { textContent: p.d[0] }),
    d2: Object.assign(mk('text', { x: D[0] - 74, 'text-anchor': 'end', class: 'ld' }, ov), { textContent: p.d[1] }),
  }));

  const draw = (gap: number) => {
    const z = [0, gap, 2 * gap];
    plates.forEach((g, k) => g.setAttribute('transform', `translate(0,${(-z[k]).toFixed(1)})`));
    posts.forEach((p) => set(p, { y1: D[1] - z[2], y2: D[1] }));
    reqs.forEach((q) => {
      const y0 = q.y - z[2] + 9, y1 = q.y - z[1], y2 = q.y;
      const f2 = Math.min(y1, yF(q.x, z[2]) + TH);
      set(q.h1, { y1: y0, y2: f2 }); set(q.v1, { y1: f2, y2: y1 });
      let yEnd = y1;
      if (q.h2 && q.v2) {
        const f1 = Math.min(y2, yF(q.x, z[1]) + TH);
        set(q.h2, { y1, y2: f1 }); set(q.v2, { y1: f1, y2 });
        yEnd = y2;
      }
      set(q.mark, { cy: yEnd });
      set(q.lead, { x1: q.x + 9, y1: yEnd, x2: xEnd, y2: yEnd });
      set(q.end, { cy: yEnd });
      set(q.gl, { y: yEnd - 5 });
      set(q.tx, { y: yEnd + 5 });
      if (q.an) q.an.setAttribute('values', `${(y0 - 4).toFixed(1)};${yEnd.toFixed(1)};${yEnd.toFixed(1)}`);
    });
    labels.forEach((p, k) => {
      const y = D[1] - z[k];
      set(p.lead, { y1: y, y2: y }); set(p.end, { cy: y });
      set(p.tt, { y: y + 7 }); set(p.d1, { y: y + 31 }); set(p.d2, { y: y + 51 });
    });
  };

  let gap = 160, target = 160, raf = 0;
  draw(gap);
  const tick = () => {
    gap += (target - gap) * 0.12;
    if (Math.abs(target - gap) < 0.2) { gap = target; raf = 0; } else raf = requestAnimationFrame(tick);
    draw(gap);
  };
  if (!reduce) {
    window.addEventListener('scroll', () => {
      const rc = svg.getBoundingClientRect(), vh = window.innerHeight;
      const t = (rc.top + rc.height / 2 - vh / 2) / vh;
      const p = Math.max(0, Math.min(1, Math.abs(t) * 1.25));
      target = 160 - 46 * p * p;
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
  }
}

/* ---------- How we work: step through the record ---------- */
function initSteps() {
  const steps = $('#steps'), rec = $('#rec');
  if (!steps || !rec) return;
  const lis = Array.from(steps.children) as HTMLElement[];
  let at = 2;
  let t: number | undefined;
  const show = (n: number) => {
    at = n;
    rec.setAttribute('data-step', String(n));
    lis.forEach((li, i) => { li.classList.toggle('is-on', i === n); li.classList.toggle('is-done', i < n); });
  };
  show(2);
  lis.forEach((li, i) => {
    li.addEventListener('mouseenter', () => { clearInterval(t); show(i); });
    li.addEventListener('click', () => { clearInterval(t); show(i); });
  });
  if (!reduce) {
    new IntersectionObserver((e) => {
      clearInterval(t);
      if (e[0].isIntersecting) t = window.setInterval(() => show((at + 1) % 3), 2600);
    }, { threshold: 0.5 }).observe(steps);
  }
}

/* ---------- People strip ---------- */
function initStrip() {
  const inds = $$('.ind');
  inds.forEach((el) => {
    const on = () => inds.forEach((o) => o.classList.toggle('is-on', o === el));
    el.addEventListener('mouseenter', on);
    el.addEventListener('focus', on);
    el.addEventListener('click', on);
  });
}

/* ---------- Reveal on scroll ---------- */
function initReveal() {
  const els = $$('.rv');
  if (reduce) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}

initAnalytics();
initNav();
initHero();
initStack();
initSteps();
initStrip();
initReveal();
