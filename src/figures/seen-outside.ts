import './seen-outside.css';

export const MODES = ['Plain HTTP', 'HTTPS', 'HTTPS, private DNS', 'Private DNS and hello'];
/** The last value is the first mode in which the line is hidden from someone on the way. 9 means never. */
export const LINES: [string, string, number][] = [
  ['The two addresses', '192.0.2.44 to 198.51.100.7', 9],
  ['Time and amount', '20:14, about 38 kilobytes', 9],
  ['Name in the DNS question', 'clinic.example', 2],
  ['Name in the first message', 'clinic.example', 3],
  ['The page you ask for', '/tests/results', 1],
  ['What you type', 'name=Mina&born=1984', 1],
  ['What comes back', 'The page with your results', 1],
];
export const visible = (mode: number) => LINES.filter(([, , hidden]) => mode < hidden);

export function mount(el: HTMLElement) {
  let mode = 1;
  el.innerHTML = `<div class="seen-outside"><div class="choices" role="group" aria-label="How the connection is protected">${MODES.map((m, i) => `<button type="button" data-mode="${i}">${m}</button>`).join('')}</div>
    <p class="say" aria-live="polite"></p><table><thead><tr><th scope="col">What travels</th><th scope="col">Made-up example</th><th scope="col">For an outsider</th></tr></thead><tbody></tbody></table></div>`;
  const draw = () => {
    el.querySelector('tbody')!.innerHTML = LINES.map(([what, example, hidden]) => {
      const open = mode < hidden;
      return `<tr class="${open ? 'seen-outside-open' : ''}"><td>${what}</td><td>${example.replaceAll('&', '&amp;')}</td><td>${open ? 'Readable' : 'Hidden'}</td></tr>`;
    }).join('');
    el.querySelector('.say')!.textContent =
      `${visible(mode).length} of ${LINES.length} things can be read on the way.`;
    for (const b of el.querySelectorAll<HTMLElement>('[data-mode]'))
      b.setAttribute('aria-pressed', String(Number(b.dataset.mode) === mode));
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-mode]');
    if (!b) return;
    mode = Number(b.dataset.mode);
    draw();
  });
  draw();
}
