# Owner acquisition wishlist

This list collects every high-value book, handbook, and research paper that the automated pass could not lawfully acquire on its own—either because the publisher holds commercial copyright, because a journal sits behind a paywall, or because an open-access / free-for-educators host returned HTTP `403` to automated downloads and requires a human browser session.

All 42 reference-only entries are already registered in [`catalog.mjs`](catalog.mjs) with `acquired: false`. Nothing here is required to run Python Desk, and **nothing placed under `library/sources/` is ever committed to Git or redistributed** (see [Version control and the local copy](README.md#version-control-and-the-local-copy)).

---

## Quick wins: free to download in a human browser (blocked to automated bots)

These six items are **free** (either open access under CC BY or officially free PDF downloads for educators/individuals), so you can grab them in a few minutes without purchasing anything:

| Catalog ID | Title & Author(s) | Direct URL / DOI | Licence / Access | What it unlocks in Python Desk |
| --- | --- | --- | --- | --- |
| `how-people-learn-ii` | *How People Learn II: Learners, Contexts, and Cultures* (NASEM, 2018) | [doi:10.17226/24783](https://doi.org/10.17226/24783) (National Academies Press free PDF) | Free PDF from NAP (403 to bots) | Only book-length learning-science synthesis covering motivation, transfer, spaced retrieval, and mental models across domains. |
| `qian-lehman-2017-misconceptions` | *Students' Misconceptions and Other Difficulties in Introductory Programming: A Literature Review* (Qian & Lehman, 2017) | [doi:10.1145/3077618](https://doi.org/10.1145/3077618) (ACM TOCE open-access PDF) | ACM OA (403 to bots) | Canonical taxonomy of syntactic, conceptual, and strategic novice misconceptions for Python/C++/C quiz distractors and mistake fixtures. |
| `rangkuti-2022-pulse` | *Conceptual Challenges with Graphical Representation of a Pulse Travelling on a String* (Rangkuti & Karam, 2022) | [doi:10.1103/PhysRevPhysEducRes.18.020119](https://doi.org/10.1103/PhysRevPhysEducRes.18.020119) | CC BY 4.0 (APS returned 403) | Direct empirical evidence behind Python Desk's wave snapshot vs time-history investigation (`physics-wave-travel`, `physics-wave-superpose`). |
| `podolefsky-2010-phet` | *Factors Promoting Engaged Exploration with Computer Simulations* (Podolefsky, Perkins & Adams, 2010) | [doi:10.1103/PhysRevSTPER.6.020117](https://doi.org/10.1103/PhysRevSTPER.6.020117) | CC BY 3.0 (APS returned 403) | Design rules for implicit scaffolding and cueing in interactive simulations (`physics-visuals.mjs`, `math-figures.mjs`, and future SceneryStack spikes). |
| `redish-2003-physics-suite` | *Teaching Physics with the Physics Suite* (Edward F. Redish, 2003) | [PhysPort entry 93327](https://www.physport.org/recommendations/Entry.cfm?ID=93327) | Free educator download on PhysPort (Wiley copyright) | Complete Physics Education Research (PER) practitioner's guide: cognitive models, Tutorials in Introductory Physics, active demonstrations, and assessment design across all 10 Physics chapters. |
| `boyd-vandenberghe-vmls` | *Introduction to Applied Linear Algebra: Vectors, Matrices, and Least Squares* (Boyd & Vandenberghe, 2018) | [web.stanford.edu/~boyd/vmls/](https://web.stanford.edu/~boyd/vmls/) | Free personal-use PDF (CUP copyright; no redistribution) | Practical, computation-first companion for `math-linear` (especially `math-vector-arithmetic`, `math-matrix-rows`, and `math-least-squares`). |

---

## Tier 1: highest immediate impact on live lessons and active design decisions

If you are sourcing paid books or using university/library journal access, start here—each item directly informs live courses (`python`, `cpp`, `c`, `math`, `physics`) or open pedagogy/assessment design questions:

### Books and handbooks

| Catalog ID | Title & Author(s) | Edition / ISBN / URL | Why it matters now |
| --- | --- | --- | --- |
| `fincher-robins-2019-cer-handbook` | *The Cambridge Handbook of Computing Education Research* (ed. Sally A. Fincher & Anthony V. Robins, 2019) | ISBN `978-1-108-65455-5` · [doi:10.1017/9781108654555](https://doi.org/10.1017/9781108654555) | Single most authoritative synthesis of CS education research: novice learning, notional machines, misconceptions, assessment design, visualisation, and empirical study methods. |
| `stroustrup-tour-cpp-3e` | *A Tour of C++* (Bjarne Stroustrup, 3rd ed., 2022) | ISBN `978-0-13-681648-5` · [stroustrup.com/tour3.html](https://www.stroustrup.com/tour3.html) | Concise, authoritative C++20 reference matching Python Desk's bundled Clang/WASI C++20 runner—fills the gap alongside the local *C++ Core Guidelines* for all 30 live C++ blocks. |
| `csapp-3e` | *Computer Systems: A Programmer's Perspective* (Randal E. Bryant & David R. O'Hallaron, 3rd ed., 2015) | ISBN `978-0-13-409266-9` · [csapp.cs.cmu.edu](https://csapp.cs.cmu.edu/) | Gold-standard bridge from C (`c-values-arrays` and upcoming C ch. 2–3) to integer representation, assembly, memory hierarchy, linking, virtual memory, and systems I/O (Stages 1b, 2, 3, 5). |

### Paywalled foundational papers

| Catalog ID | Title & Author(s) | DOI | Why it matters now |
| --- | --- | --- | --- |
| `haladyna-2002-item-writing` | *A Review of Multiple-Choice Item-Writing Guidelines for Classroom Assessment* (Haladyna, Downing & Rodriguez, 2002) | [doi:10.1207/S15324818AME1503_5](https://doi.org/10.1207/S15324818AME1503_5) | 31 evidence-backed item-writing rules for auditing quiz stems, plausibility of distractors, and avoiding cueing across all 147 live blocks. |
| `sorva-2013-notional-machines` | *Notional Machines and Introductory Programming Education* (Juha Sorva, 2013) | [doi:10.1145/2483710.2483713](https://doi.org/10.1145/2483710.2483713) | Foundational review of notional machines (explicitly complements the acquired ITiCSE 2020 working-group report `fincher-2020-notional-machines`). |
| `dunlosky-2013-learning-techniques` | *Improving Students' Learning With Effective Learning Techniques* (Dunlosky et al., 2013) | [doi:10.1177/1529100612453266](https://doi.org/10.1177/1529100612453266) | Primary evidence review behind distributed practice, practice testing, interleaved practice, and self-explanation in Python Desk's review scheduler (`model.mjs`). |
| `chi-1989-self-explanations` | *Self-Explanations: How Students Study and Use Examples in Learning to Solve Problems* (Chi et al., 1989) | [doi:10.1207/s15516709cog1302_1](https://doi.org/10.1207/s15516709cog1302_1) | Primary study motivating prediction-divergence and worked-example self-explanation prompts (Finding 15). |
| `ainsworth-2006-deft` | *DeFT: A Conceptual Framework for Considering Learning with Multiple Representations* (Shaaron Ainsworth, 2006) | [doi:10.1016/j.learninstruc.2006.03.001](https://doi.org/10.1016/j.learninstruc.2006.03.001) | Primary framework for designing multi-view visualisations (equation + graph + code trace + physical diagram) without overloading learners (Finding 16). |
| `roediger-karpicke-2006-retrieval` | *Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention* (Roediger & Karpicke, 2006) | [doi:10.1111/j.1467-9280.2006.01693.x](https://doi.org/10.1111/j.1467-9280.2006.01693.x) | Primary retrieval-practice evidence behind Python Desk's delayed review separation (Finding 18). |

---

## Tier 2: core STEM, CS, and domain-pedagogy depth

High value when deepening existing Maths, Physics, Algorithms, Architecture, or Distributed Systems chapters:

### Books

| Catalog ID | Title & Author(s) | Edition / ISBN / URL | What it adds beyond open copies |
| --- | --- | --- | --- |
| `strang-linear-algebra-6e` | *Introduction to Linear Algebra* (Gilbert Strang, 6th ed., 2023) | ISBN `978-1-7331466-7-8` · [math.mit.edu/~gs/linearalgebra/](https://math.mit.edu/~gs/linearalgebra/) | Canonical four-fundamental-subspaces view, SVD, positive-definite matrices, and geometric intuition supplementing `interactive-linear-algebra` and `fcla-beezer`. |
| `clrs-4e` | *Introduction to Algorithms* (Cormen, Leiserson, Rivest & Stein, 4th ed., 2022) | ISBN `978-0-262-04630-5` · [MIT Press](https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/) | Encyclopaedic treatment of loop invariants, Master Theorem recurrences, sorting lower bounds, graph algorithms, and amortised bounds alongside `erickson-algorithms` and `open-data-structures`. |
| `hennessy-patterson-cod-riscv` | *Computer Organization and Design: RISC-V Edition* (Patterson & Hennessy, 2nd ed., 2020) | ISBN `978-0-12-820331-6` · [Elsevier](https://www.elsevier.com/books/computer-organization-and-design-risc-v-edition/patterson/978-0-12-820331-6) | Closes the quantitative RISC-V exercise gap (pipelines, hazards, branch prediction, cache misses, virtual memory) directly matching `riscv-isa-manual`, `ripes-riscv-sim`, and `xv6-riscv`. |
| `ddia-kleppmann` | *Designing Data-Intensive Applications* (Martin Kleppmann, 2017) | ISBN `978-1-4493-7332-0` · [dataintensive.net](https://dataintensive.net/) | Full storage-engine, encoding, replication, partitioning, transactions, and consensus synthesis for Stage 7 Distributed Systems (extending Kleppmann's open Cambridge notes `kleppmann-distributed-systems`). |
| `hermans-2021-programmers-brain` | *The Programmer's Brain: What Every Programmer Needs to Know About Cognition* (Felienne Hermans, 2021) | ISBN `978-1-61729-867-7` · [manning.com](https://www.manning.com/books/the-programmers-brain) | Bridges Cognitive Load Theory (`paas-2020-clt`), chunking, beacons, and working memory directly to reading, tracing, and debugging code. |

### Paywalled STEM-education & CS-visualisation papers

| Catalog ID | Title & Author(s) | DOI | What it informs |
| --- | --- | --- | --- |
| `sorva-2013-visualization-review` | *A Review of Generic Program Visualization Systems for Introductory Programming Education* (Sorva, Karavirta & Malmi, 2013) | [doi:10.1145/2490822](https://doi.org/10.1145/2490822) | Design lessons from 46 program-visualisation tools (engagement taxonomy, avoiding passive watching) for `study-figures.mjs` and future tracing visualisers. |
| `hestenes-1992-fci` | *Force Concept Inventory* (Hestenes, Wells & Swackhamer, 1992) | [doi:10.1119/1.2343497](https://doi.org/10.1119/1.2343497) | Taxonomy of Newtonian force misconceptions (`physics-forces`, `physics-equilibrium`). Note: PhysPort keeps the test items themselves non-public to preserve assessment validity—do not publish FCI items verbatim. |
| `sfard-1991-reification` | *On the Dual Nature of Mathematical Conceptions: Reflections on Processes and Objects* (Anna Sfard, 1991) | [doi:10.1007/BF00302715](https://doi.org/10.1007/BF00302715) | Explains why learners struggle to move from procedural steps (computing a matrix product or derivative) to treating functions/matrices as mathematical objects (`math-linear`, `math-calculus`, Python higher-order functions). |
| `sierpinska-2000-linear-algebra` | *On Some Aspects of Students' Thinking in Linear Algebra* (Anna Sierpinska, 2000) | [doi:10.1007/0-306-47224-4_8](https://doi.org/10.1007/0-306-47224-4_8) | Synthesises the three thinking modes in linear algebra (synthetic-geometric, analytic-arithmetic, analytic-structural) and the obstacle of formalism (`math-linear`). |
| `carlson-2002-covariation` | *Applying Covariational Reasoning While Modeling Dynamic Events* (Carlson et al., 2002) | [doi:10.2307/4149958](https://doi.org/10.2307/4149958) | Five-level framework for how learners reason about rates of change, accumulation, and concavity (`math-calculus`, `physics-motion`). |

---

## Tier 3: advanced subjects and future roadmap stages

Useful later when expanding Physics to upper-division depth or adding a Compilers / Language Design strand:

| Catalog ID | Title & Author(s) | Edition / ISBN / URL | When it becomes important |
| --- | --- | --- | --- |
| `taylor-classical-mechanics` | *Classical Mechanics* (John R. Taylor, 2005) | ISBN `978-1-891389-22-1` · [University Science Books](https://uscibooks.aip.org/books/classical-mechanics/) | Upper-division mechanics, coupled oscillations, non-inertial frames, and numerical ODEs beyond `openstax-university-physics` and `mit-8.01sc`. |
| `griffiths-electrodynamics-5e` | *Introduction to Electrodynamics* (David J. Griffiths, 5th ed., 2023) | ISBN `978-1-009-39775-9` · [Cambridge University Press](https://www.cambridge.org/highereducation/books/introduction-to-electrodynamics/3AB220820DBB628E5A43D52C4B011ED4) | Deepening E&M conceptual clarity and checking edge cases across `physics-electric-fields`, `physics-circuits`, `physics-magnetic-fields`, and `physics-induction`. |
| `cooper-torczon-compilers-3e` | *Engineering a Compiler* (Keith D. Cooper & Linda Torczon, 3rd ed., 2022) | ISBN `978-0-12-815412-0` · [Elsevier](https://www.elsevier.com/books/engineering-a-compiler/cooper/978-0-12-815412-0) | SSA, dataflow analysis, instruction scheduling, and register allocation extending our open compiler texts (`crafting-interpreters` and `essentials-of-compilation`). |

---

## Number Theory and Cryptography

Added 2026-12-04 for the planned strand in [number-theory-crypto.md](../research/roadmap-plan/number-theory-crypto.md). The open texts it needs are already catalogued and restore with `sync-library.mjs`. These are the items only the owner can get, best first:

| Catalog ID | Title & Author(s) | Edition / ISBN / URL | Why it matters |
| --- | --- | --- | --- |
| `crisman-ntic` | *Number Theory: In Context and Interactive* (Karl-Dieter Crisman, 2024/6 edition) | Free: [math.gordon.edu/ntic](https://math.gordon.edu/ntic/) | **Free, CC BY-ND 4.0.** No direct PDF link could be found automatically. Save the PDF from the site to `library/sources/crisman-ntic/` and the record can switch to acquired. |
| `hoffstein-pipher-silverman-2e` | *An Introduction to Mathematical Cryptography* (Hoffstein, Pipher & Silverman, 2nd ed., 2014) | ISBN `978-1-4939-1710-5` · [Springer](https://link.springer.com/978-1-4939-1710-5) | **Buy this first.** The standard undergraduate text that builds Diffie–Hellman, RSA, primality testing and their attacks from number theory, at exactly the strand's level. |
| `zazkis-campbell-1996-divisibility` | *Divisibility and Multiplicative Structure of Natural Numbers* (Zazkis & Campbell, 1996) | JRME 27(5), 540–563 (JSTOR or NCTM access) | The founding study of how learners reason about divisibility. The plan's structural checkpoints rest on it. |
| `silverman-friendly-nt-4e` | *A Friendly Introduction to Number Theory* (Joseph H. Silverman, 4th ed., 2012) | ISBN `978-0-321-81619-1` · [author page](https://www.math.brown.edu/~jhs/frint.html) | A first course taught by experiment, conjecture and proof, with RSA and successive squaring. The model for learner-facing tone. |
| `paar-pelzl-guneysu-2e` | *Understanding Cryptography* (Paar, Pelzl & Güneysu, 2nd ed., 2024) | [Springer](https://link.springer.com/978-3-662-69006-2) | Current and engineering-minded, including post-quantum algorithms. Grounds the strand's closing note on what replaces RSA and DH. |
| `katz-lindell-3e` | *Introduction to Modern Cryptography* (Katz & Lindell, 3rd ed., 2020) | ISBN `978-0-8153-5436-9` · [author page](https://www.cs.umd.edu/~jkatz/imc.html) | The reference for what "secure" means and why textbook RSA falls short. Graduate-leaning; lowest priority here. |

---

## Reference-only items you do NOT need to buy or download

These remaining reference-only records in `catalog.mjs` are already free to read online and are kept uncopied on purpose to honour author or licence requests:

- `ostep` (*Operating Systems: Three Easy Pieces*) — authors ask courses to link directly to their hosted chapters at [research.cs.wisc.edu/wind/OSTEP/](https://research.cs.wisc.edu/wind/OSTEP/).
- `dive-into-systems` (*Dive into Systems* v1.2) — full CC BY-NC-ND 4.0 single-page book online at [diveintosystems.org/singlepage/](https://diveintosystems.org/singlepage/).
- `nand2tetris` (*From Nand to Tetris*) — online projects at [nand2tetris.org](https://www.nand2tetris.org/); authors request keeping solutions private.
- `driscoll-braun-fnc` (*Fundamentals of Numerical Computation*) — free online textbook at [fncbook.com](https://fncbook.com/) (SIAM copyright on prose); its MIT companion Python code is already acquired locally as `fncbook-py`.
- `cs2023-curricula` (*ACM/IEEE/AAAI CS2023 Final Report*) — free to read online at [csed.acm.org/final-report/](https://csed.acm.org/final-report/) (All Rights Reserved).
- `composing-programs-3e` and `python-tutor` — free online references with unverified redistribution terms; link rather than copy.

---

## How to add an item once you have it on your PC

Everything under `library/sources/` is ignored by Git so personal/licensed copies stay strictly on your local machine and are never pushed to GitHub.

1. Create the matching folder under `library/sources/<catalog-id>/` (for example, `library/sources/haladyna-2002-item-writing/`).
2. Save the PDF there as `paper.pdf` (for articles) or `book.pdf` (for books), and add a short `PROVENANCE.txt` recording where and when you obtained it and its copyright/licence terms (e.g., `Personal licensed copy — do not redistribute or quote verbatim beyond fair use`).
3. If you want agents on your local machine to index and verify it:
   - Keep `catalog.mjs` honest on GitHub: for **open-access / free human-download PDFs** (`rangkuti-2022-pulse`, `podolefsky-2010-phet`, `qian-lehman-2017-misconceptions`, `how-people-learn-ii`), flip `acquired: true`, add `paths: ['paper.pdf']` (or `book.pdf`), inspect it, and run:
     ```powershell
     .\outputs\python-tutor\windows\node.exe library/tools/verify-library.mjs
     .\outputs\python-tutor\windows\node.exe library/tools/write-manifest.mjs
     ```
   - For **paid commercial books or paywalled publisher copies** (`csapp-3e`, `stroustrup-tour-cpp-3e`, `haladyna-2002-item-writing`, etc.), keep the copy locally inside `library/sources/<id>/` for reading and note-taking (agents can read it with `library/tools/pdf-text.mjs`), and record distilled findings with citations in [`library/FINDINGS.md`](FINDINGS.md) without copying proprietary prose or publishing SHA-256 hashes of personal ebooks if you prefer to keep `acquired: false` in the public catalog.
