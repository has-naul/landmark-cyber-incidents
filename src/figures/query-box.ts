import { esc } from '@/lib/draw';
import * as sql from '@/lib/toy-sql';

const examples = ['Mina', "O'Brien", "Mina' OR '1'='1"];

export function mount(el: HTMLElement) {
  let separate = false;
  el.innerHTML = `<div class="try"><div><label for="q-in">Show the orders of</label><input id="q-in" value="Mina" autocomplete="off" spellcheck="false" maxlength="60">
    <div class="choices">${examples.map((x, i) => `<button type="button" data-example="${i}">${esc(x)}</button>`).join('')}</div>
    <div class="choices" role="group" aria-label="How the program sends it"><button type="button" data-mode="0">Joined into the text</button><button type="button" data-mode="1">Sent separately</button></div></div>
    <div><p class="lbl">What the database receives</p><div class="sheet"></div><p class="say" aria-live="polite"></p></div></div><div class="rows"></div>`;
  const input = el.querySelector('input')!;
  const draw = () => {
    const typed = input.value;
    const r = sql.ask(typed, separate);
    const leak = !separate && sql.leaked(typed);
    const hit = new Set(r.rows.map((o) => o.id));
    el.querySelector('.sheet')!.innerHTML =
      `<span>${sql.paint(typed, separate)}</span>` +
      (separate ? `<span>value 1: <span class="q-input">${esc(typed) || ' '}</span></span>` : '');
    el.querySelector('.say')!.textContent = r.error
      ? `Error: ${r.error}. The page shows no orders.`
      : leak && hit.size === sql.orders.length
        ? 'Every row passes the test. The visitor sees the orders of all customers.'
        : leak
          ? `Part of the typed text is now code. ${hit.size} of 6 rows come back.`
          : `${separate && typed.includes("'") ? 'The quote is only a character in a name. ' : ''}${hit.size} of 6 rows come back.`;
    el.querySelector('.rows')!.innerHTML =
      `<table><thead><tr><th scope="col">Customer</th><th scope="col">Item</th><th scope="col">Price</th><th scope="col">Sent back</th></tr></thead><tbody>${sql.orders.map((o) => `<tr class="${hit.has(o.id) ? 'hit' : ''}"><td>${esc(o.customer)}</td><td>${o.item}</td><td>£${o.price}</td><td>${hit.has(o.id) ? 'Yes' : 'No'}</td></tr>`).join('')}</tbody></table>`;
    for (const b of el.querySelectorAll<HTMLElement>('[data-mode]'))
      b.setAttribute('aria-pressed', String((b.dataset.mode === '1') === separate));
    for (const b of el.querySelectorAll<HTMLElement>('[data-example]'))
      b.setAttribute('aria-pressed', String(examples[Number(b.dataset.example)] === typed));
  };
  input.oninput = draw;
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    if (b.dataset.example) input.value = examples[Number(b.dataset.example)];
    if (b.dataset.mode) separate = b.dataset.mode === '1';
    draw();
  });
  draw();
}
