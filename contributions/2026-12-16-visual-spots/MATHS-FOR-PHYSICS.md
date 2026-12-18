# Visual spots · Mathematics for physics

Generated from `catalog.json` by `tools/build-catalog.mjs`. Learn-block spots use the lesson id as their section; textbook spots name the textbook section id. See the [README](README.md) for method, priorities and the shared components.


## Calculus

### `mp-calc-derivative-rules` — Differentiate products, quotients and compositions

8 spots (3 high)

#### M1-01 · Stacked x, v, K and dK/dt traces share one time axis
**high** · effort M · small multiples · learn · anchor **L2** (after)
> Predict before reading on. At t = 0 the mass passes through the centre x = 0
- **Shows:** Four thin strips on one shared t axis for the lesson's spring (m = 2 kg, A = 0.3 m, ω = 4 rad/s): x(t) = A sin ωt, v(t) = Aω cos ωt, K(t) = ½mv² and dK/dt = −mA²ω³ sin ωt cos ωt. A vertical cursor at t = 0 crosses all four. x is 0, v is at its maximum 1.2 m/s, K is at its maximum 1.44 J and dK/dt is 0 with a negative slope through it. K shows two humps for every cycle of x. The dK/dt strip is hidden until the learner commits to rising, falling or steady at t = 0.
- **Interaction:** Three-way choice (rising, falling, steady) before reveal, then a slider moves the cursor along t and every strip reads out its value, with K's slope sign shown in text.
- **Why here:** L2 asks the learner to predict the sign of dK/dt at the centre. The existing figure only asks about t = 0.4 s and shows K alone. A learner who thinks 'fastest means energy changing fastest' needs to see K peak while v peaks. The strips also make clear why L4 says the sine factor is 0 and why the rate has twice the frequency.
- **Purposes:** multi-representation, graph-reading, predict-then-reveal · **Build with:** figure-kit
- **Existing:** mpDerivative draws K(t) with a tangent and a chord. It does not show x or v, and it does not place t = 0 in the prediction. This spot is about the prediction at t = 0, not the rule check.
- **Text equivalent:** At t = 0 the mass is at x = 0 with speed 1.2 m/s and kinetic energy 1.44 J at its maximum, so dK/dt is 0 while K is momentarily steady.
- **Verify first:** Check the numbers against kineticEnergy and kineticRate in math-figures-physics-calculus.mjs before building. Four strips must fit a 390 px phone width.

#### M1-02 · Nested boxes for K = ½m(Aω cos ωt)²
**medium** · effort S · annotated illustration · learn · anchor **L4** (inside worked reasoning)
> The chain rule is the one physics uses most, because one quantity depends on a second quantity
- **Shows:** A left-to-right chain t → inner u = cos ωt → outer u² → K = ½mA²ω² u², drawn as three linked boxes. Under each arrow the local slope appears: du/dt = −ω sin ωt and dK/du = 2u times ½mA²ω². The two slopes are colour-matched to the factors in dK/dt = ½mA²ω² · 2cos ωt · (−ω sin ωt). A final line shows the product and the units W.
- **Why here:** L3 states the rule in words ('outer slope, evaluated at the inner function, times the inner slope'). The learner has to track which factor belongs to which layer, and the checkpoint mistakes (a dropped inner slope) are exactly that failure. Colour-matched factors make the bookkeeping visible once.
- **Purposes:** notation-decoding, worked-example-step · **Build with:** physics-art
- **Existing:** None. mpDerivative checks the final answer but does not show the structure of the composition.
- **Text equivalent:** K is built from cos ωt by squaring and scaling, so dK/dt multiplies the outer slope 2u by the inner slope −ω sin ωt.
- **Verify first:** Colour coding needs a non-colour cue, such as a label on each factor, for the light and dark themes.

#### M1-03 · Lift car, cable and drum setup
**medium** · effort S · annotated illustration · textbook · section `mp-calc-derivative-rules-predict` · anchor **P3** (after)
> Follow a 200 kg car in the building frame. Take up as positive, ignore friction and counterweights,
- **Shows:** A side view of a 200 kg car on a taut light cable over a drum with chalk marks each metre. An up-positive y axis is drawn. Arrows are labelled T (up) and mg = 2000 N (down). Two snapshots are shown: 'just after launch, a = +2 m/s²' and 'cruise, v = 3 m/s'. The tension values are left blank for the learner.
- **Why here:** The prediction asks which motor must supply energy faster, and P3 defines a frame, sign convention and numbers. A setup picture fixes the frame before the model section computes T = 2400 N and 2000 N. It does not give away the answer, because only the forces are drawn.
- **Purposes:** new-concept, geometry · **Build with:** physics-art
- **Existing:** None in this section.
- **Text equivalent:** A 200 kg car hangs from a cable over a drum, with up positive, weight 2000 N downward and an unknown tension upward, shown at launch with a = 2 m/s² and at cruise with v = 3 m/s.
- **Verify first:** Check the existing crate and worker primitives in physics-art.mjs. A drum may be a new primitive.

#### M1-04 · Power ledger: T·v splits into dK/dt and dU/dt
**medium** · effort S · comparison · textbook · section `mp-calc-derivative-rules-model` · anchor **P2** (after)
> The force law gives $T − mg = ma$. At launch the tension is 2400 N.
- **Shows:** Three stacked horizontal bars in watts, one for each moment. Launch (T = 2400 N, v = 3 m/s): total 7200 W = 1200 W kinetic + 6000 W potential. Cruise (T = 2000 N): 6000 W = 0 + 6000. Braking at 2 m/s up, 1 m/s² down (T = 1800 N, worked): 3600 W = −400 W kinetic + 4000 W potential. A hollow bar marks the wrong calculation, net force times v, which gives 0 at cruise.
- **Why here:** The text separates P = Tv from net force times speed and says the braking car still receives positive cable work. Three signed splits of the same total are hard to hold in prose. The negative kinetic piece in the braking bar is the key repair.
- **Purposes:** multi-representation, misconception-repair, worked-example-step · **Build with:** graph data
- **Existing:** None. The chapter has no figure in this section.
- **Text equivalent:** Cable power is 7200 W at launch, 6000 W at cruise and 3600 W while braking; the kinetic share is +1200, 0 and −400 W and the potential share is 6000, 6000 and 4000 W.
- **Verify first:** Recompute the braking split: ma·v = 200 × (−1) × 2 = −400 W, mg·v = 4000 W, T = 1800 N.

#### M1-06 · A corner hidden from a centred slope
**low** · effort S · static diagram · textbook · section `rules-from-slopes` · anchor **P2** (after)
> A position reading has units of metres. A second reading gives a slope (x(t + h) − x(t))/h in m/s.
- **Shows:** The graph of x = \|t\| near 0. A symmetric chord from −h to h is horizontal (slope 0). The two one-sided chords have slopes −1 and +1 and are drawn in different styles. A label reads 'centred slope 0, one-sided −1 and +1'.
- **Why here:** The text claims that a symmetric estimate can hide a corner. This is a ten-second image that a learner reads faster than the sentence, and it motivates the 'never check at a symmetric point' warning in check-numerically.
- **Purposes:** misconception-repair, regime-or-breakdown · **Build with:** graph data
- **Text equivalent:** For x = \|t\| the centred slope at 0 is 0 but the left and right slopes are −1 and +1.

#### M1-05 · Rectangle of sides u and v grows by two strips
**high** · effort M · annotated illustration · textbook · section `rules-from-slopes` · anchor **P3** (after)
> Why does a product give two terms? In the change of uv, add and subtract u(t + h)v(t).
- **Shows:** A rectangle with width u(t) and height v(t). A strip of width Δu is added on the right (area v Δu), and a strip of height Δv on top (area u(t+h) Δv). The corner patch Δu Δv is shaded and labelled 'vanishes faster'. Labels carry the same symbols as the text: v(t)Δu and u(t + h)Δv.
- **Interaction:** A slider on h shrinks Δu and Δv. A readout shows both strips divided by h and the corner patch divided by h tending to 0.
- **Why here:** P3 explains the add-and-subtract step algebraically. The area picture shows where the two terms and the 'add u(t+h)v(t)' trick come from, and why uv′ ≠ u′v′. P4 then sets the wrong rule u′v′ against the right one.
- **Purposes:** notation-decoding, mechanism · **Build with:** figure-kit
- **Text equivalent:** Growing both sides of a u by v rectangle adds a strip of area vΔu, a strip of area uΔv and a small corner Δu Δv; dividing by h leaves u′v + uv′.
- **Verify first:** The corner patch uses u(t) Δv + Δu Δv = u(t + h) Δv. Make the drawing match the text's grouping.

#### M1-07 · Error against h on log-log axes
**medium** · effort M · plot · textbook · section `check-numerically` · anchor **P1** (after)
> A central difference (f(t + h) − f(t − h))/(2h) estimates the slope with an error proportional to h².
- **Shows:** Log-log axes of \|error\| against h from 10⁻¹ to 10⁻¹⁰ for the example sin′(1) = cos 1. A central-difference curve falls with slope 2, a forward-difference curve falls with slope 1, and both turn up on the left side near h ≈ 10⁻⁸ where rounding error takes over (the central curve rises earlier). Slope-1 and slope-2 guide triangles are drawn. The three h values in the Python example (10⁻², 10⁻⁴, 10⁻⁶) are marked.
- **Interaction:** A slider moves h, and the readout shows the central error, the forward error and their ratio to the previous decade.
- **Why here:** P1 makes four claims at once (h² error, h error, rounding floor, 'a hundred times smaller h'). A log-log plot is the only compact form in which slopes carry the exponents. Text cannot show the V shape.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** mpDerivative in the previous section shows one chord at a time. It does not scale h across decades.
- **Text equivalent:** The central-difference error falls by a factor of 100 per decade of h, the forward-difference error by 10, and both stop falling when rounding error dominates.
- **Verify first:** The turning point depends on the function and on the floating-point step. Compute actual values from Python double precision, not an idealised curve.

#### M1-08 · Force, velocity and power traces with a phase slider
**high** · effort M · interactive figure · textbook · section `power-cycle` · anchor **P2** (after)
> Put the force trace above a velocity trace of 2 cos(ωt) m/s. Shade a time strip
- **Shows:** Three aligned strips over one cycle: F = 6 cos ωt N, v = 2 cos(ωt − δ) m/s, and the product P(t) with the area under it shaded. For δ = 0 the product is always ≥ 0 with a mean of 6 W, and a dashed line marks that mean. A time strip is highlighted across all three traces. At δ = π/2 the product is sin·cos, with equal positive and negative areas and a mean of 0.
- **Interaction:** A slider for the velocity phase δ from 0 to π. A strip cursor reads F, v and F·v at its time. The readout gives the cycle mean.
- **Why here:** The text describes this figure in words ('Put the force trace above a velocity trace… shade a time strip') but never draws it, and the question asks what happens if the trace slides by a quarter cycle. Seeing the lobes of positive and negative area is the whole lesson: mean of cos² = ½ versus zero.
- **Purposes:** interactive-exploration, graph-reading, multi-representation · **Build with:** figure-kit
- **Text equivalent:** In phase, F·v is never negative and averages 6 W; shifted by a quarter cycle the positive and negative lobes cancel and the mean power is 0.

**Notes on existing visuals**

- *mpDerivative* — The prediction prompt is about t = 0.4 s, while the Learn text (L2) asks about t = 0. The plot shows K only, and the x-axis runs from −0.5 to 2 s, so t < 0 is drawn. **Suggestion:** Add a preset for t = 0 that matches L2, or give the Learn block the aligned traces in M1-01. Consider limiting the axis to t ≥ 0.

<details><summary>Sections judged better without a new visual (2)</summary>

- `chain-rule-in-physics`: mpDerivative is already placed here and does the job (K(t), tangent, chord). The chain structure is drawn once in the Learn block (M1-02) and repeating it would be duplication.
- `mp-calc-derivative-rules-problems`: The first task asks the learner to sketch height against time before assigning signs. A drawn graph would spoil it, and the answers are numerical. Keep it text-only.

</details>

### `mp-calc-ftc-substitution` — Set up an integral and evaluate it with the fundamental theorem

9 spots (2 high)

#### M1-09 · Same area on a stretched axis: t → u
**medium** · effort M · two-state predict/reveal · learn · anchor **L3** (after)
> Substitution is the chain rule run backwards. In ∫₀ᵀ F₀ sin(πt/T) dt, let u = πt/T.
- **Shows:** Two aligned panels. Top: F₀ sin(πt/T) over t from 0 to T = 0.2 s with F₀ = 10 N and an arch of area 1.2732 N·s. Bottom: sin u over u from 0 to π, with 3 strips in the top panel linked to 3 strips in the bottom panel (width h in t becomes width (π/T)h in u). A scale bar labelled 'dt = (T/π) du' carries the factor. The area on the bottom is 2 and is labelled 'times T/π'.
- **Interaction:** A toggle moves from the t panel to the u panel. A readout shows the limits 0 → 0 and T → π and the area scaling.
- **Why here:** Learners commonly forget the factor from dt or the changed limits (the checkpoint's wrong options 2 and T/π). Showing strips that stretch together makes both the limit change and the T/π factor concrete, and the units (N·s versus N) follow.
- **Purposes:** notation-decoding, worked-example-step · **Build with:** figure-kit
- **Existing:** mpRiemann fills the t-space arch with strips. It does not show the u variable or the rescaling.
- **Text equivalent:** Changing from t to u = πt/T stretches the interval [0, T] to [0, π] and multiplies the width of every strip by π/T, so the area 2 in u becomes 2T/π in t.

#### M1-10 · Midpoint sums of 1/x² on [−1, 1] refuse to settle
**high** · effort M · interactive figure · learn · anchor **L4** (after)
> The theorem has hypotheses. It needs the integrand to be continuous on [a, b], or at least bounded.
- **Shows:** A plot of 1/x² on [−1, 1] with a vertical asymptote at 0 and the strips of a midpoint rule with n = 4, 16, 64, 256 (an even n has no midpoint at 0). A second small plot of the sum against n on a log axis keeps climbing without settling. A separate marker shows the blind answer −2 from the antiderivative −1/x, which is below zero while the integrand is positive everywhere.
- **Interaction:** An n selector. Before the sums are drawn the learner predicts whether the sum approaches 2, −2 or neither.
- **Why here:** L4 says the Riemann sums 'grow without limit' and points to an experiment. An image that places a negative answer next to a positive integrand makes the misapplied theorem hard to miss, and the strips next to the asymptote show where the area comes from.
- **Purposes:** regime-or-breakdown, misconception-repair, predict-then-reveal · **Build with:** figure-kit
- **Existing:** mpRiemann is for the force pulse and well-behaved integrands. It cannot show the divergence.
- **Text equivalent:** Midpoint sums of 1/x² on [−1, 1] grow with every increase in n, while the formula −1/x gives −2, a negative number for a positive integrand.
- **Verify first:** Check the sum with the Python example's midpoint helper. For odd n the midpoint x = 0 gives division by zero, so restrict n to even values.

#### M1-11 · Before and after the buffer, with sign convention
**medium** · effort S · two-state predict/reveal · textbook · section `mp-calc-ftc-substitution-predict` · anchor **P3** (after)
> Take right as positive. A 3 kg cart arrives at 4 m/s and rebounds at 1 m/s to the left.
- **Shows:** Setup state: a 3 kg cart with a +4 m/s arrow approaching a buffer, a right-positive axis, and a hidden sensor trace drawn as a grey box with the label 'covered'. Reveal state: the same cart leaving with an arrow of −1 m/s, momentum bars +12 and −3 kg·m/s, and a signed impulse bar −15 N·s for the cart.
- **Why here:** The prediction asks how much of a sensor trace can be rebuilt from the two photographs. The reveal gives the one number the photographs fix and keeps the sign convention visible. The learner is committed to a guess before the number appears.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Existing:** None. The model section's graph appears later and shows force curves.
- **Text equivalent:** A 3 kg cart goes from +4 m/s to −1 m/s, so the momentum change, and hence the impulse, is −15 N·s with right positive.
- **Verify first:** The −15 N·s total agrees with the worked step's cart impulse. Check the signs with the model section's J = −2AT/π.

#### M1-12 · Add the 250 N limit and the peak rectangle to the two-pulse graph
**low** · effort S · plot · textbook · section `mp-calc-ftc-substitution-model` · anchor **P5** (upgrade existing)
> For this same duration a triangular pulse would need a peak of 300 N. Both curves satisfy the photographs.
- **Shows:** On the existing graph 'Two ways to reverse the same cart', add a horizontal 250 N line labelled with the load limit, mark the sine peak (about 236 N) below it and the triangle peak (300 N) above it, and shade both areas as equal. A faint rectangle of height 236 N across the 0.10 s contact shows P4's sanity check that a rectangle at the peak must enclose more area than the arch.
- **Why here:** P5's conclusion (the model choice flips the safety verdict) depends on a number that sits only in the text. The limit line turns it into a comparison that can be seen.
- **Purposes:** graph-reading, multi-representation · **Build with:** graph data
- **Existing:** part.graph 'Two ways to reverse the same cart' already draws two pulses. This adds the limit, equal-area shading and rectangle.
- **Text equivalent:** Both pulses carry 15 N·s, but the sine peaks at about 236 N, under the 250 N limit, and the triangle at 300 N, over it.
- **Verify first:** The existing graph axes are 0 to 100 and 0 to 300. Check the source module for the data it plots and that a 250 N line fits.

#### M1-13 · A rod sliced like a pulse
**medium** · effort S · comparison · textbook · section `slices-and-sums` · anchor **P2** (after)
> To set up an integral, cut the quantity into slices on which something is nearly constant
- **Shows:** Two aligned drawings. Left: the force arch F(t) with one strip of width dt and area F dt. Right: a rod of length L with a density profile λ(x) = λ₀ x/L (a ramp) drawn above it, one slice of width dx and area λ dx, and a mass label. The variable roles are linked by arrows: t ↔ x, F ↔ λ, impulse ↔ mass.
- **Why here:** P1 and P2 ask 'what plays the role of the time interval?' The mapping is a spatial analogy that is easier to see than to read. The Learn reading card's rod prompt (mass and centre of mass) then starts from a known pattern.
- **Purposes:** transfer-bridge, new-concept · **Build with:** two-state illustration
- **Existing:** mpRiemann is placed here and shows only the force pulse. This spot adds the rod. It could be a second mode of that figure rather than a new one.
- **Text equivalent:** A slice of duration dt contributes F dt of impulse, and a slice of length dx contributes λ(x) dx of mass.

#### M1-14 · Running total A(x) and its slope f(x)
**high** · effort M · interactive figure · textbook · section `fundamental-theorem` · anchor **P1** (after)
> If G′ = f on [a, b] and f is continuous, then ∫ₐᵇ f = G(b) − G(a).
- **Shows:** Two aligned graphs over [0, T]. Top: f(t) = F₀ sin(πt/T) with F₀ = 10 N and T = 0.2 s, the area up to a cursor at x shaded. Bottom: the running total A(x) rising from 0 to 1.2732 N·s with a tangent at x whose slope equals the top curve's height there. A second curve G(x) = A(x) + C shows that antiderivatives differ by a constant, and a bracket shows that G(b) − G(a) stays the same.
- **Interaction:** A cursor slider for x. The readout gives f(x), the slope of A at x, the area so far, and G(b) − G(a) for a chosen offset C.
- **Why here:** P1's proof idea ('the running total has slope f(x), so A and G differ by a constant') is the core of the theorem. Nothing in the lesson draws it. Seeing slope-equals-height makes the theorem an observation rather than a formula to memorise, and it connects the derivative and integral strands of the course.
- **Purposes:** multi-representation, graph-reading, mechanism · **Build with:** figure-kit
- **Existing:** mpRiemann shows how a sum tends to the exact number. It does not show A(x) or its slope.
- **Text equivalent:** The running area A(x) under the force pulse has slope equal to the pulse height F(x), and every antiderivative differs from A by a constant that cancels in G(b) − G(a).

#### M1-15 · Two integrands with asymptotes: 1/x² against 1/√\|x\|
**low** · effort M · comparison · textbook · section `fundamental-theorem` · anchor **P2** (after)
> The hypotheses matter. The theorem as stated needs an integrand that is continuous on the whole interval.
- **Shows:** Two plots over [−1, 1], both unbounded at x = 0. Left: 1/x² with the area near 0 growing without limit and the label 'diverges, not −2'. Right: 1/√\|x\| with the area up to ±ε shaded and a running total that settles at 4. Under each plot, the antiderivative value at ±1 is shown as a number line.
- **Interaction:** A slider for ε shows the area outside (−ε, ε) for both curves.
- **Why here:** P2 states that a vertical asymptote does not decide the question: one integral diverges and one converges to 4. The pair makes 'check which' concrete. It shares a component with M1-10, so build once.
- **Purposes:** misconception-repair, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** The Learn block spot M1-10 handles 1/x² alone. This one adds the convergent partner.
- **Text equivalent:** Area outside (−ε, ε) grows without limit for 1/x² but approaches 4 for 1/√\|x\|.
- **Verify first:** The integral of 1/√\|x\| from −1 to 1 is 2 × 2 = 4.

#### M1-16 · Boundary around two carts: equal and opposite impulses
**medium** · effort M · annotated illustration · textbook · section `internal-impulse` · anchor **P1** (after)
> Put the buffer on a second cart. Draw a boundary around both carts.
- **Shows:** A 1 kg cart at 4 m/s meets a 3 kg cart at rest, with a spring buffer between them and a dashed boundary around both. Two snapshots: start (momenta +4 and 0, total 4 kg·m/s) and maximum compression (each at 1 m/s, momenta +1 and +3, total 4). Arrows of equal length and opposite direction labelled −3 N·s and +3 N·s sit on either side of the spring. The sensor pulse area drawn on each cart cancels in the pair.
- **Interaction:** A slider on compression shows each cart's momentum and the sum, which stays at 4.
- **Why here:** The point is that the same sensor area can have two different meanings depending on the boundary. Labelling the system in the picture makes the signed areas visible and the question 'has the encounter ended?' answerable.
- **Purposes:** misconception-repair, geometry, worked-example-step · **Build with:** figure-kit
- **Existing:** None. The earlier graph is for a single cart and an external wall.
- **Text equivalent:** Inside a boundary around both carts the spring's impulses are +3 and −3 N·s and cancel, so the pair keeps 4 kg·m/s, with both carts at 1 m/s at the closest approach.

#### M1-17 · Velocity graph given, position graph revealed
**medium** · effort M · two-state predict/reveal · textbook · section `mp-calc-ftc-substitution-problems` · anchor **P1** (after)
> The same accumulation argument works when a velocity sensor replaces the force sensor.
- **Shows:** Setup: the velocity graph through (0, 2), (2, 2), (4, −2), (5, 0), with seconds and m/s on the axes, signed areas shaded (rectangle +4, triangles +1, −1, −1). Reveal: aligned position graph starting at 5 m, rising to 10 m at 3 s, then falling to 8 m at 5 s, with a horizontal tangent at the turn and the wheel's distance (7 m) marked.
- **Interaction:** A 'show my sketch' step: the learner draws, then compares with the reveal.
- **Why here:** The task is to sketch position from velocity. Showing the velocity graph as given data is setup, not spoiling. The reveal gives immediate feedback on turning point, signed area and distance versus displacement.
- **Purposes:** predict-then-reveal, graph-reading · **Build with:** figure-kit
- **Text equivalent:** Position starts at 5 m, reaches 10 m at 3 s where the velocity changes sign, and ends at 8 m at 5 s, while a wheel counts 7 m.
- **Verify first:** Check that the figure-kit can accept a sketch step. If not, make a static two-state drawing.

**Notes on existing visuals**

- *mpRiemann* — The figure is placed in both the Learn block and slices-and-sums, with an identical prompt and no link to the substitution or to the running-total idea. **Suggestion:** Keep it in the Learn block and in slices-and-sums but give the textbook placement a rod mode (M1-13). Add the running-total view (M1-14) as a separate figure.
- *part.graph 'Two ways to reverse the same cart'* — The axes are 0 to 100 on one side and 0 to 300 on the other. Two curves with equal area are drawn, but there is no limit line for the 250 N load in P5. **Suggestion:** See M1-12.

<details><summary>Sections judged better without a new visual (1)</summary>

- `substitution`: The substitution is covered by the Learn spot M1-09 and mpRiemann's exact line. The text is short, and a second figure here would be redundant.

</details>

### `mp-calc-taylor` — Linearise and expand with Taylor series

8 spots (2 high)

#### M1-18 · Add a relative-error panel with a 1 % band to the Taylor figure
**medium** · effort M · plot · learn · anchor **L3** (upgrade existing)
> Near the expansion point the first nonzero omitted term often estimates the error. For sin θ ≈ θ,
- **Shows:** Below the existing sin θ against polynomial plot, a second strip with the relative error (θ − sin θ)/sin θ in percent against θ, together with the estimate θ²/6. A shaded ±1 % band is drawn, crossings at 0.24 rad are marked, and the table values 0.1 rad: 0.17 %, 1 rad: 18.84 % (estimate about 17 %) and 2 rad are annotated.
- **Interaction:** Uses the existing order selector and θ slider, with a toggle that overlays the estimate.
- **Why here:** L3 builds a quantitative regime statement. The existing figure shows two curves departing, which is hard to read as a percent. A direct error curve against a band gives the 0.24 rad number by eye, and the gap between θ²/6 and the exact error at 1 rad becomes visible.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** mpTaylor draws sin θ and the polynomial and reports the error as text only. This adds the error curve and the band.
- **Text equivalent:** The relative error of θ against sin θ is 0.17 % at 0.1 rad, crosses 1 % near 0.24 rad and is 18.84 % at 1 rad.
- **Verify first:** For the second and third orders, plot the actual relative error rather than θ²/6. Note the y range at 2 rad (over 100 %).

#### M1-19 · Three expansions: harmonic well, quartic well, relativistic kinetic energy
**medium** · effort M · small multiples · learn · anchor **L4** (after)
> The same move appears everywhere. A potential U near a stable minimum a has U′(a) = 0,
- **Shows:** Three small plots. (1) U(x) near a minimum with the parabola ½U″(a)(x − a)² overlaid. (2) U = bx⁴ with the zero-curvature parabola missing, so the flat bottom and cubic force are visible. (3) (γ − 1)mc² and ½mv² against v/c from 0 to 0.6, separating visibly beyond about 0.3. Each carries a caption naming the leading term and where it fails.
- **Why here:** L4 gives three applications in a sentence each. The learner sees that one idea has three different leading terms and different breakdown regimes. This is a recap, so it sits after the paragraph.
- **Purposes:** transfer-bridge, summary-or-recap, regime-or-breakdown · **Build with:** graph data
- **Existing:** None. The chapter's flat-well section covers only the quartic case.
- **Text equivalent:** Near a minimum U looks like a parabola; for bx⁴ the leading force is cubic; and (γ − 1)mc² matches ½mv² until v approaches a sizeable fraction of c.
- **Verify first:** Choose v/c range and scales from the formulas; no source data needed.

#### M1-20 · Bowl and inverted bowl: same tangent, opposite curvature
**high** · effort S · two-state predict/reveal · textbook · section `mp-calc-taylor-predict` · anchor **P1** (after)
> Displace a bead a little from the bottom of a smooth circular bowl and let go.
- **Shows:** Setup: two tracks of radius R with a bead at each equilibrium, a horizontal tangent line, and signed arc length s positive to the right, with 'why does one bead come back?' as the only caption. Reveal: the same two tracks with the bead displaced, neighbouring heights marked (above the tangent at the bottom, below it at the top), the energy change drawn as a small bar (+ and −), and the quadratic term ± mg s²/(2R) labelled.
- **Why here:** P1 and P2 turn on the idea that the tangent has thrown away exactly the information needed. The setup picture lets the learner see that both tangents are identical before committing. The reveal shows curvature.
- **Purposes:** predict-then-reveal, misconception-repair, geometry · **Build with:** two-state illustration
- **Text equivalent:** Both beads sit where the tangent is horizontal, but nearby points of the bowl are higher than the tangent and nearby points of the inverted bowl are lower.

#### M1-21 · Two error budgets: height θ²/12 against force θ²/6
**medium** · effort M · plot · textbook · section `mp-calc-taylor-model` · anchor **P4** (after)
> How small is small enough? The first omitted term in the height is $−Rθ⁴/24$.
- **Shows:** A graph of relative error against θ from 0 to 0.5 rad with two curves: height (θ²/12) and force (θ²/6), a 1 % line, and markers at θ = 0.3 rad (0.75 % and 1.5 %) and at 0.25 rad (1.04 %, worked). Above it, a small bowl sketch with the bead at θ shows the height R(1 − cos θ) next to the parabola.
- **Interaction:** A θ slider on the bowl with readouts of the exact height and force, the leading terms and both fractional errors.
- **Why here:** P4 states that differentiating doubled the leading fractional error, and the worked step shows a force criterion failing where the height criterion passes. The graph shows the same θ passing one test and failing another.
- **Purposes:** graph-reading, multi-representation, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** mpTaylor is placed in the later regime section and handles sin θ only. This one is about two different quantities from the same expansion.
- **Text equivalent:** At θ = 0.3 rad the leading-term error is 0.75 % for the height and 1.5 % for the restoring force, so the force fails a 1 % budget first.

#### M1-22 · Hidden singularities at ±i set the radius
**high** · effort S · static diagram · textbook · section `when-series-fail` · anchor **P1** (after)
> A Taylor series is a claim about a neighbourhood. The series of ln(1 + x) converges only
- **Shows:** A complex plane with the origin, the points ±i marked for 1/(1 + x²), a circle of radius 1 around the origin, and the real axis with the interval (−1, 1) highlighted. A second panel for ln(1 + x) marks the singularity at −1 and a circle that touches it. The real-axis graph of 1/(1 + x²) is drawn smooth above both panels.
- **Why here:** The question asks why a series for a function that is smooth on the whole real line stops at \|x\| = 1. The answer lives in the complex plane and has no real-axis picture. The circle through ±i makes 'distance to the nearest singularity' literal.
- **Purposes:** new-concept, geometry, misconception-repair · **Build with:** physics-art
- **Text equivalent:** The function 1/(1 + x²) has singularities at ±i, a distance 1 from the origin, so its series converges only for \|x\| < 1.
- **Verify first:** The lesson says 'radius set by the nearest singularity of the function in the complex plane' and uses no complex-plane figure elsewhere. Keep the labelling elementary, because complex numbers appear only in the later exp-trig lesson.

#### M1-23 · Partial sums of ln(1 + x) at x = 0.9 and 1.1
**medium** · effort M · interactive figure · textbook · section `when-series-fail` · anchor **P2** (after)
> Series for sin, cos and eˣ converge for every x, but a few terms still describe only a small
- **Shows:** Left: the curve ln(1 + x) with partial-sum polynomials of 10, 20 and 40 terms over (−1, 1.5), hugging the curve inside and flying away beyond 1. Right: bars of partial sums against n for x = 0.9 (settling to ln 1.9 = 0.642) and x = 1.1 (growing in swings).
- **Interaction:** Slider for x from 0.5 to 1.5 and for the number of terms.
- **Why here:** The Python example prints partial sums and the learner has to read lists of numbers. A plot shows converge-versus-diverge at once and the edge at x = 1.
- **Purposes:** graph-reading, regime-or-breakdown, interactive-exploration · **Build with:** figure-kit
- **Existing:** None. mpTaylor only covers sin θ, which converges everywhere.
- **Text equivalent:** Partial sums of the ln(1 + x) series settle near 0.642 at x = 0.9 but grow without settling at x = 1.1.
- **Verify first:** Use the actual partial-sum values computed in the Python example.

#### M1-24 · Same flat well, two clocks: inertial swing and drag creep
**medium** · effort L · small multiples · textbook · section `flat-well` · anchor **P1** (after)
> Set the force to −bx³ with b positive. At twice the displacement the force grows eightfold.
- **Shows:** A U = bx⁴/4 well drawn beside the harmonic well, with the zero-slope tangent at the origin. Beneath it two x(t) traces from the same release point: an inertial one, oscillating through the centre, and a drag-balanced one (c x′ = −bx³), which creeps toward 0 more and more slowly, with no overshoot. A small (x, v) phase panel contrasts a closed loop with a line of states.
- **Interaction:** A release amplitude slider shows the oscillation period shrinking as the amplitude grows while the creep curve has no period.
- **Why here:** P1 asks how a flat tangent can still trap. P2 contrasts two dynamics for the same force. The question asks which description lets position fix the motion. Two traces carry that contrast faster than prose.
- **Purposes:** misconception-repair, multi-representation, mechanism · **Build with:** simulation
- **Text equivalent:** With force −bx³ the inertial bead oscillates through the centre with a period that shrinks as amplitude grows, while the drag-balanced bead creeps in without overshooting.
- **Verify first:** The creep solution comes from cx′ = −bx³, which gives x ∝ t^(−1/2). Check any numbers against the integrator and keep it a plain closed form if possible.

#### M1-25 · Slide a through zero: single well to double well
**medium** · effort M · interactive figure · textbook · section `mp-calc-taylor-problems` · anchor **P1** (after)
> A measured potential near the origin is $U(x) = ax² + bx⁴$ with b positive.
- **Shows:** U(x) = ax² + bx⁴ with the parabola ax² as a dashed reference, the force −2ax − 4bx³ below it, and the ratio 2bx²/a as a marker. As a decreases through 0 the single well flattens (quartic bottom) and splits into two minima at ±√(−a/(2b)) with curvature −4a, and the origin becomes a local maximum.
- **Interaction:** Sliders for a (positive and negative) and b. Readout of ω² = 2a/m, the displacement at which the nonlinear force is 5 % of the linear one, and the minima positions.
- **Why here:** Parts 2 to 4 of the problem all follow from one family of curves, and the transition at a = 0 is the surprising result. A sliding parameter is the only way to see the pitchfork before computing it.
- **Purposes:** interactive-exploration, regime-or-breakdown · **Build with:** figure-kit
- **Text equivalent:** For positive a the well is nearly harmonic with ω² = 2a/m, at a = 0 it is quartic and flat, and for negative a there are two minima at ±√(−a/(2b)).
- **Verify first:** This is a problem section, so a figure that shows the answers to the later parts spoils the exercise. Offer it after the learner has attempted them, or only reveal on demand.

**Notes on existing visuals**

- *mpTaylor* — It shows sin θ against polynomials for θ from 0 to 3.2 rad, and its main teaching number (the 1 % boundary near 0.245 rad) appears only as text. The y range of −2.5 to 3.5 hides the small differences where the lesson's interest lies. **Suggestion:** Add a relative-error strip (M1-18) or a zoomed inset for θ < 0.6 rad.

<details><summary>Sections judged better without a new visual (2)</summary>

- `taylor-polynomials`: The table is adequate and the next section's mpTaylor shows polynomial orders against sin. The factorial point is algebraic.
- `regime-and-error`: mpTaylor is already here. The improvement (an error panel with a 1 % band) is recorded as the upgrade spot M1-18 so that it is built once.

</details>

### `mp-calc-exp-trig` — Solve x′ = kx and x″ = −ω²x with exponentials, sines and cosines

7 spots (2 high)

#### M1-26 · Phase-plane companion (x, v/ω) for the oscillator figure
**high** · effort M · interactive figure · learn · anchor **L4** (upgrade existing)
> The same motion can be written as one cosine, a cos ωt + b sin ωt = A cos(ωt − φ),
- **Shows:** Beside the x(t) trace, a square plot of x horizontally against v/ω vertically with the start point (a, b) = (x₀, v₀/ω). A radius from the origin has length A = √(a² + b²) and angle φ = atan2(b, a), with a right triangle with legs a and b. A marker rotates clockwise as t advances. For a = b = 0.2 m, A = 0.283 m and φ = π/4.
- **Interaction:** Uses the figure's x₀, v₀ and ω sliders. A time cursor links the point on the circle with the point on the trace.
- **Why here:** L3 and L4 present a, b, A and φ as a list of formulas. The circle makes them geometry: a and b are coordinates, A is the radius and φ the angle. It also shows why two numbers are needed and why φ is undefined at A = 0.
- **Purposes:** geometry, multi-representation, notation-decoding · **Build with:** figure-kit
- **Existing:** mpOscillator draws only the x(t) curve with the tangent at 0. The same circle is reused in the textbook model section (M1-29), so build it once.
- **Text equivalent:** The start state (x₀, v₀/ω) is a point at distance A = √(a² + b²) from the origin and angle φ = atan2(b, a), and the motion keeps that distance while rotating clockwise.
- **Verify first:** Check the sign convention: the lesson uses A cos(ωt − φ), and the Physics free-spring lesson uses a plus sign. Label the convention on the drawing.

#### M1-27 · e^{iθ} on the unit circle with cos and sin as shadows
**medium** · effort M · interactive figure · learn · anchor **L4** (after)
> The same motion can be written as one cosine, a cos ωt + b sin ωt = A cos(ωt − φ),
- **Shows:** A unit circle with a point e^{iθ}, a projection onto the real axis labelled cos θ and onto the imaginary axis labelled sin θ. A side strip draws cos θ and sin θ against θ. A θ = π marker gives e^{iπ} = −1. A faded series row shows the even terms summing to cos θ and the odd terms summing to i sin θ.
- **Interaction:** θ slider, readout of cos θ, sin θ and the radius √(cos² + sin²) = 1.
- **Why here:** L4 asks the learner to accept Euler's formula from series, and then to read e^{iωt} as a solution whose real and imaginary parts are the two oscillator solutions. A rotating point turns that into something visible.
- **Purposes:** new-concept, multi-representation · **Build with:** figure-kit
- **Existing:** None. The textbook euler-formula section has no figure either, so this one serves both surfaces.
- **Text equivalent:** The point e^{iθ} is at (cos θ, sin θ) on the unit circle, so its real and imaginary parts are the cosine and sine solutions and its distance from the origin is always 1.
- **Verify first:** Complex numbers are introduced here for the first time in the maths course, so check that a prerequisite lesson covers the complex plane or add a one-line legend.

#### M1-28 · One photograph, two films
**low** · effort S · comparison · textbook · section `mp-calc-exp-trig-predict` · anchor **P1** (after)
> Freeze a film of a spring cart as it passes the centre mark. Run it forward, then backwards.
- **Shows:** A spring cart at x = 3 cm with a velocity arrow of −8 cm/s labelled forward and +8 cm/s labelled backwards, both with the same force arrow. Beside it, a cup at one temperature excess with one arrow only (cooling), and a backwards arrow marked as impossible. A caption says 'state needed: x and v' for the cart and 'state needed: excess' for the cup.
- **Why here:** The prediction asks which extra reading separates the films, and the contrast with the cooling cup says how much information each model needs. A shared picture of the two states sets up the later claim that x′ = kx needs one condition and x″ = −ω²x needs two.
- **Purposes:** predict-then-reveal, misconception-repair · **Build with:** physics-art
- **Text equivalent:** A cart at 3 cm can be moving at −8 or +8 cm/s under the same force, but a cooling cup's excess temperature alone fixes its rate.

#### M1-29 · The 5 cm circle from the readings (3, −4)
**high** · effort M · interactive figure · textbook · section `mp-calc-exp-trig-model` · anchor **P4** (after)
> Imagine plotting x horizontally and v/ω vertically, both in centimetres. The point starts at (3, −4).
- **Shows:** A square plot of x (cm) against v/ω (cm) with the starting point (3, −4), the radius 5 cm, a clockwise velocity arrow perpendicular to the radius, and the energy label ½kA² = 0.0025 J. A marker rotated a quarter turn clockwise lands on (−4, −3), with the numbers x = −4 cm and v = −6 cm/s. Turning points are at (±5, 0). An x(t) trace is linked below.
- **Interaction:** A time or angle slider moves the point; the readout gives x, v and the distance from the centre.
- **Why here:** P4 asks the reader to imagine this plot, and the worked step rotates (3, −4) a quarter turn. The mental picture is hard to build from words, and the sign of the rotation is the usual slip.
- **Purposes:** geometry, worked-example-step, multi-representation · **Build with:** figure-kit
- **Existing:** mpOscillator draws only x(t). This is the same circle as M1-26, so build it once and place it in both.
- **Text equivalent:** The point (x, v/ω) = (3, −4) cm turns clockwise on a circle of radius 5 cm, and a quarter period later it is at (−4, −3) cm, so x = −4 cm and v = −6 cm/s.
- **Verify first:** ω = 2 rad/s here, so v/ω = −4 cm gives v = −8 cm/s. The quarter-turn point (−4, −3) gives v = ωy = −6 cm/s.

#### M1-30 · Decay curve with τ ladder and tangent intercept
**medium** · effort S · plot · textbook · section `exp-decay` · anchor **P3** (after)
> With k = −1/τ the solution decays with time constant τ, falling to 1/e in τ seconds
- **Shows:** x/x₀ = e^{−t/τ} against t in units of τ. Markers at τ (0.368), 2τ (0.135), 3τ (0.050) and 5τ (0.0067) with equal-ratio steps shown as repeated factors of e⁻¹. The tangent at t = 0 cuts the axis at τ. A second axis relabels the curve for the half-life question: 8 days is 0.693τ with τ = 11.54 days, and 20 days leaves 0.177.
- **Interaction:** A slider for τ (and a switch between half-life and τ) rescales the time axis.
- **Why here:** The text gives three numbers (1/e, 5 %, 'fixed fraction in each equal interval') and a half-life question. The curve with a τ ladder anchors them. It also shows the contrast with the circle's constant radius that P1 draws.
- **Purposes:** graph-reading, scale-or-magnitude · **Build with:** graph data
- **Existing:** mpOscillator in the next section is for oscillation only. No decay figure exists in this lesson.
- **Text equivalent:** The excess falls to 37 % after one time constant, 5 % after three and 0.7 % after five, and a tangent at t = 0 reaches zero at t = τ.

#### M1-31 · Add a negative real part: the circle becomes a spiral
**low** · effort S · interactive figure · textbook · section `euler-formula` · anchor **P2** (after)
> Then d/dt e^{iωt} = iω e^{iωt} and d²/dt² e^{iωt} = −ω² e^{iωt}, so one complex exponential
- **Shows:** On the complex plane, e^{iωt} traces a unit circle. A damping slider adds a negative real part so that each turn ends closer to the origin, and the radius at successive turns shrinks by the same factor. A strip beneath shows the real part as a decaying cosine inside an envelope.
- **Interaction:** A decay-rate slider from 0 upwards, with a readout of the radius after each full turn.
- **Why here:** The paragraph previews the damping chapter ('shrinking radii'). One picture links this section's exponential decay to the circle and to the Learn upgrade in M1-26. It is a preview, so it is low priority.
- **Purposes:** transfer-bridge, mechanism · **Build with:** figure-kit
- **Existing:** Reuses the unit-circle component from M1-27.
- **Text equivalent:** With a negative real part in the exponent, the point e^{(−γ + iω)t} spirals inward and each turn ends at a smaller radius.

#### M1-32 · Two phase conventions agree at t = 0 and disagree in slope
**medium** · effort S · comparison · textbook · section `phase-sign` · anchor **P1** (after)
> The cart at 3 cm moving at −8 cm/s has coordinates (3, −4) when the second axis is v/ω.
- **Shows:** The (3, −4) point on its circle with the angle drawn counterclockwise (φ = −0.927 rad) for A cos(ωt − φ) and the mirrored one for A cos(ωt + φ) with φ = +0.927 rad. Beside it two x(t) curves with the same x(0) = 3 cm, one with slope −8 cm/s, the other with the wrong sign +8 cm/s, plus a 'position check passes, velocity check fails' marker.
- **Why here:** P2 states that a position check at t = 0 cannot catch a sign error. Putting both formulas on one graph with the same start shows exactly that, and the angle drawing tells the learner which sign goes with which convention.
- **Purposes:** misconception-repair, notation-decoding · **Build with:** graph data
- **Existing:** The Learn upgrade M1-26 draws one convention. This spot is the side-by-side repair.
- **Text equivalent:** Both conventions give x(0) = 3 cm, but only the minus form with φ = −0.927 rad gives the launch velocity −8 cm/s; the wrong sign gives +8 cm/s.
- **Verify first:** Check which of the two physical conventions needs the sign flip to give −8 cm/s and label it exactly as the text does.

**Notes on existing visuals**

- *mpOscillator* — It draws x(t) and a dashed tangent for the total motion. The two basis solutions a cos ωt and b sin ωt, which the lesson calls a two-dimensional space, are not shown separately. **Suggestion:** Add toggles for the two component curves in light and dark lines, and the phase-plane inset in M1-26.

<details><summary>Sections judged better without a new visual (2)</summary>

- `oscillator-solutions`: mpOscillator and a table are already here. The suggestion to show the cosine and sine components is recorded under existing_visual_observations.
- `mp-calc-exp-trig-problems`: The problem is a reasoning task about unfamiliar readings, and the 9 cm/s case is answered by the shrinking-radius picture already specified in M1-29 and M1-31. A new figure would give away the answers.

</details>

### `mp-calc-first-order-ode` — Solve separable and linear first-order differential equations

11 spots (3 high)

#### M2-01 · Force balance at three speeds, with the sign of dv/dt
**high** · effort S · annotated illustration · learn · anchor **L1** (beside)
> Ask first what the equation says without solving it: when the drag balances effective weight
- **Shows:** Left: the ball in oil drawn three times, at v below, at and above v_T = mg/b, with a downward arrow mg and an upward arrow bv whose lengths follow the lesson's m dv/dt = mg − bv. Right: a vertical line (phase line) of dv/dt against v with a straight descending line crossing zero at v_T = mg/b. Arrows on the v axis point up below v_T and down above it. Downward is positive, as the lesson states.
- **Why here:** L1 asks the learner to read the equation without solving it, and the terminal speed is the whole point. The text describes a balance of forces and a sign of dv/dt in words only. One static picture ties the force arrows to the sign of the rate, so L2's claim that every start converges to gτ is already believable before any integration.
- **Purposes:** new-concept, geometry, multi-representation · **Build with:** physics-art
- **Existing:** mpDrag shows the solution v(t) from rest and Euler dots. It never shows why the curve levels off. This is the cause, not the curve.
- **Text equivalent:** Below the terminal speed the weight exceeds drag so dv/dt is positive, at v = mg/b the two are equal and dv/dt is zero, above it drag exceeds weight and dv/dt is negative.

#### M2-02 · Several starting speeds, one gap decaying by e
**medium** · effort M · interactive figure · learn · anchor **L2** (upgrade existing)
> For every other start the signed gap u = v − gτ obeys u′ = −u/τ.
- **Shows:** The mpDrag axes with a start-speed slider v₀ (below, at, above gτ). The dashed asymptote v = gτ is drawn. A vertical bracket marks the gap u(t) at t = 0, τ and 2τ. Labels read u₀, u₀/e, u₀/e². The tangent at t = 0 is extended to meet v = gτ at t = τ.
- **Interaction:** Slider for v₀ from 0 to 2gτ. The curve, the gap brackets and the readout of u at each marked time update.
- **Why here:** L2 derives v(t) = gτ + (v₀ − gτ)e^(−t/τ) and says the gap keeps its sign. The existing figure only releases from rest, so the 'for every other start' step, and approach from above, is never seen. The tangent-meets-asymptote-at-τ picture gives τ a geometric meaning that the text states only as 'a few τ'.
- **Purposes:** graph-reading, multi-representation, interactive-exploration · **Build with:** figure-kit
- **Existing:** Extends mpDrag (exact curve plus Euler dots). It adds v₀ and the gap/τ markers. It does not replace the Euler comparison, which stays with the checkpoint-style step later.
- **Text equivalent:** The speed curve approaches gτ from any start; the gap to gτ shrinks by a factor e every time constant τ, and the initial tangent reaches gτ at t = τ.
- **Verify first:** Decide whether to add a start-speed slider to mpDrag or make a second figure. mpDrag is also placed in the check-a-solution textbook section and must keep its Euler role there.

#### M2-03 · One curve, four physical dressings
**medium** · effort M · small multiples · learn · anchor **L3** (after)
> Drag, a capacitor charging through a resistor (q_eq = CV, τ = RC), Newton cooling and radioactive decay
- **Shows:** Four small panels sharing one normalised relaxation curve x(t) = x_eq + (x₀ − x_eq)e^(−t/τ). Each carries its own labels: falling ball (v, gτ, τ = m/b), RC charging (q, CV, τ = RC), cooling coffee (T, room temperature, τ = 600 s from the reading card) and decay (N, 0, 1/λ). A small schematic icon sits in each panel. Each marks x_eq as a dashed line and τ on the time axis.
- **Why here:** L3 asserts that four unrelated systems share one shape and says recognising it lets you 'write the answer down'. Seeing x_eq and τ read off in four different units is what makes recognition a skill rather than a claim. It also prepares the reading-card coffee problem.
- **Purposes:** transfer-bridge, summary-or-recap, real-world-anchor · **Build with:** new component
- **Existing:** None. mpDrag is drag only.
- **Text equivalent:** Falling ball, charging capacitor, cooling coffee and radioactive decay each follow the same exponential approach to an equilibrium with a time constant τ.
- **Verify first:** Radioactive decay has x_eq = 0 and τ = 1/λ. Check the panel units against L3's p and q notation.

#### M2-04 · Linear drag against quadratic drag, same terminal speed
**medium** · effort M · plot · learn · anchor **L4** (after)
> It has a terminal speed too, but its approach to it follows a different curve
- **Shows:** Two curves on one axis, v/v_T against t/τ: 1 − e^(−t/τ) and tanh(gt/v_T), both rising to 1. A small inset or second panel shows the approach as a log of the gap, 1 − v/v_T, which is straight for linear drag and curves for quadratic drag.
- **Why here:** The text says 'a different curve' and that the model must be chosen by the physics. Both curves level at the same height, so the only difference is the shape of the approach. Seeing it is what makes 'choose by physics, not convenience' concrete, and it prepares the problem section where the two laws give different tails.
- **Purposes:** regime-or-breakdown, misconception-repair, graph-reading · **Build with:** graph data
- **Existing:** None. mpDrag is linear drag only.
- **Text equivalent:** Linear and quadratic drag reach the same terminal speed, but linear drag closes the gap exponentially and quadratic drag closes it more slowly at late times.
- **Verify first:** Pick a common scaling so both start with the same initial slope g; with different scaling the curves coincide near t = 0 and differ later.

#### M2-05 · Buoy strip: do the spacings ever stop shrinking?
**high** · effort M · two-state predict/reveal · textbook · section `mp-calc-first-order-ode-predict` · anchor **P1** (before)
> A boat drifts past markers on a straight canal. You switch off the drive
- **Shows:** Setup: a canal strip with the boat and marks every 2 s at 0, 6, 9 (spacings visibly shrinking from the first gap, with v = 6 then 3 m/s from P2). The learner places a guess for the next spacing and for whether the boat reaches a buoy 100 m ahead. Reveal: the spacings halve each time (6, 3, 1.5 … in speed), the positions converge on a vertical line at v₀τ ≈ 17.3 m, and the 100 m buoy sits far to the right. A second row shows the velocity halving every two seconds.
- **Interaction:** The learner drags the next mark, or types a spacing. A reveal button overlays the geometric sequence and the limit line.
- **Why here:** P1 separates two questions, 'does it stop' and 'does it pass a distant buoy'. The finite limiting distance is surprising, and the text asks the learner to commit first. A strip with equal time steps makes 'spacings shrink' visible, and the converging marks make the geometric series concrete before the model section formalises it.
- **Purposes:** predict-then-reveal, new-concept, graph-reading · **Build with:** two-state illustration
- **Existing:** The part's graph ('The observations agree twice, then separate') belongs to the model section and compares laws. This is a setup picture of the raw observations.
- **Text equivalent:** Markers every two seconds show the drift speed halving each interval, so the positions pile up toward a limit about 17.3 m from the start, well short of a buoy 100 m ahead.
- **Verify first:** In P2 the speed halves in two seconds (6 to 3 m/s). The limiting distance v₀τ ≈ 17.3 m is quoted in the model section. Use those figures; do not invent a mark spacing beyond them.

#### M2-06 · Thrust and drag arrows at three speeds
**medium** · effort S · annotated illustration · textbook · section `mp-calc-first-order-ode-model` · anchor **P1** (after)
> Draw the horizontal force arrows. With a constant forward thrust F and resistance coefficient b
- **Shows:** The boat drawn at v < F/b, v = F/b and v > F/b. A thrust arrow F points forward and a drag arrow bv points back, lengths to scale. Below each boat is the net arrow (forward, zero, backward) and a short marker on a speed axis showing the steady speed vₑ = F/b.
- **Why here:** P1 literally tells the learner to draw these arrows, and P2 relies on 'at vₑ the arrows cancel; faster slows, slower speeds up'. The drawing is the reasoning that makes subtracting the steady speed natural.
- **Purposes:** geometry, new-concept · **Build with:** physics-art
- **Existing:** Same component as the Learn force-balance picture (M2-01) with a thrust instead of weight. The textbook version could reuse it directly.
- **Text equivalent:** At speeds below F/b the thrust exceeds drag and the boat accelerates, at F/b the arrows cancel, and above F/b drag wins and the boat slows.

#### M2-07 · Euler step size against the gap: decay, overshoot, blow-up
**high** · effort M · interactive figure · textbook · section `mp-calc-first-order-ode-model` · anchor **P5** (after)
> A step calculation can manufacture a stop. Euler multiplies the gap by
- **Shows:** A gap-versus-step-number plot. The gap is multiplied by 1 − Δt/τ each step. A slider for Δt/τ from 0.1 to 2.5 (or three presets 0.5, 1, 1.5, 2.5) shows monotone decay, a single-step erasure at Δt = τ, sign-alternating decay for 1 < Δt/τ < 2, and growth beyond 2. A coloured band on the Δt axis marks the stable interval 0 < Δt < 2τ. A readout gives the multiplier.
- **Interaction:** Slider for Δt/τ; dots and multiplier update. A preset button sets Δt = τ and Δt = 2.2τ.
- **Why here:** P5 contains four distinct regimes in one dense paragraph, including the surprising 'step of τ erases the gap'. The learner cannot hold the sign pattern in their head from words. The picture makes the boundary 2τ visible.
- **Purposes:** regime-or-breakdown, interactive-exploration, mechanism · **Build with:** figure-kit
- **Existing:** mpDrag's Euler step choices are 3, 6, 12 and 30 steps over 3τ, so Δt is at most τ. It never reaches the unstable regime or the sign flip, despite the check-a-solution text P2 mentioning a step above 2τ. This figure fills that gap.
- **Text equivalent:** With multiplier 1 − Δt/τ the gap decays for step sizes below τ, flips sign each step between τ and 2τ and still shrinks, and grows without bound above 2τ.
- **Verify first:** Confirm that mpDrag's step options cannot exceed Δt = τ (dragSteps = 3, 6, 12, 30 over 3τ). The same figure could be placed in check-a-solution.

#### M2-10 · RC charging schematic with the charging curve
**low** · effort S · real-world photo or schematic · textbook · section `relaxing-to-equilibrium` · anchor **questions** (beside)
> An initially uncharged 4.7 µF capacitor connects to a 12 V supply through a 10 kΩ resistor.
- **Shows:** A one-loop circuit: 12 V source, 10 kΩ resistor, 4.7 µF capacitor. Next to it the voltage across the capacitor rising to 12 V, with τ = 0.047 s, 90 % = 10.8 V and t = 0.108 s marked.
- **Why here:** The problem puts three component values in words and asks for a time. A labelled loop and curve shows which quantity equals which. It also repeats the recognise-the-form theme of the section.
- **Purposes:** real-world-anchor, multi-representation · **Build with:** graph data
- **Existing:** None. The section has a table only.
- **Text equivalent:** A 12 V source charges a 4.7 µF capacitor through 10 kΩ; the capacitor voltage reaches 90 % of 12 V after about 0.108 s.
- **Verify first:** Check that this section's Python example uses different values (1000 Ω, 2 µF, 5 V). Do not reuse its numbers in the picture.

#### M2-08 · Net force against speed: the tangent at the balance speed
**medium** · effort S · plot · textbook · section `speed-balance` · anchor **P2** (after)
> Suppose a tow test finds that an extra 0.2 m/s requires an extra 12 N
- **Shows:** Net force F_net(v) against speed v around 5 m/s: a gently curved decreasing curve crossing zero at 5 m/s, with the tangent drawn there. A marked step of +0.2 m/s with a −12 N change gives the −60 N per m/s slope. A second axis scale divides by 120 kg to give −0.5 per second. The two sides of the balance are shaded to show small errors shrinking in both directions.
- **Why here:** P2 turns a tow test into 'a local rate slope'. 'The slope of the force with speed need not vanish' is the key point of the section, and a curve through zero with a tangent shows slope and value are different things.
- **Purposes:** graph-reading, notation-decoding · **Build with:** graph data
- **Text equivalent:** Net force is zero at 5 m/s with slope −60 N per m/s; dividing by 120 kg gives a rate slope of −0.5 per second.
- **Verify first:** The packet gives the slope as −60 N per m/s from 12 N per 0.2 m/s. Draw the curve with a visible curvature, but do not label any value that is not in the text.

#### M2-09 · Probe memory: the exponential weighting kernel
**medium** · effort M · interactive figure · textbook · section `probe-lag` · anchor **questions** (inside worked reasoning)
> Older temperatures get less weight.
- **Shows:** Top: the bath temperature B(s) for a program the learner picks (ramp, step, wave) with a vertical line at the current time t. Bottom: the weight exp(−(t−s)/τ)/τ on the same s axis, drawn as a filled area decaying into the past. A readout gives the weighted sum P(t) and the area under the kernel, which tends to 1 − e^(−t/τ).
- **Interaction:** Slider for t and for τ; a choice of bath program. The weight and the probe reading update.
- **Why here:** The question's closing sentences, 'the integration variable s labels earlier readings', are abstract and hard to hold. A picture of the kernel makes the convolution a weighted memory, and the follow-up constant-bath check ('the integral contributes 1 − e^(−t/τ)') becomes the visible area.
- **Purposes:** mechanism, notation-decoding, multi-representation · **Build with:** figure-kit
- **Existing:** probeLag covers only the ramp and the limiting gap, not the general integral formula.
- **Text equivalent:** The probe reading is a weighted average of earlier bath temperatures, with weight exp(−(t−s)/τ)/τ that falls off for older times.

#### M2-11 · Three coasting readings under two resistance laws
**medium** · effort S · small multiples · textbook · section `mp-calc-first-order-ode-problems` · anchor **questions** (after)
> What should you plot to get a straight line? Determine c/m.
- **Shows:** Panel A: v against t with the three readings 6, 3, 2 m/s at 0, 2, 4 s, plus the linear-drag prediction (third reading 1.5 m/s) and the quadratic-drag curve v = 6/(1 + t/2) passing through all three. Panel B: ln v against t, which is not straight for the data. Panel C: 1/v against t, which is straight with slope 1/12 s per m per s. A fourth small plot shows position against time: bounded for linear drag, logarithmic for quadratic.
- **Why here:** The question asks 'what should you plot to get a straight line', a skill that is easy to state and hard to see. The same data under three transformations shows why 1/v linearises quadratic drag. The distance plot dramatises the line 'the same first half time concealed very different tails'.
- **Purposes:** graph-reading, regime-or-breakdown, misconception-repair · **Build with:** graph data
- **Existing:** The model-section graph ('The observations agree twice, then separate') shows the first two readings agreeing. This extends it with a third reading and linearising axes.
- **Text equivalent:** The readings 6, 3, 2 m/s lie on a straight line only when 1/v is plotted against t, with slope 1/12 s per metre per second.
- **Verify first:** Check the existing graph data of this part to see what the third reading is. The packet says the first two readings agree and then separate.

**Notes on existing visuals**

- *mpDrag* — dragSteps is 3, 6, 12, 30 over 3τ, so the largest step is τ. The textbook text in check-a-solution P2 mentions 'a step exceeding 2τ can instead make the numerical gap grow', and the model section P5 describes overshoot, but the figure cannot show it. The curve is also only a release from rest. **Suggestion:** Add a coarse step option (for example 1.5 steps over 3τ, or a Δt/τ slider up to 2.5) and a start-speed slider, or place a separate figure (M2-07, M2-02).
- *probeLag* — Only the ramp case with a vertical gap marker is shown. The key idea of the part is that the target moves, and the probe's history weighting is not seen. **Suggestion:** Optionally add the kernel view (M2-09) as a second figure in the questions block.

<details><summary>Sections judged better without a new visual (4)</summary>

- `separable-equations`: A short derivation that the Learn force balance, the Learn gap figure and the model section already cover; its main step is the recipe, not a picture. A slope-field overlay could be added later but would not do new work.
- `check-a-solution`: mpDrag (exact curve plus Euler dots) is placed here and does the job for the halving test. The unstable regime is covered by the spot in the model section (M2-07).
- `probe-lag`: The probeLag figure (bath dashed, probe solid, gap marked) already covers the ramp. The only added value is the weighting kernel (M2-09).
- `mp-calc-first-order-ode-model`: The part graph 'The observations agree twice, then separate' already supports P4. Added spots are limited to the force arrows and the step-size regimes.

</details>

### `mp-calc-gradient` — Take partial derivatives and the gradient of a field

7 spots (2 high)

#### M2-12 · Direction dial: D_u U against angle
**high** · effort M · interactive figure · learn · anchor **L3** (after)
> Second, the rate of change in any direction is the dot product of the gradient
- **Shows:** At (1, 1) m with ∇U = (5, 3) J/m. A circle of unit vectors u with a draggable angle. The gradient arrow is drawn, together with the projection of ∇U onto u. Next to it, D_u U = ∇U·u against the angle as a cosine curve with amplitude \|∇U\| = √34 ≈ 5.83 J/m. The maximum sits at the gradient direction, the zeros at the two level-curve tangents, and the minimum at −∇U (the force direction).
- **Interaction:** Slider for the angle of u (and optionally for the point). The rate, the projection and the highlighted point on the cosine curve update.
- **Why here:** L3 compresses three facts into one paragraph: steepest increase, D_u U = ∇U·u, and perpendicularity to level curves. They are the same cosine, and a dial shows it. The existing figure shows the gradient and the force but no direction u, so the 'any direction' claim has no picture.
- **Purposes:** geometry, interactive-exploration, multi-representation · **Build with:** figure-kit
- **Existing:** mpGradient shows level curves, the gradient arrow and the force arrow at a chosen point. It has no direction u and no rate-against-direction plot. This builds on it.
- **Text equivalent:** At (1, 1) the rate of change of U in direction u is 5 cos φ + 3 sin φ in joules per metre, largest along the gradient, zero along the contour, and most negative along the force.
- **Verify first:** Same component is wanted by the textbook rail-angle spot (M2-14) and the directional-rates spot (M2-17). Build one reusable direction-dial.

#### M2-13 · Contour map with two separate probes
**medium** · effort S · two-state predict/reveal · textbook · section `mp-calc-gradient-predict` · anchor **P3** (after)
> At one position a map gives a rise of 6 mJ for each millimetre east
- **Shows:** Setup: a patch of contour map with the bead at one point and two short probe moves (1 mm east, 1 mm north) drawn as arrows from the bead, each labelled with the energy change (+6 mJ and −8 mJ). The learner predicts the direction of the trap force. Reveal: a force arrow (−6, 8) N, the contour tangent through the bead, and the rail directions that cost nothing.
- **Interaction:** The learner clicks a direction for the force before revealing.
- **Why here:** P1–P2 describe a contour map in words ('tightly packed contours') and P3 asks the learner to treat two moves as separate experiments. The picture shows that a small east or north experiment is a measurement on a map, and the prediction forces a sign decision (force against the rise).
- **Purposes:** predict-then-reveal, geometry, new-concept · **Build with:** two-state illustration
- **Existing:** mpGradient is placed only in Learn and in gradient-and-force. This part has none.
- **Text equivalent:** A move 1 mm east raises the energy by 6 mJ and a move 1 mm north lowers it by 8 mJ, so the local gradient is (6, −8) and the force is its opposite.
- **Verify first:** The model section calls the result (6, −8) N, so the gradient components are in newtons. Keep mJ/mm labels on the setup and N on the reveal.

#### M2-14 · Rotating rail: energy per metre against rail angle
**medium** · effort S · interactive figure · textbook · section `mp-calc-gradient-model` · anchor **P3** (after)
> Replace the rail along the direction (4, 3). The corresponding unit vector is (4/5, 3/5).
- **Shows:** The gradient (6, −8) N drawn from a point, a rail line through it at an adjustable angle, and the projection of the gradient onto the rail with its value in J/m. Marked positions: rail (4/5, 3/5) giving 0 (perpendicular), rail (−3/5, 4/5) giving −10 J/m (all of the force along the rail). A small plot of energy per metre against rail angle runs from −10 to +10.
- **Interaction:** Slider for the rail angle, with preset buttons for the two rails of the text.
- **Why here:** P3 and P4 give two special rails with different results. The learner has to hold the unit vectors, the dot product and the 'normal force balances' idea together. A rotating rail makes the zero and the extreme values the endpoints of one cosine.
- **Purposes:** geometry, worked-example-step, interactive-exploration · **Build with:** figure-kit
- **Existing:** Shares a component with the Learn direction dial (M2-12) but with the lesson's own bead numbers (6, −8). It is the textbook's real-world version.
- **Text equivalent:** Along the rail (4/5, 3/5) the energy change per metre is 6(4/5) − 8(3/5) = 0 J/m and along (−3/5, 4/5) it is −10 J/m.
- **Verify first:** Reuse the direction-dial component. A different reading of the second rail: the text says all 10 N acts along it, so the sign convention in the plot must match.

#### M2-15 · Moving bead, moving contours: 12 J/s plus 5 J/s
**medium** · effort S · two-state predict/reveal · textbook · section `mp-calc-gradient-model` · anchor **worked** (inside worked reasoning)
> The bead moves east at 2 m/s while the potential at fixed points rises at 5 J/s.
- **Shows:** Setup: a contour map with the bead and a velocity arrow of 2 m/s east, and a note that contour levels at fixed points rise at 5 J/s. Reveal: two bars for the bead's reading rate, a 12 J/s bar from crossing contours (∇U·v) stacked with a 5 J/s bar from the sweeping contours, total 17 J/s. A separate bar shows the force's power, −12 W, from the spatial term only.
- **Why here:** P5 says a reading can change because the bead crosses contours or because contours sweep past it. That distinction is invisible in the equation dU/dt = ∂U/∂t + ∇U·v. The stacked bars show where each joule per second comes from and why only the first part is power from the trap.
- **Purposes:** mechanism, misconception-repair, worked-example-step · **Build with:** two-state illustration
- **Text equivalent:** The bead's reading rises at 17 J/s: 12 J/s from moving across contours plus 5 J/s from the contours themselves changing, and the trap's power is −12 W.
- **Verify first:** The packet gives ∇U·v = 12 J/s, so the east component of ∇U is 6 N. Use the same numbers as the model section.

#### M2-16 · Slice the potential: holding y fixed
**medium** · effort M · interactive figure · textbook · section `partial-derivatives` · anchor **P2** (after)
> For U(x, y), the partial derivative ∂U/∂x is the ordinary derivative in x
- **Shows:** A contour map of U = 2x² + xy + y² with a draggable horizontal line y = y₀ (and a switch to vertical). Beside it the one-variable curve U(x, y₀) and its tangent at the chosen x, with slope 4x + y₀ printed. A second tab slices along x = x₀ for ∂U/∂y = x + 2y.
- **Interaction:** Sliders for the held value, the position along the slice, and the slice direction.
- **Why here:** 'Hold the other variables fixed' is the central idea of the section, and a learner who only sees formulas cannot see what is held. Slicing the map turns a partial derivative into the slope of an ordinary curve.
- **Purposes:** notation-decoding, geometry · **Build with:** figure-kit
- **Existing:** mpGradient shows contours but not slices.
- **Text equivalent:** Holding y at a fixed value turns U into a curve in x whose slope at x is ∂U/∂x = 4x + y.
- **Verify first:** The section's own example is x²y + 3y² − 2x. Either use that function or the Learn potential, but be consistent with the section's numbers.

#### M2-17 · xy/(x²+y²): flat on the axes, one half on the diagonal
**high** · effort M · small multiples · textbook · section `directional-rates` · anchor **P1** (after)
> Differentiability guarantees D_u f = ∇f · u. A single linear approximation then works
- **Shows:** Left: a contour or colour map of f = xy/(x²+y²) near the origin showing values depending only on direction (spokes), 0 on both axes and 1/2 along the diagonal. Right: three one-variable plots of f along the x axis, the y axis and the diagonal, with the numeric values from the Python example (0.5, 0, 0). A polar plot of f against angle gives (sin 2θ)/2.
- **Why here:** P1 says both partial derivatives are zero but the function is not continuous. This is the standard reason that 'having partials is weaker than being smooth', and it cannot be understood from the formula alone. Seeing spokes makes the lack of a single limit at the origin visible, and the learner sees why ∇f·u would predict zero in every direction.
- **Purposes:** misconception-repair, regime-or-breakdown, graph-reading · **Build with:** graph data
- **Existing:** None. The Python example only prints three values.
- **Text equivalent:** The function equals 0 along both axes, so both partial derivatives vanish at the origin, but it equals one half along the diagonal, so it is not continuous there.
- **Verify first:** The Learn L4 refers to the same example ('the experiment below'). One figure can serve both surfaces.

#### M2-18 · Second trap: a tangent step is free only to first order
**low** · effort S · static diagram · textbook · section `mp-calc-gradient-problems` · anchor **questions** (after)
> A student predicts no energy cost to travel a full metre north.
- **Shows:** Contour map of U = 2x² + 2xy + y² = x² + (x + y)² at (1, −1), with the force (−2, 0) N, the tangent direction north and the actual 1 m northward path along x = 1 ending on a higher contour. A small plot of U(1, y) = 1 + (y + 1)² against y shows the zero slope at the start and the 1 J cost after 1 m. The valley line of least energy (y = −x) is dashed.
- **Why here:** The mistake is to take 'zero first-order work' as 'zero work for a finite move'. The map shows the straight path leaving the contour, and the plot shows a zero slope with finite cost. The completed square also reads as a valley along y = −x.
- **Purposes:** worked-example-step, regime-or-breakdown, geometry · **Build with:** graph data
- **Text equivalent:** A one-metre move north from (1, −1) keeps zero slope at the start but climbs by 1 J because the straight path curves away from the contour.

**Notes on existing visuals**

- *mpGradient* — It shows contours, gradient, force and the line to the origin, which serves the Learn prediction well. It does not show the unit vector u or a rate against direction, though L3 depends on D_u U = ∇U·u. **Suggestion:** Add an optional unit-direction handle and a rate readout, or build the dial (M2-12) as a companion figure.

<details><summary>Sections judged better without a new visual (2)</summary>

- `gradient-and-force`: mpGradient and the part table already show contours, gradient, force and the origin-line. The direction rate is covered by the dial in Learn (M2-12).
- `mp-calc-gradient`: Learn L1 (prediction) and L2 are served by mpGradient. L4's chain rule and counterexample are covered by the textbook spots (M2-15, M2-17); a second figure would clutter a short lesson.

</details>

### `mp-calc-line-integral` — Integrate a force along a path and decide whether work depends on the route

8 spots (3 high)

#### M2-19 · One step of the line integral: dr, F and the projection
**high** · effort M · annotated illustration · learn · anchor **L2** (upgrade existing)
> To make that computable, parametrise the path as r(t) = (x(t), y(t)) for t from a to b.
- **Shows:** A curved path with one highlighted step. At the point r(t): the tangent arrow r′(t) dt, the force F(r(t)), and the shadow of F on dr as a shaded bar of length F·dr. The four decisions of L2 are numbered on the picture: 1 choose r(t), 2 differentiate to r′, 3 evaluate F on the path, 4 dot. A strip underneath marks the same step on the t axis as a thin slice under the integrand F·r′.
- **Interaction:** A slider for t moves the highlighted step along the path and updates F·r′ in a readout.
- **Why here:** L1 and L2 move from 'cut into tiny steps' to a formula. The learner has to connect dr, r′ dt and the dot product. A single drawn step does that work, and the t strip shows why the vector integral is an ordinary one.
- **Purposes:** notation-decoding, geometry, worked-example-step · **Build with:** figure-kit
- **Existing:** mpPath shows the path and force arrows at five points but not dr, not the projection and not the parametrising variable. This adds those and could extend mpPath with a t slider.
- **Text equivalent:** At each point on the path the work in a small step is the component of the force along the step times the step length, which equals F·r′ dt.
- **Verify first:** mpPath is also placed in conservative-forces and holds a path from (0,0) to (1,1). Decide between extending mpPath and a separate figure.

#### M2-20 · The punctured plane: a field that passes the test and still circulates
**high** · effort M · comparison · learn · anchor **L4** (after)
> the experiment below has a field that passes the test and still does work 2π around a circle
- **Shows:** Two panels. Left: the swirl (−y, x), magnitude growing with radius, a circle with the work 2π for the unit circle, and the cross-partials −1 against 1 failing. Right: (−y, x)/(x² + y²), magnitude 1/r, a circle that also gives 2π, the missing origin marked as an open dot, and two loops: one that can shrink to a point inside the domain (work 0) and one around the hole (work 2π).
- **Why here:** L4 and the margin note 'Holes in the domain' make a subtle claim: the cross-partial test passes yet the work is 2π. A learner needs to see that a loop around the missing point cannot shrink within the domain. This is the root of the 'no holes' condition.
- **Purposes:** misconception-repair, new-concept, geometry · **Build with:** new component
- **Existing:** mpPath uses a different pair of fields (2xy, x²) and a swirl; it does not show the punctured field.
- **Text equivalent:** The field (−y, x)/(x² + y²) has equal cross-partial derivatives, yet its work around a circle through the missing origin is 2π, because the loop cannot shrink to a point without crossing the hole.
- **Verify first:** The Learn Python example uses (2xy, x²) and (−y, x); the hole field appears only in prose. Check with the author which field the 'experiment below' refers to.

#### M2-21 · The fan table with two routes
**high** · effort M · two-state predict/reveal · textbook · section `mp-calc-line-integral-predict` · anchor **P1** (before)
> A small cart moves on a horizontal table. Fans blow east.
- **Shows:** Setup: a plan view of the 2 m by 1 m table. Short eastward arrows grow with y (zero at the south edge, 3 N/m × 1 m = 3 N at the north edge). The cart starts at the southwest corner. Two guide routes are drawn: east-then-north, north-then-east. The learner predicts which pays more. Reveal: per-leg joules (0 + 0 against 0 + 6) and the closed trip 6 J.
- **Interaction:** The learner chooses a route; a reveal button adds the per-leg work labels.
- **Why here:** The text builds a mental picture in prose (wind weak at south, strong at north) and asks the learner to imagine a detour that pays. The picture fixes the geometry. The prediction commits before the model section's 'north-first earns 6 J, east-first earns zero'.
- **Purposes:** predict-then-reveal, new-concept, geometry · **Build with:** two-state illustration
- **Existing:** The model-section graph shows the area between paths later. There is no picture of the table itself.
- **Text equivalent:** Eastward fan force k·y grows from 0 at the south edge to 3 N at the north edge, so travelling east along the north edge earns 6 J over 2 m while along the south edge it earns nothing.
- **Verify first:** Use k = 3 N/m, 2 m wide, 1 m deep as in P3. The forcing direction is east only; do not draw any north component.

#### M2-22 · Same curve, two timings, same work
**medium** · effort S · small multiples · textbook · section `mp-calc-line-integral-model` · anchor **P5** (after)
> You may run that path at a different speed. A faster passage raises instantaneous power
- **Shows:** The curved route (x = 2u, y = u²) drawn twice with dots at equal time steps. In the first, u = t and the dots are evenly spaced. In the second, u = t² and the dots bunch up near the start. Below, power against time and work against time for each, with the same final area 2 J. A third line marks speed-dependent drag as the case where the cancellation fails.
- **Why here:** P5 states a cancellation: faster passage raises power and shortens time exactly in proportion. The worked example then uses u = t². The picture makes the cancellation visible and explains why the integrand changed to 12t⁵ while the answer stayed 2 J.
- **Purposes:** mechanism, misconception-repair · **Build with:** graph data
- **Existing:** None. The part's graph shows route areas, not timing.
- **Text equivalent:** Running the same route faster or slower changes the power curve but not the area under it, so the work remains 2 J.
- **Verify first:** Check that the worked example says x = 2t², y = t⁴ and integrand 12t⁵; the figure should use those numbers for the second timing.

#### M2-23 · Quarter circle with a turning force
**medium** · effort S · annotated illustration · textbook · section `parametrise-the-path` · anchor **P1** (after)
> The fans were chosen to make the sideways term vanish. Let the force turn
- **Shows:** A quarter circle of radius R = 2 m, with the cart at three angles. At each point the force (−ky, kx) is drawn tangent to the circle, with magnitude kR growing with nothing else. A strip shows dr along the same tangent, so F·dr is just \|F\| ds. The θ axis marks 0 to π/2 and the total k π R²/2.
- **Why here:** The text says that when force turns, the direction of each small displacement matters as much as its length. The Python example is the quarter circle, but there is no picture of the force lying along the path. Seeing F parallel to dr everywhere explains why the work is simply force times arc length.
- **Purposes:** geometry, worked-example-step · **Build with:** physics-art
- **Existing:** mpPath uses a (0,0)–(1,1) path with straight/bent routes, not an arc.
- **Text equivalent:** On the quarter circle of radius 2 m the force (−ky, kx) points along the path everywhere with size kR, so the work equals kR times the arc length, which is kπR²/2.
- **Verify first:** Python example uses R = 2, k = 3 and prints k π R²/2 ≈ 18.85.

#### M2-24 · Why ∂P/∂y = ∂Q/∂x: work around a tiny rectangle
**medium** · effort M · annotated illustration · textbook · section `conservative-forces` · anchor **P2** (after)
> In the plane, for F = (P, Q) with continuous partial derivatives on a region without holes
- **Shows:** A tiny rectangle dx by dy with the force arrows on the four sides. The bottom and top sides carry P(x, y) dx and P(x, y + dy) dx, the right and left sides carry Q dy. The leftover when going around is (∂Q/∂x − ∂P/∂y) dx dy, written beside the picture. Beneath, a stacking of many tiny rectangles whose inner sides cancel, leaving the big loop.
- **Why here:** P2 states the test and warns that it is only a test; without the loop picture the equality of cross-partials looks arbitrary. It also connects to the 'no holes' condition, since stacked rectangles fill only a region without a hole.
- **Purposes:** mechanism, notation-decoding, new-concept · **Build with:** two-state illustration
- **Existing:** mpPath tests path independence numerically but does not show why the cross-partial test works.
- **Text equivalent:** Work around a tiny rectangle equals (∂Q/∂x − ∂P/∂y) dx dy, so the cross-partial test says every tiny loop does zero work.
- **Verify first:** Needs a static drawing only; a physics-art style primitive set can supply the arrows.

#### M2-25 · Straight route against detour on the incline
**medium** · effort S · comparison · textbook · section `when-the-test-fails` · anchor **questions** (after)
> A block slides up a fixed plane inclined at θ, with friction coefficient μ and a pull
- **Shows:** A side or plan view of the incline with two routes between the same endpoints: a straight route of length L and a longer detour. Two bar pairs show the work of gravity (−mgL sin θ, equal for both) and friction (−μmg cos θ times path length, more negative for the detour). A shaded bar gives their sum.
- **Why here:** The question asks how the work depends on the route for two forces. Placing gravity and friction bars side by side makes conservative and nonconservative forces visually distinct, which is the point of the section.
- **Purposes:** misconception-repair, geometry · **Build with:** physics-art
- **Existing:** The Python example prints −μmg times length for a straight and a detour route (√2 m and 2 m), but there is no picture.
- **Text equivalent:** Gravity does the same work on both routes between the same endpoints, but friction does more negative work on the longer detour.

#### M2-26 · Fan table with the repaired field (ky, kx)
**low** · effort S · comparison · textbook · section `mp-calc-line-integral-problems` · anchor **questions** (after)
> Compare all three routes again. How much work does the extra component do on the curved path?
- **Shows:** The table of the predict section redrawn with arrows (ky, kx) and the equipotentials of U = −kxy as hyperbola branches. The three routes (east-first, north-first, curved x = 2u, y = u²) all end on the same contour. Each is labelled 6 J. The curved path shows 2 J from the eastward part and 4 J from G dy.
- **Why here:** The problem sequence repairs a broken field and then asks for all three routes again. A picture with equipotentials makes 'every trip earns 6 J from the potential drop' visual, and it reconnects the curved path's 2 + 4 split.
- **Purposes:** multi-representation, worked-example-step · **Build with:** physics-art
- **Existing:** Reuses the predict-section table drawing (M2-21).
- **Text equivalent:** With G = kx added, all three routes from the southwest to the northeast corner earn 6 J, because the force now has the potential U = −kxy.
- **Verify first:** On the curved path the packet says 2 J eastward plus 4 J from G dy. Check that the three route totals are consistent with U(0,0) − U(2,1) = 6 J (k = 3).

**Notes on existing visuals**

- *mpPath* — Five force arrows are drawn but not the step dr or the projection of F onto it, and no equipotentials are drawn for the conservative field. The same figure is placed in the Learn block and in conservative-forces with the same prompt. **Suggestion:** Add dr and the shaded projection for one step, and overlay contours of U when the conservative field is chosen, so 'which field has a potential' is visible. Consider a different prompt in the textbook placement.

<details><summary>Sections judged better without a new visual (2)</summary>

- `mp-calc-line-integral-model`: The part graph already shows the area between the two routes. The only extra spot is the timing comparison (M2-22).
- `mp-calc-line-integral`: Learn L1 and L3 are served by mpPath, which tests path independence for two fields. Learn spots are limited to the single-step decode and the punctured plane.

</details>

## Linear algebra

### `mp-lin-dot-cross` — Combine vectors in 3D with dot and cross products

6 spots (3 high)

#### M3-01 · The wrench in 3D: r, F, the squeeze part and the turning part
**high** · effort M · annotated illustration · learn · anchor **L3** (after)
> For the wrench, τ = (0, −8, 6) N·m: the push has an out-of-plane part
- **Shows:** A right-handed x-y-z frame. The handle r = (2, 0, 0) m lies along x. F = (0, 3, 4) N starts at the handle tip with its y part (3 N) and z part (4 N) as dashed legs. F has no x part, so the squeeze readout shows F·r̂ = 0 N. The torque arrow τ = (0, −8, 6) N·m is drawn from the origin, perpendicular to the plane of r and F, with the curl arrow of the right-hand rule around it. The components of τ are tied to the legs: τ_y = −r_x F_z = −8 and τ_z = r_x F_y = 6.
- **Interaction:** Optional slider that rotates F about x so τ swings in the y-z plane while \|τ\| = 2·5 = 10 N·m stays fixed; a toggle that adds an x part to F, which changes the squeeze readout but not τ.
- **Why here:** L1 poses two questions (how much squeezes, which axis turns) and L3 answers them in numbers only. The learner has to hold three vectors in 3D, two of them out of the page, with no drawing. The existing crossArea figure is a plane picture with generic vectors and does not show the wrench numbers or the mixed signs in τ.
- **Purposes:** geometry, new-concept, worked-example-step · **Build with:** figure-kit
- **Existing:** crossArea is generic and flat. This one uses the lesson's own wrench and shows the out-of-plane direction.
- **Text equivalent:** The handle r = (2, 0, 0) m and the force F = (0, 3, 4) N give the torque τ = (0, −8, 6) N·m, which is perpendicular to both and has length 10 N·m; no part of F acts along the handle.
- **Verify first:** Needs an oblique 3D projection that stays readable at 390 px; do not use colour alone to tell the legs apart. Check the sign of τ_y against the lesson (cross(r, f) in the Python example).

#### M3-04 · Door set-up: top view and tilt view
**medium** · effort S · two-state predict/reveal · textbook · section `mp-lin-dot-cross-predict` · anchor **P2** (after)
> Picture a door with a vertical hinge. Let x run from hinge to handle
- **Shows:** Setup state: top view of the door with the hinge at the origin, the handle at r = (0.8, 0, 0) m, the force F = (30, 20, −10) N and axes x, y, z (z up). The learner sketches the displacement for a tiny dθ. Reveal state: the handle moves 0.8 dθ along +y and the work is 20 × 0.8 dθ = 16 dθ J. A side view shows the −10 N pushing down, with the 8 N m tilt moment the hinge must resist, and the 30 N along the door doing no work.
- **Why here:** P3 asks the learner to sketch the displacement before any multiplication, and the model section produces dW = 16 dθ and the extra 8 N m tilt moment. A setup/reveal pair makes the commitment concrete and shows why only F_y does work while F_z creates a moment about a different axis.
- **Purposes:** predict-then-reveal, geometry, worked-example-step · **Build with:** two-state illustration
- **Text equivalent:** The handle 0.8 m from the hinge moves 0.8 dθ along +y, so only the 20 N y part of F = (30, 20, −10) N does work, 16 dθ joules; the 30 N is along the door and the 10 N downward part tilts it.
- **Verify first:** Keep the reveal hidden until the learner commits, as in other predict/reveal illustrations.

#### M3-05 · Split F = (3, 4, 5) N along and across u
**low** · effort S · annotated illustration · textbook · section `dot-as-projection` · anchor **M1** (after)
> a = (a·u) u + (a − (a·u) u),  where  u·(a − (a·u) u) = 0
- **Shows:** A 3D sketch of u = (0.6, 0.8, 0) as a unit arrow in the x-y plane, F = (3, 4, 5) N with its shadow (3, 4, 0) N along u (length 5 N) and the leftover (0, 0, 5) N standing perpendicular. Each symbol of M1 is labelled on the picture: (a·u) as a length, (a·u)u as the shadow vector, the bracket as the leftover.
- **Why here:** M1 and M2 are compact notation and the exercise numbers have an easy geometric reading. A picture ties each symbol to an arrow before the learner meets b of non-unit length in M2.
- **Purposes:** notation-decoding, geometry · **Build with:** physics-art
- **Existing:** crossArea draws the projection of b onto a in a plane; this is the lesson-specific 3D split and could be a preset of the same figure.
- **Text equivalent:** F = (3, 4, 5) N splits into 5 N along u, the vector (3, 4, 0) N, plus (0, 0, 5) N across it, and the two parts are perpendicular.
- **Verify first:** If crossArea can show a projection preset, this becomes a preset rather than a new figure.

#### M3-02 · Right-hand rule and the out-of-plane a × b
**high** · effort M · interactive figure · textbook · section `cross-as-area-and-torque` · anchor **P1** (upgrade existing)
> The cross product a × b is perpendicular to both a and b, has length
- **Shows:** Extend crossArea with a 3D view: a lies in the page, b turns about a at angle θ, and a × b is an arrow perpendicular to the page whose length equals the shaded parallelogram area. A curl arrow runs from a toward b. A swap toggle turns a × b into b × a and flips the arrow. At θ = 0 and 180° the arrow collapses to a point. Readouts: components of a × b, \|a\|\|b\| sin θ, parallelogram area.
- **Interaction:** Slider for θ, a swap-order toggle, optional rotation of the scene so the learner can look along the thumb.
- **Why here:** P1 asks the learner to follow a right-hand rule and a perpendicular direction, but crossArea draws only the plane quantities, so the direction of the product is never seen. The question "which way does a 20 N push along +y at 0.3 m along +x turn a bolt?" depends on exactly this picture.
- **Purposes:** geometry, new-concept, multi-representation · **Build with:** figure-kit
- **Existing:** crossArea shows area and the projection (dot part) but not the perpendicular arrow; this upgrades it rather than duplicating.
- **Text equivalent:** Turning b away from a changes the parallelogram area as \|a\|\|b\| sin θ, and a × b is an arrow perpendicular to the page whose direction flips when the order is swapped.
- **Verify first:** Confirm in math-figures-physics-linear.mjs (crossAreaFigure) whether the out-of-plane arrow can be added without a new 3D helper.

#### M3-03 · The box spanned by three vectors, and the flat box
**high** · effort M · interactive figure · textbook · section `triple-product-volume` · anchor **P1** (before)
> The triple product a·(b × c) is a single number. Its size is the volume
- **Shows:** An oblique view of the parallelepiped of a = (1, 0, 0), b = (1, 2, 0), c = (1, 1, 3), with the base parallelogram of b and c shaded and the height of a above it marked. Readouts: \|b × c\| (area), height a·n̂, volume 6. A preset swaps in (1, 2, 3), (4, 5, 6), (7, 8, 9): the box collapses into a flat sheet and the volume reads 0. A third preset swaps two vectors to show the sign flip.
- **Interaction:** Presets for the two sets in the Python example, a swap of two vectors, and a slider that tilts c toward the plane of a and b.
- **Why here:** The text relies on base times height and on "coplanar means zero", both spatial. The rows (1, 2, 3), (4, 5, 6), (7, 8, 9) look innocuous as numbers, and seeing the box collapse makes the zero meaningful.
- **Purposes:** geometry, new-concept, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** None; no volume figure exists. The asset is reused for Gram–Schmidt (qr-and-volume spot).
- **Text equivalent:** The vectors (1, 0, 0), (1, 2, 0), (1, 1, 3) span a box of volume 6, while the rows (1, 2, 3), (4, 5, 6), (7, 8, 9) lie in one plane and span volume 0.
- **Verify first:** Needs the 3D oblique helper shared with the wrench spot.

#### M3-06 · Fixed force versus tangential force on the sweeping handle
**medium** · effort M · comparison · textbook · section `mp-lin-dot-cross-problems` · anchor **P1** (after)
> Keep a 20 N force pointing along the original y direction while the handle sweeps
- **Shows:** Two side-by-side top views of the handle path from (0.8, 0) to (0, 0.8) m. Left: a 20 N force always along +y, lever arm 0.8 cos θ, net displacement (−0.8, 0.8) m; torque 16 cos θ and work 16 J. Right: a force that turns with the handle, torque constant at 16 N m, work 8π J. A shared small plot shows torque against θ for both.
- **Interaction:** Slider for the handle angle θ that moves both panels and the two torque readouts.
- **Why here:** The last question says multiplying one force vector by the net displacement fails when the vector turns. The side-by-side makes the wrong model visible.
- **Purposes:** misconception-repair, multi-representation · **Build with:** figure-kit
- **Text equivalent:** With a fixed 20 N force along y the torque is 16 cos θ N m and the work is 16 J, while a force that turns with the handle keeps the torque at 16 N m and does 8π J.

**Notes on existing visuals**

- *crossArea* — It is a plane picture. It does not show the perpendicular direction of a × b or the order flip, and it is used at both the Learn block and the textbook section. **Suggestion:** Add the out-of-plane arrow and a swap toggle (M3-02) and a wrench preset for the Learn block (M3-01).

<details><summary>Sections judged better without a new visual (2)</summary>

- `mp-lin-dot-cross`: L2 (dot product, projection, work) is covered by the projection arrow in crossArea; L4 (triple product, a × (b × c) identity) is a short pointer to a later lesson, and the box spot lives in the textbook section.
- `mp-lin-dot-cross-model`: The door calculation is covered by the setup/reveal door spot in the predict section; a second figure here would be clutter.

</details>

### `mp-lin-orthonormal` — Read a vector’s coordinates in an orthonormal frame

6 spots (1 high)

#### M3-07 · The 50 N crate in slope axes
**medium** · effort S · two-state predict/reveal · learn · anchor **L2** (after)
> A basis e₁, e₂, e₃ is orthonormal when every vector has length 1
- **Shows:** Setup: a ramp at 30° with the 50 N weight straight down and two choices of axes, horizontal-vertical and slope-and-normal. Reveal: the weight splits into c₁ = −25 N along the slope and c₂ = −43.301 N across it, with the right-angle box and the check 25² + 43.301² = 50². The frame e₁ = (cos 30°, sin 30°), e₂ = (−sin 30°, cos 30°) is drawn at the crate.
- **Interaction:** Slider for the ramp angle updating c₁, c₂ and the length check.
- **Why here:** L1 motivates the lesson with the crate, but the numbers in L2 (−25 N and −43.301 N) have no picture. The existing frameCoords uses an abstract v = (4, 3).
- **Purposes:** geometry, worked-example-step, new-concept · **Build with:** two-state illustration
- **Existing:** frameCoords is abstract; this is a concrete physical anchor and could be a preset instead of a new figure.
- **Text equivalent:** In axes along the slope the 50 N weight has coordinates −25 N along the slope and −43.301 N across it, and their squares sum to 50².
- **Verify first:** Check the sign convention against the Python example (e1 up the slope, weight (0, −50)).

#### M3-09 · Which observer owns this arrow? A setup sketch
**low** · effort S · static diagram · textbook · section `mp-lin-orthonormal-predict` · anchor **P2** (before)
> Draw the tip of the bow axis three squares east and four north
- **Shows:** A chart grid with the bow axis tip at (3, 4), the port axis a quarter turn anticlockwise, the log reading 5 m/s ahead and a river arrow of 2 m/s east. The sum is left out, so the learner completes "velocity of the boat relative to …" for each arrow before the model section reveals the numbers.
- **Why here:** P3 asks the learner to complete a sentence about reference bodies. A picture of the arrows and two frames makes the question answerable, and leaving the sum out keeps the prediction open.
- **Purposes:** predict-then-reveal, misconception-repair · **Build with:** two-state illustration
- **Existing:** Same asset as M3-08 in an earlier state; build one drawing in two states.
- **Text equivalent:** A boat heads along a chart axis through (3, 4), steaming at 5 m/s through water that flows east at 2 m/s relative to land.
- **Verify first:** Share the asset with M3-08.

#### M3-08 · Boat: chart axes, deck axes and the current
**high** · effort M · annotated illustration · textbook · section `mp-lin-orthonormal-model` · anchor **P3** (after)
> What would a deck display show for velocity over land? Dot (5, 4)
- **Shows:** One chart with east and north axes and a second pair rotated by the angle of (3/5, 4/5): forward and port. Arrows: the through-water velocity (5, 0) deck = (3, 4) chart, the current (2, 0) chart = (1.2, −1.6) deck, and the land velocity (5, 4) chart = (6.2, −1.6) deck, drawn as a head-to-tail triangle. Right-angle ticks mark both frames. A readout lists both coordinate pairs and the common length √41.
- **Interaction:** Toggle between chart and deck coordinates for the same arrows (arrows fixed, labels change). Optional slider for the current speed.
- **Why here:** The section mixes a rotation (Q) with an addition (the current) and warns that they solve different problems. The three arrows are easy to place in the wrong frame, and seeing one arrow with two coordinate pairs is the key idea. The chapter has no figure here.
- **Purposes:** multi-representation, geometry, notation-decoding · **Build with:** figure-kit
- **Text equivalent:** The land velocity is (5, 4) m/s in chart axes and (6.2, −1.6) m/s in deck axes, one arrow of length √41 m/s read in two frames.
- **Verify first:** Check Q direction: columns (3/5, 4/5) and (−4/5, 3/5); deck coordinates = Qᵀ·chart.

#### M3-10 · Failure case for the slanted basis
**low** · effort S · interactive figure · textbook · section `coordinates-by-dot-product` · anchor **P2** (upgrade existing)
> If e₁, e₂, e₃ are orthonormal, every vector is v = c₁e₁ + c₂e₂ + c₃e₃
- **Shows:** In frameCoords, add a preset with the exercise basis (1, 0), (1, 1) and v = (1, 1). The dotted rebuild lands at (3, 2) instead of (1, 1), with the true coordinates 0 and 1 shown in a second readout.
- **Interaction:** Preset button for the exact basis in the exercise.
- **Why here:** The exercise "why does the recipe fail for (1, 0), (1, 1)?" has a numeric answer the figure can show directly if the preset exists.
- **Purposes:** misconception-repair, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** frameCoords has a slanted frame but uses v = (4, 3); this is a preset change only.
- **Text equivalent:** For the basis (1, 0), (1, 1) the dot products 1 and 2 rebuild (3, 2), not v = (1, 1), whose true coordinates are 0 and 1.
- **Verify first:** Check what slanted angle the figure offers.

#### M3-11 · A boost moves the origin; a rotation does not
**medium** · effort M · comparison · textbook · section `boost-is-not-a-basis-change` · anchor **P1** (after)
> Changing the basis keeps the origin and the observer fixed and relabels
- **Shows:** Two small velocity-space panels. Left: a basis change turns the axes and every arrow keeps its tip relative to the origin (v → Qᵀv). Right: a boost by u = (3, 0, 0) shifts the particles (5, 1, 0), (1, −1, 0) to (2, 1, 0), (−2, −1, 0). The vector between them (−4, −2, 0) is unchanged, and a particle at rest now sits at −u.
- **Interaction:** Slider for u; the difference arrow stays fixed while the origin dot moves.
- **Why here:** The text says a basis change sends 0 to 0 and a boost does not, and that differences survive. That is easy to say and hard to picture; a side-by-side makes the affine versus linear distinction visible.
- **Purposes:** misconception-repair, geometry · **Build with:** figure-kit
- **Text equivalent:** A boost by u shifts every velocity by −u and moves the origin, but the difference between two velocities stays (−4, −2, 0).

#### M3-12 · Heading chooser: velocity triangle for the crossing
**medium** · effort M · interactive figure · textbook · section `mp-lin-orthonormal-problems` · anchor **P1** (after)
> The boat can now turn. Its speed through the water stays 5 m/s
- **Shows:** A velocity triangle with the current (2, 0) m/s east and a circle of radius 5 m/s for the possible through-water velocities. The learner picks a heading and sees the land velocity from the tip. Two presets: straight north (46 s, 92 m drift) and (−2, √21)/5 (50.2 s, no drift). A readout of time to cross 230 m.
- **Interaction:** Heading slider or drag; readouts of the north component, drift and crossing time.
- **Why here:** The problems ask to choose the heading without calculating an angle and compare the quickest and straight crossings. The speed circle also makes the last question (current 5 m/s) obvious: the circle no longer reaches the north axis.
- **Purposes:** geometry, interactive-exploration · **Build with:** figure-kit
- **Text equivalent:** With a 5 m/s boat in a 2 m/s east current, heading (−2, √21)/5 gives a straight north track at √21 m/s in 50.2 s, while heading north takes 46 s and drifts 92 m east.
- **Verify first:** Check the 46 s and 50.2 s figures against the text.

**Notes on existing visuals**

- *frameCoords* — It uses v = (4, 3) and a turnable frame. The Learn crate numbers and the textbook basis (1, 0), (1, 1) are not shown. **Suggestion:** Add presets for the 30° crate (−25 N, −43.301 N) and for the basis (1, 0), (1, 1) with v = (1, 1).

<details><summary>Sections judged better without a new visual (1)</summary>

- `mp-lin-orthonormal`: L3 (rebuild, Pythagoras, matrix form) is algebra that frameCoords already reads out; L4 (frame change versus boost) is handled by the boost section spot.

</details>

### `mp-lin-rotation` — Turn a frame with rotation matrices

7 spots (2 high)

#### M3-18 · rotationOrder: preset for the (1, 2, 3) example
**low** · effort S · interactive figure · learn · anchor **L3** (upgrade existing)
> In two dimensions rotations commute. In three they do not. A quarter turn about x
- **Shows:** Add a preset to rotationOrder that applies quarter turns about x and y to the vector (1, 2, 3) and shows (2, −3, −1) against (3, 1, 2), plus a small-angle slider range so the two results converge.
- **Interaction:** Preset button; small-angle slider.
- **Why here:** L3 quotes two outputs that the existing figure shows only as three unit arrows. The small-angle remark in the textbook (angular velocity adds as a vector) is a good slider test.
- **Purposes:** worked-example-step, multi-representation · **Build with:** figure-kit
- **Existing:** rotationOrder exists; this is an extension.
- **Text equivalent:** A quarter turn about x then about y sends (1, 2, 3) to (2, −3, −1), and the other order sends it to (3, 1, 2).
- **Verify first:** Check the existing preset list in rotationOrder.

#### M3-17 · K as a quarter turn: ẑ × v
**low** · effort S · small multiples · learn · anchor **L4** (after)
> Let the angle depend on time, r(t) = R_z(ωt) r₀. Differentiating the columns gives
- **Shows:** Three small panels: v, then Kv = ẑ × v (a quarter turn, same length), then K²v = −v in the xy plane. Under them the equations ṙ = ω ẑ × r and r̈ = −ω² r with the two arrows on the circle.
- **Why here:** L4 compresses several steps (dR/dt = ωKR, Kv = ẑ × v, K² = −diag(1, 1, 0)) into four lines. A picture of K as a quarter turn makes the acceleration result follow without algebra and links to the rotating-frames lesson.
- **Purposes:** notation-decoding, geometry, transfer-bridge · **Build with:** physics-art
- **Existing:** Overlaps the rotating-position spot; use one circle asset with Learn and textbook placement.
- **Text equivalent:** Applying K to a vector in the xy plane turns it a quarter turn, and applying it twice reverses it, which is why r̈ = −ω² r.
- **Verify first:** Share the asset with M3-16.

#### M3-14 · Two films of one bead: platform view and room view
**high** · effort M · two-state predict/reveal · textbook · section `mp-lin-rotation-predict` · anchor **P1** (after)
> On a slowly turning platform, draw a straight radial groove. Slide a bead
- **Shows:** Two panels with a shared time slider t from 0 to 0.5 s. Platform view: the groove along east and the bead at 0.30 m + 0.40 t m. Room view: the same bead on an outward spiral; a clipped-bead toggle turns the room path into a circle. In the setup state the room panel is hidden until the learner sketches the spiral.
- **Interaction:** Time slider with stepped frames at 0, 0.1 … 0.5 s as fallback; clipped-bead toggle; ω = 2 rad/s fixed.
- **Why here:** P1 and P2 describe two films that no picture shows, and P3 supplies the numbers. A changing basis carrying "an entire velocity" is the hardest idea in the lesson and is truly about change over time.
- **Purposes:** predict-then-reveal, geometry, mechanism · **Build with:** figure-kit
- **Existing:** The part graph "first half second after the guide…" belongs to the prediction question but is a plot, not the two views.
- **Text equivalent:** At the release instant the groove points east, the bead is 0.30 m out and slides at 0.40 m/s; in the room frame it also moves 0.60 m/s north because the platform turns at 2 rad/s.
- **Verify first:** Check whether the part.graph in the model section already holds one of these views.

#### M3-15 · Acceleration of the bead: the rotating pair eᵣ, eθ
**high** · effort M · annotated illustration · textbook · section `mp-lin-rotation-model` · anchor **P3** (after)
> Differentiate again. The radial velocity changes direction, contributing $r′ω$ along the transverse axis.
- **Shows:** Two successive film frames a small step apart. They show eᵣ and eθ at θ and θ + ωΔt with the three changes marked: the radial velocity turning gives r′ω along eθ, the transverse speed rω growing gives another r′ω, and the transverse direction turning gives −rω² along eᵣ. A table pairs each with its value for r = 0.30 m, ω = 2 rad/s, r′ = 0.40 m/s: −rω² = −1.20 m/s² and 2r′ω = 1.60 m/s².
- **Interaction:** Step button through the three contributions, each highlighted in turn.
- **Why here:** P3 says these are three separate changes you could mark on two successive film frames, which is a direct request for the picture. P4 gives the sum and warns that missing a term halves the side load.
- **Purposes:** mechanism, geometry, notation-decoding, worked-example-step · **Build with:** figure-kit
- **Text equivalent:** The bead's acceleration has −rω² = −1.20 m/s² along the radius and r′ω + r′ω = 1.60 m/s² along the transverse direction.
- **Verify first:** Keep the notation consistent with the Forces chapter's rotating-frame lessons.

#### M3-13 · Read the columns: where e₁ and e₂ land
**medium** · effort M · interactive figure · textbook · section `rotation-columns` · anchor **P2** (after)
> A rotation sends the unit arrows e₁, e₂, e₃ to a new orthonormal triple
- **Shows:** A plane with the original e₁, e₂ (faint) and their images (cos θ, sin θ), (−sin θ, cos θ) (bold), the matrix R_z(θ) beside it with each column line-coded to its arrow, and the dot products of the columns. A reflection toggle shows [[0, 1], [1, 0]] with det −1 and the orientation reversed. The third axis stays at (0, 0, 1).
- **Interaction:** Slider for θ (30° preset from the Python example); a toggle between rotation and reflection.
- **Why here:** "A matrix sends unit arrows to its columns" is in L1 and P2, but the existing rotationOrder shows the composition of two 3D rotations, not the single-column reading. The questions ask learners to tell a rotation from a reflection, which is easy to see.
- **Purposes:** new-concept, geometry, multi-representation, notation-decoding · **Build with:** figure-kit
- **Existing:** rotationOrder builds on the columns idea; this is the prior step.
- **Text equivalent:** For R_z(θ) the first column is the image of e₁ and the second the image of e₂, both unit vectors, perpendicular, with determinant +1; a reflection has the same orthonormal columns but determinant −1.

#### M3-16 · Circle with r, v = ω ẑ × r and the centripetal a
**low** · effort S · static diagram · textbook · section `rotating-position` · anchor **P1** (after)
> A point on a circle of radius R turning at the angular speed ω has the position
- **Shows:** A circle of radius 3 m with the point at ωt = 1 rad, r from the centre, v perpendicular (a further quarter turn) of length 6 m/s with components (−5.0488, 3.2418), and the acceleration toward the centre of length 12 m/s². A small arc arrow marks the quarter turn of ẑ × r.
- **Interaction:** None, or a slider for t.
- **Why here:** P1 says "ω times r turned a further quarter turn" and the questions ask for the direction of the acceleration. The standard circle picture is missing from the section.
- **Purposes:** geometry, multi-representation · **Build with:** physics-art
- **Text equivalent:** At t = 0.5 s the point at radius 3 m has velocity (−5.0488, 3.2418) m/s of speed 6 m/s perpendicular to r, and an acceleration of 12 m/s² toward the centre.

#### M3-19 · Released bead: a straight line in the room, a trailing groove in the camera
**medium** · effort M · comparison · textbook · section `mp-lin-rotation-problems` · anchor **P1** (after)
> Return to outward sliding and the original instant. The groove and its drive disappear
- **Shows:** Left: the room frame, the bead from (0.30, 0) m moving at (0.40, 0.60) m/s to (0.50, 0.30) m at t = 0.5 s, with the groove drawn at t = 0 and at t = 0.5 s (turned 1 rad). Right: the camera frame, where the bead trails the groove at −0.259 m transverse. The area rate x vᵧ − y vₓ = 0.18 m²/s is shown as a thin triangle growing at a constant rate.
- **Interaction:** Time slider.
- **Why here:** The questions ask for a predicted sign of the transverse coordinate and a conserved quantity, and the geometry (the groove turns away from a straight track) explains both.
- **Purposes:** multi-representation, mechanism, graph-reading · **Build with:** figure-kit
- **Existing:** Related to the predict-section spot; the part.graph in the model section may show the released track.
- **Text equivalent:** After release the bead moves in a straight line at (0.40, 0.60) m/s, reaching (0.50, 0.30) m at 0.50 s, while the groove has turned 1 rad and the bead lies −0.259 m transverse to it.
- **Verify first:** Check what the part.graph in the model section already plots.

**Notes on existing visuals**

- *rotationOrder* — It is placed at the Learn block and in rotations-do-not-commute, but no figure shows a single rotation and its columns first. **Suggestion:** Put the single-rotation column figure first (M3-13) and keep rotationOrder for non-commutation; add a (1, 2, 3) preset (M3-18).
- *part.graph in mp-lin-rotation-model* — A graph titled "The first half second after the guide either stays or disappears" sits in the model section. Its relation to the prediction text is not visible in the packet. **Suggestion:** Check its content against the two-frame spots (M3-14, M3-19) before building a new figure.

<details><summary>Sections judged better without a new visual (2)</summary>

- `rotations-do-not-commute`: The existing rotationOrder figure does the job; only a preset is suggested in the Learn spot.
- `mp-lin-rotation`: L1 and L2 are served by the rotation-columns spot in the textbook, including the reflection toggle.

</details>

### `mp-lin-gram-schmidt` — Build an orthonormal frame with Gram–Schmidt

7 spots (1 high)

#### M3-24 · Loss of orthogonality against near-dependence
**medium** · effort M · plot · learn · anchor **L4** (after)
> In exact arithmetic the two common versions agree. Classical Gram–Schmidt subtracts
- **Shows:** A log-scale plot with a dependence parameter ε on one axis and the largest off-diagonal entry of QᵀQ on the other, with one curve for classical and one for modified Gram–Schmidt. Both rise as ε → 0 and the modified curve stays lower but not zero.
- **Interaction:** Slider for ε with the matching Gram matrices shown.
- **Why here:** L4 mentions a second experiment and makes claims ("loses orthogonality", "does better here", "it too can lose") that are better seen as a plot than read.
- **Purposes:** regime-or-breakdown, graph-reading · **Build with:** graph data
- **Existing:** The Learn experiment is runnable but prints numbers; the plot would summarise them.
- **Text equivalent:** As the vectors become nearly dependent, classical Gram–Schmidt loses orthogonality faster than the modified version, which also degrades.
- **Verify first:** Use data from the actual Learn experiment; do not invent values.

#### X-26 · Camera levelling with plumb line (gravity) and dipping magnetic compass
**medium** · effort S · annotated illustration · textbook · section `mp-lin-gram-schmidt-predict` · anchor **P1** (after)
> To level a camera, first find up. A plumb line gives a good vertical once
- **Shows:** 3D schematic of a tripod/camera housing with two sensor arrows: reliable vertical plumb-line vector u = (0, 3, 4) and dipping magnetometer arrow b = (2, 3, 4) angled into the ground, plus a vertical light ray casting b's horizontal floor shadow b - (b dot u)u = (2, 0, 0) to define true level north n and east e = n x u.
- **Why here:** The entire predict/model arc of mp-lin-gram-schmidt builds Gram-Schmidt from an IMU/camera-levelling problem (accelerometer vertical + dipping magnetometer), which has zero visuals in the textbook section. Drawing the overhead light-shadow makes 'keep the trusted axis first' physically unforgettable.
- **Purposes:** real-world-anchor, geometry, mechanism · **Build with:** new component
- **Existing:** gramStep in subtract-and-normalise is an abstract 2D (v1, v2) plane widget; it does not depict the 3D camera, plumb line, or magnetic dip angle.
- **Text equivalent:** 3D diagram of a camera with a vertical plumb-line vector and a dipping compass vector whose horizontal shadow on the level plane defines magnetic north after subtracting its vertical component.
- **Verify first:** Check that all vector coordinates match mp-lin-gram-schmidt-predict P3 and model P1-P2 exactly: up = (0, 3, 4), b = (2, 3, 4), remainder = (2, 0, 0), e = (0, -4/5, 3/5).

#### M3-20 · Plumb line, dipping sensor and its shadow
**high** · effort M · two-state predict/reveal · textbook · section `mp-lin-gram-schmidt-predict` · anchor **P2** (after)
> Imagine shining light straight down the plumb line. The shadow of the second arrow
- **Shows:** 3D view with the up vector a = (0, 3, 4) (normalised u = (0, 3/5, 4/5)) and the second reading b = (2, 3, 4). Setup: both arrows and the floor plane. Reveal: the component b·u = 5 along u and the leftover (2, 0, 0) perpendicular to u, with a right-angle marker and the leftover length 2.
- **Interaction:** Predict step: the learner estimates the shadow length before it appears.
- **Why here:** The section hangs on "what is left after removing the part along up", a geometric operation described in words only. This is the first place the learner meets the leftover vector.
- **Purposes:** predict-then-reveal, geometry, new-concept · **Build with:** figure-kit
- **Existing:** gramStep appears in the next section and is 2D; this one precedes it with a concrete 3D story.
- **Text equivalent:** Removing the 5-unit part of b = (2, 3, 4) along the plumb direction (0, 3/5, 4/5) leaves the horizontal vector (2, 0, 0), perpendicular to it.
- **Verify first:** Same 3D helper as the dot-cross spots.

#### M3-21 · A short shadow amplifies error
**medium** · effort M · interactive figure · textbook · section `mp-lin-gram-schmidt-model` · anchor **P4** (after)
> What if the second vector is almost vertical? Its shadow is a small difference
- **Shows:** The u axis and a second reading nearly parallel to it. The leftover arrow shrinks to length 2 or 0.01 and a fixed perpendicular error of 0.01 is drawn as a small cone around it. Readouts: heading error ≈ 0.005 rad for a shadow of 2 and 45° for a shadow of 0.01; at exact verticality every heading is possible.
- **Interaction:** Slider for the angle between b and u (so the shadow length changes); toggle for the error size.
- **Why here:** P4 gives numbers (shadow 2 and 0.01, error 0.01, 0.005 rad and 45°) that a dragging learner can feel. It is the numerical breakdown of the algorithm and returns in the classical versus modified paragraph of the Learn block.
- **Purposes:** regime-or-breakdown, interactive-exploration, scale-or-magnitude · **Build with:** figure-kit
- **Existing:** The gramStep prompt asks what happens to the leftover when vectors become parallel; this adds the error side, so link or fold into one figure.
- **Text equivalent:** An error of 0.01 across a shadow of length 2 turns the heading by about 0.005 rad, but the same error across a shadow of length 0.01 turns it by 45°.
- **Verify first:** Check: arctan(0.01/2) ≈ 0.005 and arctan(1) = 45°.

#### M3-22 · Three-vector Gram–Schmidt stepper
**medium** · effort M · interactive figure · both · section `subtract-and-normalise` · anchor **P2** (after)
> Start with a nonzero vector and keep its direction by setting q₁ = v₁ / \|v₁\|.
- **Shows:** A 3D stepper for v₁ = (1, 1, 0), v₂ = (1, 0, 1), v₃ = (0, 1, 1): step 1 q₁, step 2 subtract the part along q₁ and normalise to q₂, step 3 subtract both parts and normalise to q₃. Each step lists the dot products, the leftover and its length (√2, √1.5, 2/√3) and a running Gram matrix.
- **Interaction:** Next/back buttons; a reorder button that changes the first vector and the frame; an optional dependent third vector showing a zero leftover.
- **Why here:** gramStep stops after one 2D step. The textbook and Learn say "and so on", and the third vector needs both subtractions. The Learn example prints the final numbers without the steps.
- **Purposes:** mechanism, worked-example-step, geometry · **Build with:** figure-kit
- **Existing:** gramStep shows one step in 2D; this continues to three vectors.
- **Text equivalent:** Gram–Schmidt on (1, 1, 0), (1, 0, 1), (0, 1, 1) yields three orthonormal vectors in turn with leftover lengths √2, √1.5 and 2/√3.
- **Verify first:** Check that gramStep does not already offer a 3D mode.

#### M3-23 · Volume as the product of leftover heights
**medium** · effort S · annotated illustration · textbook · section `qr-and-volume` · anchor **P1** (after)
> The lengths \|uₖ\| are the leftovers: how much new direction each vector brings.
- **Shows:** The parallelepiped of (1, 1, 0), (1, 0, 1), (0, 1, 1) built in three stages: a segment of length √2, a parallelogram of height √1.5, then the box of height 2/√3. The product 2 is shown against \|det A\|. A nearly flat third vector shows a leftover near zero.
- **Interaction:** Slider that flattens the third vector (leftover and volume fall).
- **Why here:** The text says the leftovers are base times height. The same box is used for the triple product in the dot-cross lesson, so the figure links the two lessons.
- **Purposes:** multi-representation, geometry, transfer-bridge · **Build with:** figure-kit
- **Existing:** Reuses the triple-product box of mp-lin-dot-cross.
- **Text equivalent:** The box of (1, 1, 0), (1, 0, 1), (0, 1, 1) has volume 2, equal to the product of the leftover lengths √2 · √1.5 · 2/√3.
- **Verify first:** Needs the shared box component.

#### M3-25 · Telescope axes from the pointing direction and a second star
**low** · effort S · annotated illustration · textbook · section `mp-lin-gram-schmidt-problems` · anchor **P1** (after)
> A telescope must point along (1, 1, 0). A second reference star lies along (1, 2, 2).
- **Shows:** A 3D sketch with the pointing direction (1, 1, 0), the star (1, 2, 2), the 3/2 shadow along the pointing direction and the leftover (−1/2, 1/2, 2); the third axis (2, −2, 1)/3 completes the right-handed frame.
- **Why here:** The exercise needs a subtraction, a cross product and a three-axis frame in one problem; a picture checks right-handedness.
- **Purposes:** geometry, worked-example-step · **Build with:** physics-art
- **Existing:** Another use of the 3D helper; small.
- **Text equivalent:** Subtracting 3/2 of (1, 1, 0) from (1, 2, 2) leaves (−1/2, 1/2, 2), perpendicular to the pointing direction.

**Notes on existing visuals**

- *gramStep* — One 2D step only; the lesson goes on to three vectors, QR and volume. **Suggestion:** Extend with the 3D stepper (M3-22) and link the leftover length to the error spot (M3-21).

<details><summary>Sections judged better without a new visual (1)</summary>

- `mp-lin-gram-schmidt`: L2 is covered by the existing gramStep figure; L1 is motivation, and L3 (QR) is better served by the qr-and-volume spot than by a separate figure.

</details>

### `mp-lin-elimination` — Solve n equations, find the rank and read volume from the determinant

8 spots (3 high)

#### M4-02 · Why a pivot of 1e-20 ruins the answer
**medium** · effort M · comparison · learn · anchor **L2** (after)
> Partial pivoting first swaps in the remaining row with the largest absolute entry
- **Shows:** Two columns of numbers for the 2 x 2 system with pivot 1e-20 from the lesson experiment. Left: elimination without a swap, showing the multiplier 1e20, the entries swamped (1 - 1e20 stored as -1e20) and the final x = 0. Right: with the swap, multiplier 1e-20 and x = 1.
- **Interaction:** A selector for the pivot size (1e-2, 1e-8, 1e-16, 1e-20); the error of the unswapped solution grows as the pivot shrinks while the swapped one stays right.
- **Why here:** The text says a tiny pivot turns an answer of 1 into 0 but gives no picture of where the information goes. A side-by-side of the two runs breaks the idea that pivoting is only tidiness.
- **Purposes:** regime-or-breakdown, misconception-repair · **Build with:** figure-kit
- **Existing:** The Python experiment prints numbers; there is no figure.
- **Text equivalent:** Without a swap the computed x for pivot 1e-20 is 0 instead of 1; with a swap it is 1.
- **Verify first:** Take the exact system from the lesson experiment in math-physics-linear.mjs before drawing numbers.

#### M4-01 · Elimination stepper that reads off det and rank
**high** · effort M · interactive figure · learn · anchor **L3** (beside)
> Elimination also reports two numbers for free. The determinant is the product of the pivots
- **Shows:** The augmented matrix of the lesson tripod system (columns d1=(1,0,2), d2=(0,1,2), d3=(-1,-1,2), right side (0,0,12)) as a grid. A Step button performs one row operation at a time: the pivot cell is outlined, the multiplier is printed, cleared entries fade to 0. A tally beside the grid shows the pivots so far, the sign from swaps, their product (det) and the count of nonzero pivots (rank). A preset switches to the coplanar column d3=(1,1,4) so a zero pivot appears, the rank counter stops at 2 and back-substitution fails.
- **Interaction:** Step forward and back through the row operations; presets: tripod, coplanar, zero first pivot (the swap is shown as two rows exchanging and the sign flips).
- **Why here:** L2 and L3 describe a procedure and then claim that det and rank fall out of it. The learner must hold the grid, the multipliers and the running product in their head. A stepper that shows each pivot multiplied into det and each zero pivot ending the rank count makes the claim visible and sets up the volume reading in L4. It uses the lesson numbers, and the coplanar case is the one the checkpoint asks about.
- **Purposes:** mechanism, multi-representation, worked-example-step · **Build with:** figure-kit
- **Existing:** cableBox shows the geometry (box volume) but not the arithmetic of elimination; this one is the arithmetic and gives the same det and rank numbers. It also serves the textbook section pivot-and-substitute.
- **Text equivalent:** At each step the readout lists the current matrix, the pivot used, the multiplier, the running product of pivots (the determinant so far) and the number of nonzero pivots (the rank so far).
- **Verify first:** Check that figure-kit can host a step-by-step 3 x 4 grid with a keyboard-operable Step button on a 390 px screen.

#### M4-03 · Cone of nonnegative tensions inside the span
**medium** · effort M · static diagram · learn · anchor **L3** (after)
> These are signed solutions. A cable can pull only, so keep just the solutions with every tension nonnegative.
- **Shows:** The three tripod directions d1, d2, d3 drawn from a joint. A shaded cone marks all loads reachable with c1, c2, c3 >= 0; the full span is the larger region. Two load arrows: one inside the cone (all tensions positive) and one in the span but outside it (algebraic solution with a negative tension, meaning the cable would have to push).
- **Why here:** The difference between "a solution exists" and "the solution is physically allowed" is only stated in words, and a cone in 3D is hard to imagine.
- **Purposes:** geometry, misconception-repair · **Build with:** static diagram
- **Existing:** cableBox shows the box and the rank, not the sign condition on tensions.
- **Text equivalent:** A load inside the cone of the three cable directions gives three nonnegative tensions; a load in the span but outside the cone gives a negative tension, which a cable cannot supply.
- **Verify first:** A 3D cone needs a legible projection; a 2D analogue with two cables may be clearer.

#### M4-04 · Plank on two scales: setup then reveal
**high** · effort S · two-state predict/reveal · textbook · section `mp-lin-elimination-predict` · anchor **P3** (after)
> Ignore the weight of the plank. Place scales at x = 0 and x = 3 m and a 120 N load at x = 2 m.
- **Shows:** Setup: a horizontal plank from x = 0 to 3 m on two scale icons, a 120 N weight at x = 2 m, the anticlockwise-positive sign marked and a ruler along the plank. Reveal: arrows at the supports labelled L = 40 N and R = 80 N, the load arrow of 120 N, and a strip with L + R = 120 and 3R = 240.
- **Interaction:** The learner commits to which scale reads more before the reveal.
- **Why here:** The section asks the learner to imagine the plank; drawing x = 0, 2, 3 and the sign convention makes the moment arms concrete, and the reveal checks the nearer-support-carries-more intuition.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Existing:** None for this section.
- **Text equivalent:** A plank of length 3 m rests on supports at 0 and 3 m with a 120 N load at 2 m; the supports carry L = 40 N and R = 80 N.

#### M4-05 · Plank with movable supports and load
**high** · effort M · interactive figure · textbook · section `mp-lin-elimination-model` · anchor **P3** (beside)
> With supports at a and b the two columns of the coefficient matrix are (1, a) and (1, b) in fixed units.
- **Shows:** The plank with two adjustable supports a, b and a load W at x. Readouts show L, R, the determinant b - a and R = W(x - a)/(b - a). Reaction arrows change length; when the load passes beyond b the left arrow flips to a negative value, coloured as plank tips. A second panel shows the two rows of the system as two lines in the (L, R) plane that become parallel as b approaches a.
- **Interaction:** Sliders for a, b and x; presets for the lesson case a = 0, b = 3, x = 2 and for supports close together.
- **Why here:** P3 and P4 make three claims (loss of leverage as a and b approach, error amplification, negative reaction beyond a support), each a spatial or limiting statement. One figure ties them to the determinant b - a and the rows-as-lines picture.
- **Purposes:** interactive-exploration, regime-or-breakdown, multi-representation · **Build with:** figure-kit
- **Text equivalent:** For supports a and b and weight W at x, R = W(x - a)/(b - a), L = W - R and the determinant is b - a; L is negative when x is beyond b.
- **Verify first:** Check the sign convention against the P1 numbers (L = 40, R = 80 at x = 2).

#### M4-06 · Statically indeterminate: a line of solutions
**low** · effort S · plot · textbook · section `mp-lin-elimination-model` · anchor **worked** (after)
> Add a middle support at 1.5 m carrying an unknown force C. How do the outer readings change?
- **Shows:** The segment L = 40 - C/2, R = 80 - C/2 in the (L, R) plane for C from 0 to 80 N, with the nonnegative range highlighted and endpoints (40, 80) and (0, 40) labelled, next to the plank with a middle support arrow of size C.
- **Interaction:** Slider for C.
- **Why here:** The worked example says one free parameter remains. A picture of the solution family makes that and the range C in [0, 80] visible.
- **Purposes:** graph-reading, multi-representation · **Build with:** figure-kit
- **Text equivalent:** As C goes from 0 to 80 N the outer readings fall together from (40, 80) to (0, 40).
- **Verify first:** Check the endpoints: L = 40 - C/2 is zero at C = 80, where R = 40.

#### M4-07 · Tripod and flat-cable geometry
**medium** · effort S · annotated illustration · textbook · section `rank-and-statics` · anchor **P1** (beside)
> Three cables support a load in space. Put their unit pull directions in the columns of A.
- **Shows:** Two small 3D drawings of a joint with cables: the tripod with load (10, 0, 100) N and tensions 52.778, 36.111, 36.111 N, and the flat cable set in the xz plane with the requested 20 N y component drawn as an arrow sticking out of that shaded plane.
- **Why here:** Coplanar columns are described in words; a drawing makes it obvious that no combination of in-plane pulls reaches a y component.
- **Purposes:** geometry, real-world-anchor, misconception-repair · **Build with:** static diagram
- **Existing:** cableBox sits in the next section and shows volume, not the flat load case.
- **Text equivalent:** Three cables in the xz plane can produce no y force, so a load with a 20 N y component cannot be balanced.
- **Verify first:** Confirm the flat example numbers in math-physics-cases-linear.mjs.

#### M4-08 · Add tension readouts to the cable box
**medium** · effort M · interactive figure · textbook · section `determinant-volume` · anchor **P2** (upgrade existing)
> Cramer’s rule shows how the determinant enters: each unknown is a ratio of two volumes
- **Shows:** Extend cableBox: show a second box (numerator volume with the load swapped into one column) and a small plot of the largest tension against the lean, blowing up as det approaches 0.
- **Interaction:** The existing lean slider.
- **Why here:** The text says forces become huge near coplanarity but the figure only shows det.
- **Purposes:** multi-representation, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** Upgrade of the existing cableBox.
- **Text equivalent:** As the lean approaches the value where the determinant is 0, the denominator volume shrinks and the tensions grow without bound.
- **Verify first:** Confirm cableTrace already returns tensions.

**Notes on existing visuals**

- *cableBox* — It is placed on the lesson and on determinant-volume only; rank-and-statics describes the same cables but has no figure. **Suggestion:** Also place it, or the flat-cable drawing, on rank-and-statics.

<details><summary>Sections judged better without a new visual (4)</summary>

- `pivot-and-substitute`: Procedure is shown by the Learn L3 stepper spot; a second figure would duplicate it, and the swap rationale is covered by its zero-first-pivot preset.
- `meter-bias`: The existing meterBias figure already carries the prediction and error reveal.
- `mp-lin-elimination-problems`: Short numeric problem; the plank spots in the predict and model sections supply the picture.
- `mp-lin-elimination`: The lesson-level cableBox figure already shows the tripod directions and the box volume.

</details>

### `mp-lin-symmetric` — Diagonalise a symmetric matrix with an orthonormal basis

9 spots (2 high)

#### M4-09 · Three-mass chain and its three mode shapes
**high** · effort M · small multiples · learn · anchor **L1** (beside)
> Three equal masses in a row, joined to each other and to two walls by identical springs
- **Shows:** Top: three masses between two walls with springs, labelled with K = [[2,-1,0],[-1,2,-1],[0,-1,2]]. Below: three panels, one per eigenvector, showing displacement arrows on the masses (about (1, sqrt2, 1), (1, 0, -1), (1, -sqrt2, 1)) with eigenvalues 0.5858, 2, 3.4142. Mark that the three vectors are mutually perpendicular.
- **Interaction:** Select a mode to animate the chain at that frequency, with two static snapshots as the reduced-motion fallback.
- **Why here:** L1 and L3 give the matrix and eigenvalues but the learner never sees what an eigenvector of K is physically. Mode shapes give the spectral theorem a physical meaning and motivate a frame where it acts as a plain stretch.
- **Purposes:** new-concept, multi-representation, real-world-anchor · **Build with:** figure-kit
- **Existing:** symmetricAxes is 2 x 2 and geometric; this is the 3 x 3 physical example from the lesson.
- **Text equivalent:** The chain has three modes with eigenvalues 0.5858, 2 and 3.4142: all moving in step, centre mass still with ends opposite, and ends moving against the middle.
- **Verify first:** Mode vectors of K are (1, sqrt2, 1), (1, 0, -1), (1, -sqrt2, 1) up to sign; confirm.

#### M4-10 · Jacobi sweeps zeroing the off-diagonals
**medium** · effort M · interactive figure · learn · anchor **L3** (beside)
> Jacobi’s method finds Q using only rotations from the earlier lesson.
- **Shows:** The 3 x 3 matrix K as a heat-map grid. Each step applies one rotation in plane (p, r): the targeted off-diagonal entry goes to 0, others update, and bars show the trace (constant, 6), the total sum of squares (constant) and the off-diagonal sum of squares (falling). The accumulated Q shows as three column arrows turning.
- **Interaction:** Step through rotations; reset; choose another symmetric matrix.
- **Why here:** L3 states two invariants and a convergence claim; a stepper shows all of them at once.
- **Purposes:** mechanism, multi-representation · **Build with:** figure-kit
- **Text equivalent:** After each rotation the trace and total sum of squares stay the same while the off-diagonal sum of squares decreases toward 0.

#### M4-11 · Symmetric versus non-symmetric eigenvector pairs
**medium** · effort S · comparison · learn · anchor **L4** (after)
> Symmetry is essential: for [[2, 1], [0, 3]] the eigenvectors (1, 0) and (1, 1) are not perpendicular
- **Shows:** Two panels with the unit circle mapped: left [[3,1],[1,3]] with perpendicular eigen-axes (1,1) and (1,-1); right [[2,1],[0,3]] with eigen-axes (1,0) and (1,1) at 45 degrees and the image ellipse whose axes do not line up with the eigenvectors.
- **Interaction:** A slider for the lower-left entry from 0 to the symmetric value 1 shows the eigen-axes rotating toward perpendicular.
- **Why here:** Learners often assume any diagonalisable matrix has perpendicular eigenvectors; the contrast makes the role of symmetry visible.
- **Purposes:** misconception-repair, geometry · **Build with:** figure-kit
- **Existing:** symmetricAxes only draws symmetric matrices.
- **Text equivalent:** For [[2,1],[0,3]] the eigenvectors (1,0) and (1,1) meet at 45 degrees, whereas a symmetric matrix always gives 90 degrees.

#### M4-12 · Two carts: same-direction and opposite motions
**medium** · effort S · two-state predict/reveal · textbook · section `mp-lin-symmetric-predict` · anchor **P2** (after)
> Now move them apart by the same amount. The joining spring stretches by twice that amount.
- **Shows:** Setup: two carts, two wall springs and a coupling spring at rest with positions marked. Reveal: the displacements (1, 1) and (1, -1), with the coupling spring length unchanged in the first and stretched by twice the displacement in the second.
- **Interaction:** The learner picks which motion feels the coupling before the reveal.
- **Why here:** The text asks for imagined motions; a drawing makes the extension of the middle spring visible, ready for K = [[10,-6],[-6,10]].
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Text equivalent:** In the same-direction motion the coupling spring keeps its length; in the opposite motion it stretches by twice the displacement.

#### M4-13 · Splitting (6,0) into two modes over time
**high** · effort L · animation · textbook · section `mp-lin-symmetric-model` · anchor **P4** (beside)
> Displace the first cart by 6 cm, leave the second at zero and release both from rest.
- **Shows:** A time scrubber from 0 to pi seconds. Top: two carts moving as x1 = 3cos2t + 3cos4t and x2 = 3cos2t - 3cos4t. Below: the common part (3,3)cos2t and opposite part (3,-3)cos4t as two ghost carts that sum to the real ones. Marker at t = pi/2 where displacements are (0, -6) cm and energy bars read 0.0072 J, 0.0108 J, total 0.018 J.
- **Interaction:** Time slider with play and step; toggle to show or hide the mode components.
- **Why here:** The section asks the learner to hold superposition, two frequencies and energy sharing in mind. The existing graph shows time series but not the carts or the split.
- **Purposes:** mechanism, multi-representation, worked-example-step · **Build with:** figure-kit
- **Existing:** The part graph "Two sensors, each recording both modes" plots the series; this adds the carts and the decomposition.
- **Text equivalent:** At t = pi/2 s the displacements are (0, -6) cm, both carts are momentarily at rest, and the energy of 0.018 J is shared as 0.0072 J in one wall spring and 0.0108 J in the coupling spring.
- **Verify first:** Needs a stepped fallback for reduced motion; confirm the energy partition against the worked text.

#### M4-14 · Dot product moved across A: symmetric versus shear
**low** · effort M · comparison · textbook · section `why-perpendicular` · anchor **P3** (after)
> Without symmetry the conclusion can fail. For [[1, 1], [0, 2]], the directions (1, 0) and (1, 1)
- **Shows:** Two panels with vectors u, v, Au, Av. Left: symmetric A, where (Au)·v and u·(Av) are two projections of equal length. Right: [[1,1],[0,2]], where the two differ, with eigenvectors (1,0) and (1,1) at 45 degrees.
- **Interaction:** A toggle between the symmetric and non-symmetric matrix.
- **Why here:** The proof is a one-line identity with no picture; drawing the two quantities as projections makes the symmetry step visible.
- **Purposes:** notation-decoding, misconception-repair · **Build with:** static diagram
- **Text equivalent:** For a symmetric matrix (Au)·v equals u·(Av); for [[1,1],[0,2]] they differ and the eigenvectors are not perpendicular.

#### M4-15 · Same vector in two frames
**medium** · effort S · static diagram · textbook · section `rotate-to-diagonal` · anchor **P1** (beside)
> For a real symmetric matrix A, put an orthonormal basis of eigenvectors in the columns of Q.
- **Shows:** The 2 x 2 example [[3,1],[1,3]]: standard axes and rotated eigenaxes (1,1)/sqrt2, (1,-1)/sqrt2 overlaid, a vector v with coordinates v and c = Qᵀv, and the flow of v′ = Av drawn as two decoupled stretches (rates 2 and 4) in the rotated frame.
- **Interaction:** Optionally a slider rotating the frame to the eigen-angle, where the off-diagonal entry of QᵀAQ goes to 0.
- **Why here:** The symbols v = Qc and c = Qᵀv are easy to mix up; a picture decodes them.
- **Purposes:** geometry, notation-decoding · **Build with:** figure-kit
- **Existing:** symmetricAxes shows the ellipse and the direction of Au but not the coordinate change.
- **Text equivalent:** In the frame rotated by 45 degrees the matrix [[3,1],[1,3]] becomes diag(2, 4).

#### M4-16 · xᵀAx against angle
**low** · effort S · plot · textbook · section `quadratic-form` · anchor **P2** (after)
> The program scans unit vectors at every degree from 0° to 179°
- **Shows:** A curve of xᵀAx for [[3,1],[1,3]] over 0 to 180 degrees with the maximum 4 at 45 degrees and minimum 2 at 135 degrees marked and the eigenvector directions on the horizontal axis.
- **Why here:** The scan is described but the learner only sees printed numbers; the curve shows the extremes at the eigenvector directions.
- **Purposes:** graph-reading · **Build with:** graph data
- **Existing:** symmetricAxes draws the ellipse vᵀAv = 1, not value against angle; this complements it as a small adjacent plot.
- **Text equivalent:** The quadratic form for [[3,1],[1,3]] is 3 + sin(2θ), ranging from 2 at 135 degrees to 4 at 45 degrees.
- **Verify first:** Check: x = (cosθ, sinθ) gives 3 + 2 sinθ cosθ = 3 + sin 2θ.

#### M4-17 · The ω → 0 limit of sin(ωt)/ω
**medium** · effort S · plot · textbook · section `remove-walls` · anchor **P2** (beside)
> The common coordinate now obeys q″ = 0. Setting ω to zero in a cosine keeps only a constant.
- **Shows:** Curves of sin(ωt)/ω for ω = 4, 2, 1, 0.5, 0.1 over 0 to 3 s converging to the line y = t, with the matching cosines beneath approaching a constant.
- **Interaction:** Slider for ω.
- **Why here:** The limit argument is subtle; seeing the family collapse onto a line explains why the zero mode drifts.
- **Purposes:** regime-or-breakdown, graph-reading · **Build with:** figure-kit
- **Text equivalent:** As ω goes to 0 the curve sin(ωt)/ω approaches the line y = t, so an initial velocity becomes steady drift.

**Notes on existing visuals**

- *symmetricAxes* — It is placed on the lesson and on quadratic-form but not on rotate-to-diagonal or why-perpendicular, where eigen-axes first appear. **Suggestion:** Add those sections to its places.

<details><summary>Sections judged better without a new visual (1)</summary>

- `mp-lin-symmetric-problems`: Inference problem with numbers; a picture would repeat the setup.

</details>

### `mp-lin-principal-axes` — Find the principal axes of a rigid body

7 spots (3 high)

#### M4-18 · Book with three principal axes
**medium** · effort S · two-state predict/reveal · learn · anchor **L1** (beside)
> Imagine a book spinning freely about each of its three principal axes.
- **Shows:** A box-shaped book drawn with its three principal axes labelled shortest, middle and longest with moments I1 < I2 < I3. Setup asks which axis is unstable; reveal marks the middle one with a small wobbling ω trace.
- **Interaction:** Reveal button.
- **Why here:** L1 poses a physical question without a picture; the axes need naming before later lessons use I1, I2, I3.
- **Purposes:** new-concept, real-world-anchor, predict-then-reveal · **Build with:** two-state illustration
- **Existing:** inertiaTilt shows only the xy plane.
- **Text equivalent:** A book has three principal axes; spin about the middle one is unstable and about the shortest and longest is stable.
- **Verify first:** Check that the reveal does not need a rigid-body animation without a stepped fallback.

#### M4-19 · Four-mass body with ω and oblique L
**high** · effort M · annotated illustration · learn · anchor **L2** (beside)
> For four point masses of 1, 1, 3 and 3 kg at (1, 1, 0), (−1, −1, 0), (0, 0, 1) and (0, 0, −1) m
- **Shows:** A 3D drawing of the four masses at the stated positions with axes x, y, z, and ω = (1, 0, 0) and L = (8, -2, 0) as arrows with the tilt between them. The matrix I = [[8,-2,0],[-2,8,0],[0,0,4]] stands beside it with the -2 entries linked to the xy mass pair and the 4 to the z pair.
- **Interaction:** Rotate the view; choose ω along x, along (1,1,0) or along z.
- **Why here:** The text says L is oblique to ω but the reader must imagine 3D vectors. The same body appears in the textbook inertia-tensor section, so one figure can serve both.
- **Purposes:** geometry, notation-decoding, multi-representation · **Build with:** figure-kit
- **Existing:** inertiaTilt is a 2D slice with diagonal particles; this shows the 3D body with the z masses and the matrix mapping.
- **Text equivalent:** For ω = (1,0,0) rad/s this body has L = (8,-2,0) kg m²/s, not parallel to ω; for ω along (1,1,0) or z it is parallel.

#### M4-20 · Three launches: ω₁ against time
**high** · effort M · small multiples · both · anchor **L4** (after)
> With no torque the angular momentum is constant in space, and in the frame of the principal axes
- **Shows:** Three small plots of the small component ω₁(t) after a small launch error about the smallest, middle and largest axis of a body with I1 < I2 < I3: bounded oscillation, exponential growth, bounded oscillation. The bracket sign and growth rate printed under each.
- **Interaction:** Slider for the size of the initial error and the moments.
- **Why here:** The lesson sends the learner to a numerical experiment and a sign of a bracket; the three behaviours are best seen side by side. The same figure serves the textbook free-spin section.
- **Purposes:** graph-reading, regime-or-breakdown, interactive-exploration · **Build with:** figure-kit
- **Existing:** free-spin has a table but no curves.
- **Text equivalent:** A small error stays small about the smallest and largest axis and grows exponentially about the middle one.
- **Verify first:** Place on both the Learn block and the textbook free-spin section.

#### M4-21 · Tilted two-bead rotor and bearing couple
**high** · effort M · two-state predict/reveal · textbook · section `mp-lin-principal-axes-predict` · anchor **P2** (after)
> The forces that bend their paths toward the axis cancel as vectors.
- **Shows:** Setup: a shaft along z with two 1 kg beads at (1,0,1) and (-1,0,-1) m, ω = 2 rad/s. Reveal: velocity (0,2,0) of the first bead, L = (-2,0,2) for each, the centripetal force (-4,0,0) N acting above the hub and its opposite below forming a couple, and the torque (0,-8,0) N m.
- **Interaction:** The learner predicts whether the shaft runs smoothly before the reveal.
- **Why here:** The section is entirely 3D geometry that is hard to imagine; the reveal gives the numbers the next section uses.
- **Purposes:** predict-then-reveal, geometry, mechanism · **Build with:** two-state illustration
- **Text equivalent:** Two equal and opposite centripetal forces at different heights make a couple of 8 N m about y even though the centre of mass is at the hub.

#### M4-22 · Symmetrised rotor
**low** · effort S · two-state predict/reveal · textbook · section `mp-lin-principal-axes-model` · anchor **worked** (after)
> Mirror both beads across the xy plane and add the two mirror images to the rotor.
- **Shows:** The four-bead rotor before and after the xz products cancel, with diag(4, 8, 4) written in.
- **Why here:** Shows why mirror symmetry removes the products of inertia.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Existing:** Reuses the base drawing of the previous spot.
- **Text equivalent:** Adding the mirror pair cancels the xz product and leaves diag(4, 8, 4) kg m².

#### M4-23 · Show the 33.69° skew case in inertiaTilt
**low** · effort S · interactive figure · textbook · section `principal-frame` · anchor **P2** (upgrade existing)
> The program takes two 1 kg masses on the x axis and two 2 kg masses along a diagonal
- **Shows:** Add a marker on the inertiaTilt slider for the skew spin with a tilt reading, and a labelled drawing of the three principal axes with moments 2, 8 and 10.
- **Why here:** The text reports 0 degrees and 33.69 degrees for a body different from the one in the figure.
- **Purposes:** multi-representation · **Build with:** figure-kit
- **Existing:** inertiaTilt uses a different body with diagonals (1,1) and (1,-1).
- **Text equivalent:** Spin halfway between the first and third principal axes gives L tilted by 33.69 degrees from ω.
- **Verify first:** Check which body inertiaTilt draws; the text uses masses on the x axis and the yz diagonal.

#### M4-24 · Spin rate against time: exact area against chord
**low** · effort S · plot · textbook · section `mp-lin-principal-axes-problems` · anchor **questions** (after)
> If the moment falls linearly with time during 0.40 s, how many turns occur during the change?
- **Shows:** The curve rate(t) = 1.5/(1 - t/0.8) turns per second from 0 to 0.40 s with the exact area 0.832 turns shaded and the straight chord from 1.5 to 3 giving 0.90 overlaid.
- **Why here:** Explains why the endpoint average is too high for a convex curve.
- **Purposes:** graph-reading · **Build with:** graph data
- **Text equivalent:** The rate curve is convex, so the average of the endpoint rates (0.90 turns) overestimates the true 0.832 turns.

**Notes on existing visuals**

- *inertiaTilt* — It draws a 2D slice (diagonal particles) while the Learn text and textbook use 3D bodies with different numbers. **Suggestion:** State the body in the caption or add a 3D companion.

<details><summary>Sections judged better without a new visual (2)</summary>

- `inertia-tensor`: Uses the same four-mass body as the Learn L2 spot; build that figure once and place it in both.
- `free-spin`: Covered by the Learn L4 small multiples, placed on both surfaces.

</details>

## Vector fields

### `mp-field-rings` — Build a double integral from rings

3 spots (2 high)

#### M5-01 · One ring cut into wedges: where r Δθ Δr comes from
**high** · effort S · annotated illustration · learn · anchor **L3** (beside)
> Cut a ring at radius r into wedges. A wedge of angle Δθ radians spans an arc
- **Shows:** A top-view disk with one thin ring at radius r highlighted and a single wedge cut out. A zoomed inset draws the wedge as a nearly rectangular patch with arc length labelled r Δθ, width labelled Δr, and the area r Δθ Δr. A second, inner wedge of the same angle at a smaller radius is drawn at the same zoom to show it is visibly shorter, tying to "the outer lap wins because the brush travels farther". Axes x = r cos θ, y = r sin θ are shown lightly.
- **Why here:** The text states dA = r dr dθ in two sentences, but the learner has to build the curvilinear patch mentally. The existing figure weighs whole bands and never shows a wedge or the angle Δθ, so the step from band to double integral is verbal only.
- **Purposes:** new-concept, geometry, notation-decoding · **Build with:** physics-art
- **Existing:** figure-kit field-rings shows concentric 1 m bands and their area / π. It does not show the wedge cut or the arc r Δθ, and that is what this adds.
- **Text equivalent:** A thin ring at radius r is cut into wedges of angle Δθ; one wedge has arc length r Δθ, width Δr and area r Δθ Δr, and a wedge at smaller radius with the same angle is shorter.

#### M5-02 · Three views of one beam: I(r), dP/dr and I against area fraction s
**high** · effort M · small multiples · textbook · section `mp-field-rings-model` · anchor **P3** (after)
> Try the fraction of area s inside a circle of radius r as the new variable.
- **Shows:** Three small aligned panels for I(r) = I₀(1 − r²/R²). Panel 1: I against r/R, a falling parabola. Panel 2: dP/dr = 2πr I(r) against r/R, rising from zero to a maximum at r = R/√3 ≈ 0.577R and falling to zero at R, with the area under it shaded as total power. Panel 3: I against s = r²/R², a straight line from I₀ to 0, with area shaded as πR²I₀/2. A vertical cursor at one chosen r/R is linked across the three panels, and the same pixel population is shown as equal-area slices in panel 3.
- **Interaction:** Optional: drag the cursor in r/R. A readout gives I, dP/dr, s and the cumulative fraction 2s − s².
- **Why here:** The model section changes variable twice (r to dP/dr, then r to s) and uses the phrases "equal intervals of s contain equal numbers of pixels" and "straight line". Seeing the same beam in three coordinates makes the claims about the peak at 0.577R and the straight-line mean checkable.
- **Purposes:** multi-representation, graph-reading, notation-decoding · **Build with:** figure-kit
- **Existing:** The part already has a graph titled "How circumference competes with brightness" (likely I and dP/dr). The new element is the s panel and the shared cursor, so extend that graph rather than duplicate it.
- **Text equivalent:** At one cursor radius the same beam shows intensity I, power density dP/dr and area fraction s, with the peak of dP/dr at 0.577R and cumulative power fraction 2s − s².
- **Verify first:** Open math-book-physics.mjs for the existing graph data of mp-field-rings-model to see exactly which curves it has before adding the s panel.

#### M5-03 · Aperture at R/2: graded beam versus uniform beam
**medium** · effort M · comparison · textbook · section `mp-field-rings-problems` · anchor **questions** (beside)
> Predict the fraction transmitted and compare with a uniform beam of the same total power and radius.
- **Shows:** Left: the beam disk with the R/2 aperture ring drawn, graded brightness shading versus uniform shading. Right: cumulative power fraction against aperture radius a/R, curve 2s − s² for the graded beam (s = a²/R²) and the straight line s for the uniform beam, with the point at a = R/2 marked at 7/16 and 1/4. A second marker shows the "double R at fixed total power" case at 31/256.
- **Interaction:** Slider for aperture radius a/R and a toggle for R doubled. Prediction first: learner types the transmitted fraction, then both curves and points appear.
- **Why here:** The problem asks for a prediction and a comparison. A setup drawing with the aperture before the answer, then the two cumulative curves, fixes why the graded beam passes more power than the uniform one.
- **Purposes:** predict-then-reveal, graph-reading, multi-representation · **Build with:** figure-kit
- **Existing:** None in this section.
- **Text equivalent:** The graded beam passes 7/16 of its power through an aperture of radius R/2 while a uniform beam passes 1/4; doubling R at fixed total power gives 31/256.

**Notes on existing visuals**

- *figure-kit field-rings* — It weighs equal-width bands only and its prompt is for area / π, so the density part of the lesson (σ r dr dθ) never appears. **Suggestion:** Add a density selector (σ constant, σ ∝ r) that shades the bands and shows band mass, to bridge toward L4.

<details><summary>Sections judged better without a new visual (4)</summary>

- `mp-field-rings-predict`: Setup is a verbal beam spot; the model-section spot covers the pictured relationship and a second picture would pre-empt the prediction.
- `field-rings`: The existing Weigh a painted band figure and the Learn wedge spot cover this; do not repeat.
- `field-rings-transfer`: Python convergence output and numeric questions are fine as text; one small tabular check is enough.
- `mp-field-rings`: Archimedes bracketing is clear in words; a bracket picture would be decoration for the reading card.

</details>

### `mp-field-gate` — Project a field through a surface

6 spots (1 high)

#### M5-04 · The slanted prism of water behind a patch
**high** · effort S · annotated illustration · learn · anchor **L3** (beside)
> In a short time Δt, the water that crosses a flat patch fills a slanted prism.
- **Shows:** A 3D-ish oblique view of a small flat patch of area dS with a unit normal n. A slanted prism extends upstream along v Δt; its slant edge is labelled v Δt, its perpendicular height labelled \|v · n\| Δt, and the angle θ between v and n is marked. A second small drawing shows v lying in the plane (prism height zero) and one with the normal reversed (the dot product negative). The same numbers as L5 can be used: 60°, 2 m/s, height 1 m/s × Δt.
- **Why here:** The whole definition of flux rests on this picture and the text only describes it. The existing gate figure shows the gate as a bar in side view with n, but not the prism, so the reason why cos θ appears is not visible.
- **Purposes:** new-concept, geometry, mechanism · **Build with:** physics-art
- **Existing:** figure-kit field-gate gives a side-view gate, flow arrows and normal n with a measured total. It has no prism or height, so this complements it and can reuse its colours.
- **Text equivalent:** A flat patch with normal n and a slanted prism of water of slant length v Δt whose perpendicular height is \|v · n\| Δt, becoming zero when the flow runs along the patch.

#### M5-05 · Straws cut squarely and on the slant
**medium** · effort S · two-state predict/reveal · textbook · section `mp-field-gate-predict` · anchor **P1** (beside)
> Imagine a bundle of straight drinking straws filling a pipe. Slice the bundle squarely, then make an oblique cut.
- **Shows:** Setup state: a side view of a pipe with about six parallel straws and two cuts, one square and one oblique, with the normals drawn. The learner is asked which cut sees more water before the count. Reveal state: every straw is crossed exactly once by both cuts, with the oblique cut longer (area A/cos θ) but the straw direction hitting it more obliquely, and numbers 0.12 m² section, 0.24 m² oblique cut at 60°, normal speed 1.5 m/s.
- **Why here:** The section opens with a tension between longer area and smaller normal speed. The sentence "every straw crosses each complete cut exactly once" is an invariant that is best seen by counting, and the margin note itself asks the learner to draw this.
- **Purposes:** predict-then-reveal, geometry, misconception-repair · **Build with:** two-state illustration
- **Existing:** The part has no figure; the Learn gate figure is about a patch in a river, not an oblique slice of a pipe.
- **Text equivalent:** Four parallel streamlines cross a short square cut and a longer oblique cut the same number of times, so tilt of 60° gives area 0.24 m² and normal speed 1.5 m/s with the same flow 0.36 m³/s.

#### M5-06 · Parabolic profile and the rings that add up to half the centre speed
**medium** · effort M · small multiples · textbook · section `mp-field-gate-model` · anchor **P3** (beside)
> A nonuniform flow calls for a local version of the same argument. Let the pipe have radius R
- **Shows:** Left: a pipe cross section divided into rings of area 2πr dr, shaded by v₀(1 − r²/R²). Right: speed against r/R as a parabola, and 2πr v against r/R as a hump, with the area labelled Q = πR²v₀/2 and a horizontal line at the mean speed v₀/2. Optionally a paraboloid sketch showing the volume equals half the enclosing cylinder.
- **Interaction:** Cursor along r/R with readouts of local speed, ring area and ring flow.
- **Why here:** The integral is stated, but the claim that the mean is half the centre speed is easy to accept without seeing it. The transfer question asks the learner to repeat the calculation.
- **Purposes:** graph-reading, multi-representation, geometry · **Build with:** figure-kit
- **Existing:** None in this part. The ring construction mirrors mp-field-rings, which makes it a transfer link.
- **Text equivalent:** Ring flow 2πr v₀(1 − r²/R²) integrates to πR²v₀/2, so the mean speed is v₀/2.

#### M5-09 · Faraday’s ring-coil apparatus
**low** · effort L · historical image · textbook · section `field-gate` · anchor **margin** (beside)
> On 29 August 1831 Michael Faraday used two coils on an iron ring.
- **Shows:** An image or line drawing of the iron ring with two windings, labelled primary and secondary, with a small flux arrow through the second coil and a galvanometer. Caption: switching current changes the flux through the second winding, which is when the meter flicks.
- **Why here:** The margin note describes an apparatus that is easy to picture once seen. It links flux to the electromagnetic induction used in mp-field-spin and the physics course.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Existing:** No image exists in the part.
- **Text equivalent:** Faraday ring with two windings on an iron ring: the second winding shows a brief signal only while the flux through it changes.
- **Verify first:** Cannot confirm the image source. The note cites the Royal Institution collection page. Look for a public-domain engraving or a redrawn schematic and check the licence. Redrawing it as an original schematic is safer.

#### M5-07 · Tilted roof: rain flux stays fixed while wind flux grows
**medium** · effort M · comparison · textbook · section `field-gate-transfer` · anchor **P1** (beside)
> A roof z = sx has tangents (1, 0, s) and (0, 1, 0). Their cross product is (−s, 0, 1).
- **Shows:** A side view of a roof z = sx over a one-metre footprint for s = 0, 1, 2. The tangent vectors (1, 0, s) and (0, 1, 0), their cross product (−s, 0, 1), the footprint area and roof area √(1 + s²) are marked. Beside it, vertical rain (0, 0, −3) and horizontal wind (3, 0, 0) arrows, with the flux read from the z and x components of the area vector: rain −3, wind 3s.
- **Interaction:** Slider s from 0 to 2 updating the roof tilt, the area vector and both fluxes (matches the Python table).
- **Why here:** The text and the Python output give numbers (−3 and 3s) but the cancellation "more roof area exactly offsets the smaller projected speed" is geometric. The area-vector idea is also the main notation hurdle.
- **Purposes:** geometry, notation-decoding, misconception-repair · **Build with:** figure-kit
- **Existing:** figure-kit field-gate handles a flat gate in a uniform current; here the surface is parametrised and the normal comes from a cross product.
- **Text equivalent:** For roof z = sx the area vector (−s, 0, 1) gives rain flux −3 per square metre of footprint for every s, while wind flux 3s grows with the slope.

#### M5-08 · Doorway with inflow below and outflow above
**medium** · effort S · annotated illustration · textbook · section `mp-field-gate-problems` · anchor **P1** (beside)
> Air flows into a room at 0.4 m/s through the lower 1.2 m² of a doorway and out at
- **Shows:** Side view of a door with an outward normal arrow. The lower 1.2 m² has an inflow arrow 0.4 m/s labelled −0.48 m³/s; the upper 0.8 m² has an outflow arrow 0.6 m/s labelled +0.48 m³/s. Beside it, a signed bar for the net 0 and an absolute total of 0.96 m³/s, with densities 1.3 and 1.2 kg/m³ giving mass flux −0.048 kg/s. A fixed text note shows a door moving outward at 0.1 m/s with net −0.20 m³/s.
- **Why here:** Three questions depend on keeping the sign of the outward normal, areas and densities straight. A picture keeps the bookkeeping out of working memory and shows why zero net flux does not mean still air.
- **Purposes:** multi-representation, misconception-repair, worked-example-step · **Build with:** physics-art
- **Existing:** The Learn gate figure has one gate only; it does not show two opposite flows through the same opening.
- **Text equivalent:** Cold air in below at 0.4 m/s through 1.2 m² gives −0.48 m³/s and warm air out above at 0.6 m/s through 0.8 m² gives +0.48 m³/s, so net volume flux is zero though 0.96 m³/s crosses.

**Notes on existing visuals**

- *figure-kit field-gate* — The preset tilts are 0, 60, 90, 120 and 180 degrees. The prism height is not shown, and the figure describes the tilt in text. **Suggestion:** Draw the slanted prism of Δt behind the gate in the reveal state.

<details><summary>Sections judged better without a new visual (1)</summary>

- `mp-field-gate`: Learn R1 roof is covered by textbook transfer spot; R2 Faraday is covered by the margin spot.

</details>

### `mp-field-source` — Recover a source from outward flux

5 spots (2 high)

#### M5-10 · A small box: the two x faces and the flux difference
**high** · effort M · annotated illustration · learn · anchor **L3** (beside)
> Start with a box of width h. The two x faces give a net flux
- **Shows:** An isometric small box of width h with the left face at x and the right face at x + h. Arrows for Fₓ(x) entering and Fₓ(x + h) leaving are drawn with different lengths. The net flux [Fₓ(x + h) − Fₓ(x)] × face area is labelled, then divided by volume h × face area to give ∂Fₓ/∂x. The y and z face pairs are shown faintly with +∂Fᵧ/∂y and +∂F_z/∂z labels, assembling div F.
- **Interaction:** Optional: a slider on h makes the box shrink with the ratio staying constant.
- **Why here:** This is the definition of divergence. The sentence is dense and the learner has to hold the box, face area and limit together. The existing figure measures flux through a cylinder wall and never opens a small box.
- **Purposes:** new-concept, geometry, notation-decoding · **Build with:** figure-kit
- **Existing:** figure-kit field-source gives a top view of a cylinder with sampled velocity arrows and a flux total. It does not show the differential box, so the divergence step is not drawn.
- **Text equivalent:** A small box of width h with Fₓ larger on the right face than the left has net outward flux h² [Fₓ(x + h) − Fₓ(x)], whose ratio to volume tends to ∂Fₓ/∂x.

#### M5-11 · Open container, lid and subtraction
**low** · effort S · annotated illustration · learn · anchor **R1** (after)
> A surface integral on an open container can be easier after adding a lid.
- **Shows:** An open box with a lid shown separated. A downward field is drawn, the lid face has outward normal up so its flux is negative, and the equation open flux = closed flux − lid flux shows the sign change. Numbers from the transfer section: unit faces, downward speed z.
- **Why here:** The reading card tells the learner to try a downward field so that subtracting a negative has meaning. The sign flip is easy to lose without a picture.
- **Purposes:** worked-example-step, misconception-repair · **Build with:** physics-art
- **Text equivalent:** The open container flux equals the closed-box flux minus the flux through the added lid, and for a downward field the lid contributes a negative number.

#### M5-12 · E(r) for a solid cloud and a thin shell, with r²E
**high** · effort M · small multiples · textbook · section `mp-field-source-model` · anchor **P3** (after)
> Outside the cloud the enclosed charge is Q. Dividing by the area gives
- **Shows:** Two columns, solid uniform cloud and thin shell of the same Q and R. Top: charge cross sections with concentric Gaussian spheres at r = R/2 and 2R. Middle: E(r) against r/R. For the cloud, a straight line rising to the surface and then the 1/r² tail. For the shell, zero up to R then a jump to the same tail. Bottom: r²E(r) (proportional to enclosed charge), reaching constant Q/(4πε₀) for r ≥ R, with the label "E changes but its divergence is zero" outside.
- **Interaction:** Slider for the Gaussian radius showing enclosed charge fraction (r/R)³, area 4πr² and E.
- **Why here:** The section separates the law from the symmetry, and states that a shell and a cloud look identical outside, that the slope changes versus a jump, and that r²E is flat while E still changes. These are all graph facts that are only said in words.
- **Purposes:** graph-reading, multi-representation, regime-or-breakdown, misconception-repair · **Build with:** figure-kit
- **Existing:** figure-kit cloudField (part cloud-field) is a predict-and-reveal for interior readings of clouds with ρ ∝ rᵖ. It is not about the cloud/shell contrast or r²E, so this goes in the model section, before it.
- **Text equivalent:** E rises linearly to Qr/(4πε₀R³) inside the uniform cloud, jumps from zero at the shell, and both fall as Q/(4πε₀r²) outside while r²E stays constant.

#### M5-13 · Two adjacent boxes and the cancelling shared face
**medium** · effort S · annotated illustration · textbook · section `field-source-transfer` · anchor **questions** (beside)
> Why does a shared face disappear when two adjacent boxes merge?
- **Shows:** Two cubes side by side with their outward normals on the shared face drawn in opposite directions with equal field arrows, so the two dot products sum to zero. Then a merged box with the internal face gone. A strip of many small boxes shows only the outer surface left, leading to ∯ F · n dS = ∭ div F dV.
- **Interaction:** Optional: step button from 1 box to 2 to 8 boxes to a ball, with a boundary face count.
- **Why here:** The cancellation mechanism is the heart of the divergence theorem proof, appears in L4 as one sentence, and the question asks about it directly. It also matches the same argument for Stokes.
- **Purposes:** mechanism, geometry, notation-decoding · **Build with:** physics-art
- **Existing:** None in this section. It shares the tiling idea with the spin lesson.
- **Text equivalent:** Two adjacent boxes share one face with opposite outward normals, so the two flux contributions through it add to zero and only the outer surface remains.

#### M5-14 · From E = ar² to enclosed charge and density
**low** · effort S · small multiples · textbook · section `mp-field-source-problems` · anchor **P1** (beside)
> Inside a different spherically symmetric cloud the measured radial field is
- **Shows:** Three stacked plots against r/R: E(r) = ar², enclosed charge Q(r) ∝ r⁴ with the 1/16 point at R/2 marked, and density ρ(r) = 4ε₀ar rising linearly, with the average density 3ε₀ar drawn as a lower line to show why dividing by the ball volume misleads.
- **Why here:** Three questions each use a different transformation of the same profile. A stacked set shows how the measurements relate.
- **Purposes:** graph-reading, multi-representation · **Build with:** graph data
- **Existing:** Related to figure-kit cloudField, but that figure compares ρ ∝ rᵖ at fixed surface readings.
- **Text equivalent:** For E = ar², enclosed charge scales as r⁴ so half the radius holds 1/16, and the local density 4ε₀ar exceeds the average 3ε₀ar.

**Notes on existing visuals**

- *figure-kit field-source and field-spin* — Both figures use the same spiral field and the same circle, so div and curl look similar and only the marker at the right edge differs. **Suggestion:** Show the radial component and the tangential component in different colours.

<details><summary>Sections judged better without a new visual (4)</summary>

- `mp-field-source-predict`: The shell versus cloud picture is placed in the model section so it does not spoil the prediction here.
- `field-source`: The existing Measure a leak figure carries the exploration; the Learn box spot covers the missing piece.
- `cloud-field`: The existing cloudField figure already reveals interior fields for p = 0, 1, 2; an extra graph would duplicate it.
- `mp-field-spin`: History notes (Ostrogradsky, Stokes and Smith’s Prize, Green) are short stories; images would need research with little teaching gain.

</details>

### `mp-field-spin` — Connect circulation to curl with Stokes’ theorem

7 spots (3 high)

#### M5-15 · Small rectangle: four edges and two derivatives
**high** · effort M · annotated illustration · learn · anchor **L3** (beside)
> Walk counterclockwise around a small rectangle in the xy plane. Right minus left samples
- **Shows:** A tiny rectangle of size Δx by Δy in the xy plane with a counterclockwise arrow on its boundary. Bottom and top edges carry Fₓ arrows with the top one shorter, right and left edges carry Fᵧ arrows with the right one longer. Labels: right − left → ∂Fᵧ/∂x, bottom − top → −∂Fₓ/∂y, and the sum divided by area gives (curl F)z. A small inset cycles x → y → z → x.
- **Interaction:** Optional: a toggle for F = (−y, x) and F = (y, 0) to show which edge differences cancel.
- **Why here:** The sign pattern in curl is the most common source of error and the text gives it in two sentences. A drawing ties each term to an edge.
- **Purposes:** new-concept, geometry, notation-decoding · **Build with:** figure-kit
- **Existing:** figure-kit field-spin measures circulation around a circular rim for a spiral field. It does not show the small rectangle that defines curl.
- **Text equivalent:** On a small counterclockwise rectangle, right minus left of Fᵧ and bottom minus top of Fₓ give (curl F)z = ∂Fᵧ/∂x − ∂Fₓ/∂y after dividing by area.

#### M5-16 · Right-hand rule and interior edges cancelling
**high** · effort M · annotated illustration · learn · anchor **L4** (beside)
> Stokes’ theorem gives ∮ F · dr = ∬ₛ (curl F) · n dS for a continuously
- **Shows:** A curved patch S tiled by a grid of small oriented loops, all counterclockwise with respect to n. Interior shared edges are drawn with opposite arrows and are greyed out, the outer rim loop is highlighted. A right hand sketch gives thumb along n and fingers along the rim. A second drawing flips n and reverses the traversal.
- **Interaction:** Optional: toggle to show the tiles, hide the cancelling edges, or flip n.
- **Why here:** Orientation conventions and the cancellation are the two core ideas in this paragraph and neither is drawn. The checkpoint asks about a clockwise path that needs −z.
- **Purposes:** mechanism, geometry, notation-decoding · **Build with:** figure-kit
- **Existing:** None. The existing figure only chooses a clockwise or counterclockwise path for a circle.
- **Text equivalent:** Small loops tiling a surface all run counterclockwise about n so shared edges cancel in pairs and only the outer rim, traversed with the right-hand rule, remains.

#### M5-17 · End-on coil with a loop outside the field
**medium** · effort S · two-state predict/reveal · textbook · section `mp-field-spin-predict` · anchor **P1** (before)
> Picture a long cylindrical coil viewed end on. Its magnetic field points out of the page
- **Shows:** Setup: an end-on circle of radius a with dots for B out of the page, increasing at b, and a larger concentric loop where B is zero, with counterclockwise positive marked. Reveal: arrows of induced E circulating clockwise on the loop, and the flux πa²b labelled, together with a sentence on direction by Lenz’s rule.
- **Why here:** The section asks whether a charge can be pushed where B is zero. A setup with a zero-B loop before the answer commits the learner, then the picture shows the field outside the coil that does not vanish.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Text equivalent:** With B out of the page increasing at b inside a coil of radius a, a loop outside where B vanishes still has circulating E of strength set by the flux rate πa²b.

#### M5-18 · E(r) inside and outside the coil with the worked comparison
**medium** · effort M · plot · textbook · section `mp-field-spin-model` · anchor **P3** (after)
> Assume cylindrical symmetry with no other electric sources breaking it. Divide by the circumference
- **Shows:** A plot of tangential E against r: −br/2 rising in magnitude linearly for r < a and −ba²/(2r) falling for r > a, continuous at a. Marks at r = 0.05 m and 0.20 m with a = 0.10 m and b = 2 T/s (both −0.050 V/m), and the circumference-weighted emf bars 2π r E showing a factor of four. Small end-on drawings of the two loops.
- **Interaction:** Slider for r with E and emf readouts.
- **Why here:** The worked reasoning states that equal point readings are not equal circulations, which is easy to accept in words but easy to forget. A plot with the two marks and the bars makes it concrete.
- **Purposes:** graph-reading, multi-representation, worked-example-step · **Build with:** figure-kit
- **Existing:** None for this section.
- **Text equivalent:** At r = 0.05 m and 0.20 m the tangential field is the same −0.050 V/m, but the larger loop has four times the circumference and so four times the emf.

#### M5-19 · Four edges of the unit square for F = (y, 0, 0)
**medium** · effort S · annotated illustration · textbook · section `field-spin` · anchor **worked** (beside)
> A unit square has F = (y, 0, 0). Which edge alone accounts for the circulation?
- **Shows:** A unit square counterclockwise with F = (y, 0, 0) drawn as horizontal arrows growing with height. The bottom edge has F = 0, the vertical sides are perpendicular to F, the top edge goes against the field and contributes −1. Edge contributions are listed beside it, sum −1, and curl z = −1.
- **Why here:** The worked answer is a sentence about each edge and the learner has to track direction against field. The sign is checked by seeing the arrows against the traversal.
- **Purposes:** worked-example-step, geometry · **Build with:** physics-art
- **Existing:** figure-kit field-spin handles circles in a spiral field, not rectangular loops or shear.
- **Text equivalent:** On the counterclockwise unit square with F = (y, 0, 0) only the top edge contributes, −1, because the bottom has F = 0 and the sides are perpendicular, so curl z is −1.

#### M5-20 · Field zoo: what divergence and curl can and cannot see
**high** · effort M · small multiples · textbook · section `field-spin-transfer` · anchor **questions** (beside)
> Is (x, −y, 0) a still field if both divergence and curl vanish?
- **Shows:** Four small panels with a tiny square patch moving with each flow: (ax, ay) pure expansion, (−by, bx) rotation, (y, 0) shear and (x, −y) pure strain. Under each, the square’s deformation, with divergence and curl values shown. The strain panel shows div 0 and curl 0 though the square stretches along x and shrinks along y; the shear panel shows both components of rotation and strain.
- **Interaction:** Choose a field or drag coefficients; the test square deforms in a reduced-motion-safe stepped way.
- **Why here:** The question exposes a misconception: zero div and zero curl does not mean nothing happens. This also summarises div (source lesson) and curl (this lesson) on one chart and sets up the missing-point lesson.
- **Purposes:** misconception-repair, summary-or-recap, transfer-bridge · **Build with:** figure-kit
- **Existing:** figure-kit field-source and field-spin only show the spiral field F = (ax − by, bx + ay, 0), with no strain or shear.
- **Text equivalent:** The field (x, −y, 0) has zero divergence and zero curl yet stretches a small square along x and compresses it along y.

#### M5-21 · Rectangle loop sliding across the changing coil region
**low** · effort M · interactive figure · textbook · section `mp-field-spin-problems` · anchor **questions** (beside)
> Slide the rectangle between trials until exactly half the changing disk lies inside.
- **Shows:** A top view of the changing-B disk of radius a and a fixed rectangle loop. The overlap area is shaded and the emf −B′ × overlap area is displayed. The rectangle starts around the whole disk (−πa²b), slides until half the disk is inside (−πa²b/2), and eventually misses it (0).
- **Interaction:** Drag the rectangle position; the shaded overlap and emf update. A prediction first.
- **Why here:** The problem asks for a predicted emf for a partly overlapping loop. The overlap picture shows that only the changing region counts and that a boundary point alone says little.
- **Purposes:** predict-then-reveal, geometry · **Build with:** figure-kit
- **Text equivalent:** When half of the changing disk lies inside the rectangle the emf is −πa²b/2, since only the overlapping area contributes.

<details><summary>Sections judged better without a new visual (1)</summary>

- `field-spin`: Already has the Take a loop integral figure plus the worked-square spot.

</details>

### `mp-field-hole` — Test a theorem at a missing point

5 spots (2 high)

#### M5-22 · Annulus with outer ccw and inner cw boundary
**medium** · effort S · annotated illustration · learn · anchor **L4** (beside)
> The field is undefined along the axis. Stokes’ theorem cannot use the entire disk.
- **Shows:** Top view of the vortex with the missing axis marked by a cross. First panel: the full disk spanning surface that fails (axis inside). Second: the annulus with radii 3 and 1, surface normal up, outer boundary arrow ccw labelled (1/3) × 6π = 2π and inner boundary arrow cw labelled −2π, sum 0. Small arrows show the field with speed 1/r.
- **Why here:** The text describes orientations on two circles, which are hard to hold in words. The existing figure lets the learner pick paths but does not show the disk that fails or why the surface is an annulus.
- **Purposes:** geometry, mechanism, notation-decoding · **Build with:** physics-art
- **Existing:** figure-kit field-hole shows paths and marks the missing centre, with arrows for traversal. It does not draw the surface or the failure of the disk, so this is complementary.
- **Text equivalent:** The annulus between radii 1 and 3 has outer circulation +2π counterclockwise and inner −2π clockwise, summing to zero, while the full disk fails because the axis is excluded.

#### M5-23 · The order of limits in the (a, r) plane
**high** · effort M · interactive figure · textbook · section `mp-field-hole-model` · anchor **P3** (beside)
> Fix a positive loop radius and squeeze the wire to zero first. Eventually the loop surrounds all the current.
- **Shows:** A plane with wire radius a on one axis and loop radius r on the other. The region r > a has circulation μ₀I; the region r < a has μ₀I r²/a². Three coloured paths: shrink the wire first (r fixed, a → 0), shrink the loop first (a fixed, r → 0) and the diagonal r = a/2. Their limits are labelled μ₀I, 0 and μ₀I/4. A small cross-section drawing shows the wire disk and the loop for the selected point.
- **Interaction:** Drag the point (a, r) or pick a path; readouts show circulation and field B on the loop.
- **Why here:** The section says that two limits of the same pair of zero radii give different answers. It is a concept that is hard to hold without a two-parameter picture.
- **Purposes:** regime-or-breakdown, multi-representation, interactive-exploration · **Build with:** figure-kit
- **Existing:** The part has a graph "A finite core keeps the field bounded" for B(r) at fixed a. It does not show how the answer depends on both parameters.
- **Text equivalent:** Circulation is μ₀I when the loop is outside the wire and μ₀I r²/a² inside, so shrinking the wire first, the loop first, or both with r = a/2 gives μ₀I, 0 or μ₀I/4.

#### M5-24 · A loop linked with the excluded axis has no spanning surface
**medium** · effort M · annotated illustration · textbook · section `mp-field-hole-model` · anchor **P5** (after)
> Zero curl on the annulus predicts this cancellation. To claim zero circulation on the outer
- **Shows:** A 3D perspective of the vertical excluded axis, a horizontal circular loop around it, and three candidate surfaces: a flat disk and a dome, both pierced by the axis, and an annulus with a hole that has two boundary circles. A second row has a loop that does not encircle the axis, with a surface that avoids it, so Stokes applies.
- **Why here:** The last sentence tells the learner to always draw the surface used, but nothing shows what surfaces exist. Seeing every candidate hit the axis makes the linking argument visible.
- **Purposes:** geometry, regime-or-breakdown, misconception-repair · **Build with:** physics-art
- **Existing:** None. The Learn annulus drawing shows the flat top view only.
- **Text equivalent:** Every surface bounded by a loop that links the excluded axis is pierced by the axis, whereas a loop that does not link it bounds a surface that avoids the axis.

#### M5-25 · Smooth core: curl spike and cumulative circulation as ε shrinks
**high** · effort M · small multiples · textbook · section `field-hole-transfer` · anchor **P1** (beside)
> Replace 1/r by r/(r² + ε²) for positive ε. Now F = (−y, x, 0)/(r² + ε²) is smooth,
- **Shows:** Top panel: curl density 2ε²/(r² + ε²)² against r for ε = 1, 0.5, 0.25, with centre values 2/ε² (2, 8, 32) and the area under each weighted by 2πr. Bottom panel: enclosed circulation / π, 2R²/(R² + ε²), against R, approaching 2 for large R, with R = ε giving half. A strip of velocity arrows shows the profile r/(r² + ε²) peaking at r = ε and falling as 1/r.
- **Interaction:** Slider for ε; readouts of the centre curl, the half-circulation radius R = ε and the circulation at the loop radius.
- **Why here:** The text states that the curl concentrates near the axis as ε shrinks, while the Python output shows only two numbers. The plot makes the delta-like spike and fixed total visible and warns about meshes much wider than ε.
- **Purposes:** graph-reading, regime-or-breakdown, interactive-exploration · **Build with:** figure-kit
- **Existing:** figure-kit field-hole offers "solid rotation" versus "inverse radius", not a family of cores. This adds the limiting family between them.
- **Text equivalent:** As ε shrinks the curl at the centre grows as 2/ε² but the circulation 2πR²/(R² + ε²) stays near 2π for loops with R larger than ε, reaching half at R = ε.

#### M5-26 · Two wires and the winding paths
**medium** · effort S · annotated illustration · textbook · section `mp-field-hole-problems` · anchor **P1** (beside)
> Two ideal lines pierce the page. One carries 3 A out of the page and the other 2 A into it.
- **Shows:** A top view with two wire markers, a dot for 3 A out and a cross for 2 A in. Four paths in separate panels: one ccw loop around both (3 − 2 = 1 A), a figure eight (3 + 2 = 5 A, retraced return segment cancels), and a path winding twice around the first and three times around the second (6 − 6 = 0 A) with the winding numbers written next to each wire.
- **Why here:** The questions all rely on counting oriented windings around each wire. A drawing of paths and the winding numbers avoids sign errors and sets up the potential question.
- **Purposes:** geometry, worked-example-step, multi-representation · **Build with:** physics-art
- **Existing:** figure-kit field-hole has one missing point and concentric loops.
- **Text equivalent:** Circulation divided by μ₀ equals 3 times the signed turns around the first wire minus 2 times the turns around the second, giving 1, 5 and 0 A for the three paths.

**Notes on existing visuals**

- *figure-kit field-hole* — The setup text uses "Centre excluded" with a cross, but the surface being used is never drawn, so the learner picks paths without seeing the annulus. **Suggestion:** Shade the annulus between the selected rims in the reveal state.

<details><summary>Sections judged better without a new visual (2)</summary>

- `mp-field-hole-predict`: Wire thin versus thick is addressed by the existing B(r) graph in the model section.
- `field-hole`: The Trace a whirlpool figure and the Learn annulus spot cover this; the Green margin note is background.

</details>

## Dynamics from measured traces

### `mp-dyn-stability` — Equilibria, stability and the time to return

10 spots (3 high)

#### M6-09 · Maxwell's On Governors, first page
**low** · effort L · historical image · learn · anchor **R2** (beside)
> In 1868 James Clerk Maxwell described a disconcerting possibility for a machine
- **Shows:** A public-domain facsimile of the title page or a figure from Maxwell's 1868 paper, or a simple centrifugal governor schematic, with a caption linking it to the question whether a one-state tank can oscillate.
- **Why here:** The reading card and margin note cite the paper but show nothing. A single period image gives the story an object. This is low priority because the math does not depend on it.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Existing:** none; no history strip images exist.
- **Text equivalent:** Facsimile of the opening page of James Clerk Maxwell, On Governors, 1868.
- **Verify first:** Find a public-domain scan and confirm licence; the packet cites only a PDF link, which was not opened.

#### M6-01 · The tank, the tap and the calibrated hole
**high** · effort M · annotated illustration · both · section `mp-dyn-stability-predict` · anchor **P1** (before)
> A transparent tank has straight sides. Mark a line on it, pour in
- **Shows:** Side view of a straight-sided transparent tank with a ruler along the wall (marks at 1, 4, 9 cm), a tap arrow labelled 4 L/min, a bottom hole with an outlet arrow whose length scales with the calibrated flow (2, 4, 6 L/min at 1, 4, 9 cm), and a note that 2 L raises the surface 1 cm (C = 2 L/cm). Setup state shows the level at an unmarked line and inlet and outlet arrows. A reveal state (after the learner picks the safe mark) shows the three levels with inflow and outflow arrows balanced only at 4 cm and the 4 cm line highlighted.
- **Interaction:** Optional: a slider for depth moves the water surface and redraws the outlet arrow length and the net-flow label (+2, 0, −2 L/min). The predict question is which mark is safe to leave.
- **Why here:** Every later paragraph (phase line, tangent, local clock) depends on the learner holding this physical picture: two flows of different type, a storage constant, a ruler. The text only describes it in words, and the existing figure-kit plot starts straight from the rate curve with no tank at all. A concrete picture lets the learner commit to a prediction about the safe mark before any formalism.
- **Purposes:** new-concept, predict-then-reveal · **Build with:** figure-kit
- **Existing:** dyn-stability shows only the abstract rate-versus-depth curve and begins at the reveal. It never draws the tank, so this is a different, earlier visual.
- **Text equivalent:** A tank with C = 2 L/cm is fed 4 L/min while the outlet passes 2, 4 and 6 L/min at depths 1, 4 and 9 cm, so inflow equals outflow only at 4 cm.

#### M6-02 · Dip out a little water: which flow reacts?
**low** · effort S · two-state predict/reveal · both · section `mp-dyn-stability-predict` · anchor **P3** (after)
> Now picture the level at 4 cm. Dip out a little water and walk away.
- **Shows:** Two tank drawings at 4 cm. Setup: level slightly below 4 cm after the dip, tap arrow fixed at 4 L/min with a lock icon labelled no sensor, outlet arrow unlabelled. Reveal: outlet arrow now shorter than 4 L/min (weaker head), net flow positive, level arrow pointing up toward 4 cm. A side line states that the information is carried by the outlet flow, not the tap.
- **Why here:** P3 asks the learner to decide which of two flows carries the information. This is the key idea of feedback, and a two-state picture makes the commitment concrete without spoiling it. It overlaps in subject with M6-01, so build it as the reveal state of that figure rather than a separate one.
- **Purposes:** misconception-repair, predict-then-reveal · **Build with:** two-state illustration
- **Existing:** none; M6-01 supplies the geometry and this adds a perturbation state.
- **Text equivalent:** After dipping out water at 4 cm the inlet stays at 4 L/min while the outlet falls below 4 L/min, so the level rises back.
- **Verify first:** Merge with M6-01 if the builder can reuse the same tank drawing, to avoid two tank figures in one short section.

#### X-21 · Watt centrifugal flyball governor (Maxwell 1868 'On Governors')
**medium** · effort L · historical image · textbook · section `mp-dyn-stability-predict` · anchor **margin** (beside)
> In 1868 James Clerk Maxwell described a disconcerting possibility for a machine fitted with a
- **Shows:** 19th-century mechanical engraving of a centrifugal flyball steam-engine speed governor showing rotating weights lifting a linkage to throttle steam admission, linked to Maxwell's 1868 stability question (also cited in de-damping margin): why a higher-order governor with inertia/delay can overshoot and oscillate while a 1D memoryless tank cannot.
- **Why here:** Both mp-dyn-stability and de-damping cite Maxwell's 1868 'On Governors' in their margins. Showing the physical flyball linkage makes the contrast between 1D monotonic stability (the tank) and higher-order oscillatory instability (the governor) concrete.
- **Purposes:** historical-biographical, real-world-anchor, mechanism · **Build with:** history strip image
- **Text equivalent:** Engraving of a centrifugal flyball governor whose spinning weighted arms adjust a steam valve linkage, illustrating the feedback mechanism Maxwell analysed for stability in 1868.
- **Verify first:** Source a verified public-domain 19th-century engraving of a Watt centrifugal governor (e.g., from an 1800s engineering encyclopaedia or Wikimedia Commons PD scan) and confirm licence for offline bundling.

#### M6-03 · The phase line above the rate curve
**high** · effort S · annotated illustration · textbook · section `mp-dyn-stability-model` · anchor **P3** (after)
> Place a dot at 4 on the height line. Below it the arrows point up
- **Shows:** A rate curve h′ = (4 − 2√h)/2 against h from 0 to 10, with a one-dimensional height line directly below sharing the same horizontal scale. A filled dot at h = 4, arrows pointing right on 0–4 and left on 4–10, with a vertical dashed guide from each zero crossing of the curve. Three marked starting levels 1, 4, 9 with values +1, 0, −1 cm/min. A caption stresses there is no time axis.
- **Why here:** The text introduces a phase line in words and states explicitly that it is not a time plot. This is a new object most learners have never drawn. Aligning it under the rate curve shows that the arrows are simply the sign of the curve, which is the whole method.
- **Purposes:** graph-reading, multi-representation, new-concept · **Build with:** graph data
- **Existing:** dyn-stability draws the rate curve but not the phase line and sits in the lab section, not here.
- **Text equivalent:** The rate is positive below 4 cm, zero at 4 cm and negative above, so the arrows on the height line point toward 4 from both sides.
- **Verify first:** The existing figure uses rate 2 − √h (cm/min) with C = 2. Keep the same units.

#### M6-04 · Why trajectories cannot cross the equilibrium
**medium** · effort M · small multiples · textbook · section `mp-dyn-stability-model` · anchor **P4** (after)
> Could a rising solution overshoot? Near 4 the rate is smooth
- **Shows:** Time plots h(t) against t with several starting levels (1, 2, 6, 9 cm) all approaching the dashed 4 cm line from either side without crossing it. A greyed forbidden curve crossing 4 cm at finite time is marked with a cross and labelled would need to coincide with the solution that stays at 4.
- **Why here:** The uniqueness argument is abstract. A time-domain picture beside the phase line makes the no-overshoot claim visible and connects the phase line to actual motion.
- **Purposes:** mechanism, misconception-repair · **Build with:** graph data
- **Text equivalent:** Solutions starting at 1, 2, 6 and 9 cm all move toward 4 cm and none crosses it.
- **Verify first:** Needs a numerical solution of C h′ = 4 − 2√h with C = 2; compute from the model, not by hand.

#### M6-05 · Tangent model against the true rate curve
**medium** · effort M · plot · both · section `local-clock` · anchor **P3** (after)
> The boat solution applies to the small gap. After four minutes about 37%
- **Shows:** The rate curve (4 − 2√h)/2 with the tangent line at h = 4 of slope −0.25 per minute. Shaded gap between them, with marked values at h = 1 (true 1.0, tangent 0.75 cm/min) and h = 9 (true −1.0, tangent −1.25). A second panel shows the small gap decaying to 37% after 4 min on both the model and the linearised law.
- **Interaction:** A slider for starting offset u0 from 4 cm shows when the true decay departs from the exponential.
- **Why here:** The section ends on a claim that a sound local prediction can be a poor global model. The numbers (0.75 against 1, 1.25 against 1 in the lab) are only in prose. A picture of the tangent peeling away from the curve makes the boundary of validity visible.
- **Purposes:** regime-or-breakdown, graph-reading · **Build with:** figure-kit
- **Existing:** dyn-stability has a second dashed tangent curve only after reveal in the lab section, and its measure function sets one curve in the list with the tangent absent in the figure data. This spot shows both curves on the local-clock section where the claim is made.
- **Text equivalent:** At 1 cm the true rate is 1 cm/min and the tangent gives 0.75; at 9 cm they are −1 and −1.25; the curves touch only at 4 cm.
- **Verify first:** The Learn L4 text says the tangent is below the curve on both sides for the rate sign convention. Check the sign statements against the lab note (tangent too low on both sides) before captioning.

#### M6-06 · Three flat-slope rate curves and their arrows
**high** · effort M · small multiples · textbook · section `flat-rate` · anchor **P1** (after)
> Imagine two controllers for a signed temperature error u, in scaled units.
- **Shows:** Three small panels of u′ against u: u′ = −u³ (arrows toward 0 on both sides), u′ = u³ (arrows away), and the question text's u′ = u² (left of 0 arrows toward, right of 0 away). Each panel has the tangent at 0 drawn as a flat dashed line and a phase line underneath. A strip below shows time traces for u0 = ±0.5, with the decay in the first case slowing as the error shrinks, contrasted with an exponential.
- **Why here:** The section claims zero slope hides the answer and tells the learner to draw arrows anyway. A comparison of three cases with identical linear information but different arrows is the cleanest way to show what survives.
- **Purposes:** graph-reading, summary-or-recap, misconception-repair · **Build with:** figure-kit
- **Text equivalent:** All three curves are flat at zero, yet the arrows converge for −u³, diverge for u³ and are one-sided for u².

#### M6-07 · Add the tangent-versus-gauge comparison to the lab figure
**medium** · effort S · interactive figure · both · section `mp-dyn-stability-lab` · anchor **P1** (upgrade existing)
> At 1, 4 and 9 cm, which rate will the tangent predict exactly?
- **Shows:** The lab figure's curve gets a faint tank thumbnail whose water level tracks the selected starting depth, and a readout row listing true rate and tangent rate at the chosen depth.
- **Interaction:** The existing select for starting depth.
- **Why here:** The lab text asks about a tangent prediction, but the figure draws a single curve (the tangent comes only through the second curve in the measure function, which this figure does not supply). Showing the tangent and the tank would match the lab question.
- **Purposes:** graph-reading, multi-representation · **Build with:** figure-kit
- **Existing:** Upgrade of dyn-stability.
- **Text equivalent:** At the chosen depth the readout gives the true rate and the tangent rate in cm/min.
- **Verify first:** Check that the figure currently draws one curve only (curves: [rate]); if a tangent is already drawn elsewhere, drop this spot.

#### M6-08 · Rate against temperature for the heated bath
**low** · effort S · plot · textbook · section `mp-dyn-stability-problems` · anchor **questions** (beside)
> What would you plot to distinguish constant power from a failing heater
- **Shows:** A plot of T′ against T for the bath with a straight line from T′ = 0.15 K/s at 20 °C to a zero at 50 °C (slope −0.005 per second), the 40 °C point marked at 0.05 K/s, and a scatter of repeated visits to one temperature that departs from the line.
- **Why here:** The problem asks what to plot. This is a worked reveal, best as an optional answer picture. The heated bath is a linear version of the tank, so it supports transfer.
- **Purposes:** graph-reading, transfer-bridge · **Build with:** graph data
- **Text equivalent:** The rate falls linearly from 0.15 K/s at 20 °C to zero at 50 °C, with slope −0.005 per second.
- **Verify first:** 0.15 K/s at 20 °C follows from (90 − 0)/600; confirm before labelling.

**Notes on existing visuals**

- *dyn-stability* — The figure draws one curve (the rate) and no tank or phase line, and its setup text says 2√h while the text works with a rate (4 − 2√h)/C; it also sits only in the lab, which comes after the whole phase line argument. **Suggestion:** Keep it as the lab. Add M6-01 and M6-03 earlier in the chapter and consider drawing the tangent on the lab figure. **Checked (not a defect):** Checked against source. The setup text gives the outflow 2√h, and the lesson works with the net rate (4 − 2√h)/C. These are consistent. The other half of the observation stands: the figure draws no tank or phase line.

<details><summary>Sections judged better without a new visual (1)</summary>

- `mp-dyn-stability`: The Learn block is carried by M6-01 and the existing dyn-stability figure; the tank and the plot together cover L1 to L5. Adding more would clutter a short block.

</details>

### `mp-dyn-damping` — Damping and the evidence in a free decay

6 spots (3 high)

#### M6-14 · Seismograph room photograph with the walkway
**low** · effort L · historical image · learn · anchor **R2** (beside)
> The Wiechert seismographs used air damping to restrain their own oscillations.
- **Shows:** The 1905 photograph of the Göttingen seismograph room with the suspended walkway, or a drawing of a Wiechert inverted-pendulum seismograph with its air damper labelled.
- **Why here:** The reading card describes a specific photograph, so the image itself is the anchor. It would connect the abstract pen trace to a real instrument.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Text equivalent:** Photograph of the 1905 Göttingen seismograph room showing a suspended walkway above the instruments.
- **Verify first:** The packet cites Steffen and colleagues, HGSS 2014, fig. 6. Check the article licence (likely open access with attribution) and whether the figure may be bundled.

#### M6-10 · The decay trace with crests, times and heights
**high** · effort M · annotated illustration · both · section `mp-dyn-damping-predict` · anchor **P1** (before)
> Imagine an instrument with a mass suspended on a spring. The pen records displacement
- **Shows:** A drawn free decay trace: pen displacement against time with crests at (0, 4 mm), (2 s, 2 mm) and (4 s, 1 mm), a spring-mass-case sketch above it, and two fingers (markers) at the first and second crest with horizontal separation labelled one cycle and vertical ratio 1/2. The mid-trace is drawn lightly so that crest positions are readable but the function is not stated.
- **Why here:** L2 literally says put a finger on the first crest and another on the second, but no trace exists on the page. Learners must imagine the very curve the lesson reads off. A drawn trace with the two comparisons marked makes the elimination argument (times subtract, heights divide) concrete.
- **Purposes:** graph-reading, new-concept, notation-decoding · **Build with:** figure-kit
- **Existing:** dyn-damping is for the critical-damping launch lab and shows no oscillating trace.
- **Text equivalent:** A decaying oscillation with positive crests of 4, 2 and 1 mm at 0, 2 and 4 s, each crest half the previous.
- **Verify first:** The first crest at t = 0 means release from rest; confirm the drawn curve has zero slope at t = 0 (cos plus sin term) and not the naive 4e^(−γt)cos(πt).

#### X-19 · 1905 Göttingen Wiechert air-damped seismograph room with suspended walkway
**high** · effort L · historical image · textbook · section `mp-dyn-damping-predict` · anchor **margin** (beside)
> The Wiechert seismographs used air damping to restrain their own oscillations. A photograph of
- **Shows:** Archival ~1905 photograph of the Göttingen seismograph room showing the massive Wiechert inverted-pendulum air-damped seismograph beneath the suspended observer walkway (literally described in the margin and Reading card R2), with brief labels separating isolation (walkway removes floor footsteps) from air damping (restrains free ringing).
- **Why here:** The lesson text ALREADY describes 'A photograph of the seismograph room from around 1905' in both the margin and Reading card R2, without actually showing it! Including the real historical photo (or verified archive scan) turns a tantalising verbal reference into an immediate real-world anchor for free-decay calibration.
- **Purposes:** historical-biographical, real-world-anchor, mechanism · **Build with:** history strip image
- **Existing:** none (dyn-damping shows a mathematical curve x(t) for critical damping)
- **Text equivalent:** Archival photograph of the Göttingen Wiechert seismograph room showing the air-damped seismograph mounted on an isolated pier beneath a suspended wooden walkway.
- **Verify first:** Check Steffen et al. (2014) History of Geo- and Space Sciences fig. 6 (URL already cited in margin; HGSS is CC-BY open access, but verify the underlying ~1905 archival photo's specific copyright/public-domain status before bundling offline).

#### M6-11 · Naive fit against the correct launch fit
**high** · effort M · comparison · textbook · section `fit-release` · anchor **P1** (after)
> A tempting fit is $4 exp(−γt) cos(πt)$ in millimetres. It hits the listed heights
- **Shows:** Two decay traces with the same crest heights: the naive 4e^(−γt)cos(πt), with a slope of −4γ ≈ −1.39 mm/s at t = 0 shown by a short tangent line, and the correct fit with zero initial slope. Zoomed inset on 0–0.3 s shows the first leaving the horizontal tangent. Optionally an energy panel below with E decreasing in steps that pause at turning points, against a smooth exponential envelope.
- **Why here:** The text says the fit hits the heights but fails the release test. The failure is a small initial slope, easy to miss in words and obvious in a zoomed picture. The energy staircase in P3 is also hard to hold without a plot.
- **Purposes:** misconception-repair, graph-reading · **Build with:** graph data
- **Text equivalent:** Both curves pass through crests of 4, 2 and 1 mm, but the naive one starts with slope about −1.39 mm/s while the correct one starts flat.
- **Verify first:** γ ≈ 0.347 per second from the packet; compute the slope 4γ in mm/s in the builder.

#### M6-12 · Three damping regimes on the root plane and in time
**medium** · effort M · interactive figure · both · section `critical-launch` · anchor **P1** (after)
> At γ = ω₀ the roots coincide. Put $x = exp(−γt)y$ into the equation.
- **Shows:** Left: the complex plane of the roots r = −γ ± i√(ω₀² − γ²) with ω₀ = 2 fixed; as γ rises the pair slides along a circle to the real axis, merges at −2 and then splits into a fast and a slow real root. Right: the displacement trace x(t) for x₀ = 3 mm released from rest, with zero crossings marked.
- **Interaction:** Slider for γ from 0 to 4 per second moves the roots and redraws the trace. Readout lists the roots and the number of zero crossings.
- **Why here:** The section moves from complex roots to repeated root to two real roots across three paragraphs. A root-plane picture linked to the time trace is the standard way to hold the whole classification and shows why the repeated root is a boundary.
- **Purposes:** interactive-exploration, summary-or-recap, multi-representation · **Build with:** figure-kit
- **Existing:** dyn-damping only fixes the critical case and varies launch velocity. This one varies damping.
- **Text equivalent:** As γ grows past ω₀ = 2 per second the two roots merge at −2 and then separate along the real axis, and oscillation stops.

#### M6-13 · Show the straight bracket under the trace
**medium** · effort S · interactive figure · both · section `mp-dyn-damping-lab` · anchor **P1** (upgrade existing)
> The mass starts 3 mm to the right. Which launch velocities give a crossing
- **Shows:** Add a second small panel under the position trace with the bracket 3 + (v₀ + 6)t as a straight line crossing zero at t = −3/(v₀ + 6), next to the exponential envelope e^(−2t).
- **Interaction:** The existing launch-velocity select.
- **Why here:** L4 says to watch the bracket instead of the whole product, but the figure shows only the product. Seeing the line and the always-positive exponential next to the product makes the at-most-one-crossing argument visual.
- **Purposes:** multi-representation, graph-reading · **Build with:** figure-kit
- **Existing:** Upgrade of dyn-damping.
- **Text equivalent:** The bracket is a straight line from 3 mm with slope v₀ + 6 and crosses zero at 1 s for v₀ = −9 mm/s.

**Notes on existing visuals**

- *dyn-damping* — Only the critical case is drawn, and the lesson's main method (reading two crests of an underdamped trace) has no figure at all. **Suggestion:** Add M6-10 to the predict section and keep dyn-damping for the lab.

<details><summary>Sections judged better without a new visual (3)</summary>

- `mp-dyn-damping-model`: The algebra of the shift and the roots is symbolic; M6-10 and M6-12 give the pictures that matter, and a further figure for the phase of a cosine would be decoration.
- `mp-dyn-damping-problems`: Numerical recovery of coefficients from crest data; the trace from M6-10 can be reused if wanted. No additional spot.
- `mp-dyn-damping`: Covered by M6-10 (trace) and existing dyn-damping with M6-13 upgrade.

</details>

### `mp-dyn-resonance` — Forced motion, phase and resonance

7 spots (2 high)

#### M6-19 · Helmholtz resonators
**low** · effort L · historical image · learn · anchor **R2** (beside)
> Hermann von Helmholtz could listen for one component of a complex sound
- **Shows:** An image of a set of Helmholtz resonators (brass spheres with a neck and an ear opening), from the Whipple Museum or a public-domain book plate.
- **Why here:** The card describes a physical apparatus that most learners have not seen, and the card makes the point that different observations (ear pressure, ruler, source energy) respond differently.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Text equivalent:** Photograph of a set of Helmholtz resonators, hollow spheres with a small opening for the ear.
- **Verify first:** Whipple Museum images may be restricted. Look for a public-domain plate from Helmholtz's Sensations of Tone instead.

#### M6-15 · Force, velocity and work over one cycle
**high** · effort M · two-state predict/reveal · both · section `mp-dyn-resonance-predict` · anchor **P3** (after)
> At one setting the applied force is largest just as the cart passes through the middle
- **Shows:** Two aligned plots over one cycle. Case A: force peaking when the cart crosses the middle moving right, so F and v are in phase and the product Fv is non-negative with mean above zero. Case B: force peaking at the rightmost turn, so F and v are a quarter cycle apart and Fv alternates, mean zero. Setup state draws F(t) and v(t) lines only; reveal adds shaded Fv with its mean line.
- **Interaction:** Optional slider for the phase offset between force and velocity from 0 to π, with mean power read out.
- **Why here:** P3 explicitly asks the learner to sketch force and velocity and compare work. It is the conceptual core of the lesson (power depends on phase, not just size). A sketch they can check against is worth the space.
- **Purposes:** predict-then-reveal, graph-reading, misconception-repair · **Build with:** figure-kit
- **Existing:** dyn-resonance plots amplitude and power against drive and does not show the within-cycle phase.
- **Text equivalent:** When force and velocity are in phase the mean of their product is half the product of amplitudes; a quarter cycle apart the mean is zero.

#### X-20 · Helmholtz brass acoustic resonators (Whipple Museum / historical set)
**medium** · effort L · historical image · textbook · section `mp-dyn-resonance-predict` · anchor **margin** (beside)
> Hermann von Helmholtz could listen for one component of a complex sound by holding the
- **Shows:** Photograph or 19th-century engraving of a graduated set of hollow spherical brass Helmholtz resonators with narrow ear-nipple openings, annotated to show how each cavity size selects a single narrow frequency band from a complex sound.
- **Why here:** Both the margin and Reading card R2 use Helmholtz resonators to anchor resonance as a frequency-selecting measurement tool. Seeing the graduated hollow brass spheres makes high-Q acoustic selectivity tangible.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Text equivalent:** Historical illustration of graduated spherical brass Helmholtz resonators whose cavity volumes tune each sphere to amplify one narrow acoustic frequency.
- **Verify first:** Check licence of Whipple Museum photographs (cited in margin; museum photos may be restricted) vs public-domain 19th-century engravings from Helmholtz's Die Lehre von den Tonempfindungen (1863) or Wikimedia Commons CC0/PD photos.

#### M6-16 · The force triangle that gives amplitude and lag
**high** · effort M · interactive figure · textbook · section `mp-dyn-resonance-model` · anchor **P4** (after)
> Picture a right triangle with a horizontal leg that can point left.
- **Shows:** A right triangle with horizontal leg k − mω² (can point left) and vertical leg cω, hypotenuse F₀/A and the angle δ marked from the horizontal leg. Using m = 1, k = 25, c = 6: at ω = 5 the horizontal leg is zero and δ = π/2; at ω = 2 and ω = 8 it points right and left respectively. Beside it, the displacement and force traces over a cycle with the lag marked.
- **Interaction:** Slider for ω from 0 to 10 rad/s. The legs, the angle, A and the trace update, with a readout of A and δ.
- **Why here:** The text uses a triangle with a leg that flips sign to make atan2 work. This is a spatial relation described in words; a diagram makes the sign flip and why a plain arctangent hides the reversal visible.
- **Purposes:** geometry, notation-decoding, interactive-exploration · **Build with:** figure-kit
- **Text equivalent:** At ω = 5 rad/s the triangle's horizontal leg is zero, the hypotenuse equals 6ω = 30, A = 0.40 m and the lag is π/2.
- **Verify first:** Check that the triangle in the build matches the units of 'per metre of amplitude' used in L4.

#### M6-17 · Three readings, three peaks
**medium** · effort S · small multiples · both · section `power-peak` · anchor **P4** (after)
> Take the 1 kg cart with k = 25 N/m, c = 6 kg/s and a 12 N drive amplitude.
- **Shows:** Three stacked plots against ω from 0 to 10: displacement amplitude (peak at √7 = 2.65 rad/s, 0.50 m), velocity amplitude or mean power (peak at 5 rad/s, 12 W) and a line marking the free ring at 4 rad/s. Vertical guides at the three frequencies and the power value 5.25 W at √7 are labelled.
- **Why here:** P4 states that all three readings are correct and belong to different experiments. Three peaks at three frequencies are exactly the kind of fact that needs aligned axes. This is the section's takeaway.
- **Purposes:** summary-or-recap, graph-reading · **Build with:** graph data
- **Existing:** dyn-resonance already normalises two curves to their own maxima and marks both peaks, but it sits in the lab and omits the free ringing frequency and the absolute values.
- **Text equivalent:** Displacement peaks at √7 rad/s, power peaks at 5 rad/s and a free release rings at 4 rad/s for the same cart.

#### M6-18 · Half-power width and Q on a power curve
**medium** · effort M · annotated illustration · textbook · section `bandwidth` · anchor **P1** (after)
> Half the maximum power means the squared speed is halved.
- **Shows:** A power-against-frequency peak with a horizontal line at half maximum, the edges √(ω₀² + γ²) ± γ marked, their separation 2γ as a bracket and the product ω₀² noted; a second narrower curve for smaller damping beside it, with a long decaying transient trace on the right for the wait.
- **Interaction:** Optional damping slider showing width, Q = ω₀/(2γ) and the wait 3/γ.
- **Why here:** The bandwidth argument is entirely algebraic and the answer (width equals 2γ equals decay rate) is easier to trust when the width of the peak is drawn against the decay rate of the free trace.
- **Purposes:** graph-reading, notation-decoding, transfer-bridge · **Build with:** figure-kit
- **Existing:** dyn-resonance shows peaks but no half-power points.
- **Text equivalent:** The half-power edges sit at √(ω₀² + γ²) ± γ, so their gap is 2γ.

#### M6-20 · Why the peak is at the geometric mean
**low** · effort S · plot · textbook · section `mp-dyn-resonance-problems` · anchor **questions** (beside)
> A sinusoidal drive of fixed amplitude 6 N gives half-power readings at 3 and 12 rad/s.
- **Shows:** Power against ω on a logarithmic axis with half-power points at 3 and 12 and the peak at 6, symmetric on the log scale, next to the same curve on a linear axis where 7.5 looks like the middle but is not the peak.
- **Why here:** The answer relies on a symmetry that is invisible on a linear axis. A paired linear and log view resolves the colleague's mistake.
- **Purposes:** graph-reading · **Build with:** graph data
- **Text equivalent:** With half-power edges at 3 and 12 rad/s the peak is at 6 rad/s, midway on a logarithmic axis.

**Notes on existing visuals**

- *dyn-resonance* — Both curves are normalised to their own maxima, so the learner cannot read the 0.50 m against 12 W values quoted in P4, and the marker for the ruler peak is placed at height 1 even when the peak is at zero frequency. **Suggestion:** Add absolute values to the readout. See M6-17.

<details><summary>Sections judged better without a new visual (2)</summary>

- `mp-dyn-resonance`: Covered by M6-15 and M6-16 in the matching textbook sections, which can be placed in the Learn block; the existing dyn-resonance figure covers the amplitude and power curves.
- `mp-dyn-resonance-lab`: dyn-resonance already answers the lab question by plotting displacement and power against drive frequency with both maxima marked.

</details>

### `mp-dyn-modes` — Coupled motion and normal modes

7 spots (3 high)

#### M6-26 · Huygens' two clocks on a common support
**low** · effort L · historical image · learn · anchor **R2** (beside)
> In 1665 Christiaan Huygens described two pendulum clocks hanging side by side.
- **Shows:** A reproduction of Huygens' drawing of two pendulum clocks hung from a shared beam, or a schematic with the beam labelled as the coupling.
- **Why here:** The reading card poses a question (do the carts forget how they started?) about a physical arrangement the learner cannot picture. A drawing shows the coupling is through the support, as the card says.
- **Purposes:** historical-biographical, transfer-bridge · **Build with:** history strip image
- **Text equivalent:** Huygens' sketch of two pendulum clocks hanging from one wooden beam.
- **Verify first:** The packet cites Bennett et al. (2002) as the source; find an original Huygens plate in the public domain, and confirm the date and the 'opposite phases' wording against the source before captioning.

#### M6-21 · Two carts, one spring, two cameras
**high** · effort M · two-state predict/reveal · both · section `mp-dyn-modes-predict` · anchor **P1** (before)
> Join a light cart on the left to a heavier cart on the right with a light Hookean spring.
- **Shows:** Track drawing with a 1 kg cart left and a heavier cart (m kg) right joined by a spring, relaxed marks on the track, a 4 cm/s arrow on the left cart. Setup shows lab frame at t = 0 and the camera frame moving at 4/(1 + m) cm/s as a second ruler. Reveal shows snapshots at 0, quarter and half relative cycle with arrow lengths for both carts in both frames.
- **Interaction:** Right-mass select (3, 1, 0.5 kg) updates the camera speed 4/(1 + m) and the snapshots.
- **Why here:** Both L1 and P1 describe a cart-spring-cart scene with two reference frames entirely in words. Nothing in the existing lab draws carts. A track picture with the camera frame makes the frame argument (what can the spring change?) tangible before the algebra.
- **Purposes:** new-concept, predict-then-reveal, geometry · **Build with:** figure-kit
- **Existing:** dyn-modes plots velocity against fraction of a cycle and shows no apparatus or second frame.
- **Text equivalent:** A 1 kg cart moving at 4 cm/s is joined by a spring to an m kg cart at rest; a camera moving at 4/(1 + m) cm/s sees the two carts with equal and opposite momentum.

#### M6-22 · Centre of mass plus relative coordinate decomposition
**high** · effort M · annotated illustration · textbook · section `mp-dyn-modes-model` · anchor **P5** (after)
> Recover what the camera at the track sees by solving the two definitions.
- **Shows:** Cart positions x₁, x₂ drawn on one track with the centre X (a marker between them, closer to the heavy cart), the compression r = x₁ − x₂ shown as a bracket, and the offsets m₂r/M and m₁r/M from X to each cart. Using 1 and 3 kg: X at 1 cm/s drift, offsets 0.75 r and 0.25 r.
- **Interaction:** A time slider shows x₁ = t + 1.5 sin 2t and x₂ = t − 0.5 sin 2t with X drifting uniformly and the carts oscillating about it with amplitudes in ratio 3 to 1.
- **Why here:** The change of variables is the lesson's main step, and the formulas x₁ = X + m₂r/M, x₂ = X − m₁r/M are hard to hold without a picture of the centre between the carts. It also explains why the lighter cart moves farther.
- **Purposes:** notation-decoding, geometry, mechanism · **Build with:** figure-kit
- **Text equivalent:** The centre X drifts at 1 cm/s while the 1 kg cart swings 1.5 cm and the 3 kg cart 0.5 cm about it.
- **Verify first:** Check the sign convention of r in the worked example against the figure (positive r is compression, so x₁ > x₂ at compression is a rightward lead of the left cart).

#### M6-23 · Where the kinetic energy goes at π/4 s
**medium** · effort M · plot · textbook · section `free-centre` · anchor **P2** (after)
> Substitute the two velocities in the sum of the kinetic energies.
- **Shows:** Stacked energy bars or a stacked area over time: centre kinetic MV²/2 (constant 0.0002 J), relative kinetic μ(r′)²/2 and spring energy kr²/2, whose sum equals the initial total 0.0008 J. Vertical markers at t = π/4 s (both velocities 1 cm/s, relative energy zero) and π/2 s.
- **Why here:** P1 and P2 claim the energy visible in the camera frame goes to the spring while the lab still has residual energy. A stacked energy plot keeps the three bookkeeping items distinct and confirms the claim.
- **Purposes:** multi-representation, mechanism · **Build with:** graph data
- **Text equivalent:** Centre kinetic energy stays at 0.0002 J while the other 0.0006 J cycles between relative motion and spring energy.
- **Verify first:** Energy values appear in the packet's question answer as 0.0006 and 0.0002 J; recompute total before drawing.

#### M6-24 · Oblique mode arrows in displacement space
**high** · effort M · annotated illustration · textbook · section `mass-weight` · anchor **P3** (after)
> Their ordinary dot product is 2. Weight each term by the mass it moves
- **Shows:** A plane with axes x₁ and x₂ showing the two mode vectors (1, 1) and (3, −1) which are visibly not at right angles, with the ordinary angle between them marked. Beside it, the same plane with axes scaled by √m₁ and √m₂ so the vectors become perpendicular. A shear arrow links the two panels. Dot products 2 and 1 × 3 + 3 × (−1) = 0 are labelled.
- **Interaction:** A toggle or slider continuously rescales the axes from plain to mass-weighted coordinates.
- **Why here:** The title of the section promises to explain why the arrows look oblique. The geometric answer, that orthogonality is with respect to a mass-weighted inner product, is exactly a picture. Without it the cancellation is a number trick.
- **Purposes:** geometry, notation-decoding, new-concept · **Build with:** figure-kit
- **Text equivalent:** The vectors (1, 1) and (3, −1) have ordinary dot product 2 but mass-weighted product 0, so they are perpendicular once axes are scaled by √m.
- **Verify first:** The packet writes the second pattern as (3, −1) but the oscillating mode derived from p₁ + 3p₂ = 0 with p₂ = −1 gives p₁ = 3. Confirmed consistent.

#### M6-25 · Wheel velocities in the (a, b) plane
**medium** · effort M · annotated illustration · textbook · section `wheel-pair` · anchor **worked** (inside worked reasoning)
> The torque balances are I₁a′ = −k(a − b) and I₂b′ = k(a − b).
- **Shows:** A plane with axes a and b showing the conserved-momentum line I₁a + I₂b = L (slope −1/3 for 1 and 3 kg·m²), the diagonal a = b, the eigen-directions (1, 1) and (3, −1), and the trajectory from (16, 0) sliding along the (3, −1) direction to (4, 4). Points at d = 8 (a = 10, b = 2) and for the question (16, −16) toward (−8, −8) with a crossing at a = 0 marked. Beside it, two small wheels with signed rotation arrows.
- **Interaction:** A slider for time (in half-lives) moves the point and reads a and b.
- **Why here:** The worked answer decomposes (a, b) = Ω(1, 1) + (d/4)(3, −1) in words. In the plane the decay along one eigendirection at fixed Ω is a straight line, and the stopping of wheel A is a crossing of an axis. It also contrasts with the oscillatory modes in the carts.
- **Purposes:** geometry, multi-representation, worked-example-step · **Build with:** figure-kit
- **Existing:** wheelPair shows two tachometers for the halving prediction; a plane would add the conserved line and the eigenbasis rather than duplicate the readings.
- **Text equivalent:** From (16, 0) the pair slides along the direction (3, −1) to the common speed 4 rad/s, with a = 10 and b = 2 when the difference has halved.
- **Verify first:** Check the existing wheelPair figure source (not opened here) to see whether it already draws a plane.

#### M6-27 · Read the masses off the velocity film
**low** · effort S · plot · textbook · section `mp-dyn-modes-problems` · anchor **P1** (beside)
> In another free pair, the connecting spring is relaxed at t = 0.
- **Shows:** Plot of v₁ = 2 + 2cos 3t and v₂ = 2 − 4cos 3t with the common mean 2 cm/s, the excursion amplitudes 2 and 4 marked, and the ratio annotation that the smaller excursion belongs to the heavier cart (m₁ = 4 kg, m₂ = 2 kg).
- **Why here:** The solution depends on reading excursion amplitudes against the mean. A short plot makes that the visible rule.
- **Purposes:** graph-reading, worked-example-step · **Build with:** figure-kit
- **Existing:** dyn-modes shows the same kind of trace for the lab case, so this one can reuse the same figure code.
- **Text equivalent:** Velocities oscillate about 2 cm/s with amplitudes 2 and 4 cm/s, the smaller belonging to the heavier cart.
- **Verify first:** Problem text states the combined mass 6 kg; the amplitude ratio 1:2 gives masses in ratio 2:1 inverted. The answer in the packet (4 kg, 2 kg) uses momentum 2m₁ − 4m₂ = 0; check that it agrees with the labelling above.

**Notes on existing visuals**

- *dyn-modes* — The figure plots the two velocities against the fraction of a cycle but never draws a cart, a spring or a second camera, so the frame argument of L3 is not visible. **Suggestion:** Add M6-21 before the plot.

<details><summary>Sections judged better without a new visual (2)</summary>

- `mp-dyn-modes`: Covered by M6-21 placed in the Learn block together with the existing dyn-modes figure.
- `mp-dyn-modes-lab`: dyn-modes answers the lab question directly with the velocity traces and the common velocity marker.

</details>

## First-order differential equations

### `de-slope-field` — Read a slope field and follow a solution

4 spots (1 high)

#### M7-03 · Ball in oil: what does the law alone say?
**medium** · effort S · two-state predict/reveal · textbook · section `de-slope-field-predict` · anchor **P2** (before)
> Check it at three speeds: 0, 10 and 19.6 m/s.
- **Shows:** Setup: a tall oil tube with a steel ball drawn at three heights labelled 0, 10 and 19.6 m/s, with an empty arrow slot beside each for the acceleration. Reveal: the slots filled with arrows proportional to 9.8, 4.8 and 0 m/s^2, with the 19.6 m/s level highlighted as the speed that stops changing.
- **Interaction:** The learner chooses for each speed whether the speed rises, falls or holds, then reveals.
- **Why here:** The section asks for this prediction before any solving. Committing three small answers first makes the later phase line and field read as an answer to the learner’s own sentence.
- **Purposes:** predict-then-reveal, new-concept · **Build with:** two-state illustration
- **Existing:** None in this section; the figure-kit figure appears later in field-by-hand.
- **Text equivalent:** The acceleration is 9.8 m/s^2 at 0, 4.8 m/s^2 at 10 and 0 at 19.6 m/s, so the speed rises toward 19.6 from below.

#### M7-04 · Euler’s integral calculus: the polygon method
**low** · effort L · historical image · textbook · section `de-slope-field-predict` · anchor **margin** (beside)
> In 1768 Euler described, in his textbook on the integral calculus, how to follow a solution
- **Shows:** A public-domain page or figure from Euler’s integral-calculus textbook showing the polygonal approximation of a solution, with a caption naming the book.
- **Why here:** Gives the margin story a physical document. Low priority because the lesson works without it.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Text equivalent:** Facsimile of the page in Euler’s integral-calculus text where the stepping method is described.
- **Verify first:** Find which page shows the construction, a scan source and its public-domain status. Do not rely on the date or page in the packet beyond what a scan confirms.

#### M7-02 · Two Euler steps against the exact curve
**medium** · effort S · annotated illustration · textbook · section `de-slope-field-model` · anchor **worked** (inside worked reasoning)
> Use dv/dt = 9.8 − 0.5v from v = 0 with two Euler steps of 1 s.
- **Shows:** A small (t, v) plot with t from 0 to 2 s and v from 0 to 14 m/s. The exact curve 19.6(1 − e^(−t/2)) is solid. Two tangent segments: slope 9.8 from (0, 0) to (1, 9.8), then slope 4.9 from (1, 9.8) to (2, 14.7). A bracket at t = 2 labels 14.7 against 12.39, a gap of 2.3 m/s, with a note that the curve bends below each tangent.
- **Why here:** The worked step ends with a claim that tangents lie above a curve that bends downward. That is the geometric reason for the sign of the error, and it is easy to accept without seeing it. Using the lesson’s own two steps keeps it small.
- **Purposes:** worked-example-step, geometry · **Build with:** physics-art
- **Existing:** deSlopeField shows many-step walks with an error readout, never the two-step case with labelled slopes.
- **Text equivalent:** Two Euler steps give 9.8 then 14.7 m/s, above the exact 12.39 m/s at 2 s because each tangent lies over the downward-bending curve.

#### M7-01 · The phase line drawn beside the slope field
**high** · effort M · static diagram · both · section `phase-line` · anchor **P1** (after)
> When the rate does not depend on time, one line carries all the information.
- **Shows:** A vertical line of state values with f plotted against it. Lesson version: f(v) = 9.8 − 0.5v, a straight line crossing zero at v = 19.6, arrows up below and down above, marked levels v = 0 (+9.8), 10 (+4.8) and 25 (−2.7). Section version: f(y) = 2 − y^2 with dots at ±√2 (±1.414), a filled dot at +√2, an open dot at −√2, arrows between them, and a start at y = 5 with slope −23. Dotted horizontal guides carry each marked level across to a miniature slope field so the same level reads as the same row of segments.
- **Interaction:** Optional: drag the start level; the arrow and the sign of f update and the miniature walk heads for the nearest attracting level.
- **Why here:** The Learn lesson (L3), the Reading card and this section all call the phase line the picture that carries everything, yet nothing draws it. The learner builds arrows and sign changes from sentences. deSlopeField shows the field and the walk but never f(v) against v.
- **Purposes:** new-concept, multi-representation, notation-decoding · **Build with:** figure-kit
- **Existing:** deSlopeField (lesson and field-by-hand) draws field, walk and exact curve, with no phase line. dePhaseLine in the next lesson draws f(x) with dots but not for these equations, and it is not placed here.
- **Text equivalent:** For dy/dt = 2 − y^2 the arrows point down above √2, up between −√2 and √2, and down below −√2, so √2 attracts and −√2 repels.
- **Verify first:** Check whether the section figure can reuse the dePhaseLine drawing with f = 2 − y^2 instead of a new module.

**Notes on existing visuals**

- *deSlopeField* — The field-by-hand section is about a capacitor charging to 5 V, while the figure speaks of falling speed with g and k, so the learner must translate. **Suggestion:** Add a preset or relabel so the section shows V = 5, τ = 1 and four steps of 0.5 s as in its Python example. Add a one-step inset where the tangent lies above the curve.

<details><summary>Sections judged better without a new visual (3)</summary>

- `de-slope-field`: L1 gives three numbers, L2 and L4 are covered by deSlopeField (field, walk, exact curve), and spot 01 covers L3. The no-crossing argument in L4 is a short sentence.
- `field-by-hand`: Already has deSlopeField; see the observation about the capacitor wording.
- `de-slope-field-problems`: The 10 minute bounce from 20 to 140 is reachable with the existing step control.

</details>

### `de-equilibria` — Find equilibria and decide whether they are stable

4 spots (1 high)

#### M7-06 · Three equilibria with f′ = 0
**medium** · effort S · small multiples · learn · anchor **L4** (after)
> The linear estimate is only as good as the pushes are small, and it can say nothing when f′(x*) = 0.
- **Shows:** Three phase lines side by side for y′ = −y^3, y′ = y^3 and y′ = y^2, each with the sign of f and arrows. Under each a small y(t) curve from ±0.5: algebraic decay for −y^3, blow-up for y^3, and for y^2 attraction from below and repulsion from above. A faint comparison panel for y′ = −y shows exponential decay.
- **Interaction:** Optional: a shared start slider across the panels.
- **Why here:** The lesson and Reading card say that f′ = 0 breaks the linear rule and the sign of f decides. Three same-shaped panels show that f′ = 0 hides three different behaviours, which the sentence cannot show side by side.
- **Purposes:** regime-or-breakdown, multi-representation · **Build with:** graph data
- **Existing:** dePhaseLine uses only nondegenerate zeros.
- **Text equivalent:** At f′ = 0, y′ = −y^3 attracts slowly, y′ = y^3 repels, and y′ = y^2 attracts from below and repels from above.

#### M7-05 · Landscape U(x) paired with rate f(x)
**high** · effort M · interactive figure · both · section `de-equilibria-predict` · anchor **P1** (upgrade existing)
> A bead moves through thick oil in a bowl with two dents and a ridge between them.
- **Shows:** Two panels sharing the x axis from −2 to 2. Top: U(x) = −x^2/2 + x^4/4 as a bowl with dents at x = ±1 and a ridge at 0, with the bead drawn on it. Bottom: f(x) = x − x^3 (the existing dePhaseLine curve) with dots at −1, 0 and 1. Dashed vertical guides join the panels and the bead’s motion arrow matches the arrow below. Predict step: before nudging the bead at 0 by +0.01 or −0.01, choose where it ends.
- **Interaction:** Drag the start x0 and the tilt c; the bead on the landscape and the dot on the rate curve move together; reveal the settling path.
- **Why here:** The lesson begins from a potential and thick oil, but the only picture is the rate curve. A learner who pictures a ball in a bowl carries inertia into the scene. Seeing dx/dt = −U′ as the slope of the landscape ties the bead to the sign of f, answers the ridge-versus-dent question of the predict section and repairs the idea that resting alone means stable.
- **Purposes:** multi-representation, new-concept, misconception-repair, predict-then-reveal · **Build with:** figure-kit
- **Existing:** dePhaseLine shows f(x), the equilibria and the start, with no potential and no bead. This adds the landscape and keeps the existing controls.
- **Text equivalent:** The bead can rest at −1, 0 and 1; the slopes of f there are −2, +1 and −2, so the dents are stable and the ridge is not.
- **Verify first:** The tilt c adds c to the rate, which corresponds to tilting U by −c x; keep the sign consistent in the landscape.

#### M7-07 · Linear estimate against the full decay
**medium** · effort M · plot · textbook · section `linearise-at-equilibrium` · anchor **P2** (after)
> Logistic growth, y′ = r y (1 − y/K), has equilibria at 0 and K.
- **Shows:** Plot of the deviation K − y against t for r = 0.8 and K = 50, starting 1 below K: the full simulation solid, the linear estimate e^(−rt) dashed, with half-life marks 0.879 s and 0.866 s. A second pair for a start 25 below K shows the gap widening. Beside it the rate curve with its tangent line at y = K.
- **Interaction:** Slider for the starting deviation from 1 to 49; readout of the percentage difference in half-life.
- **Why here:** The text says the gap is 1.5 % and grows as the start moves away, but the learner cannot see where the tangent stops being a good stand-in for the curve.
- **Purposes:** regime-or-breakdown, graph-reading · **Build with:** figure-kit
- **Existing:** dePhaseLine prints slopes in its readout and does not draw a tangent or compare decay curves.
- **Text equivalent:** Starting 1 below K, the deviation halves in 0.879 s against 0.866 s from the linear estimate, and the difference grows with the start.

#### M7-08 · Where starts end up, and the bisection closing in
**medium** · effort S · plot · textbook · section `watershed` · anchor **P2** (after)
> The program finds the watershed two ways for c = 0.1.
- **Shows:** Final state against starting value x0 from −1.5 to 1.5 for c = 0.1: a step with shelves near −0.95 and 1.05 and the jump at x0 = −0.101. An optional strip below shows the bisection interval shrinking over 30 halvings onto the jump, and a marker shows the rate’s zero at the same place.
- **Interaction:** Drag the tilt c and the step moves; stepping through the bisection shows the interval closing.
- **Why here:** The text explains the bisection in words and the question asks why it finds the unstable point. A step plot of outcome against start makes the basin boundary visible.
- **Purposes:** graph-reading, mechanism · **Build with:** graph data
- **Existing:** dePhaseLine supports tilt and a start but shows one start at a time, not the whole outcome map.
- **Text equivalent:** With c = 0.1, starts below −0.101 end in the left well and starts above it end in the right well.

**Notes on existing visuals**

- *dePhaseLine* — It draws f(x) and dots, but no tangent lines and no landscape U(x), and the linearisation is told only in symbols. **Suggestion:** Draw a short tangent at the zero nearest the start with its slope printed, and consider the paired U(x) panel of spot 05.

<details><summary>Sections judged better without a new visual (3)</summary>

- `de-equilibria`: Covered by dePhaseLine and spot 05; a tangent line is suggested in the observations.
- `de-equilibria-model`: Short and covered by spots 05 and 07.
- `de-equilibria-problems`: A rate with one zero; the answer is a short calculation and a plot would only repeat it.

</details>

### `de-integrating-factor` — Solve a driven first-order equation with an integrating factor

3 spots (1 high)

#### M7-09 · The weighted past: e^(−(t−s)/τ) under the drive
**high** · effort M · interactive figure · both · anchor **L2** (beside)
> Read it as a memory: the voltage at time t is a sum over earlier times s
- **Shows:** Top: the drive V(s) from 0 to t, with a shaded weight band of height e^(−(t−s)/τ), highest at s = t and fading to the left, and the product drive times weight shaded. Bottom: the output v(t) with a marker at the chosen t. For the lesson’s ramp (a = 3 V/s, τ = 2 s) the weight is centred about τ before t, which makes the lag visible. The weight at s = t − τ is marked 1/e.
- **Interaction:** Sliders for t and τ and a choice of drive (ramp, sinusoid, step); the band and v(t) change together.
- **Why here:** The idea that the output is the drive averaged over a fading past carries the lag, the low-pass filtering and the later convolution lesson, but it is told only in words. The Python example computes the sum and draws nothing. The same picture serves the textbook model section (P2).
- **Purposes:** new-concept, multi-representation, notation-decoding · **Build with:** figure-kit
- **Existing:** deRcDrive shows drive and output with no kernel. This explains it and does not replace it.
- **Text equivalent:** The output at time t is the sum of earlier drive values weighted by e^(−age/τ), so with τ = 2 s the drive from 2 s ago has weight 0.37.

#### M7-10 · Low-pass response: amplitude and phase against ωτ
**medium** · effort M · plot · learn · anchor **L4** (after)
> For a sinusoid V = sin ωt the same recipe gives a steady output of amplitude
- **Shows:** Two stacked panels with ωτ on a log axis from 0.1 to 100: amplitude 1/√(1 + ω^2τ^2) falling from 1 toward 0.01, and phase arctan(ωτ) from 0 to 90 degrees. Markers at ωτ = 1 (0.707, 45 degrees) and at the problems section’s ripple ωτ = 6.28 (0.157).
- **Interaction:** Sliders for ω and τ move the marker along both curves with readout of amplitude and delay.
- **Why here:** The text gives two limits (ωτ much less than 1 and much greater than 1) but the middle and the corner at ωτ = 1 are only formulas. The problems section also asks for an amplitude factor that a marked curve answers.
- **Purposes:** graph-reading, summary-or-recap, scale-or-magnitude · **Build with:** figure-kit
- **Existing:** deRcDrive shows time traces for one ω at a time; the response curve is missing.
- **Text equivalent:** The amplitude falls from 1 at small ωτ to 0.707 at ωτ = 1 and 0.157 at ωτ = 6.28, with the delay rising toward a quarter period.
- **Verify first:** Check how a log axis reads at 390 px wide.

#### M7-11 · Colour-matched recipe for y′ + 2ty = 2t
**low** · effort S · annotated illustration · textbook · section `integrating-factor-recipe` · anchor **P2** (inside worked reasoning)
> Take y′ + 2t y = 2t with y(0) = 2.
- **Shows:** The recipe as a vertical chain with matched symbols: p = 2t, ∫p = t^2, μ = e^(t^2), (μy)′ = 2te^(t^2), μy = e^(t^2) + C, y = 1 + Ce^(−t^2), C = 1. A mini plot of y falling from 2 toward 1, with 1.0183 at t = 2.
- **Why here:** The chain has symbols that look alike (μ, p, ∫p, C). A matched layout helps the learner see which step is being done. The text is already short, so this stays low.
- **Purposes:** notation-decoding, worked-example-step · **Build with:** physics-art
- **Text equivalent:** The solution y = 1 + e^(−t^2) falls from 2 toward 1 and equals 1.0183 at t = 2.

**Notes on existing visuals**

- *deRcDrive* — The ramp has fixed slope 1 V/s, while the Learn lesson uses a = 3 V/s with τ = 2 s and the thermometer a = 0.5 °C/min with τ = 3 min, so the figure’s gap equals τ rather than aτ. **Suggestion:** Add a ramp-slope control and mark the horizontal shift τ as well as the vertical gap aτ.

<details><summary>Sections judged better without a new visual (4)</summary>

- `de-integrating-factor-predict`: The thermometer prediction is answered by deRcDrive in ramp-and-lag, and a setup picture would add little.
- `de-integrating-factor-model`: Spot 09 covers the weighted-past picture (its P2).
- `ramp-and-lag`: Covered by deRcDrive; see the observation about using the lesson’s a and τ.
- `de-integrating-factor-problems`: Spot 10 supplies the response curve for the ripple question.

</details>

### `de-uniqueness` — Know when a model has exactly one solution

5 spots (1 high)

#### M7-13 · Lipschitz as a cone: chords from the origin
**high** · effort M · annotated illustration · learn · anchor **L3** (after)
> What goes wrong is visible in the slope field.
- **Shows:** The graph of f(y) = 2√y beside f(y) = y^2 for comparison, y from 0 to 1. For each, chords from the origin to y = 1, 0.01, 0.0001 and 0.000001 with slopes labelled 2, 20, 200, 2000 for the square root. A wedge of slopes ±L drawn at the origin for a linear f shows a Lipschitz cone, and the square-root curve escapes every such wedge.
- **Interaction:** Drag the point y toward 0 on a log scale; the chord steepens and the ratio updates.
- **Why here:** The Lipschitz condition is the key idea of the lesson and is stated algebraically. The ratios 2, 20, 200, 2000 are a printed list. A chord picture gives the learner a geometric reason that no L works at 0.
- **Purposes:** geometry, notation-decoding, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** deBranching has a log-depth slider that prints the ratio only as a number and draws no graph of f.
- **Text equivalent:** The chord slope from the origin to (y, 2√y) is 2/√y, which is 2, 20, 200 and 2000 at y = 1, 0.01, 0.0001 and 0.000001, so no single L bounds it.

#### M7-12 · Empty at noon: what was in the bucket at 11:00?
**medium** · effort M · two-state predict/reveal · both · section `de-uniqueness-predict` · anchor **P1** (upgrade existing)
> Water drains from a bucket through a hole, and the depth obeys dh/dt = −k√h.
- **Shows:** Setup: a bucket drawn empty at 12:00 with a time axis and a question mark at 11:00. Reveal: the h(t) graph with the fan of curves (k/2)^2 (T − t)^2 for k = 0.4 m^(1/2)/s and T = 2, 3, 4 s as in the example, plus the resting curve, each reaching zero at a different time. The earlier column highlights a different depth on each curve.
- **Interaction:** The learner chooses a depth at 11:00, then reveals; a slider moves T.
- **Why here:** deBranching draws y′ = 2√\|y\| with time reversed, which asks the learner to undo the reversal. The lesson’s story is the bucket in real time. Drawing it in h and t keeps the story physical and the two-state form keeps the prediction honest.
- **Purposes:** predict-then-reveal, misconception-repair, real-world-anchor · **Build with:** two-state illustration
- **Existing:** deBranching covers the same mathematics in the reversed variable; this redraws it in the bucket’s own variables with a predict step first.
- **Text equivalent:** An empty bucket at noon is consistent with any earlier depth, because any emptying time T later than the earlier time gives a solution.

#### X-32 · Torricelli's 1643 efflux tank and Norton's dome profile
**low** · effort S · annotated illustration · textbook · section `de-uniqueness-predict` · anchor **margin** (beside)
> In 1643 Evangelista Torricelli showed that water leaves a small hole with the speed a
- **Shows:** Two paired physical schematics: (left) Torricelli's draining water cylinder showing jet speed sqrt(2gh) matching free fall from surface height h (and vanishing derivative-bound at h -> 0), and (right) the smooth-looking non-Lipschitz hilltop profile of Norton's dome (named in de-uniqueness-model P2) where a particle can spontaneously start sliding after an arbitrary wait.
- **Why here:** Non-uniqueness in ODEs often feels like pure mathematical pathology. Pairing Torricelli's draining tank (concrete physical origin of sqrt(h)) with Norton's dome makes clear why failure of the Lipschitz condition is a real modelling diagnostic.
- **Purposes:** historical-biographical, real-world-anchor, new-concept · **Build with:** new component
- **Existing:** deBranching plots abstract h(t) branching curves; it does not show the physical draining tank or Norton's dome profile.
- **Text equivalent:** Paired schematics of Torricelli's draining water tank (outflow speed proportional to sqrt(h)) and Norton's dome profile illustrating physical models where Lipschitz uniqueness fails at rest.
- **Verify first:** If incorporating a 17th-century engraving from Torricelli's Opera Geometrica (1644) instead of an original SVG, verify exact edition and public-domain scan licence.

#### M7-14 · Euler running toward t = 2
**medium** · effort M · plot · textbook · section `blow-up-in-finite-time` · anchor **P2** (after)
> The program steps the equation with three step sizes until y passes 1000
- **Shows:** Plot of y(t) from y(0) = 0.5: the exact 1/(2 − t) going vertical at t = 2 with a dashed asymptote, and three Euler walks (h = 0.01, 0.001, 0.0001) crossing y = 1000 at 2.07, 2.007 and about 2.0, with the y axis clipped.
- **Interaction:** Choose h; readout of the crossing time against 1.999.
- **Why here:** The text reports three times without showing why the walk overshoots the exact time or why no step can see the blow-up in advance. No existing figure covers blow-up.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** figure-kit
- **Text equivalent:** From y(0) = 0.5 the solution 1/(2 − t) reaches 1000 at 1.999, and Euler with h = 0.01, 0.001, 0.0001 reaches it at 2.07, 2.007 and 2.0.
- **Verify first:** Run the Python example to confirm the printed crossing times before quoting them.

#### M7-15 · Two leaks side by side
**low** · effort S · comparison · textbook · section `de-uniqueness-problems` · anchor **P1** (after)
> Container A obeys dh/dt = −0.3h. Container B obeys dh/dt = −0.3√h.
- **Shows:** Two panels from h = 4 cm: A as 4e^(−0.3t), never reaching 0, and B as a parabola reaching 0 at 13.3 min and flat afterwards. A faint fan of earlier parabolas appears for B and none for A.
- **Why here:** The questions ask which empties and whether the past is unique. The pairing answers both. Low because it is a practice section and earlier figures cover B.
- **Purposes:** misconception-repair, graph-reading · **Build with:** graph data
- **Text equivalent:** Container A decays and never empties; container B empties at 13.3 minutes and its earlier history is not determined.

**Notes on existing visuals**

- *deBranching* — It plots y′ = 2√\|y\| forward, but the lesson’s story is the bucket run backward in time. **Suggestion:** Add a bucket-variable view (h against t) as in spot 12, or relabel the axes.

<details><summary>Sections judged better without a new visual (2)</summary>

- `de-uniqueness-model`: Spot 13 covers the Lipschitz condition and deBranching covers the worked example.
- `non-unique-solutions`: Has deBranching; see the observation about the reversed time axis and spot 12.

</details>

### `de-euler-rk4` — Compare Euler, midpoint and Runge–Kutta, and see when a step is too big

4 spots (1 high)

#### M7-16 · Anatomy of one step: k1, k2, k3, k4
**medium** · effort M · annotated illustration · learn · anchor **L1** (after)
> Following the slope field with steps of length h gives Euler’s method
- **Shows:** One step of length h on y′ = −y from y = 1 over a faint slope field. Euler: the tangent k1 across the step. Midpoint: k1 to the middle, then the slope there used for the whole step. RK4: four sampled slopes (k1 at the start, k2 and k3 at the middle, k4 at the end) and the weighted average (k1 + 2k2 + 2k3 + k4)/6 as the bold step, next to the exact e^(−h).
- **Interaction:** Step through the three methods; a slider for h; readout of each k and the end values.
- **Why here:** The text lists four slopes with different guesses in a single sentence, and the existing figure shows only the final dots. Seeing where each slope is taken explains the weights 1, 2, 2, 1.
- **Purposes:** mechanism, notation-decoding, geometry · **Build with:** figure-kit
- **Existing:** deStepMethods shows results over 2 s, never how a single step is built.
- **Text equivalent:** One RK4 step samples four slopes and combines them as (k1 + 2k2 + 2k3 + k4)/6.

#### M7-19 · Three step sizes on y′ = −50y
**low** · effort S · two-state predict/reveal · textbook · section `de-euler-rk4-predict` · anchor **P2** (before)
> The student halves the step to 0.025 s, and the values now alternate in sign but shrink.
- **Shows:** Setup: three empty panels labelled h = 0.05, 0.025 and 0.0125 s over 0 to 0.5 s with the true decay faintly drawn. Reveal: the Euler dots in each with factors −1.5, −0.25 and 0.375 (1 − λh with λ = 50).
- **Interaction:** The learner sketches or chooses growth, alternating or smooth for each step size, then reveals.
- **Why here:** The text states the outcomes as a puzzle. A setup then reveal gives a commitment and moves the sign of 1 − λh to the foreground. It overlaps in content with the stability graph, so it stays low and the stability graph is the main piece.
- **Purposes:** predict-then-reveal, misconception-repair · **Build with:** two-state illustration
- **Existing:** deStepMethods cannot reach these cases: its λ is capped at 30 and its steps cover 2 s.
- **Text equivalent:** With λ = 50 Euler multiplies by −1.5, −0.25 and 0.375 for h = 0.05, 0.025 and 0.0125 s: growing and alternating, shrinking and alternating, then smooth decay.
- **Verify first:** Factors are 1 − λh; recompute before building. The packet’s 1, −1.5, 2.25 for h = 0.05 is consistent with −1.5.

#### M7-17 · Error against step: slopes 1, 2 and 4 on log-log axes
**medium** · effort M · plot · textbook · section `order-of-a-method` · anchor **P1** (after)
> For a method of order p the error at a fixed time is proportional to hᵖ.
- **Shows:** Log-log plot of error at t = 2 against h for y′ = 1 − y^2, three straight lines for Euler, midpoint and RK4 with slope triangles 1, 2 and 4. A toggle swaps the horizontal axis to the number of evaluations, showing the Learn lesson’s 4096 against 32 for an error below 10^-4 on y′ = −y.
- **Interaction:** Choose methods and step counts; points and fitted slope update; toggle the axis.
- **Why here:** The idea that order is the slope on a log-log plot is the core of the test, yet the text offers only ratios 2, 4 and 16. The cost comparison in the Learn lesson is also only a number.
- **Purposes:** graph-reading, multi-representation · **Build with:** figure-kit
- **Existing:** deStepMethods shows the ratio as text and plots y(t), not error against h.
- **Text equivalent:** On log-log axes the error is a straight line of slope 1 for Euler, 2 for midpoint and 4 for RK4, so doubling the steps divides the error by about 2, 4 and 16.

#### M7-18 · Where \|R(z)\| crosses 1
**high** · effort M · interactive figure · textbook · section `stability-limit` · anchor **P1** (after)
> For y′ = −λy each method multiplies y by a fixed number R(z) per step
- **Shows:** R(z) for Euler, midpoint and RK4 against z = λh from 0 to 3, with lines at +1 and −1 and a shaded band for \|R\| < 1. Crossings marked at 2, 2 and about 2.79, and the alternating-sign zone 1 < z < 2 for Euler marked. The predict section’s case y′ = −50y is marked on the Euler line at h = 0.05, 0.025 and 0.0125 (z = 2.5, 1.25, 0.625), matching factors −1.5, −0.25 and 0.375. A strip of dots below shows the resulting y values.
- **Interaction:** Sliders for λ and h move a point along the three curves.
- **Why here:** The section is about a number you can only see as a graph: where a polynomial crosses 1. The three behaviours of the predict section (growing, alternating, smooth) are three zones on one curve, which links the first section to this one.
- **Purposes:** graph-reading, interactive-exploration, multi-representation · **Build with:** figure-kit
- **Existing:** deStepMethods shows dots for one method and one λ with no R(z) curve, and its λ stops at 30.
- **Text equivalent:** Euler is stable for λh < 2 and alternates in sign for 1 < λh < 2; RK4 is stable up to about 2.79.

**Notes on existing visuals**

- *deStepMethods* — λ is limited to 30 over a 2 s window, so the predict section’s λ = 50 case cannot be reproduced, and the order is not shown as a slope. **Suggestion:** Extend λ or add a preset, and link to the figures of spots 17 and 18.

<details><summary>Sections judged better without a new visual (2)</summary>

- `de-euler-rk4-model`: Spots 16 to 18 cover it.
- `de-euler-rk4-problems`: Short numerical questions; a figure would only repeat the arithmetic.

</details>

## Second-order differential equations

### `de-char-eq` — Solve a second-order linear equation with the characteristic equation

4 spots (2 high)

#### M8-04 · The cart in oil: setup with signs
**low** · effort S · annotated illustration · learn · anchor **L1** (before)
> A 1 kg cart is held by a spring of stiffness 2 N/m inside a tank of oil
- **Shows:** A side view of a 1 kg cart on a rail with a spring (2 N/m) to a wall and a tank of oil around it. The origin is marked at the centre with x positive to the right and the cart released from x = 1 m. Two force arrows at an example position: spring force −2x, oil force −3x′, which opposes the velocity. A label says 'x″ + 3x′ + 2x = 0, m = 1'. An optional faint ghost of the three candidate paths (creep, overshoot, hump) appears only after the learner answers.
- **Why here:** L1 turns Newton's second law into x″ + 3x′ + 2x = 0 in one sentence. A picture with the force arrows and the sign convention shows where each term comes from, and it prepares the question 'how does the cart come back?'. The ghost curves can be left out so as not to spoil the prediction.
- **Purposes:** new-concept, real-world-anchor · **Build with:** physics-art
- **Existing:** None. The physics-art primitives include carts, springs and contact insets that can be reused.
- **Text equivalent:** A 1 kg cart on a spring of 2 N/m in oil, released at x = 1 m, with a spring force −2x and an oil drag force −3x′.
- **Verify first:** Check whether physics-art has a damper or fluid primitive. If not, a simple shaded tank is enough.

#### M8-01 · Eigen-directions in the (x, v) plane
**high** · effort M · interactive figure · learn · anchor **L4** (after)
> A matrix view gives the same answer. Write the state as the pair (x, v)
- **Shows:** The (x, v) plane for x″ + 3x′ + 2x = 0. Two straight lines through the origin along the eigenvectors (1, −1) and (1, −2), labelled r = −1 and r = −2. The start (1, 0) is drawn as an arrow and split into A(1, −1) + B(1, −2) with A = 2 and B = −1, as a parallelogram. The solution trajectory curves in from (1, 0) and is pulled toward the slow line r = −1. A second state plots the repeated root b = 2√k, where the two lines collapse into one and the second direction is missing.
- **Interaction:** Drag the start point, or choose b with k = 2. The coordinates A and B update, and the lines merge as b² → 4k. A toggle shows the matching x(t) curve in a small side plot.
- **Why here:** L4 asks the learner to see M = [[0, 1], [−2, −3]] and its eigenvectors (1, r) as directions. Written as a list of numbers they stay symbolic. The picture makes 'A and B are the coordinates of the start in the eigenbasis' visible, and it explains why a repeated root has only one direction and needs t e^(rt). It is also the first state-plane picture of this strand, so it can be reused later.
- **Purposes:** geometry, multi-representation, notation-decoding · **Build with:** figure-kit
- **Existing:** deCharRoots draws x(t) and the two building blocks against time, not the (x, v) plane or the eigen-directions. This figure shows the same A and B in a different representation.
- **Text equivalent:** In the (x, v) plane the start (1, 0) equals 2 times the direction (1, −1) minus 1 times the direction (1, −2), and the motion decays toward the origin along the slower direction.
- **Verify first:** Check that the trajectory is tangent to the r = −1 line at late times, and that the merged case (b = 2√k) still draws something readable, since one direction is missing.

#### M8-03 · The characteristic polynomial as a curve in r
**medium** · effort M · interactive figure · textbook · section `de-char-eq-model` · anchor **P1** (beside)
> Putting x = e^(rt) into x″ + bx′ + kx = 0 gives (r² + br + k)e^(rt) = 0
- **Shows:** Left, the curve p(r) = r² + 3r + 2 against r, with a marker at a trial r that the learner places. The lesson's roots −1 and −2 are where it crosses zero, and the trial values −2 and −3 from the predict section are marked. Right, three bars at t = 0 for the terms r²e^(rt), 3r e^(rt) and 2e^(rt), which sum to p(r)e^(rt). They cancel at r = −2 (4, −6, 2) and not at r = −3 (9, −9, 2, sum 2).
- **Interaction:** Drag the trial exponent r. The three term bars and their sum update. Presets switch b and k to a case with a positive discriminant, a double root and a negative discriminant. The negative case shows the curve never touches zero, which previews the next lessons.
- **Why here:** The predict section asks 'how could you find the exponent that works', and the model section answers that the exponent is a root of a polynomial. The curve is the picture of that quadratic. It connects 'three terms must cancel at every instant' to 'p(r) = 0', and shows why two roots exist and what the root count depends on.
- **Purposes:** multi-representation, graph-reading, predict-then-reveal · **Build with:** figure-kit
- **Existing:** None. The figure-kit figure is placed on the later section and shows the solutions, not the polynomial.
- **Text equivalent:** At r = −2 the three terms are 4, −6 and 2 and sum to 0, and at r = −3 they are 9, −9 and 2 and sum to 2.
- **Verify first:** Check that the bar values use the same 4, −6, 2 that P1 quotes for x = e^(−2t). Gate the curve behind a prediction if the predict section is to stay open.

#### M8-02 · Two roots merging into t e^(rt)
**high** · effort M · interactive figure · textbook · section `repeated-roots` · anchor **P1** (after)
> For x″ + 4x′ + 4x = 0 the characteristic equation has the double root −2
- **Shows:** Plot of x(t) for t from 0 to 3 with x(0) = 1 and x′(0) = 0, comparing the two-root solution with roots −2 ± ε to the repeated-root solution (1 + 2t)e^(−2t), drawn as a thick reference curve. Beside it are the two building blocks A e^((−2+ε)t) and B e^((−2−ε)t), whose coefficient A = 1/ε + ½ appears as a number (2.5, 20.5, 200.5 for ε = 0.5, 0.05, 0.005). The two blocks grow large and opposite and nearly cancel, and the sum settles onto the reference curve. A readout shows x(1), which tends to 0.406006.
- **Interaction:** A slider or select for ε over 0.5, 0.05, 0.005, plus a continuous slider. The blocks and coefficients update while the sum approaches the reference curve.
- **Why here:** P1 states in words that 'the combination with large opposite coefficients is a difference quotient of e^(rt) in r'. That is the hardest sentence in the lesson, and P2 only gives three numbers. Watching two huge curves cancel into a small one turns the limit into something seen. It explains where the t comes from, not just that it exists.
- **Purposes:** mechanism, interactive-exploration, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** deCharRoots shows the repeated root only as the final state (e^(rt) and t e^(rt)). It does not show the merging limit.
- **Text equivalent:** As ε falls from 0.5 to 0.005 the coefficient A rises from 2.5 to 200.5, the two blocks cancel almost exactly, and x(1) approaches 0.406006, the repeated-root value.
- **Verify first:** Very small ε loses precision in floating point, so keep ε at 0.005 or above, or the plotted cancellation will turn noisy.

**Notes on existing visuals**

- *deCharRoots* — The figure is placed on the Learn block and on two-roots-and-a-start. The textbook's other sections (model, repeated-roots) have no figure, yet repeated-roots is where the figure's repeated-root case matters most. It also does not mark the hump maximum that the section quotes. **Suggestion:** Add it also to repeated-roots (places.parts), or replace it there with the merge figure M8-02. Mark the maximum at t = 0.549 s and 0.3849 m for the x(0) = 0, x′(0) = 2 preset.

<details><summary>Sections judged better without a new visual (3)</summary>

- `two-roots-and-a-start`: deCharRoots is already placed here and shows both building blocks and the sum. A drawn marker for the hump maximum (0.549 s, 0.3849 m) would be an upgrade, listed under existing visuals.
- `de-char-eq-problems`: Short problems with a written answer. A figure would give away the answers the learner has to compute.
- `de-char-eq-predict`: Covered by M8-03 (the polynomial curve) and M8-04 for the physical setup. A third visual would be clutter.

</details>

### `de-damping` — Classify damping: overdamped, critical and underdamped

6 spots (1 high)

#### X-22 · Cutaway schematic of an automotive shock absorber / hydraulic door closer
**medium** · effort S · real-world photo or schematic · both · anchor **L1** (after)
> A door closer, a car shock absorber and a galvanometer needle are all a mass
- **Shows:** Clean cutaway schematic of a coil-over shock absorber (spring k surrounding a hydraulic piston forcing oil through an orifice valve c), mapped directly onto the terms of x'' + 2*gamma*x' + omega0^2*x = 0, with three small side-by-side road-bump return icons (worn damper = underdamped bounce, tuned = critical/near-critical, seized/thick oil = overdamped creep).
- **Why here:** L1 opens with a door closer and car shock absorber, and de-matrix-exp L1 returns to the critically damped door closer. A crisp cutaway shows physically why the damper resists velocity (-c*x') while the spring resists displacement (-k*x).
- **Purposes:** real-world-anchor, mechanism, multi-representation · **Build with:** new component
- **Existing:** deDampingCases plots mathematical x(t) curves but does not show the physical spring-and-oil-piston mechanism.
- **Text equivalent:** Cutaway schematic of a coil-over hydraulic shock absorber showing the coil spring (stiffness k) and oil-filled piston orifice (velocity damping c), mapped to underdamped, critical and overdamped responses.
- **Verify first:** Build as original clean offline SVG cutaway; no external photo licence needed.

#### M8-05 · Root locus as damping grows
**high** · effort M · interactive figure · both · anchor **L2** (beside)
> The characteristic equation r² + 2γr + ω₀² = 0 has the roots r = −γ ± √(γ² − ω₀²)
- **Shows:** The complex r-plane with ω₀ = 3 s⁻¹. For γ < ω₀ the two roots −γ ± iω_d sit on a circle of radius ω₀ (its radius is ω₀, since \|r\|² = γ² + ω_d² = ω₀²). At γ = ω₀ they meet at −3 on the real axis, and for γ > ω₀ they split along the real axis, one toward 0 (the slow root) and one toward −∞. Shaded regions are labelled underdamped, critical and overdamped. A small x(t) trace beside it follows the chosen γ. Ticks mark the six dampings from L4 (γ = 2.4, 3, 4.5, 9 and the two others).
- **Interaction:** Drag γ along the locus. The roots, ω_d, Q = ω₀/(2γ) and the case name update, together with the small x(t) trace.
- **Why here:** L2 gives the three cases in algebra, and L3 and L4 build on the roots. This one picture shows where the roots are: moving inward on a circle, colliding, then splitting. It makes 'the slow root drags the tail' in L4 visible and shows why Q = ½ is the dividing line. It is also the decision map the lesson ends on.
- **Purposes:** geometry, multi-representation, interactive-exploration, summary-or-recap · **Build with:** figure-kit
- **Existing:** deDampingCases shows only the time response, not the roots. They complement each other, and the two should share the damping control.
- **Text equivalent:** With ω₀ = 3, the roots lie on a circle of radius 3 until γ = 3, where they meet at −3, and for larger γ they separate along the real axis with the slow one tending to 0.
- **Verify first:** Pick the displayed ω₀ so that the circle and the real-axis scale fit on 390 px width, since γ = 9 gives a slow root near −0.5 and a fast root near −17.

#### M8-06 · Settling time against damping, and the band
**medium** · effort M · interactive figure · learn · anchor **L4** (after)
> The program tabulates, for ω₀ = 3 s⁻¹ and six dampings, the case and the last time
- **Shows:** A plot of settling time into the ±2% band against γ (or ζ = γ/ω₀) for ω₀ = 3. It has a sawtooth-like valley below critical, with marked points at γ = 2.4 (1.251 s), 3 (1.944 s), 4.5 (3.551 s) and 9 (7.658 s). A vertical line marks critical damping, and a second marker shows the minimum, which lies just below it. As the band narrows, the minimum moves toward ζ = 1.
- **Interaction:** A slider for the band tolerance (for example 20%, 5%, 2%, 0.5%). The curve and the position of the best damping update, with a readout of the best γ and the settling time.
- **Why here:** L4 claims that a damping slightly below critical wins, and that 'the best damping creeps up toward critical as the band narrows'. Both claims are about a curve that the learner never sees. A table of six points hides the valley and the trend. The picture also corrects the common belief that critical is always optimal.
- **Purposes:** graph-reading, regime-or-breakdown, interactive-exploration · **Build with:** figure-kit
- **Existing:** deDampingCases draws the response and the ±2% band for one ζ at a time. It does not compare settling time across ζ or vary the band.
- **Text equivalent:** For ω₀ = 3 the 2% settling time is 1.251 s at γ = 2.4, 1.944 s at γ = 3, 3.551 s at 4.5 and 7.658 s at 9, so the best damping is just below critical.
- **Verify first:** The settling-time curve is not smooth below critical because the last exit from the band jumps between peaks. Check that the plot handles that discontinuity honestly rather than smoothing it.

#### M8-09 · Door at three damper settings: setup then reveal
**low** · effort S · two-state predict/reveal · textbook · section `de-damping-predict` · anchor **P1** (before)
> A spring-loaded door with a damper on its hinge is pushed open and released.
- **Shows:** State 1 shows a top view of a door with a hinge spring and a damper, pushed open, with three damper dials labelled weak, medium and strong. State 2, after the learner chooses, shows the door angle against time for each setting, with the closed line at 0. The weak one crosses and rings, the strong one creeps, and the middle one closes quickly without crossing.
- **Why here:** This section has no visual and asks for a prediction. P1 names three behaviours that a learner can picture only if they have seen such a door. A concrete setup commits the learner before the reveal. It also anchors the later lesson language (ω₀ = 3 s⁻¹, γ).
- **Purposes:** predict-then-reveal, real-world-anchor · **Build with:** two-state illustration
- **Existing:** deDampingCases covers the curves, but in the later section, and it starts from abstract ζ. This is the physical front door to it, so keep the reveal small.
- **Text equivalent:** A door with a hinge spring and damper: with weak damping it swings through closed several times, with strong damping it creeps shut, and in between it closes without rebound.
- **Verify first:** Do not draw numbers that conflict with ω₀ = 3 s⁻¹ in the later sections, or give the damper settings in γ.

#### M8-08 · Peaks above 5% for chosen Q
**medium** · effort M · interactive figure · textbook · section `settling-and-ringing` · anchor **P1** (upgrade existing)
> How many visible oscillations does an underdamped system make? Each period the peak shrinks by e^(−γT_d)
- **Shows:** An extension of the existing deDampingCases figure, or a second mode of it. The ringing curve for ω₀ = 3 and the chosen Q (1, 2, 5, 20) with a horizontal ±5% line, numbered peaks above it, and a readout of the count (0, 1, 4, 19) next to ln 20/(γT_d) (0.83, 1.85, 4.74, 19.07) and 0.95 Q.
- **Interaction:** A Q selector (or a log-scale slider) updates the counted peaks and the readout. The user predicts first the count for Q = 5.
- **Why here:** The section's whole argument is a count of peaks, which is a picture task, and the text only offers a table. The existing figure draws a ±2% band but is in terms of ζ, so it does not connect Q to the number of rings. Counting peaks above a line gives the 0.95 Q rule a concrete meaning.
- **Purposes:** graph-reading, multi-representation, interactive-exploration · **Build with:** figure-kit
- **Existing:** deDampingCases is placed on this section, but its band is ±2%, its control is ζ not Q, and it does not number peaks. This is an upgrade of that figure, not a new one.
- **Text equivalent:** With ω₀ = 3, Q = 1, 2, 5 and 20 give 0, 1, 4 and 19 peaks above 5%.
- **Verify first:** Q = 1 has ln 20/(γT_d) = 0.83 and zero counted peaks, so decide how the figure labels the first peak (the table counts those after the first period).

#### M8-07 · Reading a ringing trace
**medium** · effort S · annotated illustration · both · section `log-decrement-to-q` · anchor **P1** (before)
> A torsion pendulum is photographed: two successive peaks of 0.8 and 0.5 rad lie 0.5 s apart.
- **Shows:** A decaying oscillation trace for the torsion pendulum with two successive peaks at 0.8 rad and 0.5 rad, a gap T_d = 0.5 s between them, and dashed envelope e^(−γt) through the peaks. Marked on it are the ratio 0.8/0.5, δ = ln(0.8/0.5) = 0.47, γ = δ/T_d = 0.94 s⁻¹, ω_d = 2π/T_d = 12.566 rad/s, then ω₀ = 12.6015 and Q = 6.703. Each symbol is attached to the part of the trace it is measured from. For the Learn lesson, the same drawing with a generic peak ratio e^(−γT_d) illustrates L3.
- **Why here:** The section is an inversion: from a trace to γ, ω₀ and Q. The text describes the photo but the learner has no trace to read, and 'successive peaks', 'period' and 'envelope' are all visual. An annotated trace anchors each number, and the same figure serves L3's 'peaks shrink by e^(−γT_d)'.
- **Purposes:** worked-example-step, graph-reading, notation-decoding, real-world-anchor · **Build with:** graph data
- **Existing:** deDampingCases draws a ringing curve with envelope but without measured peaks or a period, and it is not on this section.
- **Text equivalent:** Two successive peaks of 0.8 and 0.5 rad are 0.5 s apart, which gives δ = 0.47, γ = 0.94 s⁻¹, ω_d = 12.566 rad/s and Q = 6.703.
- **Verify first:** Check that the drawn trace is consistent with the stated numbers: ω_d = 12.566 rad/s and a period of exactly 0.5 s.

**Notes on existing visuals**

- *deDampingCases* — It is controlled by ζ = γ/ω₀ and draws a ±2% band. The lesson text talks about γ, ω₀, Q and the 5% peak count, so the figure's control and band do not match the text's variables. **Suggestion:** Show γ, ω_d and Q in the readout next to ζ, and offer the band as a control (see M8-06 and M8-08).

<details><summary>Sections judged better without a new visual (2)</summary>

- `de-damping-model`: The root locus of M8-05 and the existing deDampingCases do the job. The worked example (ω₀ = 5, γ = 3) is a short substitution.
- `de-damping-problems`: Computation problems whose answers depend on a number the learner finds. M8-07 already covers the trace-reading skill.

</details>

### `de-complex-exp` — Solve oscillations with complex exponentials

6 spots (1 high)

#### M8-14 · x, x′ and x″ as turned arrows
**low** · effort S · small multiples · learn · anchor **L3** (after)
> Differentiation becomes multiplication: d/dt e^(iωt) = iω e^(iωt), so the derivative
- **Shows:** Three small complex-plane panels for Ĉ = 3 − 4i at ω = 2: the arrow for x (length 5), the arrow for x′ (length 10, turned a quarter turn forward) and the arrow for x″ (length 20, turned half a turn, so x″ = −4x). Each shows the shadow on the horizontal axis next to it.
- **Why here:** 'A quarter turn and a factor ω' is exactly what an arrow picture says, and the figure shows why x″ = −ω²x without algebra. It is a small, static picture and does not repeat anything that exists.
- **Purposes:** geometry, notation-decoding · **Build with:** two-state illustration
- **Existing:** dePhasorSum has arrows but no derivative. M8-10 already shows the base arrow, so this should be merged into it as a toggle if only one of them is built.
- **Text equivalent:** For 3 − 4i at ω = 2 the arrows for x, x′ and x″ have lengths 5, 10 and 20 and are turned by 0°, 90° and 180°.
- **Verify first:** Confirm with the problems section, where the amplitude of x″ for 3 cos 2t − 4 sin 2t is 20.

#### M8-12 · The oscillator state turning on a circle
**medium** · effort M · animation · learn · anchor **L4** (after)
> The linear-algebra reason is that the oscillator x″ = −ω²x moves the state (x, v/ω)
- **Shows:** The (x, v/ω) plane with a point turning clockwise on a circle at rate ω, drawn next to x(t) and v(t)/ω as shadows. The complex coordinate z = x − iv/ω is read off as the same point on the complex plane, and z′ = iωz is shown as a tangent arrow. The eigenvectors (1, ±i) are named in a caption rather than drawn, since they are complex. The static fallback shows a quarter-period stepped sequence.
- **Interaction:** A play/step control and a ω selector. The reduced-motion version steps by quarter periods.
- **Why here:** L4 connects the matrix, the eigenvalues ±iω and the rotating coordinate z. 'Complex numbers appear because they are the eigencoordinates of a rotation' needs a rotation to look at. The same picture links this lesson to the x-v phase plane of M8-01 and to the later oscillator lessons.
- **Purposes:** geometry, transfer-bridge, mechanism · **Build with:** figure-kit
- **Existing:** dePhasorSum shows arrows in the complex plane but not the (x, v/ω) state. The state-plane component of M8-01 can be shared.
- **Text equivalent:** The point (x, v/ω) turns once around a circle every 2π/ω seconds, and z = x − iv/ω turns at the same rate.
- **Verify first:** Check the sign convention. With z = x − iv/ω and z′ = iωz, the point moves counter-clockwise in the (x, −v/ω) plane, which is clockwise in (x, v/ω), so the figure must say which plane it draws.

#### M8-10 · One turning arrow and its shadow, with the a − ib sign
**high** · effort M · interactive figure · both · section `de-complex-exp-model` · anchor **P1** (beside)
> A sinusoid a cos ωt + b sin ωt is the horizontal shadow of an arrow of length
- **Shows:** The complex plane with a single arrow Ĉ = a − ib (a = 3, b = 4 from L1, so Ĉ = 3 − 4i, length 5, angle −0.9273 rad). The arrow turns by e^(iωt) with ω = 2. Its horizontal shadow is traced as a time plot on the right: 3 cos 2t + 4 sin 2t, with amplitude 5 and the peak time marked at t = 0.4636 s (the phase). At t = 0 the shadow equals a = 3, and at the quarter turn it equals b = 4. A toggle shows the tempting but wrong arrow a + ib (angle +0.9273), whose shadow is a cos − b sin, to explain the minus sign.
- **Interaction:** Sliders for a, b and the time ωt, a play/step control for the turning arrow (static stepped fallback), and the toggle for the wrong sign.
- **Why here:** L1 and L2 set up the idea that 'one idea turns this into arithmetic', but the a − ib convention is the most common stumbling block, and learners meet it in the text alone. A single arrow with its shadow is the figure that makes 'sinusoid = shadow of a turning arrow' concrete before sums of arrows. It also leads the way for the later forced-oscillator lessons.
- **Purposes:** new-concept, geometry, notation-decoding, multi-representation · **Build with:** figure-kit
- **Existing:** dePhasorSum adds two arrows and shows the sum, with the sinusoids drawn as phase-shifted cosines. It does not show the cos/sin pair or the a − ib sign, and there is no figure on this model section. Consider one shared component with a single-arrow mode.
- **Text equivalent:** The arrow 3 − 4i of length 5 turns at 2 rad/s, and its horizontal shadow is 3 cos 2t + 4 sin 2t, which equals 3 at t = 0 and has its first peak of 5 at t = 0.4636 s.
- **Verify first:** Check the peak time: for amplitude 5 and phase −0.9273 the first positive peak is at t = 0.9273/2 = 0.4636 s.

#### M8-15 · Three equal arrows 120° apart
**low** · effort S · static diagram · textbook · section `de-complex-exp-model` · anchor **worked** (inside worked reasoning)
> Add 2 cos ωt and 2 cos(ωt + 2π/3) as one cosine.
- **Shows:** Two arrows of length 2 at 0 and 120°, placed head to tail. Their sum 1 + i√3 has length 2 and angle 60°, so the triangle is equilateral. A faint third arrow at 240° shows that all three sum to zero.
- **Why here:** The worked line says 'two equal sinusoids 120° apart give one of the same size', which is a fact that an equilateral triangle shows at once. It is small and cheap, but the lesson would not be harder without it.
- **Purposes:** worked-example-step, geometry · **Build with:** two-state illustration
- **Existing:** dePhasorSum can show this at its angle slider, but the figure is not on this section, and 120° (2.094 rad) is not a slider step.
- **Text equivalent:** Arrows 2 and 2e^(2πi/3) sum to 1 + i√3, which has length 2 and angle π/3.

#### M8-11 · atan versus atan2 for −7 − 24i
**medium** · effort S · comparison · textbook · section `amplitude-and-phase` · anchor **P1** (after)
> For x = −7 cos 3t + 24 sin 3t the complex amplitude is Ĉ = a − ib = −7 − 24i.
- **Shows:** Two panels. Left, the complex plane with Ĉ = −7 − 24i in the third quadrant, the right angle −1.8546 rad measured from the positive real axis, and the plain-arctangent angle 1.2870 pointing at the opposite quadrant (a reflection through the origin, which is Ĉ's mirror −Ĉ). Right, the waveform −7 cos 3t + 24 sin 3t against 25 cos(3t − 1.8546) (matches) and 25 cos(3t + 1.2870) (visibly flipped in sign), at the t = 0 value −7 versus +7.
- **Interaction:** A toggle to switch between atan and atan2, with a readout of the signal at t = 0, 0.3 and 0.9.
- **Why here:** P1 says the wrong quadrant 'would give a different wave' but the learner has to take this on trust. The figure shows the failure mode in one glance: the wrong angle gives −x, a wave exactly upside down. The first two numbers of the check (−7 at t = 0) make that concrete.
- **Purposes:** misconception-repair, geometry · **Build with:** two-state illustration
- **Existing:** dePhasorSum has a plane view but no quadrant example. It does not show a wrong phase.
- **Text equivalent:** The angle of −7 − 24i is −1.8546 rad in the third quadrant, and using atan(24/7) = 1.2870 instead flips the whole wave, giving +7 instead of −7 at t = 0.
- **Verify first:** Check that the arctangent result flips the sign of the whole wave (the angles differ by π: 1.2870 − (−1.8546) = 3.1416).

#### M8-13 · p(iω) traced as the drive frequency sweeps
**medium** · effort M · interactive figure · textbook · section `derivative-as-multiplication` · anchor **P2** (after)
> For ω = 2, γ = 0.5 and ω₀ = 3 the program computes p(2i) = 5 + 2i
- **Shows:** The complex plane showing p(iω) = ω₀² − ω² + 2iγω for ω₀ = 3 and γ = 0.5. As ω sweeps from 0 to 5, the point traces a curve from 9 (on the real axis) up and left. At ω = 2 it sits at 5 + 2i with length 5.38516, split into a real part ω₀² − ω² = 5 and an imaginary part 2γω = 2. At ω = ω₀ it is purely imaginary, 2iγω₀ = 3i, with its angle at 90°. A second small panel shows the phase of 1/p, the lag of the response, from 0 to 180°.
- **Interaction:** A slider for ω and a select for γ. The marker moves along the locus, and the readouts for the real part, imaginary part, length and lag update.
- **Why here:** The section turns an operator into a polynomial, and the text then says 'the forced response is the complex amplitude of the force divided by this number'. That division is where the resonance peak and the phase lag come from, and a locus of p shows why: the point comes closest to the origin near ω₀. It prepares the forced-oscillator lessons and answers the first question in the problems.
- **Purposes:** multi-representation, geometry, transfer-bridge, interactive-exploration · **Build with:** figure-kit
- **Existing:** deResonanceCurves in the later lesson shows amplitude and phase against ω. This is the complex-plane view that generates those curves, so the lessons can link to one another.
- **Text equivalent:** At ω = 2, γ = 0.5 and ω₀ = 3 the number p(iω) is 5 + 2i, of length 5.38516, and at ω = ω₀ it is purely imaginary, 3i.
- **Verify first:** Keep the figure consistent with the later resonance figure, which has its own γ options (check resonanceGammas in math-figures-physics-de2.mjs).

**Notes on existing visuals**

- *dePhasorSum* — The figure is placed only on the Learn block and on amplitude-and-phase. The textbook's model section, which introduces the turning arrow, has none, and the defaults (3, 2, 1.2) match the Learn L3 example (\|3 + 2e^(1.2i)\| = 4.165) well. The figure describes phase-shifted cosines, while the lesson's main input is a cos + b sin. **Suggestion:** Add the model section to its places, or make a one-arrow mode (M8-10). Offer the angle 2π/3 as a preset for the worked example.

<details><summary>Sections judged better without a new visual (2)</summary>

- `de-complex-exp-predict`: The prediction (3 cos ωt against 3 cos(ωt + π)) is a thought experiment that dePhasorSum already supports on the Learn side. Adding a figure here would reveal the answer.
- `de-complex-exp-problems`: Problems on adding sources; M8-10 and M8-15 cover the arrow picture.

</details>

### `de-forced` — Solve a forced oscillator: transient plus steady state

4 spots (1 high)

#### M9-01 · The denominator as an arrow: amplitude is 1/length, lag is its angle
**high** · effort M · interactive figure · both · anchor **L2** (after)
> Take the steady motion as the real part of Ĉe^(iωt). Differentiation multiplies by iω,
- **Shows:** Left: the complex plane with the denominator D = ω₀² − ω² + 2iγω drawn as an arrow from the origin (real part ω₀² − ω², imaginary part 2γω), with its angle labelled δ and its length labelled \|D\|. Right: the drive F cos ωt and the steady x(t) = \|Ĉ\| cos(ωt − δ) as two aligned traces, with the horizontal gap between their peaks marked as the lag δ/ω. Starts at the lesson's own γ = 0.25, ω₀ = 2, ω = 1.5, so the arrow ends at (1.75, 0.75), \|Ĉ\| = 0.52523 and δ = 0.40489 rad. The sweep of ω from 0 to large values drags the arrow tip from the right half-plane across the imaginary axis (ω = ω₀, δ = 90°) into the left half-plane (δ → 180°), with a ghost arrow for the plain arctangent so the quadrant failure is visible.
- **Interaction:** Slider for ω (0.25 to 4 rad/s) and a choice for γ. Arrow, angle, both traces and the readout (\|Ĉ\|, δ in rad and degrees, quadrant) update together.
- **Why here:** L2 packs the whole method into prose: multiply by iω, divide, take modulus and argument. A learner has to hold a complex division, a modulus and a quadrant-sensitive angle at once. Seeing the denominator as one arrow turns 'amplitude' and 'lag' into length and angle, and shows why atan2 matters when the arrow crosses the imaginary axis. The existing deForcedMotion figure shows time traces but never the complex plane, so this is the missing geometric link to the Ĉ formula.
- **Purposes:** geometry, multi-representation, notation-decoding · **Build with:** figure-kit
- **Existing:** deForcedMotion (time traces of whole, steady and transient) shows the result but not where amplitude and lag come from. dePhasorSum in de-complex-exp shows phasor addition, a related component that could be reused for the arrow drawing.
- **Text equivalent:** At γ = 0.25, ω₀ = 2, ω = 1.5 the denominator is the arrow (1.75, 0.75); its length gives amplitude 0.52523 and its angle gives lag 0.40489 rad, and the lag reaches 90° when the arrow points straight up at ω = ω₀.
- **Verify first:** Reuse the arrow-drawing helpers from dePhasorSum if possible. Check that the ω slider range keeps the arrow readable on a 390 px wide screen.

#### M9-03 · Particular + free: the start picks one point on the plane
**medium** · effort M · interactive figure · learn · anchor **L3** (after)
> The steady motion cannot match an arbitrary start, so the general solution adds the free solution
- **Shows:** Phase plane (x, x′). The steady solution traces a closed ellipse (the particular solution x_p, x_p′). A start point (x(0), x′(0)) is marked. A spiral from the start winds in and merges onto the ellipse, and the vector start − (x_p(0), x_p′(0)) is drawn as an arrow, labelled 'free part must begin here', with its two components (A, B-combination) read out. A second panel shows the same three curves as time traces: x_p, the decaying free part and their sum, with the sum labelled to match RK4. A start exactly on the ellipse has a zero arrow and no spiral.
- **Interaction:** Drag or enter x(0) and x′(0) (sliders), choose γ. Show the arrow, spiral and the traces, with the readout of A and B.
- **Why here:** L3 states that solutions form an affine plane and that the start fixes A and B. That is an abstract statement for a learner who has not yet seen what 'plane plus point' looks like. The phase-plane picture makes it concrete: every start converges onto the same ellipse, and the difference vector is what the free solution must supply. The existing figure runs only from rest, so the role of the start is never varied.
- **Purposes:** mechanism, geometry, multi-representation · **Build with:** figure-kit
- **Existing:** deForcedMotion runs from rest at one start. It shows whole, steady and (per its key) the transient but never lets the start change, and never uses the phase plane.
- **Text equivalent:** Every start lands on the same steady ellipse; the free part is the arrow from the steady point at t = 0 to the start and it decays as e^(−γt).
- **Verify first:** Check whether the existing deForcedMotion can be extended with a start-velocity control instead of a new figure, to keep the Learn page uncluttered.

#### M9-04 · Cone motion: start-up mixture, then one frequency
**low** · effort S · two-state predict/reveal · textbook · section `de-forced-predict` · anchor **P2** (after)
> Which frequency does the cone move at when the start-up has died away,
- **Shows:** Setup state: a small cone-and-coil schematic with the 440 Hz drive current drawn above it and an empty axis for the cone position. Reveal state: the cone position trace with a jerky start (two frequencies visible, ω and the free ringing) that settles to a clean sinusoid at 440 Hz, with a strip below it labelling the two frequency components, the decaying one fading out.
- **Why here:** P1 says the cone jerks and then settles, and P2 asks for the frequency that remains. A pre-drawn trace would give the answer away, so a setup drawing before and the trace after the prediction keeps the commitment honest.
- **Purposes:** predict-then-reveal, mechanism, real-world-anchor · **Build with:** two-state illustration
- **Existing:** deForcedMotion (placed on particular-and-free two sections later) shows the same transient-then-steady shape in abstract units. This one anchors it in the speaker before any formula.
- **Text equivalent:** After the start-up dies away the cone moves at the drive frequency 440 Hz, not at its natural frequency.
- **Verify first:** Use illustrative amplitudes only, since the packet gives no cone natural frequency or damping. Do not label a number the text does not give.

#### M9-02 · Lag against ω: arctangent jumps, atan2 does not
**medium** · effort S · plot · textbook · section `phase-lag-quadrant` · anchor **P2** (after)
> The program compares both for ω₀ = 2.5 and γ = 0.3. At ω = 1 and 2
- **Shows:** Lag in degrees against ω from 0 to 4.5 rad/s for ω₀ = 2.5, γ = 0.3. A smooth atan2 curve rises from 0° through 90° at ω = 2.5 and levels off toward 180°. The plain arctangent is a dashed curve that follows it until ω₀, then drops discontinuously to a negative angle and climbs back. The four tabulated points are marked: ω = 1 and 2 (6.52°, 28.07°) where the curves coincide, and ω = 3 and 4 where arctan reads −33.21° and −13.83° against the true 146.79° and 166.17°. A faint band marks the forbidden negative-lag region ('motion leads the force'). Dots for the four ω values carry a small arrow in the complex plane inset showing which half-plane the denominator is in.
- **Why here:** The section is about one failure: the two formulas agree on one side of ω₀ and disagree on the other. Four numbers in a printout hide that the arctangent has a jump and the true lag is continuous. One plot with the discontinuity and the marked data points makes the error and the student's −33° answer in the questions visible at once.
- **Purposes:** misconception-repair, graph-reading, regime-or-breakdown · **Build with:** graph data
- **Existing:** none in this section. deResonanceCurves in de-resonance plots the correct phase only and never the wrong one.
- **Text equivalent:** For ω₀ = 2.5 and γ = 0.3 the true lag rises smoothly from 0° through 90° at ω = 2.5 to 180°, while the arctangent drops to −33.21° at ω = 3 and −13.83° at ω = 4.
- **Verify first:** Check that the textbook graph schema can draw two series with a discontinuity (no line joined across the jump).

**Notes on existing visuals**

- *deForcedMotion* — The same figure is used in the Learn block and in particular-and-free, but the controls start only from rest, so the role of the start (x(0), x′(0)) in L3 is never varied. The lag, the core quantity of the lesson, is also not drawn as a gap between the drive and the steady curve. **Suggestion:** Add a faint drive trace F cos ωt and mark the lag as a horizontal gap between peaks. Optionally add a start-velocity control (see M9-03).

<details><summary>Sections judged better without a new visual (5)</summary>

- `de-forced`: The opening names a wheel, a speaker and a bridge. A picture would be decoration; the textbook speaker section carries the real-world anchor.
- `de-forced`: The decay, the five-frequency table and the 90° lag are covered by deForcedMotion and by M9-01's sweep. Another visual would crowd the block.
- `de-forced-model`: The worked example is one arithmetic division. The arrow figure M9-01 serves it. Another picture would duplicate it.
- `particular-and-free`: Already has deForcedMotion. The check of the steady solution inside the equation is numerical and does not need a picture.
- `de-forced-problems`: Plain calculation problems; the figures earlier in the chapter cover the ideas.

</details>

### `de-resonance` — Read resonance from the amplitude and phase curves

4 spots (1 high)

#### M9-06 · Mark ω_r, ω_d and ω₀ and zoom on the gap
**medium** · effort S · annotated illustration · learn · anchor **L2** (upgrade existing)
> The steady amplitude is \|Ĉ\| = F/√((ω₀² − ω²)² + 4γ²ω²). The first term vanishes at ω = ω₀,
- **Shows:** Add to deResonanceCurves vertical ticks at ω_r = 1.95448, ω_d = 1.97737 and ω₀ = 2 for γ = 0.3, each labelled with its role (peak of amplitude, ringing of free decay, natural frequency), and a magnified inset of the peak region where the three lines are distinguishable. A side line shows the peak height 0.84287 and the amplitude at ω₀ of 0.83333 so that the 1% gap is visible.
- **Interaction:** Follows the existing γ choice, so the three ticks move apart as damping increases.
- **Why here:** L2 introduces three similar frequencies and the lesson depends on telling them apart. At γ = 0.3 they differ by about 2%, so on the existing plot they sit on top of each other; only an inset makes the order ω_r < ω_d < ω₀ visible.
- **Purposes:** notation-decoding, scale-or-magnitude · **Build with:** figure-kit
- **Existing:** deResonanceCurves marks the peak dot and ω₀ but not ω_d, and has no zoom.
- **Text equivalent:** For γ = 0.3 and ω₀ = 2 the three frequencies are ω_r = 1.95448 < ω_d = 1.97737 < ω₀ = 2, and the peak height is 0.84287 against 0.83333 at ω₀.

#### M9-05 · From beating to linear growth as ω approaches ω₀
**high** · effort M · interactive figure · learn · anchor **L4** (after)
> With no damping at all there is no steady state at ω = ω₀. The solution from rest
- **Shows:** Undamped oscillator from rest, ω₀ = 2, F = 1. A trace of x(t) for t up to about 60 s: for ω far from ω₀ it is a beating pattern (F/(ω₀² − ω²))(cos ωt − cos ω₀t) with a bounded envelope ±2F/\|ω₀² − ω²\|. As ω approaches ω₀ the beats lengthen and the envelope rises. At ω = ω₀ it becomes the straight-line envelope ± F t/(2ω₀) with the oscillation inside. A faint dashed line on the same axes marks that envelope at every ω as a reference. A third trace adds a small damping toggle (γ = 0.05) so the growth bends over toward a ceiling.
- **Interaction:** Slider for ω from 1.0 to 2.0 (with a button snapping to exactly ω₀), a damping toggle off/γ = 0.05. The envelope height and beat period appear in the readout.
- **Why here:** L4 claims that the resonant solution is the limit of beating and that it grows without bound. The step from a bounded beat to an unbounded line is the surprising part, and is hard to see from formulas. Dragging ω toward ω₀ lets the learner watch the first beat swell until it never ends. This is the key intuition behind 'the swing and the failing bridge' in the same paragraph.
- **Purposes:** mechanism, interactive-exploration, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** deResonanceCurves is a frequency-domain picture of steady amplitude. It does not show the time evolution, nor the undamped limit.
- **Text equivalent:** From rest at ω = ω₀ with no damping the amplitude envelope is F t/(2ω₀), growing in proportion to t, and for ω near ω₀ the motion beats with a long period.
- **Verify first:** The limit solution should be computed by the closed form or RK4 and checked at ω very close to ω₀ for numerical cancellation, using the series form where \|ω₀ − ω\| is tiny.

#### M9-07 · Two terms of the denominator, at ω = 1 and ω = 2
**medium** · effort S · two-state predict/reveal · textbook · section `de-resonance-predict` · anchor **P2** (after)
> How do the two steady swings compare? The formula for the amplitude has a denominator
- **Shows:** Setup state: a swing sketch with a pusher at two drive rates and two empty amplitude bars, with the denominator written as two labelled slots (ω₀² − ω²)² and 4γ²ω². Reveal state: for ω = 1 the two slots show 9 and 0.01, so the stiffness term dominates and the amplitude is F/3.0 ≈ 0.333F. For ω = 2 the first slot is 0 and the second is 0.04 (the damping term alone), so the amplitude is F/0.2 = 5F, 15 times larger. Bars drawn to scale, with a log-scale option so the 0.01 and 0.04 are visible beside 9.
- **Why here:** The task in P2 is to see which part of the denominator dominates. Putting numbers into two bars before and after the prediction makes the comparison visual and shows why light damping makes resonance sharp.
- **Purposes:** predict-then-reveal, notation-decoding · **Build with:** two-state illustration
- **Existing:** none here. deResonanceCurves later shows the curve, but not the term-by-term comparison.
- **Text equivalent:** At ω = 1 the denominator is dominated by (ω₀² − ω²)² = 9 and the amplitude is about F/3; at ω = 2 only the damping term 0.04 remains and the amplitude is 5F.
- **Verify first:** Check the arithmetic in the build: ω = 1, γ = 0.05 gives 9 + 0.01 and ω = 2 gives 0 + 0.04.

#### M9-08 · Build-up envelopes against cycles, for Q = 5, 20, 100
**low** · effort S · plot · textbook · section `growth-on-resonance` · anchor **P2** (after)
> The program converts that into cycles for three values of Q at ω₀ = 2.
- **Shows:** Envelope 1 − e^(−γt) against time measured in drive cycles (t ω₀/2π) for the three Q values, each curve saturating at 1 and a marker where it crosses 0.95: 4.8, 19.1 and 95.4 cycles. A faint line beneath each curve shows the ringing oscillation within the first few cycles for Q = 5 only, as a scale reference.
- **Why here:** The numbers 14.98 s, 59.91 s, 299.57 s and 4.8, 19.1, 95.4 cycles are easy to read past. Putting the three curves on one cycles axis shows the rule 'about 0.95 Q cycles' as three crossing points, and the curve shape makes the 1 − e^(−γt) law plain.
- **Purposes:** graph-reading, scale-or-magnitude · **Build with:** graph data
- **Existing:** none. de-impulse step response plots are in a different lesson.
- **Text equivalent:** The envelope reaches 95% of its steady height after 4.8, 19.1 and 95.4 cycles for Q = 5, 20 and 100.

**Notes on existing visuals**

- *deResonanceCurves* — The text introduces Q, the 90° phase and the half-power band; the figure draws the band and ω₀ but not ω_d or ω_r, and has no undamped or time-domain companion. **Suggestion:** Add the markers of M9-06, and consider a marker for the width 2γ on the peak-and-width section so the textbook comparison 0.099 against 0.1 is visible.

<details><summary>Sections judged better without a new visual (5)</summary>

- `de-resonance`: Swing, radio dial and wine glass are hooks; a photo would be decoration. The swing is used concretely in the textbook predict section.
- `de-resonance`: Q, the 90° phase and the half-power band are already marked by deResonanceCurves, which draws the band and the phase panel.
- `de-resonance-model`: The derivation of the peak is algebra. The existing figure and M9-06 supply the picture.
- `peak-and-width`: Already has deResonanceCurves, which draws the half-power band against the peak. See the observation on adding the 2γ marker.
- `de-resonance-problems`: Calculation problems with Q = 50; no new visual idea.

</details>

### `de-impulse` — Build any response from the impulse response

5 spots (2 high)

#### M9-09 · One kick: velocity jumps, position does not, then h(t)
**medium** · effort S · small multiples · learn · anchor **L2** (after)
> A unit kick, an impulse of one unit of momentum per unit mass, changes the velocity
- **Shows:** Three stacked panels on a shared time axis for γ = 0.3, ω₀ = 2. Top: force as a spike at t = 0 labelled 'unit impulse'. Middle: velocity v(t), jumping from 0 to 1 at t = 0 and then ringing down. Bottom: position x(t) = h(t) = e^(−γt) sin(ω_d t)/ω_d, starting at 0 with a tangent line of slope 1 drawn at the origin. A second copy shifted to s = 1.5 with strength 0.5, drawn zero before s, labelled 'q·h(t − s), nothing before s'. Optional chip at the start of the lesson: 'same as free motion from x = 0, v = 1'.
- **Why here:** L2 introduces h(t) and the claim that a kick changes velocity but not position, then the shift rule and causality. These are three facts about one curve that are hard to hold in words. A three-panel picture ties force, velocity and position to the same instant and gives the shifted copy a concrete look before convolution is introduced in L3.
- **Purposes:** new-concept, mechanism, multi-representation · **Build with:** figure-kit
- **Existing:** deKickResponse shows two kick responses and their sum but treats h as given; it never shows the kick as an event or the velocity jump.
- **Text equivalent:** A unit kick makes the velocity jump to 1 with position still 0, after which the position follows h(t) with initial slope 1, and a kick at time s adds the same curve shifted to start at s.

#### M9-10 · Convolution as a weighted pile of shifted copies of h
**high** · effort M · interactive figure · learn · anchor **L3** (after)
> The equation is linear and does not change with time, so responses add. A force f(t)
- **Shows:** Top panel: force f(s) (the lesson's step switched on at 0, with the two-kick example as a preset) drawn as strips of width ds. Middle panel: the flipped and shifted kernel h(t − s) drawn against s for the chosen observation time t, with the region s > t zero. Bottom panel: product h(t − s) f(s) shaded, and the accumulated area x(t) as a moving dot on a curve, with the exact step response marked for comparison. At t = 1, 3, 8 the readouts match 0.297434, 0.15986, 0.272921. The 'copies' view toggles to a stack of small shifted, scaled ring curves that add up to x(t).
- **Interaction:** A slider for the observation time t (0 to 10 s), a force preset (step, two kicks +1 at 1 s and −0.5 at 3 s, a short pulse), and the strip count.
- **Why here:** The integral ∫₀ᵗ h(t − s) f(s) ds is the hardest notation in the lesson: the argument t − s runs backwards, and the limit stops at t. The learner can follow 'responses add' in prose, but the flipped kernel and the running dot are only understandable when seen moving. This is the central idea of the lesson, and the figure is the same on both surfaces.
- **Purposes:** mechanism, notation-decoding, multi-representation · **Build with:** figure-kit
- **Existing:** deKickResponse covers two kicks only and states in its key that the sum is also the convolution but does not draw strips, the flipped kernel or the area. This figure is the continuous version.
- **Text equivalent:** At t = 1, 3 and 8 the convolution of h with the unit step has the values 0.297434, 0.15986 and 0.272921, equal to the area under the product of the flipped kernel and the force.
- **Verify first:** Make sure the sign and direction of the flip (t − s) is drawn identically to the formula in the text. Keep the strips count low enough for phones.

#### M9-11 · The lower-triangular, constant-diagonal response matrix
**medium** · effort S · annotated illustration · learn · anchor **L4** (after)
> Discretised, the convolution is a matrix product: x_i = Σ_j H_ij f_j
- **Shows:** A 6 × 6 grid for the lesson's six time steps. Cells above the diagonal are empty and labelled 'effect cannot precede cause'. Cells below are shaded by the value h(t_i − t_j)Δt, with the same shade along each diagonal (matching colour bands) and a label 'depends only on i − j'. Selecting row i highlights the row sum as a time-reversed copy of the h samples multiplying the force vector f_j, and shows the output x_i beside it.
- **Interaction:** Hover or tab through rows to highlight the row, f entries and x_i; a toggle swaps the six-step grid for the pulse-width view where H approaches h.
- **Why here:** The sentence packs three claims (lower triangular, constant along diagonals, matrix product) and a reference to Fourier methods. A heat map shows all three at once. It also links to the linear-algebra strand where the learner has seen matrix-vector products.
- **Purposes:** notation-decoding, transfer-bridge · **Build with:** figure-kit
- **Existing:** none. deKickResponse and the proposed M9-10 are time-domain, not matrix-based.
- **Text equivalent:** The six-step response matrix has zeros above the diagonal and equal entries along each diagonal, so each output x_i is a sum of earlier forces weighted by h of the time difference.

#### M9-13 · Bell timeline: two strikes and the listening instants
**low** · effort S · two-state predict/reveal · textbook · section `de-impulse-predict` · anchor **P1** (before)
> A bell is struck once with strength 1, and again 2 s later with strength 1.
- **Shows:** Setup state: a time axis with the two strikes at t = 0 and 2 s and a marked listening instant at 1 s. Reveal state: the sound trace with the first ring only before t = 2 s (the second strike has no effect at 1 s) and the sum of two rings after, decaying together at long times.
- **Why here:** The prediction is about causality: does a later strike change the earlier sound? A timeline commits the learner before the reveal and sets up the zero-before-s part of the impulse response that L2 and the checkpoint rely on.
- **Purposes:** predict-then-reveal, misconception-repair · **Build with:** two-state illustration
- **Existing:** deKickResponse later shows the same shifted sum but in the interactive form on a later section.
- **Text equivalent:** At 1 s only the first strike has sounded, so the second strike at 2 s has no effect, and after 2 s the sound is the sum of two shifted rings.
- **Verify first:** Use illustrative damping values since the packet gives none for the bell.

#### M9-12 · Step response as the running area under h, peak at h = 0
**high** · effort M · interactive figure · textbook · section `step-from-impulse` · anchor **P1** (after)
> A force switched on and held is a kick at every instant, so the step response
- **Shows:** Top: h(t) = e^(−γt) sin(ω_d t)/ω_d with the area from 0 to t shaded, positive lobes and negative lobes in two shades. Bottom: the step response (normalised by 1/ω₀²) as the running value of that area, with a dot following t. A dashed line marks the final value 1 and the first peak at t = π/ω_d, directly beneath the first zero of h, with the overshoot fraction e^(−πγ/ω_d) labelled as a vertical gap. Presets for ω₀ = 2 and γ = 0.1, 0.4, 1.0 give overshoots 0.85447, 0.52662, 0.16303 as in the text.
- **Interaction:** A slider for t and a choice of γ; at γ = ω₀ the curves become critically damped with no overshoot.
- **Why here:** The text states that the step response is the running integral of h and that its first peak is at π/ω_d. The reason (the integral peaks where its integrand h first changes sign) is the key point and is visible only when the two graphs share a time axis. The same picture explains the overshoot formula and its dependence on γ/ω_d.
- **Purposes:** graph-reading, multi-representation, interactive-exploration · **Build with:** figure-kit
- **Existing:** deKickResponse shows sums of kick responses, not the running integral, and has no overshoot panel.
- **Text equivalent:** The step response is the running area under h; its first peak occurs at t = π/ω_d where h first crosses zero, and it overshoots by e^(−πγ/ω_d).
- **Verify first:** Check that the overshoot values shown match the packet's 0.85447, 0.52662 and 0.16303, which are the program's results.

**Notes on existing visuals**

- *deKickResponse* — Good placement and a strong prediction prompt. It does not mark the ringing period T_d, so the 'in step' and 'half-period' delays that the section P1 talks about must be found by trial. **Suggestion:** Add tick marks at multiples of T_d/2 on the second-kick slider, or snap buttons labelled 'one period' and 'half a period'.

<details><summary>Sections judged better without a new visual (4)</summary>

- `de-impulse`: The bell hook is a setup for the question; the textbook predict section picks up the bell.
- `de-impulse-model`: The worked example is one value of 3h(1). M9-09 and M9-10 cover the concepts.
- `kicks-and-convolution`: Already has deKickResponse, which is the right figure; the observation notes a small improvement.
- `de-impulse-problems`: Calculation problems about h(π/4), h(π/2) and the step overshoot; M9-12 covers the step overshoot picture.

</details>

## Linear systems

### `de-system-eig` — Solve x′ = Ax with eigenvectors

5 spots (3 high)

#### M10-01 · Skewed eigen-axes: coordinates c from a parallelogram, not dot products
**high** · effort S · static diagram · learn · anchor **L3** (after)
> The same fact in the language of the last tranche is a change of basis.
- **Shows:** The (x1, x2) plane with the plate start x(0) = (10, 0). Two non-perpendicular axes are drawn through the origin along v1 = (1, 1) and v2 = (2, -1), with the angle between them marked (the dot product is 1, not 0). The start is built as a parallelogram from c1 v1 and c2 v2 with c1 = c2 = 10/3. A second panel shows the wrong dot-product projections of x(0) onto the two axes, which land at the wrong points and do not rebuild x(0). Labels give P = [[1, 2], [1, -1]], x = Pc and c = P^-1 x(0).
- **Why here:** L3 says the coordinates come from a linear system and not from dot products because A is not symmetric. This is a statement about geometry that the learner has to take on trust. Drawing both constructions side by side makes the misconception visible. The existing plateDecouple figure shows the eigenlines and the trajectory, but it never shows how the start splits into components.
- **Purposes:** geometry, misconception-repair, notation-decoding · **Build with:** two-state illustration
- **Existing:** plateDecouple readout gives the numbers c1 and c2 and draws the eigenlines, but not the parallelogram decomposition or the failed orthogonal projection.
- **Text equivalent:** Starting from (10, 0), adding 10/3 of (1, 1) and 10/3 of (2, -1) rebuilds the start, but projecting onto the two axes with dot products does not, because the axes are not perpendicular.

#### M10-02 · Plate temperatures against time, split into slow and fast modes
**high** · effort M · plot · learn · anchor **L4** (after)
> So x₁ = (10/3)(e^{−2t} + 2e^{−5t}) and x₂ = (10/3)(e^{−2t} − e^{−5t}).
- **Shows:** Time axis 0 to 2 h, temperature in K. The curves x1(t) and x2(t) are drawn with x2 rising from 0 to a peak near 1.09 K at t = 0.31 h and then falling. Faint dashed curves show the slow part (10/3)e^{-2t} and the fast parts (20/3)e^{-5t} and -(10/3)e^{-5t}. A marker sits at the peak of x2, and a second marker at t = 1 h shows the fast part at about 5 % of the slow part. Starting form: predict-then-reveal, with the learner sketching or choosing the shape of x2 before the curves appear.
- **Interaction:** Optional predict step (choose one of three x2 shapes), then reveal. A time cursor moves a readout of x1, x2 and the two mode contributions.
- **Why here:** L1 asks how the large plate warms and then cools and when it is warmest, and L4 answers it in algebra only. The existing figure is a phase-plane picture, so the learner never sees temperature against time. This plot shows why the peak exists: the fast mode subtracts from the slow one early and dies first.
- **Purposes:** graph-reading, multi-representation, predict-then-reveal · **Build with:** figure-kit
- **Existing:** plateDecouple is a phase-plane view with a time slider. It does not plot x1 and x2 against t or mark the 0.31 h peak.
- **Text equivalent:** x2 rises from 0 to about 1.09 K at 0.31 h and then decays with x1, and after one hour the fast mode is about 5 % of the slow mode.
- **Verify first:** Peak value: 10/3 (e^{-0.62} - e^{-1.55}) is about 1.09 K, which is worth confirming when building.

#### M10-03 · Two-tank exchange schematic
**medium** · effort S · static diagram · textbook · section `de-system-eig-predict` · anchor **P1** (before)
> Tank A holds 1 m³ and tank B holds 2 m³.
- **Shows:** Tank A (1 m³, 6 kg/m³, shaded dark) and tank B (2 m³, 0 kg/m³, clear) drawn with volumes proportional to area. Two pipes with arrows, each labelled 2 m³/h, run A to B and B to A. Labels c_A and c_B and the rate formulas 2(c_B - c_A) and (c_A - c_B) next to their tanks.
- **Why here:** The whole section turns on the unequal volumes, which is why the mean concentration is not 3. A drawing fixes the setup (two pipes, constant volumes) before the learner predicts, and shows why the rates 2 and 1 differ.
- **Purposes:** new-concept, real-world-anchor · **Build with:** physics-art
- **Text equivalent:** Tank A of 1 m³ holds brine at 6 kg/m³ and tank B of 2 m³ holds fresh water, joined by two pipes carrying 2 m³ per hour each way.

#### M10-04 · Conservation lines and the two eigendirections in the (c_A, c_B) plane
**high** · effort S · static diagram · textbook · section `de-system-eig-model` · anchor **P3** (after)
> A zero eigenvalue is a conservation law. The row vector (1, 2) satisfies (1, 2)A = 0
- **Shows:** Axes c_A and c_B from 0 to 6 kg/m³. The line c_A = c_B (eigenvector (1, 1), eigenvalue 0) is drawn as a row of rest points. Several parallel lines c_A + 2c_B = const are drawn, and the one through (6, 0) with const = 6 is highlighted and reaches the rest point (2, 2). The dying direction (2, -1) is drawn as an arrow along that line. The trajectory (2 + 4e^{-3t}, 2 - 2e^{-3t}) is drawn on the highlighted line. The row vector (1, 2) is shown as a normal to the lines, with a right-angle mark against (2, -1).
- **Why here:** P3 states that (1, 2) kills the motion and that (2, -1) is perpendicular to it. This is a row-vector and column-vector duality that is hard to hold in the head. The picture shows the conserved quantity as a family of lines, the motion sliding along one of them, and the rest points as a line. The problems section reuses this picture for its third question.
- **Purposes:** geometry, multi-representation, summary-or-recap · **Build with:** graph data
- **Existing:** none (plateDecouple is for the plate system, not this one).
- **Text equivalent:** From (6, 0) the state slides along the line c_A + 2c_B = 6 in the direction (2, -1) and stops at (2, 2) on the line of rest points c_A = c_B.

#### M10-05 · Concentration curves for the two tanks
**low** · effort S · plot · textbook · section `de-system-eig-model` · anchor **P4** (after)
> The rate 3 per hour is the sum of the two exchange rates
- **Shows:** c_A(t) = 2 + 4e^{-3t} falling from 6 and c_B(t) = 2 - 2e^{-3t} rising from 0, converging on the dashed line 2 kg/m³. The gap 6e^{-3t} is shaded, with a marker at 1.54 h where it is 1 % of 6, and a tick at 20 min where the gap has fallen by e.
- **Why here:** The worked question about the 1 % time is about a decaying gap. A plot makes the 'late value is 2, not 3' result concrete and ties the 20-minute and 1.54 h numbers to the curves. This is a lower priority than M10-04, because the model section already has many pictures to choose from.
- **Purposes:** graph-reading, multi-representation · **Build with:** graph data
- **Text equivalent:** c_A falls from 6 to 2 and c_B rises from 0 to 2 kg/m³, and the gap shrinks by a factor e every 20 minutes.

**Notes on existing visuals**

- *plateDecouple* — It is placed on the Learn block and on fast-and-slow, with the same figure and the same prompt in both places. It shows the eigenlines and the trajectory but only one start at a time, and it has no time-series view. **Suggestion:** Keep it on the Learn block. On fast-and-slow, consider a variant that adds the ratio x2/x1 against t, so the claim 'the ratio tends to 1 from below' is visible, or give the textbook a different prompt.

<details><summary>Sections judged better without a new visual (6)</summary>

- `de-system-eig`: The setup is a coupled pair of plates, and plateDecouple plus the plot in M10-02 cover the story. A plate drawing would only repeat the sentence.
- `de-system-eig`: plateDecouple is placed on the lesson and already makes the eigenline claim concrete, with a predict step.
- `de-system-eig`: A recap in words that is covered by M10-01 and the existing figure.
- `ansatz-eigenpair`: A short algebraic check that e^{λt}v solves the system, with a numerical program. A picture would only repeat the derivation.
- `fast-and-slow`: plateDecouple is placed here and shows the settling onto the slow eigenline. The x2/x1 ratio is in the printed table, and M10-02 covers the time plot in the Learn block.
- `de-system-eig-problems`: Short problem set. The conservation-line picture in M10-04 is reused for its third question, and nothing more is needed.

</details>

### `de-complex-eig` — Read spirals and centres from complex eigenvalues

4 spots (1 high)

#### M10-06 · The (p, q) frame: an ellipse in (x, v) that is a circle in (p, q)
**medium** · effort M · annotated illustration · learn · anchor **L3** (after)
> There is a route with no complex numbers at all. Let B = A − aI
- **Shows:** Left: the (x, v) plane with the basis vectors p = (1, -1) and q = (0, 2) drawn from the origin, and the grid of their combinations. The spiral for A with λ = -1 ± 2i is drawn on this skewed grid. Right: the same spiral in (p, q) coordinates, where it is a round spiral turning through angle 2t inside the envelope e^{-t}. Arrows link a point on the left to its image on the right. A small panel shows B = [[1, 1], [-5, -1]] with B² = -4I, so B/ω acts as a quarter turn.
- **Why here:** L2 says 'in the (p, q) coordinates the motion is a turn', and L3 says B/ω plays the role of i. Both are geometric statements about a skewed frame that the text does not draw. The existing spiral figure shows the picture in (x, v) only, where the spiral looks lopsided.
- **Purposes:** geometry, mechanism, notation-decoding · **Build with:** figure-kit
- **Existing:** oscillatorSpiral shows the lopsided spiral in (x, v) only. It does not show the (p, q) frame or why a turn becomes visible there.
- **Text equivalent:** In the basis p = (1, -1), q = (0, 2) the damped oscillator's path is a round spiral that turns by 2t radians and shrinks like e^{-t}.
- **Verify first:** Check that p = Re(1, λ) and q = Im(1, λ) match the signs in L2 before drawing.

#### M10-07 · Three regimes of the same oscillator as small multiples
**medium** · effort S · small multiples · learn · anchor **L4** (after)
> The two numbers a and ω have separate meanings.
- **Shows:** Four small phase portraits in (x, v) for ω₀² = 5: γ = 0 closed ellipse (centre), γ = 1 inward spiral (a = -1, ω = 2), γ < 0 outward spiral, and γ = 3 with real eigenvalues and no turning. Each is captioned with its trace, its determinant, and its eigenvalues. A thin strip of the trace-determinant plane marks where each sits.
- **Why here:** L4 runs through four cases in a single paragraph (γ = 0, γ < 0, γ > 0, γ² > ω₀²). A grid lets the learner compare them in one look. The existing oscillatorSpiral figure only covers γ from 0.2 to 2, so the centre, the growing spiral and the real-eigenvalue case are never drawn there.
- **Purposes:** regime-or-breakdown, summary-or-recap, transfer-bridge · **Build with:** two-state illustration
- **Existing:** oscillatorSpiral has a damping slider from 0.2 to 2 and so shows only the damped spirals. The later lesson on the trace-determinant plane (traceDetPlane) covers the full classification, so this is a preview. It should link there and not repeat it.
- **Text equivalent:** With ω₀² = 5, zero damping gives a closed ellipse, positive damping an inward spiral, negative damping an outward spiral, and damping above 2.24 gives no turning.

#### M10-08 · Pointer response u(t) with the envelope and the successive extrema
**high** · effort S · plot · textbook · section `de-complex-eig-model` · anchor **P3** (after)
> The result does not depend on the start. For any complex pair a ± iω
- **Shows:** u(t) = e^{-t}[cos 4t + (1/4) sin 4t] from t = 0 to 3 s, with the dashed envelope ± e^{-t}. Vertical ticks at t = kπ/4 mark the extrema, labelled 1, -0.456, 0.208, -0.095, 0.043 or the corresponding values. A horizontal band at ± 0.05 shows the 5 % criterion from the worked question. A marker at t = 0.454 s shows the first crossing of the final reading and another at 0.785 s shows the first peak.
- **Interaction:** Optional slider for the damping c (not part of this section) is better left to the problems section.
- **Why here:** P2 to P4 make several claims about the same curve: slope zero at kπ/4, successive ratio e^{-π/4}, first crossing at 0.454 s, peak at 0.785 s. All of these are about a graph that is never drawn. The worked reasoning counts 'swings above 5 %', which is a graph-reading task by nature. The picture is also the answer to the predict section, so it belongs after the model rather than before.
- **Purposes:** graph-reading, worked-example-step, multi-representation · **Build with:** graph data
- **Existing:** none (oscillatorSpiral is a phase-plane view and is placed in the next sections).
- **Text equivalent:** u starts at 1, first crosses 0 at 0.454 s, reaches its first minimum -0.456 at 0.785 s, and each later extremum is 0.456 times the one before.
- **Verify first:** Check the sign convention: the first extremum value is e^{-π/4} cos π, so the label should read -0.456, as the packet does.

#### M10-09 · Eigenvalues in the complex plane as damping increases
**medium** · effort M · interactive figure · textbook · section `first-order-form` · anchor **P3** (after)
> The program fixes ω₀² = 5 and tries three dampings.
- **Shows:** The complex λ plane with the circle \|λ\| = ω₀ = √5. As γ grows from 0 the pair -γ ± i√(5 - γ²) moves along the circle from ±i√5 to the real axis at -√5 (about -2.236), then splits into two real points along the axis. Marks for γ = 0.5, 1 and 3 are labelled, with a readout of a and ω.
- **Interaction:** Slider for γ from 0 to 4 that moves the eigenvalue points, with a readout of the real part, the turning rate and the type.
- **Why here:** P3 says the pair turns real at the critical damping √5 and that the real part is -γ. A root-locus picture is the clearest way to see that γ < ω₀ is the condition, and it prepares the learner for the critical damping case in de-matrix-exp. The existing oscillatorSpiral shows the time path, not where the eigenvalues sit.
- **Purposes:** geometry, interactive-exploration, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** oscillatorSpiral is in the next section and shows motion. This one shows the eigenvalues and is complementary.
- **Text equivalent:** For ω₀² = 5 the eigenvalues lie on a circle of radius 2.236 until γ reaches 2.236, and then become two real negative numbers.

**Notes on existing visuals**

- *oscillatorSpiral* — The damping slider runs from 0.2 to 2 only, so it never reaches the centre (γ = 0), the growing spiral (γ < 0) or the real-eigenvalue case γ > √5 that L4 and the problems section discuss. The textbook placement on spiral-envelope uses the same prompt as the Learn block. **Suggestion:** Extend the range to include -0.5 to 3, or add a second control for the type. For the textbook, add a prompt about the number of visible swings, which is the topic of that section.

<details><summary>Sections judged better without a new visual (6)</summary>

- `de-complex-eig`: The spring and the order raising step are text and algebra. oscillatorSpiral is already placed on the lesson.
- `de-complex-eig`: M10-06 covers the complex eigenvector geometry, and a second picture would compete.
- `de-complex-eig`: A recap of text that M10-07 covers.
- `de-complex-eig-predict`: A scale pointer with two numbers is a prediction prompt. A picture before it would not help, and the reveal is M10-08 in the model section.
- `spiral-envelope`: oscillatorSpiral is placed here. The ratio argument is a one-line formula and the program prints the numbers.
- `de-complex-eig-problems`: Three short variations (c = 10, 0 and -0.5). M10-07 shows these regimes in the Learn block, so a repeat would be redundant.

</details>

### `de-matrix-exp` — Compute the matrix exponential, and see where diagonalising fails

4 spots (1 high)

#### M10-10 · Critically damped door: time plot against the plain exponential
**medium** · effort S · plot · learn · anchor **L3** (after)
> The factor t is a shear. The solution is a decay e^{−t} times a linear growth t
- **Shows:** For A = [[0, 1], [-1, -2]] and a door starting at angle 1 with zero velocity, z1(t) = e^{-t}(1 + t) is plotted against the pure exponential e^{-t} and against the overdamped and underdamped cases. A small inset drawn as a door-closer sketch (door, hinge and damper) sets the scene. The curve e^{-t}(1 + t) never crosses zero, and its slope is zero at t = 0, so the door starts slowly and then closes fastest.
- **Why here:** L1 introduces a door closer and L3 says the factor t makes the door 'overshoot its simplest exponential before it settles'. That phrase is vague, and 'overshoot' can be misread as 'cross zero'. A plot of the three damping cases next to the actual solution fixes the claim, shows why critical damping is the fastest non-oscillating one, and ties the algebra e^{-t}(I + tN) to behaviour.
- **Purposes:** graph-reading, mechanism, misconception-repair · **Build with:** graph data
- **Existing:** expSquare shows the shear on a square for a defective matrix, but not the time response of the door.
- **Text equivalent:** The critically damped door angle e^{-t}(1 + t) falls from 1 without crossing zero, and it stays above e^{-t}.
- **Verify first:** The packet says the door 'overshoots its simplest exponential'. Check whether this means 'lies above'. If so, the plot should show e^{-t}(1 + t) > e^{-t} for t > 0.

#### M10-11 · Non-commuting flows: two paths to different endpoints
**high** · effort M · two-state predict/reveal · learn · anchor **L4** (after)
> Second, e^{A+B} = e^{A}e^{B} holds only when AB = BA.
- **Shows:** Two panels. Setup: the state vector in the plane flowing under A for time t, then under B for time t. Reveal: the order swapped (B then A) ends at a different point, and the flow under A + B ends at a third point. A parallel panel for commuting A = -0.5I and B = 2J shows all three orders ending at the same point. The endpoints are labelled and their coordinates are given in the readout.
- **Interaction:** Choose commuting or non-commuting pair. Before the reveal, the learner picks whether the two orders agree.
- **Why here:** L4 says that e^{A+B} = e^{A}e^{B} holds only when AB = BA, and refers to rotations about different axes in 3D, which the learner may not remember. A 2D version with two shears or one shear and a scaling shows the order mattering with visible endpoints. The textbook model section later gives the commuting case (drag plus rotation), so this picture should use its non-commuting contrast (drag on x only).
- **Purposes:** misconception-repair, geometry, predict-then-reveal · **Build with:** figure-kit
- **Existing:** none: expSquare shows a single matrix at a time.
- **Text equivalent:** With non-commuting matrices, flowing under A then B ends at a different point from B then A, while commuting matrices end at the same point.
- **Verify first:** Choose a non-commuting pair such as diag(-0.5, 0) and J that matches the textbook problems section, and compute endpoints with the Python used in the lesson.

#### M10-12 · Velocity spiral: rotate by 2t, shrink by e^{-0.5t}
**medium** · effort S · annotated illustration · textbook · section `de-matrix-exp-model` · anchor **P2** (after)
> Since J² = −I, the series of e^{θJ} is cos θ I + sin θ J.
- **Shows:** The velocity plane with v(0) = (1, 0). The path v(t) = e^{-0.5t}(cos 2t, -sin 2t) is a clockwise spiral. One full gyration (t = π s) is marked, with the radius 0.208 and the area factor e^{-π} = 0.043 as a shaded unit disc image. The worked point at t = 0.5 s, at (0.421, -0.655), is marked. A side strip splits the motion into a pure rotation and a pure shrink, with the product written as the commuting factorisation.
- **Why here:** P2 and P3 describe a rotation inside an envelope with a gyration time, a speed factor and an area factor. This is the physical picture for the predict section, and it fits after the model section so as not to spoil the prediction. The worked answer (0.421, -0.655) is a point on the picture. It is the only place in this chapter where a learner can see that the clockwise sign is correct.
- **Purposes:** mechanism, worked-example-step, multi-representation · **Build with:** graph data
- **Existing:** expSquare (placed in the next section) has a complex kind, but with different numbers (-0.3 ± i), and has no velocity spiral or gyration mark.
- **Text equivalent:** The velocity spirals clockwise from (1, 0), reaching (0.421, -0.655) at 0.5 s, and after one gyration of π seconds its length is 0.208 of the start.

#### M10-13 · Partial sums of the e^{-40} series: terms grow to 10^16 before they cancel
**low** · effort S · plot · textbook · section `cancellation-in-the-series` · anchor **P1** (after)
> For A = −2I the exact answer at t = 20 is e^{−40}
- **Shows:** A log-scale bar plot of the size of the k-th term 40^k/k! for k = 0 to 120, peaking near k = 40 at about 10^16. A horizontal line marks double-precision precision at 10^16 times 10^-16 = order 1 error, and a second line marks the true answer 4 × 10^-18. A second panel shows the same for e^{-2}, with a largest term of 2.
- **Why here:** The text uses magnitude arguments (10^16 terms, 16 digits, answer 4 × 10^-18) that numbers alone hide. A log plot makes the gap of 34 orders of magnitude between the biggest term and the answer clear, and shows why dividing the time by 64 repairs it.
- **Purposes:** scale-or-magnitude, regime-or-breakdown, mechanism · **Build with:** graph data
- **Text equivalent:** The terms of the series for e^{-40} grow to about 10^16 near k = 40 while the true answer is 4 × 10^-18, so rounding error of order 1 swamps it.
- **Verify first:** Check the term size: 40^40/40! is about 1.3e16 in the packet's wording, confirm before labelling.

**Notes on existing visuals**

- *expSquare* — It has a 'Repeated, defective' kind that draws the shear for the door closer case, which matches L3. Its matrices differ from the lesson's numbers (A = [[-0.5, 1], [0, -0.5]] against [[0, 1], [-1, -2]]), and it has no kind for the drag-plus-field matrix of the textbook. **Suggestion:** Add the door matrix and the particle matrix [[-0.5, 2], [-2, -0.5]] as kinds, so the figure uses the lesson's own numbers.

<details><summary>Sections judged better without a new visual (6)</summary>

- `de-matrix-exp`: A door-closer sentence and a matrix. The sketch is part of M10-10, so a separate picture here would compete.
- `de-matrix-exp`: expSquare is placed on the lesson and already makes the det e^{A} = e^{trace} area claim visible.
- `de-matrix-exp`: A recap, and no new concepts.
- `de-matrix-exp-predict`: A prediction prompt, and the reveal is M10-12. A setup picture would give away the spiral.
- `series-and-flow`: expSquare is placed here and does the job. The rest is a term by term derivation and a numerical check.
- `de-matrix-exp-problems`: Three short numerical questions, and M10-11 and M10-12 cover the pictures.

</details>

### `de-phase-plane` — Classify a fixed point by trace and determinant

6 spots (3 high)

#### M11-01 · Six phase portraits next to the six verdicts
**high** · effort M · small multiples · learn · anchor **L2** (after)
> Solve it: λ = (T ± √(T² − 4D))/2. If D < 0 the eigenvalues are real with opposite signs, since
- **Shows:** Six small phase-plane panels in a 3 x 2 grid, each labelled with its (T, D) rule from L2: saddle (D < 0), stable node (T < 0, T² > 4D), unstable node (T > 0, T² > 4D), stable spiral (T < 0, T² < 4D), unstable spiral, and centre (T = 0, D > 0). Each panel draws 6 to 8 trajectories with arrowheads and, for the real-eigenvalue cases, the two eigendirections as straight lines, the stable one dashed and the unstable one solid. The saddle panel shows trajectories bending away along the unstable line, as the text says solutions grow along one eigendirection and shrink along the other.
- **Why here:** L2 gives the whole classification in words (saddle, node, spiral, centre) but the learner never sees what any of those names looks like. The existing trace-determinant figure shows only the (T, D) plane and a verdict string, so the words stay labels. A static gallery gives each name a shape before the learner moves the point.
- **Purposes:** geometry, summary-or-recap, new-concept · **Build with:** figure-kit
- **Existing:** The traceDetPlane figure draws the parameter plane only, with no trajectories. This gallery shows the state plane, so it is complementary, not a duplicate.
- **Text equivalent:** Six phase portraits: a saddle with trajectories passing by and leaving along one line, stable and unstable nodes, stable and unstable spirals, and closed ellipse-like orbits for the centre.
- **Verify first:** Use matrices whose (T, D) pairs fall in the six regions, and draw the portraits with the same code as the trace-det figure upgrade so the two stay consistent.

#### M11-06 · Eigenvalue plane linked to the (T, D) point
**medium** · effort M · interactive figure · learn · anchor **L3** (beside)
> Stability needs both eigenvalues to have a negative real part, and in the (T, D) plane that is the quadrant T < 0, D > 0.
- **Shows:** Two linked panels: the (T, D) plane with the movable point, and the complex plane of λ with the two eigenvalues as dots (a mirrored pair when complex) and the imaginary axis shaded as the boundary. The quadrant T < 0, D > 0 and the left half-plane share one tint. Crossing D = 0 shows a real eigenvalue passing through 0, and crossing T = 0 at D > 0 shows the pair meeting the imaginary axis.
- **Interaction:** T and D sliders move the point and the eigenvalue dots together.
- **Why here:** L3 gives the edges of the stable quadrant a physical meaning (one eigenvalue through 0, a pair crossing the imaginary axis), but the learner has to translate between two planes mentally. Showing the eigenvalues move as the point moves does that translation visually and prepares the next lesson, where stability is read from Jacobian eigenvalues.
- **Purposes:** multi-representation, notation-decoding, transfer-bridge · **Build with:** figure-kit
- **Existing:** The existing figure shows the eigenvalues only as text. Could be folded into the portrait upgrade as a third panel; if effort must be kept down, build the portrait upgrade first.
- **Text equivalent:** The eigenvalues sit in the left half-plane exactly when the point has T < 0 and D > 0.

#### M11-04 · Bead on a hilltop, then the saddle it makes
**medium** · effort S · two-state predict/reveal · textbook · section `de-phase-plane-predict` · anchor **P3** (beside)
> Decide whether the bead stays at the rest point if it is nudged. Imagine pouring syrup over the hill.
- **Shows:** Setup state: a smooth wire with a hilltop at the rest point, a bead on top, a small nudge arrow, and the labels k = −4 and c = 5 (syrup). Reveal state: a phase portrait in (x, x′) with the saddle, the stable eigenline (eigenvalue −5.70) and the unstable eigenline (eigenvalue 0.70), a nudged start and its trajectory sliding away along the unstable line; caption: growth e^{0.7t}, against e^{2t} without syrup.
- **Why here:** The question is built to tempt the answer that heavy friction stabilises. A setup picture fixes the physical decision before commitment, and the reveal shows the bead leaving along a line, which carries the lesson that friction slows the fall but cannot create a restoring force.
- **Purposes:** predict-then-reveal, mechanism, geometry · **Build with:** two-state illustration
- **Existing:** None in this section; the later trace-det figure never draws trajectories.
- **Text equivalent:** Setup: a bead on a hilltop with friction c = 5 and k = −4. Reveal: the bead still leaves the rest point, growing like e^{0.7t} along the unstable eigenline.

#### M11-03 · Friction slides the point along a horizontal line
**high** · effort S · static diagram · textbook · section `de-phase-plane-model` · anchor **P4** (after)
> Friction never moves the determinant, so it can never move a point across the line D = 0, where stability is lost.
- **Shows:** The (T, D) plane with two horizontal lines for the bead x″ + cx′ + kx = 0, where T = −c and D = k. The line D = 4 (valley) starts at T = 0 on the centre line and runs left through the parabola at c = 4 (critical damping) into the node region. The line D = −4 (the hilltop of the predict section) lies below D = 0 and stays in the saddle region at every c, with a marked point at c = 5 (T = −5, D = −4). Arrows show increasing c, and small portrait icons mark centre, spiral and node.
- **Why here:** The prose says friction moves a point only vertically, but T is the horizontal axis of the plane, so friction moves the point horizontally. Drawing the actual path settles the geometry and shows why the answer to the syrup question is no: no horizontal motion at D = −4 can leave the saddle region.
- **Purposes:** multi-representation, mechanism, misconception-repair · **Build with:** physics-art
- **Existing:** The existing figure is placed in a later section and has no path drawn. This is a static annotated copy of the plane for this section only, with the lesson numbers.
- **Text equivalent:** Raising friction c moves the point left along the line D = k; at k = 4 the line crosses the parabola at c = 4, and at k = −4 the point never leaves the saddle region.
- **Verify first:** The text says friction moves a point vertically in the trace direction; the trace is the horizontal axis. Report this wording to the lesson author when building.

#### M11-02 · Live phase portrait beside the trace-determinant point
**high** · effort M · interactive figure · textbook · section `trace-det-plane` · anchor **P2** (upgrade existing)
> The plane has four regions that matter. Below D = 0 is a saddle.
- **Shows:** The existing (T, D) plane with the movable point, plus a second panel that draws the phase portrait of z′ = [[0, 1], [−D, T]]z for the chosen T and D, with eigendirections when the eigenvalues are real. Both panels share the readout: the verdict, the eigenvalues and a one-line description of what trajectories do. Region labels use the same names as the portrait.
- **Interaction:** The learner drags the T and D sliders (the existing ones). The portrait redraws, and crossing the parabola T² = 4D or an axis visibly changes the portrait from spiral to node or from node to saddle.
- **Why here:** P2 asks the learner to hold four regions in mind, and the program only prints verdicts for eight pairs. The existing figure moves a dot, but the effect of moving it is a text string. Seeing the portrait change shape as the dot crosses a border turns the region list into something felt, which is the prediction the figure prompt already asks for.
- **Purposes:** multi-representation, interactive-exploration, graph-reading · **Build with:** figure-kit
- **Existing:** Upgrades the existing traceDetPlane, which has the parameter plane and a readout but no state-plane picture.
- **Text equivalent:** At the chosen T and D the point is a named kind with stated eigenvalues, and the trajectories do the named thing (spiral in, run away along one line, and so on).
- **Verify first:** The companion form [[0,1],[-D,T]] has trace T and determinant D, matching P3, so the portrait agrees with the program. Check that two panels stack on a 390 px width.

#### M11-05 · Three orbits for epsilon = −0.02, 0 and +0.02
**medium** · effort M · small multiples · textbook · section `borderline-cases` · anchor **P1** (after)
> A centre needs the trace to be exactly 0. A friction of strength 0.02, or
- **Shows:** Three phase-plane panels of x″ + εx′ + 4x = 0 started at (1, 0) and run to t = 20 on the same scale: ε = −0.02 spirals outward by about e^{0.2}, ε = 0 closes on itself, ε = +0.02 spirals in by about e^{−0.2} = 0.82. Each panel is labelled with T = −ε and marks the start and end point. Below, a small plot of the envelope against time for the three cases.
- **Why here:** The text states that a tiny trace shift changes the verdict and the final size, but the effect of 0.02 is hard to picture. At this scale the three orbits look the same for one turn and differ only after several, which is the actual lesson about the boundary and why a centre cannot be confirmed numerically.
- **Purposes:** regime-or-breakdown, graph-reading, misconception-repair · **Build with:** figure-kit
- **Existing:** None. The trace-det figure shows the point at a trace, not the orbit consequences.
- **Text equivalent:** At t = 20 the envelope has changed by about e^{0.2} for ε = −0.02, not at all for ε = 0, and by about e^{−0.2} = 0.82 for ε = +0.02.
- **Verify first:** The factor e^{±0.2} is for the envelope; check the end radius against the existing program output before quoting.

**Notes on existing visuals**

- *traceDetPlane* — Shows only the parameter plane and a verdict string; there is no state-plane picture of what a node, spiral or saddle does, and the borderline set (T = 0, D = 0, T² = 4D) is not marked as fragile. **Suggestion:** Add a live phase portrait and mark the borderline set, as L4 says.
- *de-phase-plane-model prose, P4* — The text says friction moves a point only vertically in the trace direction, but T is the horizontal axis of the plane, so friction moves the point horizontally. **Suggestion:** Correct the wording to horizontally (along the trace axis). **Checked (confirmed defect):** Checked against source on 2026-12-16. math-physics-cases-systems.mjs:112 says friction 'moves a point only vertically in the trace direction', but traceDetPlane draws T on the horizontal axis (math-figures-physics-systems.mjs:141). The word should be 'horizontally'. This is learner-visible text.

<details><summary>Sections judged better without a new visual (3)</summary>

- `de-phase-plane`: Real-world list (suspension, door closer, inverted pendulum) is motivation only; photos would be decoration, and the key idea is covered by the portrait gallery at L2.
- `de-phase-plane`: The borderline warning is covered by the perturbation spot in borderline-cases and by the boundary shading suggested for the traceDetPlane upgrade; another picture would be clutter.
- `de-phase-plane-problems`: Short numerical exercises; their needs are covered by earlier spots (the horizontal friction path and the portraits).

</details>

### `de-linearise` — Linearise a nonlinear system at a fixed point

6 spots (3 high)

#### M11-08 · Jacobian entries tied to the arrows of the vector field
**low** · effort S · static diagram · learn · anchor **L2** (after)
> Write s = s* + u with u small. The Taylor expansion of f about s* has no constant term
- **Shows:** A zoomed picture of the pendulum phase plane near s* = (π, 0) with shifted axes u₁ = θ − π and u₂ = ω, the small vector field of f drawn as arrows, and beside it the 2 x 2 matrix J = [[0, 1], [4, 0]] with each entry coloured and linked to the arrow component it controls: ∂f₂/∂θ = −(g/L) cos π = +4 coloured like the arrow component that grows with u₁. A caption states that the error shrinks like \|u\|².
- **Why here:** Jᵢⱼ = ∂fᵢ/∂sⱼ is the densest notation in the lesson, and the text calls it the tangent-plane approximation with one equation per component. A picture that ties each entry to a visible rate of change of an arrow makes the Jacobian less of a recipe.
- **Purposes:** notation-decoding, geometry · **Build with:** physics-art
- **Existing:** None. Optional: merge into the portrait spot as a zoom view if effort is a concern.
- **Text equivalent:** Near (π, 0) the vector field is approximately the arrows of u′ = Ju with J = [[0, 1], [4, 0]].

#### M11-07 · Pendulum phase portrait with linear patches at each fixed point
**high** · effort L · interactive figure · learn · anchor **L3** (beside)
> For the pendulum, J = [[0, 1], [−(g/L) cos θ*, −c]]. At the bottom cos θ* = 1, so D = g/L > 0
- **Shows:** The (θ, ω) phase plane for θ″ = −(g/L) sin θ − cθ′ with g/L = 4, θ from −2π to 2π and ω from −4 to 4. Fixed points at θ = 0 and ±2π (bottom) and θ = ±π (top). Around the bottom a small patch shows the Jacobian [[0, 1], [−4, −c]] and its portrait (centre when c = 0, stable spiral for small c); around θ = π a patch shows [[0, 1], [4, −c]] with its saddle and eigenlines. Full-system trajectories are drawn on top, and the saddle eigenlines are extended as the boundary between swinging and tumbling.
- **Interaction:** A slider for damping c (0 to 1) and a click or drag to choose an initial state, which draws the trajectory; a toggle shows or hides the linear patches.
- **Why here:** The lesson says that near a fixed point the real portrait is a distorted copy of the linear one, and that this is local. No existing picture shows a nonlinear portrait, the Jacobian patches, or the saddle boundary that L4 mentions; the time-series figure shows only the bottom. Seeing the saddle at the top and the swing-or-tumble boundary makes local versus global concrete.
- **Purposes:** geometry, multi-representation, new-concept, regime-or-breakdown · **Build with:** figure-kit
- **Existing:** The pendulumLinearised figure shows angle against time from rest at the bottom only. This is the state-plane view and adds the top.
- **Text equivalent:** Phase portrait of the pendulum: closed or spiralling orbits around θ = 0, a saddle at θ = π whose eigenlines separate swinging from tumbling, with the linear matrix shown at each fixed point.
- **Verify first:** Match the Python example parameters (g/L = 4, damping 0 and 0.6). The layout must work at 390 px.

#### M11-09 · Spinning hoop: setup and the rest angles
**medium** · effort S · two-state predict/reveal · textbook · section `de-linearise-predict` · anchor **P3** (beside)
> Decide what happens to a bead resting at the bottom when the hoop is spun at Ω = 5 rad/s and the bead is nudged.
- **Shows:** Setup: a vertical hoop of radius R with a bead at the bottom, a rotation arrow about the vertical diameter labelled Ω = 5 rad/s, the angle θ measured from the bottom, and g/R = 16 s⁻² written beside it. Reveal: the same hoop with the bead at the two new rest angles θ* = ±0.876 rad (50.2°), the bottom marked unstable, and a small plot of f(θ) = sin θ (25 cos θ − 16) with zero crossings at 0, ±0.876 and π.
- **Why here:** The set-up (a hoop spinning about a vertical diameter, with θ in the rotating frame) is hard to read from words. The setup picture fixes what θ is before the prediction, and the reveal shows that the bead moves out to a new rest angle instead of simply falling.
- **Purposes:** predict-then-reveal, geometry, mechanism · **Build with:** two-state illustration
- **Text equivalent:** Setup: a bead at the bottom of a hoop spinning at 5 rad/s. Reveal: the bottom is unstable and the bead settles about θ* = 0.876 rad.

#### M11-10 · Rest angles and their stability against spin rate
**high** · effort M · interactive figure · textbook · section `de-linearise-model` · anchor **P2** (after)
> At the bottom θ* = 0, f′ = Ω² − g/R = 25 − 16 = 9 > 0. The Jacobian of the first-order system is [[0, 1], [9, 0]]
- **Shows:** A bifurcation diagram: Ω² on the horizontal axis from 0 to 36 s⁻², θ* on the vertical axis. The bottom branch θ* = 0 is solid (stable) up to Ω² = 16 and dashed (unstable) beyond; the top branch θ* = π is dashed throughout; two new solid branches θ* = ±arccos(16/Ω²) appear at Ω² = 16. A marker at Ω² = 25 shows the text values: f′(0) = 9, f′(θ*) = −14.76, frequency 3.84 rad/s. A readout lists f′ and the verdict on each branch.
- **Interaction:** A slider for Ω moves the marker; the readout updates f′ at every rest angle and the type (saddle or centre).
- **Why here:** The model section gives numbers for Ω = 5, P4 mentions the borderline Ω² = g/R, and the problems use Ω = 3 and 4. A single picture of where rest angles exist and which are stable lets one parameter explain all those cases, and shows why Ω = 4 is the borderline where the linearisation is silent.
- **Purposes:** interactive-exploration, regime-or-breakdown, graph-reading · **Build with:** figure-kit
- **Text equivalent:** Below Ω² = 16 the bottom is the only stable rest angle; above it the bottom is a saddle and two rest angles at ±arccos(16/Ω²) are centres.
- **Verify first:** The friction problem turns the new centre into a spiral; an optional damping control could cover it.

#### M11-11 · Competition model: nullclines and the coexistence point
**low** · effort M · static diagram · textbook · section `jacobian-by-hand` · anchor **P2** (beside)
> The competition model x′ = x(1 − x − ay) and y′ = y(1 − y − bx) has a fixed point with both species present
- **Shows:** The (x, y) quadrant for a = 0.5, b = 0.4 with the nullclines x = 0, y = 0, 1 − x − 0.5y = 0 and 1 − y − 0.4x = 0, the fixed points (0, 0), (1, 0), (0, 1) and the coexistence point (x*, y*) = (0.625, 0.75) where the two non-trivial nullclines cross, a few arrows for the flow in each region, and the matrix [[−x*, −ax*], [−by*, −y*]] written at the crossing.
- **Why here:** The section asks the learner to find a fixed point and simplify the Jacobian, but no picture shows where the point is or why the brackets vanish: it is where two nullclines cross. It is also the only place in the lesson where a system has several fixed points to classify.
- **Purposes:** geometry, worked-example-step, new-concept · **Build with:** graph data
- **Text equivalent:** The two non-trivial nullclines cross at (0.625, 0.75); the other three fixed points lie on the axes.
- **Verify first:** Values from x* = (1 − a)/(1 − ab) = 0.5/0.8 and y* = (1 − b)/(1 − ab) = 0.6/0.8; check against the program output.

#### M11-12 · Linear centre against the real inward spiral in the phase plane
**high** · effort M · comparison · textbook · section `where-linearisation-fails` · anchor **P1** (upgrade existing)
> For x′ = −x r² − y, y′ = −y r² + x, with r² = x² + y², the Jacobian at the origin is
- **Shows:** Two phase-plane panels from the start (1, 0): the left shows the linear prediction, a circle of radius 1 closed on itself; the right shows the true trajectory spiralling in, with radius r₀/√(1 + 2r₀²t) marked at the four times the program tests, and a small graph of r against t comparing the t^{−1/2} decay with an exponential.
- **Interaction:** A time slider moves a dot along both orbits at once and shows the radius from each in the readout.
- **Why here:** The only visual placed here is the pendulum time series, a different example that does not show a centre failing. The text relies on r′ = −r³, which the learner cannot check by eye; a phase-plane comparison shows one matrix with two outcomes, and the slow t^{−1/2} decay is the point hardest to feel.
- **Purposes:** regime-or-breakdown, misconception-repair, graph-reading · **Build with:** figure-kit
- **Existing:** The pendulumLinearised figure compares the pendulum time series and does not cover the borderline centre. It suits the Learn lesson better; consider keeping it there and adding this as a second figure.
- **Text equivalent:** From (1, 0) the linear system circles at radius 1 forever, while the real system spirals in with r = 1/√(1 + 2t).
- **Verify first:** The Learn L4 system has the opposite rotation sense (x′ = y − …); use the section system for this figure.

**Notes on existing visuals**

- *pendulumLinearised* — A time-series comparison from rest at the bottom. It does not show the saddle at the top or a borderline centre, yet it is placed on where-linearisation-fails, whose text is about a centre that spirals in. **Suggestion:** Keep it in the Learn lesson, where the text is about the pendulum, and use a phase-plane figure for where-linearisation-fails.

<details><summary>Sections judged better without a new visual (3)</summary>

- `de-linearise`: Setting-up paragraph; the portrait spot at L3 does the job, and a second figure this early would crowd the lesson.
- `de-linearise`: The saddle boundary is shown by the portrait spot at L3 and the centre failure by the where-linearisation-fails spot; avoid duplicating.
- `de-linearise-problems`: Questions are numerical and covered by the bifurcation-diagram spot (Ω = 3, 4 and 5 are marks on it).

</details>

### `de-generalised-eig` — Find normal modes from K φ = λ M φ

5 spots (3 high)

#### M11-15 · Pluck one cart: irregular motion built from three clean modes
**medium** · effort M · interactive figure · learn · anchor **L1** (after)
> Three carts on a frictionless track are joined to each other and to the walls by identical springs.
- **Shows:** The three-cart chain (m, 2m, m) with the first cart displaced, and below it the displacement traces x₁(t), x₂(t), x₃(t), which look irregular. A second row shows the same motion split into the three mode traces at frequencies 0.618, 1.414 and 1.618 (units of √(k/m)), with bars for the energy in each mode, constant in time.
- **Interaction:** A choice of start (pluck the first cart, pluck the middle cart, or start in one mode) and a time slider; the chain, the traces and the mode bars update together.
- **Why here:** L1 opens with the claim that irregular motion is a sum of special in-step motions. The learner has no picture of the irregularity or of the decomposition, and a pluck-one-cart start makes the claim visible before the maths.
- **Purposes:** mechanism, multi-representation, predict-then-reveal · **Build with:** figure-kit
- **Existing:** chainModes shows one mode at a time with a phase slider, not the sum or the decomposition of a general start. This extends it.
- **Text equivalent:** Plucking cart 1 gives irregular motion on all three carts; splitting it into three modes gives three steady oscillations with constant energy each.
- **Verify first:** Mode amplitudes aₖ = φₖᵀMx(0) need mass-normalised mode shapes.

#### M11-16 · Three modes of CO2, including the one that is not a vibration
**high** · effort S · annotated illustration · both · anchor **L4** (after)
> The same method applies to molecules. Take carbon dioxide as three masses on a line, O–C–O,
- **Shows:** Three rows, each an O–C–O line of balls joined by two springs, with displacement arrows: translation φ = (1, 1, 1) with ω = 0 and the label no restoring force; symmetric stretch φ = (1, 0, −1) with the carbon still and ω² = k/m_O; asymmetric stretch φ = (1, −2m_O/m_C, 1) = (1, −2.67, 1) for masses 16 and 12, with ω² = k(1/m_O + 2/m_C), and a note on the model ratio 1.91 against the measured ratio near 1.75.
- **Why here:** The three vectors are given as lists of numbers, and the zero-eigenvalue mode is a surprise (a mode that is not a vibration). Arrow diagrams make the still carbon and the carbon moving against the oxygens readable at once and show why the asymmetric stretch is stiffer. The textbook section free-molecule uses the same picture, so build it once for both surfaces.
- **Purposes:** new-concept, geometry, real-world-anchor, scale-or-magnitude · **Build with:** physics-art
- **Existing:** chainModes has walls and cannot show a zero mode.
- **Text equivalent:** Three arrow diagrams of O–C–O: all three atoms shift together (zero frequency), the oxygens move oppositely with the carbon still, and the oxygens move together against the carbon.
- **Verify first:** The packet already flags the measured band positions (about 2349 and 1340 cm⁻¹) as needing a spectroscopy source; keep that note in any caption.

#### M11-13 · Two-floor building: setup, then the two sway patterns
**high** · effort S · two-state predict/reveal · textbook · section `de-generalised-eig-predict` · anchor **P3** (beside)
> Before calculating, picture the slow pattern. Do the two floors move together or in opposition, and which floor moves farther?
- **Shows:** Setup: a side view of a two-storey frame, with the lower floor of mass 2m on a spring k to the ground and the upper floor of mass m on a second spring k above it, displacements x₁ and x₂ marked with a sign convention (right is positive). Reveal: two copies of the frame deformed in the two patterns, the slow one with both floors leaning the same way and the upper floor 1.41 times farther (φ = (1, √2)), and the fast one with the floors opposed (φ = (1, −√2)), with periods 1.16 s and 0.48 s for k/m = 100 s⁻².
- **Why here:** The prediction question is about a spatial pattern, and the text supplies only symbols. A drawn building anchors x₁, x₂ and the masses, and a reveal pair lets the learner compare their guess with a shape instead of a pair of numbers. The setup must come before commitment and the reveal after.
- **Purposes:** predict-then-reveal, mechanism, real-world-anchor · **Build with:** two-state illustration
- **Existing:** chainModes covers three carts between walls, not this two-floor system with a lighter top floor.
- **Text equivalent:** Setup: two floors on springs with masses 2m and m. Reveal: the slow mode has both floors moving the same way with the top floor 1.41 times farther, and the fast mode has them opposed.
- **Verify first:** Keep labels consistent with the problem set, which says the top floor moves 1 cm and the lower 0.71 cm in the slow mode.

#### M11-14 · Perpendicular only after the masses are stretched in
**high** · effort M · static diagram · textbook · section `de-generalised-eig-model` · anchor **P3** (after)
> The two shapes are orthogonal in the mass-weighted product: 2m·(1)(1) + m·(√2)(−√2) = 2m − 2m = 0.
- **Shows:** Left panel: the (x₁, x₂) plane with the mode vectors φ₁ = (1, √2) and φ₂ = (1, −√2), which meet at about 109.5° in the plain picture, with the plain dot product −1. Right panel: the same two vectors after the rescale y = M^{1/2}x (axes scaled by √(2m) and √m), where they meet at a right angle, labelled with the weighted product 0. The energy ellipse 2m x₁² + m x₂² = const in the left panel becomes a circle on the right.
- **Why here:** The text says the weight is needed, but a learner can only accept it. Showing that unequal masses stretch the axes, and that after the rescale the two modes are at a right angle, explains the weighted product and the symmetric route S = M^{−1/2}KM^{−1/2} in one picture.
- **Purposes:** geometry, notation-decoding, misconception-repair · **Build with:** figure-kit
- **Existing:** The chainModes figure in the next section reports the two products as numbers but draws no geometry.
- **Text equivalent:** In the plain plane the modes (1, √2) and (1, −√2) are not at right angles; after scaling the axes by √(2m) and √m they are.
- **Verify first:** Plain cosine of the angle is −1/3, about 109.5°. Confirm before printing.

#### M11-17 · Two frequencies as the top floor gets lighter
**low** · effort S · plot · textbook · section `de-generalised-eig-problems` · anchor **questions** (after)
> Let the top floor become very light. Predict what happens to the two frequencies.
- **Shows:** The two floor frequencies in rad/s against the top-floor mass m₂/m (log scale, 0.01 to 2) with k/m = 100 s⁻² and lower mass 2m. The lower curve tends to 7.07 rad/s (dashed asymptote √(k/2m)), the upper grows without limit as m₂ → 0. A marker at m₂ = m shows 5.41 and 13.07 rad/s.
- **Interaction:** A slider for the top-floor mass moves the marker and shows both mode shapes as small bars.
- **Why here:** The problem asks for a prediction about a limit, and the answer is a pair of curves, one finite and one divergent. Seeing them explains why a light floor rides on the heavy one.
- **Purposes:** graph-reading, regime-or-breakdown, interactive-exploration · **Build with:** graph data
- **Text equivalent:** As the top floor mass goes to zero, the lower frequency tends to 7.07 rad/s and the higher grows without limit.
- **Verify first:** Compute the curves from det(K − λM) = 0 with M = diag(2m, m₂).

**Notes on existing visuals**

- *chainModes* — Models three masses between two walls, matching Learn L1 to L3 but not the building or CO2 examples; the bars show mode shapes with no energy or decomposition. **Suggestion:** Keep it for Learn and mass-weighted-product; add the building and molecule pictures as separate illustrations.

<details><summary>Sections judged better without a new visual (4)</summary>

- `de-generalised-eig`: The weighted inner product is pictured by the textbook model-section spot; L2 derives the equations from Newton and a drawing would repeat the L1 and L3 figures.
- `de-generalised-eig`: The existing chainModes figure already shows the three modes and the products; the L1 spot covers the decomposition.
- `mass-weighted-product`: The existing chainModes figure does the job; the geometric picture is placed in the model section where the numbers arise. See observation.
- `free-molecule`: Covered by the CO2 mode diagram (surface both, anchored at Learn L4).

</details>

## Fourier series and PDEs

### `de-function-inner-product` — Treat functions as vectors

7 spots (2 high)

#### M12-03 · Projecting an arrow and projecting a function, side by side
**medium** · effort M · comparison · learn · anchor **L3** (after)
> On [0, L] the modes φₙ(x) = sin(nπx/L) are orthogonal to each other.
- **Shows:** Left panel: a 2D vector v, a non-unit direction φ, the projection cφ with c = (v·φ)/(φ·φ), and the leftover v − cφ drawn at a right angle. Right panel: u(x) = x(1−x), the mode φ₁ = sin(πx), the scaled copy c₁φ₁ with c₁ = 2∫uφ₁ dx, and the leftover curve u − c₁φ₁ with a readout ⟨leftover, φ₁⟩ = 0. Matching labels connect v·φ ↔ ⟨f, φₙ⟩, φ·φ ↔ L/2, leftover ⟂ φ.
- **Why here:** L3 states the recipe cₙ = ⟨f, φₙ⟩/⟨φₙ, φₙ⟩ and the least-squares claim by analogy with the orthonormal-frame lesson. A paired picture makes 'the division by ‖φₙ‖² that a vector that is not unit length needs' visible and gives the abstract 'leftover is orthogonal' a geometric anchor.
- **Purposes:** transfer-bridge, geometry, notation-decoding · **Build with:** figure-kit
- **Existing:** functionProjection shows shape and partial sum but not the arrow analogy or the leftover; this does a different job (bridge to Linear Algebra).
- **Text equivalent:** For an arrow and for the function x(1−x), the leftover after subtracting the projection onto a mode has zero inner product with that mode.

#### M12-04 · Same pair, different interval: orthogonal or not
**high** · effort M · interactive figure · learn · anchor **L4** (after)
> Two warnings. First, orthogonality belongs to a pair of functions together with an interval.
- **Shows:** The product f·g of a chosen pair (sin x with cos 2x, or sin x with sin 2x) on an x axis from −π to π, with the signed area shaded between two draggable endpoints a and b and a readout of ⟨f, g⟩ = ∫ f g dx. Presets: [−π, π] gives 0, [0, π] gives −2/3 for sin x and cos 2x; sin x and sin 2x give 0 on [0, π] and a nonzero value on [0, 2].
- **Interaction:** Select pair and interval preset or the two endpoints; the shaded positive and negative regions and the printed integral update. Predict first: is sin x · cos 2x orthogonal on [0, π]?
- **Why here:** L4 gives four numerical claims about pairs and intervals in prose. Seeing the cancelling lobes survive or not as the interval changes turns 'orthogonality is a property of pair plus interval' from a rule into something the learner has watched fail. The quoted −2/3 is checked by the readout.
- **Purposes:** misconception-repair, regime-or-breakdown, interactive-exploration · **Build with:** figure-kit
- **Existing:** None. functionProjection fixes the interval to [0, 1].
- **Text equivalent:** The inner product of sin x and cos 2x is 0 on [−π, π] and −2/3 on [0, π], shown as areas above and below the axis that cancel only on the full interval.

#### M12-05 · Leaning functions and their Gram–Schmidt replacements
**low** · effort S · small multiples · learn · anchor **L4** (after)
> For 1, x and x² on [0, 1], which lean on each other heavily, the recipe rebuilds the wrong function
- **Shows:** Two rows on [0, 1]: top 1, x, x² (curves all rising together); bottom 1, x − 1/2, x² − x + 1/6 with each curve crossing zero and a small 3×3 table of ⟨·,·⟩ values (nonzero off-diagonals on top, zero below).
- **Why here:** The text only names the failure and the cure. A static before/after shows what 'lean on each other' means (all curves positive and growing) and what the orthogonal replacements look like, supporting the second experiment without duplicating it.
- **Purposes:** misconception-repair, summary-or-recap · **Build with:** graph data
- **Existing:** The text refers to an experiment; no figure is registered for it in this lesson.
- **Text equivalent:** The functions 1, x, x² overlap with nonzero inner products on [0, 1], while 1, x − 1/2, x² − x + 1/6 have all off-diagonal inner products equal to zero.
- **Verify first:** Compute the off-diagonal inner products before drawing (for example ⟨1, x⟩ = 1/2, ⟨x, x²⟩ = 1/4).

#### M12-02 · Two string shapes, then their product
**medium** · effort S · two-state predict/reveal · textbook · section `de-function-inner-product-predict` · anchor **P1** (before)
> Pull a 1 m string into a single smooth hump, sin(πx). Pull another into a shape with one hump up
- **Shows:** Setup state: sin(πx) and sin(2πx) on 0 to 1 m on one axis, with ten midpoint strips marked. Reveal state: the pointwise product sin(πx)·sin(2πx) with the positive half (0 to 0.5 m) and negative half (0.5 to 1 m) shaded in two colours, and ten stem values whose sum is printed as 0 (to rounding). Caption: the cancellation lives in the shapes.
- **Why here:** P1 and P2 ask the learner to predict that the sum vanishes and then note that every entry is positive in one half and negative in the other. A setup picture before the prediction and a signed-area reveal afterwards makes the 'cancellation in the shapes themselves' concrete before the inner product is introduced.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Existing:** None in this section.
- **Text equivalent:** The product of sin(πx) and sin(2πx) on a 1 m string is positive on the left half and negative on the right half, and the ten-strip sum is zero.
- **Verify first:** Check that midpoint ten-strip sum of sin(πx)·sin(2πx) is zero to rounding (it is by antisymmetry about x = 1/2).

#### M12-01 · A function as a list of n heights, and the dot product that needs Δx
**high** · effort M · interactive figure · both · section `sampled-dot-to-integral` · anchor **L2** (after)
> Sample u at n points x₁, …, xₙ. The list (u(x₁), …, u(xₙ)) is a vector in n dimensions
- **Shows:** Two functions f(x)=x and g(x)=x² on [0,1] drawn as curves, with n midpoint stems under each (the sampled vector) and a strip of the products f(xᵢ)g(xᵢ) as thin bars of width Δx. A readout shows the raw sum Σ f g (grows with n), the scaled sum Σ f g Δx (settles to 1/4), and the error against 1/4. Optional second select swaps in sin(πx), sin(2πx) so the scaled sum sits at 0.
- **Interaction:** Slider n = 2, 4, 8, 16, 64: the stems thin out, the raw sum grows in proportion to n while the Δx-weighted sum converges. Predict first: does the raw dot product settle as n grows?
- **Why here:** L2 asks the learner to accept 'a function is a vector with n entries' and then that the dot product must be rescaled. Both moves are abstract in words. Seeing the stems turn into strips shows why Δx appears and why the limit is an integral. The same figure serves the textbook section sampled-dot-to-integral, which has only a Python printout.
- **Purposes:** new-concept, multi-representation, mechanism · **Build with:** figure-kit
- **Existing:** None. functionProjection starts after the inner product is accepted; nothing draws the sampled vector or the Riemann strips.
- **Text equivalent:** With n samples of x and x² on [0,1] the raw sum of products is a number that grows with n, while the sum times Δx = 1/n is within a stated error of 0.25.

#### M12-06 · Coefficient bars and the leftover curve beside the projection plot
**medium** · effort M · small multiples · textbook · section `project-onto-modes` · anchor **P2** (upgrade existing)
> The third line is the least-squares check. After the first six modes are subtracted
- **Shows:** Add to functionProjection: a bar chart of c₁…c₆ for the selected shape (for the triangle plucked at 0.3: values from 2 sin(nπa)/(π² n² a(1−a))) and a second small plot of the leftover f − partial sum with the six overlaps ⟨leftover, φₙ⟩ listed (≈0).
- **Interaction:** Uses the existing shape select and mode slider; bars light up as modes are added.
- **Why here:** P1 and P2 describe a list of coefficients and a list of leftover overlaps that exist only as printed numbers. The figure draws the shape and the sum, but not the coefficients or the leftover that the text relies on, so the 'zero overlap' claim has no picture.
- **Purposes:** multi-representation, graph-reading · **Build with:** figure-kit
- **Existing:** Extends functionProjection; the text result string already lists coefficients and overlap, only as text.
- **Text equivalent:** The first six coefficients of the selected shape are listed, and the leftover after subtracting them has overlap at most the printed value with every mode used.

#### M12-07 · Two modes that share four sample points
**medium** · effort S · static diagram · textbook · section `de-function-inner-product-problems` · anchor **questions** (inside worked reasoning)
> Four midpoint samples are taken of sin(5πx/L) and of sin(3πx/L). What do you notice
- **Shows:** sin(3πx/L) and sin(5πx/L) on [0, L] drawn as two curves in different styles, with the four midpoint samples marked as dots lying on both curves at 0.924, −0.383, −0.383, 0.924.
- **Why here:** The answer says 'the four numbers are the same'. One drawing makes it obvious that two different shapes thread the same dots, and it previews the aliasing picture of de-fourier-complex.
- **Purposes:** worked-example-step, transfer-bridge, regime-or-breakdown · **Build with:** two-state illustration
- **Existing:** None here; dftTone in the later lesson covers aliasing of spectra, not this sample-point view.
- **Text equivalent:** Both sin(3πx/L) and sin(5πx/L) pass through the same four midpoint samples 0.924, −0.383, −0.383, 0.924.

**Notes on existing visuals**

- *functionProjection* — It draws the shape and partial sum and prints coefficients, but the coefficients themselves and the orthogonal leftover that the text emphasises are not drawn. It is also placed at lesson level and in project-onto-modes, not near the L3 derivation. **Suggestion:** Add a coefficient bar chart and a small leftover curve (M12-06) and consider placing the figure after L3.

<details><summary>Sections judged better without a new visual (3)</summary>

- `de-function-inner-product`: Opening paragraph; the guitar string setup is covered by the later stages and an extra picture would duplicate the textbook predict spot.
- `de-function-inner-product-model`: Covered by M12-01, M12-03 and the existing functionProjection; the worked example is two-term arithmetic that needs no diagram.
- `de-function-inner-product-predict`: The Bernoulli, Euler and d'Alembert note is a history item; a portrait would be decoration and the packet gives no source.

</details>

### `de-fourier-series` — Write a periodic function as a Fourier series

9 spots (3 high)

#### M12-09 · Shift by π: which harmonics flip sign
**high** · effort M · interactive figure · learn · anchor **L2** (after)
> The missing even harmonics come from a symmetry, f(x + π) = −f(x), not from an accident
- **Shows:** On [−2π, 2π], the square wave f(x) with its copy shifted by π and the negation −f(x) drawn so they coincide. Below, sin(nx) for a selected n (1 to 6) with the π-shifted copy: for odd n the shifted curve equals −sin nx, for even n it equals sin nx. A readout states (−1)ⁿ and whether the harmonic is allowed.
- **Interaction:** Select n; the sine, its shifted copy and the sign are shown. Predict first: does sin 4x change sign when shifted by π?
- **Why here:** The sentence about sin(n(x+π)) = (−1)ⁿ sin nx is the key to the checkpoint and is hard to see algebraically. Overlaying the shifted copy lets the learner see why only odd harmonics are compatible with f(x+π) = −f(x).
- **Purposes:** geometry, worked-example-step, predict-then-reveal · **Build with:** figure-kit
- **Text equivalent:** Shifting sin(nx) by π multiplies it by (−1)ⁿ, so only odd n obey f(x + π) = −f(x).

#### M12-08 · Generator, amplifier, spectrum analyser
**medium** · effort S · real-world photo or schematic · both · section `de-fourier-series-predict` · anchor **L1** (before)
> A function generator drives a speaker with a ±1 V square wave at 100 Hz.
- **Shows:** Block schematic: generator → amplifier with a bandwidth cutoff → speaker, with a tap to a spectrum analyser. Beside it a time trace of the ±1 V square wave and a line spectrum at 100, 300, 500 Hz with heights 1, 1/3, 1/5 (relative to the fundamental), the 9th and later lines greyed when the amplifier passes only a few.
- **Why here:** The lesson and the textbook predict section open with a device chain and a spectrum that the learner never sees. A schematic that ties the waveform to its line spectrum sets up the central picture, 'a signal is a list of harmonic heights', before any formulas.
- **Purposes:** real-world-anchor, multi-representation · **Build with:** static diagram
- **Existing:** squareWavePartial shows only the waveform side. This adds the spectrum and the equipment.
- **Text equivalent:** A 100 Hz square wave of ±1 V has spectral lines at 100, 300 and 500 Hz with heights in the ratio 1 to 1/3 to 1/5.

#### X-23 · Michelson & Stratton 1898 mechanical harmonic analyser and Gibbs spike trace
**high** · effort L · historical image · textbook · section `de-fourier-series-predict` · anchor **margin** (beside)
> Henry Wilbraham noticed in 1848 that partial sums of a square wave overshoot the jump.
- **Shows:** Historical 1898 photograph or drawing of Albert Michelson and Samuel Stratton's 80-spring mechanical harmonic analyser alongside its ink-drawn 80-term square-wave trace displaying the mysterious corner ears that prompted J. Willard Gibbs's 1898-1899 Nature letters.
- **Why here:** The margin explicitly tells the story of Michelson's mechanical harmonic analyser sparking Gibbs's letters. Seeing an 80-spring brass machine actually draw the 9% Gibbs overshoot proves the spike is mathematical reality, not a computer floating-point bug.
- **Purposes:** historical-biographical, real-world-anchor, regime-or-breakdown · **Build with:** history strip image
- **Existing:** squareWavePartial shows a clean interactive SVG partial sum; the historical machine + ink trace anchors its discovery.
- **Text equivalent:** Historical photograph of Michelson and Stratton's 1898 mechanical harmonic analyser and its ink trace of an 80-harmonic square wave exhibiting sharp overshoot ears at each step.
- **Verify first:** Verify public-domain status of Michelson & Stratton (1898) American Journal of Science / Philosophical Magazine plates (published 1898, pre-1929 US PD; verify scan source and exact harmonic count shown in the chosen plate before captioning).

#### M12-15 · Michelson's harmonic analyser and Gibbs's letters
**low** · effort L · historical image · textbook · section `de-fourier-series-predict` · anchor **margin** (beside)
> Henry Wilbraham noticed in 1848 that partial sums of a square wave overshoot the jump.
- **Shows:** A public-domain image or engraving of Michelson and Stratton's harmonic analyser or the 1898 Nature letter page, with a caption of date and source.
- **Why here:** The margin note names a machine that physically sums harmonics, which suits the topic. It is optional since the existing text and figure already carry the idea.
- **Purposes:** historical-biographical, real-world-anchor · **Build with:** history strip image
- **Existing:** History strip is text only.
- **Text equivalent:** Photograph or engraving of a mechanical harmonic analyser used to sum Fourier components.
- **Verify first:** Find a public-domain scan and confirm provenance and licence. The note names Michelson's analyser, but the packet gives no source image, so confirm the instrument and date before captioning.

#### M12-10 · Coefficient as signed area: f times sin nx
**medium** · effort M · small multiples · textbook · section `de-fourier-series-model` · anchor **P2** (after)
> The square wave is odd, so every cosine integral vanishes. Integrating sin nx over a half period
- **Shows:** Three panels for n = 1, 2, 3: the square wave over −π..π, the factor sin nx, and the product f·sin nx with the net area shaded. Panels n=1 and n=3 show one-sign lobes (area 4/n·...), n=2 shows equal positive and negative lobes cancelling. Same row with f·cos nx for n=1 showing symmetric cancelling lobes.
- **Why here:** P2 says cosines vanish by oddness and sin nx integrates to 4/(nπ) for odd n, 0 for even n. These are claims about areas that never get drawn; the picture makes 'coefficient = projection = overlap area' visible and explains the 1/n fall.
- **Purposes:** graph-reading, notation-decoding · **Build with:** figure-kit
- **Text equivalent:** The product of the square wave with sin nx has net area bn·π equal to 4/n for odd n and zero for even n, and the product with cos nx cancels for every n.

#### M12-12 · The ramp and its periodic extension
**low** · effort S · static diagram · textbook · section `de-fourier-series-model` · anchor **worked** (inside worked reasoning)
> Find the Fourier coefficients of f(x) = x on (−π, π), extended periodically.
- **Shows:** f(x) = x drawn on (−π, π) in a solid colour, then repeated over −3π..3π in a lighter tone, so the jumps from π to −π at x = ±π, ±3π are visible. The jump height 2π is marked, and the first three terms 2, −1, 2/3 appear in a legend.
- **Why here:** The worked answer says the 1/n decay comes 'because the periodic extension jumps from π to −π at the ends'. Learners tend to see a straight line with no jump; drawing the extension makes the reason visible.
- **Purposes:** worked-example-step, geometry · **Build with:** static diagram
- **Text equivalent:** The periodic extension of f(x) = x on (−π, π) is a sawtooth that jumps by 2π at every odd multiple of π.

#### M12-11 · Square, triangle and smooth wave: waveform and spectrum
**high** · effort M · small multiples · both · section `coefficients-by-projection` · anchor **L4** (after)
> How fast the amplitudes fall depends on how smooth f is. A jump gives amplitudes of order 1/n
- **Shows:** Three rows, each with one period of a square wave, a triangle wave and a smooth periodic wave (the Learn lesson's third wave) at left, and a log-scale bar plot of amplitude against n at right with the guide slopes 1/n and 1/n² drawn. The ninth harmonic is marked: 1/9, 1/81 and about 10⁻⁸ of the first. Section equation M2 (aₙ n² = −4/π) is shown as a flat line for the triangle.
- **Interaction:** Optional select for waveform; otherwise static.
- **Why here:** The key message is 'smoothness sets the decay'. A comparison of three waves with their spectra on a common log axis gives the 1, 1/9, 1/81 and 10⁻⁸ numbers at a glance and shows why a corner needs fewer modes than a jump, a point used later for the plucked string and heat flow.
- **Purposes:** multi-representation, graph-reading, scale-or-magnitude, summary-or-recap · **Build with:** figure-kit
- **Existing:** squareWavePartial treats only the square wave. The Learn lesson refers to a second experiment with these three waves but no figure is registered.
- **Text equivalent:** Amplitudes at harmonic 9 relative to harmonic 1 are 1/9 for the square wave, 1/81 for the triangle wave and about 10⁻⁸ for the smooth wave.
- **Verify first:** Confirm the smooth wave used in the lesson's second experiment (not in the packet) before choosing its formula.

#### M12-13 · Where the squared error lives: narrow spike, small area
**medium** · effort M · small multiples · both · section `parseval-and-gibbs` · anchor **P2** (upgrade existing)
> The same partial sum overshoots the jump by about 9 % at every N, which the figure shows.
- **Shows:** Add to squareWavePartial a second panel with (f − S_N)² over one period for N = 5 and for the chosen N, with the area shaded and a readout of the mean-square error 1 − ½Σ(4/nπ)² (the lesson's 0.26 at N = 5 and 0.063 at N = 101). A tiny line plot against N compares rms error (falling) with the peak error 0.179 (flat).
- **Interaction:** Reuse the existing N slider. Predict first: if the peak never lowers, does the area under the squared error?
- **Why here:** L3 and P2 claim two kinds of convergence at once, and say the spike's contribution to the mean square is small and shrinks. The figure shows the spike but not the squared error that Parseval measures, so the central comparison is stated, not seen.
- **Purposes:** regime-or-breakdown, graph-reading, multi-representation · **Build with:** figure-kit
- **Existing:** squareWavePartial shows the partial sum and the near-jump view; this adds the error view and the rms-versus-peak comparison.
- **Text equivalent:** As N grows the peak of the partial sum stays about 1.179 while the shaded area of the squared error and the rms error shrink.

#### M12-14 · Line spectrum of the 200 Hz, ±1.5 V square wave with the 2 kHz cutoff
**low** · effort S · plot · textbook · section `de-fourier-series-problems` · anchor **P1** (before)
> A function generator makes a square wave of height ±1.5 V at 200 Hz.
- **Shows:** Bar spectrum with lines at 200, 600, 1000, … 2200 Hz with heights 4h/(nπ) for h = 1.5 V (1.91, 0.637, 0.382 …), a vertical cutoff at 2 kHz with the lines up to 1800 Hz shaded as passed, and the 600 Hz line highlighted at 0.637 V.
- **Why here:** The three questions are about reading a spectrum: amplitudes at specific harmonics, power fraction, passed harmonics. A drawn spectrum with the cutoff lets the learner see which lines count before computing.
- **Purposes:** real-world-anchor, graph-reading · **Build with:** graph data
- **Existing:** Reuses the line-spectrum motif suggested in M12-08; do not build twice.
- **Text equivalent:** The 200 Hz fundamental has amplitude 6/π V and the 600 Hz line has 2/π ≈ 0.637 V, and harmonics up to 1800 Hz pass the 2 kHz limit.
- **Verify first:** Harmonic 10 would be 2000 Hz but is even, so the passed list is 1, 3, 5, 7, 9 (answer key is consistent).

**Notes on existing visuals**

- *squareWavePartial* — Good for the overshoot, but it draws only the waveform. The spectrum (the heights 1, 1/3, 1/5) that the Learn opening talks about and the squared error that Parseval measures are absent. **Suggestion:** Add an optional spectrum panel and squared-error panel (M12-13, M12-08).

<details><summary>Sections judged better without a new visual (3)</summary>

- `de-fourier-series`: Fully served by M12-11; no additional visual needed for the completeness remark.
- `coefficients-by-projection`: The 1/n² decay of the triangle wave is covered by the comparison in M12-11; a second figure would repeat it.
- `parseval-and-gibbs`: Already has squareWavePartial; the improvement is M12-13 rather than a new spot.

</details>

### `de-fourier-complex` — Use complex exponentials and the discrete Fourier transform

7 spots (2 high)

#### M12-19 · Roots of unity and the winding picture of X_k
**medium** · effort M · interactive figure · learn · anchor **L3** (after)
> With N samples xⱼ = f(2πj/N) take the sum in place of the integral and the N-th roots of unity
- **Shows:** The N = 8 roots of unity as points on the unit circle. For a chosen k, arrows e^{−2πi jk/8} for j = 0..7 are drawn and each sample xⱼ scales its arrow; the tip-to-tail chain (or the centroid) is the number X_k. For k matching the signal's frequency the arrows line up and add; for other k the chain closes on itself. A readout lists X_k and \|X_k\|/N for the lesson's x = 1 + 2cos(2πj/8) + 0.5 sin(2π·3j/8).
- **Interaction:** Slider k = 0..7; the arrows rotate by k steps per sample and the chain length changes.
- **Why here:** Indices j and k and the claim that the columns of the DFT matrix are orthogonal with squared length N are the hardest notation in the lesson. Seeing the winding closes the loop between 'projection on a basis vector' and the finite sum, and links to complex-number geometry from earlier lessons.
- **Purposes:** notation-decoding, geometry, mechanism · **Build with:** figure-kit
- **Text equivalent:** For k = 1 the weighted roots of unity add to 8 × 1 and for k = 2 they cancel to 0 for the lesson's eight-sample signal; bin magnitudes are printed.
- **Verify first:** Check which bins the example signal fills (k = 0, 1, 7, 3 and 5 by inspection) before fixing numbers.

#### M12-20 · Leakage: the window tiled twice shows a seam
**medium** · effort S · comparison · learn · anchor **L4** (after)
> A tone of 3.5 cycles per window is not one of the basis vectors, so its energy leaks into every bin
- **Shows:** Two rows of a window repeated twice end-to-end: a 3-cycle tone joining smoothly at the seam, and a 3.5-cycle tone with a visible kink or jump at the seam. Each row has its spectrum at the right: one bin pair for 3 cycles, a spread over all bins for 3.5 cycles. An optional tapered version flattens the seam.
- **Why here:** The text says leakage appears when the window does not hold a whole number of cycles and ties it to 'the interval warning of the first lesson'. Showing the seam is the picture that explains why, since the DFT treats the window as periodic.
- **Purposes:** misconception-repair, regime-or-breakdown · **Build with:** graph data
- **Existing:** dftTone shows the leaked spectrum but not the periodic seam that causes it.
- **Text equivalent:** A 3.5-cycle tone repeated end to end has a break at the window boundary and spreads over every bin, while a 3-cycle tone joins smoothly and fills one bin pair.

#### X-24 · Strobe / wagon-wheel aliasing sequence (backward-turning wheel)
**medium** · effort S · small multiples · both · anchor **L4** (after)
> Two things can go wrong. First, at the sample times the exponentials e^{2πi f j/N}
- **Shows:** Four-frame sequence of a single-marked spoked wheel sampled at 8 frames per second: rotating forward at 5/8 turn per frame lands at identical spoke angles to rotating backward at 3/8 turn per frame, visually mirroring the lesson's 5-cycle vs 3-cycle cosine alias.
- **Why here:** L4 explicitly invokes 'why wagon wheels seem to turn backwards on film' to explain aliasing above N/2. A 4-frame wheel-spoke strip makes the 5/8 forward = 3/8 backward equivalence immediately intuitive even before complex roots of unity.
- **Purposes:** real-world-anchor, mechanism, misconception-repair · **Build with:** new component
- **Existing:** dftTone shows a sampled waveform and DFT bins; the rotating-spoke sequence translates Nyquist aliasing into direct spatial motion.
- **Text equivalent:** Four-frame sequence of a rotating marked wheel showing that advancing 5/8 of a turn forward per frame produces the exact same photographed positions as turning 3/8 of a turn backward.
- **Verify first:** Build as pure offline SVG small multiples matching the lesson's exact N = 8, k = 3 and k = 5 numbers.

#### M12-17 · Eight readings: three cycles or five?
**high** · effort S · two-state predict/reveal · textbook · section `de-fourier-complex-predict` · anchor **P1** (before)
> A sensor on a beam takes eight readings across a window of one second, equally spaced.
- **Shows:** Setup: eight dots (j = 0..7) at the lesson's sample times, with a curve of cos(2π·3 t) over one second. Reveal: cos(2π·5 t) added in a second colour passing through the same eight dots, and a table of the eight values (1, 0.707, 0, −0.707, −1, −0.707, 0, 0.707) side by side for k = 3 and k = 5.
- **Why here:** The predict section asks whether any computation can tell the claims apart. Showing one dot set and then two curves through it commits the prediction first and delivers the moment of aliasing without the spectrum, which the existing figure does not show.
- **Purposes:** predict-then-reveal, misconception-repair, geometry · **Build with:** two-state illustration
- **Existing:** dftTone plots only the spectrum, after the concept is introduced.
- **Text equivalent:** The eight samples of cos(2π·3 j/8) and cos(2π·5 j/8) are identical, so two different waves pass through the same eight dots.
- **Verify first:** The sample values quoted in what_it_shows are a prediction; compute them before building.

#### M12-16 · One complex number, two counter-rotating phasors
**high** · effort M · interactive figure · both · section `de-fourier-complex-model` · anchor **L2** (after)
> The amplitude of the nth harmonic is 2\|cₙ\| and its phase is the angle of cₙ
- **Shows:** Left: the complex plane with a vector cₙ (default c₃ = 0.2 − 0.1i from the problems) and its mirror c₋ₙ = c̄ₙ, with projections to real and imaginary axes labelled 2Re cₙ = aₙ and −2Im cₙ = bₙ. Right: the real waveform aₙ cos nx + bₙ sin nx drawn as the sum of the two phasors e^{inx}cₙ and e^{−inx}c₋ₙ rotating in opposite directions, with amplitude 2\|cₙ\| and phase labelled.
- **Interaction:** Drag or set Re cₙ and Im cₙ with sliders; the cosine and sine coefficients, amplitude and phase update, and the sum of the two rotating arrows stays on the real axis.
- **Why here:** Conjugates, negative frequencies and the sign in bₙ = −2 Im cₙ are the stumbling block of this lesson and the textbook section complex-coefficients. A picture of the two phasors adding to a real wave makes 'one complex number carries both' concrete and ties to the phasors of the oscillation lessons.
- **Purposes:** notation-decoding, geometry, multi-representation · **Build with:** figure-kit
- **Text equivalent:** For c₃ = 0.2 − 0.1i the cosine coefficient is 0.4, the sine coefficient is 0.2 and the amplitude of the third harmonic is about 0.447.

#### M12-18 · Add a time-domain trace and the full two-sided spectrum to dftTone
**medium** · effort M · interactive figure · both · section `dft-aliasing` · anchor **P1** (upgrade existing)
> With N samples there are N bins, and bin k measures how much of the sampled exponential
- **Shows:** dftTone gets a second panel above the spectrum showing the chosen cosine as a faint curve with the N samples as dots, and the lower-frequency alias curve through the same dots when cycles > N/2. The spectrum draws all N bins (0..N−1) with the mirror half dashed, so the worked case 3 cos(2π·2j/8) shows 1.5 in bins 2 and 6.
- **Interaction:** Uses the existing cycles and N controls; also add a note when the tone is non-integer so the leak is visible in all bins.
- **Why here:** The figure draws bins 0 to N/2 only, but the worked example, the problems and L3 (the N − k mirror) all use bins above N/2. It also never shows why the tone aliases. A time-domain panel with the same dots on two curves would show the alias directly.
- **Purposes:** multi-representation, regime-or-breakdown, graph-reading · **Build with:** figure-kit
- **Existing:** Upgrades dftTone; the mirror half is explicitly 'not drawn' in its caption.
- **Text equivalent:** A cosine of 5 cycles sampled 8 times has the same eight samples as 3 cycles, and its spectrum has bins 3 and 5 each at 0.5.

#### M12-21 · The folding ladder: where a frequency lands after sampling
**low** · effort S · static diagram · textbook · section `de-fourier-complex-problems` · anchor **questions** (after)
> A 19 Hz tone is also present. Where does its energy go in the spectrum?
- **Shows:** A horizontal frequency axis with the sampling rate (16 Hz) marked at 0, 8 (Nyquist), 16, 24, 32 and zigzag arrows folding 19 Hz down to 3 Hz and to its mirror at 13. A second version for the 100 samples/s sensor with 30, 70 and 130 Hz all landing at 30 Hz.
- **Why here:** The answers turn aliasing into arithmetic (19 = 16 + 3, 100m ± 30). A fold line gives learners one reusable diagram for any rate and also covers the wagon-wheel remark in L4.
- **Purposes:** summary-or-recap, scale-or-magnitude, transfer-bridge · **Build with:** static diagram
- **Existing:** None; dftTone is limited to cycles up to 12 and N = 8 or 16.
- **Text equivalent:** At 16 samples per second a 19 Hz tone folds to 3 Hz and its mirror 13 Hz, and at 100 samples per second tones of 30, 70 and 130 Hz look identical.

**Notes on existing visuals**

- *dftTone* — It shows bins 0 to N/2 and says the mirror is not drawn, yet the textbook worked example and the problems use bins N − k. It also has no time-domain view, so the reason for an alias is not visible. **Suggestion:** Add the sampled time trace and the mirror half of the spectrum (M12-18).

<details><summary>Sections judged better without a new visual (3)</summary>

- `complex-coefficients`: M12-16 covers the picture; the square-wave integrals are a calculation the Python example already checks.
- `de-fourier-complex-predict`: The Cooley, Tukey and Gauss note is history of an algorithm; the packet gives no image to anchor a historical visual.
- `de-fourier-complex`: Tuning-fork sampling is set up by M12-17 in the textbook; the Learn opening needs no extra picture.

</details>

### `de-wave-separation` — Separate variables for a vibrating string

9 spots (2 high)

#### M13-02 · Why only k = (nπ/L)² fits: the shooting picture
**high** · effort M · interactive figure · learn · anchor **L2** (after)
> Look for solutions that factor, u(x, t) = X(x) T(t). Substituting gives X T″ = c² X″ T
- **Shows:** Plot of X(x) solving X″ = −kX with X(0) = 0 and slope 1, on 0 ≤ x ≤ L. A slider for k sweeps from negative values (sinh curve, runs away), through k = 0 (straight line), to positive values (sine that crosses zero somewhere). A marker shows X(L); readout lists X(L). The curve hits X(L) = 0 exactly at k = (π/L)², (2π/L)², (3π/L)² and the readout lights up with n. A second thin axis shows X(L) against k with zero crossings marked.
- **Interaction:** Drag k; watch X(L) cross zero only at discrete k values.
- **Why here:** L2 refers to the 'second experiment' and asserts that for k ≤ 0 no solution returns to zero and that X(L) = 0 forces √k L = nπ. The quantisation of k is the central new idea (eigenvalue problem for an operator), and it is abstract until the learner sees the curve miss or hit the far end.
- **Purposes:** mechanism, interactive-exploration, graph-reading · **Build with:** figure-kit
- **Existing:** None in the lesson; the Learn experiments are code, not pictures.
- **Text equivalent:** Solutions of X″ = −kX starting from X(0) = 0 reach X(L) = 0 only when k = (nπ/L)²; for k ≤ 0 they never return to zero.
- **Verify first:** Check against the lesson's Learn experiment so the k range and L match its numbers.

#### M13-01 · Standing-wave modes with nodes and the pluck point
**high** · effort M · small multiples · learn · anchor **L3** (beside)
> Each mode then obeys T″ = −ωₙ² T with ωₙ = nπc/L, the oscillator
- **Shows:** Stacked panels of the first six modes sin(nπx/L) on 0 ≤ x ≤ L, each with its nodes marked as dots and frequency labelled ωₙ = nω₁ (f₁ = c/2L). A movable vertical marker at the pluck position a/L runs through all panels; wherever the marker sits on a node, the panel is greyed and labelled 'absent' (a = L/2 greys n = 2, 4, 6; a = L/3 greys n = 3, 6). A side bar chart shows Aₙ ∝ sin(nπa/L)/n² for the same modes.
- **Interaction:** Drag a/L (or choose presets 1/2, 1/3, 0.3); panels grey out and the bars update.
- **Why here:** L3 states that plucking at a/L removes harmonics with a node at the pluck point and that pitch is the same wherever you pluck, but the learner never sees the modes themselves. The existing pluckedString figure draws only the summed string and triangle, and its readout lists amplitudes as numbers, so the link 'node at the pluck point means no drive' is never drawn. It also carries the checkpoint (midpoint pluck, even harmonics) visually.
- **Purposes:** new-concept, geometry, multi-representation · **Build with:** figure-kit
- **Existing:** pluckedString shows the sum and travelling pulses, not the individual modes or their nodes. This is a complementary view of the same parameter, so it should replace or sit beside it, not be a second slider-only figure.
- **Text equivalent:** The first six standing-wave modes of a string of length L with their nodes; for a pluck at a = L/2 modes 2, 4 and 6 have a node at the pluck point and have zero amplitude.
- **Verify first:** Keep the checkpoint answer hidden until the learner commits; do not preset a = 0.5 with the greyed panels already visible before the prediction.

#### M13-03 · Method-of-images view of the same pluck
**medium** · effort M · interactive figure · learn · anchor **L4** (upgrade existing)
> There is a second description you may know from the travelling-wave lessons: two pulses
- **Shows:** Extend the pluckedString figure with an optional unfolded view: the odd periodic extension of the triangle on −L…3L, with two half-height pulses (shape/2) travelling left and right, and the window 0…L highlighted. At t = L/c the string window shows the inverted mirror image. Same sliders t and a.
- **Interaction:** Toggle 'folded / unfolded', drag t.
- **Why here:** L4 says pulses 'flip sign at each fixed end' and the string is upside down at t = L/c; the dashed curve in the current figure agrees but the learner cannot see why. Unfolding makes the sign flip a pure translation of a periodic odd extension.
- **Purposes:** multi-representation, mechanism, transfer-bridge · **Build with:** figure-kit
- **Existing:** Extends pluckedString (dashed curve is the pulse sum) rather than adding a second figure.
- **Text equivalent:** The odd periodic extension of the plucked triangle splits into two half-height pulses moving apart at speed c; the part inside 0 ≤ x ≤ L is the string.
- **Verify first:** Existing code travelling() already encodes the odd extension, so the drawing can reuse stringTravelling.

#### M13-04 · Sines converging to a cornered shape
**low** · effort S · small multiples · learn · anchor **L4** (after)
> Euler, d’Alembert and others argued for years about it, because they doubted
- **Shows:** Three panels: partial sums with 1, 3 and 12 modes of the plucked triangle (a = 0.3 L) against the exact triangle, with the corner area zoomed. Caption of the Bernoulli/d'Alembert debate in text only.
- **Why here:** The historical argument rests on whether smooth sines can build a corner, which is more convincing seen than said. Cheap, and ties the history to the shape.
- **Purposes:** historical-biographical, graph-reading · **Build with:** graph data
- **Existing:** pluckedString has a 'modes in the sum' slider, so this would partly duplicate it.
- **Text equivalent:** Partial sums with 1, 3 and 12 sine modes approach the triangle with a corner at a = 0.3 L.
- **Verify first:** Dates and attribution in L4 are as stated in the text; no image needed. Consider folding into the figure's modes slider instead.

#### M13-05 · Guitar string: fundamental, overtones, finger at the midpoint
**medium** · effort S · two-state predict/reveal · textbook · section `de-wave-separation-predict` · anchor **P1** (after)
> A guitar string of length 0.65 m carries waves at 300 m/s and is held
- **Shows:** Setup state: a guitar string drawn between nut and bridge, length 0.65 m, with labels 300 m/s and a finger icon that can be set at the midpoint. Reveal state: the shapes of the 231 Hz, 462 Hz and 692 Hz standing waves on the same string, and with the finger at the midpoint the fundamental is crossed out while the 462 Hz mode (node at the finger) remains.
- **Why here:** P2 asks why a light finger touch at the midpoint removes 231 Hz and ties 'shape that keeps its form' to standing waves. Two states match the prediction pattern: commit to the pitch, then see which shapes have a node at the touch point.
- **Purposes:** predict-then-reveal, real-world-anchor, new-concept · **Build with:** two-state illustration
- **Existing:** none (section has no visual)
- **Text equivalent:** A 0.65 m string with a finger at the midpoint: the first mode (231 Hz) has an antinode there and is killed, the second (462 Hz) has a node there and survives.
- **Verify first:** The packet says light touch kills 231 Hz and leaves overtones at twice that; confirm the harmonic physics (touching a node gives harmonics with a node there) before labelling which modes survive.

#### M13-06 · Function as a vector: modes as orthogonal basis
**medium** · effort S · annotated illustration · textbook · section `de-wave-separation-model` · anchor **P2** (after)
> The space equation X″ = −kX with X(0) = X(L) = 0 is an eigenvalue problem
- **Shows:** Left: a symmetric matrix with two orthogonal eigenvector arrows in 2D. Right: sin(πx/L) and sin(2πx/L) with their product shaded positive and negative so the integral ∫ φ₁φ₂ dx = 0 is visible. Arrows connect 'eigenvector' to 'eigenfunction', 'dot product' to '∫ f g dx'.
- **Why here:** P2 says the orthogonality is 'the behaviour of a symmetric matrix', a conceptual leap that the section makes only in words. A side-by-side analogy anchors the transfer from the linear-algebra strand.
- **Purposes:** transfer-bridge, notation-decoding · **Build with:** physics-art
- **Existing:** functionProjection figure in an earlier lesson shows projection, not orthogonality of modes.
- **Text equivalent:** Two orthogonal eigenvectors of a symmetric matrix beside two sine modes whose product has equal positive and negative area, so their integral is zero.

#### M13-07 · Where mode 3 has its nodes at L/3 and 2L/3
**low** · effort S · static diagram · textbook · section `de-wave-separation-model` · anchor **worked** (inside worked reasoning)
> A string has L = 0.65 m and c = 300 m/s. Find the first two mode frequencies
- **Shows:** String of length 0.65 m with tick marks at L/3 = 0.217 m and 2L/3 = 0.433 m. Modes 1, 2 and 3 are overlaid, showing sin(nπ/3) values at the tick: ±0.87, ±0.87, 0. Mode 3 drawn bold with nodes at the ticks and labelled 692 Hz.
- **Why here:** 'First mode with a node at one third of the length' is easy to reduce to a formula; the picture shows why n = 3 and not 2.
- **Purposes:** worked-example-step, geometry · **Build with:** physics-art
- **Existing:** None; mergeable with M13-01 if one figure is wanted.
- **Text equivalent:** Modes 1 to 3 on a 0.65 m string; only mode 3 (692 Hz) has nodes at L/3 and 2L/3.

#### M13-09 · Residual against ω
**low** · effort S · plot · textbook · section `separate-the-string` · anchor **P2** (after)
> The program checks it numerically with central differences. For the third mode
- **Shows:** Plot of the residual c²(nπ/L)² − ω² (or its magnitude at sample point x = 0.37, t = 0.21) against ω for n = 3, L = 1, c = 2, a V-shape with zero at ω = 6π and the +10 % point marked.
- **Why here:** The check is a pair of printed numbers; the picture shows that only one frequency works.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** graph data
- **Text equivalent:** The residual of the wave equation is zero only at ω = nπc/L and grows linearly on either side.
- **Verify first:** The residual is linear in the mode value, not in ω, so state the plotted quantity precisely when building.

#### M13-08 · Spectrum bars for two pluck points
**medium** · effort S · plot · textbook · section `pluck-amplitudes` · anchor **P2** (upgrade existing)
> At a = 1/4 every fourth harmonic is absent, and at a = 1/2 every second.
- **Shows:** Two bar spectra of \|Aₙ\|/h for n = 1…12, a = 1/4 and a = 1/2, with absent bars marked by a cross and an envelope curve 1/n². Labels 'bright (near bridge)' and 'hollow (middle)'.
- **Why here:** The program prints the amplitudes as lists of eight numbers, and P2 reads them as tone qualities. A bar chart converts the numbers to the spectrum the learner has heard about; the existing figure shows only the amplitude readout as text.
- **Purposes:** graph-reading, real-world-anchor, summary-or-recap · **Build with:** figure-kit
- **Existing:** pluckedString draws the string only; amplitudes appear as numbers in its readout. This adds the spectrum, ideally as an extra panel of the same figure.
- **Text equivalent:** Bar chart of the first twelve harmonic amplitudes for a = 1/4 (every fourth bar missing) and a = 1/2 (every second bar missing).

**Notes on existing visuals**

- *pluckedString* — It shows the sum and the travelling-pulse curve but not the individual modes, their nodes, or the amplitude spectrum, so the prediction prompt about which harmonics vanish can only be checked in the text readout. **Suggestion:** Add a mode-amplitude bar strip with absent modes marked, and an optional unfolded view for the pulses.

<details><summary>Sections judged better without a new visual (3)</summary>

- `de-wave-separation`: A restatement of L2-L3; the figure belongs in the Learn lesson, not the card.
- `de-wave-separation-problems`: Numerical exercise; M13-01 and M13-08 already cover the picture it uses, so a further diagram would be redundant.
- `de-wave-separation`: Setup paragraph; the guitar string setup is better served by textbook M13-05 and the plucked-string figure than another picture here.

</details>

### `de-heat` — Separate variables for the heat equation

8 spots (2 high)

#### M13-10 · Hot rod in ice: setup and predicted profile
**medium** · effort S · two-state predict/reveal · learn · anchor **L1** (before)
> A metal rod 0.2 m long, with thermal diffusivity α = 1.0 × 10⁻⁴ m²/s
- **Shows:** Setup: rod drawn at a uniform 100 °C with ice blocks at both ends at 0 °C, a thermometer at the middle, axes T against x with a flat top at 100. Reveal: the profile at t = 10, 30, 60 s (flat-topped, rounded, hump), with the middle reading 94.9 °C at 10 s, 50 °C at 37.9 s.
- **Why here:** L1 asks for the time to 50 °C and why shapes round off quickly. The rod setup and the commitment about the profile need a picture before the series. The rodCooling figure sits in the textbook decay-rates section and in the lesson but starts from the sum.
- **Purposes:** predict-then-reveal, new-concept · **Build with:** two-state illustration
- **Existing:** rodCooling has the same curves with a slider. This is the static setup and reveal in the opening; one of them could serve both if rodCooling gains a 'sketch first' step.
- **Text equivalent:** A 0.2 m rod at 100 °C with both ends at 0 °C; the middle falls to 94.9 °C at 10 s and to 50 °C at 37.9 s.

#### M13-12 · Same modes, oscillation versus decay
**medium** · effort S · comparison · learn · anchor **L2** (after)
> The wave equation and the heat equation have the same eigenbasis and different dynamics
- **Shows:** Two columns for mode n = 1, 2, 3: left, the standing wave breathing as cos(ωₙt) (shape swinging above and below); right, the same shape decaying as e^{−λₙt}. Beneath each, the coordinate plot c(t): sinusoid versus exponential, and the ODE c̈ = −ω²c against ċ = −λc.
- **Why here:** L2 states the contrast in one sentence. A shared-eigenbasis picture shows that the space problem is identical and only the clock differs, linking the second-order and first-order ODE strands to the PDE.
- **Purposes:** transfer-bridge, misconception-repair, summary-or-recap · **Build with:** graph data
- **Text equivalent:** The same sine shape oscillates in time for the wave equation and decays exponentially for the heat equation.

#### M13-11 · Modes decaying side by side, and their sum
**high** · effort M · interactive figure · learn · anchor **L3** (upgrade existing)
> Mode n decays with time constant τₙ = L²/(α n² π²) = τ₁/n². Mode 3 dies nine times
- **Shows:** Add to rodCooling a lower panel with the first three odd modes b₁sin(πx/L)e^{−t/τ₁}, b₃ sin(3πx/L)e^{−t/τ₃}, b₅… drawn in separate colours with line styles, so the opposite sign of mode 3 at the middle (explaining 94.9 vs 99.5 at t = 10 s) is visible. A strip of bars for the amplitudes bₙe^{−t/τₙ} against n shrinking over time with the 1/n² law.
- **Interaction:** Existing time slider; optional checkbox 'show individual modes'.
- **Why here:** L3's claim that high modes die first and that mode 3 has the opposite sign at the middle is stated about curves that are never drawn separately. The current figure shows only sum and first mode so the learner cannot see which modes remain or why the full series is below the one-mode value.
- **Purposes:** multi-representation, mechanism, graph-reading · **Build with:** figure-kit
- **Existing:** rodCooling: sum and first mode only. This adds decomposition, not another figure.
- **Text equivalent:** At t = 10 s the first mode gives 99.5 °C at the middle and the third contributes a negative amount, giving 94.9 °C.
- **Verify first:** Keep the existing prompt prediction intact; reveal individual modes only after the learner has committed.

#### M13-13 · Explicit scheme stable at r = 0.4, blowing up at r = 0.52
**high** · effort M · interactive figure · learn · anchor **L4** (after)
> It works for r ≤ 1/2 and fails above it, and the reason is linear algebra.
- **Shows:** A 20-cell rod profile, initial uniform 100 °C with zero ends, stepped by the explicit rule for a chosen r. A slider for r from 0.2 to 0.6. Next to it, the amplification factor 1 − 4r sin²(kπ/2N) against k with the ±1 band shaded; the k = N−1 point leaves the band when r > 0.5. The sawtooth in the profile appears after tens of steps for r = 0.52.
- **Interaction:** Drag r and the step counter; the profile and factor curve update, the readout lists max \|factor\|.
- **Why here:** L4 and the textbook explicit-step-stability section explain stability by eigenvalues, but 'the sawtooth flips sign and grows by 8 % per step' is only imaginable. Watching the profile either decay smoothly or break into a sawtooth is the clearest demonstration of a stability boundary; the numbers 1 − 4r and 0.5 s step limit tie in.
- **Purposes:** regime-or-breakdown, interactive-exploration, mechanism · **Build with:** figure-kit
- **Existing:** none; rodCooling only plots the series.
- **Text equivalent:** For r = 0.4 the stepped profile decays smoothly; for r = 0.52 a sawtooth grows by about 8 % per step because the shortest mode has factor −1.08.
- **Verify first:** Run enough steps (about 100) for the growth to appear at r = 0.52 and cap the displayed magnitude so the plot stays in range.

#### M13-14 · Profile snapshots: steep sides, hump, flat
**low** · effort S · two-state predict/reveal · textbook · section `de-heat-predict` · anchor **P2** (after)
> Sketch the profile after a few seconds. The ends are cold and the middle is still near 100 °C
- **Shows:** Setup: empty axes T against x on the 0.2 m rod with the initial 100 °C line and cold ends; the learner sketches. Reveal: curves at 2 s, 10 s, 40 s and 120 s, with the shape changing from plateau with steep sides to a hump and then to nearly zero.
- **Why here:** P2 and P3 ask the learner to sketch and predict which parts of the profile vanish first. Showing the series result with the sharp shoulders disappearing first anchors the ensuing mode picture.
- **Purposes:** predict-then-reveal, graph-reading · **Build with:** two-state illustration
- **Existing:** rodCooling is placed at decay-rates, a later section; this would duplicate its curves at the start. Prefer moving a 'predict' step there or giving this section just a static snapshot panel.
- **Text equivalent:** Temperature profiles of the rod at 2, 10, 40 and 120 s: steep-sided plateau, then a rounded hump, then a low hump.

#### X-25 · Fourier's 1822 Théorie analytique de la chaleur heated-ring/plate plate
**medium** · effort L · historical image · textbook · section `de-heat-predict` · anchor **margin** (beside)
> In 1807 Joseph Fourier presented a memoir on heat conduction that expanded arbitrary temperature profiles
- **Shows:** Facsimile title page or geometric heat-flow figure (plate) from Joseph Fourier's 1822 Théorie analytique de la chaleur showing the thin heated ring/bar setup that launched Fourier analysis.
- **Why here:** Both de-heat L1 and its margin anchor Fourier series in Fourier's 1807 memoir and 1822 treatise. A public-domain plate from the 1822 treatise gives the entire Fourier & PDE strand its historical anchor.
- **Purposes:** historical-biographical · **Build with:** history strip image
- **Text equivalent:** Historical plate from Joseph Fourier's 1822 Théorie analytique de la chaleur illustrating heat conduction in a solid bar and ring.
- **Verify first:** Locate a clean public-domain scan of Fourier's 1822 Théorie analytique de la chaleur (e.g., BnF Gallica / Internet Archive) and confirm exact plate caption and public-domain terms.

#### M13-15 · Time-constant ladder
**medium** · effort S · plot · textbook · section `de-heat-model` · anchor **P2** (after)
> The time constant of mode n is τₙ = L²/(αn²π²), so τₙ = τ₁/n².
- **Shows:** Log-scale time axis with markers at τ₁ = 40.5 s, τ₂ = 10.1 s, τ₃ = 4.5 s, τ₅ = 1.6 s, τ₁₀ = 0.4 s, and decay curves e^{−t/τₙ} from 1 down. Worked example point: at t = τ₁, mode 3 is e⁻⁹ = 1.2 × 10⁻⁴.
- **Why here:** The textbook states these times in prose and in a worked example; showing the spread across two orders of magnitude makes 'high modes vanish almost at once' concrete.
- **Purposes:** scale-or-magnitude, graph-reading · **Build with:** graph data
- **Existing:** rodCooling shows the profile; not the mode decay curves.
- **Text equivalent:** Mode n decays with time constant 40.5 s divided by n²: 40.5, 10.1, 4.5, 1.6 and 0.4 s for n = 1, 2, 3, 5, 10.
- **Verify first:** Check the printed time constants of the decay-rates Python example before using values for n = 2, 3 and 5.

#### M13-16 · Amplification factor against k
**low** · effort S · plot · textbook · section `explicit-step-stability` · anchor **P1** (after)
> The explicit scheme multiplies the kth sine vector by 1 − 4r sin²(kπ/2N) in each step.
- **Shows:** Curves of g(k) = 1 − 4r sin²(kπ/2N) for k = 1…19 at r = 0.25, 0.5, 0.51 and 0.6, with horizontal lines at ±1; the 0.5 curve touches −1, the others cross it at the high-k end.
- **Why here:** The section tabulates only max \|g\|; seeing which k causes trouble (the shortest wave) is the insight. Treat as the static companion of M13-13 if that interactive figure is built, otherwise as its cheap substitute.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** graph data
- **Existing:** Overlaps M13-13 on the Learn side; choose one.
- **Text equivalent:** The factor 1 − 4r sin²(kπ/2N) stays within −1 to 1 for r ≤ 0.5 and falls below −1 for large k when r > 0.5.

**Notes on existing visuals**

- *rodCooling* — Only the sum and first mode are drawn. The 'terms' selector offers 1, 3, 10, 100 but the opposite sign of mode 3 at the middle is not shown, and the figure sits in the textbook section decay-rates, after the predict section that asks for sketching. **Suggestion:** Add an individual-modes overlay and a bar strip of bₙe^{−t/τₙ}. Consider a stability panel for r (M13-13) as a separate figure.

<details><summary>Sections judged better without a new visual (3)</summary>

- `decay-rates`: Already has rodCooling and is where M13-11 would be placed as an upgrade; no further spot.
- `de-heat-problems`: Calculation exercise with no new concept; a plot would restate the answer.
- `de-heat`: Compact restatement; figures live in L3 and L4.

</details>

### `de-laplace` — Solve Laplace’s equation on a rectangle

8 spots (2 high)

#### M13-17 · Plate with one hot edge: setup and predicted heat map
**high** · effort M · two-state predict/reveal · learn · anchor **L1** (before)
> A square metal plate 1 m on a side has its top edge held at 100 °C
- **Shows:** Setup: unit square with the top edge red labelled 100 °C (heater), the three others blue labelled 0 °C (ice), centre and the point (0.5, 0.8) marked with question marks. Reveal: a colour map with isotherms at 10, 25, 50, 75 °C and values 25 °C at the centre and the temperature at 80 % height; heat-flow arrows from hot edge to cold edges.
- **Why here:** L1 asks for the temperature at two points before any machinery. The relaxation figure plots only the vertical centre line, so a 2D picture of the plate is nowhere in the block, and the boundary-value geometry (x along the top, y upwards) must be fixed before L2.
- **Purposes:** predict-then-reveal, new-concept, geometry · **Build with:** two-state illustration
- **Existing:** plateRelaxation plots T against y on x = 1/2 only; no 2D view, no boundary layout.
- **Text equivalent:** A unit square plate with the top edge at 100 °C and the other three at 0 °C; the steady centre temperature is 25 °C.
- **Verify first:** Take the value at 80 % height from the Learn example output (series at (0.5, 0.8)); do not quote it from memory.

#### M13-18 · Oscillate in x, grow in y
**high** · effort M · annotated illustration · learn · anchor **L2** (after)
> The y equation is Y″ = +kY, with the opposite sign, because the two second derivatives
- **Shows:** A rectangle with the mode n = 1 and n = 3 drawn as two small heat maps: sin(nπx/a) horizontal bands that fade towards the bottom with sinh(nπy/a)/sinh(nπb/a). Beside it, the x profile (wave) and the y profile (monotone sinh curve) for n = 1 and 3, with u_xx and u_yy having opposite signs shaded on the map (curvature up where u_xx > 0, down where u_yy < 0).
- **Why here:** The sign flip is the point of L2 and the checkpoint (why not sin in y?). A picture of one mode shows oscillation in one direction and exponential growth in the other, and that the curvatures cancel.
- **Purposes:** mechanism, geometry, misconception-repair · **Build with:** new component
- **Text equivalent:** A single mode oscillates along the top edge and grows monotonically with height as sinh(nπy/a); the two second derivatives cancel everywhere.
- **Verify first:** Needs a small heat-map component (colour scale that works in dark and light and has a text alternative of sampled values); check whether one exists for fields figures.

#### M13-19 · Mean-value property and four-rotation symmetry
**medium** · effort S · static diagram · learn · anchor **L3** (after)
> Two features of this formula carry over to every harmonic function. First, the high modes
- **Shows:** Left: four unit squares, each with a different hot edge (top, right, bottom, left), summing to a fully 100 °C plate; centre of each marked 25 °C. Right: the plate with a circle of radius 0.2 around (0.5, 0.5) and sample dots, labelled 'value at centre equals the average on the circle'; maximum principle shown by a small arrow to the boundary of the heat map.
- **Why here:** L3 compresses three facts: decay of high modes with distance, the symmetry argument for 25 °C, and mean-value/maximum principle. The symmetry argument is naturally pictorial and is exactly the checkpoint-free answer to the reading-card prompt.
- **Purposes:** new-concept, geometry, worked-example-step · **Build with:** physics-art
- **Text equivalent:** Four copies of the plate, each rotated so a different edge is hot, add to a plate at 100 °C, so the centre of each is 25 °C.

#### M13-20 · Relaxation as a 2D heat map that fills in
**medium** · effort M · interactive figure · learn · anchor **L4** (upgrade existing)
> The mean-value property is also a method. Put the plate on a grid and replace
- **Shows:** Replace or add to the plateRelaxation line plot a 2D grid of 6 or 12 cells per side coloured by temperature, with the hot top edge, and a highlighted cell showing its four neighbours and their average. Sweep slider updates the colours; readout gives the centre value, max change per sweep and the sweep count for N = 6 versus 12 so the N² law is shown.
- **Interaction:** Sweep slider and grid-size select (existing), plus a toggle to compare Jacobi with Gauss–Seidel (about half the sweeps).
- **Why here:** The heat 'creeping' in from the top edge, one cell per sweep, explains why sweeps scale like N². The current figure shows the middle column only, so the spreading is invisible. Jacobi against Gauss-Seidel is the second experiment cited in L4.
- **Purposes:** mechanism, multi-representation, predict-then-reveal · **Build with:** figure-kit
- **Existing:** plateRelaxation line plot exists; this makes it two-dimensional.
- **Text equivalent:** After 20 sweeps on 12 cells the heat has spread a few cells from the top edge and the centre is below 25 °C; it needs about four times as many sweeps as 6 cells to settle.
- **Verify first:** Check the grid sizes against what the plateRelaxation controls support (6 and 12) and that a 12 × 12 colour grid stays legible at 390 px.

#### M13-22 · Where is the centre between the edges?
**low** · effort S · two-state predict/reveal · textbook · section `de-laplace-predict` · anchor **P3** (after)
> Think about the centre of the plate. It is not close to any one edge in particular.
- **Shows:** Same plate set-up as M13-17 in the textbook with a slider or choice for the centre temperature guess; reveal shows 25 °C with the four-edge average explanation.
- **Why here:** P3 invites a guess for the centre. A shared illustration with the Learn block avoids building a second drawing.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Existing:** Reuse M13-17; do not build twice.
- **Text equivalent:** A plate with one edge at 100 °C and three at 0 °C; the centre settles at 25 °C.

#### M13-21 · Modes with y-factor shrinking away from the hot edge
**medium** · effort S · plot · textbook · section `de-laplace-model` · anchor **P3** (after)
> Superpose: u = Σ cₙ sin(nπx/a) sinh(nπy/a)/sinh(nπb/a). At y = b the series must equal f(x)
- **Shows:** Curves of sinh(nπy)/sinh(nπ) against y for n = 1, 3, 5, 9 on the unit plate with marks at y = 0.5 reading 0.199 and 3.9 × 10⁻⁴ for n = 1 and 5 (the worked example).
- **Why here:** P3 states 'high modes are felt only near the hot edge' and the worked example gives two numbers; the curves show how the penetration depth shrinks like a/(nπ).
- **Purposes:** graph-reading, scale-or-magnitude · **Build with:** graph data
- **Text equivalent:** The factor sinh(nπy)/sinh(nπ) is 0.199 for n = 1 and 3.9 × 10⁻⁴ for n = 5 at y = 0.5, so high modes are confined to the top.
- **Verify first:** Worked-example values in the packet (0.199 and 3.9e-4) should be recomputed by the builder before being printed.

#### M13-23 · Centre value against sweeps (5, 50, 500)
**low** · effort S · plot · textbook · section `relaxation` · anchor **P2** (after)
> The highest interior value stays below 100 and the lowest never goes below 0
- **Shows:** Centre temperature of the 8-cell grid against sweep count on a log axis, rising to 25 °C, with the 5, 50 and 500 marks and curves for N = 4, 8, 16 showing the N² shift.
- **Why here:** The text says the heat has barely reached the middle after 5 sweeps and that N² sweeps are needed. A convergence curve shows the shape and the shift by N² between grids.
- **Purposes:** graph-reading, scale-or-magnitude · **Build with:** graph data
- **Existing:** plateRelaxation covers this interactively in the section; consider just adding this as its convergence readout instead of a separate plot.
- **Text equivalent:** The centre value rises towards 25 °C and takes about four times as many sweeps each time the grid is refined by two.

#### M13-24 · 2 m × 1 m plate sketch with edge temperatures
**low** · effort S · static diagram · textbook · section `de-laplace-problems` · anchor **P1** (before)
> A plate is 2 m wide and 1 m high. Its top edge is held at 40 °C
- **Shows:** A 2:1 rectangle labelled a = 2 m, b = 1 m, top at 40 °C, others at 0 °C, with the middle point (1, 0.5) marked and an inset of sinh(π y/2)/sinh(π/2) = 0.378.
- **Why here:** The first mode uses a = 2 and the factor sinh(πy/a), where a is the width, not the height; the picture prevents confusing a and b.
- **Purposes:** geometry, worked-example-step · **Build with:** physics-art
- **Text equivalent:** A plate 2 m wide and 1 m high with 40 °C along the top and 0 °C on the other edges.

**Notes on existing visuals**

- *plateRelaxation* — Plots only the middle vertical line, and the readout is the only place that says the plate is square. No 2D view of the heat spreading. **Suggestion:** Show a 2D grid coloured by temperature with the boundary labelled; keep the line plot as a secondary panel.

<details><summary>Sections judged better without a new visual (2)</summary>

- `laplace-separation`: The code checks the mean-value property and M13-19 already pictures it in the Learn block; a second drawing adds little.
- `de-laplace`: Restates L2-L4; no new content to draw.

</details>

## Applied problems

### `mp-applied` — Applied exercises for physics

33 spots (11 high)

#### M14-02 · Pendulum release angles
**low** · effort S · two-state predict/reveal · textbook · section `calc-pendulum-period` · anchor **P1** (before)
> A pendulum on a light rigid rod of length L has period T₀
- **Shows:** Setup: a rigid-rod pendulum drawn at release angles 0.4, 1.3 and 2.0 rad with angle θ0 and length L marked, no period values. Reveal after the answer: the same three poses annotated with exact T/T0.
- **Why here:** Gives the physical situation behind the AGM formula. The setup picture does not state which model is good enough, preserving the choice.
- **Purposes:** new-concept, predict-then-reveal · **Build with:** two-state illustration
- **Text equivalent:** Rigid-rod pendulum of length L released from rest at angle θ0, shown at three sample angles.

#### M14-01 · Where each model leaves the exact period
**high** · effort M · plot · textbook · section `calc-pendulum-period` · anchor **questions** (after)
> For which release angle does 1 + θ₀²/16 first differ from the exact ratio by 1 %?
- **Shows:** T/T0 against release angle θ0 from 0 to 2.2 rad: the exact curve (AGM reference), the constant 1, the quadratic 1+θ0²/16 and the quartic with 11θ0⁴/3072. A shaded 1 % band around the exact curve; markers where each model exits it, at about 0.400, 1.290 and 1.850 rad, labelled after the learner has bisected. A second small panel shows the relative error on a log axis.
- **Interaction:** Toggle each model on or off; drag a release angle marker to read the three errors. Optional hidden-answer toggle for the 1 % crossings.
- **Why here:** The text asks the learner to bracket and bisect a 1 % crossing from a table. A curve fan makes the 'where does each approximation stop' boundary visible. Place it after the questions so the learner bisects first; the exits are the reveal.
- **Purposes:** regime-or-breakdown, graph-reading · **Build with:** figure-kit
- **Existing:** none (no figure on this section)
- **Text equivalent:** Exact T/T0 grows from 1 to about 1.4 at 2 rad; the three models leave a 1 % band at about 0.40, 1.29 and 1.85 rad.
- **Verify first:** Confirm the exact curve at 2 rad is consistent with 5.9 % error quoted for the quadratic.

#### M14-03 · Circuit with the voltage budget
**medium** · effort S · annotated illustration · textbook · section `calc-rc-charging` · anchor **P2** (before)
> The resistor takes the voltage left over after q/C. Hence R dq/dt = V − q/C.
- **Shows:** Series source V=9 V, R=2 kΩ, C=5 µF with the current direction into the positive plate marked. A bar splits V into q/C and R·I, with the lesson's sign convention. A small q(t) axis with the target level CV=45 µC drawn as a dashed line, curve not drawn so the learner sketches it.
- **Why here:** The text asks the learner to sketch slopes at q=0 and q=CV and to judge whether the solution can cross CV. A setup picture with the budget bar and the unplotted ceiling lets them commit before the solved curve appears, and does not give away the exponential.
- **Purposes:** mechanism, notation-decoding · **Build with:** two-state illustration
- **Existing:** The chargeSteps figure shows Euler steps but not the circuit or the voltage budget.
- **Text equivalent:** Series circuit with 9 V source, 2 kΩ and 5 µF; the source voltage splits into capacitor voltage q/C and resistor drop R dq/dt.

#### M14-04 · Exact decay against Euler steps at h = RC and 2RC
**medium** · effort M · small multiples · textbook · section `calc-rc-charging` · anchor **questions** (after)
> Let u = CV − q. Then u′ = −u/(RC) with u(0) = CV
- **Shows:** Three panels of q(t) against the exact curve and the CV ceiling: Euler with h = 0.5RC (undershoots, converges), h = RC (hits CV in one step) and h = 1.5RC and 2.5RC (overshoots, alternates, diverges at h>2RC). Gap u marked in each. The 90 % mark and 23 ms point on the exact panel.
- **Interaction:** Slider for h/RC from 0.2 to 2.5 with the stability limit 2RC marked.
- **Why here:** The answer says the calculation loses the physics when h > RC and diverges above 2RC. Seeing the voltage cross the supply ties the original puzzle (voltage above 9 V) to the code fault.
- **Purposes:** regime-or-breakdown, misconception-repair · **Build with:** figure-kit
- **Existing:** chargeSteps shows four fixed steps. This one sweeps the step ratio and shows both the sign change and the divergence.
- **Text equivalent:** Euler gap factor 1−h/RC: positive for h<RC, overshoots for RC<h<2RC, grows in magnitude above 2RC.

#### M14-06 · Lift setup: surface, R and h
**low** · effort S · two-state predict/reveal · textbook · section `calc-orbit-potential` · anchor **P1** (before)
> The work to lift a mass m from the Earth’s surface to height h
- **Shows:** Setup: Earth arc of radius R and a mass lifted by h with the force arrows shrinking as r grows, labelled F=GMm/r² at R and R+h. Reveal: the area under F(r) from R to R+h against the rectangle mgh with the sliver between them shaded.
- **Why here:** The area picture links the integral, the Taylor correction and the regime statement. The setup is fine before the prediction; the area reveal carries the correction.
- **Purposes:** predict-then-reveal, geometry · **Build with:** two-state illustration
- **Text equivalent:** Force falls from GMm/R² to GMm/(R+h)²; the area under it is the work and mgh is the rectangle at the surface force.

#### M14-05 · mgh against exact work from the surface
**medium** · effort M · plot · textbook · section `calc-orbit-potential` · anchor **questions** (after)
> Factor the exact work as W = mgh/(1 + h/R).
- **Shows:** W against h for exact GMm(1/R − 1/(R+h)) and mgh, on a log h axis from 1 m to 10⁷ m, with the ratio (mgh−W)/W=h/R as a second line. Marks at 63.71 km (1 %) and at h = R. A strip of reference heights (aircraft, ISS, geostationary) labelled as scale.
- **Interaction:** Cursor on h reads both works and the percent error.
- **Why here:** The 1 % threshold is a number; the plot shows how the error grows linearly with h/R and how far 'near the ground' really extends.
- **Purposes:** regime-or-breakdown, scale-or-magnitude · **Build with:** figure-kit
- **Text equivalent:** Relative error of mgh equals h/R: 1 % at 63.71 km and 100 % at h = R.
- **Verify first:** Take reference altitudes from the repository's physics data, not from memory; the program value 63.71 km depends on R = 6371 km.

#### M14-07 · Question-to-tool decision map
**high** · effort M · concept map · textbook · section `lin-choose-the-tool` · anchor **P1** (after)
> A rope pulls a door. To predict work you need the displacement
- **Shows:** Door seen from above with the rope force F, handle displacement d, hinge and position vector r. Five branches from the five questions to dot product, cross product, transpose of orthonormal columns, linear system and symmetric eigenproblem, each with a one-line output type: scalar, vector, coordinates, solution, axes. Tools are hidden until the learner clicks the question.
- **Interaction:** Click a question to reveal the tool and the output type; a self-check mode shows questions only.
- **Why here:** The section is entirely about matching a question to a tool. The picture should pose the physical situation first and reveal the tool, in line with the Cover-the-last-two-columns instruction.
- **Purposes:** summary-or-recap, notation-decoding · **Build with:** figure-kit
- **Text equivalent:** Five questions about a door, a rod, a tilted frame, a balance and a spinning body each map to one tool and one output type.

#### X-28 · Linear-algebra tool-selector visual decision map
**medium** · effort S · concept map · textbook · section `lin-choose-the-tool` · anchor **P1** (after)
> A rope pulls a door. To predict work you need the displacement of the handle.
- **Shows:** Compact branching decision map starting from 'What physical output do you need?' -> Scalar component/work (dot product a dot b) \| Perpendicular axis/torque (cross product r x F) \| Coordinates in a tilted frame (orthonormal Q^T v, Gram-Schmidt) \| Unknown tensions/reactions (elimination & rank) \| Uncoupled wobble-free axes (symmetric eigenproblem Q*Lambda*Q^T), each node carrying a tiny iconic glyph.
- **Why here:** Section lin-choose-the-tool explicitly asks learners to choose the right linear-algebra tool from physical wording before computing. A scannable visual decision map turns a dense prose list into a reusable reference card.
- **Purposes:** summary-or-recap, transfer-bridge · **Build with:** new component
- **Existing:** none (currently prose + check only)
- **Text equivalent:** Decision flowchart mapping five physical questions (work/component, torque/axis, tilted coordinates, force balance, wobble-free spin axes) to dot product, cross product, orthonormal projection, linear elimination, and symmetric diagonalisation.
- **Verify first:** Ensure every branch links cleanly to its corresponding mp-lin-* lesson id.

#### M14-08 · Torque vector and its projection on three axes
**high** · effort M · interactive figure · textbook · section `lin-moment-about-an-axis` · anchor **P2** (before)
> The program pushes with F = (30, 0, 40) N at r = (0, 0.5, 0) m.
- **Shows:** 3D oblique view with r=(0,0.5,0) m, F=(30,0,40) N, τ=(20,0,−15) N·m and the three axes. Projections of τ on x, y and z drawn as shadows, with 20, 0 and −15 N·m labelled and the y axis highlighted as the one that feels nothing. The sign convention: right-hand sense about each axis.
- **Interaction:** Choose the axis direction û (x, y, z or free angle sliders); readout of τ·û. A switch moves the reference point along the axis to show the answer unchanged.
- **Why here:** Learners must hold r, F, τ, û in a 3D picture. Showing the projection makes the 'hinge resists the rest' statement concrete.
- **Purposes:** geometry, notation-decoding, worked-example-step · **Build with:** figure-kit
- **Text equivalent:** τ=(20,0,−15) N·m; its component along any chosen unit axis is the moment about that axis.

#### M14-09 · Reveal for the −20 N·m sign
**low** · effort S · annotated illustration · textbook · section `lin-moment-about-an-axis` · anchor **questions** (after)
> A force (0, 0, 10) N acts at (2, 0, 0) m. Find the moment about the axis along y.
- **Shows:** Top-down view of a lever of length 2 m along +x with a 10 N force pointing along +z, and the curl of fingers showing the turn is opposite to the right-hand sense about +y.
- **Why here:** The sign is the usual stumbling block; a small drawing after the answer ties the sign to the right-hand rule. Low priority because the 3D figure above can cover it with a preset.
- **Purposes:** geometry, misconception-repair · **Build with:** two-state illustration
- **Text equivalent:** A 10 N force along +z at x = 2 m gives −20 N·m about y.

#### M14-10 · Plate with its three principal axes
**medium** · effort S · annotated illustration · textbook · section `lin-intermediate-axis` · anchor **P1** (before)
> A thin rectangular plate has principal moments 1, 2 and 3 kg·m².
- **Shows:** A thin plate in perspective with three body axes labelled by moments 1, 2 and 3 kg·m², the middle axis highlighted, and a small launch-error arrow near each axis. No trajectories drawn, so the stability question is left to the learner.
- **Why here:** Learners must know which physical axis has the middle moment. A static setup shows the three spins without giving away that the middle one flips.
- **Purposes:** new-concept, geometry · **Build with:** physics-art
- **Existing:** spinEnergy figure comes later and works only on the energy, not on the body.
- **Text equivalent:** Rectangular plate with principal moments 1, 2 and 3 kg·m² about its three body axes; the middle one is the axis with moment 2.
- **Verify first:** Check which plate edge direction corresponds to which moment so the picture is consistent with the program.

#### M14-11 · Polhode on the angular-momentum sphere
**high** · effort L · interactive figure · textbook · section `lin-intermediate-axis` · anchor **questions** (after)
> What stops the exponential growth?
- **Shows:** Sphere of radius \|L\| in body coordinates with the energy-level curves (polhodes) for I = 1, 2, 3. Closed loops around the axes 1 and 3, a saddle at axis 2 with the separatrix highlighted. A trajectory started near the middle axis follows the separatrix away and back.
- **Interaction:** Drag the starting point near an axis; the path is drawn and the flip time is read out.
- **Why here:** The answer says bounded growth, a sphere and an energy surface. This is the standard picture that makes 'saddle, bounded flip' visible, which the energy plot of spinEnergy cannot show. Put it after the question so the learner has to give the reason first.
- **Purposes:** graph-reading, mechanism, geometry · **Build with:** physics-stage
- **Existing:** spinEnergy compares launches at one instant. This picture shows the whole motion on the sphere.
- **Text equivalent:** Torque-free motion stays on the sphere of radius \|L\| and on one energy curve; near the middle axis the curve is a saddle that leads to a flip.
- **Verify first:** Needs Euler-equation integration to draw the curves; keep it offline and add a text table of the same points.

#### M14-12 · Two flywheels, equal M and R
**medium** · effort S · two-state predict/reveal · textbook · section `field-flywheel` · anchor **P1** (before)
> Two thin flywheels have equal mass M and outer radius R.
- **Shows:** Setup: two discs side by side, one with uniform shade, one with a ring-weighted shade whose density grows with r, both labelled M, R, ω. Reveal after the answer: a bar for I/(MR²) = 1/2 and 3/5 and the band dm = 2πcr² dr marked on the graded disc.
- **Why here:** The prediction asks which stores more energy; the setup is neutral on density, and the reveal links the band calculation to a number.
- **Purposes:** predict-then-reveal, new-concept · **Build with:** two-state illustration
- **Text equivalent:** Two discs of equal mass M and radius R, one uniform and one with density proportional to r; the graded one has I = 3MR²/5 against MR²/2.

#### M14-13 · I/(MR²) against exponent p
**medium** · effort M · plot · textbook · section `field-flywheel` · anchor **questions** (after)
> Generalise to density crᵖ. How far can you push p?
- **Shows:** Curve (p+2)/(p+4) for p from −2 to 20, with points at p=0 (1/2), p=1 (3/5) and the limit 1 at the hoop. The divergence point at p = −2 drawn as an asymptote with density profiles inset at p = −1, 0, 2.
- **Interaction:** Slider for p; inset density profile and a readout of I/(MR²).
- **Why here:** The text asks how far p can go, which is a limit statement. The picture shows the convergence edge and the hoop bound together.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** figure-kit
- **Text equivalent:** I/(MR²) = (p+2)/(p+4) rises from 0 at p = −2 toward 1 as mass moves to the rim.

#### M14-14 · Circle probe with flux and circulation
**medium** · effort S · annotated illustration · textbook · section `field-mystery` · anchor **P1** (before)
> A two-dimensional velocity is linear in position and vanishes at the origin.
- **Shows:** A circle of radius 2 m around the origin, with outward flux 8π and counterclockwise circulation −16π marked along the rim, and blank slots for a 2×2 matrix. Four question marks stand for the four entries. No field arrows, so the claim remains open.
- **Why here:** Learners need to see what the two meters measure on the rim: the net outward flux and the net circulation. Without arrows the four unknowns remain open.
- **Purposes:** geometry, new-concept · **Build with:** two-state illustration
- **Existing:** hiddenFlow adds flows and shows what the instruments miss. It does not show what the circle readings are or how many unknowns remain.
- **Text equivalent:** Two readings on a circle of radius 2 m, flux 8π and circulation −16π, against four unknown matrix entries.

#### M14-15 · Family of matrices that share both readings
**medium** · effort M · small multiples · textbook · section `field-mystery` · anchor **questions** (after)
> Describe every matrix that fits.
- **Shows:** Four linear flow fields drawn with the same flux and circulation but different p and s: a pure sink-and-source mix, a saddle and a shear. Divergence 2 and curl −4 printed on each; the dropped trace-free symmetric part highlighted.
- **Interaction:** Sliders for p and s that keep p+t=2 and s−q=−4 true; arrows redraw.
- **Why here:** The answer says a two-parameter family exists; seeing four visibly different flows with equal readings makes the claim believable.
- **Purposes:** misconception-repair, geometry · **Build with:** figure-kit
- **Existing:** hiddenFlow adds a flow to a reference. This shows the family sharing readings in one panel and is the better reveal after the answer, so consider merging.
- **Text equivalent:** Different (p, s) choices give visibly different flows but the same divergence 2 and curl −4.

#### M14-16 · Coil, field profile and traversal
**high** · effort M · annotated illustration · textbook · section `field-induction` · anchor **P1** (before)
> A fixed circular wire of radius R lies in the xy plane.
- **Shows:** Top view of the wire with R, counterclockwise sense, and the +z field as a shaded disc stronger at the centre and zero at the rim. A side profile of B0(1−r²/R²). The rim sample drawn as a ring of zeros so the student's wrong prediction is visible.
- **Why here:** The student's mistake is sampling the rim only. The picture shows that the rim value is zero while the disc carries flux, and fixes the orientation convention.
- **Purposes:** geometry, notation-decoding · **Build with:** physics-art
- **Text equivalent:** Field is zero at the wire but peaks at the centre; flux through the disc is πR²B0/2 and the traversal is counterclockwise from +z.

#### M14-17 · Flux and emf against time
**medium** · effort S · plot · textbook · section `field-induction` · anchor **questions** (after)
> Find the emf and check its dimensions.
- **Shows:** Φ(t) = πR²B0 cos ωt/2 and emf = πR²B0 ω sin ωt/2 on one time axis over two periods, with the quarter-period maxima marked and the flat flux peak at t = 0 flagged.
- **Interaction:** Slider for phase; vertical marker reads Φ and emf.
- **Why here:** The check question asks when emf is greatest, and the common error is the flux maximum. Two aligned curves answer it by sight.
- **Purposes:** graph-reading, multi-representation · **Build with:** graph data
- **Text equivalent:** Flux is a cosine and emf a sine of equal period; emf is largest in magnitude where flux crosses zero.

#### M14-18 · Two traces with a hidden limit
**high** · effort S · two-state predict/reveal · textbook · section `dyn-thermal-pair` · anchor **P2** (before)
> A technician proposes waiting longer to make the probe read 60 °C.
- **Shows:** Setup: axes with the probe starting at 20 °C and the sample at 60 °C, a dashed 60 °C line, and heat capacities 10 and 30 J/K labelled; no curves. Reveal: the curves P = 50 − 30e^(−t/5) and S = 50 + 10e^(−t/5) meeting at 50 °C, with the 40 °C crossing at 5.49 s.
- **Why here:** The text asks the learner to sketch both traces and mark the common limit. A blank-axes setup invites the sketch; the reveal confirms it.
- **Purposes:** predict-then-reveal, graph-reading · **Build with:** two-state illustration
- **Existing:** thermalPair lets the learner change the probe and compare the end value with the midpoint. This is the baseline case with the weighted sum made visible, so consider an upgrade of thermalPair to include the 10P+30S line.
- **Text equivalent:** Probe 20 to 50 °C and sample 60 to 50 °C with time constant 5 s; they meet at 50 °C, not 60 °C.

#### M14-19 · Two resonance curves, two peaks
**high** · effort M · plot · textbook · section `dyn-radio` · anchor **P2** (after)
> One meter records the amplitude of current. A second records voltage
- **Shows:** Current amplitude and capacitor voltage amplitude against ω from 5 to 15 rad/s for L=0.5 H, R=3 Ω, C=0.02 F. Peaks at 10 and 9.06 rad/s marked, and a spring-mass analogue row (q is x, I is v). Shown after the questions, not before.
- **Interaction:** Slider for R and a marker for ω; readouts of both amplitudes.
- **Why here:** The prediction is that both meters peak together; two curves with different peaks break it. Reveal-only so the learner commits first.
- **Purposes:** graph-reading, predict-then-reveal, multi-representation · **Build with:** figure-kit
- **Text equivalent:** Current peaks at 10 rad/s (2 A) while capacitor voltage peaks near 9.06 rad/s.

#### M14-20 · Ring-down trace and two frequencies
**low** · effort S · small multiples · textbook · section `dyn-radio` · anchor **questions** (after)
> Disconnect the source and close the same three components into a loop.
- **Shows:** Damped ring-down q(t) with the envelope e^(−3t), ring frequency 9.54 rad/s, next to the sweep peaks 10 and 9.06 so three frequencies for one circuit are visible together.
- **Why here:** Three different frequencies (10, 9.06, 9.54) are easy to confuse. A comparison on one axis separates them.
- **Purposes:** multi-representation, transfer-bridge · **Build with:** graph data
- **Text equivalent:** One circuit has three characteristic frequencies: 10, 9.06 and 9.54 rad/s.

#### X-29 · First-order and second-order ODE tool-selector maps
**medium** · effort S · concept map · textbook · section `de1-choose-the-tool` · anchor **P1** (after)
> A first-order problem is solved in four steps. Decide the form of the rate law,
- **Shows:** Compact flowchart for de1-choose-the-tool (and companion card for de2-choose-the-form): branching from 'Only long-time fate?' (equilibria & phase line f(y) = 0) -> 'Autonomous/separable?' (separate & integrate) -> 'Linear driven y' + p(t)y = q(t)?' (integrating factor / fading memory) -> 'Nonlinear or no closed form?' (RK4 + step-halving & Lipschitz check); paired on de2-choose-the-form with free ring (characteristic roots & Q) vs sinusoidal drive (phasor F/p(i*omega)) vs arbitrary kick/force (impulse response convolution).
- **Why here:** Both de1-choose-the-tool and de2-choose-the-form exist specifically to train tool selection before algebra. Visual decision maps make the structural branching immediately memorable and reinforce the check-against-a-limit final step.
- **Purposes:** summary-or-recap, transfer-bridge · **Build with:** new component
- **Existing:** none (currently table/prose + check only)
- **Text equivalent:** Decision flowchart routing first-order ODE questions to equilibrium analysis, separation of variables, integrating factor, or RK4 stepping with convergence checks.
- **Verify first:** Confirm the companion card for de2-choose-the-form aligns with its existing table wording.

#### M14-21 · Wording-to-tool decision map
**medium** · effort M · concept map · textbook · section `de1-choose-the-tool` · anchor **P2** (after)
> The table pairs the wording of a question with the tool.
- **Shows:** Flow chart: rate-law form (constant, linear, separable, nonlinear autonomous) to tool (equilibrium, integrating factor, separation, numerical step with check), each with a small phase line or slope sketch. Wording on the left is a cover-and-reveal column.
- **Interaction:** Click a wording to reveal the tool; scramble mode.
- **Why here:** The text says the skill is recognition from wording. A tiny picture per branch helps recall.
- **Purposes:** summary-or-recap, notation-decoding · **Build with:** figure-kit
- **Text equivalent:** Each wording in the table maps to one tool; the long-time question maps to setting the net rate to zero.

#### M14-22 · Error against steps for Euler, midpoint, RK4
**medium** · effort M · plot · textbook · section `de1-quadratic-fall` · anchor **P2** (after)
> The program compares the exact speed at t = 2 s with three steppers.
- **Shows:** Log-log error against number of steps for Euler, midpoint and RK4 with slopes −1, −2 and −4 and the points 20 Euler 0.17, 2000 Euler 1.6×10⁻³, 20 midpoint 4×10⁻³, 20 RK4 5×10⁻⁶. A second panel overlays v = v_t tanh(t/τ) against the 20-step Euler path.
- **Interaction:** Toggle methods; slider for steps.
- **Why here:** Numbers alone hide the 4 orders of magnitude and the shape difference; the plot shows both the cost and the accuracy.
- **Purposes:** graph-reading, scale-or-magnitude · **Build with:** figure-kit
- **Text equivalent:** Error falls as steps to the order of the method; 20 RK4 steps beat 2000 Euler steps by about 300 times.
- **Verify first:** The packet figures are stated, but the two-thousand step figure should be rechecked against the program output.

#### M14-23 · Wording-to-form map for second-order problems
**low** · effort S · concept map · textbook · section `de2-choose-the-form` · anchor **P2** (after)
> The table pairs the wording with the tool.
- **Shows:** Three columns of tiny traces: a free ringing decay (roots, envelope, Q), a steady sinusoid with a phase lag (complex amplitude), and an impulse followed by an arbitrary force (convolution with h). Wording hidden until clicked.
- **Interaction:** Click a wording to see its picture and tool.
- **Why here:** The table already pairs wording with tool; the small traces help recognise what each looks like on a scope.
- **Purposes:** summary-or-recap · **Build with:** figure-kit
- **Text equivalent:** Free ring-down, steady drive and arbitrary force each map to one of three tools.

#### X-27 · Side-by-side mechanical spring-damper and series RLC circuit analogy
**medium** · effort S · comparison · textbook · section `de2-rlc-ringdown` · anchor **P1** (after)
> A series RLC circuit obeys L q″ + R q′ + q/C = V(t), which is
- **Shows:** Paired schematic placing a horizontal mass-spring-damper (m, c, k, x, v, F) directly beside a series RLC loop (L, R, 1/C, q, I, V) with colour-coded one-to-one mapping rails and a simulated oscilloscope ringdown trace showing how two peak heights and one period recover R and C.
- **Why here:** Both physics-damped-motion P3 and mp-applied (dyn-radio & de2-rlc-ringdown) emphasise that RLC circuits obey the exact same differential equation as the damped mechanical spring, yet no visual currently places the two physical systems side by side.
- **Purposes:** transfer-bridge, multi-representation, real-world-anchor · **Build with:** new component
- **Text equivalent:** Side-by-side analogy diagram mapping a mass-spring-damper (m, c, k, x, v, F) to a series RLC circuit (L, R, 1/C, q, I, V) paired with a decaying oscilloscope trace.
- **Verify first:** Verify consistent symbols with both physics-damped-motion (c for damping) and de-damping / de2-rlc-ringdown (b or R, 2*gamma = R/L, omega0^2 = 1/(LC)).

#### M14-24 · Scope trace and phase portrait with eigen-directions
**medium** · effort M · annotated illustration · textbook · section `de2-rlc-ringdown` · anchor **P2** (after)
> The state (q, I) moves by the matrix [[0, 1], [−1/(LC), −R/L]]
- **Shows:** Scope trace of the ring-down with two successive peaks (ratio 1.8) and a period 2 ms marked, next to the (q, I) spiral and the eigenvector directions (1, −γ ± iω_d). Labelled readouts for γ, ω_d, R and C.
- **Interaction:** Slider for R and ratio of peaks; the spiral and the trace both change.
- **Why here:** The reading from period and peak ratio to R and C is the check question. The picture shows both measurements on the trace.
- **Purposes:** multi-representation, real-world-anchor · **Build with:** figure-kit
- **Text equivalent:** Period fixes ω_d, the peak ratio fixes γ, and together they give R = 2Lγ and C = 1/(L(ω_d²+γ²)).

#### M14-25 · Lock-in as projection
**high** · effort M · interactive figure · textbook · section `de2-lock-in` · anchor **P1** (after)
> Over a whole number of periods, cos ωt and sin ωt are orthogonal
- **Shows:** Signal plot with the product x·cos ωt shaded, its average giving a, and likewise x·sin ωt for b; a phasor panel with a, b as perpendicular coordinates, amplitude √(a²+b²)=0.50 and lag 0.927 rad for the check values 0.30 and 0.40. A noisy signal option.
- **Interaction:** Sliders for a and b, a window length that can be non-integer to show the leakage; readouts of a, b, amplitude and lag.
- **Why here:** The text depends on averages of products over whole periods; shading makes the orthogonality and the leakage with fractional windows visible.
- **Purposes:** geometry, mechanism · **Build with:** figure-kit
- **Text equivalent:** The averages of x cos and x sin, doubled, are the perpendicular coordinates a and b; the amplitude is their length and the lag is atan2(b, a).

#### X-31 · Lock-in amplifier signal-in-noise extraction block diagram
**medium** · effort S · real-world photo or schematic · textbook · section `de2-lock-in` · anchor **P1** (after)
> Over a whole number of periods, cos ωt and sin ωt are orthogonal: the average of
- **Shows:** Compact signal-flow diagram showing a noisy experimental waveform x(t) splitting into two multiplier branches (x cos(omega*t) and x sin(omega*t)), each passing through a whole-period averager (low-pass filter) to output clean DC quadrature readings (a, b) that reconstruct amplitude sqrt(a^2 + b^2) and lag atan2(b, a) while rejecting other frequencies.
- **Why here:** de2-lock-in bridges trigonometric orthogonality directly to a real laboratory instrument (lock-in amplifier) and foreshadows Fourier projection. A clean block diagram makes 'multiply by reference and average' visually transparent.
- **Purposes:** real-world-anchor, mechanism, transfer-bridge · **Build with:** new component
- **Text equivalent:** Block diagram of a lock-in amplifier multiplying a noisy input signal by cos(omega*t) and sin(omega*t) and averaging over whole periods to extract clean amplitude and phase coordinates.
- **Verify first:** Ensure signs match de2-lock-in P2 and check: a = 2<x cos(omega*t)>, b = 2<x sin(omega*t)>, lag delta = atan2(b, a).

#### M14-26 · One spatial mode, three clocks
**high** · effort M · small multiples · textbook · section `fou-one-basis-three-equations` · anchor **P1** (before)
> A string, a rod and a plate all use the sine modes sin(nπx/L)
- **Shows:** Setup row: mode n = 1 and 3 of sin(nπx/L) on [0, L]. Reveal row: the same modes evolving: oscillating for the string, decaying at rate Dn²π²/L² for the rod, growing in space for the plate, and the rod with loss γ.
- **Interaction:** Mode number n and time slider; rate readouts 0.0347 s⁻¹ for n = 1.
- **Why here:** The text asks the learner to decide what changes before the steps; the setup row is shared and the reveal row shows the three clocks.
- **Purposes:** multi-representation, transfer-bridge, predict-then-reveal · **Build with:** figure-kit
- **Text equivalent:** The same sine mode oscillates in the string, decays in the rod and grows across the plate, and loss adds the same γ to every rate.

#### X-30 · Triptych: one sine basis sin(n*pi*x/L), three equations (Wave, Heat, Laplace)
**high** · effort M · small multiples · textbook · section `fou-one-basis-three-equations` · anchor **P1** (after)
> A string, a rod and a plate all use the sine modes sin(nπx/L), because all
- **Shows:** Three side-by-side panels sharing the exact same spatial sine basis sin(n*pi*x/L) across the top: (1) Wave equation u_tt = c^2 u_xx with modes oscillating forever as cos(n*pi*c*t/L), (2) Heat equation u_t = alpha u_xx with high modes crushed rapidly as e^(-n^2*t/tau_1), and (3) Laplace equation u_xx + u_yy = 0 with high modes decaying spatially away from the heated edge as sinh(n*pi*y/a)/sinh(n*pi*b/a).
- **Why here:** This section is the capstone synthesis of the entire Fourier & PDE strand. Seeing the exact same spatial eigenfunctions evolve under three different 'clocks' side-by-side delivers the strand's core structural insight at a single glance.
- **Purposes:** summary-or-recap, transfer-bridge, multi-representation · **Build with:** new component
- **Existing:** pluckedString, rodCooling and plateRelaxation live in three separate chapters; none places all three evolutions side by side on the same mode basis.
- **Text equivalent:** Three-panel comparison showing the same sine modes sin(n*pi*x/L) oscillating endlessly in the wave equation, decaying at rate n^2 in time in the heat equation, and decaying spatially from a heated boundary in Laplace's equation.
- **Verify first:** Keep mode colours/notation consistent with pluckedString, rodCooling, and plateRelaxation in math-figures-physics-fourier.mjs.

#### M14-27 · Truncated square wave, spectrum and overshoot
**medium** · effort M · small multiples · textbook · section `fou-bandwidth-and-sampling` · anchor **P1** (after)
> A 100 Hz square wave passes through an amplifier that keeps frequencies up to 1 kHz.
- **Shows:** Square wave partial sums to the ninth harmonic with the 9 % overshoot at the corner, and the amplitude spectrum 1/n with the cut at 1 kHz, dropped power shaded.
- **Interaction:** Slider for the cutoff harmonic; mean-square error readout.
- **Why here:** Spectrum, waveform and error are three views of one cut-off. The constant overshoot is hard to believe without seeing it.
- **Purposes:** graph-reading, regime-or-breakdown · **Build with:** figure-kit
- **Text equivalent:** Keeping harmonics up to the ninth leaves the corner overshoot near 9 % of the jump; the dropped power is the shaded tail.

#### M14-28 · Aliasing: two tones, same samples
**high** · effort M · two-state predict/reveal · textbook · section `fou-bandwidth-and-sampling` · anchor **check** (after)
> You record a 440 Hz tone at 600 samples per second.
- **Shows:** Setup: a 440 Hz cosine with sample dots at 600 samples/s. Reveal: the 160 Hz cosine through the same dots, plus a spectrum fold diagram around 300 Hz with the 1200 samples/s case where 440 Hz stays.
- **Interaction:** Sampling rate slider and tone frequency slider; the apparent frequency is read out.
- **Why here:** Aliasing is the hardest idea in the section; the shared sample dots break the idea that the recording keeps the true frequency.
- **Purposes:** misconception-repair, graph-reading · **Build with:** figure-kit
- **Text equivalent:** A 440 Hz tone sampled at 600 per second gives the same numbers as a 160 Hz tone.

**Notes on existing visuals**

- *chargeSteps (calc-rc-charging)* — Four fixed Euler steps; no circuit or step-ratio sweep. **Suggestion:** Add the step-ratio slider or place the circuit setup before it.
- *thermalPair (dyn-thermal-pair)* — Compares final reading with the midpoint, but does not show the weighted conserved sum 10P+30S. **Suggestion:** Add a readout of the weighted mean as the fixed line.
- *hiddenFlow (field-mystery)* — Shows what instruments miss, but not the flux and circulation on the circle. **Suggestion:** Show the circle probe and the four-entry unknown set.
- *spinEnergy (lin-intermediate-axis)* — Energy against launch angle gives the saddle but not the flip. **Suggestion:** Pair with a polhode figure after the stability question.

<details><summary>Sections judged better without a new visual (1)</summary>

- `de1-quadratic-fall`: The questions block is a single grading remark; the plot in the P2 spot covers the section.

</details>
