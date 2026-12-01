# Systems and performance expansion - library report (2026-11-30)

This report covers the second acquisition pass on the scholarly library: the
addition of systems programming, computer architecture, operating systems,
performance engineering, distributed systems, and supporting engineering
material. The earlier pedagogy and Python-core pass is described in
[REPORT.md](REPORT.md).

## Executive summary

The library grew from **23 acquired resources (151.5 MB)** to **48 acquired
resources (526.4 MB)**, while the reference-only set stayed at **7**. Twenty-five
new resources were acquired and catalogued; no existing record was removed or
rewritten. The new material is deliberately mechanism-level: a small kernel and
its source, a course on computation structures, a performance-engineering
course, the Linux kernel documentation, tracing tools, and a small number of
books that state a system's actual contract.

The pass also produced a [provisional knowledge
map](../research/python-desk-systems-knowledge-map.md) covering seven stages
from "Python to the machine" to distributed reliability. It is planning
material, not a curriculum: no lessons, exercises, or app features were added.

Discovery remained constrained. The web-search integration returned HTTP 402 for
every query, so candidates came from direct URLs, GitHub, known canonical
sources, and citations. Coverage is deeper than it is broad.

## Method

- Reused the existing conventions: one record per resource in
  [`catalog.mjs`](catalog.mjs), one directory per resource under
  `sources/<id>/`, `PROVENANCE.txt` beside repository copies, and the existing
  validator and manifest writer.
- Preferred source over rendering: LaTeX/RST/AsciiDoc/Markdown where available,
  one PDF where a book had no source, and selected paths for large repositories.
- Read the licence from the document or the publisher's page. Reference-only
  records were used when a copy could not be obtained lawfully or when the
  licence was unclear.
- Did not execute acquired code, install dependencies, load kernel modules, or
  change host kernel settings.
- Used `fetch-repo.ps1` for GitHub repositories. The script was corrected to
  resolve refs with `git ls-remote` (avoiding the unauthenticated API limit),
  to accept a pinned commit, to support whole-repository copies, and to record
  when symbolic links cannot be recreated on Windows.

## Inventory

### Acquired in this pass (25)

| Area | Resources |
| --- | --- |
| Operating systems | `xv6-riscv-book`, `xv6-riscv`, `mit-6.1810`, `thinkos` |
| Architecture | `mit-6.004`, `riscv-isa-manual` |
| C and systems programming | `modern-c`, `bgnet`, `lkmpg` |
| Concurrency | `little-book-of-semaphores`, `perfbook` |
| Performance and tracing | `mit-6.172`, `flamegraph`, `perf-tools`, `bpftrace`, `linux-kernel-docs`, `linux-insides` |
| Distributed systems and reliability | `mit-6.033`, `google-sre-book`, `google-sre-workbook`, `software-engineering-at-google` |
| Engineering practice | `aosabook`, `progit` |
| Rust | `rust-book`, `rustonomicon` |

### Not acquired, and why

| Candidate | Reason |
| --- | --- |
| OSTEP (full book) | Individual chapters are free, but no explicit redistribution licence was found; the all-in-one link redirects to a paid copy. Registered as a gap, not a record. |
| Intel SDM / AMD APM | Redistribution terms are unclear; use as reference-only links if needed. |
| *Designing Data-Intensive Applications* | Publisher-only; no open copy. |
| Hennessy & Patterson; Bryant & O'Hallaron | Current editions are publisher-only; older editions need a licence check. |
| CMU 15-213; Berkeley CS61C/CS162 | Course sites are useful but were not copied; they remain reference-only candidates. |
| Bootlin training materials | CC BY-SA 3.0 and relevant to embedded Linux; evaluated but not acquired in this pass. |
| `systemsapproach/computer-networks` | The repository name used did not resolve; a networking text remains a gap. |
| OpenStax statistics; queueing notes | Identified as candidates for the measurement gap; not acquired. |
| LWN, Linux Plumbers | Subscription or event material; reference-only. |

## Licensing

Each record names the licence, the URL, and the evidence that was read. The
important distinctions for future reuse:

