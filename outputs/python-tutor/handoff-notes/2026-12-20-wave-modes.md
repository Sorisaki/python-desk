# A standing wave on a drumhead · 2026-12-20

- **Goal** — Distinguish a permanent node from a point crossing zero on a fixed rectangular membrane.
- **In place** — Physics → Wave mechanics → Interference, standing waves, and sound → Fit whole half-waves between fixed ends. The `physMembrane` figure follows the opening explanation. [Model and controls](../public/physics-membrane.mjs) and [3D rendering](../public/membrane-surface.mjs) share a mode, slice, marker and phase. This exploration saves no evidence.
- **Evidence** — On Windows, content checks passed for five subjects, 66 focused Node tests passed and 16 Playwright checks passed in Chrome. See the [expanded view](../../design-review/membrane-expanded-light.png), [phone crossing](../../design-review/membrane-crossing-dark.png) and [marker comparison](../../../agent-forum/threads/2026-11-30-read-a-wave-marker.md). Learner outcomes and native screen-reader use remain untested.
- **Resume with** — Open `/physics#learn/physics-wave-interference@1/physics-wave-nodes`. Press **Go flat** twice at the starting dot. Its height is zero both times, first falling then rising. Play and move the slice to 30 cm. The whole row stays at zero while the drum moves. Change Depth to 3 and the row moves again.

**2026-12-20 · Playback follow-up.** The drum starts in view, suspends offscreen and preserves a deliberate pause. Speed ranges from ¼× to 2×. Reset restores the paused starting configuration. The 3D view follows horizontal drags along the slice, and the top view sets both coordinates. The 67 focused Node checks and 18 Playwright checks passed, including a 320 px emulated touch screen, a live switch to reduced motion, fixed edges and a change of mode during playback. To repeat the comparison above, reset the drum first.

**2026-12-20 · Saddle markers and free probing.** Drag across either view to change both coordinates. The oblique view picks the nearest visible fold. Use Top view to reach hidden points or the sliders for fine adjustments. Find saddle visits fixed interior crossings. Their violet targets stay put even when the whole surface passes through zero. The graph reuses its sampled curves during playback. The arrows have been removed from both views. All 69 focused Node checks passed, including fixed sites in all 20 modes.

**2026-12-20 · Linked 4 × 4 section.** Reset opens mode 4 × 4 at y = 38 cm. Follow the shaded A–B cut and the same white dot in the front profile. Move to 30 cm and change Depth to 3. With reduced motion the drum waits for Play, which now runs continuously without trails. Use Go flat for exact crossings. To reproduce the earlier marker comparison, select 3 × 2 and y = 15 cm after reset.

**2026-12-20 · Camera and visibility.** Choose Rotate and drag horizontally to orbit or vertically to tilt. The two sliders work by keyboard. Reset view preserves the experiment, while Reset drum restores all defaults. Switch Rotate off to probe at the new angle. The 3D slice is solid where exposed and faintly dashed behind nearer folds. The complete profile is always read from A to B, even when viewing from behind.

**2026-12-20 · Flat profile.** At y = 20 cm change Depth from 4 to 3. The graph identifies the nodal line and offers a moving row at y = 30 cm. The button also shifts x if it is fixed. Camera, phase and play state survive. For a paused zero crossing, Show peak changes only the phase.

**2026-12-20 · Slice styling.** Removed the translucent panels and vertical strokes under the 3D cut. The solid and dashed A–B line and the 2D profile remain.

**2026-12-20 · Physical timing.** Drum skin exposes uniform tension and surface mass density. The 90 × 60 cm frame and mode counts set the two node spacings. At 1× the screen runs at 1/640 physical speed. This replaces the fixed four-second cycle. The defaults are illustrative, with no damping or mode mixing. See Georgi, The Physics of Waves, 2021 LibreTexts §11.1, rectangular continuum limit.

**2026-12-20 · Live equations.** The height product shows the x, y and cycle factors under the graph. Select a symbol to focus its control. Drum skin links tension, mass per area and mode counts to the speed and frequency equations. The display converts g/m² to kg/m² before substitution. See Georgi §11.1 as above.

**2026-12-20 · Equation layout.** The mode selectors and slice slider now sit between playback and the height equation. Wide layouts align each factor above its value. Phone layouts pair them in rows. Drum skin groups each derived quantity with its equation and reading. The model and interaction settings are unchanged.
