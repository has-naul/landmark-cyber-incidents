import type { Film } from '@/lib/film';
import { C, ease, file, line, mail, mix, pc, text } from '@/lib/draw';

/** Which of the 50 people open the document. The share is made up. */
const opens = [3, 11, 17, 24, 38, 42];
const spot = (i: number) => [352 + (i % 10) * 28, 116 + Math.floor(i / 10) * 40];

const first = (t: number) => {
  const run = t >= 9;
  let s =
    pc(110, 176, run ? C.hot : C.pale, '', 1.5) + text(110, 276, 'Your computer', { size: 23 });
  if (t < 7) {
    const q = ease(t, 1, 4);
    s += mail(mix(560, 200, q), mix(60, 110, q), C.white, 1.1);
    s += text(330, 200, 'From a colleague:', { size: 24, anchor: 'start', fill: C.soft });
    s += text(330, 234, 'Important Message', { size: 24, anchor: 'start' });
  }
  if (t >= 7) s += file(110, 166, run ? C.white : C.yellow, 1.1);
  if (t >= 9 && t < 14)
    s +=
      text(230, 160, 'The macro in the', { size: 24, anchor: 'start', fill: C.soft }) +
      text(230, 194, 'document is running', { size: 24, anchor: 'start', fill: C.soft });
  if (t >= 14) {
    const q = ease(t, 14.5, 17);
    s += line(182, 176, mix(182, 258, q), 176, C.hot, 5);
    s += file(286, 176, q === 1 ? C.hot : C.white, 1.2) + text(286, 246, 'Normal', { size: 23 });
  }
  if (t >= 14 && t < 21)
    s +=
      text(350, 150, 'The template that', { size: 23, anchor: 'start', fill: C.soft }) +
      text(350, 182, 'every new document', { size: 23, anchor: 'start', fill: C.soft }) +
      text(350, 214, 'starts from', { size: 23, anchor: 'start', fill: C.soft });
  if (t >= 21) {
    const n = Math.floor(50 * ease(t, 21.5, 26));
    for (let i = 0; i < n; i++) {
      const [x, y] = spot(i);
      const hit = opens.indexOf(i);
      s += mail(x, y, hit >= 0 && t >= 30 + hit * 0.8 ? C.hot : C.white, 0.42);
    }
    s += text(478, 86, `${n} addresses`, { size: 24, weight: 600, fill: C.yellow });
    if (t >= 30) s += text(478, 330, 'Orange: opened', { size: 23, fill: C.hot });
  }
  return s;
};

/** Squares whose area stands for the number of copies: 125,000 is 240 wide */
const side = (n: number) => 240 * Math.sqrt(n / 125000);
const rounds = (t: number) => {
  const steps: [number, number, string, number][] = [
    [50, 60, '50', 38],
    [2500, 190, '2,500', 40],
    [125000, 450, '125,000', 42],
  ];
  let s = '';
  steps.forEach(([n, x, label, at], i) => {
    if (t < at) return;
    const w = side(n) * ease(t, at, at + 1);
    s += `<rect x="${x - w / 2}" y="${290 - w}" width="${w}" height="${w}" fill="${C.hot}"/>`;
    s += text(x, 324, label, { size: 24, weight: 600 });
    s += text(x, 350, `Round ${i + 1}`, { size: 22, fill: C.soft });
  });
  return s;
};

export default {
  len: 54,
  poster: 34,
  alt: 'Animated picture of Melissa: a Word document is opened, its macro copies itself into the Normal template and mails itself to 50 addresses, and some of those people open it.',
  cues: [
    [
      0,
      'A Word document arrives by mail. The sender is somebody you know, because the mail really does come from that computer.',
    ],
    [7, 'You open it and allow macros to run. The macro in the document starts at once.'],
    [
      14,
      'It lowers the macro warnings in Word and copies itself into Normal, the template behind every document.',
    ],
    [
      21,
      'If Outlook is installed, it mails the document to the first 50 entries in each address book.',
    ],
    [
      29,
      'Some of the 50 open it, since it comes from a colleague. Each of them now sends up to 50 more.',
    ],
    [
      37,
      'If everybody opened it, 50 copies would become 2,500, then 125,000. The squares are drawn to scale.',
    ],
    [
      46,
      'In reality only some did. Even so, over 100,000 computers were counted between Friday and Monday.',
    ],
  ],
  draw: (t: number) => (t < 37 ? first(t) : rounds(t)),
} satisfies Film;
