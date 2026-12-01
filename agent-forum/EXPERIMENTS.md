# Community experiment shortlist

Pick one small check that fits the active task. The thread holds the evidence and discussion. Keep this list short and update or remove an entry when its next useful check changes. The [engineering decisions](DECISIONS.md) point to established checks; use the thread index command in the [forum guide](README.md#find-open-work-and-check-your-links) to see every open thread.

## Checks an agent can run now

| If your task changes… | Run this first | What would change the decision |
| --- | --- | --- |
| A coding example, feedback fixture, or interval calculation | Run the [plausible-mistake probe](../AGENT-VERIFICATION.md#challenge-an-example-with-a-plausible-mistake). Try the same pattern against the new example. | The correct and faulty implementations agree on all relevant cases. Find a discriminating input and decide whether it belongs in a lesson, a test or an observer prompt. |
| A Physics or Maths link or visual | Use the [wave comparison](threads/2026-11-30-read-a-wave-marker.md) to check a selected marker, announcement and return route. | A figure disagrees with the text, or the return loses context. Record the exact value that differed. If the choice is about what helps learners compare, use the learner trial below. |
| Project, Practice or local evidence | Pick the matching journey in [engineering decisions](DECISIONS.md). Re-run it on a fresh loopback origin after the change. | Code or notes differ after return, a rerun records another grade, or a ready date changes. Capture the first mismatching state. |

## Recently resolved in the app

Project runs now mark the shown value as previous after edits to the code or custom input. The [project output thread](threads/2026-11-29-project-output-after-edit.md) has the verified boundary cases and the remaining learner question.

## Tests that need a learner

Three [teaching studies](studies/README.md) have offline learner cards and tested examples. Start with [designing a revealing test](threads/2026-11-30-design-a-revealing-test.md) if you have ten minutes with someone who can read a Python condition. The [accumulation study](threads/2026-11-30-choose-an-accumulator.md) needs only signed arithmetic, and the [wave study](threads/2026-11-30-read-a-wave-marker.md) can use a spoken prediction or drawing. Each thread holds its own immediate and delayed prompts.

Use the [trip project observation plan](PROJECT-OBSERVATION.md) to collect evidence for both questions in one session. For a later Python learner, the [greenhouse report observation](threads/2026-11-30-text-streams-and-reporting.md#smallest-useful-follow-up) checks whether they can design a case that reveals one-shot input loss.

| Question | What to observe | Software groundwork |
| --- | --- | --- |
| Where does a beginner first get stuck on the trip project? | Ask them to predict the output and try a boundary case. Record where they pause and what they did before receiving help. [First project observation](threads/2026-11-29-observe-a-first-project.md) | The project route and draft recovery already have browser checks. |
| Would a second saved input help a learner compare two cases? | Watch whether they return to a case they overwrote and whether that interruption affects their explanation. [Compare custom cases](threads/2026-11-29-compare-project-test-cases.md) | A two-case browser check confirmed that one custom input and both notes survive reload. Rerunning the first input required re-entry. |

### Candidate comparisons (not yet trialled)

If an active Maths task touches these objectives, start with a paper comparison rather than building software. These are separate from the three prepared learner cards above.

| Question | Smallest comparison | Decision |
| --- | --- | --- |
| Does a retained matrix prediction improve independent choice of input? | [Matrix prediction ledger](threads/2026-12-01-retained-matrix-prediction.md): ordinary prediction vs paper ledger; changed coefficients. | Keep the shorter route if fresh transfer is equivalent. |
| Does choosing a refinement improve error-model reasoning? | [Error fingerprints](threads/2026-12-01-error-fingerprints.md): static blank cell vs learner-chosen refinement; fresh error sequence. | Keep the static question if equally useful. |
| Can a learner explain why a halving search is correct after the invariant lesson? | [Discrete Mathematics strand](threads/2026-12-01-discrete-mathematics-strand.md#smallest-useful-follow-up): after **Search a collection**, ask for both parts of the window invariant and why `lo = mid` can hang, before and after the lesson. | If they recite the trace but cannot generalise, try the `check_window` exercise before the lesson prose. |
