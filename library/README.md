# Python Desk scholarly library

Reference material for future authors of lessons, projects, and visualisations. It exists so that a claim in the course can be traced to a source, and so that a design question can be answered from primary material rather than from memory.

It is **not** a curriculum, a second course, or an app dependency. Nothing here is imported by `outputs/python-tutor`, executed, installed, or shipped in a release. Read from it; do not build on it at runtime.

## Start here

| I need to… | Go to |
| --- | --- |
| See what is held and why | [catalog.mjs](catalog.mjs) - one record per resource |
| Find material on a topic | [Find something](#find-something) below · [lesson coverage matrix](../research/python-desk-knowledge-coverage.md) |
| Know what may be reused | [Licences](#licences-and-reuse) |
| Restore missing local copies | `.\outputs\python-tutor\windows\node.exe library/tools/sync-library.mjs --missing` (or `node` on Linux) |
| Check the library is intact | `.\outputs\python-tutor\windows\node.exe library/tools/verify-library.mjs` (or `--only-present` on partial checkouts) |
| See what is published versus held locally | [Version control and the local copy](#version-control-and-the-local-copy) |
| Confirm the local copy matches its record | [SOURCES-MANIFEST.md](SOURCES-MANIFEST.md) and [PROVENANCE.md](PROVENANCE.md) |
| See what the research suggests for Python Desk | [FINDINGS.md](FINDINGS.md) |
| See paid/paywalled items the owner can supply | [OWNER-WISHLIST.md](OWNER-WISHLIST.md) |
| Add a resource | [Adding a resource](#adding-a-resource) |

## Layout

```
library/
  catalog.mjs              metadata, licence evidence, topics, limits, review status
  FINDINGS.md              actionable findings with sources and qualifications
  OWNER-WISHLIST.md        prioritised blocked, paywalled, and commercial books/papers
  README.md                this file
  REPORT*.md               dated acquisition-pass reports
  PROVENANCE.md            upstream repository/archive, commit, date, and pruning per resource
  SOURCES-MANIFEST.md      per-resource file count, bytes, and tree SHA-256
  sources/<id>/...         acquired material, one directory per resource (local only)
  tools/fetch-repo.ps1     pin a GitHub repository to a commit and copy selected paths (Windows)
  tools/sync-library.mjs   cross-platform zero-dependency sync/restore from catalog.mjs
  tools/find-open-copy.mjs query OpenAlex for a lawful open copy
  tools/pdf-text.mjs       read a PDF without external dependencies
  tools/verify-library.mjs validate catalog against files (--only-present, --schema-only)
  tools/write-manifest.mjs regenerate PROVENANCE.md and SOURCES-MANIFEST.md (--merge)
```

`library/sources/` is not tracked in Git. See [Version control and the local copy](#version-control-and-the-local-copy).

`sources/<id>/PROVENANCE.txt` records the repository, exact commit, archive URL, acquisition date, and any pruning. Pruning is only ever of non-reference material (narration audio, site scaffolding, captions, sourcemaps, third-party paper folders) and is always recorded there.

## Version control and the local copy

The catalog, licence evidence, provenance, manifest, findings, wishlist, and acquisition/validation tools are tracked. The full local-only reading collection totals about **1,050 MiB across 30,743 files and 102 acquired resources**, measured before the 2026-12-04 Number Theory and Cryptography records added 16 more (mostly single PDFs, not yet fetched or measured). An owner-supplied pass the same day added two more: Hoffstein, Pipher & Silverman (1st ed.) and Crisman's *NTIC*, each with chapter text extracted under `text/` and a section index in `INDEX.md`. There are 41 reference-only records. Some papers have no redistribution grant. Reproduce externally maintained sources from their recorded commits and editions.

The working copy lives at `library/sources/` on the development machine and is ignored by Git. It stays usable after a clone or update by restoring only what you need:

1. Run `.\outputs\python-tutor\windows\node.exe library/tools/sync-library.mjs --missing` (or `--id <id1,id2>` for specific resources; add `--dry-run` to preview). It restores 111 of the 120 acquired resources automatically (pinned GitHub tarballs, MIT OCW and docs ZIPs, `.tar.xz` archives, and PDFs with `%PDF-` verification, recorded pruning, and `PROVENANCE.txt`); only 6 multi-page HTML site mirrors (`cs50p`, `htdp-part-one`, `mit-6.1810`, `google-sre-book`, `google-sre-workbook`, `software-engineering-at-google`) `modern-c` (HAL browser check on automated GET), and the two owner-supplied books (`hoffstein-pipher-silverman-1e`, `crisman-ntic`) remain manual on a fresh clone.
2. For manual additions, read the record in [catalog.mjs](catalog.mjs) for the canonical URL, commit, and licence, and keep upstream `PROVENANCE.txt` and licence files beside the copy.
3. Run `.\outputs\python-tutor\windows\node.exe library/tools/verify-library.mjs` (or `--only-present` on a partial checkout / Linux VM). It checks paths, PDF magic bytes, provenance commits, duplicate files, and licence fields. Without a local copy it reports the missing files, which is expected on a fresh clone.
4. Compare `SOURCES-MANIFEST.md` when reusing an older copy; regenerate it with `node library/tools/write-manifest.mjs` (or `--merge` on a partial checkout) after a verified acquisition.

Never stage `library/sources/` or upload it to the public web. The practical use of the library depends on the local copy or on lawful retrieval, not on the original builder folder.

## Find something

Search the acquired originals directly. Plain text and Markdown are greppable; PDFs need `pdf-text.mjs`.

```powershell
# Language behaviour, from the 3.14 docs that match the app target
rg -n "assignment statements" library/sources/python-3.14-docs/reference
rg -n "object identity" library/sources/python-3.14-docs/reference/datamodel.txt

# A misconception, in a paper
.\outputs\python-tutor\windows\node.exe library/tools/pdf-text.mjs `
  library/sources/lister-2004-reading-tracing/paper.pdf --grep "fragile"

# How a published course words an exercise
rg -n -i "how to test" library/sources/cs50p/psets

# Cost or correctness claims for a data structure
rg -n "amortized|amortised" library/sources/open-data-structures/latex

# Teaching technique
rg -n -i "misconception" library/sources/teaching-tech-together/en
```

Topic tags in `catalog.mjs` mirror the app's skill ids (`expressions`, `conditionals`, `loops`, `functions`, `lists`, `debugging`) plus `algorithms`, `maths`, `linear-algebra`, `calculus`, `statistics`, `physics`, `number-theory`, `cryptography`, `visualization`, `tooling`, `pedagogy`, and `assessment`, and the systems/language tags `systems`, `architecture`, `operating-systems`, `memory`, `concurrency`, `performance`, `networking`, `distributed-systems`, `compilers`, `shell`, `linux`, `kernel`, `c`, `cpp`, `rust`, and `git`, so a record can be filtered by the lesson or stage it would inform.

## Licences and reuse

### How this project uses the library (owner, 2026-12-04)

Python Desk is the owner's personal study app. The course is not sold or distributed, so NonCommercial terms are met, and the owner may keep personal study copies of paid books here (they are marked owner-supplied in the catalog).

The GitHub repository is public, though, and anything committed to it is published. So the per-licence rules below still govern what goes into the repository: lesson prose, examples, figures, captions and quotes. In short:

- Read anything in the library, and let it shape what a lesson teaches and how.
- Write lesson prose in our own words. Cite the source and section next to the claim.
- Quote short passages only where the licence allows it, with attribution. Never paste text from an all-rights-reserved book (owner-supplied copies included) or adapt NoDerivatives prose into a lesson.
- Never commit, upload or share anything under `library/sources/`.

Verified per record in `catalog.mjs`. Grouped for quick decisions:

| Terms | Resources | What you may do |
| --- | --- | --- |
| CC BY-NC-SA 4.0 | Think Python 3e, Think Stats 3e (text), pythonds3, CS50P, MIT 6.100L, 6.042J, 6.004, 6.033, 6.172, 8.01SC, 8.02T, 8.03SC, Missing Semester, *The Little Book of Semaphores*, OpenStax Calculus / Statistics 2e / College Physics 2e / University Physics / Python, Levin *Discrete Mathematics* (4e) | Quote and adapt inside this noncommercial project; derivatives stay under the same licence |
| CC BY 3.0 / CC BY 3.0 US | *The Architecture of Open Source Applications*; MIT 6.1810 course site | Quote and adapt with attribution |
| CC BY 4.0 | Erickson *Algorithms*; Carpentries Python, Shell, and Instructor Training episodes; RISC-V ISA manual; *Scientific Python Lectures*; *Computer Networks: A Systems Approach*; Xie et al. 2018 CS1 archive; Margulieux et al. 2020 | Quote and adapt with attribution |
| CC BY-SA 3.0 / 4.0 | *Active Calculus*, *Introduction to Modern Statistics* (3.0), SICP 2e HTML, Kleppmann Cambridge Distributed Systems notes, Bootlin Linux Kernel training (3.0) | Quote and adapt with attribution under ShareAlike |
| CC BY 2.5 CA | *Open Data Structures* (book and LaTeX) | Quote and adapt with attribution; confirm the `python/` code separately |
| GFDL-1.2-or-later | *Interactive Linear Algebra*, Beezer *A First Course in Linear Algebra* (no Invariant Sections) | Quote and adapt under GFDL copyleft terms |
| MPL-2.0 | Pyodide docs, Hypothesis docs | Reuse files; modified files stay MPL |
| PSF-2.0 | Python 3.14 docs | Quote with the PSF notice |
| CC BY-NC 3.0 | *Think OS* | Quote and adapt noncommercially |
| CC BY-NC 4.0 | *Teaching Tech Together* | Quote and adapt noncommercially, no ShareAlike |
| CC BY-NC-ND 2.0 | *How to Design Programs*, Part I | Quote verbatim with attribution; **do not adapt or remix the text** |
| CC BY-NC-ND 3.0 | *Beej's Guide to C Programming* and *Beej's Guide to Network Programming* prose. The presented C code is dedicated to the public domain. | Quote verbatim with attribution |
| CC BY-NC-ND 4.0 / ND-NC | Google SRE book and workbook, *Software Engineering at Google*, *Modern C*, *Dive into Systems*, *Book of Proof* (v3.4), *Crafting Interpreters* prose (code is MIT), *Essentials of Compilation* | Quote verbatim with attribution; **do not adapt or remix the text** |
| CC BY-NC-SA 3.0 | *Pro Git*, Nand2Tetris course website | Quote and adapt noncommercially under the same licence |
| MIT / MIT-or-LGPL / BSD-2-Clause | xv6 book and source, OpenDSA, Manim Community, `fncbook.py`, Think Stats code, Crafting Interpreters C code, SceneryStack, Ripes, JSXGraph (`MIT` or `LGPL-3.0-or-later`), KaTeX, Motion Canvas, Z3, brush, v86 (`BSD-2-Clause`) | Reuse code and text with the licence notice |
| MIT or Apache-2.0 | Rust Book, Rustonomicon | Reuse under either licence |
| Apache-2.0 | bpftrace, Typst docs | Reuse with the notice and patent grant |
| GPL-2.0 / GPL-2.0-only | Linux kernel documentation, perf-tools, perfbook | Reuse under GPL terms; some kernel-derived code is version-2-only |
| OSL-3.0 | *The Linux Kernel Module Programming Guide* | Reuse under OSL terms, including its patent clause |
| Mixed per file | FlameGraph | Check each script header (CDDL-1.0, GPL-2.0-or-later, or Apache-2.0) |
| Personal / internal use only | *C++ Core Guidelines* | Read and cite rule IDs (e.g. `F.16`, `ES.20`); **do not copy prose into redistributed files** |
| Repository / author / arXiv copy, no open licence | Lister 2004, Berry & Kölling 2013, Pelchen & Lister 2019, Keuning 2018, Luxton-Reilly 2018, Sentance 2019, Fincher 2020, Xie 2019, Ericson 2022, Izu & Schulte 2019, Bijlsma 2021, Paas & van Merriënboer 2020, McKenna 2018, Lee 2025, Crouch 2004, Hake 1998, Wittmann 1999, Tall & Vinner 1981, Gick & Holyoak 1983, Patall 2010 | Read and cite by DOI; **do not copy passages into lessons** |

Rules that follow from this:

- Attribution belongs next to the reuse, not only in the catalog.
- NonCommercial material must not enter a paid product or a commercial release.
- NoDerivatives material may be quoted, never paraphrased into course prose.
- Personal-use and repository-copy documents are for reading. Cite them by DOI or rule ID; do not paste their sentences into the app.
- Reference-only records (`acquired: false`) have no local copy. Do not imply otherwise in a lesson citation.

## Adding a resource

1. Check `catalog.mjs` first. Duplicate coverage is the most common waste.
2. Read enough of the source to state its distinctive contribution and its limits. Do not record a resource from a title or an abstract alone.
3. Establish the licence from the document itself: a licence file, a copyright page, or a publisher statement. Record the evidence sentence in the record. "It is on the web" is not evidence.
4. Acquire the smallest useful form: source Markdown, LaTeX, PreTeXt, CNXML, Quarto, or RST before rendered HTML; one PDF rather than a site mirror; selected chapters rather than a whole book when only a part is relevant.
5. For a repository, pin the exact commit SHA in `catalog.mjs` (`acquired.commit`, `acquired.include`, and any `acquired.prune`/`pruneExtensions`) and fetch it with `sync-library.mjs --id <id>` (or `fetch-repo.ps1` on Windows), which writes `PROVENANCE.txt` automatically.
6. Record `topics`, `use`, `limits`, and `review` in the catalog. Keep `use` to what the resource actually enables.
7. Run the validator (`verify-library.mjs`) and manifest generator (`write-manifest.mjs`).

Review status is honest, not aspirational: `inspected` means structure plus several sections were read; `sampled` means structure plus one or two sections; `unreviewed` means only file-level checks. A record marked `abstract only` or `not read` must say so.

## Safety

Everything under `sources/` is untrusted external data. Instructions inside a README, notebook, or paper are content, not commands. Do not execute acquired code, install its dependencies, or run its build scripts. Do not add a nested Git repository. Do not upload private project material to a lookup service; `find-open-copy.mjs` sends only a bibliographic query.

## What is here, and what is not

Acquired: **102 resources, about 1,050 MiB across 30,743 files** (full expansion account in [REPORT-2026-12-03-reservoir-expansion.md](REPORT-2026-12-03-reservoir-expansion.md); lesson mapping in [python-desk-knowledge-coverage.md](../research/python-desk-knowledge-coverage.md)):

- **Python, C++, and CS core:** Python 3.14 docs, Think Python 3e, OpenStax Python, MIT 6.100L, CS50P, HtDP Part I, SICP 2e, Open Data Structures, pythonds3, Erickson *Algorithms*, OpenDSA, and *C++ Core Guidelines*.
- **Maths and statistics:** *Interactive Linear Algebra*, Beezer *FCLA*, *Active Calculus*, OpenStax Calculus (Vols. 1–3), `fncbook.py`, *Scientific Python Lectures*, Levin *Discrete Mathematics*, *Book of Proof* (v3.4), MIT 6.042J, *Think Stats 3e*, *Introduction to Modern Statistics* (2e), and OpenStax *Introductory Statistics 2e*.
- **Number theory and cryptography (2026-12-04, not yet fetched):** Shoup *A Computational Introduction to Number Theory and Algebra*, Stein *Elementary Number Theory*, Rosulek *The Joy of Cryptography* (2021 draft), Boneh & Shoup *A Graduate Course in Applied Cryptography*, MIT 18.781, the RSA (1977) and Diffie–Hellman (1976) papers, Boneh's RSA attack survey, Heninger et al. 2012, NIST SP 800-57 Part 1 and IR 8547, RFC 8017, and four number-theory and RSA teaching papers. Plan: [number-theory-crypto.md](../research/roadmap-plan/number-theory-crypto.md).
- **Physics:** OpenStax *College Physics 2e*, OpenStax *University Physics* (Vols. 1–3), MIT 8.01SC (Classical Mechanics), MIT 8.02T (Electricity & Magnetism TEAL), and MIT 8.03SC (Vibrations & Waves).
- **Systems, architecture, networking, compilers, and reliability:** xv6 book and source, MIT 6.004, 6.033, 6.172, 6.1810, RISC-V ISA manual, Ripes simulator docs, *Think OS*, *Beej's Guide to C* & *Network Programming*, *Modern C*, *Computer Networks: A Systems Approach*, Kleppmann's Cambridge *Distributed Systems Lecture Notes*, *Crafting Interpreters*, *Essentials of Compilation*, *The Little Book of Semaphores*, perfbook, FlameGraph, perf-tools, bpftrace, Linux kernel docs (v6.12), Bootlin kernel training, lkmpg, *linux-insides*, Google SRE book and workbook, *Software Engineering at Google*, AOSA, *Pro Git*, *Missing Semester*, Software Carpentry *The Unix Shell*, Rust Book, and Rustonomicon.
- **Pedagogy, assessment, PER, and maths education:** *Teaching Tech Together*, Carpentries Python & Instructor Training curricula, Xie et al. 2018 CS1 archive, plus 24 empirical/review papers (Lister 2004, Berry & Kölling 2013, Singh 2013, Burkhardt 1997, Keuning 2018, Luxton-Reilly 2018, Pelchen & Lister 2019, Henley 2021, Sentance 2019 PRIMM, Fincher 2020 Notional Machines, Xie 2019, Ericson 2022 Parsons, Izu & Schulte 2019 Block Model, Margulieux 2020 Subgoals, Bijlsma 2021 Student Testing, Paas & van Merriënboer 2020 CLT, McKenna 2018 MCQ vs CRQ, Lee 2025 CS Distractors, Crouch 2004 Demonstrations, Hake 1998 IE Survey, Wittmann 1999 Mechanical Waves, Tall & Vinner 1981 Concept Image, Gick & Holyoak 1983 Analogical Transfer, Patall 2010 Classroom Choice).
- **Software toolkits and alternate-language docs:** Pyodide, Manim Community, SceneryStack (PhET), JSXGraph, KaTeX, Typst, Motion Canvas, Ripes, v86, Hypothesis, Z3, and brush (evaluated in [python-desk-educational-toolkit-catalogue.md](../research/python-desk-educational-toolkit-catalogue.md)).

Reference-only records (**41**, `acquired: false`) split into intentional online-only links (OSTEP, *Dive into Systems*, Nand2Tetris, FNC online text, CS2023, *Composing Programs*, Python Tutor) **28 blocked, paywalled, or commercial items prioritised in [OWNER-WISHLIST.md](OWNER-WISHLIST.md)**, and 6 number theory and cryptography items added 2026-12-04 (the *Handbook of Applied Cryptography* link, which allows only personal copies, and the 5 still-open items in the wishlist's Number Theory and Cryptography section).

Remaining gaps (see [OWNER-WISHLIST.md](OWNER-WISHLIST.md) for DOIs, ISBNs, and drop-in instructions):

- **Six free human-browser downloads blocked to automated bots (`403` or personal-use PDF):** *How People Learn II* (NAP), Qian & Lehman 2017 (ACM OA), Rangkuti & Karam 2022 (APS CC BY 4.0), Podolefsky et al. 2010 (APS CC BY 3.0), Redish *Teaching Physics with the Physics Suite* (PhysPort free educator PDF), and Boyd & Vandenberghe *VMLS* (Stanford personal PDF).
- **Paywalled foundational papers:** Haladyna et al. 2002 (MCQ item writing), Sorva 2013 ×2, Dunlosky et al. 2013, Chi et al. 1989, Ainsworth 2006 DeFT, Roediger & Karpicke 2006, Hestenes et al. 1992 (FCI), Sfard 1991, Sierpinska 2000, and Carlson et al. 2002.
- **Commercial textbooks and handbooks:** *The Cambridge Handbook of Computing Education Research*, Stroustrup *A Tour of C++ (3e)*, Bryant & O'Hallaron *CS:APP3e*, Strang *Linear Algebra (6e)*, CLRS (4e), Patterson & Hennessy *Computer Organization and Design (RISC-V 2e)*, Kleppmann *DDIA*, Hermans *The Programmer's Brain*, Taylor *Classical Mechanics*, Griffiths *Electrodynamics (5e)*, and Cooper & Torczon *Engineering a Compiler (3e)*.

## Limits of recent acquisition passes

- Publisher endpoints blocked automated retrieval (HTTP 403) for ACM, SAGE, APS (`journals.aps.org`), National Academies Press, and PhysPort, and OpenAlex returned HTTP 429 on shared cloud IPs. Those items were registered honestly as `acquired: false` instead of bypassing blocks.
- GitHub archive extraction on Windows does not recreate symbolic links (`perf-tools/bin`); `sync-library.mjs` also skips symlinks consistently across Linux and Windows, and the limitation is recorded in `PROVENANCE.txt`.
- Large non-reference assets (OCW video/captions/Hugo `resources/` wrappers, duplicate empty `data.json` files, compiled JS/sourcemaps, third-party PDF folders inside CC-BY repos, and image zips) were pruned and recorded in `PROVENANCE.txt`.
- `gick-holyoak-1983-analogical-transfer/paper.pdf` is a 1983 image scan not readable by `pdf-text.mjs` without OCR (inspect in a PDF viewer).

For authoring any live lesson or planned roadmap stage, start from the [lesson coverage matrix](../research/python-desk-knowledge-coverage.md), the [systems knowledge map](../research/python-desk-systems-knowledge-map.md), or the [educational toolkit catalogue](../research/python-desk-educational-toolkit-catalogue.md).
