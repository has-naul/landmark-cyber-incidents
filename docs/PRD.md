# Requirements: How cyber attacks work

Version 1, 29 December 2026. This is the document that the build and the tests follow. Each requirement has a number, and each test names the number that it checks.

## 1. Goal

A public website that lets a curious person read real reports about cyber attacks and understand them. It has two parts that lead into each other:

1. **An explainer** of 28 chapters: the basic ideas, the families of malware, and the techniques that attackers use.
2. **A history**: a catalogue of the major cyber attacks from 1988 onwards. Each entry says what happened, what it showed, and which chapters explain it, with sources.

Full case studies follow later and build on both. The project is also a portfolio piece, so the way it is made has to stand up to a close look: sources, tests and repository included.

### What success looks like

- A tech-savvy reader who does not program can finish any chapter and retell how the attack works.
- An experienced programmer finds the mechanism, in code, in the same chapter.
- Any fact can be checked in one click.

### Not in this version

Full case studies, accounts, comments, search over the full text, translations, analytics.

## 2. Readers

| Reader     | Knows                                                        | Needs                                                    |
| ---------- | ------------------------------------------------------------ | -------------------------------------------------------- |
| Newcomer   | Uses technology well, has not programmed or studied security | Plain words, terms explained in the margin, real stories |
| Programmer | Code, not security                                           | Exact mechanism, code, protocol details, ATT&CK codes    |

## 3. Requirements

### Chapters

- **C1** All 28 chapters listed in `src/lib/topics.ts` exist: 6 to start, 10 malware families, 12 techniques.
- **C2** A chapter is a long read of 1,000 to 2,000 words in continuous prose. It does not cut the subject into tiny steps, set quizzes, or tell the reader to click to go on.
- **C3** Where text is enough, there is only text. Where a reader would have to calculate, compare dates or numbers, follow an order of events, or look something up, the chapter gives a figure, film, table or reference. Each chapter has at least one figure or film.
- **C4** Every chapter tells at least one real incident with a date, and says what it showed.
- **C5** Every chapter shows the mechanism to programmers in at least one code block: harmless, made up or simulated.
- **C6** Technical words are explained in a margin note where they first appear. At least three notes per chapter.
- **C7** Malware and technique chapters name the matching MITRE ATT&CK techniques.
- **C8** Chapters end with what a defender can do and what to take along, then related chapters, then sources.

### Truth

- **T1** Every date, number, name and claim about a real event has its own citation right after it.
- **T2** Every cited source was opened for this project, and the passage behind the claim was read. Long documents were often read only in part. Its link and the day it was opened are recorded. Sources that cannot be opened are not cited.
- **T3** Wikipedia is never cited. No reference, quote or figure is invented.
- **T4** Attribution says who made the claim and how sure they were. Where sources disagree, both are given.
- **T5** Every chapter has at least four sources, and the central claims about its main incident have two independent ones.
- **T6** The site says that it was made with AI help, and how it was checked.

### Safety

- **S1** No working malware, exploit code, or network attack code, no real targets, and no advice on avoiding detection. Figures are simulations inside the page.
- **S2** Nothing that a visitor types leaves the page.

### Catalogue of major attacks

- **A1** The page `/attacks/` lists the 33 landmark incidents named in section 5, in order of time, grouped into short eras with an introduction to each.
- **A2** Each entry has: name, date, kind, target, what happened, what it showed, impact, attribution, links to chapters, and at least two sources from different publishers.
- **A3** The reader can narrow the list by kind of attack and by typing a word. Without JavaScript the whole list is there.
- **A4** Each entry has its own address, so that chapters can link to it. Chapters list the incidents that belong to them.

### Site

- **P1** The homepage says what this is, for whom and where to begin, and leads to all 28 chapters and to the catalogue.
- **P2** Everything can be read without JavaScript. Films have a text version, and figures have a sentence with the same point.
- **P3** WCAG 2.2 AA: no axe violations, everything works by keyboard, visible focus, reduced motion respected.
- **P4** Works from 360 pixels wide with no sideways scrolling. Light and dark.
- **P5** Films are silent, under 60 seconds, and never start by themselves.
- **P6** No trackers, no cookies, and no requests to other sites. Fonts come from the site itself.
- **P7** Every chapter prints well, with notes and sources. This serves as the document version.
- **P8** No broken links inside the site.

### Language

- **L1** Plain English. Short sentences, on average 20 words or fewer. "You" for the reader.
- **L2** No hype, slogans, exclamation marks, emoji or em-dashes. British spelling.

### Engineering

- **E1** Astro and TypeScript, content in MDX and YAML checked by schemas, no server.
- **E2** Formatting, lint, type check, content tests, build and browser tests run on every pull request.
- **E3** `main` is always publishable, and publishing is automatic.
- **E4** A newcomer to the repository can run it from the README in two commands.

## 4. How it is checked

| Requirements                                                                         | Checked by                                          |
| ------------------------------------------------------------------------------------ | --------------------------------------------------- |
| C1, C2 (length), C3 (presence), C5 to C7, T3, T5 (number of sources), A1, A2, L1, L2 | `tests/content/`                                    |
| S2, A3, A4, P1 to P6, P8                                                             | `tests/e2e/`                                        |
| C2 (tone), C4, C8, T1, T2, T4, T5 (independence), S1, P7                             | A reader with fresh eyes, against the opened source |
| E1 to E4                                                                             | Continuous integration and review                   |

The work has separate roles. One role owns this document and writes the tests. Builders write pages and may not change the tests. Testers, who have not seen the building, check the result against this document and the sources. Then the first role checks the whole.

## 5. The 33 landmark incidents

Morris Worm 1988, Melissa 1999, ILOVEYOU 2000, SQL Slammer 2003, Estonia 2007, Conficker 2008, Operation Aurora 2009, Stuxnet 2010, DigiNotar 2011, Shamoon 2012, Snowden disclosures 2013, Target 2013, Heartbleed 2014, Sony Pictures 2014, US Office of Personnel Management 2015, Ukraine power grid 2015, Bangladesh Bank 2016, Democratic National Committee 2016, Mirai and Dyn 2016, Pegasus 2016, Shadow Brokers 2016, WannaCry 2017, NotPetya 2017, Equifax 2017, Triton 2017, SolarWinds 2020, Colonial Pipeline 2021, Log4Shell 2021, Viasat 2022, MOVEit 2023, Volt Typhoon 2023, Change Healthcare 2024, XZ Utils 2024.

The owner's longer list has 119 candidates. The other 86 are not on the site, because they have not been checked.

## 6. Open decisions for the owner

- Licence. Until one is chosen, all rights are reserved.
- Public or private repository, and with it where the site is published.
- Whether government reports, court papers and company filings may be used as sources. This version uses them.
- Archived copies of sources. The format has a field for them, but none have been saved yet.
