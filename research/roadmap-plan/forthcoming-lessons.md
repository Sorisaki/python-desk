# Forthcoming roadmap lessons

Status: **plan, 2026-12-02**. The roadmap shows nine planned areas (Shell & Git, C, architecture, systems programming, operating systems, concurrency, performance, kernel, distributed). This page says which lessons come next and why, in prerequisite order. The machine-checked version is [roadmap-prerequisites.mjs](../../outputs/python-tutor/public/roadmap-prerequisites.mjs); run `node tools/prerequisite-coverage.mjs` from `outputs/python-tutor` for the current state.

## Rules for every new lesson

1. **Prerequisites first.** An area's entry needs come from the [systems knowledge map](../python-desk-systems-knowledge-map.md). A need is met by named live blocks, by an earlier area, or it is a gap. Fill a gap before the lessons that depend on it. The test refuses a live course that still has a gap, and refuses a filled gap that is still marked as one.
2. **At least the quality of the lessons around it.** `node tools/lesson-audit.mjs --lesson <block-id>` lists every feature of a block and what its course requires. `tests/lesson-audit.test.mjs` holds every block to its course's bar. A Maths block, for example, needs prose, a runnable example with observed output, a checkpoint that explains each wrong option, a predict prompt, a trace table, a reflection, a lesson note, an interactive figure, a companion book chapter and a Practice task.
3. **Small PRs.** One gap block or one chapter per PR, each with its own handoff note.

## Files a new Maths block touches

Steps 2 and 3 each changed the same places. Copy `math-bitwise` as the pattern.

| File (under `outputs/python-tutor`) | What to add |
| --- | --- |
| `public/math-<strand>.mjs` | The `mathBlock(...)` (prose, example and observed output, checkpoint, `predict`, trace table, `mistakes`, `reflection`) and its `readings` entry. The reading heading must equal the book chapter title. |
| `public/math-book-<strand>.mjs` | The chapter (parts with example, check, questions and source) before the supplement, and an optional `codingTask` exported for Practice |
| `public/math-model.mjs` | Import that task and add it to `bank` |
| `public/math-figures.mjs` | A pure trace function and a figure entry whose `places` name the block and one chapter part |
| `public/lesson-notes-math.mjs` | Key idea, words to know and a common mistake that does not answer the checkpoint |
| `public/math-guides.mjs` | One `starts` line saying what to know first |
| `public/roadmap-prerequisites.mjs` | Move the need from `gap` to `lessons`, and keep the `plannedBlocks` title equal to the block title |
| `tests/math-book.test.mjs` | Raise the run count by the chapter's examples; check tables and answers independently; run the exercise against an alternative answer and plausible mistakes |
| `tests/study-figures.test.mjs`, `tests/roadmap-locate.test.mjs` | An independent model of the figure; raise the bank count by one |
| `browser-tests/discrete-figures.spec.mjs` (or the strand's spec) | The figure at its lesson and reading routes |

Then run `node tools/lesson-audit.mjs --lesson <id>` and `node tools/prerequisite-coverage.mjs`.

## Order

| Step | What | Fills | Why now |
| --- | --- | --- | --- |
| 1 ✓ | Authoring checks: lesson audit and prerequisite coverage (this PR) | — | Makes every later step cheaper to write and review |
| 2 ✓ | Discrete block `math-binary-representation`: place value in base 2 and 16, fixed width, two's complement as arithmetic mod 2ⁿ, wrap-around | C, architecture | The only gap before C. Builds directly on `math-modular` |
| 3 ✓ | Discrete block `math-bitwise`: and, or, xor, not per bit, masks, shifts | architecture | Builds on truth tables and step 2 |
| 4 ✓ | **C course, chapter 1**: values and arrays with explicit sizes, `sizeof`, fixed-width integer wrap, arrays and bounds | promotes the C star | The bundled Clang already compiles C17 to WASI, so lessons run offline. Needs a C mode in the runner and a new track: a good Spec then build split with Codex |
| 5 ✓ | C chapter 2 ✓: pointers, addresses and lifetime; chapter 3 ✓: strings and parsing a record, porting the Python stream report | C | The knowledge map's first userspace project |
| 6 ✓ | Discrete block `math-measurement-spread` (2026-12-03, with a `python-sorted-middle` bridge): median, spread and outliers in repeated timings | performance, distributed | Needed before any measured performance claim |
| 7 | Shell & Git | shell | Every entry need is met, but the app has no shell sandbox. Lessons would simulate pipelines and diffs on recorded output. Needs an owner decision on that approach |

Architecture, systems, OS, concurrency, kernel and distributed systems wait on C and Shell. Concurrency is closest: four of its five needs are met already, and the last is one scheduling model from OS.

## Quality backlog the audit found

`node tools/lesson-audit.mjs` prints these on every run.

- **C++**: all 30 blocks have under 120 words of prose (median about 60), against 184 in Physics. Three bridge blocks have one paragraph, and two have no Practice task with their objective.
- **Python**: 19 of 51 blocks have no runnable example, 21 have no predict prompt, and one has no quiz item.
- **Physics**: three blocks (`physics-measure`, `physics-components`, `physics-supports`) are not measured by any quiz item.
- **Maths**: `math-matrix-rows` has 83 words of prose, the only Maths block under 120. Maths quizzes are single-objective application checks by design, so most blocks are measured only by their checkpoint and Practice.

## C course

Chapter 1, **Values, sizes and arrays** (`c-values-arrays`), is step 4. It is a live course at `/c`, so the roadmap shows C as a course instead of a planned area.

- **Runtime.** `executeC` in `runtime/cpp/engine.mjs` compiles with the bundled `clang -std=c17` through the same worker as C++. The target is 32-bit WebAssembly: `int`, `long`, `size_t` and addresses are 4 bytes. Lessons say so wherever a size shows up in output.
- **Quality bar.** `bars.c` in `tools/lesson-audit.mjs` starts above C++. Every block needs prose of at least 120 words, an example, a checkpoint that explains each wrong option, a predict prompt, a trace table, a reflection, a note, Practice and a quiz item. Figures and readings are optional for now.
- **Pattern for the next chapter.** Copy `public/c-course.mjs`: `block(...)` plus `teaching`, a `choice` checkpoint with `mistakes`, `functionTask` exercises with a C driver, and chapter quiz items. Add notes to `public/lesson-notes-c.mjs`, and add the browser check to `browser-tests/c-course.spec.mjs`. `tests/c-course.test.mjs` compiles every example and exercise, and it lists the mistakes each exercise must refuse.
- **Chapter 2 (2026-12-03).** **Pointers, addresses and lifetime** (`c-pointers-memory`): `c-pointer-address`, `c-pointer-params`, `c-pointer-arithmetic`, `c-lifetime`. The `memory` figure in `public/c-figures.mjs` draws an array as addressed cells with a one-past-the-end slot, and sits on `c-arrays`, `c-bounds` and `c-pointer-arithmetic`. Examples never print a raw `%p`, because addresses change between runs; they print comparisons, distances and sizes.
- **Chapter 3 (2026-12-03).** **Strings and parsing a record** (`c-strings-records`): `c-strings`, `c-string-copy`, `c-parse-record`, `c-stream-report`. It ports the Python stream report and introduces struct, sscanf and fgets in the lesson that first needs each. The `string` figure contrasts snprintf with strcpy on a fixed buffer. Not yet read against the library's C texts (`modern-c`, `beej-c`, `dive-into-systems`); their copies are on the owner's PC.
- **Next.** Figures on the remaining seven C blocks would let the C bar gain `figure`. Then step 6.
