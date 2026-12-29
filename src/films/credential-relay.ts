import type { Film } from '@/lib/film';
import { C, cross, ease, key, line, mix, pc, person, server, text } from '@/lib/draw';

const YOU = 84;
const MID = 320;
const REAL = 556;
const ROW = 222;

/** A label that travels from a to b between two seconds and then disappears */
const parcel = (
  t: number,
  from: number,
  to: number,
  a: number,
  b: number,
  s: string,
  c: string,
) => {
  if (t < from || t > to + 0.6) return '';
  const w = s.length * 13 + 26;
  const x = Math.max(w / 2 + 6, Math.min(634 - w / 2, mix(a, b, ease(t, from, to))));
  return `<g><rect x="${x - w / 2}" y="${ROW - 24}" width="${w}" height="38" rx="8" fill="${c}"/>${text(x, ROW + 3, s, { size: 22, weight: 600, fill: C.dark })}</g>`;
};
const held = (x: number, s: string, c: string, o: number) =>
  o <= 0
    ? ''
    : `<g opacity="${o}"><rect x="${x}" y="300" width="186" height="42" rx="8" fill="${c}"/>${text(x + 93, 329, s, { size: 22, weight: 600, fill: C.dark })}</g>`;

export default {
  len: 54,
  poster: 22,
  alt: 'Animated picture of a false sign-in page that stands between a person and the real site. It passes on a password and a code and copies the cookie. With a security key it gets nothing.',
  cues: [
    [
      0,
      'You followed a link from a message. The page looks right, but it belongs to the attacker.',
    ],
    [5, 'You type your password. The false page passes it to the real site at once.'],
    [11, 'The real site asks for a code, and the false page asks you. The code goes the same way.'],
    [
      18,
      'Both were correct, so the real site opens a session. It sends back a cookie, and the attacker keeps a copy.',
    ],
    [
      25,
      'The code is soon worthless. The cookie is not. With it the attacker is signed in as you, without any question.',
    ],
    [
      32,
      'Now the same page, but you sign in with a security key. The password may still be copied.',
    ],
    [
      38,
      'The real site sends a challenge. Your browser looks for a key that belongs to the address in front of it.',
    ],
    [
      45,
      'There is no key for the false address, so nothing is signed. The attacker has nothing to pass on.',
    ],
  ],
  draw(t: number) {
    const second = t >= 32;
    let s =
      text(YOU, 34, 'You', { size: 23, weight: 600 }) +
      text(MID, 34, 'False page', { size: 23, weight: 600, fill: C.hot }) +
      text(REAL, 34, 'Real site', { size: 23, weight: 600 }) +
      line(YOU + 60, 110, MID - 52, 110) +
      line(MID + 52, 110, REAL - 52, 110) +
      person(YOU - 34, 116, C.pale, 0.9) +
      pc(YOU + 24, 112, C.pale, '', 0.72) +
      server(MID, 110, C.hot) +
      server(REAL, 110, C.pale) +
      text(MID, 188, 'kite-login.example', { size: 22, fill: C.soft }) +
      text(REAL - 4, 188, 'kite.example', { size: 22, fill: C.soft });
    s += text(20, 284, 'What the attacker holds', { size: 22, anchor: 'start', fill: C.soft });
    s += `<rect x="12" y="292" width="616" height="58" rx="10" fill="none" stroke="${C.line}" stroke-width="3"/>`;
    if (!second) {
      s +=
        parcel(t, 6, 7.8, YOU, MID, 'password', C.white) +
        parcel(t, 8.6, 10.2, MID, REAL, 'password', C.hot) +
        parcel(t, 11.4, 12.6, REAL, MID, 'code?', C.white) +
        parcel(t, 13.2, 14.2, MID, YOU, 'code?', C.white) +
        parcel(t, 14.9, 16, YOU, MID, '417 209', C.white) +
        parcel(t, 16.6, 17.6, MID, REAL, '417 209', C.hot) +
        parcel(t, 18.8, 21, REAL, MID, 'cookie', C.white) +
        parcel(t, 26.5, 29, MID, REAL, 'cookie', C.hot);
      s +=
        held(24, 'password', C.hot, ease(t, 7.8, 8.4)) +
        held(
          227,
          t < 25.5 ? '417 209' : 'code: too old',
          t < 25.5 ? C.hot : C.line,
          ease(t, 16, 16.5),
        ) +
        held(430, 'cookie', C.hot, ease(t, 21, 21.6));
      if (t >= 29.6)
        s += text(REAL - 6, ROW + 3, 'Signed in', { size: 23, weight: 600, fill: C.hot });
    } else {
      s +=
        parcel(t, 33, 34.6, YOU, MID, 'password', C.white) +
        parcel(t, 35.2, 36.6, MID, REAL, 'password', C.hot) +
        parcel(t, 38.4, 39.8, REAL, MID, 'challenge', C.white) +
        parcel(t, 40.4, 41.8, MID, YOU, 'challenge', C.white) +
        held(24, 'password', C.hot, ease(t, 34.6, 35.2));
      if (t >= 42.6)
        s +=
          key(28, ROW - 4, C.yellow, 1.1) +
          text(76, ROW + 3, 'Key for kite.example only', {
            size: 22,
            anchor: 'start',
            fill: C.yellow,
          });
      if (t >= 46)
        s +=
          `<g opacity="${ease(t, 46, 46.6)}">${cross((YOU + MID) / 2 + 24, 110)}</g>` +
          text(430, 329, 'no code, no cookie', {
            size: 22,
            weight: 600,
            fill: C.yellow,
            opacity: ease(t, 47, 48),
          });
    }
    return s;
  },
} satisfies Film;
