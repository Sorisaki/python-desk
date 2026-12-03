# Findings for Python Desk

Nine pedagogy observations from the 2026-11-30 acquisition pass, followed by
five systems and performance notes from the same pass. Each one names what was
observed, where it comes from, what it could change in Python Desk, and what it
does not establish.

Record curriculum and architecture trials in the [Agent Forum](../agent-forum/README.md).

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

## 9. The list chapter gives optional aliasing explanations

**Observation.** The course book comparison, optional debugging study, and deeper reading already ask learners to trace two names referring to one list. The chapter's main practice and quizzes give little direct evidence that a learner can use this model on a fresh case.

**Source.** The [aliasing forum investigation](../agent-forum/threads/2026-11-30-lists-aliasing-is-taught.md), checked against `positions-and-aliases`, `lists-copy-study`, and the Course book comparison for `lists-index`.

**Relevance.** Use the existing prediction and shallow-copy contrast when a learner needs the mechanism. A later assessment can ask for an unfamiliar trace and an explanation of which objects change. The result would help judge readiness for pointers and storage in C.

**Qualification.** Source inspection establishes coverage and the available checks. Learner responses are still needed to determine how well the optional lesson transfers.

**Status.** Corrected 2026-11-30. The earlier finding missed material outside the main lesson module.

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

