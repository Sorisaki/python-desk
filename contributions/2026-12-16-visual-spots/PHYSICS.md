# Visual spots · Physics

Generated from `catalog.json` by `tools/build-catalog.mjs`. Each spot names its lesson part, the surface (Learn or textbook), the packet anchor and the opening words of the paragraph it belongs beside. See the [README](README.md) for method, priorities and the shared components.


## Mechanics

### `physics-measure` — Set a scale, origin, and direction

5 spots (1 high) · unit Measurement and motion · history strip: 1632, Galileo Galilei

#### P1-04 · Two-state setup and reveal for the bead prediction
**low** · effort S · two-state predict/reveal · both · anchor **L1** (upgrade existing)
> A bead slides along a ruler. Move the zero mark and both readings change.
- **Shows:** Setup state: one ruler 0–2.5 m, the bead at 1.25 m then 0.80 m, observer 1 (origin 0, right +) and observer 2 (origin at 2.00 m, left +) drawn as two flags with their arrows, no numbers for observer 2. Reveal state: coordinates 1.25 → 0.80 and 0.75 → 1.20, displacements −0.45 m and +0.45 m, distance 0.45 m for both, using a three-row comparison grid (coordinates, displacement, distance) with 'differs / flips / agrees' tags.
- **Why here:** L2 asks three yes/no questions (coordinates, displacement, distance). A static setup before the prediction and a three-way agreement grid after sharpen the commitment. The stage shows the answer instantly through its step buttons.
- **Purposes:** predict-then-reveal, misconception-repair · **Build with:** two-state illustration
- **Existing:** The stage's bead preset shows the same numbers but as a controllable scene rather than a committed prediction. physReferenceFrame uses different trips (see observations).
- **Text equivalent:** Observer 1 reads coordinates 1.25 and 0.80 m and displacement −0.45 m; observer 2 reads 0.75 and 1.20 m and displacement +0.45 m; both measure 0.45 m distance.
- **Verify first:** Only worth building if the stage cannot gain a predict step; avoid duplicating the stage.

#### P1-01 · Turn the axes, keep the displacement
**high** · effort M · interactive figure · learn · anchor **L4** (beside)
> The axes are a basis, and a second observer may simply turn them.
- **Shows:** One fixed arrow d = (3, 4) m drawn in the plane, with the original x,y axes and a second pair of axes x̂′ = (cos θ, sin θ), ŷ′ = (−sin θ, cos θ) rotated by θ. Perpendicular drop-lines from the arrow tip onto the new axes show d′ as dot products. A readout gives d′ components and \|d′\| = 5.000 m. Presets: θ = 0°, 30° (4.598, 1.964), 90° (4, −3). The rows of R and the entries of d′ are colour-matched to the two axes.
- **Interaction:** Slider for θ (0–360°) and a toggle that shows the projection drop-lines. The arrow never moves; the axes turn, and the two components change while the length readout stays 5 m.
- **Why here:** L4 is the first 2D, matrix-notation paragraph of the course and says d′ = Rᵀd in words only. The existing stage is a 1D rail, so nothing in the Learn surface shows axes turning. Seeing a fixed arrow against turning axes makes 'components change, length does not' visible before the learner reads the matrix.
- **Purposes:** geometry, notation-decoding, multi-representation · **Build with:** figure-kit
- **Existing:** The 'Two observers, one rail' stage and physReferenceFrame cover 1D origin shift and direction flip only. The Learn experiment cells compute rotations but draw nothing.
- **Text equivalent:** A fixed 5 m displacement (3, 4) m is read against axes turned by θ; at θ = 90° its components are (4, −3) m and its length is still 5 m.
- **Verify first:** Keep the sign convention of L4 (R has rows (cos θ, −sin θ), (sin θ, cos θ); d′ = Rᵀd) and check the θ = 90° case gives (4, −3), not (−4, 3).

#### P1-02 · Lab frame and cart frame side by side
**medium** · effort M · interactive figure · learn · anchor **L5** (after)
> Now ride on a cart moving at constant velocity u. Its origin moves by ut,
- **Shows:** Two stacked rails with the same time scrub. Top: lab frame with a cart moving at u, a bead fixed to the platform (moves with u) and a second bead at rest on the ground. Bottom: cart frame, where the origin stays at the cart, the platform bead stays put and the ground bead travels backwards. Readouts: r′ = r − ut, Δr′ = Δr − uΔt, v′ = v − u, a′ = a. A bracket between the two beads has the same length in both rails at one instant. A small x–t strip shows the two worldlines sheared by the same slope u.
- **Interaction:** Sliders for u and time; a toggle that freezes an instant so the gap between beads can be compared across frames.
- **Why here:** L5 packs four claims into one paragraph: platform bead goes backwards, a time interval changes Δr, an instantaneous gap does not, velocities shift by −u, accelerations do not. These are easy to mix up. The existing stage only moves the origin by a fixed offset, never a moving origin. This is also where Galileo's cabin is meant to land.
- **Purposes:** mechanism, multi-representation, misconception-repair · **Build with:** figure-kit
- **Existing:** Stage 'Two observers, one rail' uses a fixed shifted zero. Its last lesson note says a moving origin can change how far the bead travels, but nothing draws it.
- **Text equivalent:** With the cart moving at u, a bead fixed to the platform moves at −u in your frame while the gap between two beads at one instant is the same in both frames.
- **Verify first:** Motion is the content here, so give a stepped fallback with fixed frames t = 0, 1, 2 s.

#### P1-03 · The 30° axes and the (3, 4) m displacement
**medium** · effort S · static diagram · textbook · anchor **worked** (inside worked reasoning)
> Predict the trip distance and displacement from x = −2 m to +3 m and back to +1 m.
- **Shows:** The (3, 4) m arrow with the unrotated axes and a second pair turned 30°. Dashed projection lines mark d′ = (4.598, 1.964) m, with the 5.000 m length drawn as a circle arc that touches the arrow tip from both axis systems. A second small strip draws the round trip −2 → +3 → +1 m with legs 5 m and 2 m and the net +3 m arrow.
- **Why here:** The worked step turns the axes 30° with only numbers. The textbook has no 2D picture at all, and P3 introduces the (3, −4) vector and 5 m length in words. A static drawing lets a reader check 4.598 and 1.964 against the picture.
- **Purposes:** worked-example-step, geometry · **Build with:** graph data
- **Existing:** P1-01 does this interactively on the Learn surface. This is the static textbook counterpart; the textbook cannot host the interaction.
- **Text equivalent:** The displacement (3, 4) m has components (4.598, 1.964) m on axes turned 30°, and its length stays 5.000 m.

#### P1-05 · Galileo's cabin below decks
**low** · effort L · historical image · both · anchor **history** (before)
> Below decks, nothing tells you the ship is moving
- **Shows:** Either a public-domain scan of the 1632 Dialogue's frontispiece or ship passage page, or a bundled schematic cabin: a bottle dripping into a vessel, a fish tub and flying insects, with a ship at anchor and a ship under smooth sail drawn side by side and an arrow marked u. The caption links to L5, where r′ = r − ut.
- **Why here:** The strip is text only and its claim, that nothing inside the cabin reveals steady motion, is exactly what L5's 'accelerations stay the same' means. A picture of the two cabins makes the story concrete.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Existing:** History strip is text and a timeline only.
- **Text equivalent:** Two identical cabins, one at anchor and one under smooth sail, in which a dripping bottle and swimming fish behave the same.
- **Vetted source:** Galileo · Dialogue Concerning the Two Chief World Systems (1632), the ship passage · MacTutor extract (an English translation whose translator the page does not name) — https://mathshistory.st-andrews.ac.uk/Extras/Galileo_Dialogue
- **Verify first:** Image provenance and licence. Do not use an original facsimile unless a public-domain digitisation (e.g. a library scan) is confirmed; otherwise draw an original schematic.

**Notes on existing visuals**

- *figure-kit physReferenceFrame* — Its trips (+1 → +3 m, out and back, round trip −1/+2/−1) do not include the lesson's bead (1.25 → 0.80 m) or origin at 2.00 m with left positive, so the prediction's numbers are not on the figure. **Suggestion:** Add a preset for the bead trip with the 2.00 m origin, or point the Learn placement to the stage that already has it.
- *Stage 'Two observers, one rail'* — The stage handles fixed origin and direction only; a moving origin and 2D rotation, both in L4 and L5, have no picture. **Suggestion:** Add P1-01 and P1-02 as separate figures instead of overloading the stage.

<details><summary>Sections judged better without a new visual (4)</summary>

- `physics-measure`: Rail with a 0.40 m left coordinate and an origin shift; the stage and physReferenceFrame draw exactly this.
- `physics-measure`: A conversion chain and an order-of-magnitude check; text and equalities do the job, a picture would be decoration.
- `physics-measure`: The (3, −4) m vector is covered by P1-03 and the cm-to-m checkpoint needs no picture.
- `physics-measure`: L3 numbers are shown by the stage's steps; L6 only points at the experiment cells.

</details>

### `physics-graphs` — Read slope before reading speed

3 spots (1 high) · unit Measurement and motion · history strip: 1878, Étienne-Jules Marey

#### P1-06 · Secant slopes closing on the tangent at t = 2 s
**high** · effort M · interactive figure · learn · anchor **L4** (after)
> Most motion is not made of straight segments. Take x(t) = t³ metres
- **Shows:** The curve x = t³ for 0–3 s with the point (2 s, 8 m), a second point at 2 + h, and the secant line through them. A small table updates as h moves: h = 1 s gives 19 m/s, 0.1 s gives 12.61 m/s, h → 0 approaches 12 m/s. The tangent of slope 12 m/s is drawn dashed. A formula line shows 12 + 6h + h².
- **Interaction:** Slider for h from 1.5 s down to 0.01 s with snap buttons at 1 and 0.1; a toggle for the tangent.
- **Why here:** L4 asks the learner to watch 19, 12.61 and 12 converge, but the numbers sit in a sentence. The stage only has a secant for the thrown ball, in another part and linear in h, and the graphs stage works with straight segments only. This is the first limit in the course.
- **Purposes:** graph-reading, new-concept, multi-representation · **Build with:** figure-kit
- **Existing:** The 'A ball thrown straight up' stage in physics-acceleration has a secant-width slider with a −gh/2 error. That is a later lesson and a quadratic curve. The graphs part currently has no curved x(t).
- **Text equivalent:** For x = t³ at t = 2 s the secant slope is 19 m/s at h = 1 s, 12.61 m/s at h = 0.1 s and tends to 12 m/s as h goes to 0.

#### P1-07 · Stacked x, v and a for one motion
**medium** · effort M · small multiples · both · anchor **L5** (after)
> The three graphs of one motion are linked by calculus: x(t), then v(t) = x′(t),
- **Shows:** Three vertically aligned graphs on one shared time axis with a vertical cursor: x(t) of the lesson's rail cart (2, 6, 6, 0 m at 0, 2, 4, 6 s), its v(t) as steps +2, 0, −3 m/s, and a(t) as zero with spikes at the corners. Highlight a flat piece (v = 0), a corner (v jumps, derivative undefined) and a crossing with another curve (same height, different slope). Colour-code per quantity as in the stage legend.
- **Interaction:** Drag the shared cursor; features are annotated when the cursor is on them.
- **Why here:** L5 names three cases (flat, corner, crossing) and the derivative chain. Seeing all three rows aligned is the cleanest way to see that each derivative graph is read from the slope of the one above.
- **Purposes:** multi-representation, graph-reading, summary-or-recap · **Build with:** physics-stage
- **Existing:** The 'One motion, three views' stage (position and velocity) already shows x and v. It has no acceleration row and does not mark corners.
- **Text equivalent:** Position, velocity and acceleration graphs share one time axis: flat position gives zero velocity, a corner in position gives a jump in velocity.
- **Verify first:** Acceleration for piecewise-linear x is impulsive at corners; draw arrows or a gap mark and say so, not a finite number.

#### P1-08 · A Marey graphic-method trace
**low** · effort L · historical image · learn · anchor **history** (before)
> Let the motion draw its own curve
- **Shows:** A plate from La méthode graphique showing a recorded pulse or locomotion trace next to the inscribing instrument, with a caption linking the trace to a position–time graph and a pointer to the 'slope is a rate' reading.
- **Why here:** The strip says an inscribed trace shows where change is fast at a glance, but the learner has never seen one. A real trace is the one historic visual here that supports the lesson's own point.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Existing:** Text-only strip. The stage draws a position trace live, which echoes the idea but has no historical image.
- **Text equivalent:** A recorded trace from Marey's graphic method plotting a motion against time.
- **Vetted source:** Marey · La méthode graphique dans les sciences expérimentales (Paris: Masson), Wellcome Collection digitised copy — https://wellcomecollection.org/works/b9bufp7p
- **Verify first:** The packet names the Wellcome Collection digitised copy; confirm the specific plate and its licence or public-domain status before bundling. Do not assume which plate shows what.

**Notes on existing visuals**

- *Stage 'One motion, three views'* — Legend has only position and velocity, while L5 and the part title speak about three views including acceleration. **Suggestion:** Add an optional acceleration row (see P1-07) or rename the stage.

<details><summary>Sections judged better without a new visual (2)</summary>

- `physics-graphs`: The stage ('One motion, three views') and physSlopeSpeed already do the higher-versus-faster job with the lesson's own numbers.
- `physics-graphs`: The existing part.graph and stage cover flat versus far, and downhill means negative; the a-sign case is handled in physics-acceleration (P1-10).

</details>

### `physics-acceleration` — Predict motion with constant acceleration

5 spots (2 high) · unit Measurement and motion · history strip: 1638, Galileo Galilei

#### P1-11 · Same g vector, two sets of axes
**medium** · effort S · annotated illustration · learn · anchor **L5** (after)
> A projectile is the same equation in R³: r″ = g, where g = (0, 0, −g)
- **Shows:** A ramp at angle β with the ground axes (x, y) and the tilted axes. The single vector g is drawn once and decomposed along each set: (0, −g) on the ground axes and (−g sin β, −g cos β) on the tilted axes. A projectile launch at angle α with v₀(cos α, sin α) is shown on the ground axes only.
- **Interaction:** Slider for β; both component pairs update and a readout confirms \|g\| unchanged.
- **Why here:** L5 says axes are a choice and the vector equation is the same, which is the rotation idea from the previous part. The component formula for the incline is easy to get wrong with sign and sine/cosine swapped.
- **Purposes:** geometry, notation-decoding · **Build with:** physics-art
- **Existing:** None on the Learn surface; P1-01 in physics-measure covers rotation in general.
- **Text equivalent:** Gravity g is one vector; on axes tilted by β its components are (−g sin β, −g cos β).
- **Verify first:** Check that the incline sign convention (down the slope negative along the tilted x) matches the text.

#### P1-12 · Strobe of the (3, 10) m/s projectile
**low** · effort S · static diagram · textbook · anchor **P2** (after)
> Choose x to the right and y up. An ideal projectile that starts at the origin
- **Shows:** A trajectory with dots at 0, 0.5, 1, 1.5 and 2 s, with x = 0, 1.5, 3, 4.5, 6 m evenly spaced and y = 0, 3.75, 5, 3.75, 0 m. Velocity arrows (3, 10), (3, 0) at the top and (3, −10) at 2 s, and one downward acceleration arrow (0, −10) on every dot. Vertical dotted lines drop to a shared time ruler to show the 'shared clock' of horizontal and vertical motion.
- **Why here:** P2 gives numbers at 1 s and 2 s and says zero vertical velocity still has downward acceleration. A strobe puts those numbers on a picture, with even horizontal spacing against a parabolic vertical profile.
- **Purposes:** mechanism, multi-representation · **Build with:** graph data
- **Existing:** figure-kit physProjectile steps along a flight, but the textbook may not show its numbers for (3, 10) m/s (check the preset); this is a static fallback with the text's own values.
- **Text equivalent:** A projectile launched at (3, 10) m/s is at (3, 5) m at 1 s with velocity (3, 0) m/s, and returns to launch height at x = 6 m at 2 s.
- **Verify first:** Check physProjectile's launch velocity; if it already uses (3, 10), drop this and just place that figure in the section.

#### P1-09 · Sketch the velocity line before the stage shows it
**high** · effort M · two-state predict/reveal · learn · anchor **prediction** (upgrade existing)
> Predict before reading on. A ball leaves your hand moving straight up at 15 m/s.
- **Shows:** Setup: an empty v–t grid (0–3 s, −15 to +15 m/s) with only the launch point (0 s, +15 m/s) marked and the rail of 'up is positive' on the side. The learner places the zero crossing and a point at 3 s. Reveal: the true line through +15, +5, −5, −15 m/s with zero crossing at 1.5 s, slope −10 m/s² labelled, and the learner's line overlaid with a slope-versus-crossing verdict.
- **Interaction:** Drag two handles (zero crossing time and final velocity) or enter slope and crossing; reveal on a button.
- **Why here:** L2 asks for a sketch and two specific values, crossing time and slope. The stage shows the true graph immediately, so the prediction has nothing to commit to. The 'One motion, three views' stage already has a predict-levels reveal pattern to reuse.
- **Purposes:** predict-then-reveal, graph-reading · **Build with:** physics-stage
- **Existing:** Stage 'A ball thrown straight up' has the graph and a clock but no predict step.
- **Text equivalent:** Before the graph appears, the learner places the zero crossing and slope of the velocity line; the true line crosses zero at 1.5 s with slope −10 m/s².

#### P1-10 · Slowing down with a positive acceleration
**high** · effort S · small multiples · both · anchor **worked** (inside worked reasoning)
> A cart moves at −3 m/s and accelerates at +1 m/s². Predict velocity and displacement after 2 s.
- **Shows:** A motion map of the cart on a rail at 0, 1 and 2 s with a velocity arrow (−3, −2, −1 m/s, pointing left and shrinking) and one constant acceleration arrow (+1 m/s², pointing right) on each frame. Beside it, a v–t line rising from −3 to −1 m/s, shaded below the axis, with the −4 m area labelled and the mean velocity −2 m/s marked. A side-by-side pair compares 'v and a opposite: slowing' with 'v and a same: speeding up'.
- **Why here:** The sign trap here, positive acceleration reduces speed, is stated in one sentence and in the checkpoint's wrong answers. A picture where the velocity arrow shrinks while the acceleration arrow stays the same breaks the 'positive means faster' model, and the area under a negative velocity makes −4 m concrete.
- **Purposes:** misconception-repair, worked-example-step, multi-representation · **Build with:** two-state illustration
- **Existing:** The stage's ball launch has v and a opposed while rising, but the cart case, moving left with a pointing right, is not drawn anywhere.
- **Text equivalent:** A cart moving left at 3 m/s with acceleration 1 m/s² to the right slows to 1 m/s left after 2 s and is displaced −4 m.

#### P1-13 · Galileo's ramp and water clock
**low** · effort M · annotated illustration · learn · anchor **history** (before)
> Slow gravity down without changing its character
- **Shows:** A bundled schematic of the apparatus the strip describes: a board about 12 cubits long with a groove, a bronze ball, and a water-jet clock whose collected water is weighed. Marks along the groove at distances that scale as 1 : 4 : 9 for times 1 : 2 : 3, linked to the parabola on the position graph.
- **Why here:** The strip names parts of the apparatus that a modern learner has never seen. A labelled schematic ties 'distance as the square of time' to a measuring method, and invites the 'is the slowing honest?' question the strip raises.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Existing:** Text strip only; the stage lets learners check the doubling-time claim digitally.
- **Text equivalent:** A grooved ramp with a rolling ball and a water clock, with marks at distances in ratio 1 to 4 to 9 for times 1, 2 and 3.
- **Vetted source:** Galileo · Two New Sciences (1638), Third Day, the inclined-plane passage, quoted in Fowler’s University of Virginia lecture — https://galileo.phys.virginia.edu/classes/109/lectures/gal_accn96.htm
- **Verify first:** Draw an original schematic from the strip's own description; do not present it as a reconstruction of a specific historic drawing. The strip marks contested timing accuracy, so keep that caveat visible.

**Notes on existing visuals**

- *Stage 'A ball thrown straight up'* — Strong stage with tangent, secant slider and area toggles, but it reveals the velocity line immediately, so L2's prediction is not committed first. **Suggestion:** Add a predict step, see P1-09.
- *Simulation 'Fall with drag'* — L6 says the formulas fail when a depends on v; the packet does not show whether the plot overlays constant-a against drag on one velocity axis. **Suggestion:** If it does not, overlay both v(t) curves and mark where they separate.
- *figure-kit physProjectile* — Textbook P2 uses launch (3, 10) m/s and g = 10 m/s²; I did not confirm that the figure's preset uses those values. **Suggestion:** Check the preset and match it to the text's numbers.

<details><summary>Sections judged better without a new visual (3)</summary>

- `physics-acceleration`: The stage steps (equal changes, tangent, zero velocity with nonzero a, area as height) already carry these. Formula derivation in L4 is algebra.
- `physics-acceleration`: The Fall-with-drag simulation already compares closed form and stepping; see observations.
- `physics-acceleration`: P1 repeats the stage's idea and the margin note is a citation. The checkpoint is a concept question that P1-10 supports.

</details>

### `physics-samples` — Reconstruct displacement from a velocity log

5 spots (1 high) · unit Measurement and motion · history strip: 14th century, Nicole Oresme

#### P1-14 · Gaps on the clock: left reading against straight segments
**high** · effort S · two-state predict/reveal · learn · anchor **L2** (upgrade existing)
> Predict before reading on. A log reads 2 m/s at 0 s, 6 m/s at 2 s and 6 m/s at 5 s.
- **Shows:** Setup: a time axis 0–5 s with three tick marks and the gap widths 2 s and 3 s bracketed, plus the three velocity dots (2, 6, 6 m/s). Reveal: two panels of the same log. Left: rectangles at the left readings (2 × 2 = 4 m and 3 × 6 = 18 m, 22 m). Right: trapezoids (8 m and 18 m, 26 m). The extra sliver the left rule ignores in the first interval is shaded and labelled 4 m.
- **Interaction:** Predict choice (larger / smaller) before the reveal; then a toggle that overlays the two rule outlines.
- **Why here:** L1 stresses that the gap widths weight each reading, and L2 asks which estimate comes out larger. The shaded sliver is the visual answer to why 22 < 26 and why the second interval agrees. The stage's default log is the textbook's +4, +2, −4 m/s one, so the lesson's own numbers are not drawn.
- **Purposes:** predict-then-reveal, graph-reading, multi-representation · **Build with:** two-state illustration
- **Existing:** Stage 'From a velocity log to a position' has a trap/left toggle, but with a different log (see observations). physVelocityArea likewise uses other numbers.
- **Text equivalent:** For readings 2, 6, 6 m/s at 0, 2, 5 s, the left-reading estimate is 22 m and the straight-segment estimate is 26 m; the difference is a 4 m triangle in the first interval.

#### P1-15 · Strips converging on 8 m for v = 3t²
**medium** · effort M · interactive figure · learn · anchor **L4** (after)
> With a formula the integral is exact. For v(t) = 4 − 2t the antiderivative
- **Shows:** The curve v = 3t² on 0–2 s with 1, 2, 4 and 8 trapezoid strips shaded; a table lists 12, 9, 8.25 m against the exact 8 m, and a small log-scale error plot shows the error falling by about 4 per doubling. A second preset draws v = 4 − 2t with a split at t = 2 s, with signed area 0 m and distance 8 m.
- **Interaction:** Strip count slider or stepper (1, 2, 4, 8, 16). The error readout updates and the strip outline is redrawn.
- **Why here:** L4 claims that doubling strips quarters the error bound and gives three numbers. Watching the strips hug the curve makes the claim believable. It also introduces the distance split at the zero of v.
- **Purposes:** regime-or-breakdown, interactive-exploration, graph-reading · **Build with:** figure-kit
- **Existing:** The stage uses straight velocity logs only, and the Python cells show convergence in numbers only.
- **Text equivalent:** For v = 3t² on 0 to 2 s, 1, 2 and 4 trapezoid strips give 12, 9 and 8.25 m against an exact 8 m.

#### P1-16 · a → v → x as a two-step accumulation, with errors compounding
**medium** · effort M · small multiples · learn · anchor **L5** (after)
> Going from acceleration to position is the same step twice. If a = 6t, then v = 3t²
- **Shows:** Three aligned panels for a = 6t, v = 3t², x = t³ on 0–2 s, with a cursor. Arrows labelled 'integrate' go down and 'differentiate' go up between rows. An overlay on the a-row shows a noisy accelerometer log, and the v and x rows show the summed noise growing larger from row to row.
- **Interaction:** Noise amplitude slider; the drift in v and x grows visibly.
- **Why here:** L5 ties the two integrals to the two derivatives from the previous part and says error compounds, which is hard to feel without a picture. The same stack from P1-07 run in reverse closes the loop between the two parts.
- **Purposes:** transfer-bridge, multi-representation, summary-or-recap · **Build with:** figure-kit
- **Existing:** Shares the stack layout with P1-07 but runs the opposite way, with noise; no existing visual shows noisy samples.
- **Text equivalent:** Summing an acceleration log once gives velocity and twice gives position, so noise grows at each step.
- **Verify first:** Noise must be generated from a fixed seed so the readout is reproducible.

#### P1-17 · Why \|trapezoid\| undercounts distance across a reversal
**medium** · effort S · comparison · textbook · anchor **P2** (after)
> The left interval has width 1 s and average speed in the positive direction of 3 m/s
- **Shows:** The v = 4 − 2t graph on 0–4 s with samples at 0, 1, 4 s. Panel A: signed trapezoids +3 m and −3 m, net 0 m. Panel B (wrong): absolute value of each whole-interval trapezoid, \|+3\| + \|−3\| = 6 m. Panel C (right): split at the zero crossing t = 2 s into two triangles of 4 m each, distance 8 m. The 2 m of missing area is shaded in the interval 1–4 s.
- **Why here:** P2 says whole-interval absolute values miss distance, with no numbers. The 6 m against 8 m comparison makes the failure concrete and shows exactly where the zero crossing hides inside the interval.
- **Purposes:** misconception-repair, regime-or-breakdown · **Build with:** graph data
- **Existing:** The stage shows the net 0 m and the 8 m distance but not the failing method.
- **Text equivalent:** Taking the absolute value of each whole-interval trapezoid gives 6 m, but splitting at the zero crossing gives the true distance of 8 m.
- **Verify first:** Check the text means abs-of-signed-trapezoid (6 m) rather than trapezoid-of-absolute-ends (12 m); the figure should match the sentence.

#### P1-18 · Oresme's triangle and the mean-speed rectangle
**medium** · effort S · static diagram · both · anchor **history** (before)
> A triangle that proved a theorem about motion
- **Shows:** A base line for time with perpendiculars of height proportional to speed rising from 0 to v, forming a right triangle; beside it, a rectangle at the middle speed over the same base. The two shaded areas are equal. A second panel reuses the lesson's v = 4 − 2t graph and highlights the same triangle. An optional bundled scan of Oresme's own figure sits below.
- **Why here:** The strip's whole point is a figure; the page has none. A drawn triangle versus rectangle links the history directly to 'mean of the ends times width', the rule used in every trapezoid of this part.
- **Purposes:** historical-biographical, new-concept · **Build with:** physics-art
- **Existing:** The strip is text only and the stage shows trapezoids but no triangle/rectangle equivalence.
- **Text equivalent:** A right triangle of speed over time has the same area as a rectangle at half the final speed, the mean-speed rule.
- **Vetted source:** Oresme · Tractatus de configurationibus qualitatum et motuum, edited and translated in Clagett, Nicole Oresme and the Medieval Geometry of Qualities and Motions (1968) · record on Xavier University’s ORESME reading-group site — https://exhibit.xavier.edu/oresme_2023feb/4
- **Verify first:** For an image of Oresme's own figure, confirm a public-domain manuscript scan and its shelfmark. The strip warns that reading it as an integral is modern, so keep the caption careful.

**Notes on existing visuals**

