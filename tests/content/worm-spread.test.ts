import { expect, it } from 'vitest';
import { spread } from '@/figures/worm-spread';

it('gives the numbers that the worm chapter states', () => {
  const s = spread(75000, 4000, 0);
  expect(s.doubling).toBeCloseTo(9.9, 1);
  expect(1 / s.rate).toBeCloseTo(14.3, 1);
  expect(s.ninety / 60).toBeCloseTo(3.2, 1);
  expect(s.at(0)).toBeCloseTo(1);
  expect(spread(75000, 4000, 60).ninety / 60).toBeCloseTo(7.5, 0);
});
