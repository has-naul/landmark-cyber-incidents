import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';

const root = path.resolve(import.meta.dirname, '../..');
const at = (p: string) => path.join(root, p);
export const exists = (p: string) => fs.existsSync(at(p));
export const files = (dir: string) => (exists(dir) ? fs.readdirSync(at(dir)) : []);
export const read = (p: string) => fs.readFileSync(at(p), 'utf8');

export function chapterFile(id: string) {
  const raw = read(`src/content/chapters/${id}.mdx`);
  const [, front, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)!;
  return { data: parse(front), body, prose: prose(body) };
}

/** What a reader reads: no code, tags, tables' markup, imports or link targets */
export function prose(body: string) {
  return body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^import .*$/gm, ' ')
    .replace(/^\|.*$/gm, ' ')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
    .replace(/<Cite [^>]*>/g, '')
    .replace(/<Note term="([^"]*)">([\s\S]*?)<\/Note>/g, '$1')
    .replace(/<Stage[\s\S]*?<\/Stage>/g, ' ')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/&[a-z]+;/g, ' ');
}
export const words = (s: string) => s.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length;
export function averageSentence(s: string) {
  const paragraphs = s.split(/\n\s*\n/).filter((p) => !p.trim().startsWith('#') && words(p) > 8);
  const sentences = paragraphs.flatMap((p) => p.split(/[.?:](?=\s|$)/)).filter((x) => words(x) > 1);
  return sentences.reduce((n, x) => n + words(x), 0) / sentences.length;
}
export const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');