- *Stage and physVelocityArea* — Both use the textbook's log (+4, +2, −4 m/s at 0, 1, 4 s) or a different one; the Learn L2/L3 log (2, 6, 6 m/s at 0, 2, 5 s) giving 26 m against 22 m is not drawn anywhere. **Suggestion:** Add the L2 log as a preset, see P1-14.
- *Stage 'From a velocity log to a position'* — Step 4 says the left-reading model gives +10 m for the textbook log, which is a good wrong-model demonstration. **Suggestion:** Keep it; the textbook could show the same step as a static pair.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-samples`: The part.graph and stage already show v = 4 − 2t and the zero crossing. Moving the middle timestamp is a number change that the stage slider covers.

</details>

### `physics-system` — Draw only forces on the chosen system

4 spots (2 high) · unit Forces and Newton’s laws · history strip: 1687, Isaac Newton

#### P2-01 · Book, box, table: two free-body diagrams side by side
**medium** · effort S · comparison · learn · anchor **L3** (after)
> Name each outside object that touches or pulls the box.
- **Shows:** Two columns using the lesson's numbers. Left, box alone (2 kg): Earth 20 N down, book contact 10 N down, table 30 N up, with a crossed-out ghost arrow labelled 'book's weight: Earth pulls the book, not the box'. Right, book+box (3 kg): Earth 30 N down, table 30 N up, and the 10 N contact pair drawn faintly inside the dashed loop as an internal pair. Each arrow is labelled with its agent (Earth, book, table).
- **Why here:** L3 makes the key move (changing the loop changes the arrow list) entirely in words. The existing stage is interactive, but the specific misconception that the book's weight belongs on the box diagram deserves a fixed side-by-side snapshot with agent labels, usable after the prediction in L2 is committed.
- **Purposes:** worked-example-step, misconception-repair, geometry · **Build with:** two-state illustration
- **Existing:** Stage 'Book, box and table' (physics-stages-forces.mjs) sits beside the lesson; I did not open it to check whether it already draws both systems. This is a static after-prediction recap, not a replacement.
- **Text equivalent:** Box alone: 20 N Earth and 10 N book push down, 30 N table pushes up; book plus box: 30 N down from Earth, 30 N up from the table, and the 10 N contact pair is internal.
- **Verify first:** Open the stage 'Book, box and table' to see whether this duplicates it; if so, use only as an upgrade.

#### P2-02 · Rain-filled cart: the fixed set of particles
**high** · effort M · annotated illustration · learn · anchor **L5** (beside)
> Now let the mass change, where F = ma gives the wrong answer.
- **Shows:** Top: cart pulled right by F = 50 N with raindrops falling vertically. A dashed loop encloses the cart plus the drops that will land (some drops drawn in the air inside the loop), with airborne drops labelled 'horizontal momentum 0'. Bottom: v(t) curves for 0-5 s, one with F/m (reaching 12.5 m/s) and one with (F - lambda v)/m(t) (reaching 8.33 m/s), with the 5 s gap marked.
- **Interaction:** Optional slider for lambda (0 to 2 kg/s) moving the curve between the two extremes; current v and m(t) in a readout.
- **Why here:** The decisive idea is the system definition: why a loop around drops not yet landed makes F = dP/dt valid. That is hard to hold from prose, and the two-curve comparison makes the F = ma error quantitative using the lesson's own 8.33 vs 12.5 m/s.
- **Purposes:** new-concept, mechanism, graph-reading · **Build with:** figure-kit
- **Existing:** The Python cells below compute the numbers, but nothing draws the system loop or the comparison curves.
- **Text equivalent:** With F = 50 N, m0 = 20 kg, lambda = 2 kg/s, the cart reaches 8.33 m/s after 5 s with rain versus 12.5 m/s if the mass change were ignored.
- **Verify first:** Check 8.33 and 12.5 against the cell code before drawing.

#### P2-03 · Hand and cart: third-law pair on separate diagrams
**high** · effort S · static diagram · textbook · anchor **P3** (after)
> Newton’s third-law pair acts on different objects.
- **Shows:** A hand pushing a cart to the right. Three small panels: (1) cart-only diagram with the hand's push arrow only; (2) hand-only diagram with the cart's equal and opposite arrow; (3) hand+cart in one loop with the pair drawn as an internal pair. Arrows are colour-coded by the body they act on, with matching pair labels ('on cart', 'on hand').
- **Why here:** P3 and the checkpoint ('Where does the reaction belong?') hinge on 'the object receiving each arrow decides the diagram'. The textbook has no diagram for this part in the packet. A labelled triptych makes the receiving-object rule visible and supports the history strip's horse-and-cart puzzle.
- **Purposes:** misconception-repair, geometry · **Build with:** physics-art
- **Existing:** Stage and physSystemCut are Learn-side. physSystemCut shows cart boundaries, not an agent-on-body pairing.
- **Text equivalent:** The hand pushes the cart right, which appears only on the cart diagram; the cart pushes the hand left, which appears only on the hand diagram; for hand plus cart the pair is internal.

#### P2-04 · Horse and cart: forces on the horse vs on the cart
**medium** · effort S · annotated illustration · both · anchor **history** (beside)
> If the horse pulls the cart and the cart pulls back just as hard, how does anything ever start moving?
- **Shows:** A horse tied to a cart with a rope. Four arrows: ground pushes horse forward (large), rope pulls horse back, rope pulls cart forward, ground friction on the cart back. Shaded boxes show which arrows belong to the horse system and which to the cart. Optionally paired with a Principia Law III page image from the Library of Congress copy.
- **Why here:** The history strip poses this puzzle and answers it in text alone: 'whether the horse speeds up depends only on the forces on the horse'. A drawing of the ground's forward push supplies the piece most learners do not see.
- **Purposes:** misconception-repair, historical-biographical · **Build with:** physics-art
- **Existing:** History strip has no image. The hand-cart triptych (P2-03) shares the rule but not the ground-reaction twist.
- **Text equivalent:** The horse accelerates because the ground pushes it forward more than the rope pulls back; the rope's pull on the cart and the cart's pull on the horse are a pair on different bodies.
- **Vetted source:** Newton · Philosophiae naturalis principia mathematica (1687), Axioms, Law III · Library of Congress digitised copy — https://www.loc.gov/item/2021667054/
- **Verify first:** If a Principia page is shown, confirm the LOC item (loc.gov/item/2021667054) has a public-domain, bundleable scan and locate the Law III page.

**Notes on existing visuals**

- *figure-kit physSystemCut* — Uses 4 kg and 2 kg carts with horizontal pushes of 6/12/18 N, while the lesson uses a 1 kg book on a 2 kg box. The vertical contact and weight story of L3 has no figure besides the stage. **Suggestion:** Add a vertical stack variant, or rely on the stage and the P2-01 snapshot.

<details><summary>Sections judged better without a new visual (2)</summary>

- `physics-system`: The loop idea is covered by physSystemCut and the stage; L2 is a prediction prompt best left unspoiled.
- `physics-system`: Short verbal reasoning with simple numbers; an extra picture would be decoration beside the existing stage.

</details>

### `physics-components` — Turn a free-body diagram into two equations

4 spots (1 high) · unit Forces and Newton’s laws · history strip: 1586, Simon Stevin

#### P2-05 · Sort arrows into the x and y columns
**medium** · effort S · annotated illustration · learn · anchor **L3** (inside worked reasoning)
> Plan before you compute. Draw the crate as a dot and attach every arrow to it:
- **Shows:** Crate as a dot with arrows: W = 40 N down, N up, f = 4 N left, rope 13 N with a right triangle showing (12, 5). To the right, two columns 'Horizontal' and 'Vertical' with each arrow's component in its column and the equations 12 - 4 = 4a_x and N + 5 - 40 = 4(0) beneath. Lines connect arrows to table rows. N is a '?' until the vertical column is summed to 35.
- **Why here:** L3 says 'sort each arrow into a column' and 'the diagonal rope appears in both columns': a routing step. The stage and physInclineFbd show the free-body picture, but not the arrow-to-equation mapping that produces M3 and M4.
- **Purposes:** worked-example-step, multi-representation, notation-decoding · **Build with:** two-state illustration
- **Existing:** Stage 'Pull a crate with a tilted rope', physInclineFbd and part.diagram show the free-body diagram; part.table exists for the textbook. This adds the arrow-to-column routing; verify the table does not already do it.
- **Text equivalent:** The rope contributes +12 N to the horizontal column and +5 N to the vertical column; the horizontal equation gives a_x = 2 m/s² and the vertical equation gives N = 35 N.
- **Verify first:** Inspect part.table and part.diagram in physics-forces.mjs for overlap.

#### P2-06 · Tilted vs horizontal rope: the angle trade-off
**medium** · effort M · plot · learn · anchor **L4** (after)
> Predict a variation. Suppose the rope’s full 13 N,
- **Shows:** Plot of a_x versus rope angle (0 to about 90 degrees) for T = 13 N, m = 4 kg, with mu_k as a parameter. Marked points: horizontal (about 2.1 m/s²) and the lesson's tilt of arctan(5/12), about 22.6 degrees (2 m/s²). Companion curves for N and friction. The optimum sits at arctan(mu). Past the lift-off angle the curve ends at N = 0.
- **Interaction:** Slider for mu (0 to 0.5) moves the peak; readout of the optimal angle, a_x and N.
- **Why here:** L4 ends with 'which angle works best depends on the friction coefficient' and leaves it unquantified. The lift-off limit is in physInclineFbd, but the optimum-angle trade-off is not.
- **Purposes:** graph-reading, interactive-exploration, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** physInclineFbd has a pull/angle/mu selector and a lift-off readout, but draws one FBD at discrete angles (0/30/60 degrees); it does not sweep the angle.
- **Text equivalent:** For a 13 N rope on a 4 kg crate, acceleration changes with tilt and peaks at an angle that depends on mu_k, then falls as the rope lifts the crate.
- **Verify first:** The lesson's friction rises from 4 N to about 4.6 N for the horizontal rope, implying mu of about 0.1; confirm which mu the lesson intends before building the sweep.

#### P2-07 · Same weight vector in two bases (tilted axes)
**high** · effort M · interactive figure · learn · anchor **L5** (after)
> For an orthonormal basis (ê₁, ê₂) the components are Fᵢ = F·êᵢ
- **Shows:** Weight vector (0, -mg) with mg = 40 N on a slope at angle theta. The standard axes and the tilted axes (ê₁′ along the slope, ê₂′ perpendicular) are drawn together, with projection lines for each. Readout: (0, -40) and (-40 sin theta, -40 cos theta), and \|F′\| = \|F\| = 40 N.
- **Interaction:** Slider for theta (0-60 degrees) rotates the second basis; components and the length check update.
- **Why here:** L5-L6 state F′ = Rᵀ(θ)F and which axis the unknown lies on entirely in matrix notation. A drawn pair of bases lets the learner see why N lies on one axis and friction on the other, and that the arrow never changes, only its coordinates.
- **Purposes:** geometry, notation-decoding, transfer-bridge · **Build with:** figure-kit
- **Existing:** physInclineFbd and the stage draw one fixed basis. The cell below does the numeric rotation but draws no picture of it.
- **Text equivalent:** At theta = 30 degrees the 40 N weight has components (0, -40) in horizontal-vertical axes and (-20, -34.6) in slope axes, with the same length 40 N.
- **Verify first:** Check the maths-for-physics rotation figures (math-figures-physics-*.mjs) for a reusable basis-rotation figure.

#### P2-08 · Stevin's wreath of spheres
**medium** · effort M · historical image · textbook · anchor **history** (beside)
> A long gentle slope and a short steep one meet at a peak.
- **Shows:** The triangle with a closed loop of 14 spheres draped over it: 4 on the long slope, 2 on the short, 8 hanging below as a symmetric chain. The hanging part is faded and the long/short arrangement is labelled 4:2. Either Stevin's own woodcut (public-domain facsimile) or a clean redrawing.
- **Why here:** The strip's story depends on seeing the arrangement, which is hard to picture from text. It also links to L5-L6: 'tilt the axes along the slope; the weight's component along the slope is the pull the spheres balance'.
- **Purposes:** historical-biographical, geometry, transfer-bridge · **Build with:** history strip image
- **Existing:** History strip is text only.
- **Text equivalent:** A closed chain of 14 spheres hangs over a triangle with a long and a short slope; four spheres on the long side balance two on the short side.
- **Vetted source:** Stevin · De Beghinselen der Weeghconst (Leiden, 1586) · ECHO facsimile, Max Planck Institute for the History of Science — https://echo.mpiwg-berlin.mpg.de/content/scientific_revolution/stevin/stevi_weegc_085_nl_1586
- **Verify first:** Confirm the ECHO facsimile page (stevi_weegc_085_nl_1586) is public domain and downloadable for bundling; do not hotlink. If not, redraw. The 14, 4 and 2 sphere counts come from the packet; the 8 hanging spheres is my arithmetic and should be checked against the facsimile.

**Notes on existing visuals**

- *figure-kit physInclineFbd* — The name suggests an incline, but the drawing is a level-floor rope pull with discrete angles 0/30/60 degrees; L5-L6 are about tilting axes for an incline, which it does not show. **Suggestion:** Rename, add an incline mode, or build the basis-rotation figure of P2-07. **Checked (confirmed gap):** Checked against source. physInclineFbd is titled 'Resolve rope tension and weight on a crate' and pulls a crate along level ground at 0, 30 or 60 degrees. The internal name is misleading, but the learner sees the correct title. The incline-axes paragraphs still have no figure.

<details><summary>Sections judged better without a new visual (2)</summary>

- `physics-components`: The textbook already carries part.diagram and part.table for the pulled crate; a further figure would duplicate it.
- `physics-components`: Choosing a basis is addressed by the P2-07 figure; no separate visual needed.

</details>

### `physics-contact` — Decide whether a contact is slipping

4 spots (1 high) · unit Forces and Newton’s laws · history strip: 1699 and 1781, Guillaume Amontons, Charles-Augustin Coulomb

#### P2-09 · Friction versus push: static ramp, drop, kinetic plateau
**low** · effort S · plot · learn · anchor **L3** (after)
> Find the limit before choosing a model. The normal force is 50 N,
- **Shows:** For the 5 kg box (N = 50 N, mu_s = 0.50, mu_k = 0.30): friction versus push with a 45-degree line up to 25 N, a drop to 15 N at the slip, and a flat line afterwards. The 20 N and 30 N pushes are marked with 'friction = 20 N, not 25 N' and 'a = 3 m/s²'. Optional acceleration trace: zero until 25 N, then 3 m/s² at 30 N.
- **Why here:** L3 describes the staircase in words and names the commonest error (using mu_s N for every push). The graph also explains the lurch.
- **Purposes:** graph-reading, multi-representation, misconception-repair · **Build with:** figure-kit
- **Existing:** figure-kit physFriction already draws a friction-vs-push graph with predict-reveal, but for 3 kg and 5 kg boxes with its own surfaces and a free push. This spot is mostly satisfied if physFriction's presets match the lesson's numbers (see observations).
- **Text equivalent:** Friction rises along the push up to 25 N, then drops to 15 N once the box slips.
- **Verify first:** Check that physFriction offers the 5 kg dry-floor preset with 20 N and 30 N pushes before adding anything new.

#### P2-10 · Linear drag: v(t) approaching terminal speed
**high** · effort M · interactive figure · learn · anchor **L4** (after)
> Drag is the first force that depends on the motion.
- **Shows:** v(t) curve for m = 2 kg, k = 0.5 kg/s, v_t = 39.2 m/s, tau = 4 s. Dashed line at v_t, markers at t = tau (63%) and 3 tau (95%). The initial tangent (slope g) reaches v_t at t = tau. Below the curve, a pair of force bars (mg versus kv) at the current time shows the net force shrinking to zero.
- **Interaction:** Time scrubber moves a dot along the curve and updates the mg and kv bars; k slider changes v_t and tau.
- **Why here:** L4 gives the exponential and numbers, and L5 asks the learner to 'read the solution without solving it' (fastest when slow, stops when balanced). That needs the curve and the force balance together.
- **Purposes:** graph-reading, interactive-exploration, mechanism · **Build with:** figure-kit
- **Existing:** The cells step the ODE numerically; no figure-kit figure for drag is registered, and the contact stage is about friction.
- **Text equivalent:** Speed starts at zero with slope g, reaches 63% of 39.2 m/s at 4 s and 95% at 12 s, and the drag bar grows until it equals the weight bar.
- **Verify first:** v_t = mg/k = 39.2 m/s implies g = 9.8 here while the rest of the lesson uses g = 10 m/s²; the figure must state the g it uses, or the lesson text should be reconciled.

#### P2-11 · Ideal rope over a pulley: tension and the real pulley
**medium** · effort S · comparison · textbook · anchor **P3** (after)
> Resolve tension along the direction of the rope, pulling away from the object.
- **Shows:** Two Atwood-like sketches. Left: ideal massless rope over a frictionless massless pulley, the same T on both sides, arrows pointing away from each mass. Right: a real pulley with rotational inertia, T1 differing from T2, with a curved arrow for angular acceleration.
- **Why here:** P3 introduces rope tension and a pulley condition with no picture. 'Pulling away from the object' is a sign convention that is easy to misapply, and the real-pulley caveat needs a visual contrast.
- **Purposes:** new-concept, regime-or-breakdown, misconception-repair · **Build with:** physics-art
- **Existing:** None in this part.
- **Text equivalent:** With an ideal rope and pulley the tension is the same on both sides; with a real pulley that has inertia the two tensions differ.
- **Verify first:** P3 sits oddly in a friction/drag part; confirm whether a figure for it exists elsewhere (for example the part.diagram) before investing.

#### P2-12 · Brick on its broad face vs narrow face
**low** · effort S · two-state predict/reveal · both · anchor **history** (beside)
> Why should a brick resist sliding just as much on its narrow face as on its broad one?
- **Shows:** Setup: a brick lying flat and the same brick on its narrow face, each pulled with a spring balance, with the contact area highlighted (large vs small) and the same weight arrow. Reveal: both read the same force, labelled 'friction depends on N, not apparent area'. Optional cutaway of microscopic asperities touching at a few points.
- **Why here:** Amontons' claim is counterintuitive and a ready prediction hook. The history strip states it only as text.
- **Purposes:** predict-then-reveal, misconception-repair, historical-biographical · **Build with:** two-state illustration
- **Existing:** History strip has no image; the stage and physFriction vary the push, not the contact area.
- **Text equivalent:** The same brick needs the same pull to slide on its broad face and on its narrow face, because friction depends on the load, not on the apparent contact area.
- **Vetted source:** Coulomb · Théorie des machines simples, en ayant égard au frottement de leurs parties (Paris: Bachelier, 1821 edition) · HathiTrust — https://catalog.hathitrust.org/Record/001478467
- **Verify first:** Do not draw Amontons' or Leonardo's ratios without checking the cited sources; a microscopic inset should be marked schematic.

**Notes on existing visuals**

- *figure-kit physFriction* — Offers 3 kg and 5 kg boxes with surfaces (0.50/0.30 and 0.60/0.40) and pushes chosen by a control; the lesson uses 5 kg, mu_s = 0.50, mu_k = 0.30 with pushes of 20 N and 30 N, and the textbook uses a 20 N crate with mu_s = 0.40, mu_k = 0.25. **Suggestion:** Confirm the lesson's numbers are selectable so the figure matches L2/L3 exactly; add a preset if not.
- *figure-kit physFriction* — The graph shows friction only; acceleration after the slip appears only in the readout. **Suggestion:** Add an acceleration marker at the slip so the lurch is visible.

<details><summary>Sections judged better without a new visual (2)</summary>

- `physics-contact`: The 20 N crate numbers are small arithmetic, and physFriction covers the idea; no extra figure needed.
- `physics-contact`: A prediction opener; a visual would give away the answer.

</details>

### `physics-circular` — Explain inward acceleration at steady speed

6 spots (1 high) · unit Forces and Newton’s laws · history strip: 1659 and 1679, Christiaan Huygens, Robert Hooke

#### P2-17 · Car on a curve: tyre contact and passenger view
**low** · effort S · annotated illustration · learn · anchor **L3** (after)
> The required inward acceleration is v²/r = 100/50 = 2 m/s²,
- **Shows:** Rear view of a tyre on the road with the friction arrow along the surface toward the centre (2000 N), beside a top view showing the passenger's body continuing straight ('no force') with a crossed-out outward arrow.
- **Why here:** The 'felt outward push' misconception is stated in L3. The stage 'A car on a level curve' probably covers the top view, so this is worth adding only for the tyre contact and passenger perspective.
- **Purposes:** misconception-repair, real-world-anchor · **Build with:** physics-art
- **Existing:** Stage 'A car on a level curve' (physics-stages-forces.mjs line 463) has velocity, acceleration and force legends; I did not read its drawing code.
- **Text equivalent:** Static friction on the tyres supplies the 2000 N inward force; the passenger's outward sensation is the body continuing straight.
- **Verify first:** Inspect the stage first; drop this spot if it already shows tyre friction and the passenger.

#### P2-14 · J as a quarter turn: r, v = ωJr, a = ω²J²r = −ω²r
**medium** · effort M · annotated illustration · learn · anchor **L4** (after)
> Take R(φ) with rows (cos φ, −sin φ) and (sin φ, cos φ).
- **Shows:** Car on a circle (r = 50 m, omega = 0.2 rad/s). r drawn from the centre, then Jr as a quarter turn of r scaled by omega to v = 10 m/s, then J applied again to give -r scaled by omega² to a = 2 m/s². Three steps, each with the matrix rows (0, -1), (1, 0) and the vector components alongside.
- **Interaction:** Step buttons (r, v, a) or a slider on t.
- **Why here:** L4 compresses the derivation into matrix algebra; a stepped drawing of 'quarter turn, then another quarter turn' makes J² = -I physical and ties it to v ⊥ r and a along -r.
- **Purposes:** notation-decoding, geometry, multi-representation · **Build with:** figure-kit
- **Existing:** physCircular shows the result but not the matrix operator.
- **Text equivalent:** Rotating r by a quarter turn gives the direction of velocity and rotating again gives minus r, so velocity is 10 m/s tangent and acceleration is 2 m/s² toward the centre.
- **Verify first:** Check the maths-for-physics rotation/dynamics figures for a reusable quarter-turn figure.

#### P2-15 · A straight line seen from a turntable
**medium** · effort L · animation · learn · anchor **L5** (after)
> Now describe the same world from a turntable rotating at constant Ω.
- **Shows:** Side by side: left, the inertial view, a puck moving in a straight line at constant velocity across a turntable; right, the turntable's frame, in which the same puck traces a curve. Coriolis (perpendicular to s′) and centrifugal (away from the axis) terms are drawn as dashed 'not real forces' arrows on the right panel. The traced path stays on screen after the animation.
- **Interaction:** Slider for Omega; play/step control for time.
- **Why here:** L5's point, that no force acts and the apparent terms are the cost of a rotating description, is abstract. Seeing a straight line become a curve is motion as content, so animation is justified, with the traced path as static fallback. It counters the lingering 'outward force' idea from L3.
- **Purposes:** mechanism, geometry, misconception-repair · **Build with:** new component
- **Existing:** The cells draw the curve in Python; the circular stage and physCircular are inertial-frame only.
- **Text equivalent:** A puck moving straight at constant speed in the ground frame appears to curve when plotted in coordinates fixed to a rotating turntable.
- **Verify first:** Needs a stepped or static fallback for reduced motion; the Python cell's output could be the fallback.

#### P2-13 · Velocity-difference triangle: why the change points inward
**high** · effort M · interactive figure · both · anchor **P1** (after)
> At every instant the velocity is tangent to the path.
- **Shows:** A circle with two velocity arrows at nearby positions, then the same two arrows moved tail to tail beside the circle, with the difference vector Δv drawn between their tips. As the angle between positions shrinks, Δv rotates toward the radial direction and its length approaches v·Δθ. Readout: \|Δv\|/Δt tends to v²/r.
- **Interaction:** Slider for the angle between the two positions (60 degrees down to 2 degrees); the direction of Δv relative to the inward radius updates in a readout.
- **Why here:** P1 states the limit argument in words, and L1 asks the learner to 'sketch a velocity arrow at each end of the bend and compare their directions'. Tail-to-tail subtraction is the step learners miss and nothing in the packet draws it.
- **Purposes:** geometry, mechanism, new-concept · **Build with:** figure-kit
- **Existing:** physCircular shows velocity and net force at four fixed points and the string-cut path, but never the difference of two velocities.
- **Text equivalent:** Two velocity arrows of equal length 10 m/s, 30 degrees apart, have a difference of about 5.2 m/s pointing mostly inward, and the difference points exactly inward as the angle goes to zero.

#### P2-16 · Force versus speed and radius: v² and 1/r scaling
**low** · effort S · small multiples · textbook · anchor **worked** (inside worked reasoning)
> Predict the net inward force if the same puck doubles its speed at the same radius.
- **Shows:** Two small panels for the 0.5 kg puck: F versus v at r = 2 m (parabola, points 4 N at 4 m/s and 16 N at 8 m/s) and F versus r at v = 4 m/s (hyperbola, 4 N at r = 2 m and 8 N at r = 1 m). The doubling and quadrupling steps are annotated as vertical jumps.
- **Why here:** The worked step asks for a doubling prediction; a graph of the square law and the 1/r law turns the answer into a rule rather than one number.
- **Purposes:** scale-or-magnitude, graph-reading · **Build with:** graph data
- **Existing:** physCircular has selectable speeds and radii but only reports numbers; no curve of the dependence.
- **Text equivalent:** For the 0.5 kg puck at r = 2 m, the inward force is 4 N at 4 m/s and 16 N at 8 m/s; at 4 m/s it is 4 N at r = 2 m and 8 N at r = 1 m.

#### P2-18 · Huygens versus Hooke: two descriptions of one string
**low** · effort S · comparison · both · anchor **history** (beside)
> A stone whirled on a sling seems to pull outward.
- **Shows:** A stone on a sling in two panels. Panel 1 (the whirler's hand): the rope pulls outward on the hand, labelled 'what Huygens measured'. Panel 2 (the stone): the rope pulls the stone inward while its velocity stays tangent, labelled 'what Hooke described'. Both use v²/r.
- **Why here:** The strip says Huygens measured the pull the whirler feels and Hooke described what the string does to the stone: an agent-on-body distinction that a two-body picture clarifies and that echoes the third-law lesson in this unit.
- **Purposes:** historical-biographical, misconception-repair · **Build with:** history strip image
- **Existing:** History strip is text only; physCircular's string-cut already shows the tangent.
- **Text equivalent:** The string pulls outward on the hand and inward on the stone with equal tension; the stone's inward pull is what bends its path.
- **Vetted source:** Huygens · De vi centrifuga, in Oeuvres complètes, tome XVI · DBNL — https://www.dbnl.org/tekst/huyg003oeuv16_01
- **Verify first:** Attach no quotation to Hooke or Huygens. If a manuscript image is wanted, check the DBNL scan's licence (huyg003oeuv16_01). The Newton-Hooke priority question is marked contested in the strip, so the image should take no side.

**Notes on existing visuals**

- *figure-kit physCircular* — The reveal text sits at the top of a 196 px tall SVG and the circle radius reaches 28 + 11r, so with r = 4 m the label may overlap the circle. **Suggestion:** Check at 390 px width and the largest radius.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-circular`: The puck and string cut are covered by physCircular, which also reveals the tangent path.

</details>

### `physics-work` — Use work to track a change in speed

5 spots (1 high) · unit Work, energy, momentum, and impulse · history strip: 1829, Gaspard-Gustave Coriolis

#### P3-01 · Sled: 10 N at 60° versus 20 N at 80°
**medium** · effort S · comparison · learn · anchor **L3** (after)
> Only the component along the displacement counts. That component is 10 cos 60° = 5 N,
- **Shows:** Two side-by-side sled-on-snow drawings over the same 4 m. Left: 10 N rope at 60°, resolved into a 5 N component along the track (shaded) and an 8.7 N vertical component (dashed, labelled 'does no work, lowers normal force'). Right: 20 N at 80°, forward component 3.5 N, vertical about 19.7 N. Under each, a W bar: 20 J versus 14 J. The bars are the point: the longer arrow gives the shorter bar.
- **Why here:** L3 asks the learner to accept that a harder pull can do less work. The numbers are in the text but the geometry is not drawn on this surface; seeing the longer arrow with the smaller along-track piece breaks the 'more force, more work' model that L2 sets up as a trap.
- **Purposes:** misconception-repair, geometry · **Build with:** two-state illustration
- **Existing:** physWorkAngle projects force onto displacement with an angle slider and the stage has a force legend; neither is framed around the lesson's 10 N/60° versus 20 N/80° pair.
- **Text equivalent:** Same 4 m pull: a 10 N rope at 60° has a 5 N forward component and does 20 J; a 20 N rope at 80° has about 3.5 N forward and does about 14 J.
- **Verify first:** Check physWorkAngle and the 'Work along a path' stage first; if a preset already reproduces 10 N at 60° and 20 N at 80°, downgrade to an existing_visual_observation.

#### P3-02 · Signed work of a hand: holds, lifts, lowers
**low** · effort S · small multiples · learn · anchor **L3** (after)
> Work is not a measure of effort. A hand that holds a heavy bag still does no work on it.
- **Shows:** Four small panels with the same hand, force arrow F and displacement arrow d: holding a bag (d = 0, W = 0); lifting (F and d parallel, W > 0); lowering at constant speed (F up, d down, W < 0); gravity on the horizontal sled from the checkpoint (F ⊥ d, W = 0). Each panel carries the sign of F·d and a one-line reason.
- **Why here:** L3 lists three verbal cases and the checkpoint adds a fourth. Four sign cases in a row are exactly what a learner confuses; one grid fixes the sign convention at a glance before the line-integral material in L4.
- **Purposes:** misconception-repair, summary-or-recap · **Build with:** physics-art
- **Existing:** physWorkAngle covers the angle sweep 0° to 180° for one force; these are physical situations with the 'no motion' case, which the angle sweep cannot show.
- **Text equivalent:** Holding: no displacement, zero work. Lifting: force along motion, positive. Lowering at constant speed: force against motion, negative. Gravity on a horizontal slide: perpendicular, zero.

#### P3-03 · Two paths through the field (ay, bx)
**high** · effort M · interactive figure · learn · anchor **L5** (beside)
> Path dependence is the next question. Take F = (ay, bx) in newtons. From the origin
- **Shows:** A 2D arrow field F = (ay, bx) with the origin and the endpoint (X, Y). The straight path r = s(X, Y) and the corner path (along x, then up) are drawn on it, with arrows of F along each. Beside it: W_straight = (a + b)XY/2, W_corner = bXY and the difference (a − b)XY/2, as running readouts and two bars. The corner path's first leg is highlighted as 'F·dr = 0 because y = 0'.
- **Interaction:** Sliders for a, b, X and Y; a preset a = b. Bars and readouts update, and the difference shrinks to zero when a = b, where the field turns into a pure curl-free (gradient) field.
- **Why here:** L5 describes two paths, three integrals and a condition in words only; the cells then compute numbers. The learner must hold the field, both paths and the algebra at once. Seeing the arrows align with one path and not the other shows why the works differ, and links the condition ∂F_y/∂x = ∂F_x/∂y (M4) to a picture.
- **Purposes:** geometry, interactive-exploration, multi-representation, notation-decoding · **Build with:** figure-kit
- **Existing:** The 'Work along a path' stage follows work along one path with velocity and energy graphs. It is not a comparison of two paths in a non-conservative field.
- **Text equivalent:** For F = (ay, bx), work to (X, Y) along the straight line is (a + b)XY/2 and along the corner path is bXY; they differ by (a − b)XY/2.
- **Verify first:** Inspect the stage source (physics-stages-energy.mjs line ~202) to confirm it does not already draw a second path. The brief's lesson's cells compute the same numbers; keep both consistent.

#### P3-04 · Work ledger for the 2 kg sled
**medium** · effort S · plot · textbook · anchor **P2** (after)
> For the particle model the work–kinetic energy theorem says the sum of the work by forces
- **Shows:** A free-body strip of the sled (5 N pull right, 1 N friction left, weight and normal vertical, labelled 'perpendicular, no work') above a bar ledger: K_initial 4 J, +15 J from the pull (5 N × 3 m), −3 J from friction, K_final 16 J. A second state for the worked variant (pull 1 N): +3 J − 3 J = 0, K stays 4 J.
- **Why here:** P2 gives net work +12 J, K from 4 to 16 J and speed 4 m/s in one dense paragraph. A ledger shows each force's signed contribution and why the sum matches ΔK, then the worked reveal changes just one bar.
- **Purposes:** multi-representation, worked-example-step · **Build with:** graph data
- **Existing:** The textbook has part.table only; the Learn stage shows energy graphs but not this itemised ledger on the textbook surface.
- **Text equivalent:** Initial kinetic energy 4 J, plus 15 J from the 5 N pull over 3 m, minus 3 J from 1 N friction, gives 16 J, a speed of 4 m/s.
- **Verify first:** Prose gives net work of +12 J (15 − 3); confirm part.table does not already show these rows.

#### P3-05 · Coriolis, Du calcul de l'effet des machines (title page)
**low** · effort L · historical image · both · anchor **history** (beside)
> In Du calcul de l’effet des machines (1829), Gaspard-Gustave Coriolis, inspired by Lazare Carnot,
- **Shows:** A bundled facsimile of the title page (or a page where travail and ½mV² appear) of the 1829 book, with a one-line caption naming the work. Not a portrait.
- **Why here:** The strip is text-only; the story is about a book and a vocabulary choice, so an image of the page gives the learner something to look at and anchors the 'the half is a matter of coefficient' point.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Existing:** History strip is text and a timeline; the cited primary source is only a catalogue record.
- **Text equivalent:** Title page of Coriolis, Du calcul de l'effet des machines, Paris, 1829.
- **Vetted source:** Coriolis · Du calcul de l’effet des machines (Paris: Carilian-Goeury, 1829) · catalogue record, Czech National Library of Technology — https://tech.knihovny.cz/Record/ntk.STK01-000602300
- **Verify first:** Find a public-domain scan with an explicit reuse licence (the catalogue record link may not offer one); do not assume the Czech library copy is free to bundle. Confirm which page shows the ½mV² statement before choosing it.

<details><summary>Sections judged better without a new visual (2)</summary>

- `physics-work`: The derivation F·dr = d(½m v·v) is symbolic algebra. A picture would repeat the equations; the M3 line is enough and the stage already shows the area growing with kinetic energy.
- `physics-work`: The 1 N pull variant is covered by the second state in P3-04, and the gravity checkpoint by P3-02.

</details>

### `physics-energy` — Decide when mechanical energy is conserved

7 spots (1 high) · unit Work, energy, momentum, and impulse · history strip: 1740, Émilie du Châtelet

