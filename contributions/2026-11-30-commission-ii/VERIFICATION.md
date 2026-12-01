# Verification of the nine library findings

Scope: every claim in `library/FINDINGS.md` was checked against the held original, not against the finding's own summary. Where the original is a PDF, page text was extracted with `library/tools/pdf-text.mjs` and the quoted sentence was read in context. Extraction is approximate, so a quotation is recorded only when the words are unambiguous in the extracted stream.

Classification vocabulary: **supported**, **supported with qualifications**, **insufficient**, **incorrect**, **unverifiable**.

| # | Claim, shortened | Classification | Consequential correction |
| --- | --- | --- | --- |
| 1 | Tracing is a prerequisite; many students cannot trace short code | Supported with qualifications | "12-institution study" is not supported; the paper reports seven countries and 12 authors |
| 2 | The one frequent construct misconception was `return` | Supported | None |
| 3 | A notional machine is a deliberate simplification and should be stated | Supported | None |
| 4 | Prediction before reveal targets behaviour misconceptions | Supported with correction | No learning study exists; only informal surveys |
| 5 | Feedback naming the smallest correction beats pass/fail | Supported | None |
| 6 | Stronger explanations abstract; weaker ones restate | Supported with qualification | Do not present one word pair as a single question's contrast |
| 7 | Reading builds two representations; beginners may build only the first | Supported with qualification | The paper says "textbase", not "surface representation", and does not show beginners lack a situation model |
| 8 | The computing-education evidence base is broad but shallow | Supported | Exclusion was "less than four pages (such as posters)", not a poster category |
| 9 | The course never names the name-to-object relation | **Incorrect as written** | The model is present but optional and unassessed; two sentences prime a copy model |

---

## 1. Tracing is a prerequisite skill

**Status: supported with qualifications.**

Both quotations are exact.

- "Many of the students manifested a fragile ability to systematically analyze a short piece of code." (Conclusion.)
- "Few students in any quartile reasoned explicitly at a higher level than the walkthrough." (Section 5, quartile analysis.)

The design implication - that prediction items should count as evidence rather than warm-ups - follows from the study's own framing, which treats reading and tracing as the missing skill.

**Correction.** The finding calls this a "12-institution study". The paper does not say that. It reports students "from seven countries", names twelve authors, and records 941 contributing students, of whom 556 answered all twelve questions. It also warns that "a single institution contributed over half the performance data" and that only six institutions supplied all twelve questions from at least 20 students. The number 12 belongs to the multiple-choice questions and the author list, not to institutions. This matters because the finding's authority rests on breadth; the honest breadth claim is seven countries with a skewed sample.

**Also worth recording.** The paper's own limitation is that the instrument covered arrays and loops, not assignment, aliasing, or scope. The finding says so, correctly.

## 2. The one frequent construct misconception was `return`

**Status: supported.**

Exact sentence, in the misconceptions discussion: "Question 6, where students did not completely understand the semantics of 'return'." The surrounding text adds that many students did not understand that `return` terminates the loop immediately, and that this was consistent across institutions and countries.

The separate position-versus-contents confusion is also present and is explicitly classified by the authors as fragility rather than a settled misconception. The finding reports that distinction correctly.

**Qualification retained.** One question, one instrument. The finding's proposal - at least one fixture per function chapter where the plausible mistake is "printed instead of returned" - is a design inference, not a result of the study.

## 3. A notional machine is a deliberate simplification

**Status: supported.**

Both quotations are exact.

- Abstract: "The notional machine offers an abstraction of the physical machine designed for comprehension and learning purposes."
- Section 1: "It should be noted that all models held by almost all programmers are notional, in that they represent simplifications of the real machine."

The finding's characterisation - a design paper with a small evaluation that argues for a design rather than showing learning gains - is accurate. The paper describes an implementation in BlueJ and does not report a controlled learning study.

## 4. Prediction before reveal

**Status: supported with a correction to the evidence description.**

The quotation is exact: the editor "identifies misconceptions by periodically prompting the novice programmer with questions about their program's behavior".

**Correction.** The finding says "the study is small". That understates the problem: there is no study of the intervention's effect. The paper reports that portions were implemented as plugins for the Atom editor and that the authors "conducted informal surveys with students and instructors". No comparison, no outcome measure, no learning result. The design rationale is still usable, but the finding should not be read as evidence that prompting improves learning. The finding's own "may work through attention" caveat is the right level of confidence.

## 5. Feedback that names the smallest correction

**Status: supported.**

Both phrases are exact: the system derives "minimal corrections to student's incorrect solutions", giving "a quantifiable measure of exactly how incorrect a given solution was". The evaluation reports feedback on 65% of incorrect submissions in about 10 seconds on average.

**Qualification retained and sharpened.** The paper's claims are about coverage and repair search, not about learning. Its requirement - a reference implementation plus an error model - is the same input Python Desk already stores for Practice tasks, which is why the finding's "no new machinery" first step is credible.

