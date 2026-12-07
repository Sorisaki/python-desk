# Domain Grounding Guide: Python, Algorithms & CS Pedagogy

- **Domains:** `programming`, `algorithms`, `pedagogy`, `tooling`
- **Course links:** `python`
- **Coverage matrix:** [python-desk-knowledge-coverage.md](../../research/python-desk-knowledge-coverage.md)
- **Updated:** `2026-12-06`

## Scope & audience

Governs all 17 live chapters (51 lesson blocks) of the `python` track—from `expressions`, `conditionals`, `loops`, `functions`, `lists`, and `debugging` through `python-text`, `python-transform-records`, `python-testable-functions`, `python-repeated-pairs`, `python-combine-totals`, `python-search`, `python-insertion-sort`, `python-stack-queue`, `python-graph-hops`, `python-stream-cursor`, and `python-stream-processing`—together with the cross-cutting CS pedagogy, notional-machine, cognitive-load, and assessment rules shared across Python, C++, and C.

Assumes no prior programming background at `expressions`; develops iterative control, reference/alias reasoning, specification-based testing, sorting/searching invariants, breadth-first graph reachability, and one-pass iterator processing without requiring recursion or class hierarchies. Behavioral claims follow Python 3.14 semantics (`python-3.14-docs`) under Python Desk's stdlib-only Pyodide runner (`pyodide`); asymptotic bounds and invariants follow `open-data-structures`, `erickson-algorithms`, `pythonds3`, `opendsa`, and `mit-6.042j` (while commercial authorities remain uninspected references).

## Catalog sources

