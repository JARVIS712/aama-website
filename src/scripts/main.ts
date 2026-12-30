// Page interactions. Everything degrades to a static page without JS
// and respects prefers-reduced-motion.

import { initAnalytics, track } from './analytics';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const compact = window.matchMedia('(max-width: 900px)');
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => Array.from(r.querySelectorAll<T>(s));

/* ---------- Mobile nav ---------- */
function initNav() {
  const nav = $('#nav');
  if (!nav) return;
  const btn = $('.nav-toggle', nav);
  if (!btn) return;
  const set = (open: boolean) => {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  $$('.nav-links a', nav).forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      set(false);
      btn.focus();
    }
  });
}

/* ---------- Hero ---------- */
function initHero() {
  const stage = $('#stage');
  if (!stage) return;
  const controls = $('.hero-controls')!;
  const tabs = $$<HTMLButtonElement>('.tab', controls);
  const slides = $$('.slide', stage);
  const playback = $('.playback', controls)!;
  let current = 0;

  if (!reduced.matches && !compact.matches) {
    const cells = document.createElement('div');
    cells.className = 'cells';
    for (let i = 0; i < 84; i++) {
      const cell = document.createElement('i');
      cell.style.animationDelay = `${(Math.floor(i / 12) + i % 12) * 24}ms`;
      cells.append(cell);
    }
    cells.lastElementChild!.addEventListener('animationend', () => cells.remove(), { once: true });
    stage.append(cells);
  }

  const pause = (paused: boolean) => {
    controls.classList.toggle('paused', paused);
    playback.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  };
  const show = (n: number, manual: boolean, keyboard = false) => {
    if (manual) {
      pause(true);
      track('company_tab_selected', { company: tabs[n].dataset.company });
    }
    stage.classList.toggle('instant', keyboard);
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === n));
      tab.tabIndex = i === n ? 0 : -1;
      slides[i].setAttribute('aria-hidden', String(i !== n));
    });
    current = n;
    if (keyboard) tabs[n].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('focus', () => pause(true));
    tab.addEventListener('click', e => show(i, true, e.detail === 0));
    tab.addEventListener('animationend', e => {
      if (e.animationName === 'prog' && i === current && !controls.classList.contains('paused')) {
        show((i + 1) % tabs.length, false);
      }
    });
  });
  controls.addEventListener('keydown', e => {
    if (e.target === playback) return;
    const next = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(next, e.key)) return;
    e.preventDefault();
    show((next[e.key as keyof typeof next] + tabs.length) % tabs.length, true, true);
  });
  playback.addEventListener('click', () => pause(!controls.classList.contains('paused')));
  document.addEventListener('visibilitychange', () => controls.classList.toggle('background', document.hidden));
  new IntersectionObserver(([entry]) => {
    controls.classList.toggle('offscreen', !entry.isIntersecting);
  }).observe(stage);
}

/* ---------- Company paths, project stages, audiences and services ---------- */
function initChoices(root: HTMLElement) {
  const choices = $$<HTMLButtonElement>('.choice', root);
  const routes = $$<SVGGElement>('.route', root);
  const diagram = root.classList.contains('diagram');
  const panels = choices.map(button => document.getElementById(button.getAttribute('aria-controls')!)!);
  const select = (index: number, keyboard: boolean) => {
    root.classList.toggle('instant', keyboard);
    root.style.setProperty('--selected', String(index));
    choices.forEach((button, i) => {
      button.setAttribute(diagram ? 'aria-expanded' : 'aria-pressed', String(index === i));
      panels[i].setAttribute('aria-hidden', String(index !== i));
      routes[i]?.classList.toggle('is-on', index === i);
    });
  };

  choices.forEach((button, i) => {
    button.addEventListener('click', e => {
      const collapse = compact.matches && button.getAttribute('aria-expanded') === 'true';
      select(collapse ? -1 : i, e.detail === 0);
    });
    routes[i]?.addEventListener('click', () => select(i, false));
    if (root.classList.contains('inds')) {
      button.addEventListener('focus', () => {
        if (button.matches(':focus-visible')) select(i, true);
      });
      button.addEventListener('mouseenter', () => {
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !root.matches(':has(:focus-visible)')) select(i, false);
      });
    }
  });
  if (diagram) compact.addEventListener('change', () => {
    if (!compact.matches && !root.querySelector('[aria-expanded="true"]')) select(0, true);
  });
  select(0, false);
  root.classList.add('ready');
}

function initReveal() {
  const els = $$('.rv');
  if (reduced.matches) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}

initAnalytics();
initNav();
initHero();
$$('[data-switch]').forEach(initChoices);
initReveal();