## 6. Stronger explanations abstract from the code

**Status: supported with qualification.**

The band contrast is exact: "higher band students are more likely to use words that abstract from the code, whereas lower band students tend to use words that are a closer reading of the code."

**Correction.** The finding's parenthetical pairs "found" with "middle" as if one question produced both. They come from different questions: the search question supplies "found", the middle-of-three question supplies "middle". The general contrast is supported; the specific pairing is a reviewer's compression and should not be quoted as a single result.

The finding's warning against keyword-overlap grading is well taken: the paper is a descriptive word-frequency analysis, and the authors say the band assignment is by overall performance.

## 7. Two representations from reading a program

**Status: supported with qualification.**

The quotation is exact in substance: "One key aspect of this theoretical approach is the distinction between two kinds of representation the reader might construct from a text: the textbase and the situation model."

**Corrections.**

1. The paper's term is "textbase", not "surface representation". The finding's paraphrase is defensible but should not appear inside quotation marks.
2. The finding's inference - "beginners may only build the first" - is not what the paper shows. The paper reports that the situation model was stronger than the program model on its correctness measures. It does not establish that novices lack a situation model. The design implication (name the goal of each step) remains a reasonable hypothesis, which is how the finding labels it.

## 8. The evidence base is broad but shallow

**Status: supported.**

The count is exact: after screening, "the remaining 1666 papers were classified into at least one and often several of the categories."

**Correction.** The exclusion rule was "papers that were less than four pages long (such as posters), and papers that were clearly identified as work in progress". The finding's "after excluding posters and work-in-progress" turns an example into a category. The practical conclusion - run a local trial and record it - is unaffected.

## 9. The course never names the name-to-object relation

**Status: incorrect as written.**

This is the finding that changes the commission's target, so the evidence is set out in full.

### What the finding claims

"A search of the Python course sources for aliasing vocabulary ('two names', 'same list', 'shares', 'points to', 'copy of') found nothing."

### What the sources contain

| Location | Content |
| --- | --- |
| `public/curriculum.mjs:31` | "A variable is a name bound to a value. Python evaluates the right side of an assignment, then binds that result to the name on the left." |
| `public/python-textbook-programs.mjs:75-113` | Section `positions-and-aliases`: "Two names can refer to one list. Assigning mirror = shelf creates another name for the same list, an alias." Includes a runnable comparison, a three-row trace table, the nested-list boundary, and the topic `rebind-mutate-or-copy`. |
| `public/python-course-book.mjs:7` | Comparison `lists-index`, "Which list gets edited?", contrasting `b = a` with `b = a[:]`, with the explanation "Assignment shares the list. The slice creates a new outer list. With nested lists, the inner objects can still be shared." |
| `public/extensions.mjs:75-85` | Optional study block `lists-copy-study`, "Trace an alias and a separate list", plus exercise `cp-list-copy-study` with `[values, expanded]` tests. |
| `public/python-textbook-deepening.mjs` | Section `build-independent-inner-lists`, contrasting `[[]] * 3` with a comprehension. |
| `public/python-study.mjs:98-101` | Teaching note on shallow copies and shared inner items. |

The vocabulary search evidently covered `curriculum.mjs` only, or searched for exact phrases that the prose does not use. The claim "found nothing" is false for the course as a whole.

### What is actually deficient

Three narrower problems survive inspection.

1. **The required path does not assess the model.** The lists chapter quiz contains `q-lists-corner`, `q-lists-repeats`, `q-lists-scan`, `q-lists-transform`, `q-lists-empty`. None asks about two names for one list. Unit 2's `u2-position` asks only for a printed number after an index assignment. The four lists practice tasks are `lists-endpoints`, `lists-trace-append`, `lists-lengths`, `lists-playlist`; none requires distinguishing rebinding from mutation.
2. **The model sits behind disclosures.** `lists-index` renders its comparison results behind "Reveal result"; the study block is labelled "Optional debugging study"; the textbook section is behind "Read deeper". A learner can complete the chapter without opening any of them.
3. **Two sentences prime a copy model.** `extensions.mjs:76` says "Assigning one list name to another copies the reference to the list." That is implementation talk (a reference count is copied), not the language model, and it invites "the list was copied". `curriculum.mjs` `cp-lists-index` says "The replacement copies the first value, 6, into the last position", using "copy" for an integer assignment.

One implicit check does exist: the `lists-index` practice task passes `preserveArgs: true`, so a learner who writes `result = values` and mutates it fails with the `mutation` category. That is evidence of input preservation, not of the name/object model, and the feedback does not explain why the input changed. The corrected finding should say so rather than "never assessed".

### Consequence for the commission

The intervention should not add a second, parallel aliasing lesson. It should promote the existing model into the required path, assess it once, and fix the two sentences that contradict it. That is the candidate in [INTERVENTION.md](INTERVENTION.md).
