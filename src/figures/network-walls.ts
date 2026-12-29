import { C, db, line, lock, num, pc, server, text } from '@/lib/draw';

interface Machine {
  id: string;
  name: string;
  zone: 'supplier' | 'office' | 'shop' | 'control';
  x: number;
  y: number;
}
export const MACHINES: Machine[] = [
  { id: 'portal', name: 'Supplier site', zone: 'supplier', x: 92, y: 210 },
  { id: 'desk', name: 'Office PC', zone: 'office', x: 262, y: 210 },
  { id: 'files', name: 'File server', zone: 'office', x: 262, y: 356 },
  { id: 'admin', name: 'Admin server', zone: 'control', x: 262, y: 72 },
  { id: 'scale', name: 'Shop scale', zone: 'shop', x: 430, y: 210 },
  { id: 'shop', name: 'Shop server', zone: 'shop', x: 430, y: 356 },
  { id: 'till', name: 'Tills', zone: 'shop', x: 566, y: 284 },
];
export interface Walls {
  supplier: boolean;
  shop: boolean;
  tiers: boolean;
}

/**
 * Which machines can be taken from `start`, and from where each one was reached. Assumes the worst
 * case: every machine that can be contacted can also be taken, except the admin server, which needs
 * an administrator's login. That login is left on the office PC, unless administrators sign in only
 * on their own machines. Who holds the admin server can reach everything, walls or not.
 */
export function reach(start: string, w: Walls) {
  const from = new Map<string, string>([[start, '']]);
  const queue = [start];
  const open = (a: Machine, b: Machine) => {
    if (a.zone === 'control') return true;
    if (b.zone === 'control') return false; /* only with the login, see below */
    const pair = [a.zone, b.zone];
    if (w.supplier && a.zone !== b.zone && pair.includes('supplier')) return false;
    if (w.shop && a.zone !== b.zone && pair.includes('shop')) return false;
    return true;
  };
  while (queue.length) {
    const a = MACHINES.find((m) => m.id === queue[0])!;
    queue.shift();
    for (const b of MACHINES)
      if (!from.has(b.id) && open(a, b)) {
        from.set(b.id, a.id);
        queue.push(b.id);
      }
    /* the login found on the office PC opens the admin server from there */
    if (!w.tiers && from.has('desk') && !from.has('admin')) {
      from.set('admin', 'desk');
      queue.push('admin');
    }
  }
  return from;
}

export function mount(el: HTMLElement) {
  const walls: Walls = { supplier: false, shop: false, tiers: false };
  let start = 'portal';
  const starts = ['portal', 'desk', 'scale'];
  const name = (id: string) => MACHINES.find((m) => m.id === id)!.name;
  const low = (id: string) => (id === 'desk' ? 'office PC' : name(id).toLowerCase());
  el.innerHTML = `<div class="calc"><div class="knobs">
    <p>First machine that is taken</p><div class="choices" role="group" aria-label="First machine that is taken">${starts.map((s) => `<button type="button" data-start="${s}">${name(s)}</button>`).join('')}</div>
    <p style="margin-top:20px">Defences</p><div class="choices" role="group" aria-label="Defences"><button type="button" data-wall="supplier">Wall around the supplier site</button><button type="button" data-wall="shop">Wall around the shops</button><button type="button" data-wall="tiers">Separate machines for administrators</button></div></div>
    <svg viewBox="0 0 640 440" role="img" aria-label="Seven machines in a made-up shop network. Those that can be taken are orange."></svg></div><p class="say" aria-live="polite"></p>`;
  const draw = () => {
    const from = reach(start, walls);
    const at = (id: string) => MACHINES.find((m) => m.id === id)!;
    let s =
      `<rect x="16" y="134" width="152" height="292" rx="14" fill="${C.lit}"/>` +
      `<rect x="186" y="134" width="152" height="292" rx="14" fill="${C.lit}"/>` +
      `<rect x="356" y="134" width="272" height="292" rx="14" fill="${C.lit}"/>`;
    for (const [id, f] of from)
      if (f) s += line(at(f).x, at(f).y, at(id).x, at(id).y, C.hot, 5, f === 'admin' ? '3 11' : '');
    const wall = (x: number) =>
      `<rect x="${x - 6}" y="124" width="12" height="312" rx="4" fill="${C.yellow}"/>`;
    if (walls.supplier) s += wall(177);
    if (walls.shop) s += wall(347);
    for (const m of MACHINES) {
      const hit = from.has(m.id);
      const c = hit ? C.hot : C.pale;
      const small = `<g transform="translate(${m.x} ${m.y}) scale(.72)">`;
      s +=
        m.id === 'files' || m.id === 'shop'
          ? db(m.x, m.y, c, 1.15)
          : m.id === 'admin'
            ? `${small}${server(0, 0, c)}</g>`
            : pc(m.x, m.y, c, '', 0.8);
      if (m.id === 'admin') {
        s += text(m.x + 44, m.y + 2, m.name, { size: 22, anchor: 'start' });
        if (walls.tiers) s += lock(m.x - 50, m.y, 1.4, C.yellow);
      } else
        s += `<g stroke="${C.lit}" stroke-width="8" stroke-linejoin="round" paint-order="stroke">${text(m.x, m.y + 56, m.name, { size: 22 })}</g>`;
    }
    el.querySelector('svg')!.innerHTML = s;
    const n = from.size;
    el.querySelector('.say')!.textContent =
      n === MACHINES.length
        ? from.get('admin') && (walls.shop || walls.supplier)
          ? `All ${n} machines can be taken. A login of an administrator was found on the office PC, and the admin server may pass through every wall.`
          : `All ${n} machines can be taken from the ${low(start)}, tills included.`
        : `${num(n)} of ${MACHINES.length} machines can be taken: ${[...from.keys()].map((x) => low(x)).join(', ')}. ${from.has('till') ? 'The tills are among them.' : 'The tills are safe.'}`;
    for (const b of el.querySelectorAll<HTMLElement>('[data-start]'))
      b.setAttribute('aria-pressed', String(b.dataset.start === start));
    for (const b of el.querySelectorAll<HTMLElement>('[data-wall]'))
      b.setAttribute('aria-pressed', String(walls[b.dataset.wall as keyof Walls]));
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.start) start = b.dataset.start;
    const w = b.dataset.wall as keyof Walls | undefined;
    if (w) walls[w] = !walls[w];
    draw();
  });
  draw();
}
