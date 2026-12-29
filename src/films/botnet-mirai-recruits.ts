import type { Film } from '@/lib/film';
import { C, dot, ease, line, mix, server, text } from '@/lib/draw';

const camera = (x: number, y: number, c: string, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-40" y="-26" width="80" height="46" rx="10" fill="#fff"/><circle cx="-10" cy="-3" r="16" fill="${c}"/><circle cx="-10" cy="-3" r="6" fill="${C.dark}"/><rect x="16" y="-16" width="14" height="8" rx="2" fill="${c}"/><path d="M-6 20h12v16h16v7h-44v-7h16z" fill="#8db4b5"/></g>`;
const box = (x: number, y: number, c: string) =>
  `<g transform="translate(${x} ${y}) scale(.72)">${server(0, 0, c)}</g>`;
const tries = ['admin / admin', 'root / 12345', 'root / default'];

export default {
  len: 54,
  poster: 32,
  alt: 'Animated picture of Mirai: an infected camera guesses the password of another camera, a report server and a loader take over, and a control server sends an order.',
  cues: [
    [
      0,
      'An infected camera sends short knocks to random internet addresses. It looks for Telnet, an old way to log in from afar.',
    ],
    [8, 'Most addresses stay silent. This one answers, and it is another camera.'],
    [
      14,
      'The first camera picks 10 names and passwords from a list of 62. They are the ones that factories set.',
    ],
    [
      22,
      'One fits. The camera does not infect the other itself. It reports the address and the password.',
    ],
    [
      30,
      'Another machine, the loader, logs in and starts the program that suits this type of device.',
    ],
    [
      38,
      'The new camera deletes the file and keeps running in memory. It begins to knock on doors as well.',
    ],
    [46, 'Both hold a line to the control server. When an order comes, all of them act at once.'],
  ],
  draw(t: number) {
    const found = t >= 8;
    const open = t >= 21;
    const sick = t >= 35;
    const A = [100, 120];
    const B = [540, 120];
    let s = '';
    if (t < 8)
      for (let k = 0; k < 7; k++) {
        const q = (t / 2.4 + k / 7) % 1;
        const y = 40 + ((k * 67) % 270);
        s += dot(mix(150, 620, q), mix(120, y, q), C.yellow, 6);
      }
    if (found && t < 22) s += line(150, 116, 488, 116, open ? C.yellow : C.line, 4, '2 11');
    if (t >= 14 && t < 22) {
      const i = Math.min(2, Math.floor((t - 14) / 2.4));
      s += text(320, 96, tries[i], { size: 25, weight: 600 });
      s += text(320, 158, open ? 'accepted' : 'refused', {
        size: 23,
        fill: open ? C.yellow : C.soft,
      });
    }
    if (t >= 22 && t < 46) {
      s += box(200, 262, C.hot) + text(200, 336, 'Report server', { size: 22 });
      s += box(440, 262, C.hot) + text(440, 336, 'Loader', { size: 22 });
      s += line(116, 172, 170, 226, C.hot, 4, '2 10');
      const q = ease(t, 23, 26);
      if (q < 1) s += dot(mix(116, 170, q), mix(172, 226, q), C.yellow, 9);
      if (t >= 27) s += line(238, 262, 402, 262, C.hot, 4, '2 10');
      if (t >= 27 && t < 30) {
        const r = ease(t, 27, 29.5);
        s += dot(mix(238, 402, r), 262, C.yellow, 9);
      }
      if (t >= 30) {
        s += line(470, 224, 524, 176, C.hot, 4, '2 10');
        const r = ease(t, 31, 34);
        if (r < 1) s += dot(mix(470, 524, r), mix(224, 176, r), C.hot, 11);
      }
    }
    if (t >= 39 && t < 46)
      for (let k = 0; k < 4; k++) {
        const q = ((t - 39) / 2.2 + k / 4) % 1;
        s += dot(mix(500, 330, q), mix(100, 30 + k * 40, q), C.yellow, 6);
      }
    if (t >= 46) {
      s += line(290, 250, 130, 170, C.hot, 5) + line(350, 250, 510, 170, C.hot, 5);
      s += box(320, 262, C.hot) + text(320, 336, 'Control server', { size: 22 });
      if (t >= 48) {
        const q = ((t - 48) / 2) % 1;
        s += dot(mix(290, 130, q), mix(250, 170, q), C.white, 9);
        s += dot(mix(350, 510, q), mix(250, 170, q), C.white, 9);
      }
    }
    s += camera(A[0], A[1], C.hot, 1.15) + text(A[0], 62, 'Infected', { size: 22, fill: C.hot });
    if (found)
      s +=
        camera(B[0], B[1], sick ? C.hot : C.pale, 1.15) +
        text(B[0], 62, sick ? 'Infected too' : 'Still clean', {
          size: 22,
          fill: sick ? C.hot : C.soft,
        });
    return s;
  },
} satisfies Film;
