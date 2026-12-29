// Puts the sources in each chapter's front matter into the order in which the text first cites them.
import fs from 'node:fs';

const dir = 'src/content/chapters/';
for (const file of fs.readdirSync(dir)) {
  const raw = fs.readFileSync(dir + file, 'utf8');
  const [, head, list, body] = raw.match(/^(---\n[\s\S]*?\nsources:\n)([\s\S]*?\n)(---\n[\s\S]*)$/);
  const blocks = new Map(
    list.split(/^(?= {2}- id: )/m).map((b) => [b.match(/id: (\S+)/)[1].replace(/['"]/g, ''), b]),
  );
  const cited = [...new Set([...body.matchAll(/<Cite id="([^"]+)"/g)].map((m) => m[1]))];
  for (const id of blocks.keys())
    if (!cited.includes(id)) console.log(`${file}: ${id} is never cited and stays last`);
  const rest = [...blocks.keys()].filter((id) => !cited.includes(id));
  const next = head + [...cited, ...rest].map((id) => blocks.get(id) ?? '').join('') + body;
  if (next !== raw) {
    fs.writeFileSync(dir + file, next);
    console.log(`${file}: put in order`);
  }
}
