import type { Film } from '@/lib/film';
import { C, dot, ease, line, lock, mix, pc, text } from '@/lib/draw';

const nodes = [
    [330, 96],
    [470, 96],
    [330, 226],
    [470, 226],
    [590, 160],
  ],
  when = [17, 19, 99, 21, 23]; /* third machine has the update */
export default {
  len: 42,
  poster: 22,
  alt: 'Animated picture of WannaCry: it asks for a web address, locks files, tries the neighbours, and stops once the address answers.',
  cues: [
    [
      0,
      'A copy of WannaCry starts on a Windows computer. Before anything else, it asks for one long, odd web address.',
    ],
    [7, 'Nobody has registered that address, so nothing answers. The program carries on.'],
    [11, 'It locks the files on the computer and asks for money.'],
    [
      15,
      'At the same time it tries port 445, the door for file sharing, on its neighbours and on random internet addresses. No one clicks anything.',
    ],
    [24, 'One neighbour stays clean. It has the March update, so the trick does not work there.'],
    [29, 'A researcher sees the odd address in the program and registers it. Now it answers.'],
    [
      35,
      'Each new copy asks, gets an answer, and stops. Files that were already locked stay locked.',
    ],
  ],
  draw(t: number) {
    let s = '';
    const reg = t >= 30;
    s +=
      `<g transform="translate(96 84)"><circle r="42" fill="${reg ? C.yellow : C.pale}"/><path d="M-42 0h84M0 -42v84M-30 -30Q0 -12 30 -30M-30 30Q0 12 30 30M0 -42Q-34 0 0 42M0 -42Q34 0 0 42" stroke="#17474d" stroke-width="3" fill="none"/></g>` +
      text(96, 154, reg ? 'Address answers' : 'Address unused', { size: 22 });
    const L = t >= 11;
    s +=
      pc(96, 252, L ? C.hot : C.pale, L ? lock(0, -6) : '') +
      text(96, 332, 'First computer', { size: 22 });
    if (t < 11) {
      const q = ease(t % 5, 0.5, 3);
      s += line(96, 208, 96, 166, '#8db4b5', 4, '2 9') + dot(96, mix(206, 168, q), C.yellow, 7);
      if (t >= 7) s += text(180, 200, 'No answer', { size: 23, fill: C.yellow });
    }
    nodes.forEach(([x, y], i) => {
      const on = t >= when[i];
      if (t >= 15 && t < 29) {
        const st = when[i] === 99 ? 20 : when[i] - 2;
        s += line(146, 246, x - 46, y, on ? C.hot : '#8db4b5', 4, on ? '' : '2 10');
        if (t >= st && t < st + 2)
          s += dot(mix(146, x - 46, ease(t, st, st + 2)), mix(246, y, ease(t, st, st + 2)));
      }
    });
    nodes.forEach(([x, y], i) => {
      const on = t >= when[i],
        up = i === 2;
      s += pc(
        x,
        y,
        on ? C.hot : up && t >= 22 ? C.yellow : C.pale,
        on ? lock(0, -6, 0.9) : '',
        0.9,
      );
    });
    if (t >= 22) s += text(330, 292, 'Updated', { size: 22, fill: C.yellow });
    if (t >= 35)
      s +=
        pc(222, 92, C.pale, '', 0.9) +
        line(142, 84, 178, 84, C.yellow, 4, '2 9') +
        text(222, 36, t >= 37 ? 'New copy stops' : 'New copy asks', { size: 23, fill: C.yellow });
    return s;
  },
} satisfies Film;
