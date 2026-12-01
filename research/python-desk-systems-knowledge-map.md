# Systems, performance, and infrastructure: a provisional knowledge map

Status: **curriculum planning baseline**, reviewed 2026-11-30. The [current
handoff](../outputs/python-tutor/HANDOFF.md) lists the lessons and tools the app
ships. Use this map to pick the next project and check the skills it depends on.

The map exists because the [scholarly library](../library/README.md) now holds
enough primary material to support such a progression, and because the library
should be read against a stated purpose rather than accumulated. Every stage
below names the library resources that would carry it, the mechanism a learner
should be able to explain, and the evidence that would show understanding. Where
the library has no adequate resource, the gap is recorded instead of filled with
a weaker substitute.

## Design commitments

1. **Mechanism before vocabulary.** A learner should be able to say what happens
   to a byte, a page, a thread, or a packet, not merely name the layer.
2. **Measurement before optimisation.** No performance claim is taught without
   a measurement method and its limits. This is the standard the MIT 6.172 and
   Brendan Gregg material set.
3. **One real system, read closely.** xv6 and the Linux documentation are the
   anchors. Surveys are used for orientation, not as the main text.
4. **Safety is part of the subject.** Kernel modules, eBPF probes, and
   privileged tracing are studied from source and documentation; they are not
   run on the learner's host as a casual exercise.
5. **Choose a language for the mechanism.** Use Python for the first program
   and a reference implementation, shell for composition, C for explicit
   representation and lifetime, and a small amount of RISC-V assembly for
   one calling convention and the trap boundary.

## Stage overview

