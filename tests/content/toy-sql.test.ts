import { expect, it } from 'vitest';
import { ask, leaked, orders } from '@/lib/toy-sql';

it('joined: an ordinary name returns that customer', () =>
  expect(ask('Mina', false).rows).toHaveLength(2));
it("joined: O'Brien breaks the query", () => expect(ask("O'Brien", false).error).toBeTruthy());
it('joined: the textbook input returns every row', () => {
  expect(ask("Mina' OR '1'='1", false).rows).toHaveLength(orders.length);
  expect(leaked("Mina' OR '1'='1")).toBe(true);
});
it("separate: O'Brien is only a name", () => expect(ask("O'Brien", true).rows).toHaveLength(1));
it('separate: the textbook input finds nobody', () =>
  expect(ask("Mina' OR '1'='1", true).rows).toHaveLength(0));
