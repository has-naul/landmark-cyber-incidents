import type { Film } from '@/lib/film';
import { C, db, ease, file, key, lock, mix, pc, person, text } from '@/lib/draw';

export default {
  len: 53,
  poster: 34,
  alt: 'Animated picture of a stolen login on its way: from a laptop into a log file, to a criminal shop, to a buyer, and into the data storage of a company.',
  cues: [
    [0, 'A contractor downloads a pirated game on a laptop that is also used for work.'],
    [
      8,
      'A program hidden in it reads what the browser has saved: passwords, and cookies of open sessions.',
    ],
    [16, 'It packs them into one bundle, called a log, and sends it away.'],
    [23, 'The log is put up for sale among many others. Years may pass.'],
    [31, 'A buyer searches the logs for company logins, and finds one that still works.'],
    [38, 'There is no second check. The data storage opens, as it would for an employee.'],
    [46, 'Nobody broke into the storage service. The key was lost on a laptop years before.'],
  ],
  draw(t: number) {
    const sick = t >= 5;
    const year = t < 24 ? 2020 : Math.min(2024, 2020 + Math.floor((t - 24) / 1.5));
    let s = text(24, 336, String(year), {
      anchor: 'start',
      size: 40,
      weight: 600,
      fill: C.yellow,
    });
    s += pc(90, 100, sick ? C.hot : C.pale, '', 1.25) + text(90, 188, 'Laptop', { size: 23 });
    if (t < 5) s += file(mix(20, 90, ease(t, 1, 4)), mix(30, 92, ease(t, 1, 4)), C.yellow, 0.7);
    if (t >= 8 && t < 17)
      ['Passwords', 'Cookies'].forEach((w, i) => {
        const o = ease(t, 9 + i * 2, 10 + i * 2);
        if (o) s += text(176, 84 + i * 40, w, { anchor: 'start', size: 24, opacity: o });
      });
    /* the shop: a shelf of logs */
    if (t >= 16) {
      s += `<rect x="236" y="34" width="168" height="124" rx="12" fill="${C.lit}"/>`;
      for (let i = 0; i < 8; i++)
        if (i !== 5) s += file(263 + (i % 4) * 38, 68 + Math.floor(i / 4) * 56, C.pale, 0.62);
      s += text(320, 190, 'Shop for logs', { size: 23 });
      const q = ease(t, 17, 21);
      const out = ease(t, 33, 36);
      s += file(
        mix(mix(130, 301, q), 486, out),
        mix(mix(100, 124, q), 100, out),
        C.hot,
        mix(0.9, 0.7, q),
      );
    }
    if (t >= 30) s += person(550, 104, C.hot, 1.3) + text(550, 178, 'Buyer', { size: 23 });
    if (t >= 36) {
      const open = t >= 41;
      s += `<rect x="220" y="222" width="404" height="116" rx="12" fill="${C.lit}"/>`;
      for (let i = 0; i < 3; i++) s += db(262 + i * 52, 278, open ? C.hot : C.pale, 0.9);
      s +=
        text(396, 262, 'Company data', { anchor: 'start', size: 23 }) +
        text(396, 294, open ? 'Password: accepted' : 'Password?', {
          anchor: 'start',
          size: 21,
          fill: open ? '#fff' : C.soft,
        }) +
        text(396, 324, 'Second check: none', { anchor: 'start', size: 21, fill: C.yellow });
      if (!open) s += lock(585, 250, 0.9, C.pale);
      s += key(mix(550, 420, ease(t, 37, 40)), mix(150, 210, ease(t, 37, 40)), C.yellow, 1);
    }
    return s;
  },
} satisfies Film;