#### P3-06 · Two slides, same 5 m drop: setup then reveal
**medium** · effort S · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. Two frictionless slides each drop 5 m from top to bottom.
- **Shows:** Setup: a short steep chute and a long winding curve starting at one platform and ending on the ground, with a 5 m height scale and the label 'g = 10 m/s², start from rest'. Reveal: the same drawing with the horizontal height lines, a speed bar of 10 m/s at the bottom of each, and a small note that the steep chute arrives sooner.
- **Why here:** L1 and L2 describe the two slides in words and the answer 'same speed' is counter-intuitive to many learners because they link speed to path steepness. A drawn setup lets them commit; the reveal shows only height matters.
- **Purposes:** predict-then-reveal, misconception-repair · **Build with:** two-state illustration
- **Existing:** physEnergyBar compares steep and gentle slides with and without drag as bars. The check is that it does not already draw the slide shapes with the lesson's 5 m.
- **Text equivalent:** Both slides drop 5 m; each child reaches the bottom at 10 m/s, the steep chute in less time.
- **Verify first:** Read physics-figures.mjs physEnergyBar to see whether slide profiles are drawn; if so, make this an upgrade to its setup state instead.

#### P3-07 · Energy ledger for the 30 kg child at 8 m/s
**medium** · effort S · plot · learn · anchor **L3** (after)
> Gravity is the only force doing work, because the normal force from an ideal slide is perpendicular
- **Shows:** Stacked bars at the top and bottom of the slide. Top: U = 1500 J. Bottom: K = 960 J plus internal energy 540 J (child, slide and air), with the total bar equal at both ends and a dashed line marking where a frictionless slide would sit (K = 1500 J, v = 10 m/s).
- **Why here:** L3 ends with 1500 − 960 = 540 J and the statement 'total energy is conserved but mechanical energy is not'. Two bars of equal height with a changing colour split make that sentence visible.
- **Purposes:** multi-representation, regime-or-breakdown · **Build with:** graph data
- **Existing:** The stage legend includes kinetic, potential and thermal; the Learn text numbers (30 kg, 8 m/s) are not necessarily shown.
- **Text equivalent:** Top: 1500 J of potential energy. Bottom: 960 J of kinetic energy and 540 J of internal energy, total 1500 J.
- **Verify first:** 1500 = 30 × 10 × 5; 960 = ½ × 30 × 64. Check against the stage's thermal bar so the numbers match.

#### P3-08 · Contour map: ∇U uphill, F = −∇U downhill
**high** · effort M · interactive figure · learn · anchor **L4** (beside)
> The gradient of a scalar function U(x, y) is ∇U = (∂U/∂x, ∂U/∂y): it points uphill,
- **Shows:** Contour map and surface-colour shading of U(x, y) (for example U = mgy tilt, and a bowl ½kx² + ½ky²) with a movable point. At the point: ∇U arrow pointing uphill and perpendicular to the contour, F = −∇U arrow opposite, a velocity arrow, and the readout of dU/dt = ∇U·v with v·(F + ∇U) = 0. A second tab plots K + U versus time staying constant.
- **Interaction:** Drag the point and choose a potential (uniform gravity, spring, a friction-like non-gradient field shown as a failing case); arrows and readouts update.
- **Why here:** L4 introduces the gradient, the chain rule and the whole proof in five sentences, to learners who may meet ∇ here for the first time. The geometric facts (points uphill, perpendicular to contours, length is steepest slope) are spatial and hard to take from words.
- **Purposes:** new-concept, geometry, notation-decoding · **Build with:** figure-kit
- **Existing:** The 'Energy landscape and phase space' stage appears one-dimensional (energy line, potential, phase space); a 2D contour view is missing, and the math-for-physics gradient lesson may be a place to share the component.
- **Text equivalent:** At the chosen point, ∇U points uphill with magnitude equal to the steepest slope, F = −∇U points downhill, and d/dt(½mv² + U) = 0.
- **Verify first:** Read the stage at physics-stages-energy.mjs line ~347 to confirm it is 1D; consider reusing the gradient figure from mp-calc-gradient (math-figures-*).

#### P3-09 · Well versus its spring approximation
**medium** · effort M · plot · learn · anchor **L5** (after)
> A field is conservative only if it is a gradient, and you can test that without finding U:
- **Shows:** A potential U(x) with a minimum at x₀ and a cubic term, drawn with its parabola ½U″(x₀)(x − x₀)². A shaded band shows where the two agree; an energy line shows small amplitude (inside the band) and large amplitude (the cubic term shows). Readout: ω = √(U″(x₀)/m) and the true period.
- **Interaction:** Slider for the oscillation amplitude: the period readout departs from 2π/ω as the energy line climbs out of the parabola band.
- **Why here:** L5 says 'that step holds only while the cubic term is negligible'. The failure boundary is invisible without the curve; the plot also makes 'curvature sets the spring constant' concrete.
- **Purposes:** regime-or-breakdown, graph-reading · **Build with:** figure-kit
- **Existing:** The stage shows equilibria on a landscape, but not the parabola against the actual curve.
- **Text equivalent:** Near the minimum the potential matches a parabola with k = U″(x₀), so ω = √(U″(x₀)/m); at larger amplitude the true curve departs and the period differs.
- **Verify first:** Confirm the stage does not already overlay the harmonic approximation.

#### X-13 · Joule's 1850 falling-weight paddle-wheel calorimeter plate
**medium** · effort L · historical image · textbook · anchor **margin** (beside)
> Joule’s 1850 account used falling weights to drive paddles and measured the resulting rise
- **Shows:** Original 1850 Philosophical Transactions plate of James Prescott Joule's brass paddle-wheel calorimeter driven by two descending lead weights over pulleys, annotated to connect gravitational mgh drop directly to internal thermal energy rise Delta_T.
- **Why here:** While physics-energy already has a du Châtelet strip for kinetic energy v^2, the textbook margin introduces Joule's 1850 paddle wheel to explain where 'missing' mechanical energy goes under drag/friction. Seeing the weights turning the water paddles makes the thermal energy bucket concrete.
- **Purposes:** historical-biographical, real-world-anchor, mechanism · **Build with:** history strip image
- **Existing:** none (existing physEnergyBar shows abstract bar heights for K, U and thermal energy)
- **Text equivalent:** Historical plate from Joule's 1850 paper showing falling weights over pulleys turning a brass paddle wheel inside an insulated water vessel to convert mechanical work into measured heat.
- **Vetted source:** Du Châtelet · Institutions de physique (1740) · digitised copy, Max Planck Institute for the History of Science (ECHO) — https://echo-old.mpiwg-berlin.mpg.de/content/mpiwglib/mpiwg/chatelet_institutions_1740/sources.zpt
- **Verify first:** Check the exact plate in Joule's 1850 Philosophical Transactions paper (Princeton Joseph Henry link already cited in margin) and confirm public-domain reproduction status.

#### P3-10 · Clay imprint depth against drop height (schematic)
**low** · effort S · annotated illustration · both · anchor **history** (beside)
> In her Institutions de physique (1740), Émilie du Châtelet sided with Leibniz.
- **Shows:** A schematic (labelled as a schematic, not a reproduction of the experiment): a ball released from heights h and 4h over a clay bed, the speeds v and 2v on arrival, and imprints whose depths scale as v² (1 : 4), with the mv and mv² readings contrasted.
- **Why here:** The story states the clay imprints but gives no picture; the bench text says doubling speed grows the gap fourfold. A schematic lets the reader see why depth tracks v² rather than v.
- **Purposes:** historical-biographical, scale-or-magnitude · **Build with:** physics-art
- **Existing:** History strip has no image; stage shows the energy gap but not the imprint story.
- **Text equivalent:** Doubling the arrival speed of a ball quadruples the kinetic energy, so the imprint in clay is about four times as deep.
- **Vetted source:** Du Châtelet · Institutions de physique (1740) · digitised copy, Max Planck Institute for the History of Science (ECHO) — https://echo-old.mpiwg-berlin.mpg.de/content/mpiwglib/mpiwg/chatelet_institutions_1740/sources.zpt
- **Verify first:** The strip flags a contested date and attribution (the experiment is 's Gravesande's); the schematic must not claim measured depths or a date. Any facsimile of the apparatus needs a public-domain source; do not use one without checking the ECHO copy's licence.

#### P3-11 · Joule's falling-weights and paddle apparatus
**low** · effort M · historical image · textbook · anchor **margin** (beside)
> Joule’s 1850 account used falling weights to drive paddles and measured the resulting rise in temperature.
- **Shows:** The plate of the paddle-wheel apparatus from the cited 1850 paper, or a clean redraw in the lesson's style: two falling weights over pulleys turning a paddle in a water-filled vessel, with labels 'mgh lost' and 'temperature rise'.
- **Why here:** The margin note names the apparatus and the idea that decreasing mechanical energy has a measurable destination. The picture is the evidence for P3 (drag turns energy into internal energy).
- **Purposes:** historical-biographical, real-world-anchor, mechanism · **Build with:** history strip image
- **Existing:** None. The margin is text with a link only.
- **Text equivalent:** Falling weights turn a paddle in water; the water warms in proportion to the lost potential energy.
- **Vetted source:** Du Châtelet · Institutions de physique (1740) · digitised copy, Max Planck Institute for the History of Science (ECHO) — https://echo-old.mpiwg-berlin.mpg.de/content/mpiwglib/mpiwg/chatelet_institutions_1740/sources.zpt
- **Verify first:** Confirm the plate in the linked PDF is the 1850 plate and that the scan is public domain and can be bundled; if the plate cannot be bundled, redraw it and label it as a redraw.

**Notes on existing visuals**

- *Energy landscape and phase space (stage)* — From the legend and the lesson, the stage seems one-dimensional. L4 and L5 are about U(x, y) and ∇U. I did not open the stage source to confirm. **Suggestion:** Check the stage and, if it is 1D, add the contour view in P3-08 as a second tab or a separate figure.

<details><summary>Sections judged better without a new visual (2)</summary>

- `physics-energy`: The 1.8 m drop and the zero-height shift are short and well served by physEnergyBar with the movable zero; adding a picture would be duplication.
- `physics-energy`: Drag turning mechanical energy into internal energy is the dissipation toggle in physEnergyBar and is drawn as P3-07. The equal-speed worked reveal is a one-line cancelling of m.

</details>

### `physics-impulse` — Use impulse and momentum to reason about a collision

5 spots (1 high) · unit Work, energy, momentum, and impulse · history strip: 1668 and 1687, Christopher Wren, Isaac Newton

#### P3-13 · Velocity line with v_cm and the internal energy
**medium** · effort S · annotated illustration · learn · anchor **L5** (after)
> The centre-of-mass frame moves at v_cm = (m₁v₁ + m₂v₂)/(m₁ + m₂).
- **Shows:** A velocity number line for the latch example: v₁ = +3 m/s (2 kg), v₂ = −3 m/s (1 kg) with v_cm = +1 m/s marked; shifted velocities +2 and −4 relative to it. Underneath, a bar of K = 13.5 J split as ½(m₁ + m₂)v_cm² = 1.5 J (cannot be touched) and ½μ(v₁ − v₂)² = 12 J (can become heat), plus the after-state with both carts at +1 m/s.
- **Why here:** L5 introduces an affine shift of the velocity origin, μ, and a two-part split of kinetic energy in one paragraph. The learner has to see where 1.5 J and 12 J come from; the bar ties them to the 13.5 − 1.5 J of the latching example.
- **Purposes:** multi-representation, worked-example-step · **Build with:** graph data
- **Existing:** The stage's collision map draws the points in velocity and mass-weighted plane but not the centre-of-mass split; physCollision audits P and K totals.
- **Text equivalent:** Both carts at +3 and −3 m/s have v_cm = +1 m/s; of 13.5 J of kinetic energy only 12 J is internal and can be lost, and 1.5 J stays with the centre of mass.
- **Verify first:** Check the stage's 'eigen' tab to avoid duplicating a split bar there.

#### P3-14 · Rocket momentum snapshot: before and after dm
**high** · effort M · two-state predict/reveal · learn · anchor **L6** (beside)
> When mass leaves, apply F = dP/dt to a fixed set of particles: the rocket plus the fuel
- **Shows:** Two frames of the same system boxed as one set of particles. Before: rocket (mass m, velocity v) with a dm patch of fuel inside, momentum mv. After: rocket (m − dm, v + dv) and exhaust (dm, v − u) with u drawn as a velocity relative to the rocket. The two momentum expressions sit beside each frame with the algebra to m dv = u dm highlighted. A label marks that the exhaust velocity is v − u in the ground frame.
- **Why here:** L6 packs the fixed-system trick, the sign of dm, and the relative-velocity subtraction into one paragraph. The hardest step is choosing the system; the box makes it clear that the fuel belongs to the system before and after.
- **Purposes:** mechanism, worked-example-step, notation-decoding · **Build with:** two-state illustration
- **Existing:** Fieldwork 'A sounding rocket's altitude shortfall' uses the result, and the cells check it numerically; no diagram of the system boundary exists.
- **Text equivalent:** Before: one body of mass m at velocity v. After: a rocket of mass m − dm at v + dv and exhaust of mass dm at v − u; equal momentum gives m dv = u dm.
- **Verify first:** Keep sign convention in L6 (dm counted as mass ejected, then m dv = −u dm_rocket) consistent in the drawing.

#### P3-15 · v(t) with and without gravity
**medium** · effort M · plot · learn · anchor **L6** (after)
> With gravity and a burn rate μ, m dv/dt = μu − mg and v(t) = u ln(m₀/(m₀ − μt)) − gt.
- **Shows:** Curves of v(t) for u = 2500 m/s, m₀ = 500 kg, μ = 5 kg/s: the no-gravity ideal u ln(m₀/m) and the gravity-reduced curve, with the gap at t = 20 s shown as 196 m/s and the final 362 m/s marked.
- **Interaction:** Sliders for μ and u; at fixed final mass the no-gravity curve ends at the same speed while the gravity curve falls lower for a slower burn.
- **Why here:** L6 states 'the speed gain depends on the mass ratio, not on how fast the fuel burns', but then adds −gt. The plot separates the two claims and shows why a slow burn pays a gravity penalty.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** Only the cells compute this; there is no drawn curve in the lesson.
- **Text equivalent:** At 20 s the ideal speed is 2500 ln 1.25 ≈ 558 m/s; gravity removes 196 m/s, leaving about 362 m/s.
- **Verify first:** 2500 ln 1.25 = 557.9; the lesson's 362 follows after subtracting 196. Confirm with the cells.

#### P3-12 · Signed area under F(t)
**medium** · effort S · plot · textbook · anchor **P1** (after)
> Momentum is mass times velocity, with units kg·m/s. Impulse is the signed area under a force–time graph,
- **Shows:** A force–time graph with a 3 N leftward force from 0 to 2 s drawn as a rectangle below the axis with −6 N·s labelled, and a second panel with a smooth varying force whose area is shaded and equals the same −6 N·s. Momentum shown as a staircase next to it: Δp = −6 kg·m/s.
- **Why here:** P1 defines impulse as a signed area but draws no graph on the textbook surface. A small plot makes 'signed area' and the sign of the left-pointing force concrete.
- **Purposes:** graph-reading, new-concept · **Build with:** graph data
- **Existing:** The Learn stage 'Impulse and the collision map' draws F(t) for the wall hit; the textbook page has only part.table.
- **Text equivalent:** A constant 3 N force toward the left for 2 s has signed area −6 N·s, so momentum changes by −6 kg·m/s.

#### P3-16 · Wren's collision paper (Royal Society manuscript)
**low** · effort L · historical image · both · anchor **history** (beside)
> On 17 December 1668 Christopher Wren’s paper “The law of nature concerning the collision of bodies”
- **Shows:** An image of the first page of Wren's 'Lex naturae de collisione corporum' from the Royal Society Classified Papers, with a caption giving the shelf mark.
- **Why here:** The strip is about a paper being read and printed; a page image gives the reader the source's look and ties the e = 0 and e = 1 ends to real hands.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Existing:** No image on the history strip.
- **Text equivalent:** First page of Christopher Wren's 1668 paper on the law of nature concerning the collision of bodies.
- **Vetted source:** Wren · Lex naturae de collisione corporum (1668), Royal Society Classified Papers CLP/3i/43 · Science in the Making — https://makingscience.royalsociety.org/items/clp_3i_43/paper-lex-naturae-de-collisione-corporum-the-law-of-nature-concerning-the-collision-of-bodies-by-christopher-wren
- **Verify first:** Royal Society 'Science in the Making' reuse terms must be checked before bundling; confirm the item is public domain and the image downloadable in a bundled-friendly resolution.

**Notes on existing visuals**

- *Impulse and the collision map (stage)* — The stage covers the wall scene thoroughly in Learn, but the textbook surface for this part shows only a table, so P1's 'signed area under a force–time graph' is not drawn there. **Suggestion:** Reuse the stage's F(t) rendering as a static graph for the textbook (P3-12).

<details><summary>Sections judged better without a new visual (3)</summary>

- `physics-impulse`: The stage 'Impulse and the collision map' already steps through stop versus bounce, the area under F(t) and padding, with a prediction; a further figure would duplicate it.
- `physics-impulse`: The mass-weighted-space reflection exists as a stage tab and a simulation; physCollision already audits P and K for the 2 kg and 1 kg carts.
- `physics-impulse`: Equal masses with opposite velocities latching is a one-line result; the physCollision presets cover it.

</details>

### `physics-moments` — Find a perpendicular arm and sign the torque

4 spots (1 high) · unit Torque and static equilibrium

#### P3-18 · Wrench in the lesson's numbers: 40 N, 0.25 m
**medium** · effort S · two-state predict/reveal · learn · anchor **L2** (upgrade existing)
> Predict before reading on. You push on the end of a 0.25 m wrench with 40 N.
- **Shows:** Setup: a wrench of length 0.25 m on a bolt, with three push arrows of 40 N (perpendicular, at 30° to the handle, along the handle), unranked. Reveal: line of action extended for each, the perpendicular from the bolt, and d_⊥ = 0.25 m, 0.125 m, 0 with torques 10, 5, 0 N·m.
- **Why here:** The existing figure uses 20 N, arms of 1 to 3 m and angles of 0°, 30°, 90°, 180°. The lesson text uses a 0.25 m wrench and three directions with a ranking prediction. A figure in the lesson's numbers keeps the picture, equations and numbers consistent.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Existing:** physTorqueLever mode 0 does the geometry but with different values, and has one angle at a time rather than the ranking of three.
- **Text equivalent:** A 40 N push on a 0.25 m wrench gives 10 N·m perpendicular, 5 N·m at 30° to the handle, and 0 along the handle.
- **Verify first:** Alternatively retune the figure's presets rather than drawing a new one.

#### P3-17 · r = (3, 2) m, F = (4, 0) N: whose distance is it?
**high** · effort S · annotated illustration · textbook · anchor **P3** (after)
> For rightward x and upward y, the component rule is τ = rₓFᵧ − rᵧFₓ.
- **Shows:** Axes with the pivot at the origin and the point (3, 2). The 4 N rightward force arrow is drawn from it, its horizontal line of action extended to the left, and a perpendicular dropped from the pivot to the line labelled d_⊥ = 2 m. The wrong distance √13 m along r is drawn as a ghosted line with a cross. A curved clockwise arrow marks τ = (3)(0) − (2)(4) = −8 N·m. Second state for the worked case: F = (4, 2) at (2, 1), force along r through the pivot, d_⊥ = 0 and the terms 2(2) − 1(4) = 0.
- **Why here:** P3 and the worked step switch between a geometric rule and the component rule with signs, and the text itself warns that √13 gives the wrong magnitude. Showing both distances in one picture is the quickest way to prevent that error, and the sign of each term in the formula has a clear spatial reading.
- **Purposes:** notation-decoding, geometry, misconception-repair, worked-example-step · **Build with:** two-state illustration
- **Existing:** physTorqueLever draws forces on a bar along one axis, so r never has a vertical component; it can't show r = (3, 2) with a horizontal force.
- **Text equivalent:** A 4 N rightward force at (3, 2) m acts along a horizontal line 2 m above the pivot, so d_⊥ = 2 m and the torque is −8 N·m, clockwise.

#### X-11 · Archimedes's balance-of-planes geometric proof diagram
**medium** · effort S · historical image · textbook · anchor **margin** (beside)
> In Book I, propositions 6–7 of On the Equilibrium of Planes relate balancing magnitudes
- **Shows:** Clean redrawing (or public-domain Heath 1897 edition diagram) of Archimedes's On the Equilibrium of Planes Book I Proposition 6: splitting two commensurable weights into equal unit weights spread uniformly along a beam so their combined centre coincides with the fulcrum.
- **Why here:** The torque unit has no history strips at all. Archimedes's subdivision diagram shows why weight x distance balances from pure symmetry before cross-product algebra is introduced.
- **Purposes:** historical-biographical, geometry · **Build with:** history strip image
- **Existing:** none (physTorqueLever focuses on tilted wrench force and couples)
- **Text equivalent:** Geometric balance diagram from Archimedes's On the Equilibrium of Planes showing unequal loads balanced at inverse distances from a fulcrum by subdividing both into equal unit weights.
- **Verify first:** Check Thomas Heath's 1897 edition of The Works of Archimedes (public domain) for the exact Book I Proposition 6 diagram and confirm public-domain scan licence.

#### P3-19 · Archimedean balance: weights inverse to distances
**low** · effort S · historical image · textbook · anchor **margin** (beside)
> In Book I, propositions 6–7 of On the Equilibrium of Planes relate balancing magnitudes to inverse distances
- **Shows:** A simple lever with fulcrum, a small weight far from the fulcrum balancing a larger one near it, with W₁d₁ = W₂d₂ written next to the signed-moment form. May use the figure from the cited translation, or a redraw.
- **Why here:** The margin mentions that a smaller load balances a larger one farther away, which is a picture in words. It also links to the signed rule used here.
- **Purposes:** historical-biographical, new-concept · **Build with:** physics-art
- **Text equivalent:** A small weight at a long arm balances a large weight at a short arm when the products of weight and arm are equal.
- **Verify first:** If a figure from the Heath translation page is used, confirm its licence and the exact proposition it illustrates; otherwise draw a new one and do not attribute it to Archimedes.

**Notes on existing visuals**

- *physTorqueLever (mode 0)* — The wrench model has 20 N at arm lengths of 1, 2, 3 m, and the pull is along one axis only, so r never has a y-offset and the r = (3, 2) torque in P3 cannot be shown. The lesson's wrench has 40 N and 0.25 m. **Suggestion:** Add a 2D mode for r = (rₓ, rᵧ) and F = (Fₓ, Fᵧ), or retune the numbers (see P3-17 and P3-18).

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-moments`: P1's angle versus torque prose is definitional; P2's arm geometry is already traced by physTorqueLever, and the checkpoint is served by P3-17.

</details>

### `physics-couple` — Check force balance and moment balance separately

2 spots (1 high) · unit Torque and static equilibrium

#### P3-20 · Three pushes on the ice stick, from above
**medium** · effort M · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. Seen from above, a 1 m stick lies on frictionless ice.
- **Shows:** Setup: three top-view panels (a) 3 N north at each end, (b) 3 N north at the west end and 3 N south at the east end, (c) 6 N north at the middle, with the 1 m stick and arrows. Reveal: for each, ΣF and Στ about the centre (6 N, 0; 0, 3 N·m clockwise; 6 N, 0) and a ghosted stick a moment later showing slide, spin, slide. A 2 × 2 grid ΣF = 0 / ≠ 0 against Στ = 0 / ≠ 0 shows which cell each case lands in.
- **Why here:** L2 asks for a prediction across three cases and L3 explains with sums and torques. The reveal pictures the two kinds of motion (centre acceleration versus spin) that the final sentence says neither condition can replace.
- **Purposes:** predict-then-reveal, misconception-repair, summary-or-recap · **Build with:** figure-kit
- **Existing:** physTorqueLever mode 1 offers similar pair layouts with 10 N and a bar, and the case (c) 'single force at centre' is not exactly the lesson's 6 N push; the lesson's numbers and top view are not used.
- **Text equivalent:** Cases (a) and (c) have net force 6 N north and the centre accelerates; case (b) has zero net force but 3 N·m clockwise torque, so the stick spins in place.
- **Verify first:** Compare against the figure's four configurations; if a retune and a top-view mode would cover it, treat as an upgrade.

#### P3-21 · Move the moment centre: a couple does not care
**high** · effort M · interactive figure · textbook · anchor **P3** (after)
> For a planar static problem you may take moments about any point. Choosing a point on an unknown
- **Shows:** The 8 N up at +1 m and 8 N down at −1 m bar from P1, with a draggable moment centre. A table of the two torques and their sum is updated: at any point the sum stays +16 N·m while the individual terms change. A toggle swaps in a single 8 N force, whose torque changes with the pivot, and a toggle with two equal and opposite forces along one line (the worked case) whose sums are zero at all points.
- **Interaction:** Drag the pivot along or off the bar; the arms, the signed terms and the total update.
- **Why here:** P1 introduces the couple and P3 claims moments can be taken about any point if the net force is zero. Learners rarely believe the second without seeing it; the single-force toggle shows the contrast and why the net force condition matters.
- **Purposes:** interactive-exploration, misconception-repair, multi-representation · **Build with:** figure-kit
- **Existing:** physTorqueLever fixes the pivot at the centre; no moving pivot.
- **Text equivalent:** With 8 N up at +1 m and 8 N down at −1 m the net torque is +16 N·m about any pivot; for a single force it changes with the pivot.
- **Verify first:** Check against the P1 claim that both forces give +8 N·m about the centre.

**Notes on existing visuals**

- *physTorqueLever (mode 1)* — The pair layouts include 'Opposite at centre', which is a couple with zero arm, not the lesson's case (c), a single 6 N push through the centre. Forces are 10 N rather than 3 N and 6 N, and the pivot is fixed at the centre. **Suggestion:** Add presets that match (a), (b), (c) of the lesson and a movable pivot for P3-21.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-couple`: The sums are given in P3-20 and P3-21, which also cover the collinear pair (worked). P2's 'steady sliding body satisfies both conditions' is one sentence, and the 2 × 2 grid in P3-20 absorbs it.

</details>

### `physics-supports` — Solve for two reactions and check another pivot

4 spots (2 high) · unit Torque and static equilibrium

#### X-12 · Real-world bridge deck on two pier bearings with moving truck load
**low** · effort S · real-world photo or schematic · both · anchor **L1** (before)
> A 4 m beam lies horizontally on two vertical supports, one at each end. Its
- **Shows:** Annotated photograph or clean engineering elevation of a simply supported footbridge/girder resting on two pier bearings, with callout arrows showing upward normal reactions L and R, deck self-weight at midspan, and a moving vehicle/load shifting load share toward the nearer pier.
- **Why here:** Bridges and overhanging beams are the archetypal real-world reason support reactions cannot pull downward. Anchoring the 4 m beam lesson in a real girder bearing makes the no-tension lift-off constraint intuitive.
- **Purposes:** real-world-anchor, mechanism · **Build with:** new component
- **Existing:** physBridgeSupports is a schematic interactive board on two pins; a real-world girder/pier-bearing anchor connects the abstraction to civil engineering structures.
- **Text equivalent:** Annotated engineering schematic of a simply supported bridge girder on two pier bearings showing how a moving load shifts upward reaction forces between the left and right supports.
- **Verify first:** If using a photograph rather than an original SVG elevation, verify CC0/public-domain source and attribution for offline bundling.

#### P3-22 · The 4 m beam with its loads and the fraction rule
**high** · effort S · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before writing equations. The load hangs closer to the right end, so the right support
- **Shows:** Setup: a 4 m beam on two end supports with 20 N at 2 m (its weight) and a 40 N hanging at 3 m; the support forces L and R are unknown. Reveal: each weight split by the lever fraction f (10 N and 10 N from the beam, 10 N and 30 N from the load), the sums L = 20 N and R = 40 N as bars from the supports, and the rule 'f of the weight goes to the far-side support' drawn on the beam.
- **Why here:** L1–L2 carry the whole setup and an estimate by fractions, which is an unfamiliar way of reading the problem. The setup picture is necessary: the beam length, the position of the load and the supports are all spoken.
- **Purposes:** predict-then-reveal, mechanism, worked-example-step · **Build with:** two-state illustration
- **Existing:** physBridgeSupports uses a 6 m board with supports at 1 m and 5 m and a 20 N board, so the figure does not draw this 4 m, end-supported beam; this lesson's numbers (60 N, 40 N, 3 m) are not in it.
- **Text equivalent:** A 4 m beam with its 20 N weight at the centre and a 40 N load at 3 m is held by end supports; the supports carry L = 20 N and R = 40 N.
- **Verify first:** Textbook P1 'draw four forces' wants the same drawing, so both surfaces can share it.

#### P3-23 · Pick the pivot: which force drops out
**high** · effort M · interactive figure · textbook · anchor **P2** (inside worked reasoning)
> Take moments about the left support to eliminate L. The other arm lengths are 4, 2 and 3 m.
- **Shows:** The 4 m beam with arms drawn from a selectable pivot (left support, right support, centre) to each force's line of action, each term of the moment equation coloured with its sign (4R, −2(20), −3(40) about the left; −80 + 40 + 40 about the right), and the unknown that vanishes highlighted.
- **Interaction:** Choose the pivot from three buttons; the arms, signed terms and the equation update. The sum is shown as 0 for each pivot.
- **Why here:** P2 and P3 give two pivots and different signs in prose. A learner can lose the sign and arm of each term; a picture ties each term to its arm and shows the check is an independent equation.
- **Purposes:** worked-example-step, interactive-exploration, notation-decoding · **Build with:** figure-kit
- **Existing:** physBridgeSupports' 'second-pivot check' appears as a text readout for a 6 m board and not drawn on the beam.
- **Text equivalent:** About the left support: 4R − 2(20) − 3(40) = 0 gives R = 40 N; about the right support: −80 + 40 + 40 = 0 N·m confirms it.
- **Verify first:** P3 gives 'the left support pushes up 4 m to its left, turning clockwise' (−4 × 20 = −80) and the weights at 2 and 1 m (+40 and +40); keep these exact.

#### P3-24 · Bathroom scales under a plank
**low** · effort S · real-world photo or schematic · textbook · anchor **bridge** (beside)
> support-reactions
- **Shows:** A schematic of a plank resting on two bathroom scales with a load placed along it, labelled with the two scale readings that match the L and R of the beam problem.
- **Why here:** A reaction force is invisible; a pair of scale readings is a home experiment that the learner can measure and check the 40 N and 20 N split against.
- **Purposes:** real-world-anchor · **Build with:** physics-art
- **Existing:** The page has only a bridge link and a Python model note.
- **Text equivalent:** Two scales under the ends of a plank read the support forces L and R and add to the total weight.
- **Verify first:** The bridge id 'support-reactions' is only a name in the packet; read mechanics-bridges.mjs to see what the bridge renders before adding this.

**Notes on existing visuals**

