/* AADS site behaviour: nav, reveals, hub diagram, mockup animations, halftone art, contact form. */
(function () {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = (n) => getComputedStyle(doc).getPropertyValue(n).trim();
  const SVG = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const whenSeen = (node, fn, margin = '0px 0px -15% 0px') => {
    if (!node) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.disconnect(); fn(); } }), { rootMargin: margin });
    io.observe(node);
  };

  // ---------- nav ----------
  const nav = document.querySelector('.nav');
  const menu = document.querySelector('.nav__menu');
  const mnav = document.getElementById('mnav');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('is-scrolled', y > 8);
    nav.classList.toggle('is-hidden', y > 240 && y > lastY && !mnav.classList.contains('open'));
    lastY = y;
  }, { passive: true });
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', open);
    mnav.classList.toggle('open', open);
  });
  mnav.addEventListener('click', (e) => { if (e.target.tagName === 'A') menu.click(); });

  // ---------- reveal ----------
  const rv = document.querySelectorAll('.rv');
  const rio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const sib = [...e.target.parentElement.children].filter((c) => c.classList.contains('rv'));
    e.target.style.setProperty('--d', Math.min(sib.indexOf(e.target), 5) * 0.07 + 's');
    e.target.classList.add('in');
    rio.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  rv.forEach((n) => rio.observe(n));

  // ---------- hub diagram ----------
  const hub = document.getElementById('hub');
  const SOURCES = ['sales_invoice', 'purchase_order', 'stock_entry', 'payment_entry', 'salary_slip', 'whatsapp.message', 'web_order', 'bank_statement', 'vat_return', 'customer'];
  const BOLD = { 0: 1, 2: 1, 4: 1, 5: 1, 6: 1 };
  const OUTS = ['Zoho Books', 'ERPNext', 'Frappe HR', 'Website', 'AI assistant'];
  const KINDS = ['Retail', 'Wholesale', 'Clinic', 'Manufacturing'];
  const ROUTES = { // which outputs each source mostly feeds
    0: [0, 1, 4], 1: [1, 0], 2: [1, 3], 3: [0, 1], 4: [2], 5: [4, 1], 6: [3, 1], 7: [0, 1, 4], 8: [0, 1], 9: [1, 3, 4]
  };
  let hubState = null;
  function buildHub() {
    const narrow = innerWidth < 700;
    hub.querySelectorAll(':scope > :not(title)').forEach((n) => n.remove());
    const g = { src: [], out: [], inW: [], outW: [], kinds: [] };
    let W, H, cx, cy, cs;
    if (!narrow) {
      W = 1200; H = 440; cs = 80; cx = 560; cy = 220;
      hub.setAttribute('viewBox', `0 0 ${W} ${H}`);
      // business kinds
      const kx = 0;
      KINDS.forEach((k, i) => {
        const y = 140 + i * 48;
        const grp = el('g', { class: 'src', tabindex: 0, role: 'button', 'aria-label': `Show a ${k.toLowerCase()} business` }, hub);
        const box = el('rect', { class: 'box', x: kx, y: y - 18, width: 150, height: 34 }, grp);
        const t = el('text', { class: 't sans', x: kx + 14, y: y + 4 }, grp); t.textContent = k;
        g.kinds.push({ grp, box, t, y });
      });
      g.kindWire = el('path', { class: 'w' }, hub);
      el('path', { class: 'w', d: `M200 40 V400` }, hub);
      // sources
      SOURCES.forEach((s, i) => {
        const y = 40 + i * 40;
        el('path', { class: 'w', d: `M200 ${y} H214` }, hub);
        const t = el('text', { class: 't' + (BOLD[i] ? ' b' : ''), x: 226, y: y + 4 }, hub); t.textContent = s;
        const w = el('path', { class: 'w', d: `M370 ${y} H420 C470 ${y} 470 ${cy + (i - 4.5) * 4} ${cx - cs / 2} ${cy + (i - 4.5) * 4}` }, hub);
        const knot = el('circle', { class: 'knot', cx: 395, cy: y, r: 3 }, hub);
        g.src.push({ t, w, knot });
      });
      // outputs
      OUTS.forEach((o, i) => {
        const y = 100 + i * 60;
        const w = el('path', { class: 'w', d: `M${cx + cs / 2} ${cy + (i - 2) * 6} C${cx + 110} ${cy + (i - 2) * 6} ${cx + 90} ${y} ${cx + 150} ${y} H880` }, hub);
        const knot = el('circle', { class: 'knot', cx: 760, cy: y, r: 3 }, hub);
        const t = el('text', { class: 't sans b', x: 900, y: y + 5, 'text-anchor': 'end' }, hub); t.textContent = o;
        const w2 = el('path', { class: 'w', d: `M912 ${y} H940 C960 ${y} 960 ${cy} 980 ${cy}` }, hub);
        g.out.push({ t, w, w2, knot });
      });
      el('rect', { class: 'box sel', x: 980, y: cy - 18, width: 170, height: 36 }, hub);
      const tt = el('text', { class: 't sans b', x: 996, y: cy + 5 }, hub); tt.textContent = 'Your team';
    } else {
      W = 360; H = 420; cs = 48; cx = 182; cy = 210;
      hub.setAttribute('viewBox', `0 0 ${W} ${H}`);
      SOURCES.forEach((s, i) => {
        const y = 22 + i * 42;
        const t = el('text', { class: 't' + (BOLD[i] ? ' b' : ''), x: 0, y: y + 4, style: 'font-size:11px' }, hub); t.textContent = s;
        const w = el('path', { class: 'w', d: `M118 ${y} C150 ${y} 140 ${cy + (i - 4.5) * 3} ${cx - cs / 2} ${cy + (i - 4.5) * 3}` }, hub);
        const knot = el('circle', { class: 'knot', cx: 124, cy: y, r: 2.5 }, hub);
        g.src.push({ t, w, knot });
      });
      OUTS.forEach((o, i) => {
        const y = 90 + i * 60;
        const w = el('path', { class: 'w', d: `M${cx + cs / 2} ${cy + (i - 2) * 4} C${cx + 50} ${cy + (i - 2) * 4} ${cx + 30} ${y} ${cx + 66} ${y}` }, hub);
        const knot = el('circle', { class: 'knot', cx: cx + 66, cy: y, r: 2.5 }, hub);
        const t = el('text', { class: 't sans b', x: cx + 76, y: y + 4, style: 'font-size:12.5px' }, hub); t.textContent = o;
        g.out.push({ t, w, knot });
      });
    }
    // core
    el('rect', { class: 'core', x: cx - cs / 2, y: cy - cs / 2, width: cs, height: cs }, hub);
    const m = el('path', { class: 'core-m', d: 'M2 21 11 3h2l9 18h-6l-4-8.6L8 21z' }, hub);
    const ms = cs * 0.5 / 24;
    m.setAttribute('transform', `translate(${cx - 12 * ms} ${cy - 12 * ms}) scale(${ms})`);
    g.flowA = el('path', { class: 'w flow' }, hub);
    g.flowB = el('path', { class: 'w flow' }, hub);
    hubState = g;
    g.kinds.forEach((k, i) => {
      const pick = () => selectKind(i, true);
      k.grp.addEventListener('click', pick);
      k.grp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    selectKind(0);
    pulse();
  }
  let kind = 0, kindTimer = 0, pulseTimer = 0, userPicked = false;
  function selectKind(i, user) {
    const g = hubState; if (!g.kinds.length) return;
    if (user) userPicked = true;
    kind = i;
    g.kinds.forEach((k, j) => { k.box.classList.toggle('sel', j === i); k.t.classList.toggle('b', j === i); });
    const y = g.kinds[i].y;
    g.kindWire.setAttribute('d', `M150 ${y} H200`);
    g.kindWire.classList.add('on');
  }
  function pulse() {
    const g = hubState;
    clearTimeout(pulseTimer);
    const si = Math.floor(Math.random() * SOURCES.length);
    const r = ROUTES[si]; const oi = r[Math.floor(Math.random() * r.length)];
    g.src.forEach((s, i) => { const on = i === si; s.t.classList.toggle('on', on); s.w.classList.toggle('on', on); s.knot.classList.toggle('on', on); });
    g.out.forEach((o, i) => { const on = i === oi; o.t.classList.toggle('on', on); o.w.classList.toggle('on', on); o.knot.classList.toggle('on', on); if (o.w2) o.w2.classList.toggle('on', on); });
    if (!still) {
      [[g.flowA, g.src[si].w], [g.flowB, g.out[oi].w]].forEach(([f, src], n) => {
        f.setAttribute('d', src.getAttribute('d'));
        f.classList.remove('go'); void f.getBBox(); f.style.animationDelay = n * 0.55 + 's'; f.classList.add('go');
      });
      pulseTimer = setTimeout(pulse, 2200);
      if (!userPicked && g.kinds.length && Math.random() < 0.22) selectKind((kind + 1) % KINDS.length);
    }
  }
  if (hub) {
    buildHub();
    let wasNarrow = innerWidth < 700;
    addEventListener('resize', () => { const n = innerWidth < 700; if (n !== wasNarrow) { wasNarrow = n; buildHub(); } });
  }

  // ---------- config highlight ----------
  const cfg = document.querySelectorAll('#cfg li');
  if (cfg.length) {
    const seq = [10, 2, 5, 13];
    let k = 0;
    const step = () => { cfg.forEach((l) => l.classList.remove('hl')); cfg[seq[k % seq.length]].classList.add('hl'); k++; };
    step();
    if (!still) setInterval(step, 2400);
  }

  // ---------- terminal ----------
  const sh = document.getElementById('sh');
  const LINES = [
    ['p', '$ ./backup.sh --all'],
    ['d', 'Backing up 3 systems'],
    ['', 'erpnext    <span class="ok">ok</span>    2.1 GB    02:00'],
    ['', 'zoho       <span class="ok">ok</span>    export    02:04'],
    ['', 'website    <span class="ok">ok</span>    312 MB    02:06'],
    ['', ' '],
    ['', 'Copied to your Google Drive:'],
    ['d', 'backups/nightly/2026-12-03/'],
    ['', ' ']
  ];
  if (sh) {
    const cur = '<span class="p">$ </span><span class="cur"></span>';
    if (still) { sh.innerHTML = LINES.map(([c, t]) => `<div class="${c}">${t}</div>`).join('') + cur; }
    else {
      sh.innerHTML = cur;
      whenSeen(sh, () => {
        let i = 0;
        sh.innerHTML = '';
        const next = () => {
          if (i >= LINES.length) { sh.insertAdjacentHTML('beforeend', cur); return; }
          const [c, t] = LINES[i++];
          const line = document.createElement('div');
          line.className = c;
          sh.appendChild(line);
          if (c !== 'p') { line.innerHTML = t; setTimeout(next, 260); return; }
          let n = 0;
          const tick = setInterval(() => {
            line.textContent = t.slice(0, ++n);
            if (n >= t.length) { clearInterval(tick); setTimeout(next, 350); }
          }, 38);
        };
        next();
      });
    }
  }

  // ---------- chat ----------
  const chat = document.getElementById('chat');
  if (chat && !still) {
    const msgs = [...chat.children];
    msgs.forEach((m, i) => { if (i) m.classList.add('wait'); });
    whenSeen(chat, () => msgs.forEach((m, i) => setTimeout(() => m.classList.remove('wait'), i * 1100)));
  }

  // ---------- halftone art ----------
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul((y | 0) + 0x9e37, 0x165667b1);
    h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
  const ARTS = {
    // a tilted ring (seen at a low angle), shaded in halftone, slowly turning
    ring(ctx, w, h, t, c) {
      const cx = w * 0.6, cy = h * 0.48, R = w * 0.5, k = 0.3, rot = -0.2, s = 5;
      const cr = Math.cos(-rot), sr = Math.sin(-rot);
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
        const px = x - cx, py = y - cy;
        const qx = px * cr - py * sr, qy = (px * sr + py * cr) / k;
        const e = Math.hypot(qx, qy) / R;
        if (e < 0.66 || e > 1) continue;
        const u = (e - 0.66) / 0.34;              // 0 inner edge, 1 outer edge
        const phi = Math.atan2(qy, qx);
        const front = qy > 0;
        const wave = 0.5 + 0.5 * Math.cos(phi * 2 - t * 0.35);
        let d = Math.pow(u, 0.7) * (front ? 0.95 : 0.5) * (0.35 + 0.65 * wave);
        if (hash(x, y) > d) continue;
        const acc = front && Math.cos(phi) < -0.2;
        ctx.fillStyle = acc ? c.acc : c.ink;
        ctx.globalAlpha = acc ? 0.95 : front ? 0.7 : 0.4;
        ctx.fillRect(x, y, 1.8, 1.8);
      }
      ctx.globalAlpha = 1;
    },
    // diagonal dash field
    field(ctx, w, h, t, c) {
      const s = 14;
      ctx.lineWidth = 1.2;
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
        const fx = x / w, fy = y / h;
        const v = Math.sin(fx * 5 - fy * 3 + t * 0.6) * 0.5 + 0.5;
        const d = fx * 0.9 * (0.4 + v * 0.6);
        if (hash(x, y) > d) continue;
        const L = 3 + v * 7;
        ctx.strokeStyle = fy > 0.45 && fx > 0.45 && v > 0.55 ? c.acc : c.dim;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + L * 0.82, y + L * 0.57); ctx.stroke();
      }
    },
    // concentric bands of dots
    arcs(ctx, w, h, t, c) {
      const cx = w * 1.02, cy = h * 1.12, s = 4;
      const bands = [[0.42, 0.58], [0.66, 0.8], [0.88, 1.0], [1.08, 1.2]];
      const D = Math.max(w, h);
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
        const r = Math.hypot(x - cx, y - cy) / D;
        const b = bands.find(([a, z]) => r >= a && r <= z);
        if (!b) continue;
        const u = (r - b[0]) / (b[1] - b[0]);
        const ang = Math.atan2(y - cy, x - cx);
        const d = Math.pow(1 - u, 1.6) * (0.55 + 0.45 * Math.sin(ang * 6 + t * 0.4));
        if (hash(x, y) > d) continue;
        ctx.fillStyle = u < 0.12 && hash(y, x) < 0.5 ? c.acc : c.ink;
        ctx.globalAlpha = 0.75;
        ctx.fillRect(x, y, 1.6, 1.6);
      }
      ctx.globalAlpha = 1;
    },
    // ellipse of dots with outlined squares, on the accent panel
    orbit(ctx, w, h, t, c) {
      const cx = w * 0.5, cy = h * 0.5, rx = w * 0.46, ry = h * 0.3, rot = -0.22, s = 4;
      ctx.strokeStyle = c.acci; ctx.lineWidth = 1;
      ctx.strokeRect(cx - w * 0.36, cy - h * 0.1, w * 0.32, h * 0.5);
      ctx.strokeRect(cx + w * 0.02 + Math.sin(t * 0.5) * 6, cy - h * 0.46, w * 0.32, h * 0.46);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
        const px = x - cx, py = y - cy;
        const qx = px * Math.cos(-rot) - py * Math.sin(-rot), qy = px * Math.sin(-rot) + py * Math.cos(-rot);
        const e = Math.hypot(qx / rx, qy / ry);
        if (e > 1 || e < 0.78) continue;
        const ang = Math.atan2(qy, qx);
        const d = Math.pow((e - 0.78) / 0.22, 0.6) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(ang + t * 0.35)));
        if (hash(x, y) > d) continue;
        ctx.fillStyle = c.acci; ctx.fillRect(x, y, 1.5, 1.5);
      }
      ctx.fillStyle = c.acci; ctx.fillRect(cx - 4, cy - 4, 8, 8);
    },
    // the AADS mark in dots
    mark(ctx, w, h, t, c) {
      if (!this._m || this._m.w !== w) {
        const o = document.createElement('canvas'); o.width = w; o.height = h;
        const oc = o.getContext('2d'); const sc = Math.min(w / 26, h / 24);
        oc.translate(0, h - 22 * sc); oc.scale(sc, sc);
        oc.fill(new Path2D('M2 21 11 3h2l9 18h-6l-4-8.6L8 21z')); oc.fillRect(10, 17, 4, 4);
        this._m = { w, d: oc.getImageData(0, 0, w, h).data };
      }
      const s = 5, D = this._m.d;
      for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) {
        if (!D[(y * w + x) * 4 + 3]) continue;
        const v = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(x * 0.02 - y * 0.015 + t * 0.7));
        if (hash(x, y) > v) continue;
        ctx.fillStyle = (x / w + (1 - y / h)) * 0.5 > 0.55 ? c.acc : c.ink;
        ctx.globalAlpha = 0.85; ctx.fillRect(x, y, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
    }
  };
  const colors = () => ({ acc: css('--acc'), ink: css('--ink'), dim: css('--dim'), acci: css('--acc-ink') });
  const arts = [...document.querySelectorAll('canvas[data-art]')].map((cv) => ({ cv, ctx: cv.getContext('2d'), fn: ARTS[cv.dataset.art], vis: false, w: 0, h: 0 }));
  const size = (a) => {
    const r = a.cv.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio || 1, 2);
    a.w = Math.round(r.width); a.h = Math.round(r.height);
    a.cv.width = a.w * dpr; a.cv.height = a.h * dpr; a.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const draw = (a, t) => { a.ctx.clearRect(0, 0, a.w, a.h); if (a.w && a.h) a.fn.call(ARTS, a.ctx, a.w, a.h, t, colors()); };
  const aio = new IntersectionObserver((es) => es.forEach((e) => { const a = arts.find((x) => x.cv === e.target); a.vis = e.isIntersecting; if (a.vis && still) draw(a, 0); }));
  arts.forEach((a) => { size(a); aio.observe(a.cv); });
  let tNow = 0;
  addEventListener('resize', () => arts.forEach((a) => { size(a); draw(a, tNow); }));
  arts.forEach((a) => draw(a, 0));
  if (!still) {
    let last = 0;
    const loop = (ms) => {
      requestAnimationFrame(loop);
      if (ms - last < 50) return; // ~20fps is plenty for slow drift
      last = ms; tNow = ms / 1000;
      arts.forEach((a) => { if (a.vis) draw(a, ms / 1000); });
    };
    requestAnimationFrame(loop);
  }

  // ---------- contact form ----------
  const NEED_SLUG = { 'Zoho / Frappe / ERPNext': 'zoho-frappe', 'Website or app': 'web-app', 'AI integration': 'ai', 'Managed IT': 'managed-it', 'Not sure yet': 'not-sure' };
  const form = document.getElementById('form');
  if (form) {
    const status = form.querySelector('.status');
    const btn = form.querySelector('button');
    const say = (msg, bad) => { status.textContent = msg; status.className = 'status' + (bad ? ' bad' : ''); };
    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = form.elements;
      const name = f.name.value.trim(), email = f.email.value.trim();
      let bad = null;
      if (!name) { f.name.setAttribute('aria-invalid', 'true'); bad = bad || f.name; }
      if (!/^\S+@\S+\.\S+$/.test(email)) { f.email.setAttribute('aria-invalid', 'true'); bad = bad || f.email; }
      if (bad) { say('Please add your name and a valid email.', true); bad.focus(); return; }
      const needs = [...form.querySelectorAll('input[name=need]:checked')].map((c) => c.value);
      btn.disabled = true; btn.textContent = 'Sending…'; say('');
      const data = { name, business: f.business.value.trim(), email, phone: f.phone.value.trim(), message: f.message.value.trim(), website: f.website ? f.website.value : '' };
      if (data.website) { btn.textContent = 'Sent'; say('Thanks. We have your message and will be in touch.'); return; } // spam trap
      try {
        // The CMS inbox (cms.aads.aama.lk), reached through this site's own /api/enquiries.
        // If it does not answer, fall back to Formspree so no enquiry is lost.
        let res = await fetch('/api/enquiries', {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...data, needs: needs.map((n) => NEED_SLUG[n]).filter(Boolean), source: 'aads' })
        }).catch(() => null);
        if (!res || !res.ok) {
          res = await fetch('https://formspree.io/f/mwlevwwn', {
            method: 'POST',
            headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({ _subject: 'AADS enquiry from ' + name, site: 'aads', ...data, needs: needs.join(', ') })
          });
        }
        if (!res.ok) throw new Error(res.status);
        btn.textContent = 'Sent';
        say('Thanks. We have your message and will be in touch.');
        form.querySelectorAll('input, textarea').forEach((i) => { i.disabled = true; });
        if (window.posthog) window.posthog.capture('contact_submitted', { needs });
      } catch {
        btn.disabled = false; btn.textContent = 'Send';
        say('That did not go through. Please try again in a moment.', true);
      }
    });
  }
})();
