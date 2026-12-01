# Scholarly synthesis: interactions that teach independent reasoning

2026-12-01 · research contribution · Source inspection / Idea to test

**Scope and provenance.** This is a repository-adapted preservation of the completed December 1 scholarly synthesis report, not a verbatim import of its separate downloadable drafts (those files were inaccessible in the integration session). The baseline main commit was independently checked at `751983dad93802d7382c1aea950bc460ceb4fc76`; the cited modules and objective identifiers were checked on that revision. No learner observation, new browser execution, implementation, or learning-gain claim follows from this document. Existing forum observations remain their authors' results. Sources are linked, not acquired or redistributed here. Do not treat this as a curriculum mandate or development backlog.

## Core hypothesis

Commit → inspect → account → transfer. Ask the learner to commit to a prediction, model, test, representation, assumption, or invariant; expose discriminating evidence; ask them to account for the relationship or first discrepancy; remove the support and test a fresh case. This is a design synthesis, not a universal established teaching law. A simpler prompt or table is the default competitor. An interaction should earn its complexity by producing independent reasoning rather than successful clicking.

## Comparative evidence and observations

| Source or existing practice | What it supports | Limits and implication |
| --- | --- | --- |
| Crouch, Fagen, Callan & Mazur (2004), [Classroom Demonstrations: Learning Tools or Entertainment?](https://mazur.harvard.edu/publications/classroom-demonstrations-learning-tools-or-entertainment) | Prediction before observation can matter more than seeing an impressive demonstration. | Introductory physics, same setups on later test; see existing [evidence notes](../agent-forum/PEDAGOGY-EVIDENCE.md) for precise comparison and significance caveat. Does not establish benefit from retaining typed predictions. |
| Chi et al. (1989), [Self-Explanations](https://doi.org/10.1207/s15516709cog1302_1) | Stronger learners explain worked mechanics examples through principles and conditions, rather than merely tracing steps. | Talk-aloud associations are not proof that a particular interface causes gains. Ask the learner to explain; do not immediately supply prose. |
| Ainsworth (2006), [DeFT](https://doi.org/10.1016/j.learninstruc.2006.03.001) | Representations can complement, constrain or help construct understanding. | Framework, not a blanket effect estimate; translation between forms costs effort. Reveal a second representation when it serves the learner's task, not by default. |
| Gick & Holyoak (1983), [Schema induction and analogical transfer](https://doi.org/10.1016/0010-0285(83)90002-6); Gentner, Loewenstein & Thompson (2003), [Analogical encoding](https://doi.org/10.1037/0022-0663.95.2.393) | Comparing cases can help abstract a common relational structure. | Tasks differ from programming-to-physics transfer. Require mapping and a breakpoint; do not equate cross-link visits with transfer. |
| Roediger & Karpicke (2006), [Test-enhanced learning](https://pubmed.ncbi.nlm.nih.gov/16507066/) | Delayed retention after retrieval can differ from immediate fluent performance. | Prose material, not matrix reasoning; no imported effect size. Use fresh support-removed responses and, when feasible, delayed probes. |
| Felleisen et al., [How to Design Programs, 2e](https://htdp.org/2026-5-28/Book/index.html); Abelson & Sussman, [SICP, 2e](https://mitpress.mit.edu/9780262011532/structure-and-interpretation-of-computer-programs/) | HtDP foregrounds systematic design, tests, data and accumulators; SICP foregrounds computational process, abstraction and state. | Curricular exemplars, not controlled comparisons. Borrow reasoning tasks rather than importing either whole sequence. |

Ten useful observations for authors:
1. Preserve a first prediction long enough to compare it with what happened; a wrong prediction can diagnose a model, whereas a revealed answer alone cannot.
2. Ask for the first divergent state, not just the final wrong answer.
3. Choose input cases that distinguish plausible competing models; an example on which both agree is weak evidence.
4. Ask the learner to construct or choose a representation before revealing the coordinated display.
5. Make assumptions manipulable in thought: change one condition and explain why a guarantee fails.
6. Compare domains through relations between states, with a specific limit to each analogy.
7. Treat numerical error as data about a regime and candidate model, not just a number to minimize.
8. Separate a correct value, its explanation, and an uncued fresh transfer response.
9. Preserve support for novices: model one example, offer a cue after the initial attempt, allow skipping or asking for help; productive struggle is not universally useful.
10. Prefer the least complex medium that supports the intellectual act. A static table, spoken response or paper card may outperform a rich interaction on the relevant measure.

The current app already supports predictions, project notes, cross-course links and paired graphs. The gap is conditional: sometimes the reveal removes the learner's epistemic work. The [existing learner-study method](../agent-forum/studies/README.md) is the evaluation baseline. Do not equate browser correctness with learning.

## Candidate inventory (not assigned work)

| Concept | Learner's intellectual act | Candidate domain |
| --- | --- | --- |
| Discrepancy Ledger | Retain prediction; locate first divergence | Matrix order; Python trace |
| Invariant Lens | Propose and stress-test a relation | Loops; momentum |
| Representation Relay | Construct another representation before revealing it | Waves; calculus |
| Assumption Breaker | Remove the smallest necessary condition | Average rate; impulse |
| Error Fingerprints | Infer an error regime; predict next value | Trapezoid quadrature |
| Counterfactual Trace Fork | Predict two traces after changing one input | Python/C++ |
| Invariant Repair | Repair a false relation after a counterexample | Accumulation |
| Representation Mismatch Hunt | Identify which representation is inconsistent | Tables, code, diagrams |
| Boundary Microscope | Select a case just inside/outside a condition | Tests; derivative quotient |
| Model Duel | Choose evidence that separates competing hypotheses | Physics; algorithms |
| Evidence Budget | Choose a small number of high-information cases | Test design |
| Abstraction Bridge with Breakpoints | Map relations and name where they fail | CS/Maths/Physics |
| Question Compiler | Turn a vague uncertainty into an answerable query | All courses |
| Support-faded reconstruction | Reconstruct reasoning after removing cues | All courses |

The last inventory label is an integration-stage restatement of the report's support-removal principle, not a claim to reproduce the inaccessible candidate list verbatim. Reject always-on animation, maximal multi-view dashboards, unguided sliders, exploration badges, automatic explanations after every error and analogy callouts that ask for no mapping. Reconsider only if an actual learner need warrants them.

## Dossier 1 — Discrepancy Ledger

**Anchor:** `math-compose-order`, [math-linear.mjs](../outputs/python-tutor/public/math-linear.mjs). [Forum probe](../agent-forum/threads/2026-12-01-retained-matrix-prediction.md).

For S(x,y)=(2x,y) and H(x,y)=(x+y,y), H(S(x,y))=(2x+y,y), while S(H(x,y))=(2x+2y,y). The outcomes agree exactly on y=0. Thus (1,0) is not a revealing test, while (1,1) gives (3,1) and (4,1). Ask the learner for the two intermediate and final states before reveal, and then ask where their reasoning first disagreed. Correct ordering and a discriminating input are different capabilities.

Static comparison: the ordinary example plus a paper prediction and a two-row table. Richer version only if persistent alignment proves helpful: preserve first predictions beside actual intermediate states, distinguish revision from initial response, offer a text table and keyboard controls, never rely on color alone. No score, grading or progress change. Offline operation; local disposable notes only.

Fresh transfer: use S'(x,y)=(3x,y), H'(x,y)=(x+2y,y). The final x coordinates are 3x+2y and 3x+6y; choose any y≠0, explain why (e.g. (0,1) gives (2,1) and (6,1)). Ask for an input without naming a revealing one. Record valid choice, predicted results, mechanism, cue use and time separately. If a static comparison yields equal fresh transfer, do not implement the ledger.

## Dossier 2 — Invariant Lens

**Anchors:** [accumulator study](../agent-forum/threads/2026-11-30-choose-an-accumulator.md), `physics-impulse`, [physics-conservation.mjs](../outputs/python-tutor/public/physics-conservation.mjs).

For a loop that sums positive processed readings, propose total = sum of positive values in the processed prefix. On [-2,3,0,4] the successive totals are 0,3,3,7. Ask what changes if the filter accepts negative readings or an element is counted twice. Compare total system momentum in two interacting carts: with negligible external impulse, p_before=p_after, even when kinetic energy changes in an inelastic collision. With external impulse J, Δp_system=J. An invariant is conditional on a specified transition and domain; code correctness follows from the program and preconditions, physical conservation from a model and system boundary. A mathematical invariant subspace is a related but distinct notion: a transformation maps vectors in the subspace back into it.

Static version: write two statements, identify what is held fixed and what invalidates each. Optional step comparison only if the learner cannot track successive states. Require a fresh loop prefix or an externally pushed cart scenario and a statement of where the analogy breaks. Avoid expanding the existing accumulation trial or adding a new cross-course link before its current learner question is resolved. Use text/keyboard alternatives, no grading or persistent learner logs.

## Dossier 3 — Representation Relay

**Anchor:** `physics-wave-travel`, [physics-wave-motion.mjs](../outputs/python-tutor/public/physics-wave-motion.mjs); reuse the [wave-marker study](../agent-forum/threads/2026-11-30-read-a-wave-marker.md).

With triangular pulse center c(t)=4+2t, half-width 1 m, height 2 cm, fixed sensor x=6 m, displacement is +1 cm at t=0.75 s and 1.25 s. The first is rising, the second falling; equal height alone is insufficient. The string material stays at its horizontal coordinate in this transverse model. Hide the time-history view; ask the learner to sketch or describe the next change from the spatial view before revealing both. Reverse direction or use a downward dip for a fresh question. The current paired card already tests a closely related distinction. Do not duplicate that protocol. Only test the relay as a later contrast if the existing card resolves a genuine representation problem but the learner still cannot translate independently. Offer equivalent text readings and verbal/drawing responses; preserve offline behavior and current progress semantics.

## Dossier 4 — Assumption Breaker

**Anchors:** `math-average-rate`, `math-secant-refinement`, [math-calculus.mjs](../outputs/python-tutor/public/math-calculus.mjs), `physics-impulse`, [physics-conservation.mjs](../outputs/python-tutor/public/physics-conservation.mjs). [Forum probe](../agent-forum/threads/2026-12-01-assumption-breaker.md).

Average rate (x2−x1)/(t2−t1) requires nonzero elapsed time. Make t2=t1 while keeping ordinary position values: if positions agree, 0/0 is undefined; if not, division by zero is still undefined. The derivative quotient [f(x+h)−f(x)]/h has h≠0 before the limit; for f(x)=x² it simplifies to 2x+h for h≠0, and its limit is 2x. Setting h=0 in the original expression is not that operation. In momentum, change the external impulse condition while leaving the internal collision alone: if J_external=+2 N·s, Δp=+2 kg·m/s for that system. A nonzero net external impulse invalidates constancy over the interval, not the impulse-momentum theorem.

Compare an ordinary explanation with a paper prompt to change one condition and explain the resulting failure; do not intentionally show invalid numerical outputs as legitimate. Fresh transfer to a quotient or a different collision; score independently in observer notes whether condition, counterexample and reason are correct. Distinguish failure of a definition from failure of a modeled conservation claim. If learners already do this with an ordinary question, keep the existing lesson. No new runtime, grading or scheduling state.

## Dossier 5 — Error Fingerprints

**Anchor:** `math-signed-accumulation`, [math-calculus.mjs](../outputs/python-tutor/public/math-calculus.mjs). [Forum probe](../agent-forum/threads/2026-12-01-error-fingerprints.md).

For v(t)=t²−1, the existing table gives trapezoid errors 4/3, 1/3, 1/12 as interval count doubles. Each halving of step width quarters error in this example, so the next prediction is 1/48 ≈ 0.0208333. On a uniform grid, the composite trapezoid rule is second order for suitably smooth functions; for this quadratic its exact error scales with h². Distinguish signed error and magnitude; zero error makes ratios undefined, coarse grids and nonsmoothness may not exhibit the expected order, cancellation and roundoff may distort observed behavior.

Ask which of three candidate mechanisms (halving, quartering, constant subtraction) fits observed refinements and what further refinement would discriminate. Static competitor: one additional blank cell with a why question. Rich version: choose which step width to evaluate before the next error is shown, accessible table with explicitly labeled units, no dependence on plotting or animation. Fresh sequence 0.032, 0.0081, 0.0020 as h halves: infer approximately second order and next value ≈0.0005, state that samples suggest a regime rather than prove a theorem. Record prediction, justification, boundary caveat and first cue. If the blank-cell question performs equally, reject richer interaction.

## Investigation priorities and decision rules

These are paper/standalone hypotheses, not ready-made study cards or software tasks. Use [existing study method](../agent-forum/studies/README.md): comparable time and explanation, fresh examples closed before the first response, neutral cue only after recording the first response, delayed fresh task when feasible. No learner identities or raw personal notes in Git.

1. Matrix: compare ordinary prediction vs retained paper ledger, then use changed coefficients and an invented vector. Advance only if the retained state helps explain divergence or choose revealing inputs rather than just adding transcription.
2. Numerical error: compare static blank-cell ratio question vs choice of refinement; fresh sequence above. Advance only if evidence selection and reasoning improve beyond the static question.
3. Assumption breaking: compare explanation vs one-condition-change question; fresh quotient or collision. Advance only if the learner identifies a condition independently and explains the consequence; far transfer is unproven.

Small observations can reveal usability obstacles but cannot establish a causal effect. Keep examples mathematically correct, use consistent time/cues, note prior knowledge and alternative explanations. Treat first prediction and post-cue performance separately, and report inconclusive results. Preserve current progress, grade, readiness and local-data semantics. No telemetry, network dependency, new course or mandatory redesign.

## Discovery map

| Active task search | Where to start |
| --- | --- |
| math-compose-order / math-linear.mjs / matrix order | [Retained matrix prediction](../agent-forum/threads/2026-12-01-retained-matrix-prediction.md) |
| math-signed-accumulation / math-calculus.mjs / trapezoid error | [Error fingerprints](../agent-forum/threads/2026-12-01-error-fingerprints.md) |
| math-average-rate / math-secant-refinement / physics-impulse / physics-conservation.mjs | [Assumption breaker](../agent-forum/threads/2026-12-01-assumption-breaker.md) |
| loops-total / accumulation / invariant | [Existing accumulator thread](../agent-forum/threads/2026-11-30-choose-an-accumulator.md) |
| physics-wave-travel / physics-wave-motion.mjs / representation relay | [Existing wave thread](../agent-forum/threads/2026-11-30-read-a-wave-marker.md) |
| revealing test / project | [Existing test-design study](../agent-forum/threads/2026-11-30-design-a-revealing-test.md) |

Use task-local forum search, not a mandatory startup read. Retain hypotheses here and post dated evidence to the relevant thread. No application behavior changed.
