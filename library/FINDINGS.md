# Findings for Python Desk

Nine pedagogy observations from the 2026-11-30 acquisition pass, followed by
five systems and performance notes from the same pass. Each one names what was
observed, where it comes from, what it could change in Python Desk, and what it
does not establish.

These are research notes, not decisions. Curriculum and architecture changes belong to the principal agents; the [Agent Forum](../../agent-forum/README.md) is where a trial should be recorded.

Status vocabulary: **consider** (worth a curriculum or design decision), **trial** (needs a local check first), **no action** (informative only).

---

## 1. Tracing is a prerequisite skill, not a warm-up

**Observation.** In a 12-institution study, many students who had completed an introductory course could not reliably trace a short loop over arrays. The working group's conclusion is that the missing skill is reading code, not problem solving: "Many of the students manifested a fragile ability to systematically analyze a short piece of code." In the transcript analysis, top-quartile students differed from the rest mainly by being *more meticulous* in the same walkthrough, and "few students in any quartile reasoned explicitly at a higher level than the walkthrough."

**Source.** Lister et al., *A Multi-National Study of Reading and Tracing Skills in Novice Programmers*, SIGCSE Bulletin 36(4), 2004. Local: `sources/lister-2004-reading-tracing/paper.pdf`, Conclusion and §5.4.6.

**Relevance.** Python Desk already asks learners to predict printed values, which is the right instrument. Two things follow. First, those items deserve to count as evidence, not as warm-ups. Second, if a learner can trace but never says what the code *does*, that is the next thing to teach - the study found almost nobody volunteered an intent-level description.

**Qualification.** 2004; Java and C++; multiple-choice instruments on arrays. The "fragile knowledge" explanation is interpretive, and the authors say so.

**Status.** consider.

---

## 2. The one frequent construct misconception was `return`

**Observation.** Across twelve questions, the authors found only one where a programming-construct misconception was common: "Question 6, where students did not completely understand the semantics of `return`." A separate transcript showed a student confusing an array *position* with the *contents* at that position, but the authors classify that as fragility rather than a settled misconception.

**Source.** Same paper, §"Misconceptions" (p. 142 of the bulletin pagination).

**Relevance.** `return` versus `print` is the highest-yield misconception check available, and it is cheap to test: a function that prints the right value and returns `None`. Python Desk already has a `return` error category; the finding argues for at least one fixture per function chapter where the plausible mistake is "printed instead of returned".

**Qualification.** One question in one study; the instrument did not probe assignment, aliasing, or scope, which the authors note as a limitation.

**Status.** consider.

---

## 3. A notional machine is a deliberate simplification, and should be stated

**Observation.** Berry and Kölling describe a notional machine as "an abstraction of the physical machine designed for comprehension and learning purposes", implemented for novices in BlueJ. They answer the common objection that students should learn "what really happens" by noting that "all models held by almost all programmers are notional, in that they represent simplifications of the real machine".

**Source.** Berry & Kölling, *The Design and Implementation of a Notional Machine for Teaching Introductory Programming*, WiPSCE 2013. Local: `sources/berry-kolling-2013-notional-machine/paper.pdf`, Abstract and §1.

**Relevance.** Python Desk teaches names, lists, and mutation without ever stating a model of what happens when a line runs: what a frame is, what a name is bound to, when an object is shared. A short, explicitly simplified machine - names point at objects; a list is one object that several names can point at - would give the debugging chapter something to reason with.

**Qualification.** A design paper with a small evaluation. It argues for a design; it does not show learning gains.

**Status.** consider.

---

## 4. Prediction before reveal is the intervention shape that targets behaviour misconceptions

**Observation.** Henley and colleagues built an editor that "identifies misconceptions by periodically prompting the novice program[mer]" to predict behaviour before the code runs. Their premise is that novices hold wrong beliefs about *how their code behaves*, which survive ordinary running and error messages.

**Source.** Henley et al., *An Inquisitive Code Editor for Addressing Novice Programmers' Misconceptions of Program Behavior*, 2021. Local: `sources/inquisitive-editor-2021/paper.pdf`, Abstract.

**Relevance.** This is exactly the shape of Python Desk's predict checkpoints, which suggests extending the pattern into the project workspaces: ask for the expected output before the first run, and compare afterwards. It also suggests that a wrong prediction is more informative than a failed run.

