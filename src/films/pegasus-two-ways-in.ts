import type { Film } from '@/lib/film';
import { C, dot, ease, file, line, mail, mix, server, text } from '@/lib/draw';

const band = (y: number, label: string, c: string, o = 1) =>
  `<g opacity="${o}"><rect x="222" y="${y}" width="196" height="66" rx="10" fill="${c}"/>${text(320, y + 42, label, { size: 24, fill: C.dark, weight: 600 })}</g>`;
export default {
  len: 50,
  poster: 26,
  alt: 'Animated picture of a phone with three layers. In the first half a tap on a link lets spyware in through the browser. In the second half a message does it alone.',
  cues: [
    [0, 'One click. A text message with a link arrives. On its own it does nothing.'],
    [
      7,
      'If the reader taps the link, the browser opens a page that carries the attack. Mansoor did not tap.',
    ],
    [
      15,
      'The page uses one flaw after another: first in the browser, then in the core of the phone.',
    ],
    [
      22,
      'Now the spyware can use what the phone can use: messages, microphone, camera and location.',
    ],
    [
      30,
      'Zero click. A message arrives, and the phone prepares it for display before anyone looks at it.',
    ],
    [
      37,
      'That preparation is enough. The flaw is in the code that reads the file, so there is nothing to tap.',
    ],
    [44, 'The spyware sits in the same place as before. The owner was never asked anything.'],
  ],
  draw(t: number) {
    const zero = t >= 30;
    const u = zero ? t - 30 : t;
    const inside = zero ? t >= 42 : t >= 21;
    const second = zero ? u >= 7 : t >= 15;
    let s =
      text(24, 42, zero ? 'Zero click' : 'One click', {
        anchor: 'start',
        size: 28,
        weight: 600,
        fill: C.yellow,
      }) +
      server(80, 190, C.hot) +
      text(80, 276, 'Attacker', { size: 23 }) +
      `<rect x="206" y="30" width="228" height="308" rx="24" fill="#fff"/><rect x="214" y="44" width="212" height="280" rx="12" fill="${C.deep}"/>`;
    s += band(62, 'Messages', C.pale);
    s += band(150, zero ? 'File reader' : 'Browser', second ? C.hot : C.pale);
    s += band(238, 'Core', inside ? C.hot : C.pale);
    /* the message travels, then stays beside the phone's first layer */
    const go = ease(u, 0.5, 4);
    s += zero
      ? file(mix(122, 178, go), mix(170, 96, go), C.yellow, 0.8)
      : mail(mix(122, 176, go), mix(170, 96, go), C.yellow, 0.9);
    if (!zero && t >= 7 && t < 12)
      s += `<circle cx="320" cy="95" r="${mix(16, 44, ease(t, 7, 9))}" fill="none" stroke="${C.yellow}" stroke-width="6"/>`;
    const a = zero ? u >= 4 : t >= 10;
    if (a) s += line(320, 130, 320, 148, C.yellow, 6);
    if (zero ? u >= 9 : t >= 18) s += line(320, 218, 320, 236, C.yellow, 6);
    if (!zero && t >= 10 && t < 21) s += line(122, 200, 204, 184, C.hot, 4, '2 10');
    if (inside) {
      const from = zero ? 42 : 22;
      ['Messages', 'Microphone', 'Camera', 'Location'].forEach((w, i) => {
        if (t >= from + i * 0.8) {
          s += line(436, 104 + i * 54, 462, 104 + i * 54, C.hot, 5);
          s += text(472, 112 + i * 54, w, { anchor: 'start', size: 24 });
        }
      });
      const q = (t / 3) % 1;
      s += line(204, 272, 122, 226, C.hot, 4, '2 10') + dot(mix(204, 122, q), mix(272, 226, q));
    }
    return s;
  },
} satisfies Film;
