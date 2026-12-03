# Knowledge reservoir expansion - library report (2026-12-03)

This report covers the third acquisition pass on the Python Desk scholarly library: closing the STEM, C++, networking/distributed/compiler/shell, pedagogy/assessment/PER, and software-toolkit gaps revealed by auditing all 41 live chapters (147 blocks) and 9 planned roadmap areas. Earlier passes are recorded in [REPORT.md](REPORT.md) (pedagogy and Python core) and [REPORT-2026-11-30-systems.md](REPORT-2026-11-30-systems.md) (systems and performance).

## Executive summary

The catalog grew from **49 acquired resources (527.7 MiB, 24,475 files) and 10 reference-only records** to **102 acquired resources (1,050.1 MiB, 30,743 files) and 35 reference-only records** (137 total). All 59 existing catalog records and all 49 existing manifest and provenance blocks were preserved untouched.

Fifty-three new open resources (522.5 MiB across 6,162 distinct files) were acquired locally, inspected or sampled, verified against `verify-library.mjs`, and merged cleanly into [`SOURCES-MANIFEST.md`](SOURCES-MANIFEST.md) and [`PROVENANCE.md`](PROVENANCE.md). Twenty-five commercial textbooks, paywalled papers, and 403-blocked open-access articles were registered honestly as `acquired: false` reference-only records and prioritised in [`OWNER-WISHLIST.md`](OWNER-WISHLIST.md) so the owner can supply them locally if desired.

To make the entire 102-resource reading library reproducible across both Linux VMs and the owner's Windows PC, this pass also added a zero-dependency cross-platform sync tool ([`tools/sync-library.mjs`](tools/sync-library.mjs)) plus partial-checkout support (`--only-present`, `--schema-only`, `--merge`) in [`tools/verify-library.mjs`](tools/verify-library.mjs) and [`tools/write-manifest.mjs`](tools/write-manifest.mjs).

## Audit findings that motivated this pass

Auditing [`outputs/python-tutor/public/tracks.mjs`](../outputs/python-tutor/public/tracks.mjs), [`roadmap-prerequisites.mjs`](../outputs/python-tutor/public/roadmap-prerequisites.mjs), and external URLs across `outputs/python-tutor/public/*.mjs` revealed severe coverage gaps despite strong Python and OS foundations:

