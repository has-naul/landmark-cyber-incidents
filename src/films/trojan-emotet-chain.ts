import type { Film } from '@/lib/film';
import { C, cross, dot, ease, file, line, mail, mix, pc, server, text } from '@/lib/draw';

const small = (x: number, y: number, c: string, k = 0.62) =>
  `<g transform="translate(${x} ${y}) scale(${k})">${server(0, 0, c)}</g>`;
const parcel = (x: number, y: number, c: string, label: string) =>
  file(x, y, c, 0.9) + text(x, y + 50, label, { size: 22 });

export default {
  len: 56,
  poster: 26,
  alt: 'Animated picture of Emotet: a mail brings a document, the document fetches Emotet, Emotet fetches other malware, and later the police replace the file on the servers.',
  cues: [
    [
      0,
      'A reply arrives in a mail conversation that you really had. It quotes your own words and has a Word document attached.',
    ],
    [
      8,
      'The document asks you to enable macros. If you do, a small program inside it fetches Emotet from a hacked website.',
    ],
    [
      16,
      'Emotet reports to its control servers. It also takes mails and addresses, to write the next believable replies.',
    ],
    [
      24,
      'Then it opens the door for paying customers. It fetches TrickBot, for example, and later ransomware may follow.',
    ],
    [
      32,
      'January 2021. Police in several countries take over the servers and put their own file in place of Emotet.',
    ],
    [
      40,
      'Infected computers fetch the file themselves, as a normal update. From now on they only reach the police.',
    ],
    [
      48,
      'The new file was set to remove Emotet on 25 April 2021. Other malware that had come through the door stayed.',
    ],
  ],
  draw(t: number) {
    const sick = t >= 13;
    const police = t >= 35;
    const cut = t >= 44;
    const gone = t >= 50;
    let s = text(24, 40, t < 32 ? 'Before 2021' : t < 48 ? 'January 2021' : '25 April 2021', {
      anchor: 'start',
      size: 26,
      weight: 600,
      fill: C.yellow,
    });
    if (t >= 16)
      s += line(178, 168, 430, 124, cut ? C.yellow : police ? C.line : C.hot, 5, cut ? '' : '2 11');
    s += pc(110, 180, gone ? C.yellow : sick ? C.hot : C.pale, '', 1.45);
    s += text(110, 278, 'Your computer', { size: 23 });
    if (t < 8) {
      const q = ease(t, 0.5, 3);
      s += mail(mix(600, 330, q), 150, C.white, 1.5);
      s += text(330, 220, 'RE: our meeting', { size: 25 });
      s += text(330, 252, 'with invoice.doc', { size: 23, fill: C.soft });
    } else if (t < 16) {
      s += file(110, 170, C.white, 1);
      s += small(490, 120, C.pale, 0.9) + text(490, 200, 'Hacked website', { size: 23 });
      const q = ease(t, 10, 13);
      s += line(178, 168, 440, 126, C.line, 4, '2 11');
      if (q < 1) s += dot(mix(440, 178, q), mix(126, 168, q), C.hot, 11);
    } else {
      for (const [x, y] of [
        [470, 112],
        [535, 112],
        [600, 112],
      ])
        s += small(x, y, police ? C.yellow : C.hot);
      s += text(526, 178, police ? 'Held by the police' : 'Control servers', { size: 22 });
      if (t < 24) {
        const q = ((t - 16) / 2.6) % 1;
        s += mail(mix(190, 420, q), mix(166, 126, q), C.white, 0.6);
        s += text(300, 226, 'Your mails', { size: 22, fill: C.soft });
      }
      if (t >= 24) {
        const q = ease(t, 24.5, 27);
        s += parcel(mix(440, 250, q), mix(130, 284, q), C.hot, 'TrickBot');
      }
      if (t >= 28) {
        const q = ease(t, 28, 30.5);
        s += parcel(mix(440, 390, q), mix(130, 284, q), C.hot, 'Ransomware');
      }
      if (t >= 33 && t < 40) {
        const q = ease(t, 33, 35);
        s += file(mix(620, 535, q), mix(230, 112, q), C.yellow, 1);
      }
      if (t >= 40 && t < 48) {
        const q = ease(t, 40.5, 43.5);
        s += file(mix(430, 150, q), mix(126, 168, q), C.yellow, 0.8);
      }
      if (gone) s += cross(110, 166, C.dark);
    }
    return s;
  },
} satisfies Film;
