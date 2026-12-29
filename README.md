# How cyber attacks work

A website that explains how cyber attacks are built, why they work and what stops them. It has two parts that link to each other:

- **28 chapters** on the basic ideas, the families of malware and the techniques of attackers. They are written for people who are comfortable with technology, and for programmers who want to see the mechanism in code.
- **A history of 33 major attacks** from 1988 to 2024. Each entry says what happened, what it showed and who is held responsible, with sources.

Claims about real events carry a numbered link to a source that was opened and read. The site was made with the help of AI. Automated tests check its form, and separate AI reviewers compared its claims with the opened sources. Mistakes are still possible, and [corrections are welcome](CONTRIBUTING.md).

## Contents

- [Run it](#run-it)
- [What is where](#what-is-where)
- [How it is tested](#how-it-is-tested)
- [Add a chapter](#add-a-chapter)
- [Add a case](#add-a-case)
- [Publishing](#publishing)
- [Documents](#documents)
- [Licence](#licence)

## Run it

You need Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Then open <http://localhost:4321/landmark-cyber-incidents/>.

## What is where

| Path                                           | Holds                                                                          |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `src/content/chapters/`                        | One MDX file for each chapter, with its sources at the top                     |
| `src/content/cases/`                           | One YAML file for each attack in the history                                   |
| `src/figures/`, `src/films/`                   | Interactive figures and short silent films                                     |
| `src/lib/topics.ts`                            | The list of chapters and their order                                           |
| `src/lib/schema.ts`                            | The fields of chapters, cases and sources                                      |
| `src/lib/cases.ts`                             | The periods of the history and their introductions                             |
| `src/pages/`, `src/components/`, `src/styles/` | Pages, building blocks and styles                                              |
| `tests/content/`                               | Tests of the text: length, sources, citations, language                        |
| `tests/e2e/`                                   | Tests in a browser: links, accessibility, keyboard, phone width, no JavaScript |
| `docs/`                                        | Requirements, writing guide and way of working                                 |

The site is built with [Astro](https://astro.build) and TypeScript into plain files. It has no server, no cookies and no trackers.

## How it is tested

```sh
npx playwright install chromium   # once
npm run verify
```

`npm run verify` checks formatting, lint, types and content, then builds the site and tests it in a browser. The same command runs on GitHub for every pull request. Each test names the requirement in [docs/PRD.md](docs/PRD.md) that it checks. `npm run test:links` visits every source link and runs weekly on GitHub.

Tests cannot tell whether a source really says what a sentence claims. That takes a reader who opens the source.

## Add a chapter

1. Read [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) and one existing chapter, such as `src/content/chapters/worm.mdx`.
2. Add the id, title and one-line description to `src/lib/topics.ts`. The place in that list decides the order.
3. Write `src/content/chapters/<id>.mdx`. The homepage, the menu and the previous and next links follow from the list.
4. Run `npx vitest run -t "<id>"`, then `npm run verify`.

The tests hold the number of chapters at 28, as planned in `docs/PRD.md`. To change the plan, change that document and the test first.

## Add a case

1. Copy a file in `src/content/cases/`. Its name, such as `wannacry.yaml`, becomes the address `/attacks/#wannacry`.
2. Fill in the fields of `incident` in `src/lib/schema.ts`. Put the dates in quotes. In the texts, `[id]` directly after a claim cites the source with that id.
3. List the chapters that explain the case. Those chapters then link back to it by themselves.
4. If the case changes what the introduction of its period says, adjust it in `src/lib/cases.ts`.
5. Add the id to the list in `tests/content/cases.test.ts` and in `docs/PRD.md`, and change the number 33 in the tests.

## Publishing

`main` is published to GitHub Pages after its checks have passed, once the settings in [docs/WORKFLOW.md](docs/WORKFLOW.md) are made. Until then nothing is published.

## Documents

- [docs/PRD.md](docs/PRD.md): the requirements, and how each one is checked
- [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md): how chapters are written, sourced and illustrated
- [docs/WORKFLOW.md](docs/WORKFLOW.md): branches, checks and GitHub settings
- [CHANGELOG.md](CHANGELOG.md): what changed, including corrected facts

## Licence

The owner has not chosen a licence yet. Until that happens, all rights are reserved: you may read the code and the texts, but there is no permission to reuse them.
