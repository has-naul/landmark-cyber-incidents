/** Small drawing kit for films and figures. Pictures are 640 wide. Text under size 22 is too small on a phone. */
export const C = {
  stage: '#17474d',
  lit: '#1f6f73',
  deep: '#0f3338',
  line: '#8db4b5',
  soft: '#dcebea',
  pale: '#cfe0e0',
  /** things to use, or things that are safe or just changed */
  yellow: '#ffd23f',
  /** infected, live, dangerous */
  hot: '#ff6f51',
  dark: '#122a2e',
  white: '#fff',
};

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** 0 to 1 between second a and second b, softly */
export const ease = (t: number, a: number, b: number) => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** number with commas */
export const num = (v: number) => new Intl.NumberFormat('en-GB').format(v);

interface TextOptions {
  size?: number;
  weight?: number;
  fill?: string;
  anchor?: 'start' | 'middle' | 'end';
  opacity?: number;
}
export const text = (x: number, y: number, s: string, o: TextOptions = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size ?? 24}" font-weight="${o.weight ?? 500}" fill="${o.fill ?? '#fff'}" text-anchor="${o.anchor ?? 'middle'}" opacity="${o.opacity ?? 1}">${esc(s)}</text>`;
const mono = 'font-family="ui-monospace,Menlo,Consolas,monospace" xml:space="preserve"';
/** One line of code, 16.4 wide per character, with an optional background */
export const code = (x: number, y: number, s: string, bg = '', fill = C.dark) =>
  (bg
    ? `<rect x="${x - 1}" y="${y - 24}" width="${s.length * 16.4 + 2}" height="32" rx="4" fill="${bg}"/>`
    : '') +
  `<text x="${x}" y="${y}" font-size="27" ${mono} fill="${fill}" textLength="${s.length * 16.4}">${esc(s)}</text>`;
/** A computer. x, y is the middle of the picture. `inner` is drawn on the screen. */
export const pc = (x: number, y: number, screen = C.pale, inner = '', k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-44" y="-34" width="88" height="60" rx="7" fill="#fff"/><rect x="-37" y="-27" width="74" height="46" rx="3" fill="${screen}"/><path d="M-9 26h18l4 14h-26z" fill="#8db4b5"/><path d="M-26 40h52v6h-52z" fill="#fff"/>${inner}</g>`;
export const server = (x: number, y: number, c = C.pale) =>
  `<g transform="translate(${x} ${y})"><rect x="-38" y="-52" width="76" height="104" rx="8" fill="#fff"/>${[-42, -12, 18].map((k) => `<rect x="-30" y="${k}" width="60" height="22" rx="4" fill="${c}"/><circle cx="19" cy="${k + 11}" r="4" fill="#17474d"/>`).join('')}</g>`;
export const db = (x: number, y: number, c = C.pale, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22 -20v40c0 14 44 14 44 0v-40z" fill="${c}"/><ellipse cx="0" cy="-20" rx="22" ry="8" fill="#fff"/><path d="M-22 0c0 11 44 11 44 0" fill="none" stroke="#17474d" stroke-width="3"/></g>`;
export const lock = (x: number, y: number, k = 1, c = C.dark) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-8 -2v-7a8 8 0 0 1 16 0v7" fill="none" stroke="${c}" stroke-width="5"/><rect x="-14" y="-3" width="28" height="21" rx="4" fill="${c}"/></g>`;
export const file = (x: number, y: number, c = '#fff', k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 -26h26l14 14v38h-40z" fill="${c}"/><path d="M6 -26v14h14" fill="none" stroke="#17474d" stroke-width="3"/><path d="M-11 0h22M-11 10h22" stroke="#17474d" stroke-width="3"/></g>`;
export const mail = (x: number, y: number, c = '#fff', k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-28" y="-19" width="56" height="38" rx="5" fill="${c}"/><path d="M-24 -14L0 6 24 -14" fill="none" stroke="#17474d" stroke-width="4" stroke-linejoin="round"/></g>`;
export const phone = (x: number, y: number, c = C.pale, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-19" y="-34" width="38" height="68" rx="7" fill="#fff"/><rect x="-14" y="-27" width="28" height="48" rx="2" fill="${c}"/></g>`;
export const person = (x: number, y: number, c = C.pale, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><circle cy="-22" r="14" fill="${c}"/><path d="M-26 30c0-44 52-44 52 0z" fill="${c}"/></g>`;
export const key = (x: number, y: number, c = C.yellow, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><circle r="9" fill="none" stroke="${c}" stroke-width="5"/><path d="M9 0h24v9M24 0v8" stroke="${c}" stroke-width="5" fill="none"/></g>`;
export const globe = (x: number, y: number, c = C.pale, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><circle r="42" fill="${c}"/><path d="M-42 0h84M0 -42v84M-30 -30Q0 -12 30 -30M-30 30Q0 12 30 30M0 -42Q-34 0 0 42M0 -42Q34 0 0 42" stroke="#17474d" stroke-width="3" fill="none"/></g>`;
export const line = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  c = C.line,
  w = 4,
  dash = '',
) =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" fill="none"/>`;
export const dot = (x: number, y: number, c = C.hot, r = 8) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
export const cross = (x: number, y: number, c = C.yellow) =>
  `<path d="M${x - 18} ${y - 20}l36 40M${x + 18} ${y - 20}l-36 40" stroke="${c}" stroke-width="9" stroke-linecap="round"/>`;
