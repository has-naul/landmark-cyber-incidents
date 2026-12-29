import { describe, expect, it } from 'vitest';
import { ORDER } from '@/lib/topics';
import { chapter } from '@/lib/schema';
import { averageSentence, chapterFile, exists, files, host, words } from './helpers';

const ids = ORDER.map((t) => t.id);

it('C1: exactly the 28 planned chapters exist', () => {
  expect(ids).toHaveLength(28);
  expect(files('src/content/chapters').sort()).toEqual(ids.map((id) => `${id}.mdx`).sort());
});

describe.each(ORDER.filter((t) => exists(`src/content/chapters/${t.id}.mdx`)))(
  '$id',
  ({ id, section }) => {
    const { data, body, prose } = chapterFile(id);
    const cited = [...body.matchAll(/<Cite id="([^"]+)"/g)].map((m) => m[1]);
    const figures = [...body.matchAll(/<Stage[^>]*?figure="([^"]+)"/g)].map((m) => m[1]);
    const films = [...body.matchAll(/<Film[^>]*?film="([^"]+)"/g)].map((m) => m[1]);
    const notes = [...body.matchAll(/<Note term="([^"]+)"/g)].map((m) => m[1].toLowerCase());

    it('has valid front matter in the right section', () => {
      expect(chapter.safeParse(data).error).toBeUndefined();
      expect(data.section).toBe(section);
    });
    it('C2: is a long read', () => {
      const n = words(prose);
      expect(n).toBeGreaterThanOrEqual(1000);
      expect(n).toBeLessThanOrEqual(2000);
      const heads = body.match(/^## /gm)!.length;
      expect(heads).toBeGreaterThanOrEqual(5);
      expect(heads).toBeLessThanOrEqual(9);
    });
    it('C3: has a figure or film, and every one exists', () => {
      const own = [...body.matchAll(/^import \w+ from '@\/(components\/figures\/[^']+)'/gm)].map(
        (m) => m[1],
      );
      expect(figures.length + films.length + own.length).toBeGreaterThan(0);
      for (const f of figures) expect(exists(`src/figures/${f}.ts`), f).toBe(true);
      for (const f of films) expect(exists(`src/films/${f}.ts`), f).toBe(true);
      for (const f of own) expect(exists(`src/${f}`), f).toBe(true);
    });
    it('P2: every live figure has words for readers without JavaScript', () => {
      for (const [, inside] of body.matchAll(
        /<Stage[^>]*?figure="[^"]+"[^>]*>([\s\S]*?)<\/Stage>/g,
      ))
        expect(words(inside)).toBeGreaterThan(12);
    });
    it('C5: shows code', () => expect(body).toMatch(/<CodeBlock caption="[^"]+">\s*\n\n```\w+/));
    it('C6: explains terms in at least three notes, each once', () => {
      expect(notes.length).toBeGreaterThanOrEqual(3);
      expect(new Set(notes).size).toBe(notes.length);
    });
    it('C7: names ATT&CK techniques', () => {
      if (section !== 'start') expect(data.attack.length).toBeGreaterThan(0);
    });
    it('T1: cites every listed source, in the order of the list', () => {
      expect([...new Set(cited)]).toEqual(data.sources.map((s: { id: string }) => s.id));
    });
    it('T5: has at least four sources from at least three sites', () => {
      expect(data.sources.length).toBeGreaterThanOrEqual(4);
      expect(
        new Set(data.sources.map((s: { url: string }) => host(s.url))).size,
      ).toBeGreaterThanOrEqual(3);
    });
    it('T3: cites no Wikipedia, and links out only through citations', () => {
      for (const s of data.sources) expect(host(s.url)).not.toMatch(/wikipedia|wikimedia|wikiwand/);
      expect(body.replace(/```[\s\S]*?```/g, '')).not.toMatch(/\]\(https?:|href="https?:/);
    });
    it('links to related chapters that exist, and not to itself', () => {
      const linked = [...data.related, ...[...body.matchAll(/<Ch id="([^"]+)"/g)].map((m) => m[1])];
      for (const r of linked) expect(ids).toContain(r);
      expect(linked).not.toContain(id);
    });
    it('L1: keeps sentences short', () => expect(averageSentence(prose)).toBeLessThanOrEqual(20));
    it('L2: has no em-dashes, exclamation marks, curly quotes or emoji', () => {
      const text = `${data.title} ${data.lead} ${body
        .replace(/```[\s\S]*?```/g, '')
        .replace(/`[^`]*`/g, '')
        .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')}`;
      expect(
        text.match(/.{0,30}(—| – |!|[“”‘’]|\p{Extended_Pictographic}).{0,20}/gu) ?? [],
      ).toEqual([]);
    });
  },
);
