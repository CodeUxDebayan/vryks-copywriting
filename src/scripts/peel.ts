/* A sticker peeled from its bottom-right corner along a 45° fold. Pure geometry: no library. */
type Pt = [number, number];

/** The part of the w×h box on one side of the fold line x + y = c (keep: below it, or above it). */
export function cut(w: number, h: number, c: number, keepNear: boolean): Pt[] {
  const box: Pt[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const inside = (p: Pt) => (keepNear ? p[0] + p[1] <= c : p[0] + p[1] >= c);
  const out: Pt[] = [];
  box.forEach((a, i) => {
    const b = box[(i + 1) % 4];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) {
      const t = (c - a[0] - a[1]) / (b[0] - a[0] + b[1] - a[1]);
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
    }
  });
  return out;
}

const poly = (ps: Pt[]) => (ps.length ? `polygon(${ps.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})` : 'polygon(0 0)');

export function peel(row: HTMLElement) {
  const stk = row.querySelector<HTMLElement>('.stk')!;
  const flap = row.querySelector<HTMLElement>('.flap')!;
  const btn = row.querySelector<HTMLButtonElement>('.go')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const REST = 22; // a curled corner says "pull me"
  let w = 0, h = 0, p = REST, raf = 0;

  const draw = () => {
    w = stk.offsetWidth; h = stk.offsetHeight;
    const c = w + h - p;
    stk.style.clipPath = poly(cut(w, h, c, true));
    // the lifted part, mirrored across the fold; the flap box is the sticker box grown by w and h on every side
    Object.assign(flap.style, { left: `${stk.offsetLeft - w}px`, top: `${stk.offsetTop - h}px`, width: `${3 * w}px`, height: `${3 * h}px` });
    flap.style.clipPath = poly(cut(w, h, c, false).map(([x, y]) => [c - y + w, c - x + h] as Pt));
  };
  const to = (end: number, then?: () => void) => {
    cancelAnimationFrame(raf);
    if (calm) { p = end; draw(); then?.(); return; }
    const from = p, t0 = performance.now(), dur = 260;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 3; // eases out, no overshoot
      p = from + (end - from) * e; draw();
      if (k < 1) raf = requestAnimationFrame(step); else then?.();
    };
    raf = requestAnimationFrame(step);
  };
  const finish = () => to(w + h, () => {
    const d = row.querySelector<HTMLElement>('.draft')!, had = document.activeElement === btn;
    row.classList.add('done'); flap.style.clipPath = 'polygon(0 0)';
    d.tabIndex = -1; if (had) d.focus(); // the button disappears; keep the reader's place
  });

  // listen on the slot: the curled corner is clipped away, so a press there lands on the slot, not the label
  const slot = stk.parentElement!;
  slot.addEventListener('pointerdown', (e) => {
    if (row.classList.contains('done')) return;
    slot.setPointerCapture(e.pointerId);
    const r = stk.getBoundingClientRect();
    const move = (m: PointerEvent) => { p = Math.max(REST, Math.min(w + h, (w + h - (m.clientX - r.left) - (m.clientY - r.top)) / 2 + REST)); draw(); };
    const up = () => {
      slot.removeEventListener('pointermove', move);
      if (p > (w + h) * 0.4) finish(); else to(REST);
    };
    slot.addEventListener('pointermove', move);
    slot.addEventListener('pointerup', up, { once: true });
    slot.addEventListener('pointercancel', up, { once: true });
  });
  btn.addEventListener('click', () => { finish(); });
  new ResizeObserver(draw).observe(stk);
}
