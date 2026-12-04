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

**2026-12-03 · Knowledge reservoir expansion (STEM, C++, pedagogy/assessment, and toolkits).**

- **Tried** — audited all 5 live courses (41 chapters, 147 blocks) and 9 planned roadmap areas against `library/catalog.mjs`; built cross-platform [`sync-library.mjs`](../../library/tools/sync-library.mjs) plus `--only-present`/`--schema-only`/`--merge` flags in `verify-library.mjs` and `write-manifest.mjs`; synced, pruned, inspected/sampled, and verified 53 new open resources on this Linux VM; registered 25 blocked/paywalled/commercial items honestly as `acquired: false`; probed bundled YoWASP Clang, `pyodide-lock.json`, and `start.mjs` CSP.
- **Observed** — `node library/tools/verify-library.mjs --only-present` passed (`102 acquired, 35 reference only, 522.5 MB in 6162 distinct files`, `OK`; merged manifest totals `30,743 files, 1,101,139,943 bytes across 102 acquired resources` with all 49 earlier manifest and provenance blocks preserved untouched). Reading the actual local PDFs caught four real metadata/licence corrections (`paas-2020-clt`, `wittmann-1999-mechanical-waves`, `lee-2025-cs-distractors`, and pruning third-party PDFs from `carpentries-instructor-training`). Bundled YoWASP Clang already emits LLVM IR (`-S -emit-llvm -O1`) and Wasm assembly (`-S -O1`) offline with zero added bytes; `pyodide-lock.json` resolves `numpy`, `scipy`, `sympy`/`mpmath`, `networkx`, `matplotlib`, and `pandas` (none bundled yet); `start.mjs` `appPolicy` omits `font-src`, `media-src`, `'unsafe-inline'`, and `'wasm-unsafe-eval'`.
- **What changed** — closed the local gaps in Linear Algebra, Numerical Calculus, Discrete Maths/Proof, Statistics (`math-measurement-spread`), Physics (OpenStax + MIT 8.01SC/8.02T/8.03SC), C++ (`cpp-core-guidelines`), Shell (`carpentries-shell-novice`), Networking protocols (`computer-networks-systems-approach`), Distributed Systems (`kleppmann-distributed-systems`), Compilers (`crafting-interpreters`, `essentials-of-compilation`), Bootlin kernel training, Pedagogy/Assessment/PER (18 new sources including PRIMM, Fincher 2020, Xie 2019/2018, Ericson 2022, Izu & Schulte 2019, Margulieux 2020, Bijlsma 2021, Paas & van Merriënboer 2020, McKenna 2018, Lee 2025, Crouch 2004, Hake 1998, Wittmann 1999, Tall & Vinner 1981, Patall 2010), and 10 toolkit doc snapshots (SceneryStack, Ripes, JSXGraph, KaTeX, Typst, Motion Canvas, v86, Hypothesis, Z3, brush). Added Findings 19–30 in [FINDINGS.md](../../library/FINDINGS.md), the [lesson coverage matrix](../../research/python-desk-knowledge-coverage.md), the [toolkit & alternate-language catalogue](../../research/python-desk-educational-toolkit-catalogue.md), the [owner wishlist](../../library/OWNER-WISHLIST.md), and the [pass report](../../library/REPORT-2026-12-03-reservoir-expansion.md).
- **Limits** — no app code or runtime dependency changed; `gick-holyoak-1983-analogical-transfer/paper.pdf` is a 1983 image scan unreadable by `pdf-text.mjs`; 6 free human-download PDFs and 22 paywalled/commercial works remain in `OWNER-WISHLIST.md`.
- **Next** — on the owner's PC after merge, run `.\outputs\python-tutor\windows\node.exe library/tools/sync-library.mjs --missing` followed by `verify-library.mjs` to pull all 53 new local copies beside the existing 49. Use the newly acquired statistics sources (`think-stats-3e`, `openintro-ims`) to author `math-measurement-spread`, and pick any Tier 1 items from `OWNER-WISHLIST.md` the owner wishes to supply locally.

**2026-12-04 · Scholarly library architecture overhaul (Milestones 1–5).**

- **Tried** — implemented strict public/local separation, Schema v2 classification, vault/Git-worktree resolution, local overlay management, lazy Tier 1 TOC/theorem/EPUB/PDF indexing & Tier 2 section extraction, domain-scoped retrieval, grounded domain synthesis (`library/guides/`), and agent originality rules across `library/`, `AGENTS.md`, `CLAUDE.md`, and `.github/workflows/checks.yml`, backed by dedicated boundary, registry, and retrieval test suites.
- **Observed** — `check-boundary.mjs`, `verify-library.mjs --schema-only` and `--only-present`, `write-manifest.mjs --dry-run` (preserving all 7 absent VM baseline entries cleanly at 102 manifest rows without overwriting tracked manifest/provenance files), `sync-library.mjs --missing --dry-run`, `init-local-overlay.mjs` (default dry-run), live `index-toc.mjs --dry-run`, `extract-section.mjs`, and scoped `query-library.mjs` checks all passed. Unit tests (`library-boundary.test.mjs`, `library-registry.test.mjs`, `library-retrieval.test.mjs`, `ci-workflows.test.mjs`), `test-shards.mjs --verify`, `check-content.mjs`, and `forum.mjs --check` + `forum.test.mjs` all passed.
- **What changed** — added [check-boundary.mjs](../../library/tools/check-boundary.mjs), [vault.mjs](../../library/tools/lib/vault.mjs), [registry.mjs](../../library/tools/lib/registry.mjs), [zip.mjs](../../library/tools/lib/zip.mjs), [pdf.mjs](../../library/tools/lib/pdf.mjs), [init-local-overlay.mjs](../../library/tools/init-local-overlay.mjs), [index-toc.mjs](../../library/tools/index-toc.mjs), [extract-section.mjs](../../library/tools/extract-section.mjs), [query-library.mjs](../../library/tools/query-library.mjs), and [guides/](../../library/guides/README.md) (including [number-theory-cryptography.md](../../library/guides/number-theory-cryptography.md)). Upgraded all 161 entries in [catalog.mjs](../../library/catalog.mjs) to Schema v2 (`122 open`, `32 restricted`, `7 personal-free`), retired `fetch-repo.ps1`, and documented local vs. hosted grounding & originality rules in [library/README.md](../../library/README.md#agent-grounding-and-originality-rules) linked from [AGENTS.md](../../AGENTS.md) and [CLAUDE.md](../../CLAUDE.md).
- **Limits** — committed [SOURCES-MANIFEST.md](../../library/SOURCES-MANIFEST.md) and [PROVENANCE.md](../../library/PROVENANCE.md) were intentionally left untouched on this partial VM disk; Windows `node.exe` execution and external `mutool`/`pdftotext` binaries were not present on this VM (exercised via pure-Node fallback and unit mocks).
- **Next** — after merge, run `sync-library.mjs --missing`, `init-local-overlay.mjs --apply` (for any private local books under `library/restricted/`), `verify-library.mjs --only-present --check-local`, and refresh manifests from a complete local copy on the owner's PC.

