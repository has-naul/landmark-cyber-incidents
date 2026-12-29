/** The plan of the explainer. A chapter file must exist for every id. */
export type SectionId = 'start' | 'malware' | 'technique';

export interface Topic {
  id: string;
  title: string;
  line: string;
}

export const SECTIONS: { id: SectionId; title: string; intro: string; topics: Topic[] }[] = [
  {
    id: 'start',
    title: 'Start here',
    intro: 'Six short chapters with the ideas that all the others use.',
    topics: [
      {
        id: 'how-programs-run',
        title: 'How programs run',
        line: 'A program is a list of instructions, and the machine follows them one by one.',
      },
      {
        id: 'how-computers-talk',
        title: 'How computers talk',
        line: 'Computers send each other small packets of data, each with an address on it.',
      },
      {
        id: 'proving-who-you-are',
        title: 'Proving who you are',
        line: 'Passwords, codes and keys are ways to show a computer that you are you.',
      },
      {
        id: 'weakness-exploit-payload-patch',
        title: 'Weakness, exploit, payload, patch',
        line: 'Four words that every report uses: the hole, the way through it, what is carried in, and the repair.',
      },
      {
        id: 'how-an-attack-unfolds',
        title: 'How an attack unfolds',
        line: 'An attack is a chain of steps, and one broken link can stop the rest.',
      },
      {
        id: 'who-attacks-and-why',
        title: 'Who attacks and why',
        line: 'Attackers want different things, such as money, secrets or damage.',
      },
    ],
  },
  {
    id: 'malware',
    title: 'Malware families',
    intro: 'Ten kinds of harmful program, sorted by what makes each one special.',
    topics: [
      {
        id: 'virus',
        title: 'Virus',
        line: 'Attaches itself to a file and needs someone to open or carry it.',
      },
      {
        id: 'worm',
        title: 'Worm',
        line: 'Copies itself from machine to machine with no click from anyone.',
      },
      {
        id: 'trojan',
        title: 'Trojan',
        line: 'Looks like something you want, and does something you do not.',
      },
      {
        id: 'ransomware',
        title: 'Ransomware',
        line: 'Locks files and asks for money to open them.',
      },
      { id: 'rootkit', title: 'Rootkit', line: 'Hides an attacker deep inside a system.' },
      {
        id: 'botnet',
        title: 'Botnet',
        line: 'Many infected machines that wait for orders from one place.',
      },
      { id: 'spyware', title: 'Spyware', line: 'Watches what you do and sends it to someone.' },
      { id: 'wiper', title: 'Wiper', line: 'Destroys data on purpose.' },
      {
        id: 'infostealer',
        title: 'Infostealer',
        line: 'Collects saved passwords and other data, then sends them away.',
      },
      {
        id: 'fileless',
        title: 'Fileless malware',
        line: 'Runs in memory and leaves few files behind.',
      },
    ],
  },
  {
    id: 'technique',
    title: 'Attack techniques',
    intro: 'Twelve methods that attackers use, each linked to the MITRE ATT&CK map.',
    topics: [
      {
        id: 'phishing',
        title: 'Phishing and social engineering',
        line: 'Someone is tricked into clicking, paying or giving away a password.',
      },
      {
        id: 'password-attacks',
        title: 'Password attacks',
        line: 'Guessing passwords, or trying ones that leaked somewhere else.',
      },
      {
        id: 'credential-theft',
        title: 'Credential theft and MFA bypass',
        line: 'Stealing a login, or getting around the second check after the password.',
      },
      {
        id: 'sql-injection',
        title: 'SQL injection and web flaws',
        line: "A website mixes up a visitor's words with its own code.",
      },
      {
        id: 'software-flaws',
        title: 'Software flaws',
        line: 'A mistake in a program lets someone make it do something else.',
      },
      {
        id: 'zero-days',
        title: 'Zero-days',
        line: 'A flaw that is used before its maker has a repair for it.',
      },
      {
        id: 'supply-chain',
        title: 'Supply chain',
        line: 'The attack arrives inside a product or update that you trust.',
      },
      {
        id: 'ddos',
        title: 'DDoS',
        line: 'So many requests arrive at once that a service cannot answer.',
      },
      {
        id: 'lateral-movement',
        title: 'Privilege escalation and lateral movement',
        line: 'Getting more rights on one machine, then moving to the next.',
      },
      {
        id: 'living-off-the-land',
        title: 'Living off the land',
        line: 'The attacker uses tools that are already on the machine.',
      },
      {
        id: 'cloud-misconfiguration',
        title: 'Cloud misconfiguration',
        line: 'A wrong setting leaves rented computers or storage open to outsiders.',
      },
      {
        id: 'data-theft-and-extortion',
        title: 'Data theft and extortion',
        line: 'Data is copied, and the attacker threatens to publish it.',
      },
    ],
  },
];

export const ORDER = SECTIONS.flatMap((s) => s.topics.map((t) => ({ ...t, section: s.id })));
export const topic = (id: string) => {
  const t = ORDER.find((x) => x.id === id);
  if (!t) throw new Error(`There is no chapter called "${id}"`);
  return t;
};
