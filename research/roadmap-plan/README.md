# Python Desk roadmap integration plan

**Current design handoff · December 1, 2026.** For the integrated Algorithms system, use the [course hub architecture](course-hub.md), [Opus visual assignment](opus-visual-handoff.md) and [lesson expansion workflow](../../AGENT-WORKFLOWS.md#expand-a-lesson-and-find-its-roadmap-destinations). The earlier packet audit below is pinned to its recorded checkout. The new handoff identifies the implemented unit locator and the first outstanding visual slice.

**Inferred recommendation.** Make the curriculum graph the common way to locate a learner’s work. Protect the graph before adding consumers. Keep Today’s one-click study loop, the saved lesson destination and the keyboard-accessible Index available throughout.

**Verified audit base.** `b219963fe06314b9d5a6909e3353bf3d4fb7acb1` on `codex/knowledge-constellation`, authoritative repository `Sorisaki/python-desk`. Audit inputs included 22 modified tracked files and four pre-existing untracked files. All 26 SHA-256 values matched on resumption. No baseline drift. The index was empty. [Checkout fingerprint](evidence/checkout.md)

**Unknown execution base.** Before dispatch, the owner/integrator must designate a clean revision containing the intended concurrent work (H0). The plan is local planning material. No completed feature, merge or publication is implied by a written packet.

## Start here

1. Read the [audit](audit.md) and [rails](rails.md). The [opportunity register](opportunities.md) explains the ranking. The [owner decisions](human-decisions.md) separate settled direction from pending policy.
2. Pick an eligible packet from the table and check [status](packets/STATUS.md). Paste the [executor kickoff](executor-kit.md) before handing off one packet.
3. Run [commands](checks.md) from their documented directories. For rendered work, use the [visual rubric and screenshots](visual-quality.md). Hand the packet report to the integrator for review and any dated Forum/handoff entry.
4. For an unresolved question, use the [six investigation briefs](spikes/README.md). Their only deliverable is a written answer. [Verification ledger](evidence/results.md) · [cold-read and conflict audit](evidence/cold-read.md) · [disposable isolation](evidence/isolation.md)

**Verified** means observed in files, command output or Browser. **Inferred** covers recommendations, requirements, proposed budgets and expected future acceptance outcomes. **Unknown** marks missing evidence or decisions. In packet files, the section 1 legend scopes all untagged directives. Paths beginning public/, tests/, tools/ or runtime/ are relative to outputs/python-tutor/. Evidence links in the plan refer to local repository files.

## Routing and recommended merge order

**Inferred.** The first five dispatches are **R01, R04, R02, R03, R05**, in the order below. Use approved per-packet worktrees. R04 and R05 can start during R01; R02/R03 must merge serially. R06 is a parallel measurement lane. Complete Wave 0 before merging a learner-facing change. A wave gate is additional to named dependencies.

| Order | Packet and sole output | Wave | Executor / effort | Specific dependency |
|---:|---|---:|---|---|
| 1 | [R01 · Reject broken editorial declarations](packets/R01.md) | 0 | Astra · high | Owner-reviewed baseline |
| 2 | [R04 · Pin the existing 17 map positions](packets/R04.md) | 0 | Luna · medium | Owner-reviewed baseline |
| 3 | [R02 · Check chapter ownership in both directions](packets/R02.md) | 0 | Sol · high | R01 for shared checker merge |
| 4 | [R03 · Detect cycles in authored skill requirements](packets/R03.md) | 0 | Sol · high | R02 for shared files |
| 5 | [R05 · Make Map and Index parity replayable](packets/R05.md) | 0 | Terra · high | Owner-reviewed baseline |
| 6 | [R06 · Benchmark graph search with a fixed synthetic workload](packets/R06.md) | 0 | Sol · medium | Owner-reviewed baseline |
| 7 | [R07 · Point maintainers to the graph checks](packets/R07.md) | 0 | Luna · medium | R01–R06 |
| 8 | [V11 · Increase legend and camera-hint text size](packets/V11.md) | 1 | Sol · medium | R04, R05 |
| 9 | [V12 · Promote the returning learner’s exact resume link](packets/V12.md) | 1 | Sol · high | R05 |
| 10 | [G11 · Give atlas search a reusable unit destination](packets/G11.md) | 1 | Sol · high | R01, R02, R04, R06 |
| 11 | [G12 · Share the existing course-order reading query](packets/G12.md) | 1 | Astra · high | R01, R02, R03 |
| 12 | [I21 · Locate a lesson in its roadmap unit](packets/I21.md) | 2 | Sol · medium | G11, R05 |
| 13 | [I22 · Locate a mapped Practice task in its unit](packets/I22.md) | 2 | Sol · high | G11, R05 |
| 14 | [I23 · Link Progress skills to their taught units](packets/I23.md) | 2 | Sol · medium | G11, R05; serialize after I22 |
| 15 | [I24 · Offer Today a course-order next step](packets/I24.md) | 2 | Sol · high | G12, R05; serialize after I23 |

**Inferred merge coordination.** Wave 0 has disjoint lanes R01→R02→R03, R04, R05 and R06. R07 links the finished guards. Wave 1 lanes are V11→V12 (same stylesheet) and G11→G12 (same test file); either lane can run alongside the other. Wave 2 lanes are I21 and I22→I23→I24 (the latter three edit app.mjs). Do not run fixed-port HTTP suites concurrently on one host. Integrator alone advances shared status, Forum and any required handoff. Separate commits keep rollbacks small. See [conflict evidence](evidence/cold-read.md).

**Inferred review cadence.** Check the allowlist and literal acceptance evidence on every packet before merge. Astra high reviews R01, G11, G12 and the first consumer of each query. Terra verifies every visual change against the same-state references. At each wave boundary rerun the full serial suite on the merged checkout and the affected keyboard/Index/return probes. Escalate owner decisions, new curriculum claims or unexplained drift before releasing the next wave.

## Progress log

- **Verified · 2026-12-01 · Step 1.** Read the planning folder and compared HEAD, branch, index and all 26 pre-existing changed-file hashes with the checkout fingerprint. No baseline drift. Existing screenshots and measurements retained.
- **Verified · 2026-12-01 · Step 2.** Wrote the executor kickoff, reviewer prompt, verification commands, review checklist, Forum procedure and staleness gates in executor-kit.md.
- **Verified · 2026-12-01 · Step 3.** Added the folder map, audit and execution baselines, all packet routes, first five dispatches, merge lanes and review cadence.
- **Verified · 2026-12-01 · Step 4.** Recorded all 15 implementation packets as not started, with a separate execution-base hold and one integrator update rule.
- **Verified · 2026-12-01 · Step 5.** Cold-read 15 packets, checked 180 sections and 82 source anchors, traced fixtures, corrected weak negative cases and enumerated all ten overlapping packet pairs. Content and nine focused tests passed again; the host full-suite result was 181/181.
- **Verified · 2026-12-01 · Step 6.** Documented random-port origin isolation, the single wrong-answer fixture, rejected retry, profile uncertainty and absence of browser writes on resumption.
- **Verified · 2026-12-01 · Step 7.** Appended the dated result to the existing Knowledge constellation Forum thread. The Forum checker passed; all 150 plan links resolved, all 26 original inputs retained their hashes, and the index was empty.
- **Verified · 2026-12-01 · Step 8.** Prepared the owner report with the first five dispatches, open decisions, limits of verification and local-only integration status. The planning pass is complete; H0 is the next dispatch decision.
