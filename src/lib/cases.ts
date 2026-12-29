import { getCollection, type CollectionEntry } from 'astro:content';
import { link } from './paths';
import type { KINDS } from './schema';

export type Case = CollectionEntry<'cases'>;
export type Kind = (typeof KINDS)[number];

export const KIND_LABEL: Record<Kind, string> = {
  worm: 'Worm',
  virus: 'Virus',
  ransomware: 'Ransomware',
  'data-theft': 'Data theft',
  espionage: 'Espionage',
  sabotage: 'Sabotage',
  ddos: 'DDoS',
  'supply-chain': 'Supply chain',
  'software-flaw': 'Software flaw',
  fraud: 'Fraud',
};

/** "Worm, software flaw" */
export const kindsText = (kinds: Kind[]) =>
  kinds.map((k, i) => (i && k !== 'ddos' ? KIND_LABEL[k].toLowerCase() : KIND_LABEL[k])).join(', ');

const byDate = (a: Case, b: Case) =>
  a.data.date < b.data.date ? -1 : a.data.date > b.data.date ? 1 : a.id < b.id ? -1 : 1;

/** All entries of the catalogue in order of time. Empty while no case files exist. */
export const cases = async () => ((await getCollection('cases')) ?? []).sort(byDate);
export const caseLink = (id: string) => link(`attacks/#${id}`);

/** Eras of the history page. An entry belongs to the last era that began before it. */
export const ERAS: { id: string; from: number; years: string; title: string; intro: string }[] = [
  {
    id: 'copies',
    from: 0,
    years: '1988 to 2003',
    title: 'Programs that copy themselves',
    intro:
      'The first four entries are all programs that made copies of themselves. Two of them travelled by mail and needed a person to open an attachment. The other two found their next machine without help. Much of the harm came from the number of copies and the speed with which they spread.',
  },
  {
    id: 'states',
    from: 2004,
    years: '2007 to 2012',
    title: 'Countries and industries as targets',
    intro:
      'In these years the list moves from random victims to chosen ones: the websites of a country, Google and other large companies, a uranium enrichment plant, an issuer of security certificates and an oil producer. Several of these attacks were blamed on governments. Who says so, and how sure they were, differs from case to case. Conficker is the exception, a worm in the older manner.',
  },
  {
    id: 'records',
    from: 2013,
    years: '2013 to 2015',
    title: 'Secrets and records in bulk',
    intro:
      'Five of these six entries are about information that got out of the place where it was kept: secret documents, payment cards, the memory of web servers, company mail and personnel files. The ways out differ, from an insider to a mistake in shared software. The sixth is of another kind. In Ukraine, attackers switched off electricity from a distance.',
  },
  {
    id: 'tools',
    from: 2016,
    years: '2016 and 2017',
    title: 'Leaked tools and wide damage',
    intro:
      'Nine entries fall into two years. Attack tools that had been kept secret were published, and the flaw behind one of them was soon used by both WannaCry and NotPetya. Other entries concern the payments of a central bank, a political party, phones, household devices, the credit records of about 147 million people and the safety system of an industrial plant.',
  },
  {
    id: 'suppliers',
    from: 2018,
    years: '2020 to 2024',
    title: 'Shared software and essential services',
    intro:
      'Four of these eight entries concern software that many organisations had in common, so that one weak point could open a way to many of them at once. The others touch services that people rely on every day, such as fuel, satellite internet and payments in health care. The last entry was found before the altered software had spread widely.',
  },
];
export const eraOf = (c: Case) => ERAS.findLast((e) => Number(c.data.date.slice(0, 4)) >= e.from)!;
