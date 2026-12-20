# The turning point

**Standalone interaction study · 20 December 2026**
[Open the HTML file](index.html) locally in a browser. The study is self-contained. It has no network, tracking, dependencies, scores or saved state. It does not replace the shipped `secant` figure.

[Desktop view](studio.png) · [Phone view](phone.png) · [Course pilot guide](../../outputs/python-tutor/INTELLIGENT-UI.md)

## What the learner does

The cart passes the same sensor twice. At 1 s and 3 s it is at 5 m, and at 2 s it is at 4 m. Is that enough to tell whether it stopped? Try the following before opening **See the maths**.

1. Play both motions. Switch at any time to preserve the clock and the width of the interval. Watch the arrow above the cart. Positive velocity points to the right.
2. Before choosing **Compare**, predict a time between 1 and 3 s when another position reading might distinguish the turns. Check it with the clock. Gold follows the selected cart. The dashed violet curve and the diamond on the ruler show the other prediction. The sensor and both average velocities still refer to the selected cart.
3. Choose **Try 2.50 s**. The predictions differ by 25 cm even though both velocities are +1 m/s. Find the matching gap before the turn. At 1.50 s both velocities are −1 m/s. Return to 2 s and switch turns. The positions now agree. Do the velocities?
4. Turn off **Compare** to see the full slope lines. Drag the overhead sensor along the track. The two coloured timestamps indicate where the sensor meets the cart on its way in and out. A and B on the position graph follow the sensor. Dragging either ring changes the same measurement. The time slider moves the cart, and the second slider changes the interval. Keyboard users can use arrows, Home and End.
5. Pick **Narrow the window**. It centres the clock at the turn and magnifies the graph while the samples approach. Switch shapes at 0.01 s. Look at the limiting slopes and the instantaneous velocity. With reduced motion the window goes directly to its smallest setting.
6. Hide the display. A second cart has positions 6, 3 and 6 m at 0, 1 and 2 s. Can these be explained both by a smooth turn and by a sharp one? Choose a fourth observation that could tell them apart.

For the last question, 3 + 3(t − 1)² and 3 + 3|t − 1| both fit. They predict 3.75 m and 4.5 m at 1.5 s. An independent choice of a measurement and an explanation of its limits would be useful evidence. No learner trial has run.

## Design direction from the owner

Use the exploratory approach of [PhET](https://phet.colorado.edu/en/simulations/moving-man) and the visual reasoning of [3Blue1Brown](https://www.3blue1brown.com/lessons/derivatives) as references. The apparatus, drawing, code and explanation here are original. For another topic, first find a mathematical object the learner could manipulate directly. Then decide what should change in response and what should stay fixed.

- **One experiment, several ways to act.** The apparatus and graph are both controls. An action in either updates the other immediately. Playback can be interrupted. Moving the sensor lets the learner start with a physical location and discover the corresponding interval.
- **Make a mathematical move visible.** The two slopes, the coloured triangles and the bars on the velocity scale use the same signed quantities. Narrowing the window moves the points. The graph scales both axes by the same factor, keeping apparent slopes comparable within a viewport.
- **Keep the explanation available on demand.** The motion, labelled quantities and question come first. At a width of 0.01 s, **See the maths** divides the signed displacements of ±0.0001 m by 0.01 s for the rounded turn. Showing the extra decimal places here keeps a small displacement visible.
- **Choose which lines carry the explanation.** At the starting width, the two secants of the parabola coincide with the two branches of the sharp law. Compare keeps the sample rings and shaded triangles, then gives the two curves the foreground. Keep the clock fixed across changes of model so the learner can isolate one difference.
- **Reuse the idea across subjects.** In linear algebra, let a learner pull one basis arrow while the sheared grid, coordinates and oriented area respond. In programming, let them move a loop boundary while the affected visits and carried total change. Give each subject its own apparatus.

**Playback.** Play follows the display refresh rate. On devices requesting reduced motion, enable **Smooth playback** to switch from stepped motion to continuous playback. The narrowing effect still respects reduced motion.

## Model and limits

This study uses the rounded and corner cases from [math-figures.mjs](../../outputs/python-tutor/public/math-figures.mjs) at t = 2 s. Numerical t is in seconds, position in metres and velocity in m/s. The rules prescribe a motion. An instantaneous change from −1 to +1 m/s idealises a reversal that would take finite time in a real cart. The wheeled drawing indicates position with its central pointer. Dragging it scrubs through the current half of the trip. Use the clock to change halves. Each turn has a different reachable range. The sensor snaps to admissible widths of 0.01–2.00 s, and switching shape preserves that width, so the gate can move. A narrowed interval is evidence about a limit, never a proof by itself.

The hosted reference check used `active-calculus-single`, `openstax-university-physics` and the library guides. [OpenStax University Physics Vol. 1 §3.2, Example 3.2](https://openstax.org/books/university-physics-volume-1/pages/3-2-instantaneous-velocity-and-speed) asks for a velocity graph from a piecewise position graph. Here the student can place a sensor and test two laws against the same three observations. The study still needs a separate test of independent graph construction.

## Verify and integrate

From the repository root with the [Playwright test dependencies](../../browser-tests/README.md) installed, run `node contributions/2026-12-20-turning-point/verify.mjs`. Set `CHROMIUM_PATH` when using system Chromium. The test imports the shipped secant model as a numerical check and loads the HTML without an app server.

If adopted, use the live lesson's existing course switch, return paths, unscored fresh case and smooth t² example. Mount the scene behind a deliberate choice in `math-secant-refinement` and `physics-graphs`. Extract the inline styles and script into allowlisted assets under the app's CSP. Move the numeric functions to a common module and dispose of animation frames, observers and listeners on navigation. The inline file is a design review artifact. No change to the installed course or its evidence model is needed to try it.
