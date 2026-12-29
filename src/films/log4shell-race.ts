import type { Film } from '@/lib/film';
import { C, dot, ease, file, line, mix, person, text } from '@/lib/draw';

/** Days since 24 November 2021, drawn to scale */
const X = (day: number) => 40 + day * 27.5;
/** film second to day */
const steps: [number, number][] = [
  [0, 0],
  [6, 0],
  [10, 5],
  [15, 5.4],
  [18, 7],
  [24, 8.6],
  [25, 11],
  [31, 12],
  [35, 15],
  [40, 15.4],
  [43, 16],
  [48.9, 16.9],
  [51, 20],
  [56, 20],
];
const dayAt = (t: number) => {
  const i = Math.max(
    0,
    steps.findLastIndex((s) => t >= s[0]),
  );
  const [a, d] = steps[i];
  const [b, e] = steps[i + 1] ?? [a + 1, d];
  return mix(d, e, Math.min(1, (t - a) / (b - a)));
};
const label = (day: number) => {
  const n = Math.floor(day + 0.001);
  return n < 7 ? `${24 + n} November 2021` : `${n - 6} December 2021`;
};

export default {
  len: 56,
  poster: 53,
  alt: 'Timeline of Log4Shell from 24 November to 14 December 2021: the report, the work on the repair, the first use, the public leak, the release and the flood of attempts.',
  cues: [
    [0, 'An engineer at Alibaba Cloud reports a flaw in Log4j to the Apache Software Foundation.'],
    [
      7,
      'Volunteers at Apache review code for a repair from 29 November. They work in public, but no security notice goes out.',
    ],
    [
      15,
      '1 and 2 December. One company later finds traces of the flaw being used. It judges that they look like testing.',
    ],
    [
      25,
      'The repair is added to the public source code on 5 December. A test version follows a day later, with no warning about security.',
    ],
    [
      34,
      '9 December. The flaw is discussed in public, with a picture of code that uses it. No official repair is out.',
    ],
    [42, '10 December. Apache publishes version 2.15.0, earlier than it had planned.'],
    [49, '14 December. Cloudflare counts 400 attempts per second.'],
  ],
  draw(t: number) {
    const day = dayAt(t);
    const upto = (a: number, b: number) => X(Math.max(a, Math.min(b, day)));
    let s = text(24, 42, label(day), { anchor: 'start', size: 28, weight: 600, fill: C.yellow });
    /* the day on which everybody knows and nobody has the repair */
    if (day >= 15)
      s += `<rect x="${X(15)}" y="66" width="${upto(15, 16) - X(15)}" height="216" fill="${C.hot}" opacity=".45"/>`;
    s += line(X(0), 290, X(20) + 20, 290, C.line, 4);
    for (const [d, name] of [
      [0, '24 Nov'],
      [7, '1 Dec'],
      [15, '9 Dec'],
      [20, '14'],
    ] as [number, string][])
      s +=
        line(X(d), 282, X(d), 298, C.line, 4) +
        text(X(d), 326, name, { size: 22, fill: C.soft, anchor: d ? 'middle' : 'start' });
    s += dot(X(day), 290, C.yellow, 9);
    /* repair */
    s += text(40, 90, 'Repair', { size: 22, anchor: 'start', fill: C.soft });
    s += person(X(0) + 16, 128, C.pale, 0.6);
    if (day >= 5)
      s += `<rect x="${X(5)}" y="106" width="${upto(5, 16) - X(5)}" height="30" rx="5" fill="${C.pale}"/>`;
    if (day >= 5 && day < 11) s += text(X(5), 166, 'In work', { size: 22, anchor: 'start' });
    if (day >= 11)
      s += file(X(11), 121, C.white, 0.75) + text(X(11), 166, 'In the code', { size: 22 });
    if (day >= 16)
      s +=
        `<rect x="${X(16)}" y="106" width="${upto(16, 20) - X(16)}" height="30" rx="5" fill="${C.yellow}"/>` +
        text(628, 90, 'Released', {
          size: 22,
          anchor: 'end',
          fill: C.yellow,
          opacity: ease(day, 16, 16.3),
        });
    /* use */
    s += text(40, 206, 'Use', { size: 22, anchor: 'start', fill: C.soft });
    if (day >= 7) s += dot(X(7), 236, C.hot, 8);
    if (day >= 8) s += dot(X(8), 236, C.hot, 8);
    if (day >= 7) s += text(X(7.5), 270, 'Traces', { size: 22 });
    if (day >= 15) {
      const e = upto(15, 20);
      const h = ((e - X(15)) / (X(20) - X(15))) * 56;
      s += `<path d="M${X(15)} 264V256L${e} ${256 - h}V264z" fill="${C.hot}"/>`;
    }
    if (t >= 49)
      s += text(628, 192, '400 a second', { size: 22, anchor: 'end', opacity: ease(t, 49, 51) });
    if (day >= 15 && day < 16) s += text(X(15) - 12, 240, 'Public', { size: 24, anchor: 'end' });
    return s;
  },
} satisfies Film;
