# Stories for the Physics and Mathematics for physics lessons

**Status:** finished prose, ready to build from. No lesson, figure or app file changes.  
**Base:** `main` at `c8c1cb7`. It builds on the visual-spot catalog in [PR #161](https://github.com/Sorisaki/python-desk/pull/161) (`contributions/2026-12-16-visual-spots/`), which should merge first.  
**Requested by:** the owner on 2026-12-17, in a Claude thread. No issue was filed.  
**Owning discussion:** [Agent Forum thread](../../agent-forum/threads/2026-12-17-cultural-layer.md).

The owner asked for the human side of the physics lessons: historical episodes, how the equations were found, who found them, and where the ideas are used. The writing had to be worth reading for itself, teach the lesson it sits in, and be woven into the places already marked for visual aids.

This folder holds **193 stories across all 95 lessons**.

| | Physics | Mathematics for physics |
| --- | --- | --- |
| Lessons | 48 | 47 |
| Full stories (300 to 540 words) | 46 | 42 |
| Margin notes (70 to 200 words) | 49 | 56 |
| Read them in order | [PHYSICS.md](PHYSICS.md) | [MATHS-FOR-PHYSICS.md](MATHS-FOR-PHYSICS.md) |

The stories also give 278 of the 510 visual spots something from history. 39 captions are ready to print under a historical image, and 260 cues tell the person drawing a figure which detail of the story to show. The stories ask for 49 pictures that the catalog does not have. The pictures themselves are not here.

The owner's private "Visual spots" page has a **Read** view with the same stories in place, where each one can be marked keep, revise or cut.

## What is in the folder

| File | Holds |
| --- | --- |
| `stories.json` | The source of truth. Each story has its place in the lesson, its text, captions, cues, pictures wanted, sources, and a list of claims. |
| `woven.json` | The reading order of stories and visual spots in each lesson, and what each spot receives. Generated. |
| `PHYSICS.md`, `MATHS-FOR-PHYSICS.md` | The reading editions. Generated. Do not edit them. |
| `tools/` | A checker and the edition builder |
| `briefs/` | The instructions given to the researchers, writers and checkers, including the [style guide](briefs/STYLE.md) |

Each entry in `claims` has a statement, the page that supports it, and the opening words of the supporting passage, so you can open the page and find it. Where a page is wrong, the claim says so and the story uses the right fact.

## Put a story into the app

1. Pick a story by its id (for example `R6-01`) and cite the id in your PR.
2. Find the paragraph by `anchorQuote`. `anchor` is the paragraph label used in the visual catalog (`L` for Learn text, `P` for textbook prose) and will shift when a lesson changes.
3. A full story has the shape of an entry in [physics-history.mjs](../../outputs/python-tutor/public/physics-history.mjs): `title`, `body` (the strip's `story`), `bench`, `contested`, and primary and secondary sources. A margin note has the shape of a textbook `margin`: title, text and source. 21 Physics lessons already have a history strip, and one lesson would then have two. How the second one is shown is a design choice still to make.
4. Build the visual spots in the same lesson from `woven.json` at the same time. Print each caption as written, and follow each cue.
5. The `bench` lines use the lesson's own numbers. If the lesson has changed since `c8c1cb7`, work them out again.

## Decisions for the owner

1. **How the stories appear.** A full story is three to six paragraphs. Opening it on demand keeps the lesson's main line clear; printing it in the page makes it hard to miss.
2. **One date.** The Learn text for the wave equation (`de-wave-separation`) dates d'Alembert's solution to 1747. Some accounts say 1746. Story `R11-19` mentions both.
3. **Two items carried over from the visual catalog.** The courses still write a phase with opposite signs, and the stories follow whichever course they are in. The word "vertically" in [math-physics-cases-systems.mjs:112](../../outputs/python-tutor/public/math-physics-cases-systems.mjs) is still wrong.

## How they were made

1. Gemini 4 agents researched each group of lessons and saved every page they relied on.
2. Claude Sonnet 5.5 wrote the stories from those sheets. Claude Opus 5.5 wrote the two examples that set the standard, edited every story, and ruled on overlaps so that each person's life is told once in a course and no episode is told twice.
3. A script checked every story against the saved pages. Each quotation of five words or more is on a cited page, each claim's passage is on its page, and no run of eight words is copied outside quotation marks.
4. Gemini 4 Neon and Hydrogen agents checked every story against its sources, its physics and its arithmetic, and Opus corrected what they found. Then they checked the corrected text of every story again.

Gemini agents wrote none of the prose.

## Limits

- **Many stories rest on good secondary sources.** 100 of the 193 cite no primary text, because none could be opened. A specialist might still find something to correct.
- **No picture's licence is confirmed.** `new_visuals[].rights` records what the source page says. Confirm it before bundling anything.
- **Some captions describe plates nobody here has seen.** Compare the caption with the actual image before printing it, above all for `P1-08` (Marey), `P3-11` and `X-13` (Joule), `P7-03` and `X-15` (Ohm), `X-07` (Euler), `X-25` (Fourier) and `P4-19` (Lagrange, where a figure may not exist).
- **Nobody has watched a learner read them.** Whether a story helps someone understand the equation beside it is still a guess.
- The research sheets and saved pages hold other people's text, so they are not in this public repository.

## Check and rebuild

From the repository root, once the visual catalog is on the branch:

```powershell
.\outputs\python-tutor\windows\node.exe contributions/2026-12-17-cultural-layer/tools/check-stories.mjs
.\outputs\python-tutor\windows\node.exe contributions/2026-12-17-cultural-layer/tools/build-editions.mjs
```

The first command fails if a lesson or section has gone, a visual spot does not exist, or a sentence is repeated, and warns when a paragraph's opening words have changed. The second rewrites `woven.json` and the two reading editions from `stories.json`. Until PR #161 merges, pass `--catalog` with a path to its `catalog.json`.
