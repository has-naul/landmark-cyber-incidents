import { esc } from '@/lib/draw';
import './virus-signature.css';

/** The pattern that the toy scanner looks for. It is a phrase and not code. */
export const PATTERN = 'copy me into the next document';
const MARK = `[toy virus: ${PATTERN}]`;
export const CAPTURED = `Dear all, the minutes are attached.\n${MARK}`;
export const FILES: [string, string][] = [
  ['The captured file', CAPTURED],
  ['Same virus, other letter', `Dear Ana, lunch on Friday?\n${MARK}`],
  ['A new variant', CAPTURED.replace('next document', 'following document')],
  ['A clean letter', 'Dear all, the minutes are attached.'],
];

export async function sha256(s: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function mount(el: HTMLElement) {
  const known = await sha256(CAPTURED);
  const group = (h: string) => h.slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
  el.innerHTML = `<div class="virus-signature"><div class="choices" role="group" aria-label="Files to scan">${FILES.map(
    ([name], i) => `<button type="button" data-i="${i}">${name}</button>`,
  ).join(
    '',
  )}</div><div class="cols2"><div><label for="vs-file">Text of the file. You can change it.</label>
    <textarea id="vs-file" spellcheck="false" autocomplete="off" maxlength="400"></textarea></div>
    <dl><dt>Hash of this file, first 16 of 64 signs</dt><dd><code class="now"></code></dd>
    <dt>Known bad hash</dt><dd><code>${group(known)}</code> <b class="h"></b></dd>
    <dt>Known bad pattern</dt><dd><code>${esc(PATTERN)}</code> <b class="p"></b></dd></dl></div>
    <p class="say" aria-live="polite"></p></div>`;
  const area = el.querySelector('textarea')!;
  const mark = (sel: string, on: boolean) => {
    const b = el.querySelector(sel)!;
    b.className = `${sel.slice(1)}${on ? ' hit' : ''}`;
    b.textContent = on ? 'match' : 'no match';
  };
  const draw = async () => {
    const typed = area.value;
    const hash = await sha256(typed);
    if (typed !== area.value) return;
    const h = hash === known;
    const p = typed.includes(PATTERN);
    el.querySelector('.now')!.textContent = group(hash);
    mark('.h', h);
    mark('.p', p);
    el.querySelector('.say')!.textContent =
      h && p
        ? 'Both checks warn. This is exactly the file that was captured.'
        : p
          ? 'Only the pattern warns. The file is new, so its hash is unknown, but the passage inside it is not.'
          : typed.includes('toy virus')
            ? 'Neither check warns, although the marked line is still there. The scanner needs a new pattern.'
            : 'Neither check warns.';
    el.querySelectorAll<HTMLElement>('[data-i]').forEach((b, i) =>
      b.setAttribute('aria-pressed', String(FILES[i][1] === typed)),
    );
  };
  area.oninput = draw;
  el.querySelector('.choices')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    area.value = FILES[Number(b.dataset.i)][1];
    void draw();
  });
  area.value = CAPTURED;
  await draw();
}
