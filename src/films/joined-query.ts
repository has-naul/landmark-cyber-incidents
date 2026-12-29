import type { Film } from '@/lib/film';
import { C, ease, esc, line, mix, text } from '@/lib/draw';

const rows = [
  ['Mina', 'Red kite'],
  ['Mina', 'Spare string'],
  ['Tariq', 'Box kite'],
  ["O'Brien", 'Stunt kite'],
  ['Lena', 'Kite bag'],
  ['Sam', 'Tail ribbon'],
];
export default {
  len: 44,
  poster: 27,
  alt: 'Animated picture of a query being joined from two pieces of text and then tested against six rows of a table.',
  cues: [
    [0, 'The program has half a sentence ready. It ends with a quote, and waits for a name.'],
    [
      5,
      'The visitor types a name with a quote inside it. To the program it is only text, so it is pasted in.',
    ],
    [
      12,
      'The database receives one line. It cannot know which characters came from whom. It reads from the left.',
    ],
    [
      17,
      'The second quote ends the name. What follows is outside the quotes, so it is read as part of the question.',
    ],
    [
      23,
      "Now each row is tested. Is the customer Mina, or is '1' equal to '1'? The second part is true for every row.",
    ],
    [
      33,
      'The fixed program sends the question with a gap, and the value apart from it. The question is already read before the value arrives.',
    ],
    [
      38,
      'The whole text, quotes included, is compared with each name. No customer is called that, so no rows come back.',
    ],
  ],
  draw(t: number) {
    let s = '';
    const X = 24,
      cw = 16.4;
    const fixed = t >= 33;
    s += `<rect x="12" y="14" width="616" height="104" rx="12" fill="#fff"/>`;
    const put = (x: number, y: number, str: string, bg = '', c = '#122a2e', o = 1) =>
      `${bg ? `<rect x="${x - 1}" y="${y - 24}" width="${str.length * cw + 2}" height="32" rx="4" fill="${bg}" opacity="${o}"/>` : ''}` +
      `<text x="${x}" y="${y}" font-size="27" font-family="ui-monospace,Menlo,Consolas,monospace" xml:space="preserve" fill="${c}" opacity="${o}" textLength="${str.length * cw}">${esc(str)}</text>`;
    s += put(X, 52, 'SELECT item, price FROM orders');
    const A = 'WHERE customer = ',
      x0 = X + A.length * cw;
    s += put(X, 92, A);
    if (!fixed) {
      const q = ease(t, 6, 10),
        leak = t >= 17;
      s += put(x0, 92, "'");
      const nx = mix(260, x0 + cw, q),
        ny = mix(164, 92, q);
      if (t >= 5)
        s += leak
          ? put(nx, ny, 'Mina', '#ffe79a') + put(nx + 4 * cw, ny, "' OR '1'='1", C.hot)
          : put(nx, ny, "Mina' OR '1'='1", '#ffe79a');
      if (t >= 5 && t < 10)
        s += text(24, 162, 'Typed by visitor', {
          anchor: 'start',
          size: 23,
          opacity: 1 - ease(t, 7, 9),
        });
      if (t >= 10) s += put(x0 + 16 * cw, 92, "'", leak ? C.hot : '');
      if (t >= 12 && t < 23)
        s += line(
          mix(X, x0 + 5 * cw, ease(t, 12.5, 17)),
          106,
          mix(X, x0 + 5 * cw, ease(t, 12.5, 17)) + cw,
          106,
          '#c93a1c',
          5,
        );
    } else {
      s += put(x0, 92, '?', '#ffd23f');
      s +=
        text(24, 156, 'Value, sent apart', { anchor: 'start', size: 23 }) +
        put(250, 156, "Mina' OR '1'='1", '#ffe79a');
    }
    const from = fixed ? 39 : 24,
      step = fixed ? 0.4 : 1.3;
    rows.forEach(([c, i], k) => {
      const y = 202 + k * 27,
        done = t >= from + k * step + 0.5 && (t < 33 || fixed),
        yes = done && !fixed;
      s += `<rect x="12" y="${y - 20}" width="616" height="25" rx="5" fill="${yes ? C.hot : '#1f6f73'}"/>`;
      const c2 = yes ? '#2a0b04' : '#fff';
      s +=
        text(26, y, c, { anchor: 'start', size: 22, fill: c2 }) +
        text(150, y, i, { anchor: 'start', size: 22, fill: c2 });
      if (done)
        s += text(614, y, fixed ? 'No match' : k < 2 ? 'Mina: yes' : "'1'='1': yes", {
          anchor: 'end',
          size: 21,
          fill: c2,
        });
    });
    return s;
  },
} satisfies Film;
