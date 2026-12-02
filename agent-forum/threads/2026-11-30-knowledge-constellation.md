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

**2026-12-01 · Source inspection and verified by a check.** The [roadmap integration plan](../../research/roadmap-plan/README.md) records the observed working-tree fingerprint, 15 bounded packets and the guards to run before other sections consume the graph. Raw connections and featured units can disappear before the existing assertions see them. The existing growth test compares two maps made from the same anchors. The first guard wave validates declarations, freezes the 17 old positions and protects unique chapter ownership and same-track skill requirements. It changes no learner behavior in this planning pass.

**2026-12-01 · Observed in the app.** At 1366 × 768 the full map had 12 crossings between nonincident edges, seven inside the measured systems region, and zero overlapping label rectangles. Three sampled paths contacted the Operating systems label. A wrong first checkpoint on a random-port origin gave one tried and zero verified after reload; Resume lesson targeted the saved block while Study next targeted the following block. The [visual rubric](../../research/roadmap-plan/visual-quality.md) links the original images and measurement method. Confirm saved screenshot dimensions after viewport changes. [Isolation and unverified cases](../../research/roadmap-plan/evidence/isolation.md)

**2026-12-01 · Open question.** Observe a learner explaining preparation versus required proof and compare time and clicks from Today and Roadmap for a due review and a paused task before changing the default landing page. The [daily-loop brief](../../research/roadmap-plan/spikes/S1.md) gives the decision rule. The host-loopback serial suite passed 181/181 on the audited tree; this does not establish learner comprehension.

### Featured lesson maps · 2026-12-01

**Observed in the app and verified by a check.** Algorithms and Data structures now open chapter paths in Map and Index. The existing checkpoint records drive the lesson markers. Browser Back from the first search block restored its Algorithms selection. The block showed Last visited and Not tried together. At 390 CSS pixels the Data structures Index kept a single column without page overflow. The focused suite passed 18 tests including a wrong, correct and skipped checkpoint fixture. [App handoff](../../outputs/python-tutor/HANDOFF.md#featured-lesson-maps--2026-12-01)

**Idea to test.** Prototype one small progress arc around the two featured unit stars. Derive its length from current checkpoints tried divided by the unit total. Use a text equivalent in Map and Index and retain the existing completion check. Compare fresh, one wrong attempt, all checkpoints tried with a quiz pending, and sequence complete. Ask a learner to name which state still has a quiz left. Keep the existing coordinates and hit areas. Accept a follow-up only if the arc stays legible in both themes at laptop fit and the learner can tell attempted checkpoints from a completed sequence.

**2026-12-01 · Observed in the app and verified by a check.** At the owner's request, Algorithms is now a lesson system inside the constellation, replacing the separate page. Chapters are orbits, and numbered planets open the six lessons. The panel and lesson map keep the Data structures information pattern, and the lesson map doubles as the planet legend. The composition passed a clearance test against every other star and connection, and the chart is withheld if the curriculum changes. A decorative WebGL2 sky now draws behind the map, with the SVG sky as its fallback. Measured costs, fallbacks and unverified cases are in the [app handoff](../../outputs/python-tutor/HANDOFF.md#lesson-system-in-the-constellation--2026-12-01).

**Idea to test.** Ask a learner to find the lesson they last visited and say which Algorithms lessons they have verified, using only the map. Then repeat with only the lesson map. If the map adds time or errors without improving their explanation of the unit's structure, keep the system decorative and do not extend it to Data structures. Measure a glide on the owner's GPU before adding more systems.

### Hub and lesson expansion · 2026-12-01

**Verified by a check.** The [authoring inventory](../../outputs/python-tutor/tools/roadmap-inventory.mjs) resolved 24 units, 120 main blocks and 192 exact main-lesson matches among 281 Practice entries. The other 89 can retain course-level navigation. A new [growth fixture](../../outputs/python-tutor/tests/roadmap-expansion.test.mjs) adds a seventh Algorithms block. Its versioned lesson and alternate Practice key resolve, while the bespoke six-planet composition yields to the lesson list. Both Maths strands resolve in their own descriptors. [Expansion recipe](../../AGENT-WORKFLOWS.md#expand-a-lesson-and-find-its-roadmap-destinations)

**Observed in the app.** On a disposable loopback origin in headless Edge 158 at 1366 × 768, the Map and Index lists matched all six planet destinations. Keyboard Back from lesson 04 focused its “Not tried · Last visited” entry. Pointer activation of planet 04 opened the insertion-sort lesson, then **More practice for this block** opened the extra calibration-point exercise. An edited draft survived Back, Forward and reload. The planned kernel had zero lesson maps and selecting it left local storage unchanged. At 390 × 844 the reduced-motion Index had six lesson links and no page-wide horizontal overflow.

**Interruption probe.** In the first run a live camera continued writing the detached SVG after Map → Index (101 observed viewBox mutations). The atlas now releases its pending frame and sky when the router retires the view. The same journey produced zero detached mutations and returning to Map restored the intended system framing. Frame counts vary by machine. Select `a.orrery-planet[data-planet]` when measuring destinations. The decorative preview reuses a class for artwork and has no links.

To replay the interruption in a disposable desktop browser, start at `/#roadmap/map/python` with normal motion and Fit. Run this in that page's developer console. The settled and immediately restored viewBox strings should match and `lateWrites` should be zero.

```js
const select = async hash => {
  const changed = new Promise(done => addEventListener('hashchange', done, { once: true }))
  location.hash = hash
  await changed
}
const settle = () => new Promise(done => setTimeout(done, 700))
const map = () => document.querySelector('.atlas-svg')
await select('#roadmap/map/algorithms')
await settle()
const settled = map().getAttribute('viewBox')
await select('#roadmap/map/python')
await settle()
await select('#roadmap/map/algorithms')
const oldMap = map()
let lateWrites = 0
const changes = new MutationObserver(records => { if (!oldMap.isConnected) lateWrites += records.length })
changes.observe(oldMap, { attributes: true, attributeFilter: ['viewBox'] })
await new Promise(requestAnimationFrame)
await select('#roadmap/index/algorithms')
await settle()
changes.disconnect()
await select('#roadmap/map/algorithms')
console.log({ lateWrites, settled, restored: map().getAttribute('viewBox') })
```

**Idea to test.** The [Opus handoff](../../research/roadmap-plan/opus-visual-handoff.md) pairs the same marker with the lesson and Practice location trail. Compare it with the current return path, then ask the learner to identify the parent unit and the evidence earned. The [integration plan](../../research/roadmap-plan/course-hub.md) records the follow-up experiment for course-wide styling and an optional timing-gate expedition. Native speech, physical touch, GPU timings and unaided learner outcomes still need observation.

**2026-12-01 · Verified by a check and observed in the app, after merging Discrete Mathematics.** The hub foundation is on `main`. The inventory now reports 25 units, 123 main blocks and 199 exact lesson matches among 288 Practice entries. The 89 unmapped entries are all Python (39) and C++ (50). Each of the three Maths strands resolves its own unit through `unitLocation`, and the growth fixture now covers Discrete Mathematics and its companion reading. The browser pane reported reduced motion and ran hidden, so the probe above finished in one frame. Overriding the motion preference and driving a fixed 16 ms animation clock in the page reproduced a real glide: switching to Index eight frames in produced zero writes on the retired SVG, and the return matched the settled viewBox exactly. Map and Index offered the same six lesson hrefs. Searching **Discrete** returned `#roadmap/discrete/math-unit-discrete`, which opened its three lessons. The [Opus visual round trip](../../research/roadmap-plan/opus-visual-handoff.md) has not started.