| Stage | Entry skill | Project and evidence |
| --- | --- | --- |
| 1a. Programming, Linux shell, and Git | Trace a loop, write a function, and give one boundary case. Begin alongside Python fundamentals. | Run a small report over fixtures, pipe its output, explain stdout, stderr and exit status, and review a focused diff on a local branch. [Missing Semester shell and Git](https://missing.csail.mit.edu/) · [Pro Git](https://git-scm.com/book/en/v2) |
| 1b. C and userspace systems | Functions, branches, loops and basic shell use. Learn arrays, pointers, lifetime, and debugging before the multi-file project. | Port a text-report contract to C. Rebuild it from two translation units, trace buffer ownership and bounds, and explain complete input, EOF, and a read failure. [Beej's Guide to C](https://beej.us/guide/bgc/html/) · [Modern C](https://gustedt.gitlabpages.inria.fr/modern-c/) |
| 2. Representation and architecture | Binary arithmetic and Boolean logic. Learn registers and instructions alongside C. Study page tables and privilege before reading xv6 traps. | Trace one compiled function through registers, a call and a return. Explain which facts come from C, the ABI, the instruction set, and the chosen build. [MIT 6.004](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/) · [RISC-V ISA manual](https://github.com/riscv/riscv-isa-manual) |
| 3. Operating systems and xv6 | C pointers and structs, compiling and debugging a C program, and the relevant instructions and privilege levels. Learn processes and file descriptors from userspace first. | Trace an xv6 system call from user stub to trap, dispatch, and return. In a future lab, make a small xv6 change and explain which passing test would catch a plausible wrong implementation. [OSTEP](https://research.cs.wisc.edu/wind/OSTEP/) · [MIT 6.1810 lab sequence](https://pdos.csail.mit.edu/6.1810/2025/schedule.html) · [xv6](https://github.com/mit-pdos/xv6-riscv) |
| 4. Concurrency and synchronisation | Shared state, loops, and one model of scheduling. Start interleaving traces during OS study. | Build a bounded queue after tracing a failing interleaving. State the invariant, identify the condition under which each thread waits, and compare a stress test with the correctness argument. [The Little Book of Semaphores](https://greenteapress.com/wp/semaphores/) |
| 5. Performance engineering | A working program and a falsifiable cost question. Start with Python or C before kernel profiling. | Report a before-and-after measurement with input sizes, variability, and a case where the optimisation fails to help. [MIT 6.172](https://ocw.mit.edu/courses/6-172-performance-engineering-of-software-systems-fall-2018/) |
| 6. Linux kernel development | Source reading and Git for early docs work. C, OS mechanisms, context and locking, plus a disposable VM, for runtime changes. | Compare one documented interface with source at a pinned version. Prepare a focused documentation correction or targeted test with the reason, revision, and test evidence. [Kernel development process](https://docs.kernel.org/process/) · [Kernel testing guide](https://docs.kernel.org/dev-tools/testing-overview.html) |
| 7. Distributed systems and reliability | OS process vocabulary, sockets, and basic probability. Study independently of kernel implementation. | Explain a lost reply and its effect on retries, then write a measurable service objective and identify its limits. [MIT 6.033](https://ocw.mit.edu/courses/6-033-computer-system-engineering-spring-2018/) |

Discrete mathematics runs alongside the projects. Boolean algebra and finite
state support architecture, invariants and basic asymptotic comparisons
support data structures, and simple partial orders support concurrency. Add
probability when interpreting measurements. A full proof course, advanced
assembly, C++, profiling, and distributed systems can deepen later work.
They are optional for a first xv6 system-call trace or kernel documentation
contribution.

## Stage 1 - From Python to the machine

**Prerequisites.** Functions, conditionals, loops and small tests are enough
to begin C alongside Python. Use the Python stream exercises on exhaustion,
parsing and one-pass reporting (`py-stream-exhaustion`, `py-stream-parse`,
`py-stream-report`) to prepare for the userspace project. A learner can start
with shell and Git while they practise these skills. The existing C++ track
targets single-file C++20 on WASI. A C translation unit, linker and Linux
process provide new objects of study. [Course track assembly](../outputs/python-tutor/public/tracks.mjs) · [App runtime](../outputs/python-tutor/README.md#builder-checks)

**Questions the learner should be able to answer.**

- What is the difference between a name, a value, and a storage location?
- Which work is done by a compiler, linker, loader, and runtime, and how do
  bytecode compilation and interpretation coexist in CPython?
- What guarantees does C make about storage duration, and how does the selected
  system represent automatic and allocated storage in a particular build?
- How is a userspace library call related to a system call, and where does
  control cross the user/kernel boundary?
- What does a Git repository store, and why does that model explain branching?

**Library resources.**

- `beej-c` for a first pass through functions, arrays, pointers, standard I/O,
  and multi-file builds. `modern-c` for checking precise claims about arrays,
  pointer provenance, storage duration, and undefined behaviour. The snapshot
  is based on C23. Check language guarantees in the relevant standard, such
  as the WG14 C23 working draft's `<stdio.h>` section, and check the kernel's
  GNU C dialect before transferring features. [WG14 N3096 §7.23](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n3096.pdf#page=338) · [Kernel programming language](https://docs.kernel.org/process/programming-language.html)
- `dive-into-systems` for paired Python and C explanations and the supporting
  chapters on machine representation, debugging, and memory hierarchy.
- `bgnet` for the socket system-call sequence once the process model is clear.
- `missing-semester` for the shell, debugging, profiling, and version-control
  literacy that the Python course does not teach.
- `progit`, chapter 10, for the object model behind commits and refs.

**Mastery evidence.** The learner can draw a process image for a small C
program, explain which parts are written by the compiler and which by the
linker and loader, and use `strace` or an equivalent to name the system calls a
program makes. They can explain why a Python list of integers and a C array of
integers have different costs and different failure modes.

**Conceptual difficulties.** The stack/heap distinction is often taught as a
location when it is a lifetime and ownership distinction. "Compiled" is often
mistaken for "faster" without a model of what work moved earlier. Python's
reference semantics can make the C distinction between a value and an address
feel arbitrary until mutation and aliasing are shown side by side.

**First userspace project.** Port a small Python text report to C in a future
disposable Linux VM. Give learners an ASCII subset of the record grammar,
explicit byte and line limits, and fixtures for empty input, malformed records,
an integer outside the accepted range, and a final line without a newline. Keep parsing and
reporting in separate translation units. Agree with Python on the specified
shared inputs, and describe what the C program does on an overlong line or I/O
error. Inspect one object file and one debugger stop, then explain who owns the
input buffer and when it is safe to read it. [Python I/O model](https://docs.python.org/3.14/library/io.html) · [Beej's Guide to C](https://beej.us/guide/bgc/html/)

Practise collaboration early by preparing a reproducible Python Desk example
or a correction to a misleading lesson. Include the affected route, input,
observed result, and checks in a small local commit. Learning to review that
diff prepares the learner for the evidence expected in a kernel patch.

## Stage 2 - Computer architecture

**Prerequisites.** Binary representation and elementary Boolean operations.
The gate and state-machine work can begin before C. Reading generated assembly
requires functions, arrays, and enough C to follow the original program.

**Questions.**

- How does a transistor network become a gate, a gate a state machine, and a
  state machine an instruction?
- What does an instruction actually change, and what does the machine do
  between instructions?
- Why does a pipeline help, and what hazards limit it?
- Why does a cache change the cost of a loop, and what is a cache miss?
- What does the RISC-V privilege model add to the instruction set?

**Library resources.**

- `mit-6.004` for the full ladder from CMOS to caches, with problem sets and
  slide figures.
- `riscv-isa-manual` for the normative instruction encodings, CSRs, traps, and
  virtual-memory rules.
- `xv6-riscv-book`, chapters on traps and page tables, for the architecture as
  an operating system uses it.
- `perfbook` for memory ordering once caches and multicore execution are in
  view.
- `nand2tetris` Project 1 for building logic from a single primitive and
  comparing against a truth table. Use its Hack architecture for the gate-to-CPU
  exercise, then introduce RISC-V separately for the xv6 trace.

**Mastery evidence.** The learner can estimate the cost of a loop from operation
counts, cache behaviour, and pipeline effects, and can identify which parts of
the estimate are machine-specific. They can read a RISC-V instruction encoding
and say which registers and memory it touches.

**Conceptual difficulties.** Cache behaviour can contribute to a slow loop.
Python execution also incurs costs such as dynamic dispatch and object allocation.
A pipeline diagram should
explain when a branch can add work on a particular machine. The same bits can
represent an address, an integer, or an instruction depending on their use.

**Lab direction.** Trace a short assembly loop in a RISC-V emulator for
instruction behaviour. Use a separate cache model to predict hits and misses
for two access patterns. Emulator wall-clock time does not measure RISC-V
hardware cycles. The library holds the ISA specifications.

## Stage 3 - Operating systems

**Prerequisites.** Linux shell fluency for basic userspace exploration. C
pointers and structs plus elementary assembly and privilege for the xv6 text.
Performance, pipelining and cache optimisation can follow later.

**Questions.**

- How does a process differ from a program, and what does a context switch
  actually save?
- How does a virtual address become a physical address, and why is that
  indirection useful?
- What happens, instruction by instruction, when a program calls `read`?
- How does a file system turn a name into blocks, and what can fail between
  those steps?
- Why do locks exist, and what does a lock not protect?

**Library resources.**

- `thinkos` as the short first text: processes, virtual memory, files, and
  concurrency.
- `ostep` for a fuller account of virtualisation, concurrency, and persistence.
  Read *Processes*, *Address Spaces*, and *Interlude: Files and Directories*
  alongside the first userspace traces.
- `xv6-riscv-book` and `xv6-riscv` as the close reading: one small kernel, with
  source beside each chapter.
- `mit-6.1810` for the lab sequence that extends xv6 (system calls, page tables,
  traps, copy-on-write, threads, networking, locks, file systems, mmap).
- `linux-kernel-docs` for how a production kernel documents the same ideas.

**Mastery evidence.** The learner can trace a system call from user code through
the trap handler to the kernel implementation and back, and can explain one xv6
mechanism such as the file system's write-ahead log without consulting the text.
The MIT copy-on-write lab is an extension to the teaching kernel. The learner
can say which invariants a lock protects and what can still change.

**Conceptual difficulties.** Virtual memory is often reduced to "the OS gives
you memory", which hides the page table, the TLB, and the fault path. Context
switches are imagined as saving everything rather than the architectural state
the kernel chooses. File systems are taught as trees rather than as crash
consistency protocols.

**Lab direction.** Start by annotating the system-call route from the pinned
source and chapter. A future execution lab needs a matched MIT lab branch,
book, and toolchain. Reproduce its clean baseline tests, then make one small
change with a discriminating test. See [lab isolation](#lab-isolation-and-recovery).

## Stage 4 - Concurrency and parallelism

**Prerequisites.** A model of shared state and scheduling for hand traces.
Comfort with C or a language that exposes threads for the implementation.
Study interleavings as soon as scheduling is introduced.

**Questions.**

- What is the difference between concurrency and parallelism?
- What is a race condition, and why can a program pass tests while containing
  one?
- What does a mutex guarantee, and what does it cost?
- What does a semaphore add, and when is a condition variable clearer?
- What is a memory model, and why can two correct-looking reads disagree?
- When does adding a thread make a program slower?

**Library resources.**

- `little-book-of-semaphores` for the classic problems and their invariants.
- `perfbook` for ordering, barriers, RCU, and validation at the hardware level.
- `mit-6.172` for parallel loops, locks, work-stealing, and measured scaling.
- `xv6-riscv-book`, the locking and scheduling chapters, for a small real
  implementation.

**Mastery evidence.** The learner can write a correct producer-consumer or
readers-writers solution, argue why it cannot deadlock or lose an update, and
explain a failure that only appears under a specific interleaving. They can
distinguish a data race from a race condition.

**Conceptual difficulties.** "Threads are just functions that run at the same
time" hides shared state and scheduling. Mutual exclusion is confused with
happens-before ordering. Learners often add locks until the program is correct
but serial, without measuring the cost.

**Lab direction (not built).** Implement one synchronisation problem twice, once
with a lock and once with a semaphore or condition variable, then run a stress
test and a contention measurement. The lab should require an argument for
correctness, not only a passing test.

## Stage 5 - Performance engineering

**Prerequisites.** Stages 1-4, or a strong Python performance question plus
willingness to learn measurement. Statistics helps for noise and distributions.

**Questions.**

- What is the difference between a benchmark and a measurement?
- Which costs are algorithmic, which are memory-hierarchy, and which are
  operating-system?
- What does a profiler sample, and what can it miss?
- What does a flame graph show, and what does it hide?
- When is a micro-optimisation worth it, and when is the right fix a better
  data structure or fewer system calls?

**Library resources.**

- `mit-6.172` for the course structure: locality, bit hacks, profiling,
  vectorisation, parallel loops, and measured speed-ups.
- `flamegraph` for stack collapsing and the layout algorithm.
- `perf-tools` for small ftrace/perf tools that answer one question each.
- `bpftrace` for high-level probes and the `tools/` examples.
- `perfbook` for the concurrency costs behind scaling claims.

**Mastery evidence.** The learner can state a hypothesis, choose a measurement
that could refute it, report a distribution rather than a single run, and name
the machine assumptions that limit the result. They can read a flame graph and
identify whether the cost is in their code, a library, or the kernel.

**Conceptual difficulties.** Averages hide tails. A profiler's sampling rate and
attribution are easy to forget. Learners often optimise the line they can see
rather than the cost they measured. "It got faster on my machine" is treated as
a result rather than a hypothesis.

**Lab direction (not built).** Take a deliberately slow Python or C program,
measure it with two methods, optimise one bottleneck, and report the change with
its variance and its limits. The lab must include a case where the first
optimisation does not help.

## Stage 6 - Linux kernel and systems programming

**Prerequisites.** To read or clarify documentation, learn Git and the selected
interface. For runtime changes, add C pointers and lifetime, the relevant OS
mechanism, scheduling and synchronisation, and a disposable Linux VM. Learn
profiling when the contribution depends on a performance claim.

**Questions.**

- What is the kernel's interface to a module, and why is a module not a normal
  program?
- What can run in interrupt context, and what must not sleep there?
- How do ftrace, perf, and eBPF observe a running kernel, and what does each
  cost?
- How does the kernel's documentation describe an API contract, and where does
  the code diverge?
- What is the difference between a bug that panics and a bug that corrupts?

**Library resources.**

- `linux-kernel-docs` for the authoritative API and tracing documentation.
- `linux-insides` for a guided source walk through boot, interrupts, system
  calls, and memory management.
- `lkmpg` for the smallest compiling module and the basic interfaces.
- `bpftrace` and `perf-tools` for observation without rebuilding the kernel.
- `perfbook` for the concurrency rules that kernel code must obey.

**Mastery evidence.** The learner can read a kernel API document and identify
its context and locking requirements, explain why a given operation may sleep,
and choose an observation tool that does not require a custom module. They can
describe the blast radius of a kernel bug.

**Conceptual difficulties.** User-space habits (allocation, blocking, floating
point, exceptions) do not transfer. Kernel documentation is terse and assumes
subsystem knowledge. Tracing tools are easy to run and easy to misread.

**Upstream practice.** Read a public review for one subsystem and identify the
evidence that led to a revision. For a genuine documentation gap, compare the
current maintainer tree with its docs and gather the revision, exact mismatch,
and a small factual correction. Use `MAINTAINERS` to find the tree and review
channel. Prepare and review a focused commit and local email patch. Use DCO
sign-off only if you can certify it. Send a patch only when the issue still
exists, the subsystem workflow is understood, and the learner has chosen to
submit under their own identity. For tests, use kselftest for a userspace-visible
interface and KUnit for a small kernel-internal unit. Record configuration and
before-and-after evidence from the disposable guest. [Submitting patches](https://docs.kernel.org/process/submitting-patches.html) · [Maintainer handbooks](https://docs.kernel.org/process/maintainer-handbooks.html) · [Kernel testing guide](https://docs.kernel.org/dev-tools/testing-overview.html)

At the reading stage, compare the xv6 `read` path with the Linux v6.12 VFS path
and write down one difference in responsibility. Use the matching version of
the docs when following implementation details. [Linux v6.12 `fs/read_write.c`](https://github.com/torvalds/linux/blob/v6.12/fs/read_write.c) · [Linux v6.12 docs](https://docs.kernel.org/6.12/)

## Stage 7 - Distributed systems and reliability

**Prerequisites.** Stage 3 and basic networking (`bgnet`). Some probability and
statistics for latency and failure reasoning. Stage 5 helps for measurement.

**Questions.**

- What can fail in a network, and which failures are indistinguishable?
- What does a request-reply protocol assume, and what happens when the reply is
  lost?
- What is replication for, and what does it not solve?
- What is an SLO, and how does an error budget change a decision?
- What is the difference between a bug, an incident, and a postmortem action?

**Library resources.**

- `mit-6.033` for the systems-engineering framing and primary papers.
- `google-sre-book` for SLOs, toil, monitoring, release engineering, and
  postmortems.
- `google-sre-workbook` for worked implementations and canarying.
- `software-engineering-at-google` for the long-lived-code and review
  perspective.
- `bgnet` for the socket layer beneath RPC.

**Mastery evidence.** The learner can draw a request path, name the failure
modes at each hop, and say which are detectable and which are not. They can
write an SLO with a measurement and a consequence, and distinguish a cause from
a contributing factor in an incident.

**Conceptual difficulties.** "The network is reliable" is the default assumption
in most code. Retries are added without idempotence. Latency is reported as an
average. Postmortems are written as blame narratives rather than as system
analyses.

**Lab direction (not built).** Build a two-process request-reply service on
localhost, inject a lost or delayed reply, and require the learner to make the
operation idempotent and to state the guarantee. This can be done without a
cluster.

## Cross-cutting threads

- **C and memory.** Use Python's names and mutation to motivate C's separate
  concepts of object lifetime, address, alignment, and pointer validity. Use
  C's language rules for the contract and xv6 for choices made by one system.
  [Python data model](https://docs.python.org/3.14/reference/datamodel.html)
- **Measurement.** Every performance claim should name a method, a distribution,
  and a machine assumption. `mit-6.172` and the Gregg material are the standard.
- **Safety.** Kernel modules, eBPF, and privileged tracing are read and
  discussed before they are run, and then only in a disposable VM.
- **Writing.** Each stage should require a short written explanation of a
  mechanism. The pedagogy research in the library (`berry-kolling-2013-notional-machine`,
  `pelchen-lister-2019-explain-plain-english`) supports explanation as evidence,
  not decoration.

## Reference selection

- The catalog retains the existing MIT 6.1810 Fall 2023 course and separately
  pinned xv6 sources as reading copies. The Fall 2025 schedule is a usable
  reference for lab dependencies. Each lab needs a deliberately matched branch,
  book revision and toolchain. The general 6.S081 address redirected to a Fall
  2026 page whose schedule was marked under construction when checked.
  [Fall 2025 schedule](https://pdos.csail.mit.edu/6.1810/2025/schedule.html) · [Course entry](https://pdos.csail.mit.edu/6.S081/)
- Start the C bridge with the acquired *Beej's Guide to C Programming* v1.1.0
  PDF and use the acquired *Modern C* C23 edition for precision checks. *Dive
  into Systems* v1.2 is a complementary online reference for C and assembly,
  gates, and memory hierarchy. Treat simplifying analogies as prompts for a
  narrower language or ABI check. [Beej's Guide](https://beej.us/guide/bgc/) · [Modern C](https://gustedt.gitlabpages.inria.fr/modern-c/) · [Dive into Systems](https://diveintosystems.org/singlepage/)
- Link to OSTEP v1.00 chapters from the authors' site, which asks readers to
  link instead of making local mirrors. Link to Nand2Tetris Project 1 for an
  optional logic practice path and honour the authors' request to keep
  solutions private. [OSTEP preface](https://research.cs.wisc.edu/wind/OSTEP/preface.pdf) · [Nand2Tetris licence](https://www.nand2tetris.org/license)
- Use Bootlin's driver-development slides for targeted diagrams or versioned
  context once a kernel source lesson needs it. The materials page grants CC
  BY-SA 3.0 for its documents. Check markings on embedded assets separately.
  Its practical labs target named boards. Linux Foundation LFD103 is a free
  orientation to the contribution process. Link to its course page and use
  the kernel's own docs for current submission rules. [Bootlin materials](https://bootlin.com/docs/) · [Bootlin lab targets](https://bootlin.com/training/kernel/) · [Linux Foundation LFD103](https://training.linuxfoundation.org/training/a-beginners-guide-to-linux-kernel-development-lfd103/)

## Coverage gaps

| Gap | Why it matters | Current status |
| --- | --- | --- |
| Deeper quantitative architecture exercises | `mit-6.004` and Nand2Tetris cover the first architecture pass | Revisit for advanced pipelines, memory hierarchy, and multicore work. *Dive into Systems* adds applied exercises online. |
| Locally held full operating-systems textbook | `thinkos` is brief and xv6 teaches one design | OSTEP covers the conceptual gap online. Use the published chapters. |
| A networking textbook | `bgnet` is sockets, not protocols | `computer-networks` (systems approach) was not acquired; the repository name used did not resolve |
| A distributed-systems textbook | `mit-6.033` is a reading course | Kleppmann's *Designing Data-Intensive Applications* is not openly licensed; reference-only |
| A statistics and queueing text | Performance and reliability claims need distributions and tails | OpenStax and a queueing PDF were identified but not acquired in this pass |
| A compiler text | Stage 1 stops at the compiler boundary | No suitable open text acquired yet |
| A RISC-V simulator or emulator | Labs need execution, not only reading | Not acquired; would need a separately licensed tool and a VM |
| A local Linux kernel build tree | A runtime lab needs a reproducible checkout | The library holds `Documentation`. Use the matching upstream tag for source reading and pin a checkout when a reviewed lab needs to build. |

## Lab isolation and recovery

The first systems material can use source excerpts, static traces, and the
existing isolated browser runners for applicable examples. A native C or xv6
lab needs a dedicated VM workflow outside the browser runner. WSL2 is useful
for trusted shell practice. Its integrated, managed Linux VM is outside the
proposed kernel-lab boundary. [Microsoft WSL architecture](https://learn.microsoft.com/en-us/windows/wsl/compare-versions)

| Workload | Candidate environment | First validation |
| --- | --- | --- |
| Native C userspace or Linux kernel | A dedicated Linux guest on a maintained hypervisor. For QEMU, use an accelerator and machine combination covered by its virtualization security policy. Run the emulator process with least privilege and keep learner credentials and files outside the guest. | A baseline guest boots and its test passes. A guest-only write disappears after reset. Host directories, credentials and network are unreachable from the exercise. Resource limits stop an over-budget run. |
| RISC-V xv6 on a different host ISA | Run QEMU's TCG emulator with the RISC-V toolchain **inside** the disposable Linux guest. QEMU's TCG security policy offers no guest isolation guarantee. | Pin the book, lab branch, compiler and emulator. Verify the unmodified lab first, and observe that a stopped or failed emulation can be replaced without recovering state from the host. |
| Recovery and evidence | Keep a read-only base image and a fresh overlay or equivalent per attempt. Disable shared mounts, clipboard integration, device passthrough and networking during exercises by default. Build images separately and allow only explicit exports such as a bounded log or reviewed patch. | Restore a clean boot and rerun the baseline. Check the host workspace and learner progress after the exercise. Treat snapshots as recovery tools and the outer VM as the isolation boundary. |

These are proposed acceptance checks. Select and verify the hypervisor,
configuration and images before introducing execution. Keep module loading,
experimental kernels, privileged tracing, and boot changes inside the future
guest. The least expensive first lesson is an annotated userspace-to-kernel
trace with an independently checkable prediction. [QEMU security policy](https://www.qemu.org/docs/master/system/security.html) · [QEMU disk images](https://www.qemu.org/docs/master/system/images.html)

## Application readiness

This assessment follows the live app at Unit 8. Start with content and use a second concrete requirement to justify shared changes. [App maintenance guide](../outputs/python-tutor/AGENTS.md)

| Area | What the app supports now | When to revisit |
| --- | --- | --- |
| Courses, languages, and CS lessons | [Course assembly](../outputs/python-tutor/public/course.mjs) indexes versioned content and objectives without needing an execution language. [Track assembly](../outputs/python-tutor/public/tracks.mjs) already hosts Python, C++, Mathematics, and Physics. Source readings, diagrams, predictions, and quizzes can support an initial architecture or OS lesson. | Paths, course selection, and several lesson and Practice branches still name Python or C++ directly. Before adding a new programming track, trace a real route through the picker, startup allowlist, editor, and progress store. Generalize only decisions that the tracks need to share. |
| Prerequisites and mastery | [Practice skills](../outputs/python-tutor/public/app.mjs) name and display prerequisites. [Roadmap](../outputs/python-tutor/public/roadmap.mjs) counts attempted and verified checkpoints separately, shows first quiz results, and recommends course order. The [Maths model](../outputs/python-tutor/public/math-model.mjs) has a narrowly scoped cross-course readiness rule. | A listed skill dependency and a demonstrated capability are different evidence. Introduce a shared cross-course rule after another application needs the same semantics. Preserve versioned evidence and scope keys. |
| Execution | The [runner client](../outputs/python-tutor/public/runner-client.mjs) connects to a separate loopback origin and selects Python or C++. The [Python harness](../outputs/python-tutor/runtime/harness.mjs) accepts closed fixtures and restricts built-ins and imports. The C++ path compiles bounded, single-file WASI exercises. | The app can teach a text-input contract with fixtures today. A file-backed, multi-file, or native assignment needs its own execution design. A privileged or kernel assignment requires the VM boundary above. |
| Projects and visual models | [Python projects](../outputs/python-tutor/public/python-projects.mjs) have resumable drafts and public and custom cases. Their renderer turns JSON into a Python function call. [Lesson traces](../outputs/python-tutor/public/python-study.mjs) offer keyboard-accessible reveal. [Physics visuals](../outputs/python-tutor/public/physics-visuals.mjs) show how subject-specific models can drive diagrams. | Prove another course needs the same project journey before changing the project schema. Use a state trace for a first architecture or OS reading. Revisit simulation when a state table cannot convey the important relation. |
| Scholarly references | Textbook sections point to stable source records. The [library](../library/README.md) holds provenance and licence evidence separately from the app release. | Cite the manual or project version that owns the lesson claim. Update the reference path when a new course has enough citations to need one. |

Unit 8 required course registration, serving two content modules, and regression
checks. It reused Learn, Practice, the project renderer, the runner protocol,
and evidence storage. The project’s one-shot check runs as learner-authored
Python. Grading compares observable results from the supplied inputs.

## Next evidence to collect

1. Give learners a new input record format after the Python streams project.
   Ask them to predict which records count, then diagnose a failure in their
   assumptions about EOF. Use their explanations to calibrate the C bridge.
2. Specify one C project with a reference result, independently assessed
   boundaries, and explicit lifetime and build checks in a disposable guest.
3. Validate an ownership and reset boundary before attempting the first
   executed xv6 lab. Keep the source-only version available if the VM is
   unavailable.
