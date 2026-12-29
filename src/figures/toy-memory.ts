import { C, esc, text } from '@/lib/draw';
import './toy-memory.css';

export const ROOM = 8;
export const BACK = '0240';
const examples = ['Mina', 'Bartholomew', 'AAAAAAAA0512'];

/** Eight places for a name, then four that hold the step to go back to */
export function store(typed: string, checked: boolean) {
  const memory = [...'·'.repeat(ROOM), ...BACK];
  const letters = [...typed].slice(0, checked ? ROOM : memory.length);
  letters.forEach((letter, i) => (memory[i] = letter));
  const back = memory.slice(ROOM).join('');
  return { memory, written: letters.length, back };
}

export function verdict(typed: string, checked: boolean) {
  const { back, written } = store(typed, checked);
  if (written <= ROOM)
    return typed.length > ROOM
      ? `The check stops after ${ROOM} characters. The rest is thrown away, and the program goes back to step ${BACK}.`
      : `The name fits. When the program is done, it goes back to step ${BACK}.`;
  return /^\d{4}$/.test(back) && back !== BACK
    ? `The name ran over the note. The program now goes to step ${back}, which the visitor chose.`
    : back === BACK
      ? `The name ran over the note, but wrote the same number. Nobody would notice.`
      : `The name ran over the note. There is no step called "${back}", so the program crashes.`;
}

export function mount(el: HTMLElement) {
  let checked = false;
  el.innerHTML = `<div class="toy-memory"><div class="try"><div><label for="toy-memory-in">Type a name, up to 12 characters</label><input id="toy-memory-in" value="AAAAAAAA0512" maxlength="12" autocomplete="off" spellcheck="false">
    <div class="choices">${examples.map((x, i) => `<button type="button" data-example="${i}">${x}</button>`).join('')}</div></div>
    <div><p class="lbl">How the program reads it</p><div class="choices" role="group" aria-label="How the program reads the name"><button type="button" data-check="0">Without counting</button><button type="button" data-check="1">Stops at 8</button></div><p class="say" aria-live="polite"></p></div></div>
    <svg class="toy-memory-svg" viewBox="0 0 640 176" role="img"></svg></div>`;
  const input = el.querySelector('input')!;
  const svg = el.querySelector('svg')!;
  const draw = () => {
    const { memory, written, back } = store(input.value, checked);
    svg.innerHTML =
      text(26, 28, 'Room for the name', { size: 22, anchor: 'start', fill: C.soft }) +
      text(614, 28, 'Go back to step', { size: 22, anchor: 'end', fill: C.soft }) +
      memory
        .map((letter, i) => {
          const x = 26 + i * 49;
          const mine = i < written;
          const over = mine && i >= ROOM;
          const fill = over ? C.hot : mine ? C.yellow : i < ROOM ? C.lit : C.pale;
          const ink = mine || i >= ROOM ? C.dark : C.soft;
          const code = letter === '·' ? '' : String(letter.codePointAt(0)! % 1000);
          return (
            `<rect x="${x}" y="44" width="45" height="60" rx="6" fill="${fill}"/>` +
            text(x + 22.5, 84, letter, { size: 30, weight: 600, fill: ink }) +
            text(x + 22.5, 136, code, { size: 22, fill: C.soft })
          );
        })
        .join('') +
      `<path d="M416 38V110" stroke="${C.white}" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>` +
      text(26, 168, 'The same as numbers, which is all that memory holds', {
        size: 22,
        anchor: 'start',
        fill: C.soft,
      });
    svg.setAttribute(
      'aria-label',
      `Twelve places in memory. The first eight hold ${esc(memory.slice(0, ROOM).join('').replaceAll('·', '')) || 'nothing'}. The last four, the step to go back to, hold ${esc(back)}.`,
    );
    el.querySelector('.say')!.textContent = verdict(input.value, checked);
    for (const b of el.querySelectorAll<HTMLElement>('[data-check]'))
      b.setAttribute('aria-pressed', String((b.dataset.check === '1') === checked));
    for (const b of el.querySelectorAll<HTMLElement>('[data-example]'))
      b.setAttribute('aria-pressed', String(examples[Number(b.dataset.example)] === input.value));
  };
  input.oninput = draw;
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.example) input.value = examples[Number(b.dataset.example)];
    if (b.dataset.check) checked = b.dataset.check === '1';
    draw();
  });
  draw();
}
