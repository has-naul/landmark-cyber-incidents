// @ts-nocheck -- small hand-written parser, covered by tests/content/toy-sql.test.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * A toy database in the page. It understands only SELECT ... FROM orders WHERE a = 'x' AND/OR ...
 * The shop and its customers are made up, and nothing leaves the page.
 */
import { esc } from './draw';

const SQL: any = {
  table: 'orders',
  orders: [
    { id: 1, customer: 'Mina', item: 'Red kite', price: 18 },
    { id: 2, customer: 'Mina', item: 'Spare string', price: 4 },
    { id: 3, customer: 'Tariq', item: 'Box kite', price: 32 },
    { id: 4, customer: "O'Brien", item: 'Stunt kite', price: 45 },
    { id: 5, customer: 'Lena', item: 'Kite bag', price: 12 },
    { id: 6, customer: 'Sam', item: 'Tail ribbon', price: 3 },
  ],
  A: "SELECT item, price FROM orders WHERE customer = '",
  Z: "'",
  S: 'SELECT item, price FROM orders WHERE customer = ?',
  build(input, safe) {
    input = String(input);
    if (safe)
      return {
        text: this.S,
        spans: [{ from: 0, to: this.S.length, who: 'program' }],
        params: [input],
      };
    const a = this.A.length,
      b = a + input.length,
      text = this.A + input + this.Z;
    return {
      text,
      spans: [
        { from: 0, to: a, who: 'program' },
        { from: a, to: b, who: 'visitor' },
        { from: b, to: text.length, who: 'program' },
      ],
      params: [],
    };
  },
  tokens(t) {
    const o: any[] = [];
    let i = 0;
    const put = (type: string, j: number) => {
      o.push({ type, text: t.slice(i, j), from: i, to: j });
      i = j;
    };
    while (i < t.length) {
      const c = t[i];
      if (/\s/.test(c)) {
        i++;
        continue;
      }
      if (c === '-' && t[i + 1] === '-') {
        put('comment', t.length);
        continue;
      }
      if (c === "'") {
        let j = i + 1,
          done = false;
        while (j < t.length) {
          if (t[j] === "'") {
            if (t[j + 1] === "'") {
              j += 2;
              continue;
            }
            done = true;
            j++;
            break;
          }
          j++;
        }
        put(done ? 'text' : 'broken', j);
        continue;
      }
      let m = /^[A-Za-z_]\w*/.exec(t.slice(i));
      if (m) {
        put('word', i + m[0].length);
        continue;
      }
      m = /^\d+/.exec(t.slice(i));
      if (m) {
        put('number', i + m[0].length);
        continue;
      }
      put('sign', i + 1);
    }
    return o;
  },
  run(text, params = []) {
    try {
      const T = this.tokens(text).filter((x) => x.type !== 'comment');
      let p = 0,
        q = 0;
      const orders = this.orders;
      const fail = (m) => {
          throw Error(m);
        },
        peek = () => T[p],
        is = (w) => peek() && peek().type === 'word' && peek().text.toUpperCase() === w;
      const need = (w) => {
        if (!is(w))
          fail(`expected ${w}` + (peek() ? ` but found ${peek().text}` : ' but the query ended'));
        p++;
      };
      if (T.some((x) => x.type === 'broken')) fail('a quote was opened and never closed');
      need('SELECT');
      const cols = [];
      if (peek() && peek().text === '*') {
        cols.push('id', 'customer', 'item', 'price');
        p++;
      } else
        for (;;) {
          const c = T[p++];
          if (!c || !['id', 'customer', 'item', 'price'].includes(c.text))
            fail(`there is no column ${c ? c.text : ''}`);
          cols.push(c.text);
          if (peek() && peek().text === ',') {
            p++;
            continue;
          }
          break;
        }
      need('FROM');
      if (!is('ORDERS')) fail('there is no such table');
      p++;
      const val = () => {
        const x = T[p++];
        if (!x) fail('the query ended too early');
        if (x.type === 'text') {
          const s = x.text.slice(1, -1).replace(/''/g, "'");
          return () => s;
        }
        if (x.type === 'number') {
          const n = +x.text;
          return () => n;
        }
        if (x.text === '?') {
          if (q >= params.length) fail('a value is missing for ?');
          const v = params[q++];
          return () => v;
        }
        if (x.type === 'word' && x.text in orders[0]) return (r) => r[x.text];
        fail(`the database does not understand ${x.text}`);
      };
      const atom = () => {
        if (is('NOT')) {
          p++;
          const f = atom();
          return (r) => !f(r);
        }
        if (peek() && peek().text === '(') {
          p++;
          const f = or();
          if (!peek() || peek().text !== ')') fail('a bracket is missing');
          p++;
          return f;
        }
        const a = val();
        if (!peek() || peek().text !== '=')
          fail(
            peek()
              ? `the database does not understand ${peek().text}`
              : 'the query ended too early',
          );
        p++;
        const b = val();
        return (r) => String(a(r)) === String(b(r));
      };
      const and = () => {
        let f = atom();
        while (is('AND')) {
          p++;
          const g = f,
            h = atom();
          f = (r) => g(r) && h(r);
        }
        return f;
      };
      const or = () => {
        let f = and();
        while (is('OR')) {
          p++;
          const g = f,
            h = and();
          f = (r) => g(r) || h(r);
        }
        return f;
      };
      let w = () => true;
      if (is('WHERE')) {
        p++;
        w = or();
      }
      if (peek() && peek().text === ';') p++;
      if (p < T.length) fail(`the database does not understand ${T[p].text}`);
      const hit = orders.filter(w);
      return {
        ok: true,
        cols,
        rows: hit.map((r) => cols.map((c) => r[c])),
        full: hit,
        total: orders.length,
      };
    } catch (e) {
      return {
        ok: false,
        cols: [],
        rows: [],
        full: [],
        total: this.orders.length,
        error: e.message,
      };
    }
  },
  /* pieces of the visitor's text that the database reads as code */
  leaks(input) {
    const b = this.build(input, false),
      v = b.spans[1],
      out = [];
    if (v.from === v.to) return out;
    const tk = this.tokens(b.text),
      open = tk.find((t) => t.from === v.from - 1);
    if (open && open.to === b.text.length && open.type === 'text')
      return out; /* everything stayed inside the quotes */
    if (open && open.type === 'broken') {
      out.push([String(input).indexOf("'"), v.to - v.from]);
      return out;
    }
    const end = open ? open.to - 1 : v.from; /* the quote that closed too early */
    if (end < v.to) out.push([Math.max(end, v.from) - v.from, v.to - v.from]);
    return out;
  },
  leaked(input) {
    return this.leaks(input).length > 0;
  },
  paint(input, safe) {
    const e = esc,
      b = this.build(input, safe);
    if (safe) return e(b.text);
    const l = this.leaks(input)[0],
      s = String(input);
    return (
      e(this.A) +
      (l
        ? `<span class="q-input">${e(s.slice(0, l[0]))}</span><span class="q-leak">${e(s.slice(l[0]))}</span>`
        : `<span class="q-input">${e(s)}</span>`) +
      e(this.Z)
    );
  },
};

export interface Order {
  id: number;
  customer: string;
  item: string;
  price: number;
}
export const orders: Order[] = SQL.orders;
export function ask(input: string, separate: boolean): { rows: Order[]; error?: string } {
  const q = SQL.build(input, separate);
  const r = SQL.run(q.text, q.params);
  return { rows: r.full, error: r.error };
}
export const leaked = (input: string): boolean => SQL.leaked(input);
export const paint = (input: string, separate: boolean): string => SQL.paint(input, separate);
