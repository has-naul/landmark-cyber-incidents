import type { Film } from '@/lib/film';
import { C, cross, dot, ease, line, lock, mix, pc, person, server, text } from '@/lib/draw';

/** A certificate: a white card with a seal */
const card = (x: number, y: number, seal: string) =>
  `<g transform="translate(${x} ${y})"><rect x="-26" y="-18" width="52" height="36" rx="4" fill="#fff"/><path d="M-18 -8h22M-18 1h14" stroke="${C.stage}" stroke-width="3"/><circle cx="14" cy="6" r="8" fill="${seal}"/></g>`;

export default {
  len: 57,
  poster: 34,
  alt: 'Animated picture of a laptop, a DNS server, Google and an attacker who sits between them with a false certificate.',
  cues: [
    [0, 'Normally your computer asks DNS where Google is, and gets the right address.'],
    [
      7,
      'It connects there. Google shows a certificate signed by an authority that the browser trusts.',
    ],
    [
      14,
      'July 2011. Intruders inside DigiNotar, one of those authorities, make a certificate for Google addresses.',
    ],
    [
      21,
      'August. In Iran, DNS answers are probably falsified. The question is the same, but the answer is an address of the attacker.',
    ],
    [
      29,
      'The attacker shows the false certificate. DigiNotar has signed it, so most browsers accept it and show no warning.',
    ],
    [
      37,
      'The attacker opens a second connection to the real Google and passes everything on. In the middle the text is readable.',
    ],
    [
      45,
      'Chrome has an extra list: only a few authorities may vouch for Google. DigiNotar is not on it, so Chrome warns.',
    ],
    [52, 'A user asks about the warning in a public forum. That is how it comes out.'],
  ],
  draw(t: number) {
    const bad = t >= 21;
    const warn = t >= 46;
    const ca = t >= 14;
    let s = text(
      24,
      38,
      t < 14 ? 'The normal way' : t < 21 ? 'July 2011' : t < 52 ? 'August 2011' : '28 August 2011',
      { anchor: 'start', size: 27, weight: 600, fill: C.yellow },
    );
    /* the DNS server, asked first */
    s += line(96, 214, 180, 138, C.line, 4, '2 9');
    s +=
      server(212, 100, t >= 22 ? '#ffb3a2' : C.pale) + text(262, 106, 'DNS', { anchor: 'start' });
    const ask = t < 7 ? t : t >= 21 && t < 29 ? t - 21 : -1;
    if (ask >= 0 && ask < 6) {
      const there = ease(ask, 0.5, 2.5);
      const back = ease(ask, 3, 5.5);
      const q = there - back;
      s += dot(mix(100, 178, q), mix(210, 140, q), back > 0 && bad ? C.hot : C.yellow, 9);
    }
    /* the road to Google */
    if (!bad) s += line(136, 262, 516, 262, t >= 7 ? C.yellow : C.line, 5, t >= 7 ? '' : '2 12');
    else {
      s += line(136, 262, 280, 262, warn ? C.line : C.hot, 5, warn ? '2 12' : '');
      s += line(
        366,
        262,
        516,
        262,
        t >= 37 && !warn ? C.hot : C.line,
        5,
        t >= 37 && !warn ? '' : '2 12',
      );
    }
    s += pc(88, 254, C.pale, t >= 9 && t < 14 ? lock(0, -8, 0.9) : '') + text(88, 332, 'You');
    s += server(558, 254) + text(558, 332, 'Google');
    if (t >= 7 && t < 14) s += card(mix(500, 150, ease(t, 7.5, 10)), 226, C.yellow);
    /* the authority that was broken into */
    if (ca) {
      const o = ease(t, 14, 15);
      s += `<g opacity="${o}">${server(430, 100, t >= 16 ? C.hot : C.pale)}${text(480, 106, 'DigiNotar', { anchor: 'start' })}</g>`;
      s += `<g opacity="${o}">${person(323, 262, C.hot, 1.25)}${text(323, 332, 'Attacker')}</g>`;
    }
    if (t >= 17 && t < 29) {
      const q = ease(t, 17, 20);
      s += card(mix(420, 323, q), mix(140, 194, q), C.hot);
    }
    if (t >= 29) s += card(mix(323, 186, ease(t, 30, 33)), mix(194, 226, ease(t, 30, 33)), C.hot);
    if (t >= 33 && !warn) s += lock(88, 246, 0.9);
    if (t >= 37 && !warn)
      for (let k = 0; k < 6; k++) {
        const q = ((t - 37) / 4 + k / 6) % 1;
        const x = mix(140, 512, q);
        if (x < 282 || x > 364) s += dot(x, 262, C.yellow, 6);
      }
    if (warn) s += cross(208, 262) + text(88, 256, 'Stop', { size: 24, weight: 600, fill: C.dark });
    return s;
  },
} satisfies Film;
