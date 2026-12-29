import { C, num, text } from '@/lib/draw';

const VISITORS = 400;
const CAPACITY = 1000;
const QUEUE = 2000;
const MAX = 20000;

/**
 * A service in balance under a flood. Requests are taken from the queue without regard to who sent
 * them. `retries` is how often a visitor asks again after no answer, `sites` how many equal sites
 * share the load evenly. Returns shares between 0 and 1 and requests per second.
 */
export function flood(attack: number, retries: number, sites: number) {
  const room = CAPACITY * sites;
  let lost = 0;
  let visitors = VISITORS;
  for (let i = 0; i < 4000; i++) {
    visitors = 0;
    for (let k = 0; k <= retries; k++) visitors += VISITORS * lost ** k;
    lost = Math.max(0, 1 - room / (attack + visitors));
  }
  return {
    lost,
    visitors,
    answered: 1 - lost ** (retries + 1),
    wait: lost > 0 ? QUEUE / CAPACITY : 0,
  };
}
const pct = (x: number) => `${Math.round(x * 100)}%`;

export function mount(el: HTMLElement) {
  el.innerHTML = `<div class="calc"><div class="knobs">
    <label for="fq-a">Attack requests per second <output for="fq-a"></output></label><input id="fq-a" type="range" min="0" max="${MAX}" step="200" value="5000">
    <label for="fq-r">Times a visitor tries again <output for="fq-r"></output></label><input id="fq-r" type="range" min="0" max="5" value="0">
    <label for="fq-s">Sites that share the load <output for="fq-s"></output></label><input id="fq-s" type="range" min="1" max="20" value="1"></div>
    <svg viewBox="0 0 640 350" role="img" aria-label="Curve: share of single requests that get an answer, against the size of the attack"></svg></div><dl class="outs" aria-live="polite"></dl>`;
  const [a, r, s] = el.querySelectorAll('input');
  const outs = el.querySelectorAll('output');
  const X = (v: number) => 74 + (v / MAX) * 540;
  const Y = (v: number) => 290 - v * 230;
  const draw = () => {
    const attack = Number(a.value);
    const retries = Number(r.value);
    const sites = Number(s.value);
    const f = flood(attack, retries, sites);
    let d = '';
    for (let v = 0; v <= MAX; v += 200)
      d += `${v ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(1 - flood(v, retries, sites).lost).toFixed(1)}`;
    const share = 1 - f.lost;
    const left = attack > MAX * 0.6;
    el.querySelector('svg')!.innerHTML =
      `<path d="M74 60V290H614" stroke="${C.line}" stroke-width="3" fill="none"/>` +
      text(74, 34, 'Single requests that get an answer', {
        size: 22,
        fill: C.soft,
        anchor: 'start',
      }) +
      [0, 0.5, 1]
        .map((v) => text(64, Y(v) + 8, pct(v), { size: 22, fill: C.soft, anchor: 'end' }))
        .join('') +
      [0, 5000, 10000, 15000, 20000]
        .map((v) =>
          text(X(v), 320, num(v), { size: 22, fill: C.soft, anchor: v === MAX ? 'end' : 'middle' }),
        )
        .join('') +
      `<path d="${d}" fill="none" stroke="${C.hot}" stroke-width="6" stroke-linejoin="round"/>` +
      `<circle cx="${X(attack)}" cy="${Y(share)}" r="11" fill="${C.yellow}"/>` +
      text(X(attack) + (left ? -4 : 18), Y(share) + (share > 0.9 ? 40 : -20), pct(share), {
        size: 26,
        weight: 600,
        fill: C.yellow,
        anchor: left ? 'end' : 'start',
      });
    outs[0].textContent = num(attack);
    outs[1].textContent = String(retries);
    outs[2].textContent = String(sites);
    a.setAttribute('aria-valuetext', num(attack));
    el.querySelector('.outs')!.innerHTML = [
      ['Requests from real visitors per second', num(Math.round(f.visitors))],
      ['All requests per second', num(Math.round(f.visitors + attack))],
      ['Wait in a full queue', f.wait ? `${f.wait} seconds` : 'No queue'],
      ['Visitors who get an answer in the end', pct(f.answered)],
    ]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('');
  };
  for (const i of [a, r, s]) i.oninput = draw;
  draw();
}
