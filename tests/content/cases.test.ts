import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { incident } from '@/lib/schema';
import { ORDER } from '@/lib/topics';
import { averageSentence, files, host, read } from './helpers';

const LANDMARKS =
  'morris-worm melissa iloveyou sql-slammer estonia conficker operation-aurora stuxnet diginotar shamoon snowden target heartbleed sony-pictures opm ukraine-power-grid bangladesh-bank dnc mirai-dyn pegasus shadow-brokers wannacry notpetya equifax triton solarwinds colonial-pipeline log4shell viasat moveit volt-typhoon change-healthcare xz-utils'.split(
    ' ',
  );
const ids = ORDER.map((t) => t.id);
const all: string[] = files('src/content/cases');

it('A1: has the 33 landmark incidents and no others', () => {
  expect(LANDMARKS).toHaveLength(33);
  expect(all.sort()).toEqual(LANDMARKS.map((x) => `${x}.yaml`).sort());
});

describe.each(all)('%s', (file: string) => {
  const raw = read(`src/content/cases/${file}`);
  const data = parse(raw);
  it('A2: is complete', () => expect(incident.safeParse(data).error).toBeUndefined());
  it('A2: has two sources from different publishers, none of them Wikipedia', () => {
    expect(
      new Set(data.sources.map((s: { publisher: string }) => s.publisher)).size,
    ).toBeGreaterThanOrEqual(2);
    for (const s of data.sources) expect(host(s.url)).not.toMatch(/wikipedia|wikimedia/);
  });
  it('T1: says in every text which source it rests on', () => {
    const known = data.sources.map((s: { id: string }) => s.id);
    const used = new Set<string>();
    for (const field of ['what', 'impact', 'attribution']) {
      const refs = [...data[field].matchAll(/\[([a-z0-9-]+)\]/g)].map((m) => m[1]);
      expect(refs.length, field).toBeGreaterThan(0);
      for (const r of refs) {
        expect(known, `${field} cites ${r}`).toContain(r);
        used.add(r);
      }
    }
    for (const m of data.showed.matchAll(/\[([a-z0-9-]+)\]/g)) used.add(m[1]);
    expect([...used].sort()).toEqual([...known].sort());
  });
  it('A4: links to chapters that exist', () => {
    for (const c of data.chapters) expect(ids).toContain(c);
  });
  it('L1, L2: is short and plain', () => {
    const text = [data.what, data.showed, data.impact, data.attribution]
      .join('\n\n')
      .replace(/\[[a-z0-9-]+\]/g, '');
    expect(text).not.toMatch(/—| – |!|[“”‘’]/);
    expect(averageSentence(text)).toBeLessThanOrEqual(20);
    const n = text.split(/\s+/).length;
    expect(n).toBeGreaterThanOrEqual(90);
    expect(n).toBeLessThanOrEqual(240);
  });
});
