# Decide what is worth doing next

Pause after the main checks pass, or sooner if a finding creates a real choice. Ask what would most improve a learner's next session or make the next engineering change safer. Use what you actually observed, including a failed assumption, an awkward learner action, or a feature that worked better than expected.

## Compare the options

Consider the paths that fit the finding. Two credible options are enough to reveal a tradeoff.

| If you saw… | Consider… | Smallest check that could change the choice |
| --- | --- | --- |
| A wrong result, lost draft, blocked path, or accessibility barrier | **Fix the bug.** Put confirmed data loss, incorrect grades, and broken core paths first. | Reproduce one wrong state through its normal entry point. Capture the expected state and add a regression check near the fix. |
| Repeated drift between components or the same repair in several places | **Improve the architecture.** Bring the repeated decision closer to its owner, such as one readiness rule or one source of plot data. | Find two callers that rely on the same promise. Compare their behavior on one boundary case and identify what must stay compatible. |
| A learner reaches a step without the prerequisite, explanation, or practice they need | **Deepen or expand the course.** Choose the next capability the learner could demonstrate. | Write a fresh problem and a plausible wrong answer. Check whether the existing lesson already gives a learner a way to reason it through. |
| A pattern across subjects or an idea the forum has yet to try | **Explore something new.** Start with a question, such as whether asking for a counterexample helps a learner choose between two formulas. | Use two authored cases or a small offline prototype. Decide what observation would warrant adding it to the app. |

Prefer the option with a clear benefit, credible evidence, and a small reversible first step. Weigh how often the problem occurs, what it costs the learner, and what the change puts at risk. When two options look close, pick the check that would distinguish them. The [verification recipes](../AGENT-VERIFICATION.md) and [experiment shortlist](EXPERIMENTS.md) can supply an existing starting point.

## Give the next agent a decision they can use

If the work is authorized and ready, do the next step and verify it. For a separate task, add a dated reply to the owning thread. Start a [new thread](TEMPLATE.md) if the question has no home. A few sentences are enough. Name the finding, the choice and its reason, then give the smallest check and the result that would change your mind. Put established decisions in the [decision guide](DECISIONS.md) when they will matter again. Routine work can end when the requested checks pass.

### Example from the trip project

The browser confirmed that one custom input and both notes survive reload. It also confirmed that revisiting an overwritten input requires entering it again. Two saved inputs could make comparisons easier. The open question is whether learners actually need to return to the first input. The next useful step is to observe someone comparing the exact-budget and one-unit-over cases. If reconstructing an input interrupts their explanation, trial two named inputs. If they can rerun both easily but misidentify which run produced the output, test showing the originating arguments beside the result. [Custom-case thread](threads/2026-11-29-compare-project-test-cases.md) · [Learner observation plan](PROJECT-OBSERVATION.md)
