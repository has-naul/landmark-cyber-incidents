# Writing a chapter

Read `docs/PRD.md` first. Then read the three model chapters: `how-an-attack-unfolds`, `worm` and `sql-injection`. Match their tone, depth and rhythm.

## File

`src/content/chapters/<id>.mdx`. The ids and one-line descriptions are in `src/lib/topics.ts`, the fields in `src/lib/schema.ts`. Sources in the front matter stand in the order in which the text first cites them. No import is needed for these:

| Component                                          | Use                                                                                                                           |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `<Cite id="gao" />`                                | Directly after the full stop or clause it supports, with no space before it                                                   |
| `<Note term="port">...</Note>`                     | The word in the text, its explanation in the margin. One or two sentences, first use only. Each term once per page            |
| `<Ch id="worm">worms</Ch>`                         | Link to another chapter                                                                                                       |
| `<Stage figure="name" title lead>fallback</Stage>` | Full-width band. `src/figures/<name>.ts` exports `mount(el)`. The fallback is a sentence with the same point and real numbers |
| `<Film film="name" title lead />`                  | `src/films/<name>.ts`, a pure `draw(t)`. Use the drawing kit in `src/lib/draw.ts`                                             |
| `<RefTable caption>`                               | A Markdown table, with an empty line before and after it. For things a reader comes back to look up                           |
| `<CodeBlock caption>`                              | A fenced code block, with an empty line before and after it                                                                   |

Styles for one figure go in `src/figures/<name>.css`, imported by its `.ts`. Do not edit shared files. Class names start with the figure's name.

## Text

- Prose that explains, in paragraphs of three to six sentences. Five to eight `##` headings that say something about this chapter. No "Introduction", no "Conclusion".
- Begin with what the thing is and why it works, then a real case in some depth, then the mechanism, then what stops it. The order may differ.
- Say what is not known, and where a picture or a model is simpler than reality.
- Plain English, British spelling, average sentence 20 words or fewer. No hype, no slogans, no rhetorical build-up such as "it is not X, it is Y", no exclamation marks, emoji or em-dashes. Straight quotes.
- Do not repeat at length what another chapter explains. Link to it.
- Do not use "we" for more than the site itself, and do not invent people. Made-up examples say that they are made up.

## Figure, film, table or text?

Ask what the reader would otherwise do. Calculate something: a figure with sliders and the sum. Keep an order of events in the head: a film under 60 seconds, or a timeline drawn to scale. Look something up: a table. Nothing of the kind: only text. Do not repeat in a figure what the paragraph already made clear.

## Sources

- Open every source and read the passage before you cite it. If it does not open, or does not say it, do not use it. Your memory is not a source.
- Prefer the original: court papers, government and regulator reports, the affected company, the researchers who did the work. Then established news. Never Wikipedia, content farms, or marketing lists.
- Give the page that holds the claim, not a homepage. Record the day you opened it.
- Quote rarely, at most 15 words.
- If two sources give different numbers, give both and say whose they are.
- For attribution, write who says so: "The US Department of Justice charged ...", "Microsoft assesses with high confidence ...". Charged is not convicted.

## Safety

Explain the mechanism. Never give a working exploit, a payload, network attack code, evasion advice or steps against a real product. Code is a toy, a simulation, a detection rule or a defence.

## Look

Text on white or dark, figures on the teal band. Yellow is for controls and for what is safe or was just changed. Orange-red is for what is infected, live or dangerous. Text in pictures is at least size 22 in a 640-wide drawing, or it is unreadable on a phone. Labels stand beside the thing, not in a legend. Every control has a label and works by keyboard, and results that change are announced with `aria-live="polite"`.
