import type { Film } from '@/lib/film';
import { C, db, dot, ease, line, mix, pc, server, text } from '@/lib/draw';

export default {
  len: 50,
  poster: 40,
  alt: 'Animated picture of the Equifax break-in: a web portal, a traffic inspector that cannot see, and databases behind it.',
  cues: [
    [
      0,
      '8 March 2017. A flaw in Apache Struts, a building block for websites, becomes public. The repair is released the same day.',
    ],
    [
      8,
      '10 March. Unknown people scan Equifax and find a web portal that still has the flaw. The notice about the repair had gone to an outdated mailing list.',
    ],
    [
      16,
      '13 May. Attackers come in through the portal and start sending commands to the databases behind it.',
    ],
    [
      23,
      'A tool should have inspected this traffic. Its certificate expired about 10 months before the breach, so encrypted traffic passed unseen.',
    ],
    [
      30,
      'In one database they find user names and passwords that were not encrypted. Those open 48 more.',
    ],
    [37, 'About 9,000 queries. The data leaves in small pieces that look like normal web traffic.'],
    [
      44,
      '29 July. The certificate is replaced. The tool can see again, and staff notice the traffic the same day.',
    ],
  ],
  draw(t: number) {
    const date =
      t < 8
        ? '8 March 2017'
        : t < 16
          ? '10 March 2017'
          : t < 23
            ? '13 May 2017'
            : t < 44
              ? 'May to July 2017'
              : '29 July 2017';
    const inside = t >= 16,
      cut = t >= 46,
      see = t >= 44,
      n = Math.floor(48 * ease(t, 32, 36));
    let s = text(24, 40, date, { anchor: 'start', size: 28, weight: 600, fill: C.yellow });
    s +=
      `<rect x="196" y="66" width="426" height="276" rx="14" fill="#1f6f73"/>` +
      text(212, 328, 'Equifax', { anchor: 'start', size: 24, fill: '#dcebea' });
    s += line(116, 196, 214, 196, inside ? C.hot : '#8db4b5', 5, inside ? '' : '2 12');
    if (t >= 8 && t < 16)
      for (let k = 0; k < 4; k++) {
        const q = ((t - 8) / 2 + k / 4) % 1;
        s += dot(mix(116, 214, q), 196, C.yellow, 6);
      }
    s +=
      pc(66, 186, inside || t >= 8 ? C.hot : C.pale) +
      text(66, 264, 'Attackers', { size: 23, opacity: ease(t, 7, 9) });
    s += line(290, 196, 380, 196, inside ? C.hot : '#8db4b5', 5);
    s +=
      server(252, 196, inside ? '#ffb3a2' : t >= 10 && t < 16 ? C.yellow : C.pale) +
      text(252, 276, 'Portal', { size: 23 });
    /* inspector: an eye over the wire */
    s +=
      `<g transform="translate(335 128)"><path d="M-34 0Q0 -34 34 0Q0 34 -34 0z" fill="#fff"/>${see ? `<circle r="12" fill="#17474d"/>` : `<path d="M-26 0H26" stroke="#17474d" stroke-width="6" stroke-linecap="round"/>`}</g>` +
      line(335, 150, 335, 186, see ? C.yellow : '#8db4b5', 4, '2 9') +
      text(318, 90, see ? 'Inspector sees' : 'Inspector blind', { size: 23 });
    for (let i = 0; i < 3; i++) s += db(404, 140 + i * 58, t >= 17 + i ? C.hot : C.pale, 0.95);
    for (let i = 0; i < 48; i++) {
      const on = i < n;
      s += db(452 + (i % 8) * 21, 122 + Math.floor(i / 8) * 30, on ? C.hot : C.pale, 0.4);
    }
    s += text(
      526,
      318,
      t >= 32 ? `${3 + n} of 51 open` : t >= 17 ? '3 of 51 open' : '51 databases',
      { size: 23 },
    );
    if (t >= 30 && t < 37)
      s += `<g transform="translate(${mix(404, 470, ease(t, 30, 32))} ${mix(198, 100, ease(t, 30, 32))})"><circle r="9" fill="none" stroke="${C.yellow}" stroke-width="5"/><path d="M9 0h24v9M24 0v8" stroke="${C.yellow}" stroke-width="5" fill="none"/></g>`;
    if (t >= 37 && !cut)
      for (let k = 0; k < 7; k++) {
        const q = ((t - 37) / 4 + k / 7) % 1;
        s += dot(mix(380, 110, q), 196, C.yellow, 6);
      }
    if (cut)
      s += `<path d="M146 176l36 40M182 176l-36 40" stroke="${C.yellow}" stroke-width="9" stroke-linecap="round"/>`;
    return s;
  },
} satisfies Film;