**Qualification.** Only the abstract was read in this pass; the study is small, and prompting may work through attention rather than through the specific questions.

**Status.** trial.

---

## 5. Feedback that names the smallest correction is stronger than pass/fail - and needs a reference solution

**Observation.** Singh, Gulwani, and Solar-Lezama generate feedback by deriving "minimal corrections" to an incorrect program, giving "a quantifiable measure of exactly how incorrect a given solution was". The method requires a reference implementation and an error model of likely mistakes.

**Source.** Singh et al., *Automated Feedback Generation for Introductory Programming Assignments*, PLDI 2013. Local: `sources/singh-2013-automated-feedback/paper.pdf`, Abstract.

**Relevance.** Python Desk's Practice already stores a reference solution and mistake fixtures for each coding task. That is precisely the input this approach needs. A first step that needs no new machinery: when a submission fails only one fixture, say which behaviour differed and what the correct behaviour is, instead of reporting a count.

**Qualification.** Assumes small, well-specified programs; not evaluated with beginners at scale; the paper's guarantees are about the repair search, not about learning.

**Status.** trial.

---

## 6. Stronger explanations abstract from the code; weaker ones restate it

**Observation.** In answers to "explain in plain English" questions, higher-band students used words that describe what the code does ("found"), while lower-band students stayed closer to the code's own text ("middle"). The authors suggest the difference is a modest but real abstraction step.

**Source.** Pelchen & Lister, *On the Frequency of Words Used in Answers to Explain in Plain English Questions by Novice Programmers*, ACE 2019. Local: `sources/pelchen-lister-2019-explain-plain-english/paper.pdf`, discussion around Q29-Q35.

**Relevance.** Python Desk's "explain in your own words" items should reward mechanism words ("adds one to each item") rather than restating syntax, and should not demand intent vocabulary the lesson never introduced. It also warns against grading by keyword overlap with a model answer.

**Qualification.** Descriptive word-frequency analysis of a small corpus; not a rubric, and the band assignment is by overall performance.

**Status.** consider.

---

## 7. Reading a program builds two representations, and beginners may only build the first

**Observation.** Burkhardt, Détienne, and Wiedenbeck model object-oriented program comprehension on van Dijk and Kintsch's text-comprehension theory, whose "key aspect ... is the distinction between" a surface representation of the text and a situation model of what it describes.

**Source.** Burkhardt et al., *Mental Representations Constructed by Experts and Novices in Object-Oriented Program Comprehension*, INTERACT 1997. Local: `sources/burkhardt-1997-mental-representations/paper.pdf`, Abstract.

**Relevance.** A worked example that shows only the code and its output invites a surface representation. One that names the goal of each step invites the situation model. This is a cheap change to existing worked examples, and a testable one: ask the learner what the function is *for* after studying it.

**Qualification.** Only the abstract was read here; the model is from 1997 and from object-oriented code. Treat the design implication as a hypothesis.

**Status.** trial.

---

## 8. The computing-education evidence base is broad but shallow

**Observation.** The ITiCSE 2018 working group classified 1666 papers after excluding posters and work-in-progress, and report that the review required reading abstracts and often full texts to judge relevance at all - evidence of a large but uneven literature.

**Source.** Luxton-Reilly et al., *Introductory Programming: A Systematic Literature Review*, ITiCSE 2018 Companion. Local: `sources/luxton-reilly-2018-review/paper.pdf`, method section.

**Relevance.** A confident claim about "what works for beginners" is rarely supported by more than one small study. Python Desk's habit of running a local trial before adopting a teaching idea is the right response; this finding supports keeping it and recording the trial outcome.

**Qualification.** The count is of papers, not of quality; the review's own quality judgements are elsewhere in the document, which was sampled rather than read in full here.

**Status.** no action beyond confirming current practice.

---

## 9. Python Desk teaches list mutation but never names the name-to-object relation

**Observation.** The Python course's lists chapter has three blocks: read and update items by position, build a result list, and handle an empty list. The first block explains `ports[1] = 9` and `ports.append(2)` and stops there. A search of the Python course sources for aliasing vocabulary ("two names", "same list", "shares", "points to", "copy of") found nothing, while the C++ course has explicit aliasing content: a `cpp-values` check titled "Trace a copied reading" and a chapter on choosing value or reference parameters.

