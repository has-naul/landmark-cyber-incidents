import './cloud-path.css';
import { C, cross, db, esc, key, line, lock, pc, server, text } from '@/lib/draw';

const ALL = 746;
const TAKEN = 229;
const COLS = 47;
const steps = ['Outsider', 'Firewall', 'Metadata', 'Role', 'Storage'];
const defences = [
  ['Firewall set correctly', 'It refuses to carry out requests on the inside.'],
  ['Metadata service demands a token', 'A request passed on by the firewall gets no keys.'],
  ['Role limited to its own log', 'The keys open one storage area.'],
];
const X = (i: number) => 60 + i * 130;

export function mount(el: HTMLElement) {
  const on = [false, false, false];
  el.innerHTML = `<div class="cp"><fieldset class="cp-set"><legend>Defences</legend>${defences
    .map(
      ([name, why], i) =>
        `<label><input type="checkbox" data-i="${i}"><span><b>${name}</b>${why}</span></label>`,
    )
    .join('')}</fieldset><div><svg viewBox="0 0 640 404" role="img"></svg>
    <p class="cp-say" aria-live="polite"></p></div></div>`;
  const svg = el.querySelector('svg')!;
  const draw = () => {
    /** Index of the last step the attacker reaches */
    const reach = on[0] ? 1 : on[1] ? 2 : 4;
    const taken = reach < 4 ? 0 : on[2] ? 1 : TAKEN;
    let s = '';
    for (let i = 0; i < 4; i++) {
      const live = i < reach;
      s += line(
        X(i) + 42,
        74,
        X(i + 1) - 42,
        74,
        live ? C.hot : C.line,
        live ? 7 : 4,
        live ? '' : '2 10',
      );
    }
    const c = (i: number) => (i <= reach ? C.hot : C.pale);
    s +=
      pc(X(0), 74, C.hot, '', 0.85) +
      `<g transform="translate(${X(1)} 74) scale(.78)">${server(0, 0, c(1))}</g>` +
      `<circle cx="${X(2)}" cy="74" r="32" fill="${c(2)}"/>${key(X(2) - 11, 72, C.dark, 0.9)}` +
      `<circle cx="${X(3)}" cy="74" r="32" fill="${on[2] ? C.yellow : c(3)}"/>${lock(X(3), 70, 1)}` +
      db(X(4) - 6, 74, c(4), 1.35);
    if (reach < 4) s += cross(X(reach), 74, C.yellow);
    steps.forEach((n, i) => {
      s += text(X(i), 142, n, { size: 22 });
    });
    for (let i = 0; i < ALL; i++) {
      const x = 14 + (i % COLS) * 13;
      const y = 196 + Math.floor(i / COLS) * 13;
      s += `<rect x="${x}" y="${y}" width="10" height="10" rx="2" fill="${i < taken ? C.hot : C.line}"/>`;
    }
    s += text(14, 184, `Copied: ${taken} of ${ALL} storage areas`, {
      size: 22,
      anchor: 'start',
      weight: 600,
      fill: taken > 1 ? C.hot : C.yellow,
    });
    svg.innerHTML = s;
    const say = on[0]
      ? 'The path ends at the firewall. No key is asked for, and nothing is copied.'
      : on[1]
        ? 'The firewall passes the request on, but the metadata service answers only to a token. The attacker gets no keys.'
        : on[2]
          ? 'The attacker gets keys, but the role opens only one storage area. It is still an incident, and a small one.'
          : 'This is the real case: 229 of 746 storage areas, 816.6 gigabytes.';
    el.querySelector('.cp-say')!.textContent = say;
    svg.setAttribute('aria-label', esc(`Path from the outsider to the storage. ${say}`));
  };
  el.addEventListener('change', (e) => {
    const box = e.target as HTMLInputElement;
    on[Number(box.dataset.i)] = box.checked;
    draw();
  });
  draw();
}