| Catalog ID | Role in this strand | Access / redistribution | Local TOC focus |
| --- | --- | --- | --- |
| `python-3.14-docs` | Authoritative 3.14 execution, data-model, `io`, and stdlib semantics | `open` / `remixable` | `reference/executionmodel.txt`, `datamodel.txt`, `tutorial/` |
| `think-python-3e` | Novice progression, names/values/objects, dictionary & debugging idioms | `open` / `remixable` | Ch. 1–2 (assignment/expressions), Ch. 15–16 (objects), lists/dicts/debugging |
| `openstax-python` | Beginner checkpoints and worked code across strings, dicts, files | `open` / `remixable` | Fundamentals, collections, files |
| `mit-6.100l` | Course pacing comparison (functions, aliasing/mutation, testing) | `open` / `remixable` | Lecture notes & PSets |
| `cs50p` | Input/output specification formatting and test-contract clarity | `open` / `remixable` | Notes & PSet specs (sampled pages) |
| `htdp-part-one` | Systematic function design recipe (signature, purpose, examples, tests) | `open` / `quote-verbatim` | Part I, Ch. 3 & Ch. 6 (quote only) |
| `sicp-2e` | Substitution vs. environment evaluation models and stream abstraction | `open` / `remixable` | Substitution/environment evaluation & streams |
| `open-data-structures` | Asymptotic cost proofs, loop invariants, stacks/queues, BFS, sorting | `open` / `remixable` | Array/deque, search, sort, graph sections |
| `pythonds3` | Interactive Python data-structure and BFS/search lesson sequencing | `open` / `remixable` | SortSearch, LinearStructures, Graphs |
| `erickson-algorithms` | Formal correctness arguments, loop invariants, and bound caveats | `open` / `remixable` | Invariants, divide-and-conquer, graphs |
| `opendsa` | Explanation + stepped trace + proficiency exercise integration patterns | `open` / `remixable` | Search, sorting, stack/queue RST & JSAV models |
| `mit-6.042j` | Induction, loop-invariant soundness, graph reachability proofs | `open` / `remixable` | Proof & graph chapters |
| `carpentries-python-gapminder` | Episode structure (question → live step → challenge) & misconception notes | `open` / `remixable` | Episodes & instructor notes |
| `teaching-tech-together` | Cognitive load chunking, concept maps, and practitioner assessment design | `open` / `remixable` | Chunking, concept maps, misconceptions |
| `carpentries-instructor-training` | Diagnostic MCQs grounded in misconceptions, faded worked examples | `open` / `remixable` | Practice-learning & preparation episodes |
| `lister-2004-reading-tracing` | Reading/tracing prerequisite evidence and `return` vs. `print` finding | `open` / `read-only` | Tracing & misconceptions findings (`FINDINGS.md` #1–#2) |
| `berry-kolling-2013-notional-machine` | Explicit simplified notional-machine design rationale | `open` / `read-only` | Abstract & design rationale (`FINDINGS.md` #3) |
| `fincher-2020-notional-machines` | Catalogue of notional machines (boxes, reference arrows, stacks, cursors) | `open` / `read-only` | Notional machine forms & explicit limits |
| `xie-2019-theory-of-instruction` | Incremental four-skill sequence (trace → syntax → read templates → write) | `open` / `read-only` | Four-skill framework & bad-vs-fixed tables (`FINDINGS.md` #21) |
| `xie-2018-cs1-curriculum-archive` | Open memory-table traces, syntax-repair exercises, and rubric templates | `open` / `remixable` | `learning_materials/` & `assessment/` |
| `sentance-2019-primm` | PRIMM cycle (Predict-Run-Investigate-Modify-Make) across 13 schools | `open` / `read-only` | PRIMM sequence & solo-study prompt caveat |
| `izu-schulte-2019-comprehension` | 12-cell Block Model (scope × surface/execution/function) | `open` / `read-only` | Block Model coverage grid (`FINDINGS.md` #22) |
| `margulieux-2020-subgoals` | Subgoal-labeled worked examples cutting CS1 withdrawal/failure rates | `open` / `remixable` | Subgoal design & Table 8–9 outcomes (`FINDINGS.md` #23) |
| `ericson-2022-parsons` | Parsons problems (2D, distractors, faded) bridging worked examples to coding | `open` / `read-only` | Review synthesis & transfer limits (`FINDINGS.md` #24) |
| `bijlsma-2021-student-testing` | Novices' 79% testing overconfidence and code-bound test design | `open` / `read-only` | Survey & interview findings (`FINDINGS.md` #25) |
| `paas-2020-clt` | Cognitive Load Theory: split-attention, worked-example, and guidance-fading | `open` / `read-only` | Integrated visual/trace rules (`FINDINGS.md` #24) |
| `mckenna-2018-mcq-vs-crq` | Formative value of MCQs vs. summative overestimation vs. CRQs | `open` / `read-only` | MCQ vs. CRQ findings & 3-option rule (`FINDINGS.md` #20) |
| `lee-2025-cs-distractors` | Misconception-grounded distractor plausibility rubric | `open` / `read-only` | Python/CS distractor analysis (`FINDINGS.md` #20) |
| `pelchen-lister-2019-explain-plain-english` | Vocabulary distinguishing mechanism abstraction from syntax restatement | `open` / `read-only` | Word-frequency discussion (`FINDINGS.md` #6) |
| `inquisitive-editor-2021` | Prediction-before-run intervention targeting behaviour misconceptions | `open` / `read-only` | Abstract & misconception triggers (`FINDINGS.md` #4) |
| `singh-2013-automated-feedback` | Minimal-correction feedback using reference solution + mistake fixtures | `open` / `read-only` | Abstract & repair model (`FINDINGS.md` #5) |
| `keuning-2018-feedback-review` | Automated programming feedback taxonomy and hint calibration | `open` / `read-only` | Feedback-type taxonomy |
| `burkhardt-1997-mental-representations` | Surface text representation vs. goal-level situation model | `open` / `read-only` | Abstract only (`FINDINGS.md` #7) |
| `luxton-reilly-2018-review` | Systematic CS1 review warning on small/short empirical studies | `open` / `read-only` | Method & evidence-thinness caveat (`FINDINGS.md` #8) |
| `patall-2010-classroom-choice` | Bounded choice effects on perceived competence and unit performance | `open` / `read-only` | Crossover design & scope limit |
| `software-engineering-at-google` | Unit-testing, contract boundaries, and long-lived test design | `open` / `quote-verbatim` | Testing chapters (quote only) |
| `missing-semester` | Tracebacks, profiling mindset, and CLI/stream literacy bridge | `open` / `remixable` | Debugging & profiling notes |
| `pyodide` | Browser Web Worker isolation, interrupt handling, and JS interop | `open` / `remixable` | Worker & interrupt docs |
| `hypothesis-docs` | Authoring-time property shrinking to discover discriminating test fixtures | `open` / `remixable` | Core strategies & shrinking guides |
| `python-tutor` | Reference mental visualiser (frames, heap objects, reference arrows) | `restricted` / `read-only` | External visual check (not read) |
| `composing-programs-3e` | Environment diagrams and abstraction ladder above Python Desk ceiling | `restricted` / `read-only` | Online reference only (not read) |
| `clrs-4e` | Asymptotic notation, loop invariants, sorting, BFS encyclopaedia | `restricted` / `read-only` | Uninspected / wishlist |
| `qian-lehman-2017-misconceptions` | Taxonomy of introductory CS misconceptions | `restricted` / `read-only` | Abstract only / wishlist |
| `sorva-2013-notional-machines` | Foundational notional-machine framework | `restricted` / `read-only` | Abstract only / wishlist |
| `fincher-robins-2019-cer-handbook` | Computing education research synthesis | `restricted` / `read-only` | Uninspected / wishlist |
| `hermans-2021-programmers-brain` | Cognition of reading, chunking, beacons, and debugging | `restricted` / `read-only` | Uninspected / wishlist |
| `haladyna-2002-item-writing` | 31-rule taxonomy for MCQ stems and distractors | `restricted` / `read-only` | Abstract only / wishlist |
| `dunlosky-2013-learning-techniques` | Practice testing and distributed review utility synthesis | `restricted` / `read-only` | Abstract only / wishlist |
| `cs2023-curricula` | Competency and knowledge-area audit reference (SDF, AL, SE) | `restricted` / `read-only` | Online report (sampled) |

## Canonical notation & conventions

- **Notional machine (frames, names, objects):** Python executes statements inside call *frames* mapping *names* to *objects* in storage (`python-3.14-docs` execution/data model, `berry-kolling-2013-notional-machine`, `fincher-2020-notional-machines`). Assignment `x = expr` evaluates `expr` completely first, then binds `x` to that object; it never creates an algebraic link between variables or mutates previous aliases.
- **Mutation vs. rebinding:** Subscript/method updates (`view[0] = 6`, `saved.append(7)`) mutate the shared list object seen through every alias. Rebinding (`view = [2]`) points only `view` to a new list. `xs.copy()` creates a shallow copy of outer slots only; nested mutable items remain shared (`lists-shared-state`).
- **Ambiguity traps:**
  - `=` (name binding) vs. `==` (value equality) vs. `is` (object identity, reserved here for `is None` / `is not None`).
  - `print(...)` (side-effect writing text to stdout and evaluating to `None`) vs. `return ...` (terminating the active call frame and delivering a value to the caller).
  - **"Order"** (`py-record-order`, `py-structure-serve`, `py-search-cost`): distinguish (1) *comparison sort order* (`sorted(rows, key=...)`, guaranteed stable by Timsort on exact key ties), (2) *arrival / service order* (FIFO queue vs. LIFO stack), (3) *evaluation order* (nested expressions and short-circuit `and`/`or`), and (4) *asymptotic work scaling* ($O(n)$ scan vs. $O(\log n)$ halving vs. $O(n^2)$ shifts).
  - **Division & remainder:** `/` always yields `float`; `//` floors toward $-\infty$ and `%` matches the divisor sign (`(-7) % 5 == 3`, `(-7) // 5 == -2`), contrasting directly with C/C++ truncation toward zero.
- **Half-open intervals & slices:** Python Desk locks `[lo, hi)` across `range(start, stop, step)`, slices `xs[a:b]`, binary-search bounds (`lo = 0`, `hi = len(values)`), and insertion-sort sorted prefix `[0, i)`. Under `[lo, hi)`, emptiness is `lo == hi`, length is `hi - lo`, and midpoint is `lo + (hi - lo) // 2` (written `(lo + hi) // 2` in arbitrary-precision Python).
- **Text normalisation & aggregation:** Boundary normalisation uses `.strip().casefold()` (`python-text`), preserving internal spaces and handling caseless Unicode equivalence (e.g., `"Straße"` and `"STRASSE"`) where `.lower()` fails. Dictionary accumulation uses `counts.get(key, 0) + 1`, checking membership (`key not in seen`) rather than truthiness so a stored `0` is never mistaken for absent.
- **Runtime constraints:** Learner code runs in a stdlib-only Pyodide 3.14 worker (`runtime/harness.mjs`); `numpy`, `scipy`, `sympy`, `networkx`, and `pandas` are **not** bundled on disk (`FINDINGS.md` #30). Queue exercises teach the `front` cursor index (`items[front:]`) cleanly alongside `collections.deque` tradeoffs (`py-structure-index`).

## Core theorems, hypotheses & edge cases

1. **Scope, initialization & early-exit guards:** Accumulators and result lists must be initialized *once* before a loop; empty inputs (`[]`, `""`) must skip loop bodies cleanly and return neutral defaults (`0`, `[]`, `{}`). Early `return` inside a search (`has_negative`) is valid **only** on positive witness detection; returning on the first element prevents checking later entries (`debugging-cases`).
2. **Lower-bound binary search (`py-search-half`):**
   - *Hypotheses:* Requires a monotonically nondecreasing sequence. Maintaining `[0, lo) < limit` and `[hi, n) >= limit` preserves the undecided window `[lo, hi)`.
   - *Progress & duplicates:* Updating `lo = mid + 1` on `values[mid] < limit` and `hi = mid` otherwise guarantees `hi - lo` strictly decreases because `lo <= mid < hi`. Setting `lo = mid` loops infinitely when `hi == lo + 1`. Stopping immediately on `values[mid] == limit` finds *some* match (e.g., index `2` in `[2, 5, 5, 5, 9]`) rather than the *first* qualifying index (`1`); unsorted input (`[2, 9, 5, 1]`) silently breaks the partition invariant.
3. **Insertion sort (`python-insertion-sort`):** Before pass `i`, `values[0:i]` holds the first `i` elements in nondecreasing order. Shifting only while `j > 0 and values[j - 1] > current` (strict `>`) preserves relative order of equal keys (stability) and costs $\Theta(n)$ on already-sorted input vs. $\Theta(n^2)$ on reversed input (`open-data-structures`, `erickson-algorithms`).
4. **Breadth-first search (`python-graph-hops`):** Unweighted shortest-path distances hold **iff** vertices are placed in `dist` / `visited` at *enqueue* time rather than dequeue time (marking on dequeue re-enqueues shared neighbours exponentially on diamonds) and edge costs are uniform (`1` hop). Disconnected vertices remain absent from `dist`.
5. **One-pass stream contracts (`python-stream-cursor`, `python-stream-processing`):**
   - Iterators (generators, open text files) maintain stateful cursor position; a second traversal yields `[]`, and `break` consumes the sentinel item before returning.
   - Preserve 1-based physical line numbers (`enumerate(lines, 1)`) before skipping blank/whitespace lines (`not line.strip()`).
   - Keep `try ... except ValueError` narrowly around `int(...)` so structural bugs (`KeyError`, `TypeError`) fail loudly instead of turning into malformed-data entries (`py-stream-recover`).
   - Separate missing input (`[]`) from nonempty input with zero qualifying items (`[0, -3]`) before filtering (`py-check-delivery-status`).

## Misconceptions & exercise calibration

- **Tracing & `return` vs. `print` (`lister-2004-reading-tracing`, `FINDINGS.md` #1–#2):** Novices frequently pass syntax drills yet fail systematic state tracing and confuse printing with returning. Keep prediction checkpoints as scored evidence and include mistake fixtures that print the expected answer while returning `None`.
- **Hidden state models (`berry-kolling-2013-notional-machine`, `fincher-2020-notional-machines`, `inquisitive-editor-2021`, `FINDINGS.md` #3–#4, #9):** Beginners assume variable assignments link variables algebraically (`reading = charge; charge -= 2` updating `reading`), loops run at least once, or shallow `.copy()` clones nested lists. Require explicit state-table predictions before execution.
- **Four-skill progression & PRIMM (`xie-2019-theory-of-instruction`, `sentance-2019-primm`, `FINDINGS.md` #21):** Sequence concepts as S1 (trace semantics) → S2 (syntax, contrasting bad vs. fixed snippets) → S3 (recognising templates: accumulator, filter, early-exit search, grouping dict, top-k sort) → S4 (writing with templates). In solo browser study, replace classroom peer talk with explicit prediction and reflection prompts.
- **Comprehension beyond text surface (`izu-schulte-2019-comprehension`, `burkhardt-1997-mental-representations`, `pelchen-lister-2019-explain-plain-english`, `FINDINGS.md` #6–#7, #22):** Audit tasks against Schulte's 12-cell Block Model so lessons ask about execution *relations* (loop + guard interaction) and macrostructure *purpose* ("what contract does this function enforce?"), rewarding concise mechanism descriptions rather than keyword restatement.
- **Subgoal labeling & cognitive load (`margulieux-2020-subgoals`, `paas-2020-clt`, `ericson-2022-parsons`, `FINDINGS.md` #23–#24):** Label multi-step worked examples (`loops`, `python-transform-records`, `python-stream-processing`) with short consistent subgoals (e.g., *1. Normalise boundary*, *2. Guard empty/sentinel*, *3. Update state*), integrate trace tables spatially beside code to avoid split attention, and fade guidance toward independent blank-editor tasks (reserving independent unassisted tasks as the mastery gate).
- **Specification-first testing (`bijlsma-2021-student-testing`, `FINDINGS.md` #25):** Because 79% of untrained CS1 completers overestimate testing systematicity and derive cases from imagined code rather than contracts, prompt learners to identify equivalence partitions and boundaries (empty, singleton, exact threshold, late match, duplicate ties, stored `0`, missing vs. rejected) *from the specification* and test against buggy mutants.
- **Formative MCQs & misconception distractors (`mckenna-2018-mcq-vs-crq`, `lee-2025-cs-distractors`, `carpentries-instructor-training`, `FINDINGS.md` #20):** Prefer 3 tight options whose distractors each map to a named bug (off-by-one, early return, aliasing vs. rebinding, negated vs. ascending tie-break) rather than padding 4 options; treat MCQs as diagnostic checks and constructed/coding tasks as mastery proof, delivering minimal single-fixture correction notes (`singh-2013-automated-feedback`, `FINDINGS.md` #5).
- **Canonical progression curve:** Motivating anomaly / predict-first snippet → explicit frame/object or cursor notional machine → subgoal-labeled worked example → hypothesis-breaking discriminator cases (unsorted input, duplicate ties, empty handoff, exhausted iterator) → faded guided build → independent & delayed transfer tasks.

## Hosted vs. local authoring checklist

- **Hosted-safe checks:** Verify all Python 3.14 snippets, edge fixtures, and mistake models directly in Python (`node outputs/python-tutor/tools/check-content.mjs` and `tests/learn.test.mjs`, `tests/python-cs.test.mjs`, `tests/search-investigation.test.mjs`); discover minimal failing witness inputs with `hypothesis-docs` patterns offline; verify catalog IDs with `node library/tools/verify-library.mjs --schema-only`.
- **Local-vault verification:** When a local vault is available, run `node library/tools/index-toc.mjs --domain programming,algorithms,pedagogy` and inspect specific sections via `extract-section.mjs --id <id> --section "<topic>"`. Treat `htdp-part-one` and `software-engineering-at-google` as `quote-verbatim` (`NoDerivatives`), never paste prose from `read-only` research manuscripts or `cpp-core-guidelines`, and flag uninspected commercial works (`clrs-4e`, `qian-lehman-2017-misconceptions`, `sorva-2013-notional-machines`, `hermans-2021-programmers-brain`, `haladyna-2002-item-writing`) when deeper verification is needed locally.
