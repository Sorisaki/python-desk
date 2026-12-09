# Tutor: C, C++ and maths belief registries (2026-12-09)

Branch `claude/project-thread-9r3nzm`. Judgment step of PR D and PR E of the diagnosing tutor: the research-sourced belief lists, joined into `public/misconceptions.mjs`. No UI change yet.

## What is in

| Course | File | Beliefs | Tagged items | Probes |
| --- | --- | --- | --- | --- |
| C | `public/misconceptions-c.mjs` | 8 (`c.*`) | 11 course items | 13 (7 with a Clang `check`) |
| C++ | `public/misconceptions-cpp.mjs` | 10 (`cpp.*`) | 22 course items | 17 (15 with a Clang `check`) |
| Maths | `public/misconceptions-math.mjs` | 8 (`math.*`) | 10 course items | 13 (arithmetic checked in the test) |

All 26 entries are **ready**: at least three tagged items in at least two lesson blocks, and a ceiling posterior of 0.95 or more. Each has `belief`, `appeal`, `breaker`, `model`, `sources`, `basis`, `kind`, `confront` and `prereq`, as in the Physics shape. Every entry cites catalog ids only. Seven papers were added to `library/catalog.mjs` as restricted, metadata-only records.

`tests/diagnose-c-cpp-math.test.mjs` checks readiness, appeal/breaker/probe coverage, that three distractor picks name a belief while correct answers never do, and that every probe `check` program prints its keyed answer (or fails to compile, for the two "names are checked before anything runs" probes) in the bundled Clang. It takes about 35 seconds.

## Sources: what was checked

Jordan supplied Craig and Petersen 2016, Tshukudu and Cutts 2020 and Qian and Lehman 2017; all three were read in full on 2026-12-09 and the wording corrected. Their PDFs sit in the gitignored `library/restricted/<id>/` folders only. Corrections made: Craig and Petersen found that updating a pointer's address was *no harder* than ordinary assignment and dereferencing was the hard part, so `c.pointer-rebind-writes` is now `basis: 'reference'`; it gains no support from that paper. The same paper does support `c.last-index-is-length` (10.5% off-by-one, attributed to Python's negative indices). Tshukudu and Cutts support `cpp.int-division-keeps-fraction` directly (integer division is their example; 0.73 in Python, 0.54 in Java) but studied Python and Java, so `cpp.value-param-shares` and the two map beliefs no longer cite it: in Java objects share references, the opposite direction. Qian and Lehman report no belief about range stops, if/else-if order, comparison boundaries or arguments bound by name, so those C++ beliefs are `basis: 'reference'`; they do report that learners expect program values to have no size limit, which now backs `math.fixed-width-grows`. No belief id changed.

Still read from summaries: Adcock 2007, Kaczmarczyk 2010, Sorva 2013, Fincher 2020, and the maths papers (Batanero 1997, Bajracharya 2023, Hardy and Woodgold 2009, Carlson 2002, Zazkis and Campbell 1996).

**Not touched:** `misconceptions-python.mjs` (merged earlier) marks `py.range-includes-stop`, `py.later-true-branch-wins`, `py.strict-inclusive-same` and `py.args-bind-by-name` as `basis: 'research'` citing Qian and Lehman, which does not report them. They should be `'reference'`; a separate small PR.

Candidate belief from the Craig and Petersen data, not added: passing a pointer variable where the address of an int is needed (27.6% of students).

## What the wiring thread does (Sonnet, medium)

1. **UI for C and C++.** `diagnosisUI` is already created for every non-maths course in `app.mjs`; check the C and C++ Today, Progress and lesson pages render the panel and the "Revisit" link opens the right block. `start.mjs` already serves the three new modules.
2. **Maths UI (PR E).** `app.mjs` sets `diagnosisUI` to null for maths (`mathematics ? null : …`). Wire it into the Maths Today/Progress/lesson pages. Maths evidence comes from checkpoints only, so confirm `evidenceFor` yields `first` rows for maths checkpoints.
3. **`explainMisses` in the exam report** ("Missed items"): show the belief and its status, never a claim from a single miss.
4. **Python code mutants** (PR D part 1): wrong-output tags on Practice. Not started. Practice evidence rows carry `response: null`, so this needs the answer in the evidence row or a wrong-output tag on the grader result.
5. Browser test per course by copying `browser-tests/diagnosis.spec.mjs`; screenshots at 1280 and 390 px, light and dark.
6. Short-answer tags (`cp-cpp-param-value`, `q-c-pointer-distance` and others) match the normalised wrong answer, as Learn does. If a later edit changes an item's accepted answer, recheck its tag.

## Pre-existing failure, not from this branch

`tests/diagnose-physics.test.mjs` "physics entries join the registry" fails on `main` (54 !== 52). PR #122 touches the same area.
