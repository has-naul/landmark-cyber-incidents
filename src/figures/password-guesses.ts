import './password-guesses.css';
import { C, num, text } from '@/lib/draw';

/** Hashes per second of one RTX 5090, see the source in the chapter */
export const MD5 = 219.5e9;
export const BCRYPT = 304.8e3;
const LIMIT = 100;
const YEAR = 365.25 * 86400;
const kinds = [
  ['26 letters', 26],
  ['Letters and digits', 62],
  ['A common password', 0],
] as const;

const short = (v: number) => {
  if (v < 1e6) return num(Math.round(v));
  const steps: [number, string][] = [
    [1e15, 'million billion'],
    [1e12, 'thousand billion'],
    [1e9, 'billion'],
    [1e6, 'million'],
  ];
  const [size, name] = steps.find(([s]) => v >= s)!;
  const x = v / size;
  return `${x < 10 ? x.toFixed(1) : num(Number(x.toPrecision(3)))} ${name}`;
};
export const span = (s: number) => {
  const few = (v: number, unit: string) =>
    `${v < 10 ? v.toFixed(1) : num(Number(v.toPrecision(2)))} ${unit}`;
  if (s < 0.1) return 'at once';
  if (s < 100) return few(s, 'seconds');
  if (s < 6000) return few(s / 60, 'minutes');
  if (s < 172800) return few(s / 3600, 'hours');
  if (s < YEAR) return few(s / 86400, 'days');
  if (s < 1e6 * YEAR) return few(s / YEAR, 'years');
  return 'over a million years';
};

export function mount(el: HTMLElement) {
  let kind = 0;
  let length = 8;
  let place = 4;
  el.innerHTML = `<div class="calc"><div class="knobs"><div class="choices pg-kinds" role="group" aria-label="Kind of password">${kinds
    .map(([n], i) => `<button type="button" data-i="${i}">${n}</button>`)
    .join(
      '',
    )}</div><label for="pg-n"><span></span><output></output></label><input id="pg-n" type="range">
    <p class="pg-count" aria-live="polite"></p></div>
    <svg viewBox="0 0 640 390" role="img"></svg></div>`;
  const input = el.querySelector('input')!;
  const svg = el.querySelector('svg')!;
  const draw = () => {
    const size = kinds[kind][1];
    const all = size ** length;
    const rank = Number((10 ** place).toPrecision(1));
    const tries = size ? all / 2 : rank;
    const label = size ? 'Random characters' : 'Place on the list';
    el.querySelector('label span')!.textContent = label;
    el.querySelector('output')!.textContent = size ? String(length) : num(rank);
    input.setAttribute('aria-valuetext', size ? `${length} characters` : `place ${num(rank)}`);
    el.querySelector('.pg-count')!.textContent = size
      ? `${short(all)} possible passwords. On average the right one comes after half of them.`
      : `The attacker tries the list from the top and needs ${num(rank)} ${rank === 1 ? 'try' : 'tries'}.`;
    const safe = tries > LIMIT;
    const rows: [string, number, string][] = [
      ['Stolen list, fast hash (MD5)', tries / MD5, span(tries / MD5)],
      ['Stolen list, slow hash (bcrypt)', tries / BCRYPT, span(tries / BCRYPT)],
    ];
    const X = (s: number) =>
      20 + (Math.max(0, Math.min(15, Math.log10(Math.max(s, 1)))) / 15) * 600;
    let s = '';
    rows.forEach(([name, sec, words], i) => {
      const y = 30 + i * 92;
      const x = X(sec);
      s +=
        text(20, y, name, { anchor: 'start', size: 23 }) +
        text(620, y, words, { anchor: 'end', size: 23, weight: 600, fill: C.yellow }) +
        `<rect x="20" y="${y + 14}" width="600" height="26" rx="6" fill="${C.lit}"/>` +
        `<rect x="20" y="${y + 14}" width="${Math.max(6, x - 20)}" height="26" rx="6" fill="${sec > 100 * YEAR ? C.yellow : C.hot}"/>`;
    });
    for (const [sec, name] of [
      [1, '1 s'],
      [86400, '1 day'],
      [10 * YEAR, '10 years'],
      [1e6 * YEAR, '1m years'],
    ] as const) {
      const x = X(sec);
      s +=
        `<path d="M${x} 162v14" stroke="${C.line}" stroke-width="3"/>` +
        text(x, 202, name, {
          size: 22,
          fill: C.soft,
          anchor: sec === 1 ? 'start' : sec > 1e13 ? 'end' : 'middle',
        });
    }
    s +=
      text(20, 262, 'Sign-in page, 100 tries allowed', { anchor: 'start', size: 23 }) +
      `<rect x="20" y="278" width="600" height="88" rx="8" fill="${safe ? C.yellow : C.hot}"/>` +
      text(
        320,
        315,
        size
          ? all / LIMIT < 1e18
            ? all / LIMIT < 1e18
              ? `Chance of a hit: 1 in ${short(all / LIMIT)}`
              : 'Chance of a hit: practically none'
            : 'Chance of a hit: practically none'
          : safe
            ? 'The account is locked before this place'
            : 'Found before the limit is reached',
        { size: 24, weight: 600, fill: C.dark },
      ) +
      text(
        320,
        347,
        size
          ? 'The limit ends the attempt'
          : safe
            ? 'The limit helps here'
            : 'The limit does not help',
        {
          size: 22,
          fill: C.dark,
        },
      );
    svg.innerHTML = s;
    svg.setAttribute(
      'aria-label',
      `Fast hash: ${rows[0][2]}. Slow hash: ${rows[1][2]}. Sign-in page: ${safe ? 'the limit helps' : 'found before the limit'}.`,
    );
    for (const b of el.querySelectorAll<HTMLElement>('[data-i]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.i) === kind));
  };
  const choose = (i: number) => {
    kind = i;
    const list = !kinds[i][1];
    input.min = list ? '0' : '4';
    input.max = list ? '9' : '20';
    input.step = list ? '0.5' : '1';
    input.value = String(list ? place : length);
    draw();
  };
  input.oninput = () => {
    if (kinds[kind][1]) length = Number(input.value);
    else place = Number(input.value);
    draw();
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-i]');
    if (b) choose(Number(b.dataset.i));
  });
  choose(0);
}
