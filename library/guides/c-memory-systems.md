# Domain Grounding Guide: C, Memory Model & Systems Foundations

- **Domains:** `systems`, `programming`, `tooling`
- **Course links:** `c`
- **Systems roadmap:** [python-desk-systems-knowledge-map.md](../../research/python-desk-systems-knowledge-map.md)
- **Updated:** `2026-12-06`

## Scope & audience

Governs all 3 live chapters (12 lesson blocks) of the `c` track (`c-values-arrays`: `c-printf-types`, `c-sizes`, `c-arrays`, `c-bounds`; `c-pointers-memory`: `c-pointer-address`, `c-pointer-params`, `c-pointer-arithmetic`, `c-lifetime`; `c-strings-records`: `c-strings`, `c-string-copy`, `c-parse-record`, `c-stream-report`) and anchors the planned Systems roadmap progression (`shell`, `architecture`, `systems`, `os`, `concurrency`, `performance`, `kernel`, `distributed`, plus optional compiler work) in [roadmap-prerequisites.mjs](../../outputs/python-tutor/public/roadmap-prerequisites.mjs).

Assumes prior mastery of Python/C++ functions, bounded loops, Python aliasing (`lists-shared-state`), stream parsing (`py-stream-report`), and `math-binary-representation` / `math-bitwise`. Rigor boundaries: C17 semantics on Python Desk's 32-bit WASI Clang runner (`wasm32-unknown-wasip1`, where `int`, `long`, `size_t`, and pointers are 4 bytes, contrasted explicitly with 64-bit LP64 Linux where `long` and pointers are 8 bytes) follow `beej-c` and `modern-c` (noting C23 snapshot differences vs. C17); planned OS/kernel/networking/concurrency/distributed stages follow `xv6-riscv-book`, `xv6-riscv`, `mit-6.1810`, `thinkos`, `ostep`, `bgnet`, `computer-networks-systems-approach`, `little-book-of-semaphores`, `perfbook`, `kleppmann-distributed-systems`, `mit-6.172`, `linux-kernel-docs`, `bootlin-linux-kernel`, `carpentries-shell-novice`, and `google-sre-book`, keeping commercial texts (`csapp-3e`, `hennessy-patterson-cod-riscv`, `ddia-kleppmann`, `cooper-torczon-compilers-3e`) as uninspected wishlist references.

## Catalog sources

