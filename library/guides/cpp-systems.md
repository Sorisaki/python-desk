# Domain Grounding Guide: C++ Programming & Resource Semantics

- **Domains:** `programming`, `systems`, `algorithms`
- **Course links:** `cpp`
- **Coverage matrix:** [python-desk-knowledge-coverage.md](../../research/python-desk-knowledge-coverage.md)
- **Updated:** `2026-12-06`

## Scope & audience

Governs all 10 live chapters (30 lesson blocks) of the `cpp` track—covering fundamentals (`cpp-values`, `cpp-branches`, `cpp-loops`, `cpp-functions`, `cpp-vectors`, `cpp-debug`), string/record processing (`cpp-records`, `cpp-record-tallies`), value vs. reference parameter modes (`cpp-parameter-modes`), and standard-library vector algorithms (`cpp-vector-algorithms`)—executed as single-file C++20 compiled offline to `wasm32-unknown-wasip1` by the bundled Clang/WASI toolchain (`runtime/cpp/engine.mjs`).

Assumes no C++ background at `cpp-values` and deliberately bridges learners arriving from Python (`python-text` → `cpp-records`/`cpp-record-tallies`, `python-transform-records` → `cpp-parameter-modes`/`cpp-vector-algorithms`) into explicit static types, copy vs. alias semantics, and STL iterator/comparator contracts. Rigor boundaries: language idioms and safety rules cite `cpp-core-guidelines` rule IDs (`ES.*`, `F.*`, `Con.*`, `SL.*`, `Bounds`) without copying personal-licence prose; integer conversions and low-level representation draw on `modern-c` and `beej-c`; C++20 textbook prose (`stroustrup-tour-cpp-3e`) and compiler internals (`cooper-torczon-compilers-3e`) remain uninspected commercial references.

## Catalog sources

