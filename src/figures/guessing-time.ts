import './guessing-time.css';

/** One graphics card: SHA-1 as measured, bcrypt as measured at 32 rounds and divided by 32 for 1,024 */
export const RATES = { sha1: 50_894.8e6, bcrypt: 239.6e3 / 32 };
const SETS: [string, number][] = [
  ['a to z', 26],
  ['a to z, A to Z, 0 to 9', 62],
  ['all 95 on the keyboard', 95],
];
const YEAR = 365.25 * 86400;
const words = (v: number) => {
  for (const [size, name] of [
    [1e12, 'trillion'],
    [1e9, 'billion'],
    [1e6, 'million'],
  ] as const)
    if (v >= size) {
      const n = v / size;
      return n >= 1000
        ? `${new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 2 }).format(n)} ${name}`
        : `${+n.toPrecision(2)} ${name}`;
    }
  return new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 2 }).format(v);
};
/** Longest time needed to try every password of this kind, in words */
export function span(seconds: number) {
  if (seconds < 1) return 'under a second';
  if (seconds > 1e18 * YEAR) return 'more than a billion billion years';
  const [size, name] = (
    [
      [YEAR, 'year'],
      [86400, 'day'],
      [3600, 'hour'],
      [60, 'minute'],
      [1, 'second'],
    ] as const
  ).find(([s]) => seconds >= s * 1.5) ?? [1, 'second'];
  const n = words(seconds / size);
  return `${n} ${name}${n === '1' ? '' : 's'}`;
}
export const guesses = (length: number, letters: number) => letters ** length;

export function mount(el: HTMLElement) {
  let set = 2;
  el.innerHTML = `<div class="calc guessing-time"><div class="knobs">
    <label for="guessing-time-n">Length <output></output></label><input id="guessing-time-n" type="range" min="4" max="20" step="1" value="8">
    <p class="lbl">Characters, chosen at random from</p>
    <div class="choices" role="group" aria-label="Characters">${SETS.map(([name], i) => `<button type="button" data-set="${i}">${name}</button>`).join('')}</div></div>
    <div class="guessing-time-bars" aria-live="polite">
      <div><p>Stored with SHA-1, 51 billion tries per second <b></b></p><div class="track"><span></span></div></div>
      <div><p>Stored with bcrypt, 7,500 tries per second <b></b></p><div class="track"><span class="guessing-time-slow"></span></div></div>
    </div></div>
    <p class="small">The bars run from one second to a billion billion years. To fit that in, each further tenth of a bar stands for about 350 times as long.</p>`;
  const input = el.querySelector('input')!;
  const times = el.querySelectorAll('.guessing-time-bars b');
  const bars = el.querySelectorAll<HTMLElement>('.guessing-time-bars .track span');
  const draw = () => {
    const n = Number(input.value);
    el.querySelector('output')!.textContent = `${n} characters`;
    input.setAttribute('aria-valuetext', `${n} characters`);
    const all = guesses(n, SETS[set][1]);
    [RATES.sha1, RATES.bcrypt].forEach((rate, i) => {
      times[i].textContent = span(all / rate);
      const part = Math.log10(Math.max(1, all / rate)) / Math.log10(1e18 * YEAR);
      bars[i].style.width = `${Math.max(1, Math.min(100, part * 100))}%`;
    });
    for (const b of el.querySelectorAll<HTMLElement>('[data-set]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.set) === set));
  };
  input.oninput = draw;
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-set]');
    if (!b) return;
    set = Number(b.dataset.set);
    draw();
  });
  draw();
}
