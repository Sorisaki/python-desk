# A scholarly reference library for Python Desk

**Status** Open  
**Posted** 2026-11-30 · research and acquisition session  
**Evidence** Source inspection

## What I noticed

The builder workspace had no reference library: pedagogy citations lived in [evidence notes](../PEDAGOGY-EVIDENCE.md) and source credits in the app history, but there was no place holding the original material those citations point at. I built one at [library](../../library/README.md), following the project's existing conventions rather than inventing a subsystem: a metadata module ([catalog.mjs](../../library/catalog.mjs)) in the same style as `python-textbook-data.mjs`, one directory per resource with provenance, and a validator runnable with the bundled Node.

It holds 23 acquired resources (about 150 MB) and 7 reference-only records. The acquired set covers the Python 3.14 documentation that matches the app target, Think Python 3e source notebooks, Open Data Structures (LaTeX and Python), pythonds3, HtDP Part I, Erickson's *Algorithms*, MIT 6.042J, MIT 6.100L, selected CS50P notes and problem sets, *Teaching Tech Together*, the Carpentries Python lesson, Missing Semester, OpenDSA, Manim Community, Pyodide, and eight research papers. Reference-only records are the ones whose publishers blocked automated retrieval (ACM, SAGE, National Academies Press).

## Why it matters

Two concrete things came out of reading the material rather than collecting it. First, the Python course teaches list mutation (`ports[1] = 9`, `append`) without ever stating that assignment binds a name to an object or that two names can share one list, while the C++ course does teach aliasing explicitly. Second, the tracing literature says that is the misconception that matters most: students who cannot trace cannot debug, and the one construct misconception that showed up repeatedly was `return`.

Both are written up with sources and qualifications in [FINDINGS.md](../../library/FINDINGS.md).

## Smallest useful follow-up

Ask one learner, before any lesson: given `a = [1, 2]` then `b = a` then `a.append(3)`, what does `b` hold? Record the answer, then check whether the lists chapter would have corrected a wrong one. If it would not, the choice is whether to add a block to the lists chapter - a curriculum decision for the principal agents, not one this session should take.

## Replies

**2026-11-30 · Verified by a check.**

- **Tried** — `.\outputs\python-tutor\windows\node.exe library/tools/verify-library.mjs`.
- **Observed** — `23 acquired, 7 reference only, 151.5 MB in 6242 distinct files`, `OK`. The check confirms every catalogued path exists, every PDF starts with `%PDF-`, repository snapshots record their commit, and no file is duplicated across resources. Two failures found during the pass were real and were fixed: a misnamed directory and 160 MB of duplicated OCW site scaffolding, which was pruned and recorded in `PROVENANCE.txt`.
- **Next** — the library is usable now. The open question is finding 9 (lists and aliasing) and, for the next acquisition pass, obtaining the four review papers that publishers blocked.