**Source.** `outputs/python-tutor/public/curriculum.mjs` (`lists-index`, `lists-build`, `lists-empty`), `public/cpp-bank.mjs`, `public/cpp-practical.mjs`. Inspection only; no acquired material.

**Relevance.** This is the exact gap findings 1-3 point at. A learner can pass the lists chapter while believing that `b = a` copies a list, and nothing later contradicts it. A single block - two names, one list; what `b = a` does and does not do; what `b = a[:]` does - would close it, and would give the debugging chapter a real misconception to work with.

**Qualification.** Based on block titles, the `lists-index` prose, and a vocabulary search. The full 44 lesson blocks were not read, so a passing mention elsewhere cannot be ruled out.

**Status.** consider.

---

## What is missing from this evidence

The four most-cited reviews in this area are not held locally: Sorva on notional machines, Sorva, Karavirta and Malmi on program visualisation, Qian and Lehman on misconceptions, and Dunlosky et al. on learning techniques. Two of them (Qian and Lehman; Dunlosky) would settle questions that findings 2 and 6 raise only partly. Obtaining them through a library, or from an author, is the highest-value next acquisition.

---

# Systems and performance notes

## 10. A small kernel is a better first systems text than a survey

**Observation.** xv6 is deliberately small: a RISC-V kernel with processes, virtual memory, traps, locks, a file system, and system calls in a few thousand lines. The book ties each chapter to named source files, and the MIT 6.1810 labs extend that same tree (system calls, page tables, copy-on-write, threads, networking, locks, file systems, mmap).

**Source.** `sources/xv6-riscv-book` and `sources/xv6-riscv`, plus the 6.1810 course site (`sources/mit-6.1810`, especially `labs/` and `schedule.html`).

**Relevance.** If Python Desk ever teaches what happens below the interpreter, one real system read closely is more defensible than a tour of abstractions. The lab structure also supplies a model for exercises that state a goal, a starting point, and tests without dictating the implementation.

**Qualification.** xv6 is one pedagogical design, not a production kernel; it is RISC-V and assumes C. The labs need a Unix-like machine and QEMU, which this workspace does not provide.

**Status.** consider, only after a decision that systems material belongs in the course.

---

## 11. Performance teaching must begin with measurement design

**Observation.** MIT 6.172 organises performance work around hypotheses, measurement, and machine assumptions: locality, profiling, vectorisation, parallel loops, and measured speed-ups. The course material repeatedly ties a claimed improvement to the benchmark and hardware that produced it.

**Source.** `sources/mit-6.172` (lecture slides and assignments), plus `sources/flamegraph`, `sources/perf-tools`, and `sources/bpftrace` for the observation tools.

**Relevance.** A Python lesson that says "use a set because it is faster" is making an unmeasured claim. The 6.172 structure suggests a better pattern: state the cost model, measure a distribution, name the machine, then generalise only as far as the evidence allows.

**Qualification.** 6.172 assumes C and specific hardware; its speed-up figures are not portable. The library holds reading copies, not the course's build infrastructure.

**Status.** consider for any future performance strand.

---

## 12. Observation before modification is the safe first kernel contact

**Observation.** The acquired Linux material offers two levels of contact: read the API contract in `linux-kernel-docs`, or observe a running kernel with ftrace, perf, or eBPF (`perf-tools`, `bpftrace`). Writing and loading a module (`lkmpg`) is a third, riskier level.

**Source.** `sources/linux-kernel-docs`, `sources/linux-insides`, `sources/lkmpg`, `sources/bpftrace`, `sources/perf-tools`.

**Relevance.** A first lab that asks a learner to load a module on their own machine has a large blast radius for a small learning gain. Observation tools answer real questions with a smaller boundary, and the documentation teaches the contract before the code.

**Qualification.** eBPF and ftrace still need privileges and kernel support; WSL2 may not expose everything. The safe environment is a disposable VM with a snapshot.

**Status.** consider as a safety rule for any future kernel lab.

---

## 13. Reliability is a separate body of knowledge from correctness

**Observation.** The Google SRE material treats SLOs, error budgets, toil, monitoring, release engineering, and postmortems as engineering objects with their own measurements. The MIT 6.033 reading course frames the same territory as names, layers, and failure.

