// Visits every source link. Fails on pages that are gone; lists sites that refuse robots, for a person to open.
import fs from 'node:fs';
import path from 'node:path';

const dirs = ['src/content/chapters', 'src/content/cases'];
const where = new Map();
for (const dir of dirs)
  for (const file of fs.readdirSync(dir))
    for (const [, url] of fs
      .readFileSync(path.join(dir, file), 'utf8')
      .matchAll(/^\s+url:\s*['"]?(https?:\/\/[^\s'"]+)/gm))
      where.set(url, [...(where.get(url) ?? []), file]);

const gone = [];
const refused = [];
const noHost = [];
const queue = [...where.keys()];
async function worker() {
  for (let url = queue.pop(); url; url = queue.pop()) {
    try {
      const r = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(20000),
        headers: { 'user-agent': 'Mozilla/5.0 (link check)' },
      });
      if (r.status === 404 || r.status === 410)
        gone.push(`${r.status} ${url}  (${where.get(url).join(', ')})`);
      else if (!r.ok) refused.push(`${r.status} ${url}`);
      await r.body?.cancel();
    } catch (e) {
      const line = `${e.cause?.code ?? e.name} ${url}`;
      (e.cause?.code === 'ENOTFOUND' ? noHost : refused).push(line);
    }
  }
}
await Promise.all(Array.from({ length: 12 }, worker));
// A host without an address is gone, unless most of them are: then this machine has no network.
(noHost.length > where.size / 2 ? refused : gone).push(...noHost);
console.log(`${where.size} links, ${gone.length} gone, ${refused.length} could not be checked`);
if (refused.length) console.log(`\nOpen these by hand:\n${refused.sort().join('\n')}`);
if (gone.length) console.log(`\nGone:\n${gone.sort().join('\n')}`);
process.exitCode = gone.length ? 1 : 0;
