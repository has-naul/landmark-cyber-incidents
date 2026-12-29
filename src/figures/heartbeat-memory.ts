import { C, esc } from '@/lib/draw';

/** Made-up memory of a server. The first four characters are the visitor's message. */
export const MEMORY = 'KITEuser=mina;pass=blue-kite-42;order=red kite x2;key=7F3A-DEMO;';
const REAL = 4;
const COLS = 16;

/** What the server sends back for a message of 4 characters that claims to have `claimed` */
export const reply = (claimed: number, checked: boolean) =>
  checked && claimed > REAL ? '' : MEMORY.slice(0, claimed);

export function mount(el: HTMLElement) {
  let checked = false;
  el.innerHTML = `<div class="calc"><div class="knobs">
    <label for="hm-n">Length the message claims <output for="hm-n"></output></label><input id="hm-n" type="range" min="1" max="${MEMORY.length}" value="40">
    <div class="choices" role="group" aria-label="Does the server check the length?"><button type="button" data-check="0">No length check</button><button type="button" data-check="1">With length check</button></div></div>
    <svg viewBox="0 0 640 220" role="img" aria-label="Sixty-four characters of made-up server memory. The part that is sent back is coloured."></svg></div>
    <p class="say" aria-live="polite"></p>`;
  const input = el.querySelector('input')!;
  const draw = () => {
    const claimed = Number(input.value);
    const sent = reply(claimed, checked).length;
    el.querySelector('output')!.textContent = String(claimed);
    el.querySelector('svg')!.innerHTML = [...MEMORY]
      .map((ch, i) => {
        const x = 2 + (i % COLS) * 40;
        const y = 4 + Math.floor(i / COLS) * 54;
        const own = i < REAL;
        const out = i < sent;
        const bg = own ? C.yellow : out ? C.hot : C.lit;
        return (
          `<rect x="${x}" y="${y}" width="36" height="48" rx="5" fill="${bg}"/>` +
          `<text x="${x + 18}" y="${y + 33}" font-size="27" text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace" fill="${own || out ? C.dark : C.white}">${ch === ' ' ? '\u00b7' : esc(ch)}</text>`
        );
      })
      .join('');
    el.querySelector('.say')!.textContent =
      checked && claimed > REAL
        ? `The message holds 4 characters but claims ${claimed}. The server drops it and sends nothing.`
        : claimed <= REAL
          ? `The server sends back ${claimed} of the visitor's own 4 characters. Nothing else leaves.`
          : `The server sends back ${claimed} characters: the visitor's own 4 (yellow), and ${claimed - REAL} that belong to others (orange).`;
    for (const b of el.querySelectorAll<HTMLElement>('[data-check]'))
      b.setAttribute('aria-pressed', String((b.dataset.check === '1') === checked));
  };
  input.oninput = draw;
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-check]');
    if (!b) return;
    checked = b.dataset.check === '1';
    draw();
  });
  draw();
}