- *physBridgeSupports* — The figure uses a 6 m board with a 20 N weight at 3 m and supports at 1 m and 5 m (outboard overhangs), while the lesson and textbook use a 4 m beam with supports at its ends and a 40 N load at 3 m. The same figure is also placed on physics-balance, where there is no board on supports at all. **Suggestion:** Add a preset or mode with the 4 m end-supported beam (60 N, L = 20, R = 40) for physics-supports, and give physics-balance the seesaw of P3-25 instead of this figure. **Checked (partly right):** Checked against source. The 6 m board with supports at 1 m and 5 m is the lesson's own table case (physics-equilibrium.mjs:218), so the figure is consistent with the table. It differs from the 4 m worked example. A caption naming the table's board would remove the ambiguity.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-supports`: The negative-reaction lift-off case and the load at 1 m are already in physBridgeSupports presets (over left support, outboard tips); the moment-about-right-support checkpoint is covered by P3-23.

</details>

### `physics-balance` — Predict a turn before balancing the beam

1 spots (0 high) · unit Torque and static equilibrium

#### P3-25 · Seesaw: 30 kg at 2.0 m, where does the 40 kg child sit?
**medium** · effort M · two-state predict/reveal · learn · anchor **L2** (upgrade existing)
> Predict before reading on. A seesaw is pivoted at its centre, so its own weight acts through the pivot.
- **Shows:** Setup: a seesaw with a 30 kg child (300 N) at 2.0 m left of the pivot and a draggable 40 kg child (400 N) on the right. Reveal: torque bars +600 and −600 N·m cancelling at d = 1.5 m, and the pivot arrow of 700 N plus the board's weight, then the d = 2.0 m state tipping with a net −200 N·m and the board turning clockwise (right side down).
- **Interaction:** Drag the right child's seat (sliding to 2.0 m); the net torque bar and tilt update, with a separate force-balance readout for the pivot.
- **Why here:** The lesson contains two predictions (position, pivot force) and a result that depends on sign. A picture ties the product of force and arm to the tilt direction and the net-moment sign change to the point where the net crosses zero (textbook P1: a longer arm can reverse the turning without changing the force sum).
- **Purposes:** predict-then-reveal, multi-representation · **Build with:** figure-kit
- **Existing:** physBridgeSupports is attached to this part but draws a board on two supports with no pivot and no tilt; the part.experiment ('Distance of the right load', choices 2, 3, 4) returns a text readout of torques and may include a drawing.
- **Text equivalent:** A 300 N child at 2.0 m is balanced by a 400 N child at 1.5 m; the pivot pushes up 700 N plus the board's weight, and at 2.0 m the net torque is −200 N·m.
- **Verify first:** Check how the experiment in physics-equilibrium.mjs renders; if it already draws the beam, add the tilt and the pivot force only.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-balance`: Arm reversal is folded into P3-25. The negative-weight questions and the 'where can a downward force act' checkpoint are sign reasoning, and P3-25 plus the existing experiment cover it.

</details>

### `physics-rotation` — Describe rotation, and find which part of a rolling wheel is at rest

4 spots (2 high) · unit Rotation, angular momentum and rigid bodies

#### X-05 · Rolling bicycle wheel motion-blur comparison (top 2v, contact patch 0)
**high** · effort L · real-world photo or schematic · both · anchor **L1** (after)
> A wheel of radius 0.30 m rolls along a road with its centre moving at
- **Shows:** Real-world short-exposure photograph (or paired strobe schematic) of a rolling spoked bicycle wheel on a road: spokes at the bottom contact patch appear crisp and sharp (v = 0 m/s), spokes at the axle show moderate blur (v = 6 m/s), and spokes at the top rim are heavily blurred (2v = 12 m/s), annotated with the lesson's R = 0.30 m and omega = 20 rad/s values.
- **Why here:** Learners strongly resist believing the bottom of a moving wheel is momentarily at rest. A real-world spoked-wheel motion-blur photograph provides undeniable visual proof before the vector addition v_centre + omega x r is formalised.
- **Purposes:** real-world-anchor, misconception-repair, new-concept · **Build with:** new component
- **Existing:** physRollingWheel shows schematic velocity arrows on a wheel; a real-world motion-blur photo provides independent physical evidence that the contact patch truly stands still.
- **Text equivalent:** Photograph of a rolling spoked wheel showing sharp, unblurred spokes near the road contact point (0 m/s) and heavily motion-blurred spokes at the top of the rim (twice the centre speed).
- **Verify first:** Source a genuinely clear public-domain or CC0/CC-BY photograph of a rolling spoked wheel showing bottom-sharp/top-blurred spokes (e.g., Wikimedia Commons physics demonstration archive) and verify attribution/licence for offline bundling.

#### P4-03 · Trace of a rim point: the cycloid
**low** · effort M · animation · learn · anchor **L2** (after)
> The centre moves at 6 m/s. The wheel also spins, and if it does not slip
- **Shows:** The path of a painted rim point of the R = 0.30 m wheel as it rolls: arches with cusps where the point touches the road and is at rest, speed colour-coded from 0 m/s at the cusp to 12 m/s at the crest. Stepped frames as a fallback.
- **Interaction:** Scrub the roll distance; speed readout for the marked point.
- **Why here:** Seeing the marked point stop at every contact makes 'momentarily at rest' concrete and links it to the 0 and 12 m/s values in L2.
- **Purposes:** mechanism, real-world-anchor · **Build with:** figure-kit
- **Existing:** Partly overlaps P4-01; choose one for the Learn side if clutter is a concern.
- **Text equivalent:** A rim point traces arches that touch the road at cusps where its speed is 0 and peaks at 12 m/s at the top of each arch.
- **Verify first:** Stepped fallback needed for reduced motion.

#### P4-02 · ω × r on a turning wheel
**medium** · effort S · annotated illustration · textbook · anchor **P2** (after)
> Rotation has a direction as well as a size. Treat ω as a vector along the axis
- **Shows:** A disc in the xy plane with ω along +z by the right-hand rule (curled fingers), a point at r = (x, y, 0), and v = ω(−y, x, 0) drawn tangent, with the components −ωy and ωx labelled on a small right triangle similar to the one formed by x and y.
- **Why here:** The text says this is the first use of the cross product as a tool; the component formula is hard to trust without seeing that (−y, x) is r rotated by 90 degrees.
- **Purposes:** geometry, notation-decoding · **Build with:** physics-art
- **Text equivalent:** For ω along +z, a point at (x, y) moves with velocity ω(−y, x), a quarter turn from its position vector.

#### P4-01 · Rolling as pure rotation about the contact point
**high** · effort M · static diagram · textbook · anchor **P3** (after)
> For rolling, add the translation of the centre. Every point has velocity v_centre + ω × r_from_centre.
- **Shows:** A wheel of R = 0.30 m, v_centre = 6 m/s, ω = 20 rad/s. Two panels: (a) translation 6 m/s plus spin 6 m/s at bottom, side, top points adding to 0, 6√2, 12 m/s; (b) the same velocities as arrows drawn perpendicular to the line from each rim point to the contact point C, lengths proportional to distance from C (top at 2R gives 12 m/s). Contact point C marked as the instantaneous axis with a dashed line to several points.
- **Why here:** P3 asserts the instantaneous axis sits at the contact patch and every point moves perpendicular to its line to C at a speed proportional to distance. This is the hardest sentence in the part and has no drawing; physRollingWheel only compares top, centre and contact speeds.
- **Purposes:** new-concept, geometry, multi-representation · **Build with:** figure-kit
- **Existing:** physRollingWheel shows three point speeds and the skid case, not the velocity field about C.
- **Text equivalent:** Each point on the wheel moves perpendicular to its line to the contact point at speed 20 rad/s times its distance from it: 0 m/s at the contact point, 6 m/s at the centre, 12 m/s at the top.

**Notes on existing visuals**

- *physRollingWheel* — Compares top, centre and contact speeds and the skid case; the text then claims the velocity field about the contact point, which it does not draw. **Suggestion:** Add a toggle for velocity arrows perpendicular to the line to C (P4-01).

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-rotation`: Arc-length margin note and checkpoint are covered by the rolling-wheel figure.

</details>

### `physics-inertia` — Build the moment of inertia from an integral

3 spots (1 high) · unit Rotation, angular momentum and rigid bodies

#### P4-04 · Slice the rod and add up (M/n)x²
**high** · effort M · interactive figure · learn · anchor **L2** (beside)
> Cut a rod of mass M and length L into n slices. Each slice has mass M/n
- **Shows:** The 3 kg, 1.2 m rod cut into n slices, with a toggle for axis at centre or end. Under each slice a bar with height (M/n)x², stacked running total, and a readout converging to 0.36 kg·m² (centre) and 1.44 kg·m² (end). The bars for the end axis are visibly taller and four times the total area.
- **Interaction:** Slider n from 2 to 200 and an axis selector; readouts show the sum and the exact value.
- **Why here:** L2 and L3 describe a Riemann sum and 'mass far from the axis counts as the square of its distance' entirely in words. The sum becoming an integral is the lesson's core step.
- **Purposes:** mechanism, multi-representation, interactive-exploration · **Build with:** figure-kit
- **Existing:** physRodAxis moves the axis and shows α; it does not build I from slices.
- **Text equivalent:** With n slices the sum of (M/n)x² approaches 0.36 kg·m² about the centre and 1.44 kg·m² about one end.

#### P4-05 · Parallel-axis as a stacked bar
**medium** · effort S · static diagram · textbook · anchor **P2** (after)
> The parallel-axis theorem relates two parallel axes. If the axis through the centre of mass
- **Shows:** Rod with centre axis and end axis, distance d = 0.6 m marked. Beside it a stacked bar: I_cm = 0.36 plus Md² = 1.08 giving 1.44 kg·m². A second row shows ML²/12 + ML²/4 = ML²/3.
- **Why here:** Anchors the worked check (0.36 + 3(0.6)² = 1.44) and the claim that the centre of mass gives the smallest I.
- **Purposes:** worked-example-step, notation-decoding · **Build with:** two-state illustration
- **Text equivalent:** I about the end, 1.44 kg·m², equals I_cm 0.36 plus M d² = 3 × 0.6² = 1.08.

#### P4-06 · Solid versus hollow cylinder cross-sections
**low** · effort S · small multiples · textbook · anchor **P3** (after)
> The moment of inertia plays the role of mass in rotation. The same torque produces
- **Shows:** Cross-sections of a solid disc and a hoop of equal M and R with mass shaded by distance, and I = ½MR² versus MR² beside each.
- **Why here:** Prepares the ramp race in the next part and shows what 'spread far from the axis' means for two real shapes.
- **Purposes:** comparison, scale-or-magnitude · **Build with:** physics-art
- **Text equivalent:** A hoop has I = MR², twice the ½MR² of a solid disc of the same mass and radius.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-inertia`: Numerical recall; P4-05 covers the arithmetic.

</details>

### `physics-angular-momentum` — Apply torque and angular momentum to spin and roll

2 spots (1 high) · unit Rotation, angular momentum and rigid bodies

#### P4-08 · L = r × p and τ = r × F geometry
**medium** · effort S · static diagram · textbook · anchor **P1** (before)
> For a point mass, angular momentum about a point is L = r × p.
- **Shows:** A particle at r from a point O with p and F, the cross-product arrow out of the plane by the right-hand rule, and a small second panel with fixed-axis L = Iω along the axis.
- **Why here:** The vector form is introduced in one line before reducing to the fixed axis; direction of L and τ cannot be read from the symbols.
- **Purposes:** geometry, notation-decoding · **Build with:** physics-art
- **Text equivalent:** L = r × p points perpendicular to the plane of r and p, by the right-hand rule.

#### P4-07 · Ramp race: where the energy goes
**high** · effort M · small multiples · both · anchor **P3** (after)
> For rolling without slipping the total kinetic energy is ½Mv² + ½Iω², and ω = v/R.
- **Shows:** Three ramps (block k=0, disc k=1/2, hoop k=1) from h = 1.2 m, g = 10. Each bottom state shows a bar of mgh split into ½Mv² and ½Iω², with speeds 4.9, 4.0, 3.5 m/s and finishing order. Setup frame hides the bars until the learner predicts.
- **Interaction:** Optional select for k, reveal button; readout of v = √(2gh/(1+k)).
- **Why here:** L3 and P3 state the energy sharing in words; the worked answer lists three speeds. One picture ties k, energy split and finishing order together.
- **Purposes:** multi-representation, summary-or-recap, predict-then-reveal · **Build with:** figure-kit
- **Existing:** None on this part; physSkaterSpin covers only the skater.
- **Text equivalent:** From 1.2 m the block reaches 4.9 m/s, the disc 4.0 m/s and the hoop 3.5 m/s, because the hoop puts half its energy into spin.
- **Verify first:** Verify block speed √24 ≈ 4.9 against lesson numbers.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-angular-momentum`: physSkaterSpin already compares ω, L and kinetic energy; P2 is a statement with nothing to see.

</details>

### `physics-spin-axes` — Use the inertia tensor to find when angular momentum and spin disagree

5 spots (1 high) · unit Rotation, angular momentum and rigid bodies

#### P4-10 · Principal axes in the xy plane
**medium** · effort M · static diagram · textbook · anchor **P1** (after)
> For a rotating rigid body the angular momentum is L = Iω, where I is the inertia tensor
- **Shows:** The lesson's I block in the xy plane: eigen-directions (1,1,0) with 6 kg·m² and (1,−1,0) with 10 kg·m², z with 4; arrows for ω = (1,0,0) and L = (8,−2,0) with the 14° tilt, and an inertia ellipse whose axes follow the eigenvectors.
- **Why here:** Connects eigenvectors to a drawn body-fixed frame, showing why L tilts away from ω toward the larger moment.
- **Purposes:** geometry, notation-decoding · **Build with:** figure-kit
- **Existing:** physTensorSpin lets the learner choose ω; this adds the principal-axis frame and ellipse.
- **Text equivalent:** For ω along x, L = (8, −2, 0) tilts 14° from ω; ω along (1,1,0) gives L = 6ω.
- **Verify first:** Eigenvalue 10 along (1,−1,0) is my calculation, check it.

#### X-06 · Car-wheel dynamic balancing and tennis-racket middle-axis flip
**medium** · effort M · real-world photo or schematic · both · anchor **P2** (after)
> In the basis of principal axes the tensor is diagonal, so L = (I₁ω₁, I₂ω₂,
- **Shows:** Two side-by-side real-world panels directly matching P2 and P3: (left) a car wheel rim with small lead/zinc clip-on weights on opposite faces illustrating how correcting off-diagonal inertia products aligns the spin axis with a principal axis; (right) a three-axis labelled tennis racket (smallest I1 along handle, middle I2 across face plane, largest I3 perpendicular to face) showing the half-twist flip when tossed about the middle axis.
- **Why here:** Inertia tensors can feel purely algebraic. Grounding off-diagonal products of inertia in car-wheel wobble and the middle-axis instability in a tennis racket tossed in the hand makes symmetric eigenvectors immediately physical.
- **Purposes:** real-world-anchor, mechanism, new-concept · **Build with:** new component
- **Existing:** physTensorSpin plots abstract 2D arrows for L and omega; it does not show real-world dynamic wheel balance or the 3D tennis-racket flip.
- **Text equivalent:** Two-panel real-world diagram showing clip-on wheel balancing weights correcting off-diagonal inertia products on a car rim, and a tennis racket labelled with its three principal axes showing why spin about the intermediate axis flips.
- **Verify first:** Confirm whether clean original annotated SVG illustrations suffice offline (avoiding photo licensing) or if public-domain NASA/ISS wingnut T-handle (Dzhanibekov effect) frames are worth citing separately; do not mention Dzhanibekov unless verified.

#### P4-09 · Tennis-racket flip: three axes compared
**high** · effort L · simulation · both · anchor **P3** (after)
> With no external torque L is fixed in space, but in the body’s own frame it obeys Euler’s equations
- **Shows:** A box with distinct principal moments I₁ < I₂ < I₃, spun almost about each axis. Three small multiples plot ω components against time: smallest and largest stay near the start, the middle one grows exponentially and flips. Labels mark I₁, I₂, I₃.
- **Interaction:** Choose the axis and a tiny initial tilt; run or step.
- **Why here:** P3 and M2 state the stability result and the racket example, but a learner cannot see the linearised growth in the text. This is the part's payoff.
- **Purposes:** mechanism, regime-or-breakdown, interactive-exploration · **Build with:** simulation
- **Existing:** physTensorSpin only shows L versus ω at one instant; the margin mentions a free-spin run but I could not see one on the part.
- **Text equivalent:** Spin near the largest or smallest axis stays steady; spin near the middle axis grows a perturbation and flips.
- **Verify first:** Check whether physics-sims.mjs already has a free-spin run for this part.

#### P4-11 · Euler's treatise title page
**low** · effort L · historical image · textbook · anchor **margin** (beside)
> Leonhard Euler published the equations for the rotation of a free rigid body
- **Shows:** Public-domain page image of E289 from the Euler Archive with a caption.
- **Why here:** Margin cites a printed 1765 work that a learner can see.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Text equivalent:** Title page of Euler's Theoria motus corporum solidorum seu rigidorum (1765).
- **Verify first:** Confirm scan licence and that the page is a bundled public-domain image.

#### X-07 · Euler's 1765 Theoria motus corporum solidorum plate
**low** · effort L · historical image · textbook · anchor **margin** (beside)
> Leonhard Euler published the equations for the rotation of a free rigid body in his
- **Shows:** Facsimile page or geometric plate from Leonhard Euler's 1765 treatise Theoria motus corporum solidorum seu rigidorum (E289) illustrating a rigid body's principal axes of inertia.
- **Why here:** This part has no history strip, and the margin cites Euler's 1765 treatise directly. Showing an original plate connects modern matrix diagonalisation to Euler's geometric discovery of principal axes.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Text equivalent:** Historical plate from Leonhard Euler's 1765 treatise on rigid body motion showing body-fixed axes of a rotating solid.
- **Verify first:** Inspect Euler Archive E289 (already cited in margin) for a clean public-domain plate showing principal axes or free-body rotation; confirm exact plate number and public-domain scan terms.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-spin-axes`: physTensorSpin and P4-10 cover it.

</details>

## Wave mechanics

### `physics-repeat-motion` — Measure a full cycle at one location

2 spots (0 high) · unit Oscillations and travelling waves · history strip: 1602 and 1638, Galileo Galilei

#### P4-12 · Count intervals, not passes
**medium** · effort S · static diagram · learn · anchor **L3** (inside worked reasoning)
> One swing lasts about 1.5 s. An error of a few tenths of a second
- **Shows:** A timeline with pass markers; first pass labelled 0 (not 1), twenty intervals up to 30.0 s, with a wrong count of 21 passes crossed out. Same-direction passes highlighted, opposite-direction ones faint. Side bar: a 0.2 s error is 13% of one 1.5 s swing and 0.7% of 30 s.
- **Why here:** L3 names the off-by-one error and the 'same direction' rule in text; a timeline fixes both.
- **Purposes:** worked-example-step, misconception-repair · **Build with:** two-state illustration
- **Existing:** Stage and physHarmonicOsc do not show a stopwatch count.
- **Text equivalent:** Twenty full cycles span 30.0 s from a start counted as zero, so T = 1.50 s.

#### P4-13 · Mark direction on the equilibrium crossings
**low** · effort S · plot · textbook · anchor **P2** (upgrade existing)
> The period T is seconds per cycle. Frequency f is cycles per second, measured in hertz.
- **Shows:** On the existing spring cart trace, mark equivalent peaks 1, 5, 9 s with brackets of 4 s and tag equilibrium crossings with up or down arrows so rightward ones pair up at one period.
- **Why here:** P2 and the checkpoint rely on direction at crossings, which the plain trace does not mark.
- **Purposes:** graph-reading · **Build with:** graph data
- **Existing:** Extends part.graph rather than adding a figure.
- **Text equivalent:** Peaks at 1, 5 and 9 s give two 4 s intervals, so f = 0.25 Hz.

**Notes on existing visuals**

- *stage 'A rotation seen edge-on'* — Its title and phasor steps use complex exponentials, while the lesson is about stopwatch timing and counting intervals. A first-time learner may find it ahead of the text. **Suggestion:** Consider opening on the trace tab and adding the stopwatch count (P4-12).
- *history strip Galileo* — The bench note refers to a phasor slider that the part's stage must actually offer. **Suggestion:** Check the amplitude slider exists on the stage.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-repeat-motion`: The stage has an explicit predict step for the 2 s and 3 s readings, and physHarmonicOsc plus the existing graph cover amplitude.

</details>

### `physics-spring-motion` — Explain why an ideal spring oscillates

2 spots (1 high) · unit Oscillations and travelling waves · history strip: 1676 and 1678, Robert Hooke

#### P4-15 · Sign-convention check on the scene
**low** · effort S · annotated illustration · learn · anchor **L1** (upgrade existing)
> Draw the spring force when the cart is on each side of equilibrium.
- **Shows:** Cart at x = −0.10 m, 0, +0.10 m with F arrows hidden until the learner commits, then +5 N, 0, −5 N for k = 50 N/m, with +x marked to the right.
- **Why here:** The instruction is 'draw it'. A commit-then-reveal on the stage scene tab would make it an act.
- **Purposes:** geometry, predict-then-reveal · **Build with:** physics-stage
- **Existing:** The stage scene tab likely draws force; I only checked its step text, not the drawing.
- **Text equivalent:** Force on the cart is −kx: 5 N left at +0.10 m, 5 N right at −0.10 m.
- **Verify first:** Open physics-stages-oscillations.mjs scene tab to see what is drawn.

#### P4-14 · Resonance curve with a damping slider
**high** · effort M · interactive figure · both · anchor **P3** (after)
> Damping transfers mechanical energy elsewhere and reduces the amplitude. A repeated external drive
- **Shows:** Steady amplitude versus drive frequency for the 0.50 kg, 50 N/m cart (natural frequency 10 rad/s, ≈1.6 Hz), with a peak near the natural frequency. Damping changes the peak height and width, and a dashed marker shows the undamped T ≈ 0.63 s.
- **Interaction:** Sliders for damping and drive frequency with a readout of response amplitude.
- **Why here:** P3 asserts that a drive near natural frequency responds 'much more strongly' with no picture; thresholds like this are learned by dragging.
- **Purposes:** interactive-exploration, graph-reading, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** Stage and sim cover phase flow and non-Hooke; neither shows resonance.
- **Text equivalent:** With weak damping the response peaks near the natural frequency 10 rad/s and falls off sharply on either side.
- **Verify first:** Confirm resonance is not covered by the next unit before duplicating.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-spring-motion`: physHarmonicOsc already doubles the amplitude and steps quarter cycles, and the stage and sim add phase flow and non-Hooke behaviour. Hooke history strip: image is low value and unverified.

</details>

### `physics-wave-travel` — Follow a travelling pattern past a fixed marker

4 spots (1 high) · unit Oscillations and travelling waves · history strip: 1747 to 1759, Jean d’Alembert, Leonhard Euler, Daniel Bernoulli, Joseph-Louis Lagrange

#### P4-16 · Light string meets heavy string
**high** · effort S · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. A light string is tied to a heavier string under
- **Shows:** Setup: a light string joined to a heavier one at a knot, with the 5 Hz source. Reveal: crests with spacing 4 m (20 m/s) then 2 m (10 m/s); a fixed marker either side bobbing at 5 Hz; three labels for f, v, λ with changed ones highlighted.
- **Why here:** The learner is asked which of f, v and λ change, and L3 names the wrong belief that f changes. The reveal makes the bunching of crests visible.
- **Purposes:** predict-then-reveal, misconception-repair, multi-representation · **Build with:** two-state illustration
- **Existing:** physWaveMedium varies tension and density in one medium; it does not cross a boundary.
- **Text equivalent:** At the knot f stays 5 Hz; speed falls from 20 to 10 m/s and wavelength from 4 m to 2 m.

#### P4-17 · Transverse versus longitudinal motion of a marker
**medium** · effort S · comparison · textbook · anchor **P1** (after)
> On an ideal taut string a transverse pulse travels along x while the displacement
- **Shows:** Two strips with a marked particle and a pulse moving right: on the string the marker moves up and down; in air the marker moves back and forth along x. Crest paths and marker paths in contrasting styles.
- **Why here:** P1 introduces both cases and the claim that the pattern passes the marker; side-by-side motion arrows make the difference concrete.
- **Purposes:** misconception-repair, new-concept · **Build with:** physics-art
- **Existing:** The stage and investigation show only the transverse case.
- **Text equivalent:** On a string a marker moves perpendicular to the wave direction, in air it moves along it.

#### P4-18 · Why x − vt: sliding a shape right
**medium** · effort S · static diagram · textbook · anchor **P3** (after)
> For a wave moving right at constant speed v, the earlier shape g at x − vt
- **Shows:** Ghost g(x) at t = 0 and the shifted curve at t, with one feature tracked from x₀ to x₀+vt and the dashed relation x − vt = x₀. Uses the 2 m/s pulse from the investigation, crest from 4 m to 5.5 m at 0.75 s.
- **Why here:** The sign of x − vt is a typical confusion and the text proves it algebraically only.
- **Purposes:** notation-decoding, geometry · **Build with:** graph data
- **Existing:** The investigation shows crest positions but not the formula or shift.
- **Text equivalent:** At 0.75 s the pulse is the original shape moved 1.5 m right, so y(x, t) = g(x − 2t).

#### P4-19 · Lagrange's bead string
**low** · effort L · historical image · textbook · anchor **history** (beside)
> In 1747 d’Alembert wrote the vibrating string as a partial differential equation
- **Shows:** Reproduction of a diagram or page from the 1759 memoir if one exists.
- **Why here:** The strip is text only, though the stage already shows beads.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Existing:** Stage 'From coupled beads to a wave' covers the idea itself.
- **Text equivalent:** Page from Lagrange's 1759 memoir on the propagation of sound.
- **Vetted source:** Lagrange · “Recherches sur la nature et la propagation du son”, Miscellanea Taurinensia I (1759), reprinted in Œuvres de Lagrange, ed. Serret, vol. 1 (Paris, 1867), BnF catalogue record — https://catalogue.bnf.fr/ark:/12148/cb41682102r
- **Verify first:** I cannot confirm that the memoir contains a bead figure or a free scan.

**Notes on existing visuals**

- *investigation graphs* — Pairing snapshot and sensor record is exactly what L1 asks and works well. **Suggestion:** Reuse its style for the g(x − vt) figure (P4-18).

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-wave-travel`: physWaveMedium already varies frequency with fixed speed.

</details>

### `physics-shm-ode` — Solve x″ = −ω²x and read the motion from two starting numbers

3 spots (2 high) · unit Oscillators: springs, damping, driving and the pendulum

#### P5-01 · Two starting numbers fix the whole cosine
**high** · effort M · annotated illustration · learn · anchor **L2** (beside)
> Newton’s second law gives m x″ = −kx, so x″ = −(k/m)x = −400x.
- **Shows:** Block-on-spring sketch at x = 0.02 m with a velocity arrow of 0.3 m/s, linked to an x(t) curve. The two pieces a cos 20t (a = 0.02, dashed) and b sin 20t (b = 0.015, dashed) sit under their sum, whose peak is marked A = 0.025 m. A small right triangle with legs 0.02 and 0.015 and hypotenuse 0.025 shows A = √(a² + b²). The first-turning-point time is marked and the slope at t = 0 is drawn as a tangent equal to 0.3 m/s.
- **Interaction:** Two sliders for x(0) and x′(0). The two component curves, their sum, the triangle and the readouts of a, b, A and φ all update. A reset button restores 0.02 m and 0.3 m/s.
- **Why here:** L2 states that the amplitude is 0.025 m and not 0.02 m, and L1 asks the learner to predict the largest displacement. Existing physSpringPeriod only varies amplitude from rest, so the push (the v0 term that makes A bigger than x0) is never seen. The triangle is the key picture: x0 and v0/ω are orthogonal components. Build it as a reveal after the L1 prediction.
- **Purposes:** multi-representation, worked-example-step · **Build with:** figure-kit
- **Existing:** physSpringPeriod shows an x(t) curve for released-from-rest starts at 1, 2, 4 cm. It has no velocity input and no decomposition into cosine and sine parts.
- **Text equivalent:** With x(0) = 0.02 m and x′(0) = 0.3 m/s, a = 0.02 and b = 0.015, so the amplitude is 0.025 m and the period 0.314 s.

#### P5-02 · Phase portrait circle with energy bars
**high** · effort M · plot · textbook · anchor **P2** (after)
> Energy gives a check that needs no trigonometry. The total energy ½mv² + ½kx² is constant
- **Shows:** The (x, v/ω₀) plane with axes in metres, ω₀ = 20 rad/s. A circle of radius A = 0.025 m. The start point (0.02, 0.015) is marked, and so are the turning points (±0.025, 0). An arrow shows clockwise travel at ω₀. Beside the circle, a stacked bar for ½mv² = 0.0225 J and ½kx² = 0.04 J, summing to 0.0625 J. Phase angle φ and the full revolution = one period of 0.314 s are labelled.
- **Interaction:** Optional: drag the point round the circle, and the energy bars and an x(t) cursor move together.
- **Why here:** P2 claims the phase portrait is a circle and that one trip is one period, but nothing is drawn, and the textbook has no figure for this part. The same picture explains why A and φ in P1 are polar coordinates of the start point, and prepares the damped spiral and the pendulum separatrix.
- **Purposes:** graph-reading, multi-representation · **Build with:** figure-kit
- **Existing:** physSpringPeriod is placed on the Learn lesson only and has no phase plane. No textbook graph on this part.
- **Text equivalent:** The motion traces a circle of radius 0.025 m in the (x, v/ω₀) plane; at the start point the kinetic energy is 0.0225 J and the spring energy 0.04 J, together 0.0625 J.
- **Verify first:** Check that the plane uses v/ω₀ so that the curve is a circle, and that the axis label says so.

#### P5-03 · Hooke's anagram and the 1678 text
**low** · effort L · historical image · textbook · anchor **margin** (beside)
> Robert Hooke announced in 1676 the law that the force of a spring is proportional to its extension
- **Shows:** A public-domain scan of the title or relevant page of De Potentia Restitutiva (1678), or of the ceiiinosssttuv anagram as printed in Hooke's 1676 work, with a caption transcribing it as 'ut tensio, sic vis'.
- **Why here:** The margin note mentions a coded anagram that the learner would otherwise never see. Showing the real page is a small, real-world anchor for a lesson that is otherwise abstract.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Existing:** None. The history strip has no images.
- **Text equivalent:** Facsimile of Hooke's coded statement of the spring law, which reads 'ut tensio, sic vis' when unscrambled.
- **Verify first:** Find a public-domain scan (Wikimedia Commons or a library digitisation) and confirm the licence and which work printed the anagram. Do not rely on the packet for the letters of the anagram or its date.

**Notes on existing visuals**