**Qualification.** Access to traces depends on privileges and kernel configuration. A disposable VM needs a verified isolation boundary as well as a reset mechanism. QEMU explicitly excludes TCG emulation from its guest-isolation guarantee. Use cross-ISA emulation inside the proposed outer guest. [QEMU security policy](https://www.qemu.org/docs/master/system/security.html)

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

**Observation.** The catalog records MIT for xv6, Apache-2.0 for bpftrace, GPL-2.0 for the kernel docs and perf-tools, OSL-3.0 for lkmpg, CC BY 4.0 for the RISC-V manual, CC BY 3.0 for AOSA, and CC BY 3.0 US for the 6.1810 site. *Modern C* and *Dive into Systems* use CC BY-NC-ND 4.0 for the book text. Beej's C and networking guides use CC BY-NC-ND 3.0 for the prose and separately dedicate the presented C code to the public domain. FlameGraph has no top-level licence and mixes CDDL-1.0, GPL-2.0-or-later, and Apache-2.0 per file.

**Source.** Licence files and footers recorded in `catalog.mjs`; see the licence table in `README.md`.

**Relevance.** NoDerivatives material can be quoted but not paraphrased into course prose, and the mixed FlameGraph licences cannot be treated as one grant. Recording this now prevents a later author from assuming that "open" means "remixable".

**Qualification.** Licence statements were read from the acquired copies or the publisher's page; they are not legal advice.

**Status.** no action beyond following the recorded terms.

---

## What is missing from the systems evidence

Architecture and operating-systems gaps have online coverage through
*Dive into Systems*, Nand2Tetris, and OSTEP. Networking beyond sockets,
distributed systems, and statistics still need project-specific references.
The library holds xv6 source and pinned Linux docs. The first Linux reading
can use the upstream source at the matching tag. See the [systems knowledge
map](../research/python-desk-systems-knowledge-map.md) for lab prerequisites
and the untested VM acceptance checks.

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

---

# Reservoir expansion findings (2026-12-03)

Twelve primary-sourced observations from the 2026-12-03 expansion pass (53 newly acquired resources across Maths, Statistics, Physics, C++, CS/Systems, Pedagogy/Assessment/PER, and Software Toolkits, plus empirical VM runtime probes). Every finding cites exact inspected files or empirical checks and names what remains open.

## 19. Summarise skewed timings with median and IQR, not mean and single runs

**Observation.** Both *Think Stats* (3e) and *Introduction to Modern Statistics* (2e) show why single measurements and arithmetic means mislead on right-skewed distributions with outliers—exactly the shape produced by browser/OS timings—while simultaneously cautioning (`foundations-errors.qmd`, line 449) that the sample median has higher sampling variability than the mean on symmetric data. Percentile-based summaries (median, interquartile range, 5th–95th percentile intervals, and explicit outlier inspection) make skewed spread legible without hiding tail behaviour.

**Source.** Downey, *Think Stats 3e*, `sources/think-stats-3e/nb/chap02.ipynb`, `chap04.ipynb`, `chap05.ipynb`, `chap08.ipynb`; Çetinkaya-Rundel & Hardin, *Introduction to Modern Statistics 2e*, `sources/openintro-ims/foundations-errors.qmd` and `model-applications.qmd`.

**Relevance.** Directly anchors the next planned Maths block (`math-measurement-spread`, currently the sole prerequisite gap blocking `performance` and `distributed` in `outputs/python-tutor/public/roadmap-prerequisites.mjs`). Exercises should pair a clean symmetric timing sample with a skewed/outlier timing sample so learners see *when* mean and median diverge and why one fast run cannot support a speedup claim.

**Qualification.** Both textbooks teach statistics with pandas/NumPy or R/tidyverse rather than Python Desk's stdlib-only Pyodide harness; numerical code examples must be written in plain Python (`sorted`, slicing, `statistics` stdlib).

**Status.** consider (ready for `math-measurement-spread` authoring).

---

## 20. Multiple-choice items work best for formative diagnosis, not summative proof

**Observation.** In a first-year CS comparison of multiple-choice questions (MCQs) against short constructed-response questions (CRQs), McKenna concludes: "Well-designed MCQs can be very useful within the learning process by providing instant formative feedback. However, their role in summative assessments is problematic: most significantly because number right scoring overestimates student performance." The paper also notes empirical evidence that 3-option MCQs match or rival 4- and 5-option items while reducing author effort on weak distractors, and warns that test-bank MCQs frequently leak cues to the keyed answer. Independently, Lee, Kim & Jo (2025) show on CS subjects (Python, databases, ML) that implausible distractors are dismissed on sight and collapse diagnostic power; distractors must reflect genuine student misconceptions, a rule echoed in Carpentries Instructor Training (`02-practice-learning.md`, `18-preparation.md`).

**Source.** McKenna (2018), `sources/mckenna-2018-mcq-vs-crq/paper.pdf` (§2.1 and Conclusion); Lee, Kim & Jo (2025), `sources/lee-2025-cs-distractors/paper.pdf` (Abstract, Fig. 1); Carpentries Instructor Training, `sources/carpentries-instructor-training/episodes/02-practice-learning.md` and `18-preparation.md`.

**Relevance.** Validates Python Desk's separation of quick formative checks from independent coding/constructed-response mastery evidence, and gives a concrete audit checklist for existing quizzes: every distractor should name a specific misconception (not filler), and 3 tight misconception-grounded options beat 4 options padded with an obvious throwaway.

**Qualification.** McKenna (2018) is a single-institution CS study; Lee et al. (2025) focuses on DPO-trained LLM distractor pipelines rather than human quiz writing. Haladyna et al. (2002) remains on the owner wishlist for full item-writing rules.

**Status.** consider.

---

## 21. Sequence introductory programming skills explicitly: trace → syntax → read templates → write templates

**Observation.** Xie et al. (2019) propose and test a four-skill incremental theory of CS1 instruction: (S1) reading semantics (tracing execution), (S2) writing semantics (syntax, explicitly contrasting "bad code" with "fixed code"), (S3) reading templates (recognising reusable patterns such as variable swap, digit processing, approximate float equality, and min/max), and (S4) writing code with templates. In their classroom experiment, explicit incremental instruction improved exercise completion rates and lowered error rates relative to business-as-usual teaching. The CC BY 4.0 curriculum archive provides concrete memory-table tracing tasks, syntax-repair tables, and a post-test scoring rubric.

**Source.** Xie et al. (2019), `sources/xie-2019-theory-of-instruction/paper.pdf` (Abstract and §4.2, p. 222); `sources/xie-2018-cs1-curriculum-archive/learning_materials/` and `assessment/`.

**Relevance.** Complements PRIMM (`sources/sentance-2019-primm/paper.pdf`, 493 students across 13 UK schools) for Python, C++, and the new C track (`c-values-arrays` and planned C ch. 2–3). Contrasting a single "bad code" snippet with its "fixed code" repair during S2 is an immediately usable authoring pattern for C pointer/format-specifier and C++ reference-mode blocks.

**Qualification.** Xie et al.'s theory explicitly excludes open-ended debugging and inventing new templates, and was tested in a small university sample; Sentance et al. (2019) was a teacher-facilitated K–12 quasi-experiment where peer discussion played a central role absent in solo software unless elicited through written prompts.

**Status.** consider.

---

## 22. Program comprehension spans 12 cells—tracing alone never reaches purpose

**Observation.** The ITiCSE 2019 working group operationalises Schulte's Block Model into a 12-cell matrix crossing four scope levels (atoms, blocks, relations, macrostructure) with three dimensions (text surface, program execution, function/purpose). They distinguish *denotation* (identifying `i` as a variable and `+` as an operator on the text surface) from *connotation* (recognising the role of `i` in context), noting that tasks in the text-surface column cannot assess comprehension of execution or intent.

**Source.** Izu, Schulte et al. (2019), `sources/izu-schulte-2019-comprehension/paper.pdf` (Block Model discussion of Text Surface vs Execution vs Function).

**Relevance.** Extends Findings 1 and 6 into a reusable authoring grid for Practice and Learn checkpoints: a chapter whose items all sit in Text Surface (syntax) and Execution-Atom (single-line value tracing) leaves Execution-Relations (how a loop and conditional interact) and Function-Macrostructure ("what contract does this function enforce?") unassessed.

**Qualification.** Taxonomic synthesis rather than a controlled experiment; use it as a coverage checklist for authored activities, not as a rigid ordering rule.

**Status.** consider.

---

## 23. Subgoal-labeled worked examples cut withdrawal and failure rates, especially for at-risk novices

**Observation.** Across a full CS1 course (expressions, selection, loops, arrays, functions), Margulieux, Morrison & Decker (2020) found that students given subgoal-labeled worked examples were roughly half as likely to withdraw and roughly half as likely to finish with a failing exam average (≤ 70%: 25%, `n = 30`, vs 44%, `n = 64` in control, p. 13), with the strongest benefits appearing among students with academic risk factors—even though mean exam scores across all completers did not differ statistically.

**Source.** Margulieux, Morrison & Decker (2020), `sources/margulieux-2020-subgoals/paper.pdf` (pp. 12–14, Table 8–9, Limitations; CC BY 4.0).

**Relevance.** Directly strengthens Finding 7: adding short, consistent subgoal labels ("1. Initialise accumulator", "2. Check boundary", "3. Update state") to worked examples in Python, C++, and C is cheap, zero-dependency, and testable in a focused A/B learner study—particularly for multi-step chapters (`loops`, `python-transform-records`, `python-stream-processing`, `c-values-arrays`).

**Qualification.** Quasi-experimental design (students self-selected course sections) in Java CS1; average exam scores did not separate significantly. Treat subgoal labels in Python Desk as a testable trial rather than a guaranteed score boost.

**Status.** trial.

---

## 24. Parsons problems and guidance fading bridge worked examples to blank-page coding

**Observation.** Paas & van Merriënboer (2020) highlight three core Cognitive Load Theory effects—the *split-attention effect* (integrating mutually dependent sources in space and time lowers extraneous load), the *worked-example effect*, and the *guidance-fading effect* (gradually moving novices from full examples to partial completions to independent problems). The ITiCSE 2022 working-group systematic review (Ericson et al., 2022) documents how 2D Parsons problems, distractor blocks, faded Parsons problems, and adaptive Parsons scaffolding occupy that exact intermediate step with lower syntax load and faster completion time for comparable near-term learning.

**Source.** Paas & van Merriënboer (2020), `sources/paas-2020-clt/paper.pdf` (pp. 395–396); Ericson et al. (2022), `sources/ericson-2022-parsons/paper.pdf` (Abstract, §1–§4, Fig. 12).

**Relevance.** Two concrete implications: (1) keep state tables, annotations, and error cues visually integrated right beside code or graphs to avoid spatial split attention; (2) faded Parsons / line-ordering tasks remain a credible future Practice modality for the gap between worked examples and blank-editor coding, provided independent blank-page coding remains the mastery gate.

**Qualification.** Paas & van Merriënboer (2020) is a 5-page broad psychological synthesis; Ericson et al. (2022) explicitly note that while completion-time efficiency is well-supported, long-term code-writing transfer evidence remains uneven.

**Status.** trial (for faded Parsons); consider (for keeping traces spatially integrated with code).

---

## 25. Students overestimate how systematically they test—and derive tests from imagined code instead of specs

**Observation.** Bijlsma et al. (2021) surveyed, tested (four exercises), and interviewed CS1 completers who had received no formal testing instruction. **79%** believed they tested systematically, yet their actual test suites missed obvious partitions and boundaries. Critically, "most students can only think of test cases based on programming code. Even if no code was provided (black-box testing), students try to come up with code to base their test cases on."

**Source.** Bijlsma et al. (2021), `sources/bijlsma-2021-student-testing/paper.pdf` (Abstract and Discussion/Conclusion).

**Relevance.** Now backed by the local full text behind `agent-forum/PEDAGOGY-EVIDENCE.md`. Directly explains why `python-testable-functions` (`py-test-boundary`) and project workspaces should ask learners to write equivalence partitions and boundary cases *from the specification before writing or reading code*, and then verify whether those cases catch a buggy mutant.

**Qualification.** Exploratory study of students with zero prior testing instruction; identifies the misconception and overconfidence gap rather than proving a specific instructional remedy.

**Status.** consider.

---

## 26. Passive physics demonstrations fail to improve conceptual explanations; prediction before observation works

**Observation.** Reading the acquired full text of Crouch et al. (2004, Table I, p. 836) confirms the exact magnitude behind Finding 15: across seven mechanics demonstrations, students who passively observed (`Observe`, `N = 220`, 11 min) predicted outcomes slightly better than `No demo` (`N = 297`: 70% vs 61%, `p = 0.03`) but gave **no better conceptual explanations** (24% vs 22%, `p = 0.64`, `h = 0.05`). Requiring a written prediction first (`Predict`, `N = 179`, 13 min) lifted both outcomes (77%, `p < 0.001`) and explanations (30%, `p = 0.04`), and adding discussion (`Discuss`, `N = 158`, 21 min) reached 82% / 32%. At macro scale, Hake's 62-course survey (`N = 6,542`) found 48 interactive-engagement courses averaged normalized Force Concept Inventory gain `⟨g⟩ = 0.48 ± 0.14` versus `0.23 ± 0.04` for 14 traditional courses (`N = 2,084`).

**Source.** Crouch et al. (2004), `sources/crouch-2004-demonstrations/paper.pdf` (Table I, p. 836); Hake (1998), `sources/hake-1998-interactive-engagement/paper.pdf` (§III and §VIII).

**Relevance.** Strong quantitative justification for Python Desk's interactive-prediction design across all 10 Physics chapters: never let an animated physics visual play as a passive "watch this" demonstration—require a locked-in prediction before revealing the evolution, and score/prompt the physical explanation separately from the outcome.

**Qualification.** Crouch et al. tested seven university mechanics demonstrations on near-identical follow-up tasks; Hake's survey is observational across self-reported courses, not a randomized experiment.

**Status.** consider (reinforces current Physics visual-investigation policy).

---

## 27. Wave novices use a "Particle Pulses Mental Model"—target pulse speed and point-by-point superposition explicitly

**Observation.** Wittmann, Steinberg & Redish (1999) found that introductory physics students hold a coherent but wrong "Particle Pulses Mental Model" of mechanical waves: treating a wave pulse like a thrown solid object whose speed increases when the hand flicks harder or faster ("smaller objects are more easily thrown faster → smaller pulses move faster"), and focusing only on the peak when two pulses meet instead of adding displacements point by point across the whole waveform.

**Source.** Wittmann, Steinberg & Redish (1999), `sources/wittmann-1999-mechanical-waves/paper.pdf` (pp. 1–6 and mental-model summary table).

**Relevance.** Gives exact diagnostic distractors and investigation probes for `physics-wave-travel` (distinguishing hand flick speed/amplitude from medium-determined wave speed) and `physics-wave-superpose` (requiring learners to sketch or predict *asymmetric* overlapping pulses point-by-point, not just symmetric peak addition).

**Qualification.** University PER study predating interactive browser wave simulations; Rangkuti & Karam (2022) (currently 403-blocked on APS, in `OWNER-WISHLIST.md`) extends this to snapshot vs time-history graph confusion.

**Status.** consider.

---

## 28. Evoked concept images override formal definitions in mathematics

**Observation.** Tall & Vinner (1981) define a learner's *concept image* as the entire cognitive structure associated with a mathematical concept (mental pictures, examples, properties, processes), distinct from its *concept definition*. Even when learners can recite a formal definition, their evoked concept image (e.g., "a limit is never reached", "continuous means drawn without lifting the pencil") dominates reasoning and causes cognitive conflict on piecewise, constant, or degenerate edge cases.

**Source.** Tall & Vinner (1981), `sources/tall-vinner-1981-concept-image/paper.pdf` (pp. 151–153 and Conclusion).

**Relevance.** Directly applies to `math-linear`, `math-calculus`, and `math-discrete`: lessons should deliberately surface non-prototypical examples (singular/projection matrices with determinant 0, non-smooth corners where secants fail to agree, empty graphs/vacuously true implications) alongside prototypes so learners' concept images align with formal definitions rather than contradicting them.

**Qualification.** Original empirical data focused on limits and continuity among university mathematics students; transfer to linear algebra and discrete mathematics is supported in later literature (Sierpinska 2000, Sfard 1991—both on `OWNER-WISHLIST.md`).

**Status.** consider.

---

## 29. C++, networking, distributed systems, compilers, and Unix shell now have primary local references

**Observation.** This pass closed six long-standing technical gaps recorded in `library/README.md` and `REPORT-2026-11-30-systems.md`: (1) *C++ Core Guidelines* for all 30 live C++ blocks (especially parameter modes `F.15`–`F.21` and container safety—note personal/internal-use licence, cite rule IDs rather than copying prose); (2) Peterson & Davie's *Computer Networks: A Systems Approach* (CC BY 4.0) for protocol layering beyond Beej's sockets; (3) Kleppmann's Cambridge *Distributed Systems Lecture Notes* (2025/26, CC BY-SA 4.0) covering two generals, logical/vector clocks, broadcast, replication, and consensus; (4) Nystrom's *Crafting Interpreters* (MIT C VM + CC BY-NC-ND 4.0 prose) and Siek's *Essentials of Compilation* (CC BY-NC-ND, Python-to-assembly passes); (5) Software Carpentry's *The Unix Shell* (CC BY 4.0) directly matching the prerequisite-ready `shell` roadmap area; and (6) Bootlin's Linux kernel training slides/labs (CC BY-SA 3.0) for Stage 6.

**Source.** `sources/cpp-core-guidelines`, `sources/computer-networks-systems-approach`, `sources/kleppmann-distributed-systems`, `sources/crafting-interpreters`, `sources/essentials-of-compilation`, `sources/carpentries-shell-novice`, `sources/bootlin-linux-kernel`.

**Relevance.** Eliminates the need to write C++, Shell, Networking, Distributed, or Compiler lessons from memory. Full coverage mapping across all 41 live chapters and 9 planned areas is recorded in [`research/python-desk-knowledge-coverage.md`](../research/python-desk-knowledge-coverage.md).

**Qualification.** Commercial authorities (*CS:APP3e*, *A Tour of C++ 3e*, *DDIA*, *CLRS 4e*, *Patterson & Hennessy RISC-V*) remain reference-only in `OWNER-WISHLIST.md`. Several acquired texts carry NoDerivatives or personal-use terms—always check `catalog.mjs` before quoting or adapting.

**Status.** no action beyond using these local sources in upcoming authoring passes.

---

## 30. Empirical runtime capabilities: bundled Clang already emits assembly/LLVM IR, Pyodide resolves NumPy/SciPy/SymPy, and `start.mjs` CSP constrains browser toolkits

**Observation.** Direct inspection and VM probes established four concrete engineering facts that govern future educational-toolkit spikes:
1. **Bundled YoWASP Clang (`outputs/python-tutor/runtime/cpp/clang/bundle.js`)** already emits readable WebAssembly text assembly (`-S -O1`) and LLVM IR (`-S -emit-llvm -O1`) offline with **zero additional runtime bytes**; its compiled target is `wasm32-unknown-wasip1` only (RISC-V and x86-64 backends are not built in).
2. **Bundled Pyodide lockfile (`outputs/python-tutor/runtime/pyodide-lock.json`, Python 3.14.2, 357 entries)** resolves `numpy 2.4.6` (0 deps), `scipy 1.18.0` (depends: `numpy`), `sympy 1.14.0` (depends: `mpmath 1.4.1`, pure-Python wheels), `matplotlib 3.10.8`, `networkx 3.6.1`, and `pandas 3.0.2`. None of these wheels are currently bundled on disk (`runtime/` holds 14 MiB Pyodide + 100 MiB Clang/WASI). Neither `hypothesis` nor `z3-solver` is in the lockfile.
3. **Strict app-origin CSP (`outputs/python-tutor/start.mjs`, lines 56–57)**: `appPolicy` sets `default-src 'none'; script-src 'self'; style-src 'self'` with no `font-src`, no `img-src`, no `media-src`, no `'unsafe-inline'` styles, and no `'wasm-unsafe-eval'`. Meanwhile `runnerPolicy` on the isolated runner origin already permits `'wasm-unsafe-eval'`, `worker-src 'self'`, and `connect-src 'self'`.
4. **Toolkit licensing & accessibility patterns verified from acquired docs**: JSXGraph is dual-licensed **MIT or LGPL-3.0-or-later** (`sources/jsxgraph-docs/LICENSE.MIT`), removing LGPL bundling friction; SceneryStack (`sources/scenerystack-docs`, MIT) documents PhET's Parallel DOM (`pdomOrder`, explicit `aria-disabled` rather than toggling `focusable`) and interactive-description architecture as a reference pattern even without adopting the full TypeScript framework.

**Source.** Direct VM probes of `outputs/python-tutor/runtime/cpp/clang/bundle.js`, `outputs/python-tutor/runtime/pyodide-lock.json`, and `outputs/python-tutor/start.mjs`, plus `sources/jsxgraph-docs`, `sources/scenerystack-docs`, `sources/katex-docs`, `sources/v86-docs`, `sources/brush-shell-docs`, `sources/ripes-riscv-sim`, `sources/hypothesis-docs`, `sources/z3-docs`, `sources/typst-docs`, and `sources/motion-canvas-docs`.

**Relevance.** Any future browser WASM lab (Z3, v86, RISC-V emulator, Rust shell) should live behind the isolated runner origin rather than relaxing `appPolicy`. Any math-typesetting spike (KaTeX vs MathJax SVG) must explicitly account for `font-src` and inline `style` rules in `start.mjs`. And a Stage 1b/2 C-to-IR/assembly comparison view can be prototyped immediately with the *already-bundled* Clang binary. Full evaluation is in [`research/python-desk-educational-toolkit-catalogue.md`](../research/python-desk-educational-toolkit-catalogue.md).

**Qualification.** Capability probes verify technical feasibility only—no app dependency was added, no CSP header was relaxed, and learner benefit for any toolkit candidate remains untested until a bounded Agent Forum spike.

**Status.** consider (guides future toolkit spikes under `outputs/python-tutor/AGENTS.md` and `agent-forum/DECISIONS.md`).

