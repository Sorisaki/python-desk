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

### Location control and round trip · 2026-12-01

**Observed in the app and verified by a check.** The first visual slice of the [Opus brief](../../research/roadmap-plan/opus-visual-handoff.md) is on branch `claude/priceless-easley-9d7eaf`, not merged. Lessons, Practice and worked examples now carry one location control beside the study trail, for example **Algorithms 04**. It shows planet 04 in a small window of night sky with the same status ring as the map. It links to `/#roadmap/map/algorithms/py-sort-prefix`, which focuses, captions and outlines that planet. Other units open their course entry, and `expressions-dinner` opens `/#roadmap/map/python`. The [app handoff](../../outputs/python-tutor/HANDOFF.md#location-control-and-algorithms-round-trip--2026-12-01) lists the files and the removal path.

A scripted headless Edge 158 run (CDP, 1366 × 768, fresh profile, disposable port 54921) recorded these results:

- **Check 1.** Map planets, the Map lesson list and the Index list gave the same six hrefs. A pointer press on planet 04 showed the outline before release and opened the lesson. Back focused planet 04, read as “04 Sorted prefix · … · Not tried · Last visited”. Enter on the list entry opened the lesson, and Back focused that entry. Tab from the last trail link reached the control, and Enter focused planet 04. From the extra Practice task, an edited draft survived the control, Back, Forward and reload. **Today → Resume last draft** opened it in one activation. Hovering all six planets, pressing two stars and the whole round trip wrote no events, checkpoint or quiz records. Only position, draft and UI keys changed.
- **Check 2.** A wrong retry (`while pos > 1 …`) gave Try again and set the control's state to Tried. The correct version gave Correct and Verified correct. The map then showed `1/6 checkpoints tried` and `1 verified correct`, from two checkpoint events. The delayed task read **Scheduled for later** and showed no control. After an independent pass seeded two days earlier, Today offered **Start due review**, and the task opened with the control pointing at lesson 04. `#roadmap/system/algorithms` drew the six planets. Kernel showed its planning note with no lesson map or actions and left storage byte-identical.
- **Check 3.** The disposal probe above gave `lateWrites: 0` and identical settled and restored viewBoxes. A second selection 150 ms into the glide now starts from the frame on screen. The handover gap is 0 map units, against 386 if it had restarted from the old target, and the largest step after it is 1 unit. A drag during the glide stopped it, and the next selection did not glide home. Back then Forward mid-glide ended on the system frame. Reduced motion wrote the final frame at once and skipped the outline animation. Every case had zero writes to retired maps.
- **Check 4.** [Desktop light](../../outputs/design-review/hub-round-trip-desktop-light.jpg) · [Desktop dark](../../outputs/design-review/hub-round-trip-desktop-dark.jpg) · [390 px, both themes](../../outputs/design-review/hub-round-trip-narrow.jpg). At 320 px and at 683 px (1366 at 200%), lesson, Practice, worked example, Map and Index had no horizontal overflow. The control fit and measured 44 px high. Forced colours kept the text label in LinkText, switched the outline to Highlight and fell back to the SVG sky. Keyboard focus showed a 2 px outline in both themes. With touch emulation, planet targets were 27–30 px with centres 35 px apart, and Fit, + and − remain as single-pointer alternatives to dragging.
- **Check 5.** This ran on an AMD Radeon RX 9070 XT through ANGLE D3D11 at 1366 × 768, 1×. It used five warm-ups and thirty samples against HEAD extracted to `work/`, with the WebGL sky and with the SVG fallback forced by `prefers-contrast: more`. The p95 glide frame stayed 5.7 ms on both paths. Search to paint was 5.5 → 5.7 ms. Lesson to painted map was 15.2 → 15.7 ms with the sky and 7.6 → 8.2 ms without. Map to painted lesson was 5.9 → 6.3 ms and 6.1 → 5.8 ms. Headless rAF is not vsync-capped, so measure a visible display before drawing frame-rate conclusions.
- **Check 6.** The content checker passed. All 204 serial tests passed, 9 of them new in `tests/roadmap-locate.test.mjs`, and the Forum check passed. A ZIP built with the README command, extracted fresh, served `/roadmap-locate.mjs` and ran the same Locate step with no external requests.

**Not observed.** Native screen-reader speech (only Chrome's accessibility-tree names were read), physical touch and pinch, native browser zoom (a 683 px viewport stood in for it) and a learner explaining their place, progress and return.

**Idea to test.** Prototype the same control on **Today → Resume lesson** and on Progress next. Then ask a learner, without help, to name the unit and lesson number of their draft and return to it. Keep the control only if it shortens that return or improves the explanation compared with Back alone.

### Progress at a glance · 2026-12-02

**Verified by a check and observed in headless Chromium.** [Issue #17](https://github.com/Sorisaki/python-desk/issues/17) adds a progress ring to every taught star (tried in gold, verified in mint), a **Your courses** rail with one continue link per course, a soft beacon on the study position, the Discrete Mathematics label moved above its star, packets V11 (14 px key) and V12 (Resume lesson as the primary button), and `/` to search. The [app handoff](../../outputs/python-tutor/HANDOFF.md#roadmap-progress-at-a-glance--2026-12-02) has the files, checks and before/after captures. On disposable data the rail read "1/51 tried · 1 verified · Resume" for Python after one correct checkpoint, the star's name gained "1 of 51 checkpoints tried", and pages had no overflow at 320 and 390 px.

**Not observed.** Windows Edge with a real GPU, native forced colours, screen-reader speech and a learner. R05 ([issue #18](https://github.com/Sorisaki/python-desk/issues/18)) is assigned to Codex on the owner's PC and should replay its parity recipe on this branch too.

**Idea to test.** Ask a returning learner, without help, which course they are furthest along in and to continue it. Keep the rail only if they answer from it faster than from Progress, and the rings only if they read them as progress rather than decoration.

### One sky across the whole desk · 2026-12-02

**Observed in headless Chromium; CSS only.** [Issue #39](https://github.com/Sorisaki/python-desk/issues/39). An audit of 23 views in both themes at 1280 and 390 px found the rail still brown beside navy mastheads, Math applications on a plain paper head, and a brown dark theme around navy sky. Now the rail (the top band on a phone) is a strip of the map's sky with a gold current-page mark; every page head except the Roadmap's is a sky masthead; dialogs have a sky band over a night backdrop; and the dark theme's paper, surfaces, accent (gold), mint panels and course covers are drawn from the sky instead of brown. The light theme keeps its paper and brick accent. Sky colours are declared once as `--sky-*` in the first `:root` of `style.css`; `roadmap.css` aliases them as `--atlas-*`, and the masthead selector is now `.page-head:not(.atlas-heading)` instead of a 20-times repeated `:is(...)`.

Measured contrast: dark ink on paper 14.6:1, muted on surface 9.6:1, gold on surface 10.3:1, text on gold buttons 10.6:1, rail text on sky 10.5:1. No horizontal overflow at 320 px in either theme across 13 routes, no console errors, forced colours keep borders and drop decoration, and nothing new moves. Before/after: [Today, light](../../outputs/design-review/sky-unified-desktop-light-today-before.jpg) → [after](../../outputs/design-review/sky-unified-desktop-light-today-after.jpg) · [Practice, dark](../../outputs/design-review/sky-unified-desktop-dark-practice-before.jpg) → [after](../../outputs/design-review/sky-unified-desktop-dark-practice-after.jpg) · [Math applications](../../outputs/design-review/sky-unified-desktop-light-applications-before.jpg) → [after](../../outputs/design-review/sky-unified-desktop-light-applications-after.jpg) · [390 px course, dark](../../outputs/design-review/sky-unified-narrow-dark-course-before.jpg) → [after](../../outputs/design-review/sky-unified-narrow-dark-course-after.jpg) · [Reset dialog, dark](../../outputs/design-review/sky-unified-desktop-dark-dialog-before.jpg) → [after](../../outputs/design-review/sky-unified-desktop-dark-dialog-after.jpg).

**Not observed.** Windows Edge at native zoom, Windows high contrast, a screen reader and a learner. The app handoff entry is left for the integrator because PRs #27 and #33 also edit it.

**Idea to test.** Show a returning learner the dark theme before and after and ask which page they would rather study on for an hour. Keep the night palette only if it is not reported as harder to read for long prose.

### Walnut desk and chart polish · 2026-12-02

**Observed in headless Chromium; CSS only.** The owner asked for a touch-up of the map's graphics and a subtle dark-walnut accent with real use. Walnut runs through every page: the constellation sits in a grained bezel; the rail has a walnut edge; every masthead, chapter route and Today panel has a thin walnut bezel; dialogs open with a walnut band; code editors are framed in walnut while read-only code is not; and the current page, chapter block, course card, map view and located lesson share one walnut backing under the gold mark, with hover left on sky. On the chart, star and planet labels no longer carry the dark underline that SVG links inherited from page links, taught stars glow faintly, and the chart edge has a soft vignette. Contrast on the walnut backing is 7.47:1 or more for every sky text and family colour. The 117 browser checks pass. Before/after: [roadmap, light](../../outputs/design-review/walnut-desk/roadmap-light-1280.jpg) · [roadmap, dark](../../outputs/design-review/walnut-desk/roadmap-dark-1280.jpg) · [unit and lesson map](../../outputs/design-review/walnut-desk/roadmap-unit-dark-1280.jpg) · [390 px](../../outputs/design-review/walnut-desk/roadmap-light-390.jpg) · [lesson](../../outputs/design-review/walnut-desk/lesson-dark-1280.jpg) · [Practice](../../outputs/design-review/walnut-desk/practice-light-1280.jpg) · [Today](../../outputs/design-review/walnut-desk/today-light-1280.jpg) · [Progress](../../outputs/design-review/walnut-desk/progress-dark-1280.jpg) · [Textbook](../../outputs/design-review/walnut-desk/textbook-dark-1280.jpg) · [Maths at 390 px](../../outputs/design-review/walnut-desk/math-today-light-390.jpg).

**Not observed.** Windows high contrast, a screen reader and a learner.

**Idea to test.** Ask a new learner on Practice where they should type, without pointing. Keep the editor frame only if they find the editor at least as quickly as before.

### Constellation tree · 2026-12-03

**Observed in headless Chromium and verified by a check.** At the owner's request (issue #84), each course now has its own picture at `#roadmap/sky/<course>`: a walnut tree whose lessons are stars, with emerald leaves that open as each lesson lights and gold threads joining lit stars. The cross-course map stays as **Whole sky**. Brightness is derived from checkpoints and Practice passes, so storage is unchanged. Only practised stars rest, after a hold of 14 to 365 days that grows with each recall, and they fade to a floor and stop. The [handoff note](../../outputs/python-tutor/handoff-notes/2026-12-03-constellation-tree.md) has the model and files.

**Idea to test.** Ask a learner with some resting stars what the page asks them to do next. Keep the dimming only if they name the next new lesson first and describe the resting stars as optional.

### Constellation tree visual refinement · 2026-12-04

**Observed in headless Chromium and verified by checks.** At the owner's request to bring the Knowledge constellation tree (`#roadmap/sky/<course>`) to life, [roadmap-tree-art.mjs](../../outputs/python-tutor/public/roadmap-tree-art.mjs), [roadmap-course-sky.mjs](../../outputs/python-tutor/public/roadmap-course-sky.mjs), and [course-sky.css](../../outputs/python-tutor/public/course-sky.css) refine the tree into an Illustrated Nocturnal Walnut scene without changing [roadmap-stars.mjs](../../outputs/python-tutor/public/roadmap-stars.mjs), storage, or curriculum-fixed star coordinates:

- **Botanical & celestial detail.** Organic S-curved walnut trunk with flared root collar and six sinuous buttress roots, per-segment moonlight rim ribbons and engraved bark fissures, fine decorative outer shoots for smaller trees, two-layer emerald canopy foliage (shadow layer behind branches + gradient-shaded pinnate leaves and golden star-blossoms in front), deduplicated golden sap-veins rising from the trunk heart along active scaffolds and branches, 5-stage sculpted star glyphs (`open` bud → `tried` → `verified` → `practised` 4-point → `recalled` 8-point crown), crescent moon, 3-tier spectral starfield, and progressive canopy aurora + starlight motes.
- **Clarity & motivation.** Nearest-distance obstacle-aware label placement with compact unit lit counts and hairline leaders; CSP-safe SVG hover tooltip (`Escape`-dismissible) and branch illumination on star/label hover; 5-stage inspector evolution preview (`.csky-stages`), branch completion meter (`.csky-branch-meter`), header progress bar, and course-tab progress pips. Ambient motion stays inside `prefers-reduced-motion: no-preference` and steps aside cleanly in `forced-colors: active`.
- **Checks.** `check-content.mjs` passes; focused tests (`course-sky`, `roadmap-stars`, `roadmap`, `http`) 46/46 pass; CI `core` shard passes 352/354 (2 Windows-only skipped); headless Chromium verification across all 8 courses, light/dark themes, 390 px, reduced motion, and forced colors passes with zero console/CSP errors and zero storage writes on read. See [handoff note](../../outputs/python-tutor/handoff-notes/2026-12-04-constellation-tree-refinement.md).

**Not observed.** Windows Edge, native forced colours, native screen-reader speech, and a real learner reaction.

### Lesson topics and direct practice · 2026-12-21

**Verified by a check.** On `/math#roadmap/physics-maths`, select a late topic, reload, move one topic and use Back. The [browser probe](../../browser-tests/topic-navigation.spec.mjs) checks the selection, the single strand quiz and unchanged evidence. The [outline tests](../../outputs/python-tutor/tests/course-outline.test.mjs) compare every topic with the assembled lessons. The textbook also has a mixed review with no lesson, so counting its groups as chapters would add an empty stop.

A reading can point to a lab for another objective. For example, the composition lesson shares the matrix rows lab. Check both the task ID and objective before adding a direct practice link. No topic completion or prerequisite is inferred from these links.