| Catalog ID | Role in this strand | Access / redistribution | Local TOC focus |
| --- | --- | --- | --- |
| `cpp-core-guidelines` | Primary rule authority: parameter modes, bounds, RAII, `std::vector`/`std::map` | `open` / `read-only` | `ES.20`–`ES.23`, `ES.70`–`ES.79`, `ES.107`, `F.1`–`F.21`, `F.42`–`F.48`, `Con.1`–`Con.4`, `SL.con.1`–`SL.con.4`, `SL.str.*`, `SL.io.*` (cite rule IDs only) |
| `modern-c` | Signed/unsigned conversion semantics, integer widths, undefined behaviour boundaries | `open` / `quote-verbatim` | Integer representation & UB rules (`NoDerivatives`: quote only) |
| `beej-c` | Shared C/C++ integer division, stream sentinel, and expression rules | `open` / `quote-verbatim` | Expressions, conversions, stdio contrast (`NoDerivatives` prose) |
| `open-data-structures` | Asymptotic guarantees and invariants for dynamic arrays and ordered maps | `open` / `remixable` | Array-backed lists, ordered dictionaries, sorting |
| `aosabook` | Real-world C/C++ architectural trade-offs and LLVM compiler context | `open` / `remixable` | Selected system case studies |
| `perfbook` | Hardware concurrency, locking, and memory-ordering context beyond single-threaded C++ | `open` / `remixable` | Concurrency & ordering chapters (later stages) |
| `software-engineering-at-google` | C++ testing hygiene, interface contracts, and code-review sustainability | `open` / `quote-verbatim` | Testing & C++ maintenance norms (quote only) |
| `flamegraph` | Profiling stack attribution when analysing native/WASI hot paths | `open` / `remixable` | Stack collapse & sampling layout |
| `stroustrup-tour-cpp-3e` | C++20 standard exposition across containers, ranges, and ownership | `restricted` / `read-only` | Uninspected / wishlist (verify C++20 idioms locally) |
| `cooper-torczon-compilers-3e` | Compiler diagnostics, IR lowering, and optimisation reference | `restricted` / `read-only` | Uninspected / wishlist |
| `clrs-4e` | Formal algorithm invariants and strict-weak-ordering proofs | `restricted` / `read-only` | Uninspected / wishlist |
| `hermans-2021-programmers-brain` | Cognition of syntax chunking, compiler error reading, and transfer | `restricted` / `read-only` | Uninspected / wishlist |
| `cs2023-curricula` | Competency mapping across programming fundamentals and systems | `restricted` / `read-only` | Online report (sampled) |
| `xie-2019-theory-of-instruction` | Incremental S1–S4 skill ordering and bad-vs-fixed syntax repair tables | `open` / `read-only` | Four-skill model (`FINDINGS.md` #21) |
| `fincher-2020-notional-machines` | Typed storage boxes, copy vs. reference alias arrows, call frames | `open` / `read-only` | Notional machines & explicit scope limits |
| `lister-2004-reading-tracing` | Tracing prerequisite evidence and `return` vs. `std::cout` confusion | `open` / `read-only` | Tracing & `return` findings (`FINDINGS.md` #1–#2) |
| `izu-schulte-2019-comprehension` | 12-cell Block Model checking STL relation & function comprehension | `open` / `read-only` | Block Model matrix (`FINDINGS.md` #22) |
| `margulieux-2020-subgoals` | Subgoal-labeled worked examples for loops, records, and STL pipelines | `open` / `remixable` | Subgoal study (`FINDINGS.md` #23) |
| `ericson-2022-parsons` | Intermediate line-ordering scaffolding before blank-page C++ authoring | `open` / `read-only` | Parsons review (`FINDINGS.md` #24) |
| `bijlsma-2021-student-testing` | Spec-first boundary testing against off-by-one and iterator errors | `open` / `read-only` | Student testing study (`FINDINGS.md` #25) |
| `gick-holyoak-1983-analogical-transfer` | Cross-language analogy design (Python `dict` ↔ `std::map`) + analogy limits | `open` / `read-only` | Schema induction & transfer bounds (`FINDINGS.md` #17) |
| `mckenna-2018-mcq-vs-crq` | Formative 3-option MCQ checks vs. constructed C++ coding gates | `open` / `read-only` | MCQ vs. CRQ findings (`FINDINGS.md` #20) |
| `lee-2025-cs-distractors` | Misconception-grounded distractor design for C++ checkpoints | `open` / `read-only` | Distractor plausibility (`FINDINGS.md` #20) |
| `singh-2013-automated-feedback` | Minimal single-fixture correction feedback in driver-graded tasks | `open` / `read-only` | Abstract & repair model (`FINDINGS.md` #5) |
| `sentance-2019-primm` | Predict-Run-Investigate-Modify-Make cycle adapted for self-study C++ | `open` / `read-only` | PRIMM sequence (`FINDINGS.md` #21) |

## Canonical notation & conventions

- **Typed storage & initialization (`ES.20`, `ES.23`):** Every C++ variable owns a fixed compile-time type and typed storage box (`int`, `double`, `bool`, `std::string`, `std::vector<T>`, `std::map<K, V>`, `struct Entry`). Brace initialization (`int count{};`) guarantees zero-initialization of scalars rather than indeterminate garbage.
- **Parameter & loop-binding modes (`F.15`–`F.21`, `Con.1`–`Con.4`):**
  - `T` (value): allocates an independent copy (`std::vector<Entry> dispatch(std::vector<Entry> rows)`), leaving the caller's vector intact when sorted or modified.
  - `const T&` (const lvalue reference): read-only alias with zero copy (`int urgent(const std::vector<Entry>& rows)`), accepting `const` arguments.
  - `T&` (mutable lvalue reference): explicit in-out mutation of caller storage (`void applyFloor(std::vector<Entry>& rows)`).
  - Range-for loop variables mirror the same three modes: `for (auto row : rows)` copies each element (writes never reach `rows`), `for (const auto& row : rows)` inspects without copying, and `for (auto& row : rows)` mutates elements in place.
- **Standard containers & strings (`SL.con.*`, `SL.str.*`):**
  - `std::vector<T>`: `.size()` has unsigned type `std::size_t`; use `.empty()` before `.front()` / `.back()` / `[0]`; `.at(i)` bounds-checks at runtime while `[i]` does not.
  - `std::string`: `.find(',')` returns `std::string::npos` on miss; `.substr(pos, len)` takes *count*, not an exclusive end index like Python slicing (`s[a:b]`).
  - `std::map<std::string, int>`: stores keys sorted ascending lexicographically (`"Room 10"` precedes `"Room 2"`). `counts[k]` **inserts** `0` if `k` is absent and does not compile on `const std::map`; use `.find(k)` compared against `.end()` (reading `->second` only after `match != counts.end()`) or `.count(k)` / `.contains(k)` for pure lookup.
- **Iterators & algorithms:** `std::find_if(begin, end, pred)` returns `end()` when no element satisfies `pred`; guard `match != rows.end()` before `match->field` or `match - rows.begin()` (`ptrdiff_t`, cast with `static_cast<int>` if returning `int`). `std::sort(begin, end, comp)` requires a strict weak ordering (`<` / `>`, never `<=` / `>=`).
- **Arithmetic & division:** `/` on two integers truncates toward zero (`-7 / 2 == -3`, `-7 % 2 == -1`, unlike Python floor division). Assigning `double speed = distance / time;` performs integer division first unless one operand is cast before `/` (`static_cast<double>(distance) / time`).
- **Ambiguity & false-friend traps:**
  - `&` in a type (`Entry&`) declares a reference alias (cannot be rebound after initialization), whereas unary `&x` in C takes a memory address and `&&` is logical AND.
  - `=` assigns vs. `==` compares; `std::cout << x` prints text without returning a value to the caller (`return x` supplies the value).
  - Clang/WASI target (`wasm32-unknown-wasip1`): C++20 single-file execution with driver `main()`, 4-byte `int` and 4-byte pointers, deterministic `std::cin` / `std::cout` I/O.

## Core theorems, hypotheses & edge cases

1. **Three distinct error phases (`cpp-debug-phase`):**
   - *Compile time:* Undeclared names, missing semicolons, mismatched signatures, or writing through `const T&` stop compilation before execution (Clang stderr pinpoints the line).
   - *Runtime:* Checked `.at()` out-of-bounds, `std::stoi` on non-digits, or UB traps abort after compilation.
   - *Logic errors:* Unchecked `[i]` within lucky stack padding, wrong comparison operator (`>` vs. `>=`), or integer division before `double` cast compile cleanly and produce wrong output on boundary cases.
2. **Strict weak ordering for `std::sort` (`cpp-algo-compare`):** Comparator `comp(a, b)` must satisfy irreflexivity (`comp(x, x) == false`), asymmetry, and transitivity. Using `a.priority >= b.priority` or `a.name <= b.name` returns `true` for equal keys, violating strict weak ordering and triggering undefined behaviour or corruption (`cpp-algo-parts-order` directly diagnoses this).
3. **`std::string::npos` wraparound & stream mixing (`cpp-records`, `cpp-record-tallies`):**
   - `std::string::npos` is the maximum `std::size_t` value (`static_cast<size_t>(-1)`), so `comma + 1` wraps modulo $2^{32}$ (or $2^{64}$) to `0`; calling `line.substr(comma + 1)` without checking `comma == std::string::npos` silently returns the whole line.
   - Mixing formatted extraction `std::cin >> x` (which leaves the trailing `'\n'` in the stream) with `std::getline` reads an empty line unless remaining whitespace/newline on that line is consumed first.
4. **Unsigned `.size()` underflow & empty containers (`ES.107`, `SL.con.1`–`SL.con.3`):** On an empty `std::vector`, `v.size() - 1` wraps to `SIZE_MAX`, turning `i < v.size() - 1` into an out-of-bounds loop! Always check `!v.empty()`, `i + 1 < v.size()`, or `v.size() >= k`.
5. **Dual-reference requirement for element mutation (`cpp-param-mutate`):** `void f(std::vector<Entry>& rows)` followed by `for (auto row : rows)` compiles without warning yet modifies only per-iteration element copies. Both parameter `&` and loop-element `auto&` are required; conversely, `auto&` inside a value-parameter function safely mutates only the local copy (`dispatch`, `preview`).

## Misconceptions & exercise calibration

- **Typed-box copy vs. alias confusion (`fincher-2020-notional-machines`, `cpp-parameter-modes`):** Learners trained on Python object references assume passing a `std::vector` or `Entry` shares mutable state automatically, or forget `&` on the range-for loop element. Pair value, `const&`, and `&` functions with driver outputs printing `result | original` so unchanged vs. mutated caller vectors are visible side by side (`cpp-practical.mjs`).
- **Python-to-C++ analogy boundaries (`gick-holyoak-1983-analogical-transfer`, `FINDINGS.md` #17):** Explicitly contrast Python `dict` vs. C++ `std::map` (insertion on `[]`, alphabetical traversal order, `const` incompatibility) and Python slicing `s[a:b]` vs. C++ `substr(pos, count)` and negative `%` signs. Name where the analogy breaks.
- **Integer-division-before-cast (`cpp-values-divide`):** Learners expect `double speed = distance / time;` to evaluate in floating point because the LHS variable is `double`. Test with `7 / 2` (`3.0` vs. `3.5`) before formalizing operator-level promotion.
- **Xie S2 syntax-repair & subgoal calibration (`xie-2019-theory-of-instruction`, `margulieux-2020-subgoals`, `bijlsma-2021-student-testing`, `FINDINGS.md` #21, #23, #25):**
  - Contrast a minimal broken snippet against its fix (missing `!= end()` check, `<=` in `std::sort`, `for (auto row : rows)` copy bug, missing `return` inside `if` branch).
  - Label multi-step STL/map exercises with consistent subgoals (*1. Guard empty/sentinel*, *2. Filter or transform into local vector*, *3. Sort with explicit tie-break*, *4. Guard `end()` / extract field*).
  - Require spec-first test fixtures covering: empty vector/map (`0` items), single-element input, duplicate keys/names (preserving duplicates and tie order), exact inclusive boundary (`priority >= 4` at `4`), and absent target (`end()` / `"none"` / `-1`).
  - Calibrate 3-option checks (`mckenna-2018-mcq-vs-crq`, `lee-2025-cs-distractors`) so each wrong choice targets one specific error (e.g., `m[k]` vs. `m.count(k)` insertion; `auto row` vs. `auto& row`), keeping driver-compiled coding tasks as mastery proof.
- **Canonical progression curve:** Predict-first driver output (anomaly such as `double avg = 9 / 2;` or `counts["Ash"]` growing `size()`) → explicit storage-box & copy/alias notional machine → formal C++ rule & Core Guideline ID → hypothesis-breaking case (`size() == 0` underflow, equal sort keys, `const map`, `npos + 1`) → guided partial body → independent & transfer driver tasks.

## Hosted vs. local authoring checklist

- **Hosted-safe checks:** Compile and execute every C++20 snippet, mistake fixture, and driver harness via `node outputs/python-tutor/tools/check-content.mjs` and `node --test outputs/python-tutor/tests/cpp.test.mjs` (plus `learn.test.mjs`); verify Clang diagnostics for compile-error blocks; verify `## Catalog sources` IDs via `node library/tools/verify-library.mjs --schema-only`.
- **Local-vault verification:** When a local vault is present, run `node library/tools/index-toc.mjs --domain programming,systems` and inspect `cpp-core-guidelines` rule rationales (`extract-section.mjs --id cpp-core-guidelines --section "<rule>"`) and `modern-c` conversion/UB clauses. Cite rule IDs (`F.15`–`F.21`, `ES.107`, `SL.con.*`) without pasting `cpp-core-guidelines` personal-licence prose or `modern-c` `NoDerivatives` prose, and note `stroustrup-tour-cpp-3e` / `cooper-torczon-compilers-3e` as uninspected wishlist items.