- *physSpringPeriod* — Figure is placed on the Learn lesson only, shows a displacement curve with an amplitude label and no block, no velocity input and no phase plane. The textbook part has no graph at all. **Suggestion:** Add the phase-plane figure to the textbook (P5-02) and a velocity control or the a, b triangle (P5-01) to the Learn figure.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-shm-ode`: The existing physSpringPeriod already makes the amplitude independence visible and the prediction/checkpoint reinforces it. Another picture would duplicate it.

</details>

### `physics-damped-motion` — Find the damping that settles a system fastest

5 spots (1 high) · unit Oscillators: springs, damping, driving and the pendulum

#### P5-05 · The setup: mass, spring and a damper dial
**medium** · effort S · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. Choose a damper with c = 4, 10, 20 or 50 kg/s.
- **Shows:** Setup state: a 2 kg block on a 50 N/m spring with a piston-and-cylinder damper whose c is labelled for the four options, the block shown displaced 1 m and a faint ±1 cm band. Reveal state: four x(t) curves from the same start with the settle time of each, and the fastest one highlighted.
- **Interaction:** The learner selects two dampers they think are close in time before the reveal.
- **Why here:** L1–L2 ask for a prediction, yet the damper itself has never been drawn, and a damper (force ∝ velocity) is a new object for many learners. A setup picture with the damper force arrow −cx′ beside the spring force −kx anchors L3.
- **Purposes:** predict-then-reveal, new-concept · **Build with:** two-state illustration
- **Existing:** physDampingRegimes shows the answer curves, which would spoil the prediction if placed before it. This two-state version separates setup from reveal.
- **Text equivalent:** A 2 kg block on a 50 N/m spring and a damper is displaced 1 m; the reveal shows that c = 20 kg/s enters the 1 cm band first at 1.33 s.

#### P5-04 · Add the 1 cm band, a tolerance strip and the root plane to the damper figure
**high** · effort M · interactive figure · learn · anchor **L4** (upgrade existing)
> At c = 20 the polynomial becomes (r + 5)². Release from rest gives x = (1 + 5t) exp(−5t) in metres.
- **Shows:** The existing four-curve picture gains a shaded ±1 cm band about equilibrium, and the settle time of each curve is marked where it enters the band for good (4.59, 1.33, 4.46 s etc.). Beside it a small complex r-plane shows the two roots for the chosen c: complex pair at −1 ± 4.90i for c = 4, a double root at −5 for c = 20, and real roots about −1.04 and −23.96 for c = 50. Root motion along a path as c increases is drawn faintly.
- **Interaction:** Damping select (or slider from 2 to 60 kg/s) moves the root dots and redraws the curve. A toggle shows all four curves at once.
- **Why here:** L1 defines the target as staying within 1 cm, and L4/L5 quote settle times, but the lesson's one picture is only a curve and a time label. The learner has to hold 'roots → regime → settle time' in the head. The root plane makes the surprising 'c = 50 is slow because one root creeps toward 0' visible and answers the L2 prediction about which two dampers take about the same time.
- **Purposes:** graph-reading, multi-representation, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** physDampingRegimes already draws the curve and the settle-time marker, and the maths lab panel handles initial velocity. It has no band and no root plane; this upgrades it.
- **Text equivalent:** For c = 20 kg/s the double root is −5 s⁻¹ and the mass stays within 1 cm after 1.33 s, the earliest of the four dampers.
- **Verify first:** Roots for c = 50 follow from r² + 25r + 25 = 0 (about −1.04 and −23.96); confirm before labelling.

#### P5-06 · Regime map: root positions and the matching curve
**medium** · effort S · small multiples · textbook · anchor **P1** (after)
> Try x = e^(rt) in x″ + 2γx′ + ω₀²x = 0, where γ = c/(2m) and ω₀² = k/m.
- **Shows:** Three panels in a row (underdamped, critical, overdamped), each with the r-plane (roots marked) above and the matching x(t) curve below. The first panel shows the envelope ±e^(−γt) dashed with ω_d labelled, the second shows (a + bt)e^(−γt), the third two decaying exponentials. Uses γ and ω₀ with the part's own case c = 4 (γ = 1, ω₀ = 5).
- **Why here:** P1 states three cases in a dense sentence. A classification chart ties each formula to a root position and curve shape, and reuses the same r-plane picture as P5-04 so the Learn and textbook surfaces agree.
- **Purposes:** summary-or-recap, notation-decoding · **Build with:** graph data
- **Existing:** No textbook figure on this part. physDampingRegimes is Learn-only and shows curves without roots.
- **Text equivalent:** Complex roots give a decaying oscillation, a double root gives the fastest non-oscillating return, and two real roots give two decaying exponentials.

#### P5-07 · Counting cycles under the envelope
**low** · effort M · annotated illustration · textbook · anchor **P2** (after)
> For light damping, Q = ω₀/(2γ) = mω₀/c is large. The amplitude envelope falls to 1/e after 1/γ seconds.
- **Shows:** A lightly damped curve (for example Q = 10) with the exponential envelope, the 1/e level marked at t = 1/γ, the count of cycles up to that point (Q/π ≈ 3.2 for Q = 10) and the exp(−π) level at about Q cycles. A second curve at Q = 2.5 (the worked case) shows that the estimates fail when ω_d is not close to ω₀.
- **Interaction:** Optional Q slider with readout of cycles to 1/e.
- **Why here:** P2 gives three quantitative statements about an envelope that is not drawn. The picture makes 'Q cycles' countable and shows where the approximation stops being valid.
- **Purposes:** graph-reading, scale-or-magnitude · **Build with:** figure-kit
- **Text equivalent:** For Q = 10 the envelope falls to 1/e after about 3.2 cycles and to e^(−π) after about 10 cycles.

#### P5-08 · Mass-spring-damper beside series RLC
**low** · effort S · comparison · textbook · anchor **P3** (after)
> For the energy picture, the damper removes energy at the rate c·v², so E decays
- **Shows:** Two schematics side by side: a mass-spring-damper and a series RLC loop, with correspondence lines m↔L, c↔R, k↔1/C, x↔charge q. Underneath, the same decaying curve is labelled twice.
- **Why here:** P3 names the electrical analogy in a sentence. A side-by-side mapping makes it usable later in the electromagnetism and AC chapters.
- **Purposes:** transfer-bridge · **Build with:** static diagram
- **Text equivalent:** The mass, damper and spring correspond to the inductor, resistor and capacitor of a series RLC circuit with the same equation.
- **Verify first:** Confirm the later circuit chapters use the same symbol mapping (q as the coordinate) before fixing labels.

**Notes on existing visuals**

- *physDampingRegimes* — Draws one curve at a time from a select and marks only the settle time; the 1 cm band named in L1 is not drawn, and the roots are not shown. **Suggestion:** Draw the band and show all four curves optionally; add the root plane (P5-04).

### `physics-driven-resonance` — Predict how a driven oscillator responds near resonance

5 spots (2 high) · unit Oscillators: springs, damping, driving and the pendulum

#### P5-09 · Resonance curve with a live time trace and a damping slider
**high** · effort M · interactive figure · learn · anchor **L2** (upgrade existing)
> The response is far from proportional to the drive frequency. At 5 rad/s the amplitude is 1.3 cm
- **Shows:** Above: the A(ω) curve at c = 2 kg/s with the three predicted points 5, 10, 15 rad/s (1.3, 5.0, 0.8 cm). Below: x(t) and the force F(t) over about 4 s, with the transient decaying so that only motion at ω remains. The phase lag appears as a visible shift between the two traces. An extra slider for c shows the peak getting taller and narrower.
- **Interaction:** Drive frequency (choice or slider) and damping c (1, 2, 4 kg/s). The curve cursor, the time traces, and the amplitude and lag readouts change together.
- **Why here:** L2 makes two claims that a static curve cannot show: after a few seconds the mass moves only at the driver's frequency, and the lag is 90° at ω₀. L3 says that damping decides the height and width of the peak, which the current figure has no control for.
- **Purposes:** interactive-exploration, multi-representation, graph-reading · **Build with:** figure-kit
- **Existing:** physResonanceCurve draws the amplitude curve and reads phase lag from a drive-frequency select, but has no time domain and no damping control.
- **Text equivalent:** At c = 2 kg/s and F = 1 N the steady amplitude is 1.3 cm at 5 rad/s, 5.0 cm at 10 rad/s with a 90° lag, and 0.8 cm at 15 rad/s.
- **Verify first:** Needs an offline closed-form solution including the transient so no ODE solver is required; reduced-motion mode should show a static trace pair.

#### X-14 · Real-world high-Q vs damped resonance: wine glass and bridge tuned mass damper
**medium** · effort L · real-world photo or schematic · both · anchor **L3** (after)
> This is resonance, and the damping decides how tall and narrow the peak is. With
- **Shows:** Two-panel real-world comparison directly tied to L3: (left) a crystal wine glass vibrating in its quadrupole rim mode under a pure acoustic tone (very high Q, narrow tall peak) and (right) a skyscraper/pedestrian-bridge tuned mass damper or hydraulic bridge damper (deliberately adding damping c to flatten the peak).
- **Why here:** Lesson L3 explicitly names both a wine glass shattered by a pure tone and a bridge that must be damped, and physics-oscillators has no history strips. Showing both extremes anchors why engineers sometimes maximise Q (radio tuners, musical instruments) and sometimes crush Q (bridges, suspensions).
- **Purposes:** real-world-anchor, scale-or-magnitude, regime-or-breakdown · **Build with:** new component
- **Existing:** physResonanceCurve shows abstract amplitude vs drive frequency plots without real-world physical structures.
- **Text equivalent:** Comparison of a lightly damped vibrating wine glass (sharp high-Q resonance) and a damped bridge/building structure where added dampers reduce peak vibration amplitude.
- **Verify first:** If using real photographs (e.g., strobe wine-glass vibration or Millennium Bridge / Taipei 101 damper), verify public-domain or CC-BY-SA compatibility and attribution; otherwise render as crisp original annotated schematics offline.

#### P5-11 · Wine glass and bridge: real resonance
**low** · effort L · real-world photo or schematic · both · anchor **L3** (after)
> This is resonance, and the damping decides how tall and narrow the peak is.
- **Shows:** A schematic of a wine glass ring mode (a ring with an exaggerated four-lobed deformation) next to a frequency-versus-amplitude sketch, and an optional image of the Tacoma Narrows bridge (filmed 1940).
- **Why here:** L3 names two real examples without showing either. The glass mode drawing tells the learner what is oscillating. The bridge, however, is a contested example (it is usually described as aeroelastic flutter, not simple resonance), so any caption must be careful.
- **Purposes:** real-world-anchor, historical-biographical · **Build with:** history strip image
- **Text equivalent:** A wine glass vibrating in a four-lobed ring mode when driven at its natural frequency.
- **Verify first:** Confirm how the text should treat the Tacoma Narrows collapse before including it, and check licence of any film still. Prefer a self-drawn glass schematic.

#### P5-10 · Amplitude, phase and power curves on one frequency axis
**high** · effort M · small multiples · textbook · anchor **P2** (after)
> The amplitude is A(ω) = (F₀/m)/√((ω₀² − ω²)² + (2γω)²). To maximise it, minimise the squared denominator.
- **Shows:** Three vertically stacked panels sharing the ω axis (0–20 rad/s): A(ω) with the peak at ω_r = √(ω₀² − 2γ²) marked slightly left of ω₀; phase lag δ from 0° through 90° at ω₀ to 180°; average power ⟨P⟩ peaking at ω₀ with F₀²/(2c) and the half-power width 2γ shaded. Three damping curves overlaid, one of them γ ≥ ω₀/√2 with the maximum at ω = 0.
- **Interaction:** Damping slider changes γ. The displacement peak slides away from the power peak and vanishes past ω₀/√2.
- **Why here:** P2 and P3 compare three different peaks and a threshold in words, which is hard to hold. One stacked picture makes the offset of the displacement peak and the power peak, and the vanishing of the peak, visible.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** The Learn figure shows only amplitude and the lag as a number. No textbook figure exists on this part.
- **Text equivalent:** For γ = 1 and ω₀ = 10 the displacement peak is at 9.9 rad/s, the lag is 90° at 10 rad/s and the power peak is at 10 rad/s.

#### P5-12 · Velocity in phase with force at resonance
**medium** · effort S · plot · textbook · anchor **P3** (after)
> Which peak would a power meter find? Over one steady cycle the average input power
- **Shows:** Over two cycles at ω = 10 rad/s: force F(t) = cos ωt, velocity v(t) (in phase), and the product F·v always non-negative with its mean F₀²/(2c) = 0.25 W marked. A second row at ω = 15 rad/s shows the product dipping below zero.
- **Why here:** The worked section says 'the velocity is in phase with the force, so their product is never negative' without a picture. Seeing the product go negative off resonance makes power transfer concrete.
- **Purposes:** multi-representation, mechanism · **Build with:** graph data
- **Text equivalent:** At 10 rad/s force and velocity are in phase and the average power is 0.25 W; at 15 rad/s the product becomes negative during part of each cycle.
- **Verify first:** Check the 0.25 W value: F₀²/(2c) with F₀ = 1 N and c = 2 kg/s.

**Notes on existing visuals**

- *physResonanceCurve* — The figure shows the amplitude curve with a dot, but the central claim of L2 (steady motion at the driver's frequency after the transient) has no time-domain picture, and there is no damping control although L3 is about damping. **Suggestion:** Upgrade as in P5-09.

### `physics-pendulum-limits` — Test where the small-angle pendulum stops being a spring

5 spots (3 high) · unit Oscillators: springs, damping, driving and the pendulum

#### P5-13 · Restoring force: sin θ against θ
**high** · effort M · interactive figure · learn · anchor **L2** (upgrade existing)
> The equation is θ″ = −(g/L) sin θ. For small θ, sin θ ≈ θ and the equation is the spring’s
- **Shows:** A plot of sin θ and the line θ from 0 to π with the gap shaded, and the start angle marked at 60° (gap about 5 %) and 120° (gap about 17 %). The pendulum, with the gravity component g sin θ along the arc, is drawn beside it. Readout: period 2.154 s (+7 %) and 2.756 s (+37 %).
- **Interaction:** Release-angle slider from 5° to 175° that moves the marker, the pendulum and the period readout.
- **Why here:** L2 explains the slowing by 'sin θ is smaller than θ', but the figure shows only the bob and the period value. The picture of the gap is the reason itself. The slider extends the figure's four fixed angles to the continuous growth of the period.
- **Purposes:** graph-reading, regime-or-breakdown, misconception-repair · **Build with:** figure-kit
- **Existing:** physPendulumPeriod draws the bob at the release angle and a period label. It has no sin θ comparison and no continuous angle.
- **Text equivalent:** At 60° sin θ is 0.866 against θ = 1.047, and the period is 2.154 s, 7 % above the small-angle 2.007 s.

#### P5-14 · Swing or go over the top: launch speed
**high** · effort M · interactive figure · learn · anchor **L3** (after)
> The same equation also describes full rotations. Launch the bob from the bottom at 6.2 rad/s
- **Shows:** The pendulum drawn with the swept path for a launch from the bottom, and the trajectory in the (θ, θ′) plane next to it. At 6.2 rad/s the path turns back short of the top and the phase trajectory is a closed loop; at 6.3 rad/s it goes over and the trajectory is wavy and unbounded in θ. The separatrix at 6.26 rad/s is drawn dashed.
- **Interaction:** Launch-speed slider from 0 to 8 rad/s, with a button that steps through the 6.2 and 6.3 cases.
- **Why here:** L3 gives the threshold with two numbers differing by 0.1 rad/s. The surprise that tiny speed change gives a qualitatively different motion needs to be seen. This also introduces the phase portrait vocabulary for P2.
- **Purposes:** interactive-exploration, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** No figure on the swing-or-rotate threshold. physPendulumPeriod only handles releases from rest.
- **Text equivalent:** Launched at 6.2 rad/s the bob swings back below the top; at 6.3 rad/s it rotates, with the dividing speed 2√(g/L) = 6.26 rad/s.
- **Verify first:** The rod is rigid, as L1 says; the figure must not draw a string that goes slack.

#### P5-16 · Period ratio against amplitude: exact, small-angle and θ²/16 correction
**medium** · effort S · plot · textbook · anchor **P1** (after)
> Linearising means replacing the force law by its first-order Taylor expansion about an equilibrium
- **Shows:** T/T₀ against release angle from 0 to 180°: the exact curve (1.0732 at 60°, 1.373 at 120°, diverging toward 180°), the flat line at 1, and the 1 + θ₀²/16 parabola. The 1 % band is shaded and the 74° (1.29 rad) limit marked. The 60° and 120° values from the text are labelled.
- **Why here:** P1 gives numerical comparisons at 60° and 120° and says the series breaks down toward 180°. A single curve shows both statements and the 1 % boundary at once.
- **Purposes:** regime-or-breakdown, graph-reading · **Build with:** graph data
- **Existing:** physPendulumPeriod compares at four fixed angles in a readout, not a continuous curve.
- **Text equivalent:** The exact period ratio is 1.0732 at 60° and 1.373 at 120°; the series estimates are 1.0685 and 1.274, and the ratio diverges as the angle nears 180°.

#### P5-15 · Potential well and phase portrait with separatrix
**high** · effort M · small multiples · textbook · anchor **P2** (after)
> The energy picture explains why. The conserved energy per unit mass is ½L²θ′² − gL cos θ.
- **Shows:** Left: the potential −gL cos θ compared with the parabola ½gLθ² from −π to π, with an energy level line and turning points. Right: the (θ, θ′) plane with nested closed curves, ellipse-like near the origin and distorted near the edges, the separatrix through (±π, 0), and rotating orbits outside. A selected energy highlights the same orbit on both panels.
- **Interaction:** Energy slider that moves the level line and highlights the matching orbit.
- **Why here:** P2 describes the well, the phase portrait and the separatrix entirely in words. The two panels linked by one energy are the clearest way to see why large swings take longer and where the swing-or-rotate boundary is.
- **Purposes:** graph-reading, multi-representation, new-concept · **Build with:** figure-kit
- **Existing:** No textbook figure on this part. The Learn figure covers the period only.
- **Text equivalent:** At low energy the orbit is nearly an ellipse; at the separatrix energy the orbit passes through the unstable point at θ = π, separating swinging from rotating.

#### P5-17 · Energy drift by step method
**low** · effort M · plot · textbook · anchor **P3** (after)
> The pendulum shows what a numerical solution is for. There is no elementary formula
- **Shows:** Energy E/m against time for 20 swings of a large-angle pendulum with an explicit-Euler run (energy spirals upward), a symplectic run (bounded wobble) and a halved-step run, plus a phase-portrait inset where the Euler orbit spirals outward.
- **Why here:** P3 says some methods gain or lose energy for no physical reason. A single plot shows what that means and links to the later simulation chapters.
- **Purposes:** misconception-repair, mechanism · **Build with:** simulation
- **Existing:** The Python experiment in this part already prints periods; there is no picture of drift.
- **Text equivalent:** With the same time step an explicit method's energy grows steadily while a symplectic method's energy stays within a small band.
- **Verify first:** Check which integrators the part's own Python code uses so the figure matches the lesson's run.

**Notes on existing visuals**

- *physPendulumPeriod* — Draws the bob at the chosen angle and prints the period ratio. It does not draw sin θ against θ, which is the explanation in L2. **Suggestion:** Add the sin θ versus θ panel (P5-13).

### `physics-two-masses` — Pull one of two coupled masses and find the motions that keep their shape

5 spots (2 high) · unit Coupled oscillators and normal modes

#### P5-19 · Setup drawing: pull the left block 2 cm
**medium** · effort S · two-state predict/reveal · learn · anchor **L1** (before)
> Two 1 kg blocks sit between walls. Each is held by a 100 N/m spring to its wall
- **Shows:** Setup: wall–spring (100 N/m)–block 1–coupling (150 N/m)–block 2–spring (100 N/m)–wall with left block at −2 cm and a +x axis defined. Reveal: the x₁(t) and x₂(t) traces for 1 s showing the energy handed to the right block and the beating shape of 0.01(cos 10t ± cos 20t).
- **Why here:** The text asks for a prediction on the right block. A drawing fixes the sign convention and what is pulled before the learner commits, with the answer held back until after.
- **Purposes:** predict-then-reveal · **Build with:** two-state illustration
- **Existing:** physTwoMasses mixes setup and answer in one figure; it also does not draw the blocks.
- **Text equivalent:** Two 1 kg blocks with 100 N/m wall springs and a 150 N/m coupling spring; the left block is pulled 2 cm and released from rest.

#### P5-18 · Add and subtract: the two shapes of the pair
**high** · effort M · animation · learn · anchor **L2** (beside)
> The right block does not stay still: the coupling spring drags it.
- **Shows:** Two blocks, wall springs and a coupling spring drawn to scale. In-phase mode (1, 1): both blocks move together at 10 rad/s with the coupling spring drawn at rest length. Opposed mode (1, −1) at 20 rad/s with the coupling spring stretched and compressed visibly. Each mode is shown with the sum s and difference d traces beneath.
- **Interaction:** Choose in-phase, opposed or the original pull; play, pause and step. A static two-frame fallback shows the extremes.
- **Why here:** L2's argument is a spatial one: in the sum the coupling spring is never stretched, and in the difference it is stretched twice as much. That is exactly what the picture shows and what a learner cannot easily see from x₁″ = −(250x₁ − 150x₂). Motion is itself the content here.
- **Purposes:** mechanism, geometry, new-concept · **Build with:** figure-kit
- **Existing:** physTwoMasses plots two x(t) curves and the mode frequencies. It does not draw the blocks and springs, nor the mode shapes.
- **Text equivalent:** In the in-phase mode both blocks move together at 10 rad/s and the coupling spring is never stretched; in the opposed mode at 20 rad/s it is stretched twice as much.
- **Verify first:** Needs a stepped fallback for reduced motion.

#### P5-20 · Beats: energy handed back and forth
**medium** · effort M · plot · textbook · anchor **P3** (after)
> When the coupling is weak the two mode frequencies are close, and the motion shows beats.
- **Shows:** For κ = 5 N/m: x₁(t) and x₂(t) over about 14 s with the envelopes, the transfer time π/(ω₂ − ω₁) = 6.4 s marked, and below them an energy bar pair (block 1 against block 2) over time.
- **Interaction:** Coupling slider from 5 to 150 N/m. The transfer time and completeness of the energy transfer update.
- **Why here:** P3's claims (slower and more complete transfer for weaker coupling) are about a time pattern that is not drawn. This is also the Huygens pendulum-clock story in the margin note.
- **Purposes:** graph-reading, mechanism, interactive-exploration · **Build with:** figure-kit
- **Existing:** physTwoMasses has a coupling selector on the Learn side but no energy bars or the transfer time; this textbook section has no figure.
- **Text equivalent:** With κ = 5 N/m the mode frequencies are 10 and 10.49 rad/s and the energy moves from block 1 to block 2 in 6.4 s.

#### X-08 · Huygens's 1665 sketch of two coupled pendulum clocks on one beam
**high** · effort L · historical image · both · anchor **margin** (after)
> In 1665 Christiaan Huygens noticed that two pendulum clocks hung from one beam ended up
- **Shows:** Facsimile of Christiaan Huygens's 1665 drawing showing two pendulum clocks suspended side-by-side from a wooden beam resting across two chairs, annotated to highlight the weak beam coupling and the anti-phase normal mode (also cross-referenced in mp-dyn-modes).
- **Why here:** Both physics-two-masses and mp-dyn-modes cite Huygens's 1665 coupled clocks in their margins, and neither has a history strip. Huygens's original chair-and-beam sketch is extraordinarily clear and immediately explains weak coupling in everyday objects.
- **Purposes:** historical-biographical, real-world-anchor, transfer-bridge · **Build with:** history strip image
- **Existing:** none (physTwoMasses shows blocks and springs on a track)
- **Text equivalent:** Christiaan Huygens's 1665 drawing of two pendulum clocks hanging from a single beam balanced across two chairs, showing how tiny beam motion couples the two oscillators into anti-phase swings.
- **Verify first:** Locate the authentic 1665 letter sketch of Huygens's coupled clocks (Oeuvres completes / Royal Society / Bennett et al. 2002 cited in mp-dyn-modes) and confirm public-domain reproduction status for offline bundling.

#### P5-21 · Huygens' two clocks on a beam
**low** · effort L · historical image · textbook · anchor **margin** (beside)
> In 1665 Christiaan Huygens noticed that two pendulum clocks hung from one beam
- **Shows:** A public-domain engraving or sketch of Huygens' clocks sharing a support, with a small modern schematic showing the beam as the coupling spring and the opposed-phase swing.
- **Why here:** The note names a famous apparatus the learner can picture only with a drawing.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Text equivalent:** Two pendulum clocks on a shared beam swing in opposition, the opposed pattern being one of the normal modes.
- **Verify first:** Confirm the date given in the packet (1665) and locate a public-domain image of the original drawing; do not assume one exists.

**Notes on existing visuals**

- *physTwoMasses* — Two x(t) curves and the mode frequencies. The blocks and springs themselves are not drawn, so the in-phase and opposed shapes in L2 are invisible. **Suggestion:** Add a block-and-spring row with mode choice (P5-18).

### `physics-mode-expansion` — Split any start into modes with the mass-weighted projection

3 spots (1 high) · unit Coupled oscillators and normal modes

#### P5-22 · Oblique axes: why the plain projection fails
**high** · effort M · comparison · learn · anchor **L2** (upgrade existing)
> Your first move is probably the dot product, the tool that gave components along perpendicular axes
- **Shows:** The (x₁, x₂) plane with mode directions (1, 1) and (2, −1) drawn as non-perpendicular axes (the angle between them is not 90°) and the start (0.03, 0). Left panel: perpendicular projections give 0.015 (1,1) and 0.012 (2,−1) and the rebuilt vector lands at (0.039, 0.003), a visible miss. Right panel: the oblique decomposition gives 0.01 (1,1) + 0.01 (2,−1), a parallelogram that closes exactly on (0.03, 0).
- **Interaction:** Toggle between plain and mass-weighted. A readout shows the miss vector.
- **Why here:** L2 builds on a vectors-lesson habit and the failure is geometric: the modes are not perpendicular in the picture. The present figure shows bars per block and does not show the angle at all.
- **Purposes:** misconception-repair, geometry · **Build with:** figure-kit
- **Existing:** physModeProjection shows open bars for the start and filled bars for the rebuild. It does not show the vectors or the angle between modes.
- **Text equivalent:** The plain projections 0.015 and 0.012 rebuild (0.039, 0.003) rather than (0.03, 0); the correct amplitudes 0.01 and 0.01 close the parallelogram.
- **Verify first:** In a plane with x₁ and x₂ axes the modes are not perpendicular; a second panel with axes scaled by √m would make the mass-weighted perpendicularity literal. Decide which is clearer and keep the labelling honest.

#### P5-23 · Rescaled coordinates make the modes perpendicular
**medium** · effort S · static diagram · textbook · anchor **P1** (after)
> Why the mass matrix belongs in the projection: the kinetic energy is ½ vᵀM v
- **Shows:** Two plane diagrams linked by an arrow labelled y = √M x: in (x₁, x₂) the modes (1, 1) and (2, −1) at an oblique angle; in (√m₁x₁, √m₂x₂) they are at 90°. The kinetic energy ellipse becomes a circle. Equal masses give the same picture in both.
- **Why here:** P1 gives a symmetric-matrix algebra proof. The picture explains why the mass-weighted dot product is natural, and connects to the spectral theorem in the linear algebra course.
- **Purposes:** geometry, notation-decoding, transfer-bridge · **Build with:** static diagram
- **Existing:** none in the textbook; physModeProjection only handles the Learn lesson.
- **Text equivalent:** Scaling each coordinate by the square root of its mass turns the oblique modes into perpendicular axes.
- **Verify first:** Check the matching linear algebra lesson for its notation of orthogonal diagonalisation.

#### P5-24 · Equal amplitudes, unequal energies
**low** · effort S · static diagram · textbook · anchor **P3** (after)
> Energy splits cleanly too. The total energy ½ x₀ᵀK x₀ equals the sum over modes
- **Shows:** Two paired bar charts for the 3 cm pull. Amplitudes c₁ = c₂ = 0.01 m (equal bars). Energies 0.015 J and 0.12 J with the total 0.135 J and a 11 % / 89 % split.
- **Why here:** The text states 'amplitudes, which are equal, do not show' the energy imbalance; the contrast between two bar pairs says it directly.
- **Purposes:** scale-or-magnitude, summary-or-recap · **Build with:** graph data
- **Text equivalent:** Both modes have amplitude 0.01 m, but mode 1 holds 0.015 J and mode 2 holds 0.12 J of the 0.135 J total.

**Notes on existing visuals**

- *physModeProjection* — Bar pairs per block (start and rebuilt) show whether the rebuild matches, but the geometric reason, non-perpendicular modes, is not visible. **Suggestion:** Add the vector plane panel (P5-22).

<details><summary>Sections judged better without a new visual (2)</summary>

- `physics-mode-expansion`: A formula extension with no new physical object; the phase-portrait style pictures planned elsewhere cover it. The zero-mode case is shown in the next part.
- `physics-mode-expansion`: A portrait would not teach; a plucked-string mode sketch is a better fit and is built by P5-27.

</details>

### `physics-molecule-modes` — Find the vibrations of a three-atom molecule, including the one that is not a vibration

3 spots (2 high) · unit Coupled oscillators and normal modes

#### P5-25 · Mode arrows scaled by the lesson's own amplitudes, with centre of mass
**high** · effort M · interactive figure · learn · anchor **L2** (upgrade existing)
> The stiffness matrix has no wall springs: K = [[50, −50, 0], [−50, 100, −50], [0, −50, 50]]
- **Shows:** Three atoms (2, 1, 2 kg, drawn with sizes related to mass) joined by springs. Per mode arrows show (1, 0, −1), (1, −4, 1) and (1, 1, 1), the centre of mass marked with a cross that stays fixed in the first two, and the spring extensions shown as colour (zero in the third). A final panel for the pull of the end atom decomposes (0.01, 0, 0) into 5 mm, 1 mm and 4 mm of the three modes as stacked arrows.
- **Interaction:** Step through the three modes (keep the existing stepper) plus a 'pull the left atom 1 cm' option that animates the sum.
- **Why here:** L3 gives the 5, 1 and 4 mm split, and the zero mode is the surprise the lesson highlights. Showing the centre of mass drifting in the third mode and standing still in the others makes the zero mode physically concrete.
- **Purposes:** geometry, mechanism, worked-example-step · **Build with:** figure-kit
- **Existing:** physMoleculeModes shows mode arrows and the frequency label. It has no centre-of-mass marker, no spring-extension coding and no decomposition of the 1 cm pull.
- **Text equivalent:** The three modes of the 2, 1, 2 kg molecule are (1, 0, −1) at 5 rad/s, (1, −4, 1) at 11.2 rad/s and (1, 1, 1) at 0; a 1 cm pull on one end splits 5, 1 and 4 mm.

#### P5-26 · Carbon dioxide's stretch, bend and asymmetric stretch
**medium** · effort S · real-world photo or schematic · textbook · anchor **P3** (after)
> In spectroscopy the molecule’s modes are the lines seen in its infrared and Raman spectra
- **Shows:** A schematic of a linear O–C–O molecule with arrows for the symmetric stretch, the bend (a pair of degenerate bends) and the asymmetric stretch, with a dipole-change marker on each. A simple spectrum sketch with absorption marked only for the modes that change the dipole.
- **Why here:** The prose and the margin note describe which CO₂ modes absorb infrared, but the toy chain has only a longitudinal axis, so the bend is never drawn. A schematic of all four real motions bridges the toy and the real molecule.
- **Purposes:** real-world-anchor, transfer-bridge · **Build with:** static diagram
- **Existing:** physMoleculeModes shows the toy chain only.
- **Text equivalent:** Carbon dioxide has a symmetric stretch that does not change its dipole and a bend and an asymmetric stretch that do.
- **Verify first:** Do not give wavenumbers from memory; check a reference before printing any frequency. Also the text says the bend is a lower-frequency mode while the toy chain has no bend, so keep the toy and real pictures visibly separate.

#### X-09 · CO2 infrared absorption spectrum paired with its stretching and bending modes
**high** · effort M · real-world photo or schematic · both · anchor **margin** (after)
> Infrared spectra of small molecules are read as lists of their normal-mode frequencies. Carbon dioxide
- **Shows:** Real-world infrared transmittance spectrum of gaseous CO2 plotted against wavenumber, with callout annotations linking the strong absorption bands (asymmetric stretch near ~2349 cm^-1 and bend) to the molecule's dipole-changing vibrations while marking the IR-inactive symmetric stretch (zero dipole change) from physics-molecule-modes and de-generalised-eig.
- **Why here:** Both physics-molecule-modes (P3, margin) and de-generalised-eig (L4) tie the 3-mass matrix eigenproblem directly to CO2 infrared spectroscopy and greenhouse heat trapping. Pairing the real spectrum with the mode shapes closes the loop from linear algebra to experimental physics.
- **Purposes:** real-world-anchor, multi-representation, transfer-bridge · **Build with:** new component
- **Existing:** physMoleculeModes shows the three toy 1D mass-spring modes (2 kg, 1 kg, 2 kg) but does not show an actual IR spectrum or dipole-selection contrast.
- **Text equivalent:** Infrared transmittance spectrum of carbon dioxide highlighting strong absorption bands for the dipole-changing asymmetric stretch and bend modes, and noting that the symmetric stretch is infrared-inactive.
- **Verify first:** Verify exact CO2 gas-phase IR band wavenumbers against NIST Chemistry WebBook (a public-domain US government source; note de-generalised-eig L4 explicitly flags 'to verify against a spectroscopy source' for the ~1340 cm^-1 Fermi-doublet symmetric stretch and ~2349 cm^-1 asymmetric stretch).

<details><summary>Sections judged better without a new visual (2)</summary>

- `physics-molecule-modes`: Counting argument. The Learn stepper already shows all three modes, and a figure for the symmetry argument would be decoration.
- `physics-molecule-modes`: Covered by P5-26. A portrait of Herzberg's book would add little.

</details>

### `physics-chain-limit` — Add masses to the chain until it behaves like a string

5 spots (1 high) · unit Coupled oscillators and normal modes

#### P5-28 · Setup: five masses, six springs
**low** · effort S · two-state predict/reveal · learn · anchor **L1** (before)
> Five equal masses of 1 kg sit in a row between two walls, joined to each other
- **Shows:** Setup: wall, six 100 N/m springs and five 1 kg blocks labelled j = 1…5. Reveal: a bar row of the five frequencies against the string's equal-step line, with the fifth mode visibly short of five times the first.
- **Why here:** The prediction is about frequency ratios; a drawn chain with spring count (six, not five) prevents a common miscount and gives the reveal a natural place.
- **Purposes:** predict-then-reveal, new-concept · **Build with:** two-state illustration
- **Existing:** physChainModes shows the answer curve and would spoil the prediction.
- **Text equivalent:** Five 1 kg masses joined by six 100 N/m springs between two walls; the five mode frequencies are not equally spaced.

#### P5-27 · The five mode shapes of the five-mass chain
**high** · effort M · small multiples · learn · anchor **L2** (after)
> The modes of this chain have the shape sin(nπj/6) for atom j = 1 to 5
- **Shows:** Five stacked panels, one per mode n = 1…5. Each shows the walls, the five masses at j = 1…5 displaced by sin(nπj/6), and the underlying sine drawn through the dots, with ω_n (5.18, 10.0, 14.1, 17.3, 19.3 rad/s) and the string value (5.24 … 26.2) printed beside it. Mode 5 shows neighbours moving in opposition.
- **Interaction:** Optional: play any panel as a standing wave.
- **Why here:** L2 gives the formula for the shape but the learner never sees it; the figure that exists is a frequency curve. Seeing a sine sampled at five points explains the link to a string and why mode 5 has the shortest wavelength and the ceiling.
- **Purposes:** geometry, new-concept, multi-representation · **Build with:** figure-kit
- **Existing:** physChainModes plots frequency against mode number only and has no mode shapes.
- **Text equivalent:** Mode n of the five-mass chain has displacements sin(nπj/6) with frequency 2√(k/m) sin(nπ/12); mode 5 has neighbours moving in opposition at 19.3 rad/s.

#### P5-29 · Dispersion relation with a ceiling and a wave on the chain
**medium** · effort M · small multiples · textbook · anchor **P2** (after)
> For small θ the sine is nearly its argument, so ω ≈ (k/m)^½ θ
- **Shows:** Top: ω against θ = nπ/(N + 1) with the sine curve, the straight string line and the 2√(k/m) ceiling at the zone edge. Bottom: snapshots of a long wavelength (θ small) and a short one (θ near π) on a row of dots, the latter alternating in sign.
- **Interaction:** Wavenumber slider that moves a marker on the dispersion curve and redraws the snapshot.
- **Why here:** P2 says that short waves travel more slowly and that this is dispersion, but the dispersion relation itself is not drawn on the textbook side. The pair of snapshots ties the picture of the ceiling to neighbours moving in opposition.
- **Purposes:** graph-reading, mechanism, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** physChainModes draws this curve on the Learn side only and it contains no wave snapshot. This adds the physical picture and a textbook placement.
- **Text equivalent:** The chain frequency 2√(k/m) sin(θ/2) lies below the string line ω = √(k/m)θ and is capped at 20 rad/s for k/m = 100.

#### P5-30 · Chain, crystal and LC ladder: one equation
**low** · effort S · comparison · textbook · anchor **P3** (after)
> The same formula describes a crystal’s sound waves and the cutoff above which a crystal
- **Shows:** Three rows in the same layout: masses and springs, atoms in a lattice, and an LC ladder, each with the cutoff expression written in its own terms (2√(k/m), and 2/√(LC) for the ladder).
- **Why here:** P3 asserts the same formula in two other systems. A side-by-side makes the correspondence concrete. Keep it modest because the chapter's next topic is waves.
- **Purposes:** transfer-bridge, real-world-anchor · **Build with:** static diagram
- **Text equivalent:** A mass-spring chain, a crystal lattice and an LC ladder each have a maximum frequency set by the same expression.
- **Verify first:** Verify the LC ladder cutoff 2/√(LC) with the circuits chapter before printing it.

#### X-10 · Crystal atomic chain and phonon cutoff frequency schematic
**medium** · effort S · real-world photo or schematic · textbook · anchor **margin** (beside)
> In 1912 Max Born and Theodore von Kármán treated a crystal as a long chain
- **Shows:** Real-world schematic linking a 1D row of crystal atoms spaced by lattice constant 'a' to the dispersion ceiling omega_max = 2*sqrt(k/m): showing a long-wavelength sound wave spanning many atoms (behaving like a continuous string) contrasted with the shortest wavelength lambda = 2a where adjacent atoms bounce strictly in opposition.
- **Why here:** This part has no history strip, and P2-P3 explicitly connect the discrete bead chain to crystal sound waves, Debye cutoff, and LC transmission lines. Seeing lambda = 2a adjacent-atom opposition makes the physical reason for the frequency ceiling crystal clear.
- **Purposes:** historical-biographical, real-world-anchor, regime-or-breakdown · **Build with:** new component
- **Existing:** physChainModes plots the numerical frequencies of 5/20/50 masses but does not show the crystal lattice spacing 'a' vs long-wave/short-wave atomic motion.
- **Text equivalent:** Schematic of a 1D crystal lattice comparing a long-wavelength acoustic wave spanning many atoms with the highest-frequency mode (wavelength 2a) where every neighbouring pair of atoms moves in opposite directions.
- **Verify first:** Verify exact citation details of Born and von Karman (1912) Physikalische Zeitschrift if quoting a figure or date beyond the margin text.

**Notes on existing visuals**

- *physChainModes* — A good frequency-versus-mode picture with the ceiling labelled, but it is the only chain visual, so the mode shapes in L2 and P1 and the wave snapshots in P2 are not seen. **Suggestion:** Add the five mode shapes (P5-27).

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-chain-limit`: A historical image has no plain public-domain candidate that I could identify from the packet, and the idea is already carried by P5-29 and P5-30.