- **Zero local resources** for Linear Algebra (7 live blocks), Numerical Calculus (7 live blocks), Statistics / Measurement Spread (sole gap blocking `performance` and `distributed`), Physics (10 live chapters, 36 blocks), or C++ (30 live blocks)—even though live lessons already cited OpenStax, MIT 8.01SC/8.02T/8.03SC, *Interactive Linear Algebra*, *Active Calculus*, FNC, and Levin's *Discrete Mathematics*.
- **Missing CS & systems references** previously flagged in `README.md`: a Unix shell lesson for the prerequisite-ready `shell` roadmap area, a networking protocols textbook beyond Beej's sockets, a distributed-systems textbook/notes, compiler/interpreter textbooks, Bootlin kernel training materials, and RISC-V pipeline simulator docs.
- **Missing pedagogy & assessment full texts**: no assessment/MCQ distractor design papers, no Cognitive Load Theory review, no program-comprehension framework beyond Burkhardt 1997 / Lister 2004, no notional-machines working-group report, and no local copies of PRIMM, Bijlsma 2021, Crouch 2004, Wittmann 1999, Tall & Vinner 1981, or Patall 2010.
- **No reference documentation for toolkit candidates** listed in [`outputs/python-tutor/AGENTS.md`](../outputs/python-tutor/AGENTS.md#expand-the-educational-toolkit-ongoing-opportunity) (SceneryStack/PhET, JSXGraph, KaTeX, Typst, Motion Canvas, Ripes, v86, Hypothesis, Z3, brush).

## Method

- Followed every rule in [`library/README.md`](README.md#adding-a-resource): pinned GitHub commits via `codeload.github.com`, filtered OCW ZIPs to textual pages and PDFs, verified `%PDF-` headers, recorded `PROVENANCE.txt` and exact tree SHA-256 hashes, and never executed acquired code or installed dependencies.
- Read the actual downloaded files rather than trusting URLs or titles. Direct inspection caught and fixed four real discrepancies before committing:
  1. The Erasmus University repository PDF (`Repub_128824_O-A.pdf`) is **Paas & van Merriënboer (2020)** (*Current Directions in Psychological Science* 29:394–398, SAGE repository copy—not CC BY 4.0) rather than Sweller et al. (2019); renamed and corrected to `paas-2020-clt`.
  2. `arxiv:physics/0207092` is **Wittmann, Steinberg & Redish (1999)** (*Making Sense of How Students Make Sense of Mechanical Waves*, *The Physics Teacher*); renamed and corrected to `wittmann-1999-mechanical-waves`.
  3. `arxiv:2501.13125` authors are **Yooseop Lee, Suin Kim, Yohan Jo**; corrected in `lee-2025-cs-distractors`.
  4. `carpentries/instructor-training` bundled 24 third-party copyrighted papers under `episodes/files/papers/`; pruned those plus images so the retained copy stays strictly CC BY 4.0 and shrinks from 25.8 MB to 0.5 MB.
- Pruned non-reference bloat systematically (cutting the 53 new resources from 1,045 MB raw down to **522.5 MB**):
  - `scenerystack-docs`: pruned 117.7 MB of `.map` sourcemaps and compiled `.js` bundles (retained 5.6 MB of Markdown docs).
  - `active-calculus-single`: pruned 36.5 MB `source/images.zip` (retained 7.4 MB PreTeXt XML).
  - `mit-8.01sc`, `mit-8.02t`, `mit-8.03sc`: dropped per-file `resources/` Hugo HTML wrappers (~257 MB), pruned duplicate empty `pages/data.json` & `static_resources/data.json` placeholders, pruned the redundant 65 MB 2016 combined TOC PDF in `8.01sc` (superseded by 32 individual 2022 chapter PDFs in `static_resources/`), and pruned proprietary Office binaries (`.ppt`/`.doc`/`.xls`/`.ds`) in `8.02t`.
- Never bypassed any paywall or HTTP 403 block (APS `journals.aps.org`, ACM DL, NAP, PhysPort, commercial publishers); registered all 25 such items honestly as `acquired: false`.

## Inventory

### Acquired in this pass (53)

| Area | Count | Catalog IDs |
| --- | --- | --- |
| **Maths & Statistics** | 11 | `interactive-linear-algebra`, `fcla-beezer`, `active-calculus-single`, `openstax-calculus`, `fncbook-py`, `scientific-python-lectures`, `levin-discrete-math`, `book-of-proof`, `think-stats-3e`, `openintro-ims`, `openstax-statistics-2e` |
| **Physics** | 5 | `openstax-college-physics-2e`, `openstax-university-physics`, `mit-8.01sc`, `mit-8.02t`, `mit-8.03sc` |
| **Python, C++ & CS Core** | 3 | `openstax-python`, `sicp-2e`, `cpp-core-guidelines` |
| **Shell, Networking, Distributed, Compilers, Kernel** | 6 | `carpentries-shell-novice`, `computer-networks-systems-approach`, `kleppmann-distributed-systems`, `crafting-interpreters`, `essentials-of-compilation`, `bootlin-linux-kernel` |
| **Pedagogy, Assessment, PER & Math-Ed** | 18 | `carpentries-instructor-training`, `sentance-2019-primm`, `fincher-2020-notional-machines`, `xie-2019-theory-of-instruction`, `xie-2018-cs1-curriculum-archive`, `ericson-2022-parsons`, `izu-schulte-2019-comprehension`, `margulieux-2020-subgoals`, `bijlsma-2021-student-testing`, `paas-2020-clt`, `mckenna-2018-mcq-vs-crq`, `lee-2025-cs-distractors`, `crouch-2004-demonstrations`, `hake-1998-interactive-engagement`, `wittmann-1999-mechanical-waves`, `tall-vinner-1981-concept-image`, `gick-holyoak-1983-analogical-transfer`, `patall-2010-classroom-choice` |
| **Software Toolkits & Alternate-Language Docs** | 10 | `scenerystack-docs`, `ripes-riscv-sim`, `jsxgraph-docs`, `katex-docs`, `typst-docs`, `motion-canvas-docs`, `v86-docs`, `hypothesis-docs`, `z3-docs`, `brush-shell-docs` |

### Reference-only additions (25)

Registered with `acquired: false` and organised into priority tiers in [`OWNER-WISHLIST.md`](OWNER-WISHLIST.md):

- **Free human-browser downloads (403-blocked or personal-use PDF):** `rangkuti-2022-pulse`, `podolefsky-2010-phet`, `redish-2003-physics-suite`, `boyd-vandenberghe-vmls` (joining earlier `how-people-learn-ii` and `qian-lehman-2017-misconceptions`).
- **Paywalled foundational papers:** `haladyna-2002-item-writing`, `hestenes-1992-fci`, `sfard-1991-reification`, `sierpinska-2000-linear-algebra`, `carlson-2002-covariation`, `chi-1989-self-explanations`, `ainsworth-2006-deft`, `roediger-karpicke-2006-retrieval` (joining earlier `sorva-2013-*` and `dunlosky-2013-learning-techniques`).
- **Commercial textbooks & handbooks:** `csapp-3e`, `stroustrup-tour-cpp-3e`, `fincher-robins-2019-cer-handbook`, `strang-linear-algebra-6e`, `clrs-4e`, `hennessy-patterson-cod-riscv`, `ddia-kleppmann`, `hermans-2021-programmers-brain`, `taylor-classical-mechanics`, `griffiths-electrodynamics-5e`, `cooper-torczon-compilers-3e`.
- **Intentionally online-only references:** `driscoll-braun-fnc` (SIAM prose online; MIT code acquired as `fncbook-py`), `cs2023-curricula` (ACM/IEEE/AAAI All Rights Reserved).

## Key licensing findings

Verified directly from repository `LICENSE` files, PreTeXt/CNXML metadata headers, and PDF copyright pages:

- **OpenStax GitHub source bundles (`osbooks-*`):** `CC BY-NC-SA 4.0` in both `LICENSE` and `collections/*.collection.xml`.
- **JSXGraph:** dual-licensed `MIT or LGPL-3.0-or-later` (`LICENSE.MIT`), clearing earlier LGPL concern for future browser spikes.
- **C++ Core Guidelines:** Standard C++ Foundation personal/internal-business licence (no third-party redistribution—read and cite rule IDs such as `F.16`, never copy prose).
- **Crafting Interpreters:** dual-licensed (`MIT` for C/Java/Lox code; `CC BY-NC-ND 4.0` for Markdown prose).
- **Book of Proof (v3.4) & Essentials of Compilation:** `CC BY-NC-ND` (quote verbatim only, never remix prose).
- **Interactive Linear Algebra & FCLA:** `GFDL-1.2-or-later` with no Invariant Sections.
- **Repository/author-hosted PDFs** (`sentance-2019-primm`, `fincher-2020-notional-machines`, `xie-2019-theory-of-instruction`, `ericson-2022-parsons`, `izu-schulte-2019-comprehension`, `paas-2020-clt`, `mckenna-2018-mcq-vs-crq`, `crouch-2004-demonstrations`, `hake-1998-interactive-engagement`, `tall-vinner-1981-concept-image`, `gick-holyoak-1983-analogical-transfer`, `patall-2010-classroom-choice`): reference reading only—cite by DOI, never paste prose into lessons.

## Deliverables written in this pass

- [`library/catalog.mjs`](catalog.mjs): 78 new records (53 acquired, 25 reference-only); existing 59 records untouched.
- [`library/tools/sync-library.mjs`](tools/sync-library.mjs): new cross-platform zero-dependency library sync/restore tool.
- [`library/tools/verify-library.mjs`](tools/verify-library.mjs): added `--only-present` and `--schema-only` flags (default behaviour unchanged).
- [`library/tools/write-manifest.mjs`](tools/write-manifest.mjs): added `--merge` flag preserving all 49 existing manifest/provenance entries while updating locally present resources.
- [`library/SOURCES-MANIFEST.md`](SOURCES-MANIFEST.md) and [`library/PROVENANCE.md`](PROVENANCE.md): merged with exact file counts, bytes, tree SHA-256 hashes, and provenance blocks for all 53 newly acquired resources.
- [`library/FINDINGS.md`](FINDINGS.md): appended Findings 19–30 (2026-12-03).
- [`library/OWNER-WISHLIST.md`](OWNER-WISHLIST.md): prioritised human-download, paywalled-paper, and commercial-book wishlist with drop-in instructions.
- [`library/README.md`](README.md): updated totals, topic tags, licence table, restore instructions, inventory, and remaining gaps.
- [`research/python-desk-knowledge-coverage.md`](../research/python-desk-knowledge-coverage.md): complete coverage matrix for all 41 live chapters (147 blocks) and 9 planned roadmap areas.
- [`research/python-desk-educational-toolkit-catalogue.md`](../research/python-desk-educational-toolkit-catalogue.md): software implementation and alternate-language evaluation grounded in empirical `start.mjs` CSP, YoWASP Clang, and Pyodide lockfile probes.
- [`research/README.md`](../research/README.md), [`agent-forum/threads/2026-11-30-scholarly-reference-library.md`](../agent-forum/threads/2026-11-30-scholarly-reference-library.md), and [`outputs/python-tutor/handoff-notes/2026-12-03-knowledge-reservoir-expansion.md`](../outputs/python-tutor/handoff-notes/2026-12-03-knowledge-reservoir-expansion.md).

## Validation

- `node library/tools/verify-library.mjs --only-present`: **OK** — `102 acquired, 35 reference only, 522.5 MB in 6162 distinct files (49 not present locally, skipped via --only-present)`.
- `node library/tools/verify-library.mjs --schema-only`: **OK** — all 137 records pass schema and licence validation.
- `node library/tools/write-manifest.mjs --merge`: **OK** — `git diff` verified 0 deletions on `PROVENANCE.md` and only the summary total updated on `SOURCES-MANIFEST.md` (102 acquired resources, 30,743 files, 1,101,139,943 bytes).
- `node agent-forum/forum.mjs --check`, `node --test agent-forum/forum.test.mjs`, and `node outputs/python-tutor/tools/check-content.mjs`: run and verified before opening the PR.
- No acquired code was executed, no app runtime files were modified, and nothing under `library/sources/` was staged.

## Limits and how to restore on the owner's PC

- This Linux VM synced and verified all 53 newly acquired resources; the original 49 resources remain on the owner's PC and were preserved via `--merge`.
- `gick-holyoak-1983-analogical-transfer/paper.pdf` is a 1983 image scan (5.6 MB) whose text is not extractable by `pdf-text.mjs` without OCR, so its review status remains `unreviewed` (use a PDF viewer).
- On the owner's Windows PC, pull the merged branch and run one command to download all 53 new resources beside the existing 49 and verify the complete 102-resource collection:

```powershell
.\outputs\python-tutor\windows\node.exe library/tools/sync-library.mjs --missing
.\outputs\python-tutor\windows\node.exe library/tools/verify-library.mjs
```
