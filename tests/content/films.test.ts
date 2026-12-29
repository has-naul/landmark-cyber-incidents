import { describe, expect, it } from 'vitest';
import type { Film } from '@/lib/film';

const films = import.meta.glob<{ default: Film }>('../../src/films/*.ts', { eager: true });

describe.each(Object.entries(films))('%s', (_, { default: f }) => {
  it('P5: lasts under 60 seconds', () => {
    expect(f.len).toBeLessThan(60);
    expect(f.poster).toBeLessThanOrEqual(f.len);
  });
  it('has sentences in order, from the first second', () => {
    expect(f.cues[0][0]).toBe(0);
    expect(f.cues.length).toBeGreaterThanOrEqual(4);
    f.cues.slice(1).forEach(([t], i) => expect(t - f.cues[i][0]).toBeGreaterThanOrEqual(3));
    expect(f.len - f.cues.at(-1)![0]).toBeGreaterThanOrEqual(3);
  });
  it('gives time to read each sentence', () => {
    f.cues.forEach(([t, s], i) => {
      const time = (f.cues[i + 1]?.[0] ?? f.len) - t;
      expect(s.split(' ').length / time, s).toBeLessThanOrEqual(5.5);
    });
  });
  it('draws the same picture for the same second, without broken numbers', () => {
    for (let t = 0; t <= f.len; t += 0.5) {
      const a = f.draw(t);
      expect(a).toBe(f.draw(t));
      expect(a).not.toMatch(/NaN|undefined|Infinity/);
    }
  });
  it('P4: has text that can be read on a phone', () => {
    for (let t = 0; t <= f.len; t += 1)
      for (const [, size] of f.draw(t).matchAll(/font-size="([\d.]+)"/g))
        expect(Number(size)).toBeGreaterThanOrEqual(21);
  });
  it('L2: follows the language rules', () => {
    expect(`${f.alt} ${f.cues.map((c) => c[1]).join(' ')}`).not.toMatch(/—| – |!|[“”‘’]/);
  });
});
