import type { Film } from '@/lib/film';
import { C, ease, file, mix, text } from '@/lib/draw';

const suspects: [string, number][] = [
  ['North Korea', 112],
  ['China', 320],
  ['Russia', 528],
];
/** [label, second it appears, suspect, place in the pile, second it is found to be worthless] */
const clues: [string, number, number, number, number][] = [
  ['Wiping code', 8, 0, 0, 34],
  ['Login tool', 14, 1, 0, 21],
  ['Key code', 16, 1, 1, 99],
  ['File label', 26, 0, 1, 34],
  ['Servers', 41, 2, 0, 99],
  ['Indictment', 49, 2, 1, 99],
];
export default {
  len: 56,
  poster: 36,
  alt: 'Animated picture of clues from the program Olympic Destroyer being sorted under three suspected countries, and some of them being struck out.',
  cues: [
    [
      0,
      '9 February 2018. During the opening of the Winter Olympics, a program knocks out Wi-Fi, screens and ticketing.',
    ],
    [7.5, 'Its wiping code looks like that of Lazarus, a group linked to North Korea.'],
    [13.5, 'Other parts resemble tools of two groups that are linked to China.'],
    [
      19.5,
      'Cisco Talos: the clues contradict each other. One of the tools is based on code that anyone can download.',
    ],
    [
      26,
      'Kaspersky reports a hidden label in the file. It matches Lazarus exactly, and nobody else.',
    ],
    [
      32.5,
      'Then the check: the label does not fit the program that it is attached to. Someone has copied it.',
    ],
    [
      40,
      'A researcher at FireEye follows the servers instead. They lead to earlier operations against Ukraine and the 2016 US election.',
    ],
    [
      48.5,
      'October 2020. The US charges six officers of the Russian military intelligence service GRU. The UK blames the same unit.',
    ],
  ],
  draw(t: number) {
    const date =
      t < 7.5
        ? '9 February 2018'
        : t < 26
          ? 'February 2018'
          : t < 40
            ? 'March 2018'
            : t < 48.5
              ? 'Following the servers'
              : 'October 2020';
    let s = text(24, 38, date, { anchor: 'start', size: 27, weight: 600, fill: C.yellow });
    for (const [name, x] of suspects)
      s +=
        `<rect x="${x - 98}" y="186" width="196" height="158" rx="12" fill="${C.lit}"/>` +
        text(x, 332, name, { size: 24, weight: 600 });
    s += file(320, 84, C.hot, 1.5) + text(320, 156, 'Olympic Destroyer', { size: 23 });
    for (const [label, from, who, place, fails] of clues) {
      if (t < from) continue;
      const q = ease(t, from, from + 1.6);
      const x = mix(320, suspects[who][1], q);
      const y = mix(84, 216 + place * 46, q);
      const dead = t >= fails;
      s +=
        `<rect x="${x - 86}" y="${y - 19}" width="172" height="38" rx="8" fill="${dead ? C.stage : C.yellow}"/>` +
        text(x, y + 8, label, { size: 23, fill: dead ? C.line : C.dark });
      if (dead)
        s += `<path d="M${x - 74} ${y}H${mix(x - 74, x + 74, ease(t, fails, fails + 1))}" stroke="${C.hot}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return s;
  },
} satisfies Film;
