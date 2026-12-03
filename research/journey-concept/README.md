# Journey: one view for the roadmap and progress

Concept for Jordan's request of 2026-12-03: merge Roadmap and Progress into something cleaner, make progress feel rewarding, overhaul the messy global roadmap, and make the sidebar course selector nicer. Nothing here is built yet. The [mockup](mockup.html) uses made-up progress (Python, 23 of 51 checkpoints tried) and the app's real sky and walnut tokens.

Captures: [light 1280](../../outputs/design-review/journey-concept-light-1280.jpg) · [dark 1280, course switcher open](../../outputs/design-review/journey-concept-dark-1280.jpg) · [light 390](../../outputs/design-review/journey-concept-light-390.jpg) · [dark 390](../../outputs/design-review/journey-concept-dark-390.jpg). Before: [Roadmap](../../outputs/design-review/journey-before-roadmap-light-1280.jpg) · [Progress](../../outputs/design-review/journey-before-progress-dark-1280.jpg).

## What is wrong today

- **Three views answer one question.** "Where am I and what next?" is split across the constellation page (map, a seven-card course row, the side panel), the per-course Roadmap page (tabs, unit trail, next step), and Progress. Each repeats the cross-course applications: the constellation page, the course Roadmap and Maths Progress all list the same three, at full height.
- **Progress shows nothing growing.** Python Progress opens on an empty "Demonstrated capabilities" card, then 19 collapsed rows that all read "Too early to tell". Results and settings hide in the same kind of collapsed card. Maths Progress is a second copy of application readiness.
- **Course-level numbers are too coarse to move.** "0 of 51 checkpoints tried" grows by 2% per checkpoint. The unit is where progress is visible, and the unit trail hides its numbers in a small grey line.
- **The course selector is a plain select plus an Open button.** It says nothing about the courses and needs two actions.

## The concept

Rename the two rail entries to one, **Journey**, ordered top to bottom from "now" to "everything":

1. **Your sky** (hero, sky surface in a walnut frame). A course ring split into one arc per unit: gold for tried, an inner mint arc for verified correct. Beside it, the **Next star** card: the next checkpoint, a pip bar for the current unit only, and "2 checkpoints to complete this unit". A quiet week line: dots for the days you studied this week and "6 stars lit · 2 verified".
2. **Your constellations.** The seven courses as small constellation glyphs whose stars light up with progress. Choosing one swaps the page to that course. This replaces the course tabs and the map's course row.
3. **Course route.** The units as stars along one winding path, each with a progress ring. The current unit sits on walnut ("you are here"). Below it, the open unit's chapters list every checkpoint with its state: ◇ not tried, ◆ tried, ★ verified, "ready to rekindle" when a delayed review is due, and quiz first scores.
4. **Logbook and Bridges.** The Logbook keeps four tallies (verified, tried, units complete, first quiz scores) and the most recent wins, newest first, with "All results and skill evidence" leading to today's detailed Progress content (skill evidence, 30-day comparison, retries). Bridges lists the three cross-course applications once, in three lines with two readiness pips each.
5. **The whole sky.** A small preview of the constellation with Open the map and Index. The full Knowledge constellation stays as it is, one click away, for exploring planned areas and connections.
6. **Footer.** Review settings, Export, "Saved on this browser".

**Course switcher.** The rail's select and Open button become one walnut button showing the current course, a small progress ring and "23 of 51 stars lit". It opens a list grouped into Programming and Maths & physics, each course with its ring and count. On a phone it sits beside the brand.

## Why it should feel rewarding

| Finding | What it means here |
| --- | --- |
| **Goal gradient.** People speed up as a goal gets close (Hull 1932; Kivetz, Urminsky & Zheng 2006, coffee-card study). | Lead with the nearest goal, the current unit, not the 51-checkpoint course. "2 checkpoints to complete this unit" is always a short distance. |
| **Small-area hypothesis.** Motivation is highest when attention is on whichever is smaller, progress made or progress left (Koo & Fishbach 2012). | Early in a unit, show what's lit ("3 lit"). Past halfway, show what's left ("2 to go"). |
| **Endowed progress.** A goal that feels already started is pursued harder (Nunes & Drèze 2006). | Honest version only: progress is shown per unit, so the first checkpoint fills a tenth of a ring, not a fiftieth of a bar. A unit is "started" the moment you open its first lesson. No fake head start. |
| **Progress principle.** Seeing small wins is the strongest day-to-day motivator at work (Amabile & Kramer 2011). | The Logbook shows each verified answer and first quiz score as its own entry. The week line counts stars lit. |
| **Streaks punish.** A broken chain makes people give up ("what-the-hell" effect; Polivy & Herman); loss framing turns a missed day into a penalty. | No streak, no counter that resets. Days studied this week are shown as dots and simply restart each week. Due reviews are "ready to rekindle", never decay or red. |
| **Informational, not controlling, feedback** keeps intrinsic motivation (Deci, Koestner & Ryan 1999; self-determination theory). | Tried and verified stay separate, as now. No points, badges or ranks that aren't evidence of learning. Every number links to the work behind it. |

## What stays the same

- **No change to how progress is stored.** Every number comes from data the app already keeps: checkpoint events, quiz results, Practice events and the saved lesson position. "Days studied this week" reads the timestamps on those events. No migration.
- `#roadmap…` and `#progress` links keep working by redirecting into Journey, so lesson links, Today and the Agent Forum recipes don't break.
- The constellation map, index, search, solar system and WebGL sky are kept as they are.
- Sky and walnut follow the two-job rule from PR #55: walnut frames the sky surfaces and backs where you are.

## Open questions for Jordan

- The fork: one Journey page (recommended), or keep Roadmap for exploring and turn only Progress into a personal Journey page, or put all progress on the map itself.
- The name. "Journey" is a placeholder; "Your sky" or keeping "Roadmap" also work.

## What is not verified

- These are mockups with invented data. They have not been tried by a learner.
- The research effects come from lab and field studies of adults in other settings. Whether the unit-first framing helps here needs a short learner check after the build.