</details>

### `physics-wave-superpose` — Add the displacements at the same position

3 spots (0 high) · unit Interference, standing waves, and sound · history strip: 1800 to 1802, Thomas Young

#### P6-01 · Flat string: at rest or not?
**medium** · effort S · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. An upright pulse 3 mm high travels right along a string.
- **Shows:** Setup state: a string with a +3 mm upright pulse moving right and a -3 mm inverted pulse moving left, labelled with their velocity arrows, and a ghost 'overlap instant' marker. Reveal state: the flat string at the overlap instant with short velocity arrows drawn on every segment (downward on one half, upward on the other, both pulses adding), plus an energy bar reading 'potential 0, kinetic maximum'.
- **Why here:** The prediction asks whether a flat string is at rest. Displacement and velocity are different fields, and the learner needs to see velocity arrows on a flat line to break the 'flat means still' model. The existing stage is interactive and sits beside the lesson, but a committed static prediction image before the stage helps the prediction step.
- **Purposes:** predict-then-reveal, misconception-repair · **Build with:** two-state illustration
- **Existing:** The stage 'Superposition is linearity' and the physSuperposition figure can show this but only after interaction. This adds a commitment-stage pair and does not duplicate them.
- **Text equivalent:** Two opposite 3 mm pulses overlap so the string is flat, but every point on it is moving: one half downward and the other half upward, so all the energy is kinetic.
- **Verify first:** Check that the stage's own default does not already show velocity arrows at this instant; if it does, downgrade to low.

#### P6-02 · Vertical-line addition with signed lengths
**medium** · effort M · annotated illustration · textbook · anchor **P1** (after)
> Superposition means that two small waves in the same linear medium have a total displacement
- **Shows:** Two pulses of different shape on one axis (crests at different positions) with a draggable-looking vertical reading line. At the line, two coloured vertical bars are drawn from the axis (+2 mm and -2 mm) and stacked into a sum bar of 0 mm. A second reading line at another position shows +3 mm and 0 combining to +3 mm, matching P2's numbers. The total curve is drawn beneath.
- **Interaction:** Optional: move the reading line along the x axis; bars and a numeric readout (a, b, a+b in mm) update.
- **Why here:** P1 tells the learner to draw a vertical line, read each wave and add. P2 gives numbers at two locations. The existing graph shows the two contributions in overlap but does not show the vertical line construction or the signed bars. This makes the procedure visible and ties P2's +2/-2 and +3/0 numbers to the picture.
- **Purposes:** notation-decoding, multi-representation · **Build with:** figure-kit
- **Existing:** The part.graph 'Two contributions during partial overlap' draws the curves; the construction (read-off line and signed bars) is not drawn. This could be built as an upgrade to that graph.
- **Text equivalent:** At the reading line the two waves are +2 mm and -2 mm and their sum is 0 mm; at another position they are +3 mm and 0 and the sum is +3 mm.

#### P6-03 · Young's two-path interference sketch
**low** · effort L · historical image · both · anchor **history** (beside)
> Waves that unite their motions
- **Shows:** A public-domain reproduction of Young's published wave-interference diagram or a redrawn schematic of two sources and bands of reinforcement and cancellation, next to the history strip text about paths differing by half a wave and a whole wave.
- **Why here:** The strip is text only and describes an apparatus-free argument: path difference of half a wave destroys, a whole wave doubles. A period diagram would anchor the story. Priority is low because the lesson itself is about pulses on a string.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Existing:** none; history strips have no images.
- **Text equivalent:** Two wave sources whose paths differ by half a wavelength cancel and by a whole wavelength reinforce.
- **Vetted source:** Young · “On the Theory of Light and Colours”, the Bakerian Lecture, Philosophical Transactions 92 (1802), 12–48 (Project Gutenberg transcription) — https://www.gutenberg.org/cache/epub/79490/pg79490-images.html
- **Verify first:** Locate a public-domain scan of the Philosophical Transactions plate for the 1802 paper (figure numbers and page not confirmed here) and check licence and provenance. If none can be confirmed, draw an original schematic and do not attribute it to Young.

**Notes on existing visuals**

- *figure-kit physSuperposition* — It is a good fit for L3, but the Learn page has no static picture before it for the prediction. **Suggestion:** Add the two-state setup in P6-01 so the prediction is committed before the stage is used.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-wave-superpose`: The -2 mm and -4 mm worked sum and the re-emerge checkpoint are short signed-number tasks served by P6-02 and the existing stage.

</details>

### `physics-wave-nodes` — Fit whole half-waves between fixed ends

4 spots (2 high) · unit Interference, standing waves, and sound · history strip: 1673 to 1701, William Noble, Thomas Pigot, John Wallis, Joseph Sauveur

#### P6-04 · Touch the middle: which modes survive?
**high** · effort S · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. A guitar string 0.65 m long, fixed at both ends,
- **Shows:** Setup: a 0.65 m guitar string between fixed ends, a finger icon at the exact middle (0.325 m), and the first mode f1 = 110 Hz labelled. Reveal: mode 1 (antinode at the middle, crossed out), mode 2 at 220 Hz (node at the middle, kept), mode 3 crossed out, mode 4 at 440 Hz kept; a second row shows the firmly fretted 0.325 m string with its own first mode at 220 Hz, set apart as 'different cause, same frequency'.
- **Why here:** The lesson contrasts a light touch (adds a node, keeps even modes) with a firm fret (shortens the string). The contrast is spatial and easy to confuse in words. The stage handles standing modes in general but not this specific touch-versus-fret comparison with the lesson's numbers.
- **Purposes:** predict-then-reveal, real-world-anchor · **Build with:** two-state illustration
- **Existing:** The stage 'Standing waves are eigenfunctions' and the physStandingSound figure show modes. Neither draws the finger constraint or the fret comparison.
- **Text equivalent:** Touching the 0.65 m string at its middle forces a node there, so modes 1 and 3 die and mode 2 (220 Hz) rings; fretting the middle instead gives a 0.325 m string whose first mode is also 220 Hz.
- **Verify first:** Check whether the stage can already place a node at the midpoint; if so, a preset may be cheaper than a new illustration.

#### P6-05 · How reflection builds a standing pattern
**high** · effort M · small multiples · textbook · anchor **P1** (after)
> A wave reflects from a fixed end with reversed displacement. Matching oppositely travelling sinusoids
- **Shows:** A strip of 5 or 6 snapshots at t = 0, T/8, T/4, 3T/8, T/2 of a right-moving and left-moving sinusoid with their sum below each (right-mover pale, left-mover pale, sum bold). Fixed ends at zero, dots on the permanent nodes. The t = T/4 frame has an all-zero sum with nodes still marked, and a few non-node points highlighted as 'happen to cross zero here'.
- **Why here:** P1 says a flat snapshot point need not be a node, and the checkpoint tests exactly that. A time series of the same standing wave makes the 'node is for all times' idea concrete. The current investigation graph shows one instant with node dots, which cannot show the time dependence.
- **Purposes:** mechanism, misconception-repair · **Build with:** graph data
- **Existing:** The investigation graph shows a single instant with node dots. The stage and physStandingSound have a flat t = T/4 crossing but only as an animation; this is a static comparison for the textbook.
- **Text equivalent:** Across five time snapshots the two travelling waves slide through each other, the sum is flat at T/4, and the nodes at the ends and any interior node stay at zero at every instant.

#### P6-06 · Harmonic ladder with the worked 2 m, 16 m/s string
**medium** · effort S · small multiples · textbook · anchor **P2** (after)
> For a string of length L fixed at both ends, the simplest mode fits one half-wavelength,
- **Shows:** Stacked mode shapes n = 1 to 4 on one length L = 2 m, each labelled with number of half-waves, lambda_n = 4, 2, 1.33, 1 m and f_n = 4, 8, 12, 16 Hz at v = 16 m/s. The first two match the worked answer. A small frame highlights an open-ended variation (fixed-open) to match the closing sentence of P2.
- **Why here:** L = n lambda/2 and f_n = n v/(2L) are compact equations where the learner has to imagine the mode shapes. Seeing them stacked with the worked numbers ties picture, equation and number. Priority is medium because the stage covers modes interactively.
- **Purposes:** multi-representation, notation-decoding · **Build with:** physics-art
- **Existing:** The stage and physStandingSound allow interactive mode choice; this is a static whole-ladder comparison for the textbook reader.
- **Text equivalent:** On a 2 m string at 16 m/s, modes 1 to 4 fit 1 to 4 half-waves and ring at 4, 8, 12 and 16 Hz.

#### P6-07 · Paper riders on a string
**low** · effort S · annotated illustration · both · anchor **history** (beside)
> Paper riders on a trembling string
- **Shows:** An original schematic of a driven string with small paper riders: those at antinodes jump off, those at nodes stay put. Optionally a labelled public-domain period figure of Sauveur's divided string if one is found.
- **Why here:** The story is about a visible experiment that is easy to draw. A picture of riders at nodes versus antinodes makes the historical claim concrete and links to the node definition in the lesson.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** physics-art
- **Existing:** none; history strips have no images.
- **Text equivalent:** Paper riders stay on the string at the nodes and are thrown off at the antinodes.
- **Vetted source:** Wallis · “Letter to the Publisher, Concerning a New Musical Discovery”, Philosophical Transactions 12 (1677), transcription — https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-101761/
- **Verify first:** Do not attribute a period image unless a public-domain scan of Wallis or Sauveur is confirmed. An original schematic needs no attribution beyond saying it is a modern drawing.

**Notes on existing visuals**

- *investigation graph 'Number of half-waves'* — It draws one instant with node dots. The lesson's key claim is that nodes are a property of all times, and a single instant cannot show that. **Suggestion:** Add a second time snapshot as a faint curve (see P6-05).

### `physics-wave-sound` — Interpret sound, beats, and a Doppler shift

4 spots (1 high) · unit Interference, standing waves, and sound · history strip: 1842 to 1845, Christian Doppler, C. H. D. Buys Ballot

#### P6-08 · Same tone, louder, then into water
**high** · effort S · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. A speaker plays a 686 Hz tone in air where sound travels at 343 m/s.
- **Shows:** Setup: a speaker with a 686 Hz label, a row of compression bands in air with one wavelength marked '?'. Reveal: three aligned rows with the same frequency label: air at normal volume (lambda = 0.50 m), air louder (taller pressure waveform, same 0.50 m spacing), and water (lambda about 2.2 m, spacing four times wider than in air). Pressure amplitude is drawn as a separate vertical scale from wavelength along the horizontal axis.
- **Why here:** The lesson separates amplitude, frequency and speed, and the wrong model 'louder means longer wave' is common. Rows on a shared spatial scale show amplitude changing without any change in spacing, and speed changing spacing with no change in frequency. A table cannot show that.
- **Purposes:** predict-then-reveal, misconception-repair, scale-or-magnitude · **Build with:** two-state illustration
- **Existing:** The stage 'Beats, spectra and a moving source' covers beats and Doppler. No existing visual covers the amplitude, frequency and medium comparison of L2.
- **Text equivalent:** At 686 Hz the air wavelength is 0.50 m whatever the volume, and in water the wavelength is about 2.2 m because the speed is about 1480 m/s.

#### P6-09 · 258 Hz plus 262 Hz makes 4 beats per second
**medium** · effort M · plot · textbook · anchor **P2** (after)
> Two nearby tone frequencies drive a listener's pressure up and down in an amplitude envelope.
- **Shows:** One second of pressure versus time for 258 Hz and 262 Hz (two thin lines, drawn as a zoom on a short window), their sum, and the envelope drawn as dashed curves with four loud maxima marked. A frequency-axis inset shows two close spikes at 258 and 262 Hz with a bracket labelled 4 Hz. The worked 440 Hz tuner case is a second panel with 6 beats per second and the ambiguity 434 or 446 Hz marked.
- **Interaction:** Optional: slider for the second frequency; beat count in a readout.
- **Why here:** The prose states the beat rule with numbers but draws nothing. The textbook has a margin note about Young but no beats picture. The worked ambiguity (below or above 440) is also easier to see as two spectra.
- **Purposes:** graph-reading, multi-representation · **Build with:** graph data
- **Existing:** physStandingSound and the stage cover beats interactively in Learn. The textbook has no static plot for P2's numbers.
- **Text equivalent:** Adding 258 Hz and 262 Hz gives a tone whose loudness peaks four times per second, at the 4 Hz difference.
- **Verify first:** Zoomed waveforms need a down-sampled or schematic frequency; label the plot as schematic if the real frequencies are not drawn.

#### P6-10 · Crests bunch ahead of a moving source
**medium** · effort S · static diagram · textbook · anchor **P2** (after)
> For a source approaching a stationary observer in still air, later crests start closer to the observer;
- **Shows:** A moving source drawn at four equally spaced positions with circular wavefronts emitted at each, centres offset in the direction of motion. Spacing ahead is labelled shorter, behind longer, with the stationary observer ahead. A caption notes that the speed of the wavefronts is the same everywhere.
- **Why here:** The prose describes later crests starting closer. The classic nested-circle picture makes that obvious and heads off 'the sound moves faster'. The Learn stage animates this, but the textbook has none.
- **Purposes:** mechanism, misconception-repair, geometry · **Build with:** physics-art
- **Existing:** The Learn stage has a Doppler tab; the textbook surface has no diagram.
- **Text equivalent:** Wavefronts from a moving source are closer together ahead of it and farther apart behind it, while each front still expands at the sound speed.

#### P6-11 · Buys Ballot's train experiment
**low** · effort S · timeline · both · anchor **history** (beside)
> Trumpeters on a train
- **Shows:** An original schematic of a train with trumpeters approaching and leaving a listener beside the track, with pitch labelled about a half-tone higher approaching and lower leaving. A public-domain portrait or print is optional.
- **Why here:** The story is an experiment that can be pictured simply and shows the real-world scale of the shift.
- **Purposes:** historical-biographical · **Build with:** physics-art
- **Existing:** none; history strips are text.
- **Text equivalent:** Listeners by the track heard a train's trumpet note about a half-tone higher as it approached and a half-tone lower as it left.
- **Vetted source:** Doppler · “Ueber das farbige Licht der Doppelsterne und einiger anderer Gestirne des Himmels”, Abhandlungen der königl. böhmischen Gesellschaft der Wissenschaften 5/2 (1842), 465–482 (scan) — https://www.zobodat.at/pdf/Abhandlungen-Boehmische-Ges-Wissenschaften_5_2_0465-0482.pdf
- **Verify first:** Do not use a period engraving of the experiment unless a public-domain source and its provenance are confirmed.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-wave-sound`: Covered by P6-08. A separate longitudinal-parcel illustration would duplicate the stage, which already draws displacement and energy.

</details>

## Electricity and magnetism

### `physics-charge-interactions` — Predict attraction, repulsion, and distance effects

4 spots (2 high) · unit Electric charge, field, and potential

#### P6-12 · Net force along the line between the sources
**high** · effort M · plot · learn · anchor **L4** (after)
> Let x be the distance in metres from +1 μC to a third, positive bead.
- **Shows:** Signed net force on a +bead versus x from 0 to 0.30 m. One curve rising to +infinity near x = 0 (pushed right), one to -infinity near x = 0.30 m, with a single zero crossing at x = 0.10 m. Two thin component curves (from +1 μC and +4 μC) cross at that point. Points are marked at x = 0.15 m (the 'halfway' case, larger source wins 4:1) and at 0.10 m.
- **Interaction:** Optional: choose the sign of the bead and of the right source; the zero moves or disappears (reverse one source and the zero vanishes, with arrows pointing the same way).
- **Why here:** L4 and L5 reason about where two terms balance without drawing them. A signed-force graph turns 'win four to one halfway' and 'equilibrium at 10 cm' into a plot, and the last sentence (reverse one source) shows why no zero remains between opposite charges.
- **Purposes:** graph-reading, multi-representation · **Build with:** figure-kit
- **Existing:** The two-state illustration gives arrows at 10 cm and the figure-kit gives force arrows; neither shows the force as a function of position.
- **Text equivalent:** Between +1 μC and +4 μC, 30 cm apart, the net force on a positive bead goes from pushed right near the left source to pushed left near the right source and is zero at 10 cm from +1 μC.

#### P6-13 · Neutral object attracted by a charged one
**medium** · effort S · annotated illustration · textbook · anchor **P1** (after)
> Charge is measured in coulombs (C). Ordinary objects can gain or lose electrons,
- **Shows:** Two panels: a neutral conductor near a positive rod, with free charge shifted so the near side is negative; and a neutral insulator with local dipoles slightly shifted. The nearer, opposite charge feels the stronger pull (arrow lengths), giving a net attraction. Labels say net charge zero in both.
- **Why here:** The prose says a neutral object can be attracted after charge shifts and separates conductors from insulators in one sentence. The mechanism needs a distance-dependent picture to make sense of why the net force is attractive.
- **Purposes:** mechanism, misconception-repair · **Build with:** physics-art
- **Existing:** none; the existing visuals show only two point charges.
- **Text equivalent:** A charged rod pulls charge in a neutral object toward its near side, and the nearer opposite charge is pulled harder than the farther same-sign charge is pushed, so the net force is attraction.

#### X-01 · Coulomb's 1785 torsion balance plate
**high** · effort L · historical image · textbook · anchor **margin** (beside)
> In his first 1785 memoir, Coulomb used the twist of a calibrated suspension to compare
- **Shows:** Historical engraving from Coulomb's 1785 Premier memoire showing the glass cylinder, calibrated torsion head at top, suspended horizontal insulating needle with pith ball, fixed charged sphere, and graduated degree scale around the glass wall, with clean callouts naming the twist angle (torque) and sphere separation r.
- **Why here:** This part has no history strip, and learners often wonder how anyone could measure micro-newton electrostatic forces in 1785. Seeing the torsion wire turns the abstract inverse-square law into a concrete mechanical measurement linking back to the torque unit.
- **Purposes:** historical-biographical, mechanism, real-world-anchor · **Build with:** history strip image
- **Existing:** none (existing physChargeField and two-state illustration show abstract point beads and force arrows, not measurement apparatus)
- **Text equivalent:** Engraving of Coulomb's 1785 torsion balance showing a suspended horizontal bar inside a graduated glass cylinder whose twist angle measures the electrostatic repulsion between two charged spheres.
- **Verify first:** Confirm exact plate and page from Coulomb's Premier memoire sur l'electricite et le magnetisme (1785) via the Academie des sciences PDF already cited in the margin, check public-domain status (1785 publication; verify no modern scan restriction before bundling offline).

#### P6-14 · Torsion balance schematic
**low** · effort M · real-world photo or schematic · textbook · anchor **margin** (beside)
> In his first 1785 memoir, Coulomb used the twist of a calibrated suspension
- **Shows:** A labelled schematic of a torsion balance: suspension thread, horizontal needle with a charged ball at one end, a second fixed charged ball, a scale around the rim, twist angle marked. A note says that doubling the separation reduces the twist needed.
- **Why here:** The margin note describes an instrument whose twisting thread turns a weak force into an angle. A drawing is the shortest way to show that.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** physics-art
- **Text equivalent:** A torsion balance measures a weak electric force by how far a calibrated thread twists when a charged ball is pushed away from a second one.
- **Verify first:** If a period plate from the 1785 memoir is used, confirm that the scan is public domain and that its plate number is correct; otherwise draw an original schematic.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-charge-interactions`: A +2/-2 μC pair at 0.30 m is a two-bead picture that the existing two-state illustration already shows.

</details>

### `physics-electric-field` — Add field vectors before applying a test charge

3 spots (0 high) · unit Electric charge, field, and potential

#### P6-15 · Force depends on probe, field does not
**low** · effort S · comparison · learn · anchor **L5** (after)
> Divide each signed force by its own signed charge. Both give +2.0 × 10⁵ N/C.
- **Shows:** Three field-point frames at the same place 0.30 m right of +2 μC: no probe (field arrow +2.0 × 10⁵ N/C), +1 nC probe (force +2.0 × 10⁻⁴ N), -3 nC probe (force -6.0 × 10⁻⁴ N). The field arrow is the same length in each and the force arrow changes. A small bar chart plots F/q for both probes landing at the same +2.0 × 10⁵ N/C.
- **Why here:** The existing illustration already shows the probes with force arrows, but L5's division is only in words. A chart of F against q with slope E ties the pieces together.
- **Purposes:** multi-representation, misconception-repair · **Build with:** two-state illustration
- **Existing:** The two-state illustration shows both probes and forces, and physChargeField removes the test charge. This would be an upgrade that adds the F-q line, not a second illustration.
- **Text equivalent:** Force on a probe is proportional to its signed charge: +2.0 × 10⁻⁴ N for +1 nC and -6.0 × 10⁻⁴ N for -3 nC, each giving +2.0 × 10⁵ N/C.
- **Verify first:** Consider adding as a third caption to the existing illustration instead of a new visual.

#### P6-16 · Component arrows at the origin
**low** · effort S · annotated illustration · textbook · anchor **P2** (upgrade existing)
> Consider the origin with a +1 μC source at (−1, 0) m and a −1 μC source at (0, +1) m.
- **Shows:** x-y axes with +1 μC at (-1, 0) and -1 μC at (0, +1). At the origin draw E1 = (+9000, 0) and E2 = (0, +9000) N/C, the tip-to-tail sum (+9000, +9000) with magnitude 9000√2, and the force on a -1 μC test charge (-9, -9) mN pointing opposite to the field.
- **Why here:** The part has a diagram with two contributions, which is the right choice. The upgrade is to check that the figure carries the lesson's coordinates and the reversed force on a negative test charge, which is a sign trap.
- **Purposes:** geometry, worked-example-step · **Build with:** graph data
- **Existing:** part.diagram 'Two field contributions at the same observation point' and a custom concept visual already do most of this.
- **Text equivalent:** At the origin the two fields are (+9000, 0) and (0, +9000) N/C, summing to (+9000, +9000), and a -1 μC charge feels (-9, -9) mN.
- **Verify first:** Read the diagram description in physics-electric-fields.mjs to see whether the test-charge force arrow is already drawn.

#### P6-17 · Midpoint of equal and opposite sources
**medium** · effort S · comparison · textbook · anchor **worked** (inside worked reasoning)
> At the midpoint between equal positive sources, predict the electric field and the direction of the force
- **Shows:** Side-by-side midpoint pictures for two like charges and for a +/- pair: arrows at the midpoint from each source, summing to zero in the first and doubling in the second, with a field-line sketch behind each. Tagged to the checkpoint and to the next part's V versus E contrast.
- **Why here:** The worked example and the checkpoint test opposite cases of the same geometry, and the next part reuses them for V. One comparison picture lets the learner see the cancellation and the doubling and prepares the scalar-versus-vector contrast.
- **Purposes:** worked-example-step, misconception-repair, transfer-bridge · **Build with:** physics-art
- **Existing:** physChargeField and physPotentialCap (midpoint E/V cancellation) cover this interactively. A static textbook version is not present.
- **Text equivalent:** At the midpoint between equal positive sources the two field arrows oppose and cancel, and between equal opposite sources they point the same way and add.

**Notes on existing visuals**

- *two-state lesson illustration and physChargeField* — Both cover the probe-swap idea; the part is well served on Learn. **Suggestion:** Spend any new effort on the textbook (P6-17) and not on another Learn picture.

### `physics-electric-potential` — Separate field arrows from voltage readings

3 spots (1 high) · unit Electric charge, field, and potential · history strip: 1828, George Green

#### P6-18 · Sign chain for the electron between plates
**medium** · effort S · static diagram · learn · anchor **L4** (after)
> The electron has charge −1.6 × 10⁻¹⁹ C. Multiplying by the negative field component
- **Shows:** A step chain along the plate gap: V rising 0 to 100 V; E_x = -5000 V/m (arrow to the left); q = -1.6 × 10⁻¹⁹ C; F_x = qE_x positive (arrow to the right); ΔU = qΔV = -1.6 × 10⁻¹⁷ J; K gain +1.6 × 10⁻¹⁷ J = 100 eV. Each sign is coloured and each arrow's direction is shown next to its sign.
- **Why here:** L3 to L5 pass through four sign flips. Existing illustrations show the final field and force but not each sign. This is a worked-step picture, not another scene.
- **Purposes:** notation-decoding, worked-example-step · **Build with:** two-state illustration
- **Existing:** The existing two-state illustration and the stage 'What does zero mean?' show voltage, field and force. The step chain is not drawn.
- **Text equivalent:** Voltage rises left to right, the field points left, the electron's negative charge makes the force point right, and its potential energy falls by 1.6 × 10⁻¹⁷ J.
- **Verify first:** Could be folded into the reveal caption of the existing illustration instead.

#### P6-19 · Voltage map and field vector: zero versus slope
**high** · effort M · small multiples · textbook · anchor **P2** (after)
> With zero potential at infinity, one point source contributes V = kq/r. At the midpoint
- **Shows:** Two panels on the line through two sources: like charges (V curve with a valley between, positive at the midpoint, field arrow zero where V has its minimum) and opposite charges (V crossing zero at the midpoint with a steep slope, field arrow nonzero there). Dots mark the midpoints with V and E values printed.
- **Why here:** P2 says that a value of zero and a slope of zero answer different questions. The statement is a graph-reading idea. The existing figure-kit covers it interactively but only in Learn. A static V(x) plot gives the textbook the same reading.
- **Purposes:** graph-reading, misconception-repair, multi-representation · **Build with:** graph data
- **Existing:** physPotentialCap and the stage cover midpoint E/V cancellation interactively. Textbook has no plot.
- **Text equivalent:** Between equal like charges V is positive with zero slope at the midpoint; between equal opposite charges V is zero at the midpoint but its slope, and therefore the field, is nonzero.

#### P6-20 · Contour map of voltage
**low** · effort M · annotated illustration · both · anchor **history** (beside)
> A single number at each point
- **Shows:** Equipotential contours for two charges with gradient arrows crossing them at right angles and spacing labelled to show where a small step causes a big change. Original schematic; Green's title page only if a public-domain source is found.
- **Why here:** The strip ends with a contour map idea ('closely spaced contours a volt apart') with no map.
- **Purposes:** historical-biographical, new-concept · **Build with:** graph data
- **Existing:** none; this is a different object from the midpoint comparison.
- **Text equivalent:** Closely spaced voltage contours mean a steep potential change, so a strong field, and the field crosses each contour at a right angle.
- **Vetted source:** Green · An Essay on the Application of Mathematical Analysis to the Theories of Electricity and Magnetism (1828), §1, transcription of the Crelle reprint — https://arxiv.org/pdf/0807.0088
- **Verify first:** Any image of Green's essay needs confirmed public-domain scan and page; otherwise do not include.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-electric-potential`: A single signed energy change (2 μC through a 3 V drop) is a one-line calculation and a picture would be decoration.

