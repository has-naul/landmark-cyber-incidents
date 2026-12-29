/** Search, filter and direct links on the history page. Without it, every entry is listed and can be opened. */
const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function mountCatalogue() {
  const get = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
  const form = get<HTMLFormElement>('filter');
  const word = get<HTMLInputElement>('word');
  const kind = get<HTMLSelectElement>('kind');
  const all = get<HTMLButtonElement>('all');
  const status = form.querySelector<HTMLElement>('[role="status"]')!;
  const eras = [...document.querySelectorAll<HTMLElement>('.era')];
  const entries = [...document.querySelectorAll<HTMLElement>('[data-incident]')].map((el) => ({
    el,
    details: el.querySelector('details')!,
    kinds: el.dataset.kinds!.split(' '),
    text: plain(el.textContent!),
  }));
  if (!entries.length) return;

  const apply = () => {
    const words = plain(word.value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const e of entries) {
      const fits =
        (!kind.value || e.kinds.includes(kind.value)) && words.every((w) => e.text.includes(w));
      e.el.hidden = !fits;
      if (fits) n++;
    }
    for (const s of eras) s.hidden = !s.querySelector('[data-incident]:not([hidden])');
    get('none').hidden = n > 0;
    const say = `${n} of ${entries.length} incidents`;
    if (status.textContent !== say) status.textContent = say;
  };
  const clear = () => {
    word.value = kind.value = '';
    apply();
  };

  /** A link such as #wannacry wins over the filter, and opens the entry. */
  const reveal = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (!target) return;
    if (target.closest('[hidden]')) clear();
    const entry = entries.find((e) => e.el === target);
    if (entry) entry.details.open = true;
    target.scrollIntoView();
  };

  const showAll = () => {
    const on = entries.every((e) => e.details.open);
    all.setAttribute('aria-pressed', String(on));
  };
  all.onclick = () => {
    const on = all.getAttribute('aria-pressed') !== 'true';
    for (const e of entries) e.details.open = on;
    showAll();
  };
  for (const e of entries) e.details.addEventListener('toggle', showAll);

  word.oninput = apply;
  kind.onchange = apply;
  form.onsubmit = (e) => e.preventDefault();
  get('clear').onclick = () => {
    clear();
    word.focus();
  };
  // The same link twice causes no hashchange
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a');
    if (a?.hash && a.hash === location.hash && a.pathname === location.pathname) reveal();
  });
  addEventListener('hashchange', reveal);
  form.hidden = false;
  // Going back in the browser can restore what was typed
  addEventListener('pageshow', () => {
    apply();
    reveal();
  });
}
