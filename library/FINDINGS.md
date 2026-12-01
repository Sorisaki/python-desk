# Findings for Python Desk

Nine observations from the 2026-11-30 acquisition pass. Each one names what was observed, where it comes from, what it could change in Python Desk, and what it does not establish.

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
