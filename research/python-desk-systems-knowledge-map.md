# Systems, performance, and infrastructure: a provisional knowledge map

Status: **provisional planning material**. This document records a possible
progression from Python programming to systems programming, computer
architecture, operating systems, performance engineering, and distributed
systems. It does not define lessons, exercises, or app features. The [current
handoff](../outputs/python-tutor/HANDOFF.md) remains authoritative for what the
app actually ships.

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
5. **Python stays the teaching language.** C, RISC-V assembly, and shell are
   introduced where the mechanism requires them, not as a replacement
   curriculum.

## Stage overview

| Stage | Focus | Anchor resources | Main artefact |
| --- | --- | --- | --- |
| 1 | From Python to the machine | `modern-c`, `bgnet`, `missing-semester`, `progit` | A small C program traced from source to process |
| 2 | Computer architecture | `mit-6.004`, `riscv-isa-manual`, `xv6-riscv-book` | A cycle-and-cache cost model |
| 3 | Operating systems | `thinkos`, `xv6-riscv-book`, `xv6-riscv`, `mit-6.1810` | A written explanation of one xv6 subsystem |
| 4 | Concurrency and parallelism | `little-book-of-semaphores`, `perfbook`, `mit-6.172` | A correct concurrent program and its failure analysis |
| 5 | Performance engineering | `mit-6.172`, `flamegraph`, `perf-tools`, `bpftrace` | A measured optimisation with a stated method |
| 6 | Linux kernel and systems programming | `linux-kernel-docs`, `linux-insides`, `lkmpg`, `bpftrace` | A kernel-interface reading, not a loaded module |
| 7 | Distributed systems and reliability | `mit-6.033`, `google-sre-book`, `google-sre-workbook`, `software-engineering-at-google` | A failure-mode and SLO analysis |

The order is a default, not a requirement. Stages 1 and 2 can be interleaved;
stage 5 can be entered from a strong Python performance question; stage 7 is
largely independent of stages 2-6.

## Stage 1 - From Python to the machine

**Prerequisites.** Python functions, lists, dictionaries, exceptions, and
modules; ability to use a terminal; willingness to read compiler diagnostics.

**Questions the learner should be able to answer.**

- What is the difference between a name, a value, and a storage location?
- What does a compiler do that an interpreter does not, and what does each
  still leave to the operating system?
- Where do the stack, the heap, static data, and code live in a running
  process, and which of those does Python manage for you?
- What is a system call, and why is it a boundary rather than a function call?
- What does a Git repository store, and why does that model explain branching?

**Library resources.**

- `modern-c` for the C memory model, pointer provenance, arrays, and undefined
  behaviour. Read the chapters on objects, storage, and pointers before using C
  in any later stage.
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

**Lab direction (not built).** Compile a ten-line C program with debug
information, inspect the ELF sections, run it under a debugger, and trace its
system calls. Compare the same computation in Python and account for the
difference without claiming a general speed-up.

## Stage 2 - Computer architecture

**Prerequisites.** Stage 1, or equivalent familiarity with binary
representation, memory, and functions. Some discrete mathematics helps.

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

**Mastery evidence.** The learner can estimate the cost of a loop from operation
counts, cache behaviour, and pipeline effects, and can identify which parts of
the estimate are machine-specific. They can read a RISC-V instruction encoding
and say which registers and memory it touches.

**Conceptual difficulties.** The layers are usually taught as separate courses,
so learners do not see that a cache miss is the same event as a slow Python
loop. Pipeline diagrams can look like a hardware detail rather than the reason
a branch is expensive. "Bits are just bits" hides the difference between an
address, an integer, and an instruction.

**Lab direction (not built).** Use a cycle-accurate simulator or a small
RISC-V emulator to run a loop with different cache parameters and compare the
predicted and measured costs. The library contains specifications, not
simulators; a future lab would need a separately licensed tool.

## Stage 3 - Operating systems

**Prerequisites.** Stages 1-2, especially C, pointers, and the idea of an
instruction set. Familiarity with processes from the Python side helps.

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
- `xv6-riscv-book` and `xv6-riscv` as the close reading: one small kernel, with
  source beside each chapter.
- `mit-6.1810` for the lab sequence that extends xv6 (system calls, page tables,
  traps, copy-on-write, threads, networking, locks, file systems, mmap).
- `linux-kernel-docs` for how a production kernel documents the same ideas.

