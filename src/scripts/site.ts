const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* photos still on their way get a thin feeding rule; eager (hero) images are never touched */
const waitIO = new IntersectionObserver((es) => {
  for (const e of es) {
    if (!e.isIntersecting) continue;
    const img = e.target as HTMLImageElement, box = img.parentElement!;
    waitIO.unobserve(img);
    if (img.complete) continue;
    box.classList.add('wait');
    for (const t of ['load', 'error']) img.addEventListener(t, () => box.classList.remove('wait'), { once: true });
  }
});
document.querySelectorAll<HTMLImageElement>('.ph>img[loading=lazy]').forEach((img) => { if (!img.complete) waitIO.observe(img); });

/* print-on-entry */
const io = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { rootMargin: '0px 0px -12% 0px' });
// Printing on scroll, added only where nothing animates yet: headings wipe on like a line of type, the lede and figures land after.
// Anything that already has its own motion (data-print, a transition, an animation, a pinned track) is left exactly as it was.
const moves = (el: HTMLElement) => {
  const c = getComputedStyle(el);
  return c.animationName !== 'none' || /clip-path|opacity|transform|all/.test(c.transitionProperty) && parseFloat(c.transitionDuration) > 0;
};
document.querySelectorAll<HTMLElement>('main>section:not(.front):not(.cover):not([data-track]):not(.reprint)').forEach((sec) => {
  let i = 0;
  sec.querySelectorAll<HTMLElement>('h2, h2 + p, .top > p, figure').forEach((el) => {
    if (el.dataset.print || el.matches('.sr') || el.closest('[data-print],[data-track],.sk') || el.querySelector('[data-print]') || moves(el)) return;
    el.dataset.print = el.matches('h2') ? 'wipe' : 'land';
    el.classList.add('auto');
    if (!el.matches('h2')) el.style.setProperty('--i', String(++i));
  });
});
// Watch the parent: a fully clipped element reports no intersection of its own.
const byParent = new Map<Element, Element[]>();
document.querySelectorAll('[data-print]').forEach((el) => {
  const p = el.parentElement!;
  byParent.set(p, [...(byParent.get(p) ?? []), el]);
});
const pio = new IntersectionObserver((es) => {
  for (const e of es) if (e.isIntersecting) {
    byParent.get(e.target)?.forEach((el) => el.classList.add('in'));
    pio.unobserve(e.target);
  }
}, { rootMargin: '0px 0px -12% 0px' });
byParent.forEach((_, p) => pio.observe(p));

/* scroll progress, 1:1 with the hand. Offsets are measured on resize only. */
type Track = { el: HTMLElement; top: number; len: number; last: number };
let tracks: Track[] = [];
const measure = () => {
  tracks = [...document.querySelectorAll<HTMLElement>('[data-track]')].map((el) => {
    const r = el.getBoundingClientRect();
    const top = r.top + scrollY;
    // "pin": 0..1 while a sticky child is held. "enter": 0..1 as the top edge climbs the screen.
    const lead = innerHeight * +(el.dataset.lead ?? 0); // start before the pin catches
    return el.dataset.track === 'enter'
      ? { el, top: top - innerHeight, len: innerHeight * 0.75, last: -1 }
      : { el, top: top - lead, len: Math.max(1, r.height - innerHeight + lead), last: -1 };
  });
  paint();
};
let queued = false;
const paint = () => {
  queued = false;
  for (const t of tracks) {
    const p = Math.min(1, Math.max(0, (scrollY - t.top) / t.len));
    if (p === t.last) continue;
    t.last = p;
    t.el.style.setProperty('--p', p.toFixed(4));
    t.el.dispatchEvent(new CustomEvent('track', { detail: p }));
  }
};
if (!calm.matches) {
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(paint); } }, { passive: true });
  new ResizeObserver(measure).observe(document.body);
  document.fonts.ready.then(measure);
  measure();
}

/* the small nameplate waits until the big one has gone */
const big = document.querySelector('.mast .name');
if (big) new IntersectionObserver(([e]) => document.querySelector('.bar')!.classList.toggle('quiet', e.isIntersecting)).observe(big);

/* Kolkata clock */
const clocks = document.querySelectorAll('[data-clock]');
const tick = () => {
  const t = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }).format(new Date());
  clocks.forEach((c) => (c.textContent = t));
};
tick(); setInterval(tick, 15000);
const today = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
document.querySelectorAll('[data-today]').forEach((d) => (d.textContent = today));

/* menu */
const dlg = document.querySelector<HTMLDialogElement>('#menu')!;
const items = [...dlg.querySelectorAll<HTMLAnchorElement>('.m-list a')];
const pick = (a: HTMLAnchorElement) => {
  items.forEach((x) => x.classList.toggle('on', x === a));
  dlg.querySelectorAll<HTMLElement>('[data-pane]').forEach((p) => {
    const on = p.dataset.pane === a.dataset.key;
    p.hidden = !on;
  });
};
document.querySelectorAll('[data-menu]').forEach((b) => b.addEventListener('click', () => {
  dlg.showModal();
  const here = items.find((a) => a.getAttribute('href') === location.pathname.replace(/\/$/, '')) ?? items[0];
  pick(here); here.focus();
}));
dlg.querySelector('[data-close]')!.addEventListener('click', () => dlg.close());
items.forEach((a) => { a.addEventListener('pointerenter', () => { pick(a); a.focus({ preventScroll: true }); }); a.addEventListener('focus', () => pick(a)); });
dlg.addEventListener('keydown', (e) => {
  const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (!d) return;
  e.preventDefault();
  const i = items.indexOf(document.activeElement as HTMLAnchorElement);
  items[(i + d + items.length) % items.length].focus();
});

/* film: play only on screen, never under reduced motion */
const vio = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target as HTMLVideoElement;
  if (e.isIntersecting && !calm.matches) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
}), { rootMargin: '10%' });
document.querySelectorAll('video[data-src]').forEach((v) => vio.observe(v));

/* the press, after load, only where there is one */
const press = document.querySelector<HTMLCanvasElement>('canvas[data-press]');
if (press) {
  const go = () => import('./press').then((m) => m.startPress(press, calm.matches));
  if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
}
