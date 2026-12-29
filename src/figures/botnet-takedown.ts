import { C, text } from '@/lib/draw';
import './botnet-takedown.css';

const BOTS = 40;
const SHAPES = ['One control server', 'Eight control servers', 'Peer to peer'];
type Pair = [number, number];

/** A repeatable stream of numbers from 0 to 1, so that every reader sees the same net */
function stream(seed: number) {
  let x = seed;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}
const rand = stream(2016);
/** Each bot knows three others, chosen at random. A line works in both directions. */
const links: Pair[] = Array.from({ length: BOTS }, (_, i) => {
  const peers = new Set<number>();
  while (peers.size < 3) {
    const p = Math.floor(rand() * BOTS);
    if (p !== i) peers.add(p);
  }
  return [...peers].map((p): Pair => [i, p]);
}).flat();
/** The order in which bots are cleaned: the best connected first, the worst case for the net */
const degree = (i: number) => links.filter((l) => l.includes(i)).length;
const order = Array.from({ length: BOTS }, (_, i) => i).sort((a, b) => degree(b) - degree(a));

/** Which bots can still get an order after `taken` machines are gone */
export function reachable(shape: number, taken: number): Set<number> {
  if (shape < 2) {
    const servers = shape ? 8 : 1;
    return new Set(Array.from({ length: BOTS }, (_, i) => i).filter((i) => i % servers >= taken));
  }
  const gone = new Set(order.slice(0, taken));
  let best = new Set<number>();
  for (let start = 0; start < BOTS; start++) {
    if (gone.has(start) || best.has(start)) continue;
    const seen = new Set([start]);
    const todo = [start];
    while (todo.length) {
      const at = todo.pop()!;
      for (const l of links) {
        if (!l.includes(at)) continue;
        const next = l[0] === at ? l[1] : l[0];
        if (gone.has(next) || seen.has(next)) continue;
        seen.add(next);
        todo.push(next);
      }
    }
    if (seen.size > best.size) best = seen;
  }
  return best;
}

const ring = (i: number, n: number, r: number): Pair => {
  const a = (i / n) * 2 * Math.PI - Math.PI / 2;
  return [320 + r * 1.55 * Math.cos(a), 190 + r * Math.sin(a)];
};
const path = (a: Pair, b: Pair, c: string, w: number) =>
  `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}"/>`;

export function mount(el: HTMLElement) {
  let shape = 0;
  el.innerHTML = `<div class="botnet-takedown"><div class="calc"><div class="knobs"><div class="choices" role="group" aria-label="Shape of the botnet">${SHAPES.map(
    (s, i) => `<button type="button" data-i="${i}">${s}</button>`,
  ).join('')}</div><label for="bt-n">Machines taken away <output></output></label>
    <input id="bt-n" type="range" min="0" max="20" step="1" value="0"></div>
    <svg viewBox="0 0 640 380" role="img"></svg></div><p class="sum" aria-live="polite"></p></div>`;
  const input = el.querySelector('input')!;
  const svg = el.querySelector('svg')!;
  const draw = () => {
    const servers = [1, 8, 0][shape];
    input.max = String(servers || 20);
    const taken = Number(input.value);
    const live = reachable(shape, taken);
    const gone = new Set(shape === 2 ? order.slice(0, taken) : []);
    const spot = (i: number) => ring(i, BOTS, 165);
    const hub = (i: number): Pair => (servers === 1 ? [320, 190] : ring(i, servers, 62));
    let s = '';
    if (shape === 2)
      for (const [a, b] of links)
        if (!gone.has(a) && !gone.has(b))
          s += path(spot(a), spot(b), live.has(a) ? C.hot : C.line, 1.6);
    if (shape < 2)
      for (let i = 0; i < BOTS; i++)
        if (live.has(i)) s += path(hub(i % servers), spot(i), C.hot, 1.6);
    for (let i = 0; i < BOTS; i++) {
      const [x, y] = spot(i);
      s += gone.has(i)
        ? `<circle cx="${x}" cy="${y}" r="8" fill="${C.stage}" stroke="${C.yellow}" stroke-width="3"/>`
        : `<circle cx="${x}" cy="${y}" r="9" fill="${live.has(i) ? C.hot : C.pale}"/>`;
    }
    for (let i = 0; i < servers; i++) {
      const [x, y] = hub(i);
      const off = i < taken;
      s += `<rect x="${x - 13}" y="${y - 16}" width="26" height="32" rx="4" fill="${off ? C.stage : '#fff'}" stroke="${off ? C.yellow : '#fff'}" stroke-width="3"/>`;
    }
    if (shape === 0)
      s +=
        `<rect x="225" y="214" width="190" height="36" rx="6" fill="${C.stage}"/>` +
        text(320, 240, taken ? 'Server taken' : 'Control server', {
          size: 22,
          fill: taken ? C.yellow : C.white,
        });
    svg.innerHTML = s;
    svg.setAttribute(
      'aria-label',
      `${SHAPES[shape]}: ${live.size} of ${BOTS} infected devices can still get orders`,
    );
    el.querySelector('output')!.textContent = `${taken} of ${servers || BOTS}`;
    el.querySelector('.sum')!.innerHTML =
      `<b>${live.size} of ${BOTS}</b> infected devices can still get orders. ` +
      (shape === 2
        ? taken + live.size < BOTS
          ? 'Yellow rings are cleaned. White dots are still infected but cut off.'
          : taken
            ? 'Yellow rings are cleaned. The rest still reach each other.'
            : 'Every device passes orders on.'
        : live.size < BOTS
          ? 'White dots are still infected, but nobody commands them.'
          : 'Every line leads to a server that is still running.');
    el.querySelectorAll('button').forEach((b, i) =>
      b.setAttribute('aria-pressed', String(i === shape)),
    );
  };
  input.oninput = draw;
  el.querySelector('.choices')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    shape = Number(b.dataset.i);
    input.value = '0';
    draw();
  });
  draw();
}