</details>

### `physics-capacitance` — Explain what a capacitor stores

2 spots (0 high) · unit Electric charge, field, and potential

#### P6-21 · Charging a plate pair, one bit at a time
**medium** · effort M · animation · learn · anchor **L1** (before)
> The first bit of charge is easy to separate onto two empty plates.
- **Shows:** Two parallel plates with charge shuttled from one to the other in steps. A counter shows Q, plate voltage V = Q/C, and a bar for the work of the next bit (V times dQ) growing each step. Field arrows between the plates lengthen with Q.
- **Interaction:** Stepper or slider for Q from 0 to 60 μC with the battery at 6 V and C = 10 μF. Static fallback shows four chosen charge levels side by side.
- **Why here:** L1 explains why the factor one-half exists with 'each later bit must be moved against a stronger field'. This is the process the existing triangle illustration depends on, but nothing shows it before the graph appears in L4.
- **Purposes:** mechanism, new-concept · **Build with:** figure-kit
- **Existing:** The two-state illustration is a Q-V area picture, and physPotentialCap shows connected versus isolated plates; neither shows the incremental-work mechanism.
- **Text equivalent:** At each charge level the next small bit of charge costs V = Q/C of work, which grows from 0 to 6 V per coulomb as Q goes from 0 to 60 μC.
- **Verify first:** Motion is not required; steps by slider already satisfy reduced motion.

#### P6-22 · Isolated versus connected capacitor, doubled capacitance
**medium** · effort S · two-state predict/reveal · textbook · anchor **worked** (inside worked reasoning)
> A different 2 μF capacitor is charged to 6 V and disconnected. Double its capacitance
- **Shows:** Before: 2 μF plates holding +12 μC and -12 μC at 6 V. After, two branches: isolated (capacitance 4 μF, charge still 12 μC, voltage 3 V) and battery attached (4 μF, 6 V, charge 24 μC). Labels carry the numbers from the worked text.
- **Why here:** The worked example hinges on what is held constant, charge or voltage. Two branches with their held-fixed quantity highlighted make that choice visible.
- **Purposes:** worked-example-step, misconception-repair · **Build with:** two-state illustration
- **Existing:** physPotentialCap has an isolated-versus-connected switch for plate separation. This is a static, textbook-placed view with the worked numbers.
- **Text equivalent:** Doubling an isolated 2 μF capacitor at 12 μC makes 4 μF at 3 V; with the 6 V battery attached the charge would double to 24 μC instead.
- **Verify first:** 24 μC for the connected branch is derived here from Q = CV, not stated in the packet; confirm before building.

**Notes on existing visuals**

- *two-state lesson illustration (Q-V triangle)* — It carries the L4 and L5 numbers well, but L1 and L2 (why a half) come before it and have no visual. **Suggestion:** Place the stepped charging figure (P6-21) at L1 and keep the triangle for L4.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-capacitance`: The Learn triangle illustration already carries the 6 V, 60 μC, 180 μJ picture. A textbook version would repeat it; P6-22 covers the one worked case.

</details>

### `physics-current-voltage` — Distinguish current, voltage, and power

4 spots (1 high) · unit Current, resistance, and DC circuits

#### P7-01 · Two ammeters, one lamp: what flows in and out
**high** · effort S · two-state predict/reveal · learn · anchor **L1** (before)
> Put an ammeter on each side of a glowing lamp in a closed circuit.
- **Shows:** Setup state: a closed loop with a 120 V source, a 60 W lamp and an ammeter on each side, both readings shown as '?'. Reveal state: both read 0.50 A, with the lamp annotated 0.50 C/s in, 0.50 C/s out, and 60 J/s leaving as light and heat. Charge arrows are the same length on both sides, and a 'not used up' note sits at the lamp.
- **Why here:** L1 and L2 ask the learner to commit to what the two meters read, and the common wrong model is that current is consumed by the lamp. A setup then reveal picture separates the charge flow, which is conserved, from the energy transfer, which is not. Check first whether the existing two-state illustration already draws exactly this.
- **Purposes:** predict-then-reveal, new-concept, misconception-repair · **Build with:** two-state illustration
- **Existing:** A two-state illustration exists for this part and physCircuitSwitch covers branches. I did not open physics-lesson-illustrations.mjs to confirm whether it shows the two ammeters. If it does, make this an upgrade of that drawing.
- **Text equivalent:** A closed loop with a 120 V source and a 60 W lamp: both ammeters read 0.50 A, so the charge flow is the same on each side while 60 joules per second leave as light and heat.
- **Verify first:** Read the existing illustration in physics-lesson-illustrations.mjs for physics-current-voltage before building.

#### P7-02 · Unit chain: J/s divided by J/C gives C/s
**medium** · effort S · annotated illustration · learn · anchor **L3** (beside)
> Current measures charge flow per second. A watt is a joule per second
- **Shows:** A horizontal unit-bookkeeping strip. The 60 W lamp is drawn as 60 J/s, the 120 V supply as 120 J/C, and the quotient as 0.50 C/s, with the joule units visibly cancelling. Underneath, 0.50 C/s is stretched to 1800 C over 3600 s and then to 216 000 J at 120 J/C.
- **Why here:** L3 and L4 do a chain of unit cancellations that is easy to follow once and hard to reuse. A drawn chain ties watt, volt and ampere to a single energy-per-charge and charge-per-time picture, and carries the second route in L5 as well.
- **Purposes:** notation-decoding, multi-representation · **Build with:** physics-art
- **Existing:** none for the unit chain. The lesson note is text only.
- **Text equivalent:** 60 joules per second divided by 120 joules per coulomb is 0.50 coulomb per second; over 3600 seconds that is 1800 coulombs and 216 000 joules.

#### P7-03 · Title page of Ohm's Die galvanische Kette
**low** · effort L · historical image · textbook · anchor **margin** (beside)
> Ohm turned a circuit into a quantitative model
- **Shows:** The title page or a page of equations from Ohm's 1827 book, with a caption linking it to V = IR.
- **Why here:** The margin cites a Smithsonian Libraries digital copy. A real page makes the 'quantitative model' claim tangible.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Existing:** none. The margin is text only.
- **Text equivalent:** Title page of Ohm's 1827 book Die galvanische Kette.
- **Verify first:** Confirm the Smithsonian Libraries scan is public domain and can be bundled offline. Choose the page from the cited copy and do not assert provenance without checking it.

#### X-15 · Ohm's thermocouple-and-torsion-galvanometer circuit bench
**low** · effort L · historical image · textbook · anchor **margin** (beside)
> Ohm’s 1827 Die galvanische Kette organized circuit quantities mathematically. The proportional relation for an
- **Shows:** Historical diagram or facsimile from Georg Simon Ohm's 1826/1827 work (Die galvanische Kette or his thermocouple wire-length experiment) showing a steady bismuth-copper thermocouple source (avoiding polarising battery drift), test wires of different lengths, and magnetic torsion needle.
- **Why here:** This part has no history strip, and students often assume V = IR was measured with modern batteries and digital multimeters. Seeing Ohm's steady-temperature thermocouple source explains why maintaining constant V was itself a crucial experimental breakthrough.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Text equivalent:** Historical apparatus diagram illustrating Georg Simon Ohm's steady thermocouple circuit and magnetic torsion needle used to measure current across wires of different lengths.
- **Verify first:** Check the Smithsonian Libraries copy of Ohm's Die galvanische Kette (1827, already cited in margin) and Ohm's 1826 Schweigger's Journal apparatus plate; confirm which publication contains the apparatus figure and verify public-domain status.

**Notes on existing visuals**

- *physCircuitSwitch* — This figure is placed on current-voltage, resistor-network and Kirchhoff with the same prompt about parallel sharing. It fits resistor-network best. **Suggestion:** Give each part its own preset or prompt tied to the lesson numbers (60 W lamp, 4 Ω and 12 Ω, 9 V and 3 V loop).

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-current-voltage`: The 6 Ω to 12 Ω comparison is two numbers and a sentence. The physCircuitSwitch figure already handles it.

</details>

### `physics-resistor-network` — Find the paths before reducing the resistors

3 spots (2 high) · unit Current, resistance, and DC circuits

#### P7-04 · Series and parallel with the same two resistors, level diagram
**high** · effort M · small multiples · both · anchor **L2** (upgrade existing)
> Predict before reading on. Use a 4 Ω resistor, a 12 Ω resistor and an ideal 12 V supply.
- **Shows:** After the reveal, the two circuits side by side. Each has its own potential-level strip: series shows 12 V, 9 V, 0 V with drops 3 V and 9 V at 0.75 A, and parallel shows both resistors spanning 12 V with 3 A and 1 A and a 4 A junction total. Bar widths show current and bar heights show voltage drop, so large R means large drop in series and small current in parallel.
- **Why here:** L3 and L4 give opposite answers to the same question: the larger resistor gets the larger drop in series and the smaller current in parallel. Voltage as height and current as width lets the learner see the reversal and the 3 Ω equivalent in L5.
- **Purposes:** multi-representation, graph-reading, misconception-repair · **Build with:** two-state illustration
- **Existing:** A two-state illustration shows the two drawings. I did not check whether it carries drops and currents. This adds the level and flow encoding rather than a new circuit drawing.
- **Text equivalent:** Series: 0.75 A through both, drops 3 V and 9 V. Parallel: 12 V across both, 3 A through 4 ohms and 1 A through 12 ohms, 4 A total.
- **Verify first:** Read the existing two-state illustration for this part first.

#### P7-06 · Same circuit drawn three ways: nodes make parallel
**high** · effort M · comparison · textbook · anchor **P1** (before)
> An ideal wire connects all points along it at the same potential.
- **Shows:** One circuit with two resistors redrawn with wires stretched and bent into three layouts, with each node coloured on every wire segment attached to it. The two resistors share the same two colours at their ends in every layout, so they are parallel even when drawn at different angles. A series contrast shows a node with only two attachments.
- **Why here:** P1 says parallel means spanning the same two nodes 'even if drawn at different angles', and the usual error is to judge by the drawing. Colouring nodes makes the topology rule visible.
- **Purposes:** new-concept, geometry, misconception-repair · **Build with:** physics-art
- **Existing:** none known. The existing illustrations use one fixed layout, as far as I can tell from the packet.
- **Text equivalent:** The same two resistors drawn three ways keep the same two end nodes, so they remain in parallel however the wires are drawn.

#### P7-05 · Reduce the network step by step
**medium** · effort M · static diagram · textbook · anchor **P2** (inside worked reasoning)
> The ideal 12 V source feeds a common 2 Ω resistor, then a 6 Ω route
- **Shows:** Three stacked schematics of the 12 V, 2 Ω, 6 Ω parallel 3 Ω network. First the real network, then 6 Ω parallel 3 Ω replaced by 2 Ω, then a single 4 Ω. Beside each, the current found going back up: 3 A in the source, 6 V across the 2 Ω, 6 V across the parallel pair, and 1 A and 2 A in the branches.
- **Why here:** P2 gives a five-step recipe in prose, reduce then back-substitute, which is easy to lose. Going down and back up in pictures anchors the method and matches the investigation's closed state (6 V, 1 A, 2 A).
- **Purposes:** worked-example-step, notation-decoding · **Build with:** graph data
- **Existing:** part.investigation reveals node voltages and currents with a table. It does not show the reduction sequence.
- **Text equivalent:** The network reduces from 2 ohms plus 6 and 3 in parallel, to 2 plus 2, to 4 ohms; 3 A flows, 6 V is lost in the 2 ohm resistor and 6 V remains across the branches.

### `physics-kirchhoff` — Use a junction and a loop to check your solution

3 spots (1 high) · unit Current, resistance, and DC circuits

#### P7-07 · Walk the loop: potential staircase 0, 9, 6, 4, 0 V
**high** · effort M · two-state predict/reveal · learn · anchor **L4** (after)
> The loop equation is 9 − 3 − 2I − 4I = 0 in volts
- **Shows:** Setup: the loop schematic with 9 V and 3 V batteries opposing, 2 Ω and 4 Ω, a start point at the 9 V battery's negative terminal, and an arrow for the assumed I and walking direction. Reveal: beside it a potential-versus-position staircase that jumps +9 V, drops 3 V, then 2 V and 4 V back to 0 V, with the levels 0, 9, 6, 4 and 0 V labelled at the schematic points.
- **Why here:** L4 narrates the staircase in words (0, 9, 6, 4, 0). L2 asks for the 4 Ω drop. A picture linking each wire point to its level makes the loop rule a literal return to the starting height, and shows the 3 V battery as a downhill step.
- **Purposes:** multi-representation, geometry, predict-then-reveal · **Build with:** two-state illustration
- **Existing:** A two-state illustration and a maths lab panel exist. I did not check whether either draws the staircase; if not, this is the missing graph link.
- **Text equivalent:** Going round the loop the potential is 0, 9, 6, 4 and back to 0 volts, so the current is 1 A and the 4 ohm drop is 4 V.
- **Verify first:** Check physics-lesson-illustrations.mjs and physics-math-labs.mjs for physics-kirchhoff.

#### P7-08 · Power ledger: 9 W in, 2 + 4 + 3 W out
**medium** · effort S · plot · learn · anchor **L5** (after)
> The 9 V battery supplies 9 W. The resistors dissipate 2 W and 4 W.
- **Shows:** A single stacked bar: 9 W supplied by the 9 V battery split into 2 W (2 Ω), 4 W (4 Ω) and 3 W absorbed by the 3 V battery, with an arrow into its positive terminal. A faint mirrored bar shows I = −1 A giving the same split.
- **Why here:** L5 asks the learner to see a battery as an absorber, which contradicts the model that batteries always supply. A power ledger turns the sign of V·I into a visible direction.
- **Purposes:** summary-or-recap, multi-representation · **Build with:** graph data
- **Text equivalent:** Supplied 9 watts equals 2 plus 4 plus 3 watts, where the 3 volt battery absorbs 3 watts.

#### P7-09 · Junction with three branches and signed arrows
**medium** · effort S · static diagram · textbook · anchor **P2** (before)
> Let a junction at potential V connect to a fixed +8 V node through 2 Ω
- **Shows:** A junction at V with a branch to +8 V through 2 Ω, a branch to +4 V through 4 Ω and a branch to ground through 4 Ω. Arrows are drawn incoming for the first two and outgoing for the last. After solving, each branch is labelled +1.5 A, −0.25 A and +1.25 A, and the −0.25 A arrow is drawn flipped with a dashed original.
- **Why here:** P2 and P3 describe a network, a choice of arrow directions and a negative result entirely in prose. Seeing the chosen arrows next to the signed answers resolves the sign confusion that the checkpoint tests.
- **Purposes:** notation-decoding, geometry · **Build with:** physics-art
- **Existing:** physCircuitSwitch has Kirchhoff residuals but a different circuit. The worked example is a bare junction, which could share this diagram.
- **Text equivalent:** A junction with branches to 8 V, 4 V and ground; the currents are 1.5 A and −0.25 A in and 1.25 A out, and the negative sign means 0.25 A actually flows toward the 4 V node.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-kirchhoff`: The walking-voltmeter idea is covered by the P7-07 staircase. A separate picture would repeat it.

</details>

### `physics-capacitor-time` — Predict a capacitor’s change after switching

4 spots (1 high) · unit Current, resistance, and DC circuits · history strip: 1749, Benjamin Franklin

#### P7-12 · Contact sheet of voltmeter photographs
**low** · effort S · small multiples · learn · anchor **L1** (before)
> Imagine photographing a capacitor voltmeter at one-second intervals. At first its reading
- **Shows:** A strip of six voltmeter faces at 0, 1, 2, 3, 4 and 5 s (0, 5.69, 7.78, 8.55, 8.84, 8.94 V), each with a bar of the remaining gap to 9 V and the change since the previous frame shrinking.
- **Why here:** L1 asks the learner to imagine this image. Drawing it fixes the claim that each frame changes less, before any formula appears. It works in the learner's meter terms rather than a graph.
- **Purposes:** mechanism, graph-reading · **Build with:** physics-art
- **Existing:** Partly overlaps P7-10's reveal. Build one or the other as primary; this is the lighter static option.
- **Text equivalent:** Six meter readings 0, 5.69, 7.78, 8.55, 8.84 and 8.94 volts at one-second steps, each change smaller than the last.
- **Verify first:** The packet gives only the 1 s, 2 s gap and 5 s values. I computed 9(1 − e^−t) for t = 2, 3, 4; recompute before use.

#### P7-10 · Sketch-your-curve predict step for the capacitor voltage
**high** · effort M · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. Connect an uncharged 100 μF capacitor through 10 kΩ
- **Shows:** Setup: blank axes for capacitor voltage 0 to 9 V against 0 to 5 s, with the 9 V line dashed, the circuit at the side and a drag handle for the learner's guess at 1 s and 5 s. Reveal: the exponential through 5.69 V at 1 s and 8.94 V at 5 s, with equal-time gaps shown shrinking by 1/e.
- **Interaction:** Learner drags two points for the 1 s and 5 s readings, then reveals the true curve and the per-second gaps.
- **Why here:** L2 asks whether the meter gains the same volts each second, and the typical guess is a straight line. Committing graphically then comparing makes the shrinking-gap idea concrete before L4 explains it.
- **Purposes:** predict-then-reveal, graph-reading · **Build with:** figure-kit
- **Existing:** The stage 'Where did the nine volts go?' and physRcDecay show the curve but need the learner to run them. I did not check whether either has a commit step before the reveal; if so, this is a small tweak.
- **Text equivalent:** The capacitor voltage reads 5.69 V after 1 s and about 8.94 V after 5 s, so it gains fewer volts each second.
- **Verify first:** Open the stage in physics-stages-em.mjs and the physRcDecay registration to check for an existing prediction step.

#### P7-11 · Charge and discharge curves with 63% and 37% marks
**medium** · effort S · plot · textbook · anchor **P2** (after)
> The product RC has units (V/A)(C/V) = s. After one time constant
- **Shows:** Two curves on shared time axes in units of τ, 0 to 5τ: charging toward the source voltage with markers at 63%, 86%, 95%, and discharging from the start value with 37%, 14%, 5%. Include current as a dashed curve and mark that the tangent at t = 0 reaches the final value at τ.
- **Why here:** P2 gives two percentages from the same e^−1 and warns that 63% is not 100%. Putting both on one axis shows that they are one number, and the tangent shows why τ is a natural unit.
- **Purposes:** graph-reading, misconception-repair · **Build with:** graph data
- **Existing:** physRcDecay shows charging and discharging in the Learn lesson. This is a static textbook graph; the packet lists no textbook graph for this part.
- **Text equivalent:** Charging reaches about 63% of its change at one time constant and discharging falls to about 37%; both are within 1% of finished by 5 time constants.
- **Verify first:** The packet lists no textbook graph for this part; confirm in the source.

#### P7-13 · Leyden jar structure and Franklin's letter
**low** · effort L · historical image · learn · anchor **history** (beside)
> Two bottles share a charge
- **Shows:** A labelled Leyden jar (inner conductor, glass, outer conductor) next to a modern capacitor symbol, plus optionally the first page of Franklin's 29 April 1749 letter.
- **Why here:** The history strip describes conducting surfaces separated by glass in words only. A cross-section links Franklin's jar to the modern capacitor in the lesson.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Existing:** The history strip has no images.
- **Text equivalent:** A Leyden jar with a conducting layer inside and outside separated by glass, shown beside a capacitor symbol.
- **Vetted source:** Franklin · Letter to Peter Collinson, 29 April 1749, Founders Online — https://founders.archives.gov/documents/Franklin/01-03-02-0148
- **Verify first:** Locate a public-domain drawing, preferably from the Founders Online or Smithsonian sources cited, and confirm licence. Do not state which jars Franklin used.

**Notes on existing visuals**

- *physRcDecay and stage 'Where did the nine volts go?'* — Both show the curve. The Learn L2 prediction asks for two readings and a comparison of equal-time gains, which may not match the figure's prompt. **Suggestion:** Make the figure's predict step ask for the 1 s and 5 s readings so it matches L2.

### `physics-magnetic-sources` — Read a magnetic field around a current

5 spots (3 high) · unit Magnetic fields, forces, and motion

#### P7-14 · Compass below a north-running wire: setup and reveal
**high** · effort M · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. A long straight wire runs north above a compass.
- **Shows:** Setup: 3-D sketch with the wire running north 2 cm above the compass, 10 A arrow north and Earth's 25 μT arrow on the compass. Reveal: a top view with the 25 μT north arrow, the 100 μT west arrow from its tip, the resultant, and the 76° west of north angle.
- **Why here:** L2 to L5 mix a side view (looking north along the wire for the grip rule) with a top view (for the vector addition). Many learners lose which view they are in, so the picture must show both and state the swap.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Existing:** A two-state illustration exists. I did not check whether it includes the end view of the circle and the top view together. physMagForcePath is about force on a charge, not this setup.
- **Text equivalent:** The wire's 100 microtesla field points west at the compass and adds to Earth's 25 microtesla north field, so the needle points about 76 degrees west of north.
- **Verify first:** Read the existing illustration for this part before designing.

#### P7-15 · Reverse the current, move above: four-case deflection grid
**medium** · effort M · small multiples · learn · anchor **L5** (after)
> Measure the angle θ from north toward west. Its tangent is the westward part
- **Shows:** A 2×2 grid of top-view needle diagrams: current north/south crossed with compass below/above. Each has the 25 μT north vector and the 100 μT east or west vector. Two panels show the 76° west and 76° east deflections; the other two show the originals restored.
- **Interaction:** Two toggles, current direction and compass above or below, update the arrows and the angle readout.
- **Why here:** L5 states that flipping either reverses the westward part and flipping both restores it. A sign-parity claim is easier to see than to read.
- **Purposes:** interactive-exploration, geometry · **Build with:** figure-kit
- **Text equivalent:** Reversing the current or moving the compass above the wire turns the needle 76 degrees east of north; doing both returns it to 76 degrees west.

#### P7-16 · Field circles around a wire and through a loop and coil
**high** · effort M · annotated illustration · textbook · anchor **P1** (after)
> The magnetic field B is a vector measured in teslas (T). A small compass
- **Shows:** Three panels in one frame: a straight wire with circular field lines and a tangent arrow with spacing that grows with r, a loop with a thumb arrow through the centre, and a solenoid with a uniform interior and closed return lines. Each uses a right-hand grip inset, with current into or out of the page marked with dot and cross.
- **Why here:** The textbook describes three field patterns in P1 and P2, including 'closed paths' and 'poles come in pairs', and the packet lists no graph or diagram for this part.
- **Purposes:** new-concept, geometry · **Build with:** physics-art
- **Existing:** The Learn two-state illustration covers the compass case. The worked example (current out of the page) would benefit from the dot/cross legend.
- **Text equivalent:** Field lines form circles around a straight current, run through the centre of a loop by the right-hand rule, and are nearly uniform inside a long coil.
- **Verify first:** Confirm in the source that the textbook has no diagram for this part.

#### X-02 · Ørsted's 1820 compass-under-wire experiment
**high** · effort M · annotated illustration · both · anchor **margin** (after)
> Ørsted’s 1820 pamphlet describes how a wire in a completed circuit deflected a nearby magnetic
- **Shows:** Top-view and end-on historical/apparatus diagram paired with a 19th-century engraving or clean annotated schematic of Ørsted's wire running north-south directly above a magnetic compass needle, showing the needle swinging sideways (westward below the wire for northward current) rather than pointing toward the wire.
- **Why here:** This part has no history strip, and its Learn prediction L2 directly recreates Ørsted's setup (10 A north wire above a compass in Earth's 25 uT north field). Showing the historical arrangement directly anchors why magnetic fields circulate around currents rather than pulling radially.
- **Purposes:** historical-biographical, geometry, misconception-repair · **Build with:** history strip image
- **Existing:** none (existing physMagForcePath focuses on q(v x B) particle paths rather than Ørsted's compass deflection)
- **Text equivalent:** Illustration of Ørsted's 1820 setup with a straight current-carrying wire aligned north-south above a compass needle, causing the needle to deflect sideways perpendicular to the wire.
- **Verify first:** Verify whether Ørsted's original 1820 Latin pamphlet (Smithsonian Libraries link in margin) contains an illustration; if text-only, source a verified public-domain 19th-century physics textbook engraving of Ørsted's compass setup or draw an original annotated apparatus SVG, and confirm public-domain licence.

#### P7-17 · Ørsted's pamphlet and the 1820 arrangement
**low** · effort L · historical image · textbook · anchor **margin** (beside)
> Ørsted watched a compass turn
- **Shows:** A page from the Experimenta circa effectum conflictus electrici in acum magneticam with its experimental figure, if one exists, and the learner's compass-below-wire arrangement redrawn beside it.
- **Why here:** The margin says the effect depended on arrangement. A historical figure next to the lesson's drawing shows the lineage.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Text equivalent:** Page from Ørsted's 1820 pamphlet on the effect of an electric current on a magnetic needle.
- **Verify first:** Find a figure in the cited Smithsonian Libraries copy and confirm licence. Do not assume the pamphlet contains a drawing.

**Notes on existing visuals**

- *physMagForcePath* — It is placed on the magnetic sources part, where the lesson is about field direction around a wire, not force on a charge. **Suggestion:** Check the placement; a figure about field around a wire would suit better. Not verified in the source.

### `physics-magnetic-force` — Use the charge sign and the perpendicular component

3 spots (1 high) · unit Magnetic fields, forces, and motion

#### P7-19 · Velocity split into parallel and perpendicular parts
**medium** · effort S · static diagram · learn · anchor **L1** (before)
> Imagine a charged bead moving along a magnetic field line, then receiving
- **Shows:** B drawn as a vertical arrow, a velocity at angle θ, and its two components v∥ = v cos θ and v⊥ = v sin θ; the force arrow is drawn perpendicular to both. Tick values for the lesson's 90° and 30° cases are marked: 2.0 × 10⁵ and 1.0 × 10⁵ m/s.
- **Why here:** L1 and L4 use the perpendicular component without drawing it. 'Only motion across the field matters' is a geometric statement and the 30° halving in L4 is easy to accept without understanding.
- **Purposes:** geometry, new-concept · **Build with:** physics-art
- **Existing:** part.schematic shows the 90° case only. The figure-kit lets the learner tilt v but I do not know whether it draws the split.
- **Text equivalent:** At 30° to the field only the perpendicular part 1.0 × 10⁵ m/s of the 2.0 × 10⁵ m/s velocity gives force, which is half the maximum 1.6 × 10⁻¹⁴ N.

#### P7-18 · Right-hand rule in 3-D with sign flip
**high** · effort M · interactive figure · learn · anchor **L3** (after)
> The magnetic force is q(v × B). Curl the fingers of your right hand
- **Shows:** A 3-D axes view: v to the right, B out of the page, curled fingers sweeping from v to B, and the thumb/force pointing down for a proton. A charge-sign toggle flips the force to up for the electron. A tilt control shows B at an angle and the perpendicular component.
- **Interaction:** Learner toggles proton/electron and tilts the angle θ; the force arrow, \|F\| readout and the sin θ component bar update.
- **Why here:** L3 is the one place the direction rule is taught and it relies on imagined hand motion between right and out-of-page vectors. physMagForcePath shows a top-view result, not the 3-D fingers geometry.
- **Purposes:** geometry, notation-decoding, misconception-repair · **Build with:** figure-kit
- **Existing:** physMagForcePath already lets the learner flip charge and tilt v. This spot is only the hand-rule geometry and the component split; consider extending that figure rather than adding a new one.
- **Text equivalent:** For a proton moving right in a field out of the page the force points down; for an electron it points up, and the force size scales with sin θ.
- **Verify first:** Check physics-visual-ui.mjs and the two-state illustration, since a custom concept visual already exists for this part.

#### P7-20 · Axis frame: right × up = out, right × into = up
**low** · effort S · static diagram · textbook · anchor **P1** (after)
> The force magnitude is \|q\|vB sin θ, where θ is the angle between velocity
- **Shows:** A right-handed frame with right, up and out-of-page axes, and the two cross products from P1 drawn as small 3-D triads with a dot and cross legend for out and into the page.
- **Why here:** P1 states two cross-product results in words that are easy to mis-recall. The checkpoint (negative charge, field into page) relies on exactly those.
- **Purposes:** notation-decoding, geometry · **Build with:** physics-art
- **Existing:** part.schematic covers one case. This is the frame legend that all the other cases share.
- **Text equivalent:** In a right-handed frame, right crossed with up gives out of the page and right crossed with into the page gives up.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-magnetic-force`: The parallel-velocity case is a single sentence, and P7-19 and the existing figure cover it.

</details>

### `physics-magnetic-paths` — Connect bending and motor torque to mechanics

