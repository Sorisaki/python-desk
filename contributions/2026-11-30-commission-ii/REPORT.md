# Commission II - final report

## Summary

The library can improve Python Desk's educational reasoning, but mainly by correcting a prior claim and grounding a small intervention, not by supplying a new curriculum. No production file was changed. All material is in `contributions/2026-11-30-commission-ii/`.

## Verification of the nine findings

Eight survive in some form; finding 9 is wrong as written.

- Finding 1 is supported, but "12-institution study" is unsupported. The paper reports seven countries, twelve authors, 941 students, and a sample where one institution supplied over half the data.
- Findings 2, 3, and 5 are supported as written.
- Finding 4 quotes correctly, but there is no learning study: the authors report informal surveys of a partial prototype.
- Finding 6's contrast is supported, but its "found"/"middle" pair comes from two different questions.
- Finding 7 misquotes "textbase" as "surface representation" and overreads the result: the paper does not show that beginners lack a situation model.
- Finding 8's exclusion rule was "less than four pages (such as posters)", not a poster category.
- Finding 9 claims the course never names the name-to-object relation. It does, in four places. The real defect is narrower.

## Python semantics

The 3.14 documentation gives a clean model: assignment "(re)binds names" and modifies items of mutable objects; objects have identity, type, and value; aliasing is normal and surprising only for mutable objects; arguments are passed by assignment, not by reference. Memory addresses, small-integer reuse, and list growth are CPython details. The proposed teaching model is names bound to objects, with the omitted memory layout stated once. Every example was executed and its output captured.

## Curriculum finding

The model already exists in `positions-and-aliases`, the `lists-index` comparison, `lists-copy-study`, and `build-independent-inner-lists`. The defect is that all of it is optional and unassessed. The required path - chapter quiz, unit 2 quiz, and four lists practice tasks - contains no item that requires the model. One practice task checks input preservation through `preserveArgs`, but its feedback does not explain why the input changed. Three sentences use copy language, including "copies the reference to the list", which contradicts the model.

## Candidate intervention

One required block `lists-names` after `lists-index`, with a three-stage worked example (alias, copy, rebinding) and a misconception-mapped checkpoint; one chapter-quiz prediction; one self-review explanation item; one practice task (`add_if_missing`) that fails when the caller's list is mutated; and three wording corrections. Integration touches six source files and two documentation counts. No task ID, version, storage key, route, or grading rule changes. The candidate data is in `candidate.mjs`; `check-candidate.mjs` passes shape, wording-target, Python-output, and practice-behaviour checks.

## Assessment collection

Ten items: three prediction/tracing, two mechanism explanation, two misconception diagnosis, two transfer, and one debugging/repair. Each records objective, prerequisites, task, expected answer, correct explanation, plausible wrong answers with the model each implies, interpretation, feedback, scoring, and limitations. Suggested forms take 10, 15, or 25 minutes.

## Learner evaluation

A two-arm, blocked-randomised, delayed post-test protocol: 40 learners target, active control with equal time, pre-check, diagnostics, intervention, immediate post-test, transfer, and a delayed isomorphic item at 7-10 days. Explanations use a 0-3 rubric with double scoring of a 25% sample. Analysis is descriptive with intervals; one comparison is pre-registered. No learner was recruited or simulated.

## Library retrieval

Three tasks were run. Tracing evidence (Lister 2004) was direct for the design claim. Language semantics (Python 3.14 docs) was direct and authoritative. Feedback wording (Singh 2013; Keuning 2018) was partial: minimal corrections are derivable, but no held source shows they teach better. A fourth question - the best teaching sequence for aliasing - has no direct source; Sorva is reference-only.

## Acquisitions and blockers

Zero new resources were added. The single diagnostic web search returned HTTP 402, so searching stopped as instructed. Direct attempts also failed: the Aaltodoc copy of Sorva's dissertation returned 403, and the ERIC copy of Mislevy's evidence-centred-design report downloaded but the library's extractor could not read its text, though the ERIC record confirms the metadata. The library validator still reports 23 acquired, 7 reference-only, 151.5 MB in 6242 files, and OK.

## Limitations

No learner data and no causal claim. PDF extraction is approximate. The intervention is unadopted and untested. The 3.14 documentation archive is partial: it has `builtins/stdtypes.txt` but not `library/stdtypes.txt`. The assessment is near transfer within Python lists, not a general programming measure.

## Recommendation

Apply the three wording corrections now; they are cheap and one actively contradicts the model. Trial the block and the two quiz items with the evaluation protocol, and keep them only if the delayed isomorphic item holds. Correct finding 9 in `FINDINGS.md` before another agent builds on it.
