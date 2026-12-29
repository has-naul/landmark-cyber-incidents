import { C, text } from '@/lib/draw';

const files = ['Letters', 'Photos', 'Accounts', 'Drawings'];
const PER_FILE = 12;
type Block = 'ok' | 'free' | 'hit';
export type Damage = 'none' | 'delete' | 'start' | 'parts' | 'all';

/** A disk of 53 blocks: 1 start record, 4 lines of index, 4 files of 12 blocks */
export function disk(d: Damage) {
  const start: Block = d === 'none' || d === 'delete' ? 'ok' : 'hit';
  const index = files.map((_, f): Block =>
    d === 'delete' ? (f === 1 ? 'free' : 'ok') : d === 'parts' || d === 'all' ? 'hit' : 'ok',
  );
  const data = files.map((_, f) =>
    Array.from({ length: PER_FILE }, (_, i): Block =>
      d === 'all' || (d === 'parts' && i === 0) ? 'hit' : d === 'delete' && f === 1 ? 'free' : 'ok',
    ),
  );
  const hit = [start, ...index, ...data.flat()].filter((b) => b === 'hit').length;
  return { start, index, data, hit, left: data.flat().filter((b) => b !== 'hit').length };
}

const steps: [Damage, string, string, string][] = [
  ['none', 'Working disk', 'Yes', 'Nothing is lost.'],
  [
    'delete',
    'Delete the photos',
    'Yes',
    'Only the line in the index is gone. The 12 blocks are marked as free, and a recovery program can still find them.',
  ],
  [
    'start',
    'Overwrite the start record',
    'No',
    'The computer looks dead, but every file is still there. Another computer can read the disk.',
  ],
  [
    'parts',
    'Overwrite a few blocks',
    'No',
    'The index and the beginning of each file are gone. What remains is a heap of blocks without names or order.',
  ],
  [
    'all',
    'Overwrite everything',
    'No',
    'Nothing on this disk can come back. Only a copy elsewhere helps.',
  ],
];

export function mount(el: HTMLElement) {
  let now: Damage = 'none';
  el.innerHTML = `<div class="choices" role="group" aria-label="What happens to the disk">${steps.map(([d, label]) => `<button type="button" data-d="${d}">${label}</button>`).join('')}</div>
    <svg viewBox="0 0 640 306" role="img" style="display:block;width:100%;max-width:740px;margin-top:16px"></svg><dl class="outs"></dl><p class="sum" aria-live="polite"></p>`;
  const cell = (row: number, i: number, b: Block) =>
    `<rect x="${152 + i * 40}" y="${8 + row * 50}" width="35" height="38" rx="5" ` +
    (b === 'free'
      ? `fill="none" stroke="${C.line}" stroke-width="3" stroke-dasharray="5 5"/>`
      : `fill="${b === 'hit' ? C.hot : C.pale}"/>`) +
    (b === 'hit'
      ? `<path d="M${162 + i * 40} ${19 + row * 50}l15 16m0 -16l-15 16" stroke="${C.dark}" stroke-width="4" stroke-linecap="round"/>`
      : '');
  const draw = () => {
    const k = disk(now);
    const [, label, boots, back] = steps.find((s) => s[0] === now)!;
    const names = ['Start record', 'Index', ...files];
    const rows = [[k.start], k.index, ...k.data];
    const svg = el.querySelector('svg')!;
    svg.setAttribute('aria-label', `${label}: ${k.hit} of 53 blocks overwritten`);
    svg.innerHTML = rows
      .map(
        (r, y) =>
          text(0, 35 + y * 50, names[y], { anchor: 'start', size: 22, fill: C.soft }) +
          r.map((b, i) => cell(y, i, b)).join(''),
      )
      .join('');
    el.querySelector('.outs')!.innerHTML = [
      ['Blocks overwritten', `${k.hit} of 53`],
      ['File blocks still on the disk', `${k.left} of 48`],
      ['Does the computer start?', boots],
    ]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
      .join('');
    el.querySelector('.sum')!.textContent = back;
    for (const b of el.querySelectorAll<HTMLElement>('[data-d]'))
      b.setAttribute('aria-pressed', String(b.dataset.d === now));
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-d]');
    if (!b) return;
    now = b.dataset.d as Damage;
    draw();
  });
  draw();
}