6 spots (3 high) · unit Magnetic fields, forces, and motion · history strip: 1897, J. J. Thomson

#### P7-21 · Proton and electron entering the field: sketch the first bend
**high** · effort M · two-state predict/reveal · learn · anchor **L2** (before)
> Predict before reading on. A proton and an electron enter a uniform 0.10 T field
- **Shows:** Setup: two particles entering a 0.10 T into-page field at 1.0 × 10⁶ m/s from the left. Reveal: the proton arcs up with radius 10.4 cm and the electron arcs down with a radius about 1836 times smaller (0.057 mm); an inset zooms the electron's circle, since it is invisible at the proton's scale.
- **Why here:** L2 asks for direction and the radius ratio. The answer involves a factor of 1836 that no single-scale drawing can show, so a two-scale reveal is the honest picture. L5 then ties it to a mass spectrometer.
- **Purposes:** predict-then-reveal, scale-or-magnitude, geometry · **Build with:** two-state illustration
- **Existing:** The stage 'One speed, three paths' and a two-state illustration exist. I did not check whether the stage includes an electron and a scale break; if not, this adds the missing magnitude contrast.
- **Text equivalent:** The proton bends up on a circle of radius about 10.4 cm and the electron bends down on a circle about 1836 times smaller.
- **Verify first:** Check the existing stage's particle choices and scales.

#### P7-22 · Helix from a velocity split along B
**medium** · effort L · animation · learn · anchor **L5** (after)
> The proton is about 1836 times as massive as the electron. Divide its radius
- **Shows:** A 3-D helix about a field-line axis, with the velocity split into v⊥ driving the circle (r = mv⊥/\|q\|B) and v∥ producing a constant drift along B. A top view shows the circle and a side view shows the straight-line drift of the axis.
- **Interaction:** A slider for the pitch angle changes the radius and the drift per revolution; a step control replaces autoplay.
- **Why here:** L5 and P1 give 'use only perpendicular speed' and 'turns a circle into a helix' in one sentence each. Circle plus drift is a mechanism that needs to be seen from two views.
- **Purposes:** mechanism, geometry · **Build with:** physics-stage
- **Existing:** The stage and physMagForcePath cover planar circles; I could not confirm whether either shows drift along B.
- **Text equivalent:** A particle with a velocity component along the field drifts at constant speed along B while circling at the radius set by the perpendicular speed, tracing a helix.
- **Verify first:** Confirm that the existing stage does not already show a helix.

#### X-16 · Mass spectrometer ion-separation chamber schematic
**medium** · effort S · real-world photo or schematic · both · anchor **L5** (after)
> The proton is about 1836 times as massive as the electron. Divide its radius by
- **Shows:** Clean real-world cutaway schematic of a magnetic-sector mass spectrometer: ion source and velocity selector feeding equal-speed, equal-charge ions into a uniform B-field chamber (into the page), where lighter ions curve onto a tighter semicircular radius r = mv/(\|q\|B) and heavier isotopes land farther along the detector plate.
- **Why here:** L5 explicitly introduces the mass spectrometer and links to the fieldwork study 'Two marks on a mass spectrum'. Showing the semicircle detector geometry bridges the textbook's r = mv/(\|q\|B) formula directly to real analytical instrumentation.
- **Purposes:** real-world-anchor, mechanism, scale-or-magnitude · **Build with:** new component
- **Existing:** physics-stages-em.mjs ('One speed, three paths') shows J. J. Thomson's collector; a mass-spectrometer isotope-separation schematic highlights the mass-scaling application specifically named in L5.
- **Text equivalent:** Schematic of a magnetic-sector mass spectrometer showing ions of equal charge and speed entering a uniform magnetic field and separating onto different semicircular radii proportional to their mass.
- **Verify first:** Check alignment with the fieldwork study 'Two marks on a mass spectrum' in physics-fieldwork.mjs so ion charge sign and field direction match.

#### P7-23 · Current loop in a field: opposite forces make a couple
**high** · effort M · annotated illustration · textbook · anchor **P2** (after)
> A straight wire segment of length L in uniform B feels a force of magnitude
- **Shows:** A rectangular loop with current in a uniform field with equal and opposite ILB forces on the two sides, the lever arm between them, and the loop normal at several angles. Torque is largest when the normal is perpendicular to the field and zero when parallel. A small inset links to a DC motor sketch.
- **Why here:** P2 explains zero net force but nonzero torque in prose and references the torque chapter; the packet shows no diagram for this half of the part. It is the lesson note's 'how a motor works' claim.
- **Purposes:** mechanism, geometry, real-world-anchor · **Build with:** physics-art
- **Existing:** None found for the loop in the packet. The stage and the figure are about point charges. The checkpoint tests this idea with no picture.
- **Text equivalent:** Equal and opposite forces on opposite sides of a current loop give zero net force but a torque that is largest with the loop normal perpendicular to the field and zero with it parallel.
- **Verify first:** Confirm in the source that no loop diagram exists.

#### X-17 · DC motor armature loop as a magnetic force couple
**high** · effort S · real-world photo or schematic · textbook · anchor **P2** (after)
> A straight wire segment of length L in uniform B feels a force of magnitude
- **Shows:** 3D schematic of a rectangular current-carrying coil sitting between North and South magnet poles: opposite sides carry opposite currents and experience equal-and-opposite ILB forces (up on one side, down on the other) producing a net zero force and a pure turning couple, explicitly cross-referenced to physics-couple.
- **Why here:** P2 and the Lesson note key explicitly explain DC motor torque by calling back to the couple in the torque chapter, yet none of the existing visuals in physics-magnetic-paths draw a current loop or motor coil.
- **Purposes:** real-world-anchor, transfer-bridge, geometry · **Build with:** new component
- **Existing:** none (physMagForcePath and the stage show free point charges, not a current-carrying wire loop)
- **Text equivalent:** Schematic of a rectangular current loop between north and south magnetic poles showing opposite magnetic forces ILB on the two long sides forming a pure torque couple with zero net force.
- **Verify first:** Confirm right-hand rule signs match P2 (conventional current direction, B from N to S, torque zero when loop normal is parallel to B).

#### P7-24 · Thomson's collector arrangement
**low** · effort L · historical image · learn · anchor **history** (beside)
> Steer the rays past the collector
- **Shows:** A schematic of the tube, magnet and collector, ideally redrawn from Thomson's 1897 paper, with the beam steered into the collector versus past it.
- **Why here:** The strip describes a geometric arrangement in words only. A drawing makes the evidence argument concrete and links to the stage's collector choice.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Existing:** The history strip is text only; the stage has its own bead and collector.
- **Text equivalent:** A cathode-ray tube with a magnet bending the beam into a side collector.
- **Vetted source:** Thomson · Cathode Rays, Philosophical Magazine 44 (1897), 293–316, Giunta transcription — https://web.lemoyne.edu/giunta/thomson1897.html
- **Verify first:** Find a public-domain figure from Thomson's 1897 paper or a clearly original redraw. Do not claim it reproduces his apparatus exactly unless checked.

### `physics-magnetic-flux` — Project a magnetic field through an oriented area

3 spots (1 high) · unit Induction and electromagnetic waves

#### P8-01 · Same field, three loop orientations (edge-on, tilted, face-on)
**high** · effort S · small multiples · both · anchor **L1** (before)
> Look at a thin loop edge-on. A field skimming along the face contributes
- **Shows:** Three views of one loop in the same uniform B arrow. Left: loop edge-on to the page with B skimming along its face, with a few field lines drawn passing by without crossing the loop disc (Φ = 0). Middle: loop tilted, with field lines crossing the disc obliquely and the normal n drawn. Right: loop face-on with B parallel to n and the most lines crossing (Φ = +BA). Each panel shows the field-line count crossing the loop and the angle θ between B and n. The lesson's later numbers (0.50 T, 0.040 m²) are not used here, so the figure does not pre-empt the L2 prediction.
- **Why here:** L1 and P1 ask the learner to imagine a loop edge-on, a skimming field, and a normal. This is purely spatial language. A line-crossing picture gives the idea that flux counts lines through the surface before the cos θ rule appears, and it breaks the habit of treating the plane angle as the angle to use.
- **Purposes:** new-concept, geometry, misconception-repair · **Build with:** two-state illustration
- **Existing:** The existing two-state illustration starts at the 30°-above-plane setup and projects B onto the normal. It has no picture of flux as field lines crossing the loop and no zero-flux or maximum-flux anchor cases.
- **Text equivalent:** Three loop orientations in the same field: edge-on with no field lines crossing and zero flux, tilted with some lines crossing, and face-on with the most lines crossing and flux BA.
- **Verify first:** Field-line counting is a heuristic. Keep a caption that the line count is a picture of B·A and not a literal count of lines.

#### P8-03 · Wrong angle versus right angle
**low** · effort S · comparison · learn · anchor **L5** (after)
> Test the angle choice by flattening the field until it lies in the plane.
- **Shows:** Two side-by-side copies of the 30° setup. The left one uses the plane angle (30°) in the cosine and reads 0.017 Wb, crossed out. The right one uses the normal angle (60°) and reads +0.010 Wb. A second small pair shows the field flattened into the plane: the wrong rule gives the maximum and the right rule gives 0. The sign-flip case (normal reversed, Φ = −0.010 Wb, same B) is a third thumbnail.
- **Why here:** L5 names the most common error (cos of the plane angle) and gives its wrong number. A direct visual contrast keeps the two angles apart. It belongs after the reveal, so it does not spoil the L2 prediction.
- **Purposes:** misconception-repair · **Build with:** two-state illustration
- **Existing:** The 'Try a grazing field' label on the existing illustration hints at this, but its two states show only the setup and the reveal. Check whether the third label has its own drawing.
- **Text equivalent:** Using the plane angle gives 0.017 Wb and is wrong, while the normal angle of 60° gives +0.010 Wb, and a grazing field gives zero.
- **Verify first:** Confirm 0.017 Wb is 0.020 × cos 30°, as in L5.

#### P8-02 · Flux versus normal angle: Φ(θ) with the loop turning beside it
**medium** · effort M · interactive figure · textbook · anchor **P2** (after)
> Imagine a 0.020 m² loop with a uniform 0.30 T field. Start with B aligned
- **Shows:** Left: loop with normal n and fixed B = 0.30 T, area 0.020 m². Right: cosine curve of Φ against θ from 0° to 360° with Φ_max = +0.006 Wb, zero at 90° and 270°, −0.006 Wb at 180° (the worked example). A marker moves along the curve as θ changes. A readout gives θ, cos θ and Φ in Wb.
- **Interaction:** A slider sets θ in 5° steps, plus buttons for the aligned, in-plane, and anti-aligned cases. The loop, the curve marker and the readout update together.
- **Why here:** P2 describes rotating the loop from aligned to in-plane, and the worked example gives −0.006 Wb at 180°. The sign flip and the zero crossing are easier to see as one curve than as three isolated values. This also sets up the rotating generator, whose flux is exactly this curve against time.
- **Purposes:** multi-representation, graph-reading, interactive-exploration · **Build with:** figure-kit
- **Existing:** physFaradayLenz has an edge-on loop and θ choices, but only 0°, 60° and 90°, and no Φ(θ) graph. The part graph is for the next part.
- **Text equivalent:** At θ = 0° the flux is +0.006 Wb, at 90° it is zero, and at 180° it is −0.006 Wb, following Φ = BA cos θ with B = 0.30 T and A = 0.020 m².

**Notes on existing visuals**

- *two-state lesson illustration* — The setup and reveal match L2 to L4 well. The third label 'Try a grazing field' appears to have no drawing, since the draw function takes only two states. **Suggestion:** Check whether the third label is a prompt only. If it is, draw the grazing case or fold it into P8-03. **Checked (not a defect):** Checked against source. The labels array names the three paragraph steps of the lesson list (physics-lesson-illustrations.mjs:294), not drawing states, so no third drawing is expected.

### `physics-faraday-lenz` — Predict when induced emf reverses or vanishes

3 spots (1 high) · unit Induction and electromagnetic waves · history strip: 1831, Michael Faraday

#### P8-05 · Linked flux and emf time-graph pair with signed areas
**medium** · effort S · plot · both · anchor **L2** (upgrade existing)
> Predict before reading on. View a 50-turn coil from the front. Choose outward flux
- **Shows:** Two vertically aligned graphs on one time axis. Top: the Φ ramp 0 → +2.0 mWb over 0.10 s and back over 0.20 s. Bottom: step emf −1.0 V then +0.50 V with the two areas shaded and labelled −0.10 V·s and +0.10 V·s. Vertical guides connect slopes to heights. A third strip with the 10-turn plateau example (−20 mV, 0, +30 mV) uses the same alignment.
- **Interaction:** Optional hover or arrow-key cursor that reads Φ, dΦ/dt and emf at one time.
- **Why here:** L1 and L5 ask the learner to compare areas under the voltage curve, and the investigation's 'plateau' (flux positive, emf zero) is the main confusion. Stacked graphs on a shared axis make 'height of emf = slope of flux' visible at once.
- **Purposes:** graph-reading, multi-representation · **Build with:** graph data
- **Existing:** The existing illustration draws the Φ triangle and the emf bars with the areas shaded for 50 turns. The part graph and the investigation draw the 10-turn case in separate panels. The main gain is a shared time axis and a link between the two examples, so this is an upgrade, not a new figure.
- **Text equivalent:** Flux rises by 2.0 mWb in 0.10 s giving −1.0 V, then falls in 0.20 s giving +0.50 V, and both pulses have area magnitude 0.10 V·s.

#### P8-04 · Lenz's law: induced field opposing the change, with the right-hand rule
**high** · effort M · two-state predict/reveal · learn · anchor **L3** (beside)
> All N = 50 turns see the same change in flux Φ. On entry, convert
- **Shows:** Front view of the coil with outward normal (dot symbol) and counterclockwise = positive arrow. Panel A (rise, magnet approaching): outward flux arrow growing, then the induced current arrow clockwise and its field drawn inward (cross symbols) inside the loop, labelled 'opposes the rise'. Panel B (fall, magnet leaving): outward flux shrinking, current counterclockwise, field outward (dots), labelled 'supports the fading flux'. Beside each: ΔΦ/Δt sign, emf −1.0 V and +0.50 V. A short caption states that Lenz opposes the change and not the flux itself.
- **Interaction:** Predict step: the learner picks CW or CCW before the induced-current arrow and its field are drawn. A toggle switches between rise, plateau (no arrow, 'flux is large but steady') and fall.
- **Why here:** L3 and L4 say 'a clockwise current produces an inward field' and 'counterclockwise supports the fading outward flux'. Learners must combine a right-hand rule, a dot/cross convention and a sign convention in their heads. This is the lesson's hardest geometric step, and the plateau case breaks the 'induced current opposes the flux' misconception.
- **Purposes:** mechanism, geometry, predict-then-reveal, misconception-repair · **Build with:** figure-kit
- **Existing:** The coil stage and physFaradayLenz only draw an ellipse, B_out and n, with the result as text ('CW (opposes rise)'). They do not draw the induced current or its field. The stage legend lists bfield, voltage and current, so check how far the stage already draws the induced field before building anything new.
- **Text equivalent:** As outward flux rises the induced current is clockwise and makes an inward field. As outward flux falls the current is counterclockwise and makes an outward field. A steady flux induces nothing.
- **Verify first:** Read physics-stages-em.mjs around line 447 first and decide whether this is a stage upgrade or a new figure. Use dot and cross symbols as well as colour.

#### P8-06 · Faraday's iron-ring apparatus and the galvanometer needle
**medium** · effort L · historical image · both · anchor **history** (inside worked reasoning)
> Faraday wound two sets of insulated wire around an iron ring. A battery fed one winding.
- **Shows:** Preferably a public-domain image or engraving of Faraday's ring-coil apparatus (the Royal Institution holds it) and, beside it, a clean schematic: battery and switch on winding A, an iron ring, a galvanometer on winding B, and three needle states for make, hold and break, tied to the ramp, hold and return in the investigation.
- **Why here:** The history strip describes a device with no picture, and its key message ('a reading taken only during the steady interval would have missed both effects') is about the needle responding only to change. The schematic anchors the abstract flux graph to a physical device. The sources are cited in the packet.
- **Purposes:** historical-biographical, real-world-anchor, mechanism · **Build with:** history strip image
- **Existing:** The history strip has text and a timeline and no image. The Royal Institution and Gutenberg links are already given as sources.
- **Text equivalent:** Faraday's ring has a battery winding and a galvanometer winding on one iron ring, and the needle moves only when the battery is connected or disconnected.
- **Vetted source:** Faraday · Experimental Researches in Electricity, First Series, §§27–32, ring experiment (1831) — https://www.gutenberg.org/files/14986/14986-h/14986-h.htm
- **Verify first:** Image provenance and licence must be confirmed before bundling. The Royal Institution page may be rights-restricted, so a self-drawn schematic is the safe fallback. Do not state the apparatus dimensions or date of the object without a source.

**Notes on existing visuals**

- *figure-kit physFaradayLenz* — It draws the loop as an ellipse with B_out and n̂ arrows and gives Φ₁, Φ₂, emf and current direction only as text. The induced current and its field are never drawn, and the tilt control is shared with the previous part, where its meaning is flux only. **Suggestion:** Draw the induced current arrow and the induced field dot/cross inside the loop after reveal. See P8-04.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-faraday-lenz`: The ten-turn ramp, plateau and fall already have a flux graph, an emf graph and a table in the investigation. A further visual would duplicate them. See the observation on stacking and sharing the time axis.

</details>

### `physics-generator-transformer` — Follow energy through a generator or transformer

4 spots (1 high) · unit Induction and electromagnetic waves

#### X-18 · Power grid step-up/step-down laminated transformer and line-loss budget
**medium** · effort M · real-world photo or schematic · both · anchor **L1** (after)
> A rotating generator changes the flux through its coils, turning mechanical work into electrical energy.
- **Shows:** End-to-end schematic linking a rotating generator coil -> laminated iron-core step-up transformer (1000 V -> 10 000 V, 1:10 turns ratio) -> 5 ohm transmission line -> step-down transformer -> load, with side-by-side power-loss badges showing 500 W lost at 10 A vs 5 W lost at 1 A for the same 10 kW delivered.
- **Why here:** This part has no history strip, and its central insight is why power grids step voltage up tenfold to cut I^2*R heating hundredfold. Showing the physical laminated iron core sharing core flux links Faraday's ring directly to modern power transmission.
- **Purposes:** real-world-anchor, mechanism, multi-representation · **Build with:** two-state illustration
- **Existing:** physTransformerEm checks AC/DC ratios and EM wave speed in one combined widget; it does not visually depict the laminated core or the 10 kW transmission-line loss comparison from L2-L4.
- **Text equivalent:** Schematic of a power transmission chain showing a laminated iron-core transformer stepping 10 kW from 1000 V (10 A, 500 W line loss) up to 10 000 V (1 A, 5 W line loss) across a 5 ohm wire.
- **Verify first:** Check consistency with physics-lesson-illustrations.mjs for physics-generator-transformer so the two-state setup/reveal complements rather than duplicates existing artwork.

#### P8-09 · Power budget bars for 1000 V and 10 000 V transmission
**low** · effort S · comparison · learn · anchor **L2** (after)
> Predict before reading on. At the sending end of a line, supply 10 kW
- **Shows:** Two horizontal bars of 10 000 W each, split into load share and line heating. At 1000 V, 500 W of heat is a visible slice and 9500 W goes to the load. At 10 000 V, the 5 W slice is a hairline, drawn with a zoomed callout. A log-scale or inset version shows the 100-fold I²R reduction.
- **Why here:** The result is a 100-fold loss reduction, which learners see as '500 versus 5' without feeling that the second loss is almost invisible. This works as a recap after the reveal, but it overlaps with the existing illustration.
- **Purposes:** scale-or-magnitude, summary-or-recap · **Build with:** two-state illustration
- **Existing:** The two-state illustration already shows the two lines, with currents, heat and load powers as text. Bars would only add proportion, so treat this as an optional upgrade of that reveal.
- **Text equivalent:** At 1000 V the line wastes 500 W of 10 000 W, while at 10 000 V it wastes 5 W, which is one hundred times less.

#### P8-08 · Transformer core with shared flux, turn counts and current arrows
**medium** · effort M · annotated illustration · both · anchor **L3** (beside)
> The primary and secondary windings share changing magnetic flux. A secondary with ten times
- **Shows:** A closed iron core with a primary winding (N_p turns) on the left and a secondary winding (N_s) on the right, a loop of flux arrow running through the core (the same Φ per turn), and V_p, V_s, I_p, I_s labelled. Two thumbnails: 10:1 step-up from the lesson (1000 V → 10 000 V, 10 A in line → 1 A) and the worked 100:25 step-down (12 V → 3 V). A power badge reads V·I equal on both sides. A DC variant is drawn with a flat flux and the note 'no ΔΦ/Δt, no secondary voltage'.
- **Interaction:** Optional toggle for step-up or step-down and AC or DC, which changes the numbers.
- **Why here:** L3 and P2 use 'primary', 'secondary', 'share changing flux', and the V ∝ N relation, with all objects described in words. The reader needs a picture to see why the voltage ratio follows the turn ratio and why current falls when voltage rises. The DC case is a stated misconception that deserves a visual.
- **Purposes:** new-concept, mechanism, worked-example-step, notation-decoding · **Build with:** figure-kit
- **Existing:** physTransformerEm draws a rectangle core with text for the primary and secondary and a 'heat loss' line, with no windings, flux loop or turn counts. This would upgrade that stage, and the two-state illustration covers the power line.
- **Text equivalent:** A 100-turn primary at 12 V RMS and a 25-turn secondary share one core flux, so the secondary gives 3 V RMS and, for equal power, four times the current.
- **Verify first:** Keep the worked 12 V example distinct from the 1000 V power-line example so that the 10 kW numbers are not mixed up.

#### P8-07 · Rotating coil with linked Φ(t) and emf(t) sinusoids
**high** · effort M · interactive figure · both · anchor **P1** (after)
> In a simple generator a coil rotates in a magnetic field. The flux depends
- **Shows:** Left: end view of a coil in a uniform B with its normal n rotating at a steady rate, with a marker for the current angle. Right: stacked Φ(t) = Φ_max cos ωt and emf(t) = −dΦ/dt = Φ_max ω sin ωt on one time axis, with a cursor. The Φ peaks (emf 0) and the Φ zero-crossings (emf at its extreme) are highlighted. The readout gives angle, Φ and emf with sign. Exposes the checkpoint fact that the top of the flux curve gives zero emf.
- **Interaction:** A slider or a play-step control sets the angle in 15° steps (animation optional, stepped fallback required). A second slider for the rotation rate changes only the emf amplitude and the frequency.
- **Why here:** P1 asserts a quarter-cycle phase relation between flux and emf and the checkpoint tests it ('top of a sine curve, what is its emf?'). Learners reliably confuse flux with emf. No visual of the generator itself appears in the lesson, which only mentions it.
- **Purposes:** mechanism, multi-representation, graph-reading, interactive-exploration · **Build with:** figure-kit
- **Existing:** The two-state illustration and physTransformerEm concern the transformer and the power line only. Nothing draws the generator or an alternating flux.
- **Text equivalent:** When the coil normal is along B the flux is at its maximum and the emf is zero, and a quarter turn later the flux is zero and the emf is at its maximum magnitude.
- **Verify first:** Use the lesson's sign convention. State whether emf is shown as −dΦ/dt with the same normal convention as the preceding parts.

**Notes on existing visuals**

- *figure-kit physTransformerEm (transformer mode)* — The core is a plain rectangle with text labels. The transformer is not clearly a ring with two windings, and the figure does not show the generator at all, although the lesson is titled 'generator or transformer'. **Suggestion:** Draw windings and flux in the core and add a separate generator figure. See P8-07 and P8-08.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-generator-transformer`: A one-step ratio calculation. It is covered by the transformer core annotation in P8-08 and needs no separate figure.

</details>

### `physics-electromagnetic-waves` — Connect field waves to light and radio

5 spots (2 high) · unit Induction and electromagnetic waves

#### X-03 · Electromagnetic spectrum scale with microwave vs green-light zoom
**high** · effort M · real-world photo or schematic · both · anchor **L1** (after)
> A microwave and visible light can cross the same distance in vacuum in the same
- **Shows:** Logarithmic wavelength and frequency ruler spanning radio, microwave, infrared, visible, UV, X-ray and gamma bands, all sharing vacuum speed c = 3.00 x 10^8 m/s, with two concrete callout badges tied to the lesson's exact numbers: 2.45 GHz microwave (lambda = 12.2 cm, comparable to a coffee mug) vs 550 nm green light (5.45 x 10^14 Hz, 220,000 cycles per microwave cycle, comparable to a bacterium).
- **Why here:** Lesson L4 explicitly notes 'The two drawings use different distance scales' and asks learners to feel a factor of 220,000 in wavelength. Without a logarithmic scale-anchor chart, orders of magnitude across the EM spectrum stay abstract numbers.
- **Purposes:** scale-or-magnitude, real-world-anchor, new-concept · **Build with:** new component
- **Existing:** physTransformerEm covers a radio-frequency slider at fixed c but does not show the full EM spectrum with physical scale comparisons.
- **Text equivalent:** Logarithmic electromagnetic spectrum chart from radio waves to gamma rays at speed c = 3.00 x 10^8 m/s, contrasting a 2.45 GHz microwave of wavelength 12.2 cm against 550 nm green light at 5.45 x 10^14 Hz.
- **Verify first:** Verify everyday object size analogies (e.g., ~10 cm mug vs ~500 nm bacterium) for accuracy; build as pure offline SVG so no third-party photo licence is needed.

#### P8-11 · Wavelength scale ladder with the electromagnetic spectrum
**medium** · effort M · annotated illustration · both · anchor **L4** (upgrade existing)
> At equal speed the shorter wavelength gives the higher frequency. Dividing 0.122 m
- **Shows:** A logarithmic axis for λ and f with c = fλ guide lines. Marked points: the 200 MHz signal (1.5 m) and 100 MHz signal (3 m) from the worked example, 2.45 GHz microwave (0.122 m), and green light at 550 nm (5.45 × 10¹⁴ Hz), plus labelled bands (radio, microwave, infrared, visible, ultraviolet). Everyday objects give each scale for anchoring (hand, a grain of salt, a bacterium) without invented measurements. A callout reads 'about 220 000 green cycles per microwave cycle'.
- **Interaction:** Optional: drag a marker along the axis and read f, λ and the band.
- **Why here:** L4 says 'the two drawings use different distance scales', which concedes that the existing picture cannot show a 220 000-fold ratio. A log ruler is the honest way to show it, and P2 mentions the spectrum regions that no visual names.
- **Purposes:** scale-or-magnitude, summary-or-recap, real-world-anchor · **Build with:** figure-kit
- **Existing:** The two-state illustration draws two single cycles on different distance scales, with a text caveat. The ruler would be placed after the reveal as a complementary scale view and would not replace it.
- **Text equivalent:** On a logarithmic wavelength axis the 2.45 GHz microwave sits at 0.122 m and green light at 550 nm, about 220 000 times shorter.
- **Verify first:** Band boundaries and everyday-object sizes need a checked source. Use the wavelengths in the packet for anchors and mark boundaries as approximate.

#### P8-10 · Plane-wave geometry: E, B and the direction of travel
**high** · effort M · annotated illustration · both · anchor **L5** (beside)
> In a plane wave in vacuum the electric and magnetic fields peak together.
- **Shows:** A three-axis perspective drawing of a linearly polarized wave moving along +x. E is a sine in the vertical plane (up) and B is the same sine in the horizontal plane (out of the page), in phase. A cross-product arrow E × B points along travel. Peaks are labelled E₀ = 3.0 V/m and B₀ = 10 nT, with E = cB. A small side-view inset shows the textbook's instant: E up, B out of page, energy to the right. A stepped control shows the wave at four times.
- **Interaction:** Optional slider for the phase or a position cursor. At the cursor, E and B read together and the Poynting direction updates. Stepped frames serve as the reduced-motion fallback.
- **Why here:** L5 and P1 give three perpendicularity statements, in-phase peaks and a cross-product direction, all in words. This is the hardest 3D geometry in the unit, and the textbook explicitly sets E up, B out of page. The numbers are the lesson's own.
- **Purposes:** new-concept, geometry, notation-decoding · **Build with:** figure-kit
- **Existing:** physTransformerEm draws a single sine for E, with B₀ given only as a number, and no direction of travel, B curve or perpendicularity. Nothing shows B at all.
- **Text equivalent:** E points up, B points out of the page, both peak together, and E × B points right along the direction of travel, with B₀ = E₀/c = 10 nT for E₀ = 3.0 V/m.
- **Verify first:** Pick one handedness convention and check it against the textbook's 'E up, B out of the page, travel to the right'. Check that the axes and the cross-product arrow agree.

#### X-04 · Maxwell's 1865 speed-of-light comparison table facsimile
**medium** · effort L · historical image · textbook · anchor **margin** (beside)
> In Part VI of Maxwell’s 1865 paper, the wave speed calculated from electromagnetic quantities is
- **Shows:** Cropped facsimile excerpt from Part VI of Maxwell's 1865 'A Dynamical Theory of the Electromagnetic Field' showing his calculated electromagnetic wave velocity beside Fizeau's and Foucault's optical speed-of-light measurements.
- **Why here:** This part has no history strip, yet Maxwell's numerical convergence of lab electrical constants with astronomical/optical speed of light is the climax of the entire E&M sequence. Seeing the printed historical comparison table makes that unification unforgettable.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Text equivalent:** Facsimile excerpt from Part VI of Maxwell's 1865 paper comparing the velocity computed from electromagnetic constants with experimental measurements of the speed of light.
- **Verify first:** Locate the exact page in Part VI of Maxwell's 1865 Philosophical Transactions paper (Smithsonian Libraries link already cited in margin; verify exact values printed on the page without quoting from memory, and confirm public-domain scan licence).

#### P8-12 · Maxwell's 1865 paper page as a margin image
**low** · effort L · historical image · textbook · anchor **margin** (after)
> In Part VI of Maxwell’s 1865 paper, the wave speed calculated from electromagnetic quantities
- **Shows:** A page or plate from A Dynamical Theory of the Electromagnetic Field showing Part VI, with a one-line caption linking to the text's claim about the two compared speeds. A cropped facsimile with a short transcription alt text.
- **Why here:** The margin note cites a specific primary source. A facsimile makes the source tangible, but it does little teaching work beyond the story, so it is optional.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Existing:** The margin note is text only, and a link goes to the Smithsonian digital library.
- **Text equivalent:** A page from Maxwell's 1865 paper, Part VI, where the calculated speed of the electromagnetic wave is compared with measured values for light.
- **Verify first:** Locate the page and confirm it is public domain and in the Smithsonian scan. Do not quote the numbers on the page without checking the scan. Do not state values from memory.

**Notes on existing visuals**

- *figure-kit physTransformerEm (wave mode)* — The wave mode plots only an E sine on one axis with the frequency scale. B appears only as a number, there is no direction of travel, and the same figure is reused in the transformer part, so a learner may see it as unrelated to the lesson text. **Suggestion:** Add a B curve in a second plane, a travel arrow and E × B, or replace the wave mode with the figure in P8-10.

<details><summary>Sections judged better without a new visual (1)</summary>

- `physics-electromagnetic-waves`: A single division. The wavelength ruler in P8-11 already places 200 MHz and 100 MHz.

</details>
