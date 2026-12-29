import { z } from 'astro/zod';

/** One source that was opened and read. `kind` follows the sourcing rules in docs/PRD.md. */
export const source = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  publisher: z.string(),
  date: z.string().optional(),
  url: z.url(),
  accessed: z.iso.date(),
  /** Copy in a web archive, when one exists */
  archived: z.url().optional(),
  kind: z.enum(['primary', 'research', 'news', 'reference']),
});

export const chapter = z.object({
  title: z.string(),
  section: z.enum(['start', 'malware', 'technique']),
  lead: z.string(),
  /** MITRE ATT&CK technique ids, such as T1190 */
  attack: z.array(z.string().regex(/^T\d{4}(\.\d{3})?$/)).default([]),
  related: z.array(z.string()).min(1),
  /** In the order in which the text first cites them */
  sources: z.array(source).min(4),
});

/** Kinds of attack that the catalogue can be narrowed to */
export const KINDS = [
  'worm',
  'virus',
  'ransomware',
  'data-theft',
  'espionage',
  'sabotage',
  'ddos',
  'supply-chain',
  'software-flaw',
  'fraud',
] as const;

/**
 * One entry of the catalogue. In what, showed, impact and attribution, [id] cites a source,
 * and stands right after the claim. `**bold**` and links are not supported.
 */
export const incident = z.object({
  name: z.string(),
  /** ISO date, or only a year or year and month when that is all the sources give */
  date: z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/),
  dateLabel: z.string(),
  kinds: z.array(z.enum(KINDS)).min(1),
  target: z.string(),
  what: z.string(),
  showed: z.string(),
  impact: z.string(),
  attribution: z.string(),
  chapters: z.array(z.string()).min(1),
  sources: z.array(source).min(2),
});

export type Source = z.infer<typeof source>;
export type Incident = z.infer<typeof incident>;
