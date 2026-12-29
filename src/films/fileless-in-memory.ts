import type { Film } from '@/lib/film';
import { C, dot, ease, file, globe, line, mix, text } from '@/lib/draw';

const eye = (x: number, y: number, c: string) =>
  `<g transform="translate(${x} ${y})"><path d="M-34 0Q0 -34 34 0Q0 34 -34 0z" fill="#fff"/><circle r="12" fill="${c}"/></g>`;
export default {
  len: 49,
  poster: 29,
  alt: 'Animated picture of a computer with a disk and a memory. Harmful code arrives in memory over the network, a restart clears it, and one line in the registry on the disk remains.',
  cues: [
    [
      0,
      'Usually a harmful program is a file. A scanner checks the files on the disk, and finds it.',
    ],
    [
      8,
      'In the bank cases there was no such file. The attackers stored a command as a Windows service.',
    ],
    [
      17,
      'The service starts PowerShell. That program is part of Windows, so the scanner does not object.',
    ],
    [
      25,
      'PowerShell fetches the harmful code over the network and keeps it in memory, never as a file.',
    ],
    [33, 'The computer restarts. Memory is empty, and that evidence is gone.'],
    [
      40,
      'The command is still in the registry, which Windows keeps on the disk. The investigators found it there.',
    ],
  ],
  draw(t: number) {
    const usual = t < 8;
    const live = t >= 28 && t < 34;
    let s =
      `<rect x="20" y="56" width="290" height="230" rx="14" fill="${C.lit}"/><rect x="340" y="56" width="280" height="230" rx="14" fill="${t >= 34 && t < 36 ? C.deep : C.lit}"/>` +
      text(36, 42, 'Disk', { anchor: 'start', size: 26, weight: 600 }) +
      text(356, 42, 'Memory', { anchor: 'start', size: 26, weight: 600 });
    if (usual) {
      const found = t >= 5;
      [0, 1, 2].forEach((i) => {
        s += file(80 + i * 85, 130, i === 2 ? (found ? C.yellow : C.hot) : '#fff', 1.1);
      });
      s +=
        eye(mix(80, 250, ease(t, 1, 5)), 214, found ? C.hot : C.stage) +
        text(165, 268, found ? 'Harmful file found' : 'Scanner', { size: 23 });
      return s;
    }
    /* the disk: PowerShell as a file, the registry with its line */
    s += file(72, 108, '#fff', 0.95) + text(106, 116, 'PowerShell', { anchor: 'start', size: 23 });
    s +=
      `<rect x="36" y="164" width="258" height="102" rx="10" fill="${C.pale}"/>` +
      text(50, 194, 'Registry', { anchor: 'start', size: 23, fill: C.dark, weight: 600 }) +
      `<rect x="50" y="208" width="${230 * ease(t, 10, 13)}" height="42" rx="6" fill="${t >= 41 ? C.yellow : C.hot}"/>`;
    if (t >= 13)
      s += text(165, 236, 'Service: run this', {
        size: 23,
        fill: C.dark,
        opacity: ease(t, 12, 14),
      });
    if (t >= 18 && t < 34) {
      const q = ease(t, 18, 21);
      s +=
        `<rect x="${mix(60, 356, q)}" y="${mix(90, 76, q)}" width="248" height="${t >= 28 ? 130 : 56}" rx="10" fill="#fff" opacity="${mix(0.3, 1, q)}"/>` +
        text(mix(184, 480, q), mix(126, 112, q), 'PowerShell', { size: 23, fill: C.dark });
      if (t >= 20 && t < 26)
        s += `<g transform="translate(268 108) scale(.75)">${eye(0, 0, C.stage)}</g>`;
      if (t >= 21 && t < 25.5) s += text(480, 176, 'Scanner: allowed', { size: 23 });
    }
    if (t >= 25 && t < 34) {
      s += globe(480, 324, C.hot, 0.6) + line(480, 296, 480, 206, C.hot, 4, '2 10');
      if (t < 32) s += dot(480, mix(296, 206, (t / 2) % 1));
    }
    if (live)
      s +=
        `<rect x="370" y="134" width="220" height="56" rx="8" fill="${C.hot}"/>` +
        text(480, 170, 'Harmful code', { size: 23, fill: C.dark, weight: 600 });
    if (t >= 34) s += text(480, 178, t < 36 ? 'Restart' : 'Empty', { size: 26, fill: C.soft });
    if (t >= 41) s += text(165, 324, 'This stays behind', { size: 24, fill: C.yellow });
    return s;
  },
} satisfies Film;
