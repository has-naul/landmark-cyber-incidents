import { num } from '@/lib/draw';
import './ransom-two-locks.css';

/** Textbook RSA with tiny primes, 61 and 53. Safe to publish because it protects nothing. */
export const N = 3233;
export const PUBLIC = 17;
export const PRIVATE = 2753;
export const TEXT = 'INVOICES';
export const FILE_KEY = 7;

export function power(base: number, exp: number, mod: number) {
  let result = 1;
  let b = base % mod;
  for (let e = exp; e > 0; e = Math.floor(e / 2)) {
    if (e % 2) result = (result * b) % mod;
    b = (b * b) % mod;
  }
  return result;
}
/** Moves each letter A to Z forward by k places */
export const shift = (s: string, k: number) =>
  [...s]
    .map((c) => String.fromCharCode(65 + ((((c.charCodeAt(0) - 65 + k) % 26) + 26) % 26)))
    .join('');
export const LOCKED = shift(TEXT, FILE_KEY);
export const WRAPPED = power(FILE_KEY, PUBLIC, N);

export function mount(el: HTMLElement) {
  el.innerHTML = `<div class="ransom-two-locks"><div><h3>What is on the victim's computer</h3><dl>
    <dt>The locked text</dt><dd>${LOCKED}</dd>
    <dt>The file key, locked with the public key</dt><dd>${WRAPPED}</dd>
    <dt>The public key</dt><dd>${PUBLIC} and ${N}</dd></dl></div>
    <div><h3>Try to undo it</h3>
    <label for="r2-d">Private key to try <output></output></label>
    <input id="r2-d" type="range" min="1" max="3119" step="1" value="1000">
    <div class="choices"><button type="button">Use the criminals' key</button></div>
    <dl aria-live="polite"><dt>The file key that comes out</dt><dd class="k"></dd>
    <dt>The text that comes out</dt><dd class="t"></dd></dl></div></div>`;
  const input = el.querySelector('input')!;
  const draw = () => {
    const d = Number(input.value);
    const k = power(WRAPPED, d, N);
    const good = k === FILE_KEY;
    el.querySelector('output')!.textContent = num(d);
    const key = el.querySelector('.k')!;
    const out = el.querySelector('.t')!;
    key.textContent = `${k}${good ? ', correct' : ', wrong'}`;
    out.textContent = shift(LOCKED, -k);
    key.className = `k ${good ? 'good' : 'bad'}`;
    out.className = `t ${good ? 'good' : 'bad'}`;
  };
  input.oninput = draw;
  el.querySelector('button')!.onclick = () => {
    input.value = String(PRIVATE);
    draw();
  };
  draw();
}
