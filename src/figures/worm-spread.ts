import { C, num, text } from '@/lib/draw';

const ADDRESSES = 2 ** 32;
const SECONDS = 600;
const START = { machines: 75000, tries: 4000, updated: 0 };

export const duration = (s: number) => {
  if (s < 1) return 'under a second';
  if (s < 100) return `${s < 20 ? s.toFixed(1) : Math.round(s)} seconds`;
  if (s < 7200) return `${Math.round((s / 60) * 10) / 10} minutes`;
  if (s < 172800) return `${Math.round(s / 3600)} hours`;
  return `${Math.round(s / 86400)} days`;
};
const nice = (x: number) => {
  const m = 10 ** (Math.floor(Math.log10(x)) - 1);
  return Math.round(x / m) * m;
};

/** Logistic growth from one infected machine that guesses addresses at random */
export function spread(machines: number, tries: number, updated: number) {
  const weak = Math.max(2, machines * (1 - updated / 100));
  const rate = (tries * weak) / ADDRESSES;
  return {
    weak,
    rate,
    at: (t: number) => weak / (1 + (weak - 1) * Math.exp(-rate * t)),
    doubling: Math.LN2 / rate,
    ninety: Math.log(9 * (weak - 1)) / rate,
  };
}

export function mount(el: HTMLElement) {
  const now = { ...START };
  el.innerHTML = `<div class="calc"><div class="knobs">
    <label for="ws-m">Vulnerable machines <output></output></label><input id="ws-m" type="range" min="4" max="6" step="0.005">
    <label for="ws-t">Tries per second, each <output></output></label><input id="ws-t" type="range" min="2" max="4.415" step="0.005">
    <label for="ws-u">Already updated <output></output></label><input id="ws-u" type="range" min="0" max="95" step="5">
    <button type="button">Slammer's values</button></div>
    <svg viewBox="0 0 640 380" role="img" aria-label="Curve of infected machines over ten minutes"></svg></div><dl class="outs" aria-live="polite"></dl>`;
  const [m, t, u] = el.querySelectorAll('input');
  const outs = el.querySelectorAll('output');
  const draw = () => {
    const s = spread(now.machines, now.tries, now.updated);
    const X = (sec: number) => 70 + (sec / SECONDS) * 540;
    const Y = (v: number) => 320 - (v / now.machines) * 270;
    let d = '';
    for (let sec = 0; sec <= SECONDS; sec += 3)
      d += `${sec ? 'L' : 'M'}${X(sec).toFixed(1)} ${Y(s.at(sec)).toFixed(1)}`;
    const early = s.ninety < SECONDS * 0.6;
    const low = !early || now.updated > 70;
    const mark =
      s.ninety < SECONDS
        ? `<circle cx="${X(s.ninety)}" cy="${Y(0.9 * s.weak)}" r="10" fill="${C.yellow}"/>` +
          text(
            X(s.ninety) + (early ? 18 : -18),
            Y(0.9 * s.weak) + (low ? -20 : 34),
            `90% after ${duration(s.ninety)}`,
            { size: 22, fill: C.yellow, anchor: early ? 'start' : 'end' },
          )
        : text(340, 190, '90% is not reached in 10 minutes', { size: 22, fill: C.yellow });
    el.querySelector('svg')!.innerHTML =
      `<path d="M70 320H610" stroke="${C.line}" stroke-width="3"/>` +
      [0, 2, 4, 6, 8, 10]
        .map((x) =>
          text(X(x * 60), 350, x === 10 ? '10 min' : String(x), {
            size: 22,
            fill: C.soft,
            anchor: x === 10 ? 'end' : 'middle',
          }),
        )
        .join('') +
      `<path d="M70 ${Y(now.machines)}H610" stroke="${C.line}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>` +
      text(70, Y(now.machines) - 12, `All vulnerable machines: ${num(now.machines)}`, {
        size: 22,
        fill: C.soft,
        anchor: 'start',
      }) +
      `<path d="${d}L610 320L70 320z" fill="${C.hot}" opacity=".28"/><path d="${d}" fill="none" stroke="${C.hot}" stroke-width="6" stroke-linejoin="round"/>${mark}`;
    outs[0].textContent = num(now.machines);
    outs[1].textContent = num(now.tries);
    outs[2].textContent = `${now.updated}%`;
    m.setAttribute('aria-valuetext', num(now.machines));
    t.setAttribute('aria-valuetext', num(now.tries));
    el.querySelector('.outs')!.innerHTML = [
      ['Tries needed for one hit', num(Math.round(ADDRESSES / s.weak))],
      ['Time for one machine to get a hit', duration(1 / s.rate)],
      ['Number of infected machines doubles every', duration(s.doubling)],
      ['90% infected after', duration(s.ninety)],
    ]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
      .join('');
  };
  const reset = () => {
    Object.assign(now, START);
    m.value = String(Math.log10(START.machines));
    t.value = String(Math.log10(START.tries));
    u.value = '0';
    draw();
  };
  m.oninput = () => ((now.machines = nice(10 ** Number(m.value))), draw());
  t.oninput = () => ((now.tries = nice(10 ** Number(t.value))), draw());
  u.oninput = () => ((now.updated = Number(u.value)), draw());
  el.querySelector('button')!.onclick = reset;
  reset();
}
