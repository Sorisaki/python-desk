# Executor and reviewer kit

**Inferred operating procedure.** Copy the applicable prompt and one packet. The index, rails, status and evidence named by that packet travel with it. **Verified baseline facts** are in [checkout](evidence/checkout.md) and [checks](checks.md).

## Executor kickoff prompt

> Read the planning [index](README.md), [rails](rails.md) and your packet in that order. Read root AGENTS.md, the app AGENTS.md and HANDOFF.md, then the Start here section of agent-forum/README.md. Find the affected journey in the existing constellation thread. Reuse its probe if it tests your change. Check the packet’s status, dependencies, approved execution SHA, clean worktree, current source symbols and tests **before editing**. Verify new outputs of predecessor packets on disk. A path marked “proposed new” belongs only to its creating packet.
>
> Do only the steps in this packet and change only its allowlisted files. Never expand the task. Obey the prohibitions and stop-and-report rules. Treat the graph as a read interface to the curriculum. Use its owning model for evidence, due dates and readiness. Do not recreate these policies in UI code. Use only an isolated test profile on a fresh loopback address for future browser fixtures. Report required checks you cannot safely perform.
>
> Run the exact acceptance commands from the specified directory. Compare both positive and negative cases, inspect screenshots when requested and report literal command results, exit codes, unverified behavior and surprises. Fill in section 12 of the packet in your completion report. Stop on drift, missing anchors, baseline failures, protected scope or unmade decisions. Hand the report and focused commit to the integrator; shared status, Forum and handoff entries belong to that role.

## Check before starting

**Inferred.** Use PowerShell in the authoritative checkout or the designated clean worktree. Check:

```powershell
git rev-parse --show-toplevel
git remote -v
git status --short --branch
git diff --cached --name-status
git rev-parse HEAD
git worktree list
rg -n -i 'roadmap|constellation' agent-forum/threads
```

Record actual worktree, branch and SHA. Compare the audit fingerprint, then the accepted execution revision in STATUS. Read each allowed existing file and look up its symbols with `rg -n -F`. On clean worktrees compare the proposed packet’s parent with the execution base and accepted predecessor commits. A plain checkout of the audit HEAD omits the 26 pre-existing working changes. Do not copy them across. Ask the integrator to reconcile H0. Concurrent writers use distinct worktrees, app ports and browser profiles.

## Commands and evidence

**Verified.** From root:

```powershell
.\outputs\python-tutor\windows\node.exe agent-forum/forum.mjs --check
.\outputs\python-tutor\windows\node.exe library/tools/verify-library.mjs
Set-Location outputs/python-tutor
```

**Verified.** From the app folder:

```powershell
.\windows\node.exe tools/check-content.mjs
.\windows\node.exe --test tests/projects.test.mjs tests/roadmap.test.mjs
.\windows\node.exe --test --test-concurrency=1 tests/content.test.mjs tests/roadmap.test.mjs tests/math.test.mjs tests/continuity.test.mjs tests/http.test.mjs
.\windows\node.exe --test --test-concurrency=1 tests/*.test.mjs
```

**Inferred.** Use the commands your packet requires. The library validator needs local acquired sources and is relevant only for library evidence. It is not an app release prerequisite. Use host-loopback access for the serial suite. Serialize simultaneous HTTP/startup test runs on one machine; separate worktrees alone do not isolate fixed test ports. For browser checks start the app with the explicit random-port command in [checks](checks.md). Record input state, route, action, actual focused element/status, and file for each required comparison. Record the baseline and candidate separately.

## Review checklist

- [ ] Compare the reviewed SHA to its actual parent, not an uncommitted mixed diff. Enumerate every touched, staged and untracked file, including binaries. Reject changes outside section 5 and dependencies, lockfiles, generated files, data exports or library sources.
- [ ] Compare old and new **tests and fixtures**. Look for removed cases, changed expected URLs/counts, weakened matchers, skips/todos, broadened time limits, regenerated goldens or new input that makes the old bug impossible. Each changed expectation must name the original assertion and why a stronger contract requires it.
- [ ] Check a negative witness. A bad raw edge must fail *before* filtering. A CSS size must be measured after rendering. A golden position must be independent of the graph it tests. Re-run critical tests on the reviewed SHA.
- [ ] Trace each visible label/URL to an assembled ID and exact owner. Compare both Maths strands and an unmapped case. Reject title-based joins or invented relationships, terms, assessments, learner observations and eligibility rules.
- [ ] Inspect zero, partial, complete and historical evidence wherever affected. Confirm read-only functions issue zero writes; saved lesson, next in order, scheduled review and application eligibility remain distinct. Count actual clicks and compare target hashes including draft suffix and return tokens.
- [ ] Use the [visual checklist](visual-quality.md) for rendered changes. Test Index separately. Check visible keyboard focus, reduced motion, narrow layout and themed contrast. State which native assistive-tech/device cases remain unknown.
- [ ] Inspect output transcripts for exit status, test count, skipped count, environment and failures before recovery. Screenshots need matching data, viewport and route. Unit tests alone cannot establish speech, touch, learner outcomes or remote publication.
- [ ] Confirm rollback and dependent packet state. Integrator updates STATUS once and appends dated evidence to the **existing** Forum thread. For future shipped app changes update the app handoff per project instructions. Run the Forum checker after shared instructions or forum Markdown edits. During this planning delivery only the plan folder and the dated Forum reply are authorized.

## Reviewer prompt · Astra high

> Audit the completed packet against sections 5, 7 and 8, the rails, approved parent SHA and visual checklist. Inspect the actual diff and the pre-change tests. Trace each changed behavior from its normal entry point to the owning source. Run the smallest discriminating negative case and the required verification commands, subject to an isolated environment. Compare route and evidence behavior before/after. Return **accept**, **changes required**, or **blocked**, with one row per criterion, literal evidence, unverified items and a concrete reason for each failure. Do not implement or widen scope during review. Escalate semantic, pedagogical or baseline changes to the owner.

## Staleness and integration

1. **Inferred.** If HEAD or a fingerprint changes, identify the actual changed paths and commits. Classify plan/report-only changes separately from app, curriculum, layout or storage changes. A stale anchor, changed outcome, unexpected path or failed baseline stops the dependent packet.
2. The integrator selects a clean execution SHA containing the intended inputs. Record its SHA and authorized differences from the audit in STATUS. Compare affected functions, counts, tests and fixture outcomes before accepting it. Re-capture **only affected** browser states. Never overwrite the dated original measurements to hide drift.
3. For each accepted predecessor, record commit, scope and checks in STATUS and verify the next worktree contains those changes. A merge may advance HEAD; explicitly identify authorized predecessor SHAs and re-run affected checks on the actual merged result. Unrelated drift needs fresh review.
4. Keep one commit per packet and preserved tests. Root AGENTS.md governs staging only named files, pull before any authorized push and no force pushes/resets. Uncommitted, committed locally, merged, and remotely verified each require different evidence. Report only the furthest state actually observed.
