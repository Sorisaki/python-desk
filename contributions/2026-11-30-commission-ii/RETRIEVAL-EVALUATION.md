# Library retrieval and usefulness evaluation

Three tasks chosen to represent the three uses the library claims to support: an empirical design question, a language-semantics question, and a feedback-design question. Retrieval was manual, as the library README prescribes. No new infrastructure was built and no search service was added.

Rating scale:

- **Direct** - the source answers the question and can be cited.
- **Partial** - the source constrains the answer but does not settle it.
- **None** - the library does not hold material that answers the question.

---

## Task 1 - Does tracing deserve to be assessed, and what should a tracing item require?

**Query.** "novice tracing short code fragile ability predict outcome"

**Commands.**

```powershell
.\outputs\python-tutor\windows\node.exe library/tools/pdf-text.mjs `
  library/sources/lister-2004-reading-tracing/paper.pdf --grep "fragile ability"
```

**Hits.**

- Lister et al. 2004, `sources/lister-2004-reading-tracing/paper.pdf`: "Many of the students manifested a fragile ability to systematically analyze a short piece of code." The same paper reports that "few students in any quartile reasoned explicitly at a higher level than the walkthrough", and that the hardest items were skeleton-code completions, not fixed-code traces.
- Pelchen and Lister 2019, `sources/pelchen-lister-2019-explain-plain-english/paper.pdf`: higher-band answers used words that abstract from the code; lower-band answers stayed closer to the code's text.

**Usefulness: direct for the design claim, partial for item design.**

The Lister paper supports treating prediction items as evidence rather than warm-ups. It does *not* specify an item format. The Pelchen and Lister paper supports asking for a mechanism explanation and warns against keyword grading, but it is a word-frequency study, not a rubric.

**What it changed.** The intervention keeps prediction as the checkpoint (not a discussion prompt), and the assessment collection scores explanations with a rubric rather than keyword overlap. The delayed test uses an isomorphic prediction, not a paraphrase of the lesson.

**Limits.** Both studies are old relative to the app's Python 3.14 target, and neither tested Python lists or aliasing. The transfer from Java arrays to Python lists is an inference.

---

## Task 2 - What does Python 3.14 guarantee about `b = a` for lists?

**Query.** "assignment aliasing same object mutable list guarantee"

**Commands.**

```powershell
rg -n "Assignment statements are used" library/sources/python-3.14-docs/python-3.14-docs-text/reference
rg -n "aliasing" library/sources/python-3.14-docs/python-3.14-docs-text/tutorial/classes.txt
rg -n "guaranteed to refer" library/sources/python-3.14-docs/python-3.14-docs-text/reference/datamodel.txt
```

**Hits.**

- `reference/simple_stmts.txt:50-51`: assignment "(re)binds names to values" and modifies "attributes or items of mutable objects".
- `tutorial/classes.txt:45-50`: names "can be bound to the same object"; aliasing has a "possibly surprising effect" for mutable objects.
- `reference/datamodel.txt:90-93`: `c = []; d = []` are guaranteed distinct; `e = f = []` binds the same object to both.
- `faq/programming.txt:520-523`: arguments are passed by assignment, not by reference.
- `faq/programming.txt:1311-1313`: `*` replication creates references, not copies.

**Usefulness: direct.**

This is the strongest retrieval result in the set. The documentation states the exact distinction the intervention needs, including the two cases (alias and separate creation) that the lesson contrasts.

**What it changed.** [PYTHON-SEMANTICS.md](PYTHON-SEMANTICS.md) separates language guarantees from CPython details and from teaching simplifications. The intervention avoids "copies the reference" because the documentation's model is binding, not copying a reference. The assessment's "passed by reference" item is grounded in the FAQ sentence rather than in folklore.

**Limits.** The acquired archive is a partial text build: `library/stdtypes.txt` is absent, and the list type's `copy()` method is at `builtins/stdtypes.txt:1061`. A future author should not assume every documentation page is present. The 3.14 text was read, but the examples were run on 3.13.17; the rules used here are unchanged.

---

## Task 3 - How should Practice feedback name the smallest correction?

**Query.** "automated feedback minimal correction introductory programming error model"

**Commands.**

```powershell
.\outputs\python-tutor\windows\node.exe library/tools/find-open-copy.mjs "Automated Feedback Generation for Introductory Programming Assignments" 3
.\outputs\python-tutor\windows\node.exe library/tools/pdf-text.mjs `
  library/sources/singh-2013-automated-feedback/paper.pdf --grep "minimal"
.\outputs\python-tutor\windows\node.exe library/tools/pdf-text.mjs `
  library/sources/keuning-2018-feedback-review/paper.pdf --grep "hint"
```

**Hits.**

- Singh, Gulwani, and Solar-Lezama 2013, `sources/singh-2013-automated-feedback/paper.pdf`: derives "minimal corrections" and reports feedback on 65% of incorrect submissions in about 10 seconds.
- Keuning, Jeuring, and Heeren 2018, `sources/keuning-2018-feedback-review/paper.pdf`: classifies feedback approaches, including hints that guide a student toward a correct program.

**Usefulness: partial.**

The sources establish that minimal corrections are feasible when a reference solution and an error model exist, which Python Desk already stores. They do not give learner-facing wording, tone, or a rule for when to withhold the correction. Keuning's review is a map, not a recipe. A search for "minimal" in the Keuning text returns nothing; the review's vocabulary is "hints" and feedback types, so the two sources do not line up neatly.

**What it changed.** The practice task's feedback names the smallest cause ("copy before appending") instead of restating the whole solution, and the task is designed so the failure category (`mutation`) is informative. The assessment's item 8 asks for two repairs and a trade-off, which is the closest the library evidence supports without overclaiming.

**Limits.** No source in the library reports a learning study of minimal-correction feedback with beginners. The claim that this feedback *teaches* better is not supported; only the claim that it is *derivable* is.

---

## What the three tasks show

| Question type | Best result | Confidence |
| --- | --- | --- |
| Empirical design claim | Lister 2004 | Usable, with age and language qualifications |
| Language semantics | Python 3.14 docs | Strong; cite directly |
| Feedback wording | Singh 2013 + Keuning 2018 | Partial; design inference, not evidence |

The library is strongest when the question is "what does the language guarantee?" and weakest when the question is "what wording helps a beginner?". That is not a defect of the acquisition; it reflects the state of the evidence, which finding 8 already describes as broad but shallow.

## Retrieval failure to record

A fourth question - "what is the best sequence for teaching aliasing?" - has **no direct answer** in the library. The closest held source is the Berry and Kölling design paper, which argues for a stated notional machine but does not compare sequences. Sorva's dissertation on notional machines is a reference-only record (`sorva-2013-notional-machines`), and an attempt to fetch an open copy was blocked; see [REPORT.md](REPORT.md). Do not cite the library as if it settled sequencing.

## Method limits

- Retrieval was manual and dependent on the searcher's vocabulary. A different phrasing may miss a source; the finding-9 error in `FINDINGS.md` is a live example of that failure mode.
- `pdf-text.mjs` is approximate. Quotations were checked in context, but a phrase that fails to extract is not evidence of absence.
- Usefulness ratings are judgements about this commission's tasks, not a benchmark.
- No causal claim is made about library use improving the app. The evaluation shows that three specific questions were answered, partially answered, or not answered.