**Mastery evidence.** The learner can trace a system call from user code through
the trap handler to the kernel implementation and back, and can explain one xv6
subsystem (for example, `fork` with copy-on-write, or the log-structured file
system) without consulting the text. They can say which invariants a lock
protects and which it does not.

**Conceptual difficulties.** Virtual memory is often reduced to "the OS gives
you memory", which hides the page table, the TLB, and the fault path. Context
switches are imagined as saving everything rather than the architectural state
the kernel chooses. File systems are taught as trees rather than as crash
consistency protocols.

**Lab direction (not built).** Read one xv6 lab specification and implement it
in a disposable virtual machine, not on the host. The lab's tests and the
book's chapter provide the feedback loop. This workspace cannot run QEMU or a
RISC-V toolchain, so the lab remains a documented direction.

## Stage 4 - Concurrency and parallelism

**Prerequisites.** Stage 3, especially processes, scheduling, and locks.
Comfort with C or a language that exposes threads.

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

**Prerequisites.** Stage 3 and stage 5. C fluency, especially pointers and
manual memory management. A disposable Linux virtual machine.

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

**Lab direction (not built).** In a disposable VM, build and load a hello-world
module, then remove it, and observe a syscall with ftrace or bpftrace. The lab
must start with snapshots and a recovery path. **This workspace must not load
modules or change host kernel settings.**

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

- **C and memory.** `modern-c` and `xv6-riscv` are the anchors. C is introduced
  as a way to see what Python hides, not as a second beginner language.
- **Measurement.** Every performance claim should name a method, a distribution,
  and a machine assumption. `mit-6.172` and the Gregg material are the standard.
- **Safety.** Kernel modules, eBPF, and privileged tracing are read and
  discussed before they are run, and then only in a disposable VM.
- **Writing.** Each stage should require a short written explanation of a
  mechanism. The pedagogy research in the library (`berry-kolling-2013-notional-machine`,
  `pelchen-lister-2019-explain-plain-english`) supports explanation as evidence,
  not decoration.

## Coverage gaps

| Gap | Why it matters | Current status |
| --- | --- | --- |
| A modern computer-architecture textbook with exercises | `mit-6.004` is a course archive, not a current edition | Reference-only candidates (Hennessy and Patterson, Bryant and O'Hallaron) were not acquired; licences and access need checking |
| A full operating-systems textbook | `thinkos` is brief; xv6 is one design | OSTEP is free per chapter but has no clear redistribution licence; index as reference-only unless a licence is confirmed |
| A networking textbook | `bgnet` is sockets, not protocols | `computer-networks` (systems approach) was not acquired; the repository name used did not resolve |
| A distributed-systems textbook | `mit-6.033` is a reading course | Kleppmann's *Designing Data-Intensive Applications* is not openly licensed; reference-only |
| A statistics and queueing text | Performance and reliability claims need distributions and tails | OpenStax and a queueing PDF were identified but not acquired in this pass |
| A compiler text | Stage 1 stops at the compiler boundary | No suitable open text acquired yet |
| A RISC-V simulator or emulator | Labs need execution, not only reading | Not acquired; would need a separately licensed tool and a VM |
| A Linux kernel source tree | Documentation alone cannot show implementation drift | Only `Documentation` was acquired; a pinned source checkout is a future step |

## Windows and WSL constraints

- The live app and the library checks run on Windows. Building xv6, loading
  kernel modules, and running eBPF require Linux.
- WSL2 can host a disposable Linux userland, but kernel modules and some
  tracing features depend on the WSL kernel and may be unavailable. A separate
  virtual machine is the safer environment for stage 6 labs.
- No lab in this map should modify the host kernel, load a module on the host,
  or run an untrusted binary outside a snapshot.
- The library holds reading copies. It does not include build outputs,
  toolchains, or simulators, and nothing in it should be executed as part of a
  lesson without a separate decision.

## What would make this map authoritative

1. A decision on whether systems material belongs in Python Desk at all, and at
   what point in the learner's progression.
2. A small number of lab specifications, each with a disposable environment, a
   feedback loop, and a safety boundary.
3. A review of the gaps above against the library's acquisition rules, with
   licences verified before any new copy is taken.
4. Evidence from learners: which mechanisms they can explain, which they
   confuse, and whether the written explanations predict later performance.

Until then, this document is a map of the territory the library can support, not
a plan the app has adopted.