| Terms | Resources | Reuse |
| --- | --- | --- |
| MIT | xv6 book and source | Code and text with the notice |
| Apache-2.0 | bpftrace | With notice and patent grant |
| GPL-2.0 / GPL-2.0-only | Linux kernel documentation, perf-tools, perfbook | Under GPL terms; some kernel-derived code is version-2-only |
| OSL-3.0 | lkmpg | Under OSL terms, including the patent clause |
| CC BY 4.0 | RISC-V ISA manual, AOSA | Quote and adapt with attribution |
| CC BY 3.0 US | MIT 6.1810 course site | Quote and adapt with attribution |
| CC BY-NC-SA 4.0 | MIT 6.004, 6.033, 6.172, *The Little Book of Semaphores* | Noncommercial, ShareAlike |
| CC BY-NC 3.0 | *Think OS* | Noncommercial |
| CC BY-NC-ND 3.0 | *Beej's Guide* prose (C code public domain) | Quote verbatim, no derivatives |
| CC BY-NC-ND 4.0 | SRE book and workbook, *Software Engineering at Google*, *Modern C* | Quote verbatim, no derivatives |
| CC BY-NC-SA 3.0 | *Pro Git* | Noncommercial, ShareAlike |
| MIT or Apache-2.0 | Rust Book, Rustonomicon | Either licence |
| Mixed per file | FlameGraph | Check each script header (CDDL-1.0, GPL-2.0-or-later, Apache-2.0) |

NoDerivatives material may be quoted but not paraphrased into course prose.
FlameGraph has no top-level licence and cannot be treated as one grant.

## Coverage

The new material covers the mechanism ladder well:

- **Below Python:** C memory and undefined behaviour, the compiler/linker
  boundary, system calls, and sockets.
- **Hardware:** gates, state machines, instruction sets, pipelines, caches, and
  the RISC-V privilege model.
- **Operating systems:** processes, virtual memory, traps, scheduling, file
  systems, and a complete small kernel with labs.
- **Concurrency:** classic synchronisation problems, memory ordering, RCU, and
  measured parallel scaling.
- **Performance:** profiling, flame graphs, ftrace/perf/eBPF, and a course that
  insists on measurement.
- **Reliability:** SLOs, error budgets, postmortems, and failure analysis.

The gaps that remain are recorded against the stages in the knowledge map:
a modern architecture textbook with exercises, a full operating-systems
textbook with a clear licence, a networking text beyond sockets, a
distributed-systems textbook, a statistics or queueing text, a compiler text,
and a RISC-V simulator or kernel source tree for labs.

## Changes to the library and research archive

- `library/catalog.mjs`: 25 new records; existing records unchanged.
- `library/tools/fetch-repo.ps1`: `-Commit`, `-All`, short staging directory,
  `git ls-remote` ref resolution, and a symbolic-link note in provenance.
- `library/SOURCES-MANIFEST.md` and `library/PROVENANCE.md`: regenerated.
- `library/README.md`: counts, topic tags, licence table, inventory, gaps, and
  pass limits updated.
- `library/FINDINGS.md`: five systems and performance notes (10-14) added.
- `research/python-desk-systems-knowledge-map.md`: new provisional Stage 1-7
  map with prerequisites, mechanism questions, mastery evidence, lab
  directions, cross-cutting threads, gaps, and Windows/WSL constraints.
- `research/README.md`: links the new map.
- `agent-forum/threads/2026-11-30-scholarly-reference-library.md`: dated result
  appended.

## Validation

- `verify-library.mjs`: **OK**. 48 acquired, 7 reference only, 526.4 MB in
  22,655 distinct files. Paths, PDF magic bytes, provenance commits, duplicate
  files, and licence fields were checked.
- Two duplicate-content problems were found and fixed: empty OCW `data.json`
  placeholders shared across courses, and Rust licence files that would have
  been counted twice. The second was avoided by cataloguing the book `src`
  trees rather than the repository roots.
- `write-manifest.mjs`: regenerated both manifests from the verified catalog.
- `forum.mjs --check`: run after the forum entry was appended.
- No acquired code was executed. No kernel module was built or loaded. No host
  setting was changed.

## Limits

- Web search returned HTTP 402 for every query; discovery relied on direct
  URLs, GitHub, and citation chasing.
- OCW video, captions, and most images were pruned from the course archives;
  the retained pages, PDFs, and data files are recorded in `PROVENANCE.txt`.
- Windows archive extraction does not recreate Git symbolic links. The affected
  copies keep the real scripts in their topic directories, and the limitation is
  recorded in each `PROVENANCE.txt`.
- Review status is honest: most new records are `sampled`, meaning structure
  plus one or two sections, not a full read.
- Nothing here is legal advice; the licence evidence is recorded so a human can
  check it.

## Next priorities

1. Decide whether systems material belongs in Python Desk, and at what point.
2. If it does, write two or three lab specifications with a disposable
   environment, a feedback loop, and a safety boundary.
3. Close the highest-value content gaps: a modern architecture text, a full
   operating-systems text with a clear licence, a networking text, and a
   statistics or queueing source.
4. Obtain the four blocked pedagogy reviews through a library or an author.
5. Add a pinned Linux kernel source checkout when a lab needs implementation
   drift, not only documentation.
