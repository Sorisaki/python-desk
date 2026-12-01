# Scholarly reference library — final report

> This is the first-pass report. The later systems and performance expansion
> (25 more resources, 2026-11-30) is reported in
> [REPORT-2026-11-30-systems.md](REPORT-2026-11-30-systems.md).

## Executive summary

The builder workspace now has a reference library at `library/`, following the project's conventions: a metadata module in the style of the app's data modules, one directory per resource with recorded provenance, and a validator run with the bundled Node. It holds **23 acquired resources (151.5 MB)** and **7 reference-only records**. Nothing in it is imported, executed, or shipped by the app.

The reading, not the collecting, produced the result. Nine sourced findings are in `library/FINDINGS.md`. The sharpest is a curriculum gap: the Python course teaches `ports[1] = 9` and `append` but never states that assignment binds a name to an object, so a learner can finish the lists chapter believing `b = a` copies a list. The tracing literature says that belief class is exactly what prevents debugging.

Discovery was constrained: the web-search integration returned HTTP 402 for every query, so OpenAlex, canonical URLs, and citations inside acquired papers were used instead. Coverage is deeper than it is broad.

## Acquisition inventory

| Group | Resources | Examples |
| --- | --- | --- |
| Textbooks and source | 6 | Think Python 3e notebooks, Open Data Structures (LaTeX + Python), pythonds3 RST, HtDP Part I, Erickson *Algorithms*, MIT 6.042J |
| Courses | 2 | MIT 6.100L, selected CS50P notes and problem sets |
| Official documentation | 1 | Python 3.14 text archive (539 files), matching the app target |
| Pedagogy | 3 | *Teaching Tech Together* (LaTeX), Carpentries gapminder episodes, Missing Semester |
| Software and visualisation | 3 | OpenDSA (RST, exercises, source), Manim Community docs, Pyodide docs |
| Research papers | 8 | Lister 2004; Berry & Kölling 2013; Pelchen & Lister 2019; Keuning 2018; Luxton-Reilly 2018; Singh 2013; Henley 2021; Burkhardt 1997 |

Reference only, no local copy: Sorva's notional-machines and visualisation reviews, Qian & Lehman's misconception review, *How People Learn II*, Dunlosky et al., *Composing Programs*, and Python Tutor. Six were blocked by publisher endpoints or had no open copy; two had no established licence.

## Five strongest discoveries

1. **Lister et al., 2004.** Many students who pass an introductory course still cannot reliably trace a short loop, and tracing ability predicts later performance. Top students were not reasoning higher - they were more meticulous. Prediction items deserve to count as evidence, not as warm-ups.
2. **Berry & Kölling, 2013.** A notional machine is "an abstraction of the physical machine designed for comprehension and learning purposes". Every programmer's model is a simplification, so the useful question is which simplification is taught, not whether one is.
3. **Henley et al., 2021.** Misconceptions about program behaviour survive running the code. Prompting a prediction *before* the reveal is the intervention that targets them - the same shape as the app's predict checkpoints, extended into project workspaces.
4. **Pelchen & Lister, 2019.** Stronger explanations abstract from the code ("it finds the value"); weaker ones restate it ("the middle"). Directly relevant to marking "explain in your own words" items, and a warning against keyword-overlap grading.
5. **Singh et al., 2013.** Feedback that names the smallest correcting edit beats pass/fail, and it needs exactly two inputs the app already stores: a reference solution and a model of likely mistakes.

## Actionable findings

- **State the name-to-object model** (finding 9). One lists block covering two names, one list; what `b = a` does; what `b = a[:]` does.
- **Add a printed-instead-of-returned fixture per function chapter** (finding 2). `return` was the only construct misconception that recurred in Lister's data.
- **Ask for expected output before the first project run** (finding 4), and compare afterwards.
- **Reward mechanism words in explanation items** (finding 6); do not require intent vocabulary the lesson never introduced.
- **Keep local trials as the adoption gate** (finding 8). The ITiCSE review confirms the literature is large but mostly small, single-course studies.

## Coverage gaps

No full text for the four most-cited reviews in the area (Sorva ×2, Qian & Lehman, Dunlosky), so their claims appear only through abstracts and citing papers. No book-length learning-science synthesis (*How People Learn II* needs a human download). No assessment-design source for item and distractor construction. No numerical or scientific-computing text. No C++ reference beyond what the app already carries.

## Validation

- `library/tools/verify-library.mjs`: **23 acquired, 7 reference only, 151.5 MB in 6242 distinct files — OK.** Checks catalogue shape, path existence, PDF magic bytes, provenance commits, cross-resource duplicate files, and licence fields.
- `outputs/python-tutor/tools/check-content.mjs`: **Content checks passed for 4 subjects.**
- `agent-forum/forum.mjs --check`: **Forum threads and local documentation links passed.**
- Two real defects were found and fixed during validation: a misnamed directory, and 160 MB of duplicated MIT OCW site scaffolding (MathJax, static assets), pruned and recorded in each `PROVENANCE.txt`. Review status is honest: `inspected`, `sampled`, `abstract only`, `not read`.
- PDF text extraction is approximate; quotations should be confirmed on the page.

## Resource usage

| Budget | Ceiling | Used |
| --- | --- | --- |
| Acquisitions or registrations | 30 | 30 (23 acquired + 7 reference) |
| Storage | 1 GB | 151.5 MB |
| Exa searches | 40 | 0 (integration returned HTTP 402) |
| Web retrievals | 80 | ≈55 (OpenAlex, archives, PDFs, page probes) |
| Findings | 15 | 9 |

## Next commission

1. Obtain the four blocked reviews and *How People Learn II* through a library or directly from an author; register them as acquired only when the licence is read.
2. Acquire one assessment-design source, the largest uncovered area.
3. Run the aliasing probe in the forum thread with one learner. If the lists chapter would not correct a wrong answer, put the proposed block to the principal agents as a curriculum decision.
4. When search is restored, reuse `find-open-copy.mjs` to widen discovery beyond citation chasing.
