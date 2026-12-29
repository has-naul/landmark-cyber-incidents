import { C, text } from '@/lib/draw';
import './exposure-window.css';

const START = Date.UTC(2017, 2, 14);
export const EVENTS: [number, string, string][] = [
  [0, 'Repair', '14 March'],
  [31, 'Exploit public', '14 April'],
  [59, 'WannaCry', '12 May'],
  [105, 'NotPetya', '27 June'],
];
const LAST = 120;
export const day = (n: number) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    START + n * 864e5,
  );
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;
/** Days between the publication of the exploit and the installation */
export const exposed = (installed: number) => Math.max(0, installed - EVENTS[1][0]);
export const against = (installed: number, event: number) =>
  installed < event
    ? `Closed ${days(event - installed)} before`
    : installed === event
      ? 'Closed on the same day'
      : `Still open, ${days(installed - event)} too late`;

export function mount(el: HTMLElement) {
  el.innerHTML = `<div class="exposure-window"><svg viewBox="0 0 640 236" role="img" aria-label="Time line from 14 March to 12 July 2017, with the four events and the day of installation"></svg>
    <label for="exposure-window-day">You install the update on <output></output></label><input id="exposure-window-day" type="range" min="0" max="${LAST}" step="1" value="43">
    <dl class="outs" aria-live="polite"></dl></div>`;
  const input = el.querySelector('input')!;
  const X = (n: number) => 30 + (n / LAST) * 580;
  const draw = () => {
    const n = Number(input.value);
    const quiet = Math.min(n, EVENTS[1][0]);
    el.querySelector('svg')!.innerHTML =
      `<rect x="30" y="128" width="580" height="34" rx="6" fill="${C.lit}"/>` +
      `<rect x="30" y="128" width="${X(quiet) - 30}" height="34" rx="6" fill="${C.line}"/>` +
      (n > quiet
        ? `<rect x="${X(quiet)}" y="128" width="${X(n) - X(quiet)}" height="34" fill="${C.hot}"/>`
        : '') +
      EVENTS.map(([d, name, date], i) => {
        const y = i % 2 ? 74 : 24;
        const anchor = i === 0 ? 'start' : 'middle';
        return (
          `<path d="M${X(d)} ${y + 34}V162" stroke="${C.white}" stroke-width="3"/>` +
          text(i === 0 ? 30 : X(d), y, name, { size: 22, weight: 600, anchor }) +
          text(i === 0 ? 30 : X(d), y + 26, date, { size: 22, fill: C.soft, anchor })
        );
      }).join('') +
      `<path d="M${X(n)} 120V178" stroke="${C.yellow}" stroke-width="7" stroke-linecap="round"/>` +
      text(Math.max(110, Math.min(530, X(n))), 212, `Installed, day ${n}`, {
        size: 23,
        weight: 600,
        fill: C.yellow,
      });
    el.querySelector('output')!.textContent = day(n);
    input.setAttribute('aria-valuetext', `${day(n)}, day ${n}`);
    el.querySelector('.outs')!.innerHTML = [
      ['Open while anyone could use the exploit', days(exposed(n))],
      ['When WannaCry came', against(n, EVENTS[2][0])],
      ['When NotPetya came', against(n, EVENTS[3][0])],
    ]
      .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
      .join('');
  };
  input.oninput = draw;
  draw();
}
