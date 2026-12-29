import { C, file, line, lock, pc, server, text } from '@/lib/draw';

type Check = 'review' | 'signature' | 'rebuild' | 'list';
interface Case {
  label: string;
  /** Which of the four stations is changed. -1 is an honest component with a known flaw. */
  at: number;
  say: string;
  finds: Record<Check, string>;
}
/** Answers that start with "Yes" are drawn as a check that finds the change */
export const CASES: Case[] = [
  {
    label: 'In the source code',
    at: 0,
    say: 'The change is in the text that everyone can read, so only a reader can notice it. Every later step treats it as genuine.',
    finds: {
      review: 'Yes, if someone reads that part',
      signature: 'No, the maker signs the result',
      rebuild: 'No, both builds contain it',
      list: 'No, the component names are the same',
    },
  },
  {
    label: 'On the build machine',
    at: 1,
    say: 'This is the SolarWinds case. The source is clean and the signature is genuine. Only a second build elsewhere gives a different result.',
    finds: {
      review: 'No, the source is clean',
      signature: 'No, the maker signs the result',
      rebuild: 'Yes, the two results differ',
      list: 'No, the component names are the same',
    },
  },
  {
    label: 'After signing',
    at: 3,
    say: 'Someone swaps the file on a download server. The signature no longer fits, and this is the case that signatures are made for.',
    finds: {
      review: 'No, the source is clean',
      signature: 'Yes, it no longer fits',
      rebuild: 'Yes, the two results differ',
      list: 'No, the component names are the same',
    },
  },
  {
    label: 'An old component',
    at: -1,
    say: 'Nobody tampered with anything. The product contains a part with a flaw that is already public, and the list of parts says so.',
    finds: {
      review: 'Only if the reader knows that flaw',
      signature: 'No, nothing was changed',
      rebuild: 'No, both builds contain it',
      list: 'Yes, by looking up name and version',
    },
  },
];
const CHECKS: [Check, string][] = [
  ['review', 'Read the source code'],
  ['signature', 'Check the signature'],
  ['rebuild', 'Build it again elsewhere and compare'],
  ['list', 'Look up the list of components'],
];
const X = [76, 238, 402, 564];
const NAMES = ['Source', 'Build', 'Sign', 'Customer'];

export function mount(el: HTMLElement) {
  let now = 1;
  el.innerHTML = `<div class="choices" role="group" aria-label="Where the harmful part gets in">${CASES.map((c, i) => `<button type="button" data-case="${i}">${c.label}</button>`).join('')}</div>
    <svg class="build-checks-line" viewBox="0 0 640 170" role="img" aria-label="Four stations: source, build, sign, customer"></svg>
    <p class="say" aria-live="polite"></p><div class="rows"></div>`;
  const svg = el.querySelector<SVGElement>('svg')!;
  svg.style.cssText = 'display:block;width:100%;max-width:740px;margin-top:16px';
  const draw = () => {
    const c = CASES[now];
    /* after signing, the change happens on the road between station 2 and station 3 */
    const bad = (i: number) => c.at >= 0 && i >= c.at;
    const col = (i: number) => (bad(i) ? C.hot : C.pale);
    let s = '';
    for (let i = 0; i < 3; i++)
      s += line(
        X[i] + 50,
        72,
        X[i + 1] - 50,
        72,
        bad(i + 1) && (bad(i) || c.at === 3) ? C.hot : C.line,
        5,
      );
    s += file(X[0], 72, bad(0) ? C.hot : C.white, 1.5);
    s += server(X[1], 72, col(1));
    s += file(X[2], 72, bad(2) ? C.hot : C.white, 1.5) + lock(X[2] + 26, 92, 1.1, C.yellow);
    s += pc(X[3], 72, col(3));
    if (c.at === -1)
      for (const i of [0, 2, 3])
        s += `<circle cx="${X[i] + 6}" cy="${i === 3 ? 66 : 92}" r="9" fill="${C.hot}"/>`;
    s += NAMES.map((n, i) => text(X[i], 156, n, { size: 24, fill: C.soft })).join('');
    svg.innerHTML = s;
    el.querySelector('.say')!.textContent = c.say;
    el.querySelector('.rows')!.innerHTML =
      `<table><thead><tr><th scope="col">Check</th><th scope="col">Does it find the problem?</th></tr></thead><tbody>${CHECKS.map(([k, n]) => `<tr class="${c.finds[k].startsWith('Yes') ? 'hit' : ''}"><td>${n}</td><td>${c.finds[k]}</td></tr>`).join('')}</tbody></table>`;
    for (const b of el.querySelectorAll<HTMLElement>('[data-case]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.case) === now));
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-case]');
    if (!b) return;
    now = Number(b.dataset.case);
    draw();
  });
  draw();
}
