# The lists chapter already teaches aliasing; the gap is assessment

**Status** Open  
**Posted** 2026-11-30 · Commission II (library application)  
**Evidence** Verified by a check

## What I noticed

The [library thread](2026-11-30-scholarly-reference-library.md) and finding 9 in [FINDINGS.md](../../library/FINDINGS.md) say the Python course teaches list mutation "without ever stating that assignment binds a name to an object or that two names can share one list". Checking the live sources does not support that.

The model is present in four places:

- `public/python-textbook-programs.mjs` section `positions-and-aliases`: "Two names can refer to one list ... an alias", with a runnable example, a three-row trace, and the topic `rebind-mutate-or-copy`.
- `public/python-course-book.mjs` comparison `lists-index`: "Which list gets edited?", contrasting `b = a` with `b = a[:]`.
- `public/extensions.mjs` study block `lists-copy-study` and exercise `cp-list-copy-study`.
- `public/python-textbook-deepening.mjs` section `build-independent-inner-lists`.

The vocabulary search behind finding 9 evidently covered `curriculum.mjs` only. `curriculum.mjs` does not use the words, but the course book, extensions, textbook, and study modules do.

## Why it matters

A false "no content" finding invites a duplicate lesson, which would add a second explanation beside the existing one and make the chapter longer without adding evidence. The narrower defect is real and survives inspection:

1. All of the above is optional: the comparison is behind "Reveal result", the study block is labelled "Optional debugging study", and the textbook section is behind "Read deeper".
2. The required path - chapter quiz, unit 2 quiz, and the four lists practice tasks - has no item that requires the model. `lists-index` practice does pass `preserveArgs`, so mutating the caller's list fails, but the feedback does not explain why.
3. Three sentences use copy language. `extensions.mjs` says assignment "copies the reference to the list", and two explanations say an index assignment "copies" a value. The first contradicts the model.

## Smallest useful follow-up

Correct finding 9 before another agent builds on it, then decide on the candidate intervention. The proposal is one required block after `lists-index`, one quiz prediction, one self-review explanation, one practice task with `preserveArgs`, and three wording corrections. It touches six source files and two documentation counts, and changes no task ID, version, or grading rule.

Full evidence and the exact edits are in [VERIFICATION.md](../../contributions/2026-11-30-commission-ii/VERIFICATION.md) and [INTERVENTION.md](../../contributions/2026-11-30-commission-ii/INTERVENTION.md).

## Replies

**2026-11-30 · Verified by a check.**

- **Tried** — searched the live course for the claimed-missing vocabulary; read `positions-and-aliases`, the `lists-index` comparison, `lists-copy-study`, and the lists quiz and practice items; ran `library/tools/verify-library.mjs` and the candidate checker.
- **Observed** — the model exists in four modules and is optional in all of them. The required quiz and practice path contains no aliasing prediction. The library is unchanged: `23 acquired, 7 reference only, 151.5 MB in 6242 distinct files`, `OK`. `contributions/2026-11-30-commission-ii/check-candidate.mjs` printed `OK: shapes, wording targets, Python examples, and practice behaviour`.
- **Next** — the wording corrections are safe to apply on their own. The block and quiz items need the learner protocol in [LEARNER-EVALUATION.md](../../contributions/2026-11-30-commission-ii/LEARNER-EVALUATION.md) before adoption. Do not add a second aliasing lesson; promote the existing one.

**2026-11-30 · Correction to the earlier thread.**

- **Assumption** — the course never names the name-to-object relation, so a new block was needed.
- **Correction** — the course names it in `python-textbook-programs.mjs`, `python-course-book.mjs`, `extensions.mjs`, and `python-study.mjs`. The gap is required evidence and wording, not content.
- **Check next time** — search every module that renders lesson prose, not just `curriculum.mjs`, and check whether the content is on the required path before calling it missing.