| Catalog ID | Role in this strand | Access / redistribution | Local TOC focus |
| --- | --- | --- | --- |
| `beej-c` | Primary first-bridge C reference: types, pointers, arrays, strings, stdio, TUs | `open` / `quote-verbatim` | Ch. 4–9, Ch. 17 (`NoDerivatives` prose; code public domain) |
| `modern-c` | Precision authority on integer conversions, pointer provenance, UB, lifetimes | `open` / `quote-verbatim` | Memory model, integer semantics, C23 vs. C17 check (`NoDerivatives`) |
| `dive-into-systems` | Paired Python-to-C transitions, binary/memory hierarchy, process trees | `open` / `quote-verbatim` | Ch. 1–2, Ch. 5, Ch. 11, Ch. 13 (online; `NoDerivatives`) |
| `bgnet` | POSIX socket calls, `getaddrinfo`, partial read/write failure modes | `open` / `quote-verbatim` | Socket call sequence (`NoDerivatives` prose; code public domain) |
| `computer-networks-systems-approach` | Framing, routing, TCP reliability, congestion control, RPC, TLS | `open` / `remixable` | Foundation, internetworking, e2e, congestion |
| `xv6-riscv-book` | Close reading of small RISC-V kernel: traps, page tables, locks, FS | `open` / `remixable` | Trap, VM, locking, FS chapters (`FINDINGS.md` #10) |
| `xv6-riscv` | Executable kernel/user C source paired chapter-by-chapter with xv6 book | `open` / `remixable` | `kernel/vm.c`, `trap.c`, `proc.c`, `syscall.c` |
| `mit-6.1810` | Lab specifications (syscalls, page tables, COW, threads, locks, mmap) | `open` / `remixable` | `labs/` & `schedule.html` |
| `thinkos` | Short bridge from C programs to processes, virtual memory, and threads | `open` / `remixable` | Processes, VM, files, concurrency |
| `ostep` | Broader OS conceptual chapters (processes, address spaces, concurrency) | `personal-free` / `read-only` | Link online chapters (`Processes`, `Address Spaces`, `Files`) |
| `mit-6.004` | Stage 2 digital logic through pipelining, caches, and ISA mechanics | `open` / `remixable` | Logic-to-CPU & cache units |
| `mit-6.033` | Systems naming, layering, fault tolerance, and classic design papers | `open` / `remixable` | Architecture & reliability readings |
| `mit-6.172` | Hypothesis-driven performance measurement, locality, profiling, scaling | `open` / `remixable` | Measurement design & locality (`FINDINGS.md` #11) |
| `riscv-isa-manual` | Normative RISC-V instructions, privilege modes, CSRs, traps, Sv39 VM | `open` / `remixable` | Unprivileged & privileged specs |
| `ripes-riscv-sim` | 5-stage RISC-V pipeline hazards, forwarding, cache visual models | `open` / `remixable` | Pipeline & cache docs/examples |
| `nand2tetris` | Project 1 gate construction from NAND to Boolean truth tables | `open` / `remixable` | Project 1 (keep solutions private) |
| `little-book-of-semaphores` | Synchronisation invariants, deadlocks, and classic thread puzzles | `open` / `remixable` | Producer-consumer, barriers, readers-writers |
| `perfbook` | Hardware memory models, barriers, RCU, locking, and validation | `open` / `remixable` | Ordering, locking, validation |
| `kleppmann-distributed-systems` | Two generals, RPC/idempotence, Lamport/vector clocks, Raft, replication | `open` / `remixable` | 8-lecture Cambridge syllabus |
| `linux-kernel-docs` | Normative Linux v6.12 API contracts, RCU, locking, tracing, submission rules | `open` / `remixable` | `Documentation/core-api/`, `trace/`, `process/` (`FINDINGS.md` #12) |
| `bootlin-linux-kernel` | Stage 6 kernel module, interrupt, locking, sleep/waitqueue, DMA slides | `open` / `remixable` | `slides/kernel-*`, `labs/kernel-*` |
| `lkmpg` | Minimal kernel module structure and process vs. interrupt context | `open` / `remixable` | Example modules & context boundaries |
| `linux-insides` | Guided boot, interrupt, syscall, and MM walk (cross-check against v6.12) | `open` / `remixable` | Boot, syscalls, memory |
| `bpftrace` | High-level eBPF probes, histograms, and safe read-only kernel observation | `open` / `remixable` | `docs/` & `tools/` (`FINDINGS.md` #12) |
| `perf-tools` | Single-question ftrace/perf analysis scripts (`iosnoop`, `opensnoop`) | `open` / `remixable` | Topic scripts & ftrace conventions |
| `flamegraph` | Stack collapse & flame-graph layout (check per-file licences before reuse) | `open` / `remixable` | `flamegraph.pl` & stack collapse scripts |
| `google-sre-book` | Reliability vocabulary: SLOs, error budgets, monitoring, postmortems | `open` / `quote-verbatim` | Reliability & incident chapters (`FINDINGS.md` #13; quote only) |
| `google-sre-workbook` | Concrete SLO/alerting/canary worked examples for smaller services | `open` / `quote-verbatim` | SLO & alerting sections (quote only) |
| `aosabook` | Architecture case studies (Git, Redis, nginx, SQLite, LLVM) | `open` / `remixable` | Selected system chapters |
| `crafting-interpreters` | Clean C idioms, bytecode VM, hash tables, mark-sweep GC implementation | `open` / `quote-verbatim` | `c/` VM (MIT); `book/` prose (`NoDerivatives`) |
| `essentials-of-compilation` | Incremental Python-to-assembly compilation passes & register allocation | `open` / `quote-verbatim` | Compiler passes (`NoDerivatives`) |
| `carpentries-shell-novice` | Stage 1a shell navigation, pipes, redirection, scripts, misconception notes | `open` / `remixable` | Shell episodes & instructor notes |
| `missing-semester` | Shell tooling, debuggers, profilers, and Unix literacy bridge | `open` / `remixable` | Shell, debugging, Git lectures |
| `progit` | Git object model (blobs, trees, commits, refs) and patch/branch workflows | `open` / `remixable` | Ch. 10 Git internals |
| `brush-shell-docs` | POSIX/Bash specification edge cases for future sandboxed shell work | `open` / `remixable` | Compatibility & shell semantics docs |
| `v86-docs` | Isolated browser WASM x86 Linux worker architecture reference | `open` / `remixable` | Worker isolation docs (`FINDINGS.md` #30) |
| `rust-book` | Explicit ownership, borrowing, and aliasing contrast against C/Python | `open` / `remixable` | Ownership & concurrency chapters |
| `rustonomicon` | Unsafe aliasing, validity invariants, and memory-model rules | `open` / `remixable` | Aliasing & lifetime precision |
| `cpp-core-guidelines` | Shared systems bounds, span/range (`[begin, end)`), and ownership discipline | `open` / `read-only` | Bounds & ownership rules (cite rule IDs only) |
| `csapp-3e` | C-to-assembly, representation, caches, linking, VM, systems I/O | `restricted` / `read-only` | Uninspected / wishlist |
| `hennessy-patterson-cod-riscv` | Quantitative RISC-V pipeline hazards, caches, and VM exercises | `restricted` / `read-only` | Uninspected / wishlist |
| `ddia-kleppmann` | Storage engines, replication, partitioning, transactions, consensus | `restricted` / `read-only` | Uninspected / wishlist |
| `cooper-torczon-compilers-3e` | SSA, dataflow analysis, scheduling, register allocation | `restricted` / `read-only` | Uninspected / wishlist |
| `xie-2019-theory-of-instruction` | Bad-vs-fixed C syntax repair and trace-before-write pacing | `open` / `read-only` | Four-skill sequence (`FINDINGS.md` #21) |
| `fincher-2020-notional-machines` | Byte-addressed memory boxes, pointer arrows, and stack/heap lifetime views | `open` / `read-only` | Notional machine catalogue |
| `margulieux-2020-subgoals` | Subgoal labels for C loops, pointer bounds checks, and stream parsers | `open` / `remixable` | Subgoal framing (`FINDINGS.md` #23) |
| `bijlsma-2021-student-testing` | Spec-first edge testing (empty, `n == 0`, overflow, truncation, negative index) | `open` / `read-only` | Testing misconceptions (`FINDINGS.md` #25) |
| `crouch-2004-demonstrations` | Predict-before-reveal interleaving, trap, and pointer-mutation probes | `open` / `read-only` | Predict-first design (`FINDINGS.md` #26) |
| `paas-2020-clt` | Integrated memory/trace tables beside C snippets to eliminate split attention | `open` / `read-only` | Split-attention & fading (`FINDINGS.md` #24) |

## Canonical notation & conventions

- **Byte-addressed memory & exact widths (`c-sizes`):** `sizeof(char) == 1` by the C standard; `int` has at least 16 bits and `long` at least 32. On Python Desk's 32-bit WASI build, `int`, `long`, `size_t`, and pointers are 4 bytes (`double` is 8); on 64-bit Linux `long` and pointers are 8 bytes. Never assume `sizeof(long) == 4` or `sizeof(int *) == sizeof(int)`; use `<stdint.h>` exact widths (`uint8_t`, `int32_t`, `uint32_t`, `int64_t`) and `<limits.h>` (`INT_MAX`, `INT_MIN`, `UINT8_MAX`) whenever width matters.
- **`printf` / `scanf` conversions:** Match every specifier strictly (`%d` for `int`, `%ld` for `long`, `%zu` for `size_t`, `%td` for `ptrdiff_t`, `%f`/`%.1f` for `double`, `%c` vs. `%d` for `char` glyph vs. integer code, `%s` for NUL-terminated `char *`). Because addresses vary across platforms and runs, C lessons compare addresses (`p == &count`) or element offsets (`p - q`) rather than printing raw `%p` values.
- **Pointer syntax & decay:**
  - `&x` yields the address of object `x`; `*p` dereferences `p` in an expression, while `int *p` declares `p` as pointer-to-`int` (warn that `*` attaches to each declarator: `int *a, b;` makes `b` an `int`). `out->field` means `(*out).field`.
  - Arrays and pointers are **distinct types**: `sizeof arr` measures `n * sizeof arr[0]` only in the declaring scope; passed to `f(int a[], size_t n)`, `a` decays to `int *`, so `sizeof a` measures a pointer (`4` bytes in WASI, not the array).
  - `a[i]` is defined as `*(a + i)`; pointer arithmetic (`p + i`, `p - q`) scales by `sizeof *p` elements (`ptrdiff_t`). Cast to `(char *)` only when byte distances are intended.
- **Half-open pointer ranges `[begin, end)` (`c-pointer-arithmetic`):** `end = data + n` points one element past the last valid element. C explicitly permits forming and comparing `p < end` or `p == end`, **never** dereferencing `*end`. Empty ranges satisfy `begin == end` and contain `end - begin == 0` elements.
- **C strings (`c-strings`, `c-string-copy`):** A C string is a `char` array containing a `'\0'` terminator. `sizeof buf` is capacity; `strlen(s)` counts chars before `'\0'` (never call `strlen(s)` inside a loop condition—$O(n^2)$). Prefer `snprintf(dst, sizeof dst, "%s", src)` over `strcpy`; check `needed >= (int)sizeof dst` for truncation. Compare contents with `strcmp(a, b) == 0` or `< 0` (sign only, never `== 1` or `== -1`), never `a == b` (compares addresses).
- **Storage durations (`c-lifetime`):** Automatic (stack-frame lifetime tied to block/call), `static` (whole-program single instance), and allocated (`malloc(n * sizeof *p)` owned until single `free(p)`, followed by `p = NULL`).
- **Planned Systems conventions (`python-desk-systems-knowledge-map.md`, `FINDINGS.md` #10–#13, #19, #30):** Teach mechanism before vocabulary; observe running kernels via read-only contracts and traces (`bpftrace`, `perf-tools`, `linux-kernel-docs`) before modifying modules; report performance with median/IQR and hardware assumptions (`mit-6.172`); keep RISC-V/xv6/kernel execution strictly inside isolated disposable VMs or the isolated runner origin (`v86-docs`), never host or app origin.

## Core theorems, hypotheses & edge cases

1. **Undefined behaviour (UB) boundaries:** C performs no runtime safety checks and compilers optimise assuming UB never occurs:
   - `printf` format mismatch (variadic arguments carry no runtime type tag).
   - Signed integer overflow (`INT_MAX + 1` or `INT_MIN - 1` is UB—check preconditions *before* adding, e.g., `if (b > 0 && a > INT_MAX - b) return INT_MAX;`), whereas unsigned `uint8_t` arithmetic promotes to `int` during expressions and wraps modulo $2^n$ on assignment (`uint8_t x = 250; x = x + 10` → `4`).
   - Out-of-bounds array indexing (`scores[n]`), arithmetic before `a` or past `a + n`, dereferencing `*end`, `NULL`, dangling pointers (returning `&local`), use-after-`free`, double-`free`, and missing `'\0'` (`char word[3] = "oak"` is not a valid string).
2. **Signed-to-unsigned index wraparound (`c-bounds`):** Converting a negative signed `long` index to `size_t` wraps to a huge positive integer (`(size_t)-1 == 4294967295` in WASI). Validate `if (i < 0 || (size_t)i >= n) return fallback;` in that exact order, and guard `n == 0` before computing `n - 1` (which wraps to `SIZE_MAX`).
3. **Out-parameter & atomic record update (`c-pointer-params`, `c-parse-record`):** Functions returning success/failure via `int` (`1`/`0`) and writing results via pointers (`*out`) must validate preconditions *first* and fill a local `struct` before `*out = r;` so refused calls never leave half-overwritten caller variables (noting `struct` assignment copies embedded `char` arrays cleanly).
4. **C record parsing & stream boundaries (`c-parse-record`, `c-stream-report`):**
   - `sscanf(line, "%16s %ld %c", word, &r.amount, &extra)` uses a 17-byte `word` buffer (one char wider than the 15-char limit) so a 16-char label isn't truncated into `"abcdefghijklmno"` + `7`, while `%c` catches trailing decimals (`"Mesa 3.5"`) or extra tokens (`"Mesa 3 extra"`).
   - `fgets(line, sizeof line, stdin)` retains `'\n'` when a line fits and returns `NULL` at EOF or read error (use `feof`/`ferror` to distinguish them in full systems I/O per `beej-c` limits); an omitted `'\n'` means either a long truncated line or an unterminated final line.
   - Blank lines (`sscanf(line, " %c", &first) != 1`) still increment physical line numbering before `continue`.
5. **Systems & concurrency boundaries (planned stages):** Byte-stream sockets (`bgnet`) may split or coalesce messages across `read`/`recv`/`write` calls (loop until complete or error); distributed RPC retries (`kleppmann-distributed-systems`) duplicate effects unless operations are idempotent; kernel interrupt context (`bootlin-linux-kernel`, `lkmpg`) forbids sleeping/blocking allocations.

## Misconceptions & exercise calibration

- **Stack vs. heap as "places" rather than lifetime & ownership (`c-lifetime`, `python-desk-systems-knowledge-map.md`):** Show call-frame lifetime tables explaining *why* `&local` dangles after return while `malloc` persists until `free`, alongside the caller-owned-buffer pattern (`fill_squares(out, n)`) that avoids heap ownership altogether.
- **Arrays confused with pointers (`c-bounds`, `c-pointer-arithmetic`):** Prove they differ via `sizeof arr` vs. `sizeof param` inside a function, and contrast `p + 1` (advances `sizeof *p` bytes) against byte offsets.
- **Rebinding local pointer vs. writing through pointer (`c-pointer-clamp`):** Beginners write `value = &lo;` instead of `*value = lo;`, modifying only the function's local copy of the address. Use Xie S2 bad-vs-fixed side-by-side contrasts and trace tables showing caller variables before/after the call.
- **String `==` address trap & Python `int("3.5")` false friend:** `a == b` compares pointer addresses; string literals may accidentally share an address under compiler pooling, hiding the bug! Always test `same_text(a, b)` with two distinct `char` arrays holding identical text (`c-string-same`), and test `parse_reading` on `"Mesa 3.5"` and `"abcdefghijklmno7"` (`c-parse-record`) to break `scanf` prefix assumptions.
- **The UB "it passed my test" fallacy (`c-bounds`, `bijlsma-2021-student-testing`):** Because reading `values[n]` or a freed buffer often sees stale `0`s in WASI memory, teach learners to verify contracts structurally (`i < n`, `p < end`, `n == 0`, negative `long`, `INT_MAX` saturation) and heed Clang diagnostics—plus optional Clang `-S -emit-llvm` inspection (`FINDINGS.md` #30).
- **Canonical progression curve:** Predict-first anomaly (e.g., `7 / 2` into `double`, `uint8_t` wrap `250 + 10`, `a == b` on distinct arrays, `%ld` stopping at `.5`) → explicit byte/address/lifetime notional machine → formal C17 rule & target-width distinction → hypothesis-breaking fixtures (`n == 0`, `(size_t)-1`, `INT_MAX`, `size == 0` in `copy_bounded`, 16-char label ending in a digit) → subgoal-labeled guided task → independent & one-pass stream transfer.

## Hosted vs. local authoring checklist

- **Hosted-safe checks:** Compile and test every C17 snippet and driver case in the bundled Clang/WASI runner (`node --test outputs/python-tutor/tests/c.test.mjs` / `check-content.mjs`); verify 32-bit WASI vs. 64-bit Linux assumptions explicitly; verify catalog IDs with `node library/tools/verify-library.mjs --schema-only`.
- **Local-vault verification:** When a local vault is present, run `node library/tools/index-toc.mjs --domain systems,programming` and extract targeted sections via `extract-section.mjs` from `beej-c`, `modern-c`, `xv6-riscv-book`, `xv6-riscv`, `kleppmann-distributed-systems`, and `computer-networks-systems-approach`. Enforce `NoDerivatives` strictly on `modern-c`, `beej-c`, `bgnet`, `dive-into-systems`, `crafting-interpreters` prose, `essentials-of-compilation`, and `google-sre-*`; keep `csapp-3e`, `hennessy-patterson-cod-riscv`, `ddia-kleppmann`, and `cooper-torczon-compilers-3e` flagged as uninspected commercial wishlist items.
