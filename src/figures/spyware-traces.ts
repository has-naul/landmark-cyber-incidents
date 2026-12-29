import './spyware-traces.css';

/** Made-up records. `name` is empty where the cleaned phone no longer knows the program. */
export const programs = [
  { id: 11, name: 'mail', spy: false },
  { id: 12, name: 'photos', spy: false },
  { id: 13, name: 'bh', spy: true },
  { id: 14, name: 'maps', spy: false },
];
export const traffic = [
  { id: 11, sent: 2.1 },
  { id: 12, sent: 0.4 },
  { id: 13, sent: 38.6 },
  { id: 14, sent: 1.2 },
];
export const orphans = (names: { id: number }[]) =>
  traffic.filter((t) => !names.some((n) => n.id === t.id));

export function mount(el: HTMLElement) {
  let cleaned = false;
  el.innerHTML = `<div class="choices" role="group" aria-label="State of the phone"><button type="button" data-c="0">As the phone wrote it</button><button type="button" data-c="1">After the spyware cleaned up</button></div>
    <div class="spyware-traces-pair"></div><p class="sum" aria-live="polite"></p>`;
  const draw = () => {
    const names = programs.filter((p) => !cleaned || !p.spy);
    const lost = new Set(orphans(names).map((t) => t.id));
    const table = (title: string, heads: string[], rows: string) =>
      `<div><p class="lbl">${title}</p><table><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
    el.querySelector('.spyware-traces-pair')!.innerHTML =
      table(
        'Table 1: programs',
        ['Number', 'Name'],
        programs
          .map((p) =>
            cleaned && p.spy
              ? `<tr class="gone"><td colspan="2">Row deleted</td></tr>`
              : `<tr><td>${p.id}</td><td>${p.name}</td></tr>`,
          )
          .join(''),
      ) +
      table(
        'Table 2: network use',
        ['Number', 'Sent', 'Name in table 1'],
        traffic
          .map(
            (t) =>
              `<tr class="${lost.has(t.id) ? 'odd' : ''}"><td>${t.id}</td><td>${t.sent} MB</td><td>${names.find((n) => n.id === t.id)?.name ?? 'None'}</td></tr>`,
          )
          .join(''),
      );
    el.querySelector('.sum')!.textContent = cleaned
      ? 'Program 13 sent 38.6 MB and has no name. Researchers had not seen such a row on clean phones.'
      : 'Every number in table 2 has a name in table 1. The name bh is known from other infected phones.';
    for (const b of el.querySelectorAll<HTMLElement>('[data-c]'))
      b.setAttribute('aria-pressed', String((b.dataset.c === '1') === cleaned));
  };
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-c]');
    if (!b) return;
    cleaned = b.dataset.c === '1';
    draw();
  });
  draw();
}