**Source.** `sources/google-sre-book`, `sources/google-sre-workbook`, `sources/software-engineering-at-google`, `sources/mit-6.033`.

**Relevance.** Python Desk's correctness checks answer "does this program produce the right value?" They do not answer "what happens when the reply is lost, the disk is full, or the process is killed?" If a later stage claims to teach systems, it needs the second vocabulary, not only the first.

**Qualification.** Both SRE books assume an organisation with real traffic and on-call. Their practices do not transfer unchanged to a single learner.

**Status.** no action for the current Python curriculum; consider for a later stage.

---

## 14. The systems licences are usable, but several are not remixable

**Observation.** The new acquisitions are mostly openly licensed, but the terms differ in ways that matter: MIT for xv6, Apache-2.0 for bpftrace, GPL-2.0 for the kernel docs and perf-tools, OSL-3.0 for lkmpg, CC BY 4.0 for the RISC-V manual and AOSA, CC BY 3.0 US for the 6.1810 site, and CC BY-NC-ND 4.0 for the SRE books, *Modern C*, and *Software Engineering at Google*. FlameGraph has no top-level licence and mixes CDDL-1.0, GPL-2.0-or-later, and Apache-2.0 per file.

**Source.** Licence files and footers recorded in `catalog.mjs`; see the licence table in `README.md`.

**Relevance.** NoDerivatives material can be quoted but not paraphrased into course prose, and the mixed FlameGraph licences cannot be treated as one grant. Recording this now prevents a later author from assuming that "open" means "remixable".

**Qualification.** Licence statements were read from the acquired copies or the publisher's page; they are not legal advice.

**Status.** no action beyond following the recorded terms.

---

## What is missing from the systems evidence

The library has no modern architecture textbook with exercises, no full
operating-systems textbook with a clear redistribution licence, no networking
text beyond sockets, no distributed-systems textbook, and no statistics or
queueing text. A RISC-V simulator, a kernel source tree, and a disposable lab
environment are also absent. The [provisional knowledge
map](../research/python-desk-systems-knowledge-map.md) records these gaps
against the stages they would support.

---

# Cross-disciplinary pedagogy notes (2026-12-01)

## 15. Prediction is more useful when the learner can account for divergence

**Observation.** Prior prediction-before-observation and self-explanation research motivates asking for an initial prediction and the first state that diverges from it.

**Source.** Crouch et al. (2004), [demonstrations](https://mazur.harvard.edu/publications/classroom-demonstrations-learning-tools-or-entertainment); Chi et al. (1989), [self-explanations](https://doi.org/10.1207/s15516709cog1302_1). See [synthesis](../research/python-desk-scholarly-synthesis-2026-12-01.md). External references only; no local copies acquired in this pass.

**Relevance.** Matrix order and program traces provide discriminating cases. **Qualification.** No study here tested a retained ledger in Python Desk. **Status.** trial.

## 16. Representational competence is not the number of coordinated views

**Observation.** Ainsworth's DeFT framework separates representational functions and tasks. **Source.** [DeFT (2006)](https://doi.org/10.1016/j.learninstruc.2006.03.001). **Relevance.** Ask learners to infer a time-history or code trace before showing a second view. **Qualification.** May increase cognitive load; reuse the existing wave study before considering another intervention. **Status.** consider.

## 17. Transfer needs a comparison and a limit to the analogy

**Observation.** Analogical encoding can facilitate abstraction across examples. **Source.** [Gick and Holyoak (1983)](https://doi.org/10.1016/0010-0285(83)90002-6); [Gentner et al. (2003)](https://doi.org/10.1037/0022-0663.95.2.393). **Relevance.** Compare loop invariants and conditional physical conservation, or rate vs amount accumulation. **Qualification.** Remote domain transfer untested here; explicitly distinguish mathematical/program conditions from physical modeling assumptions. **Status.** consider.

## 18. Fresh reasoning without support is different from immediate success

**Observation.** Retrieval can improve delayed retention relative to restudy. **Source.** [Roediger and Karpicke (2006)](https://pubmed.ncbi.nlm.nih.gov/16507066/). **Relevance.** Preserve first, cued and fresh delayed responses separately; already consistent with [learner studies](../agent-forum/studies/README.md). **Qualification.** Prose study, no imported effect estimate or new assessment rule. **Status.** consider.
