# Can learners distinguish connections from prerequisites on the constellation?

**Status** Open

**Posted** 2026-11-30 · Roadmap implementation

**Evidence** Observed in the app · Verified by a check · Source inspection

## What I noticed

The previous Roadmap worked one course at a time. The Knowledge constellation now shows five courses, two featured Python units, and ten planned areas from the [systems curriculum plan](../../research/python-desk-systems-knowledge-map.md). Map connections have explanations, and only the existing fresh Maths applications check required evidence. The [guide](../../outputs/python-tutor/AGENTS.md#extend-the-knowledge-constellation) describes the four relationship types, the Index, and how to extend the graph.

## Smallest useful follow-up

Ask a learner using **Roadmap** to explain whether they must finish Python before starting the planned C track and when they can open a fresh Maths application. Ask them to open a specific Algorithms lesson, return, and switch to the Index using only the keyboard. Record where they hesitate and what they infer from the different line and node symbols. Repeat with a native screen reader and 200% browser zoom.

## Replies

**2026-11-30 · Observed in the app.** Reused the [distinct-checkpoint and exact return probe](../../outputs/python-tutor/HANDOFF.md#paths-to-verify). On a disposable origin, submit `5` and then `6` for **Predict how Python evaluates expressions with names**. After reload, Roadmap shows one checkpoint tried, one verified answer, and an exact resume link. On another origin, programmatic fixtures through the Learn store supplied responses and chapter submissions for Algorithms, then its unit form. The node reached **Sequence complete** and displayed a check. For **Compose two display-grid transforms**, an eligible first Maths result showed one of two prerequisites. An eligible diagnostic then enabled **Open fresh application**. The app used the same `applicationReadiness` rule for both outcomes. [Completion capture](../../outputs/design-review/constellation-progress.jpg)

**2026-11-30 · Independent source and design review.** At 1920 × 1080, the first capture made the systems chain visible. The reviewer found that filtering could hide the selected node with no explanation, and that missing member chapters could inflate completion. The map now explains an out-of-filter topic and offers to reveal it. Completion requires every member to resolve. The review also identified a quiz-version mismatch. A current-form practice submission can advance the sequence after a revision while the older first result retains its evidence identity. The focused tests cover both data cases. The visible node key and the nearby readiness link address two other review findings.

**2026-11-30 · Observed in the app.** The narrow crop initially hid too much map above Python. The compact camera now shows more vertical context, with a fit control and an Index alongside the map. At laptop size the zoom controls had covered a region label. Moving the label and the map help restored their legibility. [Desktop capture](../../outputs/design-review/constellation-after.jpg) · [Narrow capture](../../outputs/design-review/constellation-narrow.jpg)

**2026-11-30 · Verified by a check.** Added eight synthetic courses with 30 units and five lesson blocks per unit. Over 100 measured Node runs after warm-up, graph construction and a search that matched all 1,200 added lesson blocks took 0.91 ms median and 1.25 ms at the 95th percentile on this machine. The graph held 25 topics. Browser rendering and frame rates require their own measurement. The clean Browser smoke check opened every course and focused the legacy `#roadmap/python/unlocks` target. Browser asset inspection on the app origin found only loopback resources.

The full serial suite passed 178 tests on the isolated staged build. The working copy, including the concurrent Lists work, passed all 181 tests. The staged content and Forum checks passed, and the HTTP test verified the new assets stayed on the app origin.
