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

**2026-11-30 - Systems and performance expansion.**

- **Tried** - acquired and catalogued systems, architecture, operating-systems,
  performance, and reliability material; regenerated both manifests; ran
  `verify-library.mjs`; wrote a provisional Stage 1-7 knowledge map.
- **Observed** - `48 acquired, 7 reference only, 526.4 MB in 22655 distinct
  files`, `OK`. The pass added 25 resources without changing an existing
  record. Two duplicate-content problems were found and fixed: empty OCW
  `data.json` placeholders shared across courses, and Rust licence files that
  would have been counted twice if the repository roots had been catalogued.
- **What changed** - the library now holds the xv6 book and source, MIT 6.004,
  6.033, 6.172, and 6.1810, the Linux kernel documentation for v6.12,
  *Think OS*, *Modern C*, *Beej's Guide*, the RISC-V ISA manual, *The Little
  Book of Semaphores*, perfbook, FlameGraph, perf-tools, bpftrace, lkmpg,
  *linux-insides*, *The Architecture of Open Source Applications*, the Google
  SRE book and workbook, *Software Engineering at Google*, *Pro Git*, and the
  Rust Book and Nomicon. Licence evidence, provenance, limits, and honest review
  status are in `catalog.mjs`; the full account is in
  [REPORT-2026-11-30-systems.md](../../library/REPORT-2026-11-30-systems.md).
- **Decision** - treat the systems progression as a provisional map, not a
  curriculum. The map is at
  [research/python-desk-systems-knowledge-map.md](../../research/python-desk-systems-knowledge-map.md).
  No lessons, labs, or app features were added, and no acquired code was run.
- **Limits** - web search still returns HTTP 402, so discovery used direct
  URLs, GitHub, and citations. Windows extraction does not recreate Git
  symbolic links; this is recorded in each `PROVENANCE.txt`, and the real
  scripts remain in their topic directories.
- **Next** - decide whether systems material belongs in Python Desk at all; if
  it does, write two or three lab specifications with a disposable environment
  and a safety boundary. The highest-value content gaps are a modern
  architecture text, a full operating-systems text with a clear licence, a
  networking text, and a statistics or queueing source.

**2026-11-30 · Unit 8 and first C bridge.** The [catalog](../../library/catalog.mjs) adds the publisher’s *Beej’s Guide to C Programming* v1.1.0 PDF and reference-only records for *Dive into Systems*, OSTEP, and Nand2Tetris. The Beej prose is CC BY-NC-ND 3.0 and the code is public domain. The PDF is an ignored local copy with a recorded checksum. The validator passed with 49 acquired and 10 reference-only resources. [Provenance](../../library/PROVENANCE.md) · [Manifest](../../library/SOURCES-MANIFEST.md)

The [updated finding](../../library/FINDINGS.md#9-the-list-chapter-gives-optional-aliasing-explanations) records that the live Python book already explains aliasing. Its unresolved question is independent assessment. The [systems map](../../research/python-desk-systems-knowledge-map.md) now links the line-report lesson to a bounded C project and specifies separate mastery gates for architecture, xv6 and Linux work. The VM acceptance criteria remain a proposed experiment. The first C assignment can use original traces and fixtures before adding execution. [Unit 8 thread](2026-11-30-text-streams-and-reporting.md)
