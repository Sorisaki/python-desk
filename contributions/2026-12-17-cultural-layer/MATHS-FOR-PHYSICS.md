# Mathematics for physics: stories and visual spots in reading order

Every lesson, with its new stories in full and its catalogued visual spots as one-line markers (▣). Under a marker stand the caption or the drawing cue that a story wrote for it. ◇ marks a picture that a story asks for and the visual catalog does not have. The claims behind each story are in [stories.json](stories.json).

## Calculus

### Differentiate products, quotients and compositions

`mp-calc-derivative-rules`

▣ **M1-01** Stacked x, v, K and dK/dt traces share one time axis (small multiples, high priority)

#### The d, the dot and the prime

*R7-02 · margin note · after L3: “The building blocks are d/dt tⁿ = n tⁿ⁻¹, d/dt sin ωt…”*

The lesson writes a derivative as d/dt and as a prime. Both have owners, and so does a third notation, the dot. The d is Leibniz’s: dx, dy and the quotient dx/dy first appear in his manuscript of 11 November 1675, and in 1684 he named the subject calculus differentialis. Its virtue shows in the chain rule. Write dK/dt = (dK/dv)(dv/dt) and the middle variable sits visibly between the two slopes. Newton’s sign was a dot. In his Method of Fluxions, composed in Latin in 1671 and first printed in English in 1736, flowing quantities are fluents, and their speeds, his fluxions, are written with “the same letters pointed”. The prime is Lagrange’s: u′ = du/dx appears in a memoir of 1772, where he also wrote of a fonction dérivée, a derived function. To differentiate and find a derivative is to use Leibniz’s Latin and Lagrange’s French in the same breath.

Sources: [MacTutor: Earliest Uses of Symbols of Calculus](https://mathshistory.st-andrews.ac.uk/Miller/mathsym/calculus/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (D)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/d/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (F)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/f/)

▣ **M1-02** Nested boxes for K = ½m(Aω cos ωt)² (annotated illustration, medium priority)
  - Drawing cue from R7-02: Under the three nested boxes write the same chain in Leibniz’s form, dK/dt = (dK/du)(du/dt), colouring dK/du as the outer slope and du/dt as the inner, so the middle du is seen to sit between them. A small note “Lagrange: K′ = (outer)′ · u′” can sit beside it.

▣ **M1-03** Lift car, cable and drum setup (annotated illustration, medium priority)

#### What a horse could do all day

*R7-03 · margin note · after P1: “To size the cable, start with force balance. To size the motor,…”*

In the 1780s James Watt needed a way to state the output of a steam engine, and he took the horse as his yardstick. One account has him watching horses haul the sweep arms of mine pumps through a ten-hour working day. His unit came to 33,000 foot-pounds of work every minute: 33,000 pounds of water lifted one foot. Jim McCabe, a former collections manager at the Henry Ford museum, points out what the figure hides. For a few seconds a horse can manage 12 to 15 horsepower, yet across the ten hours it averages about one, and farmers who swapped horses for engines learned to buy three engine horsepower for each horse.

At the British Association meeting at Southampton in August 1882, its president, C. William Siemens, proposed naming the power of one ampere through one volt a Watt, because Watt “first had a clear physical conception of power”. He added the exchange rate: a horse-power is 746 watts. At that rate the lesson’s lift needs 6,000 W at cruise, about 8.0 horsepower, and 7,200 W just before the cruise speed is reached, about 9.7.

Sources: [C. William Siemens, presidential address, Report of the British Association for the Advancement of Science (Southampton, 1882), Internet Archive](http://archive.org/stream/reportofbritisha83brit/reportofbritisha83brit_djvu.txt) · [The Henry Ford: Horse Power in Agriculture History](https://www.thehenryford.org/collections/explore/articles/horse-power)

▣ **M1-04** Power ledger: T·v splits into dK/dt and dU/dt (comparison, medium priority)
  - Drawing cue from R7-03: Add a second scale in horsepower (watts ÷ 746) beside the power ledger: 7,200 W is 9.65 hp, 6,000 W is 8.04 hp and 3,600 W is 4.83 hp. Mark the launch bar as the one the motor must be sized for.

▣ **M1-06** A corner hidden from a centred slope (static diagram, low priority)

▣ **M1-05** Rectangle of sides u and v grows by two strips (annotated illustration, high priority)
  - Drawing cue from R7-01: Add a preset with u = v = t at t = 1 and h = 0.1: the true change is 0.21 (two strips of 0.10 and a corner of 0.01), while the product of the changes is that corner alone. Label that corner “Leibniz’s guess, 11 Nov 1675” and keep it in the colour used for “vanishes faster”.

#### The wrong product rule in a Paris manuscript

*R7-01 · story · after P4: “A rule is only useful if it survives a test. The program…”*

**Leibniz asked on 11 November 1675 whether the difference of a product is the product of the differences. One substitution said no, and showed why the rule has two terms.**

On 11 November 1675, in Paris, Gottfried Wilhelm Leibniz (1646–1716) set out to examine “whether dxdy is the same thing as dxy”. Child’s translation prints it without brackets, but the question is the one this lesson asks of any rule: is the change in a product the product of the changes? Leibniz had come to Paris in 1672 on an errand for Baron Boineburg, hoping to turn Louis XIV away from attacking German lands, and had begun mathematics under Christiaan Huygens that autumn. Two weeks before this manuscript he had first written ∫, a long S for summa.

The guess seemed to pass its first test. On one worked example the two sides appeared to agree, and J. M. Child, who translated the manuscripts in 1920, remarks in a footnote that Leibniz “should have known better than to trust a single example as a verification of an affirmative rule.” The trouble appeared when Leibniz added things up. If d(vψ) were dv dψ, summing would make the sum of the products dv dψ equal to vψ, and vψ is the product of the two separate sums. That, he wrote, “is absurd”. He admitted the difficulty in plain words: “although just above I stated that this was the case, and it appeared to be proved. This is a difficult point.”

Then he settled it with the smallest possible case. Take both factors equal to x and let x become x + p. The difference of the product is (x + p)(x + p) − xx, which is 2px + p². The product of the differences is (x + p − x)(x + p − x), which is p². Child notes that one breach of a supposed general rule is enough. The sizes show why: as p shrinks, the first answer falls in proportion to p and the second in proportion to p², so they cannot agree. In this lesson’s symbols, with t and h, the product of the changes is the corner Δu Δv of the growing rectangle, the one piece of Δ(uv) that vanishes faster than h. Leibniz’s guess kept the corner and lost the strips.

Ten days later the right answer was on the page. The product rule appears in the manuscript of 21 November 1675. In Child’s translation Leibniz meets a relation he calls “a really noteworthy theorem and a general one for all curves”, then adds that “nothing new can be deduced from it, because we had already obtained it.” In 1684 he printed the rules for powers, products and quotients in the Acta Eruditorum, a journal then two years old, with no proofs. Jacob Bernoulli took the paper for an enigma rather than an explanation.

*At the bench.* Repeat Leibniz’s test in this lesson’s symbols. With u = v = t, shifting t to t + h changes t·t by 2th + h², while the product of the changes is h². Then run the lesson’s program: at t = 0.8 the product rule and the central difference both give −0.121138 for t·e⁻²ᵗ, and u′v′ gives −0.403793.

◇ **New portrait.** Oil portrait of Leibniz by Christoph Bernhard Francke (before 1729, Herzog Anton Ulrich Museum, Brunswick). Caption: Gottfried Wilhelm Leibniz, oil on canvas by Christoph Bernhard Francke, painted before 1729 and now in the Herzog Anton Ulrich Museum, Brunswick. Francke worked in Hanover and Brunswick, where Leibniz spent his working life as librarian and court councillor. ([source](https://commons.wikimedia.org/wiki/File:Gottfried_Wilhelm_Leibniz,_Bernhard_Christoph_Francke.jpg); rights: Public domain (Creative Commons Public Domain Mark 1.0))

Sources: [J. M. Child (trans.), The Early Mathematical Manuscripts of Leibniz (1920), Internet Archive](https://archive.org/stream/earlymathematic01gerhgoog/earlymathematic01gerhgoog_djvu.txt) · [MacTutor: Gottfried Wilhelm Leibniz](https://mathshistory.st-andrews.ac.uk/Biographies/Leibniz/) · [MacTutor: Earliest Uses of Symbols of Calculus](https://mathshistory.st-andrews.ac.uk/Miller/mathsym/calculus/)

▣ **M1-07** Error against h on log-log axes (plot, medium priority)

▣ **M1-08** Force, velocity and power traces with a phase slider (interactive figure, high priority)

### Set up an integral and evaluate it with the fundamental theorem

`mp-calc-ftc-substitution`

▣ **M1-09** Same area on a stretched axis: t → u (two-state predict/reveal, medium priority)

▣ **M1-10** Midpoint sums of 1/x² on [−1, 1] refuse to settle (interactive figure, high priority)
  - Drawing cue from R7-06: Add a one-line margin beside the climbing sums: “Endpoint recipe: −2. Limit of sums: no limit.” Keep the two statements in different colours so the page shows which definition detects the failure.

▣ **M1-11** Before and after the buffer, with sign convention (two-state predict/reveal, medium priority)

▣ **M1-12** Add the 250 N limit and the peak rectangle to the two-pulse graph (plot, low priority)

▣ **M1-13** A rod sliced like a pulse (comparison, medium priority)
  - Drawing cue from R7-05: Draw each strip with its sign written out: “∫ F(t) dt” beside the force strip and “∫ λ(x) dx” beside the rod slice, with a small S under each ∫ and the strip’s width under each d. Keep the variable of the slice in the same colour in the strip and in the symbol.

#### The dx arrived two weeks after the S

*R7-05 · margin note · after P2: “To set up an integral, cut the quantity into slices on which…”*

Before Leibniz had a sign for adding up, he wrote omn., short for omnia, in front of the quantity to be summed. On 29 October 1675, in an unpublished manuscript, he proposed writing ∫ instead, so that ∫l stands for the sum of all the l’s: a long S, for summa. The slice came two weeks later. On 11 November he first wrote dx after the sign, replacing an x over d, in a manuscript on examples of the inverse method of tangents. Newton, in his Quadratura curvarum (1704), marked the same operation with a small bar above x or a box around the term. Cajori judged the bar easy to misread as x-prime and the box hard to print.

Limits were first given in words, then by Euler in brackets with Latin ab and ad. Fourier’s Analytical Theory of Heat (1822) wrote the sign with a below and b above, and in 1823 Pierre Frédéric Sarrus first used a bar to show an antiderivative evaluated at both limits, the step this lesson writes [−cos u]₀^π.

*What is disputed.* Jacob Bernoulli printed the word integral in the Acta Eruditorum of May 1690, usually counted as its first use in the present sense. His brother Johann also claimed to have introduced the term.

Sources: [J. M. Child (trans.), The Early Mathematical Manuscripts of Leibniz (1920), Internet Archive](https://archive.org/stream/earlymathematic01gerhgoog/earlymathematic01gerhgoog_djvu.txt) · [MacTutor: Earliest Uses of Symbols of Calculus](https://mathshistory.st-andrews.ac.uk/Miller/mathsym/calculus/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (I)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/i/)

▣ **M1-14** Running total A(x) and its slope f(x) (interactive figure, high priority)
  - Drawing cue from R7-04: Label the cursor “Newton’s moving line” and add a thin unit-height strip beside the area strip. As the cursor advances by dx, the rectangle gains 1·dx and the shaded area gains f(x)·dx, so the tangent readout for A(x) shows f(x) while the rectangle’s own total shows slope 1.

#### Newton’s unit rectangle

*R7-04 · story · after P1: “If G′ = f on [a, b] and f is continuous, then…”*

**In 1669 Newton let one moving line sweep out two areas at once. The curve’s height is how fast its area grows, which is this lesson’s G′ = f.**

The Royal Society’s manuscript of Isaac Newton’s tract De Analysi per aequationes numero terminorum infinitas (on analysis by equations of an infinite number of terms) opens with a note: “Sent by Dr. Barrow to Mr. Collins in a Letter dated July 31. 1669.” Isaac Barrow, then Lucasian professor at Cambridge, was trying to make his colleague’s mathematics known, and his correspondent John Collins lived in London. The tract circulated in manuscript and was not printed until 1711.

Its first rule is a recipe for areas. In today’s notation, a curve of height y = a xᵖ has the area a xᵖ⁺¹/(p + 1) beneath it. Newton’s first examples are y = x², with area x³/3, and y = 4√x, with area (8/3)·x^(3/2). The area of a sum of terms is the sum of the areas. Then comes a negative power. For y = x⁻² the rule gives −x⁻¹, an area that Newton says reaches without end toward one side and that his calculation counts as negative, since it lies on the other side of the ordinate BD. For y = 1/x the rule would divide by zero, and he remarks that this is the infinite area of the hyperbola.

Later in the tract, extending his rules from areas to the lengths of curves and other quantities, he gives the idea behind them as a picture. Take any curve ABD and a rectangle AHKB whose side BK is one. Let the line DBK slide uniformly away from AH, sweeping out the rectangle’s area AK, which is x, and the area ABD under the curve together. BK, which is 1, is the moment by which AK increases, and BD, which is y, is the moment by which ABD increases. Newton’s moment is how fast a quantity grows as the line advances, so the area under the curve grows at the speed y, the curve’s own height. That is this lesson’s statement in Newton’s hands: the running total A(x) has slope A′(x) = y. His formal proof of the first rule, in the tract’s closing sections, works instead with a vanishing increment o of the base.

Near the start of the tract, straight after the first two rules, comes the subtraction that closes the lesson’s formula. For y = x² + x⁻² the rule gives x³/3 − x⁻¹. Newton notes that surfaces of this kind are endless on both sides, so only a middle part can be given, and he finds it by subtracting the area belonging to the smaller base from the area belonging to the larger. With bases at x = 2 and x = 1 the larger gives 8/3 − 1/2 = 13/6, the smaller 1/3 − 1 = −2/3, and the strip between them is 13/6 + 2/3 = 17/6. That is G(2) − G(1) for G(x) = x³/3 − 1/x, with both limits on the side of x = 0 where the integrand is finite.

*At the bench.* In the lesson’s notation, A(x) = ∫₀ˣ F₀ sin(πt/T) dt has slope F₀ sin(πx/T): the picture Newton drew. To check his subtraction, run the midpoint sum for x² + x⁻² on [1, 2] with n = 1000 and compare it with 17/6 ≈ 2.83333.

*What is disputed.* Newton later offered De Analysi as evidence in his priority quarrel with Leibniz. Naoki Osada argues that the tract does not use fluxions and that its “moment” is a differential quotient, a rate, not a differential.

Sources: [Isaac Newton, De Analysi per aequationes numero terminorum infinitas, normalized transcription, The Newton Project (Royal Society MS/81/4)](https://www.newtonproject.ox.ac.uk/view/texts/normalized/NATP00204) · [MacTutor: Isaac Newton](https://mathshistory.st-andrews.ac.uk/Biographies/Newton/) · [MacTutor: A history of the calculus](https://mathshistory.st-andrews.ac.uk/HistTopics/The_rise_of_calculus/) · [Naoki Osada, Newton’s De Analysi and the Priority Dispute, Historia Scientiarum 32 (2022), abstract](https://www.jstage.jst.go.jp/article/historiascientiarum/32/1/32_17/_article/-char/en)

▣ **M1-15** Two integrands with asymptotes: 1/x² against 1/√|x| (comparison, low priority)
  - Drawing cue from R7-06: Under the 1/√|x| panel add the split-and-limit step in words: “cut out (−ε, ε), take the limit from both sides”, the treatment the Dictionary of Scientific Biography credits to Cauchy for singular integrands.

#### A dictionary that still defined it by subtraction in 1961

*R7-06 · margin note · after P2: “The hypotheses matter. The theorem as stated needs an integrand that is…”*

Cauchy gave the integral a new foundation. He was the first to define the definite integral adequately, as a limit of sums, and to treat improper integrals and the principal value of a singular integrand. His Oeuvres put it in one sentence, here in English: “This limit is called a definite integral.” Riemann then asked which functions have such a limit. His Göttingen habilitation, thirty months of work on representing functions by trigonometric series, set out the condition we now call Riemann integrability.

The older recipe, find an antiderivative and subtract, did not go away. William Osgood’s Introduction to the Calculus (1922) says “Thus the definite integral is, by definition, the limit of a sum”, yet Webster’s Third New International Dictionary (1961) still defined it as “the number obtained by finding an antiderivative of a function”, with the two endpoints substituted and the results subtracted. Substitute 1 and −1 into the antiderivative −1/x of 1/x², subtract in the usual order, and the recipe returns −2, the answer this lesson refuses.

Sources: [Hans Freudenthal, Dictionary of Scientific Biography: Augustin-Louis Cauchy](https://www.encyclopedia.com/people/science-and-technology/mathematics-biographies/augustin-louis-cauchy) · [MacTutor: Bernhard Riemann](https://mathshistory.st-andrews.ac.uk/Biographies/Riemann/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (D)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/d/)

▣ **M1-16** Boundary around two carts: equal and opposite impulses (annotated illustration, medium priority)

▣ **M1-17** Velocity graph given, position graph revealed (two-state predict/reveal, medium priority)

### Linearise and expand with Taylor series

`mp-calc-taylor`

▣ **M1-18** Add a relative-error panel with a 1 % band to the Taylor figure (plot, medium priority)
  - Drawing cue from R7-07: Next to the Python term-builder, print the multiplier at each step with the verse’s divisor under it (6 = 2² + 2, 20 = 4² + 4, 42 = 6² + 6) and the running products 6, 120, 5040. The error plot then shows that the term sizes fall by exactly these factors.

▣ **M1-19** Three expansions: harmonic well, quartic well, relativistic kinetic energy (small multiples, medium priority)

▣ **M1-20** Bowl and inverted bowl: same tangent, opposite curvature (two-state predict/reveal, high priority)

▣ **M1-21** Two error budgets: height θ²/12 against force θ²/6 (plot, medium priority)
  - Drawing cue from R7-08: Name the quantity behind each curve: θ²/12 is the first omitted term of the Taylor expansion of the height 1 − cos θ relative to its leading term, and θ²/6 the same for the force sin θ. A caption can add that the a = 0 case of the expansion is the one called Maclaurin’s.

#### A verse that builds each term from the last

*R7-07 · story · after P3: “At a = 0 the series of eˣ, sin x and cos…”*

**A Sanskrit rule from Kerala gives the sine as terms made one from the next, dividing by even numbers plus themselves. It is the recipe this lesson’s program follows.**

Verses 2.440 and 2.441 of the Yuktidipika, a commentary by Sankara Variar (circa 1500–1560) on the Sanskrit astronomy text Tantrasamgraha, state the sine series in words, with no formula. In one English translation, the rule begins: “Multiply the arc by the square of the arc, and take the result of repeating that (any number of times). Divide by the squares of the successive even numbers (such that current is multiplied by previous) increased by that number and multiplied by the square of the radius.”

Put the lesson’s sine program beside it. Let the arc be s and the radius r, with s = rθ. The first term is the arc itself. The second is the arc times its square, divided by 2² + 2 = 6 and by r², which comes to rθ·θ²/6. The next step repeats the move with 4² + 4 = 20, then 6² + 6 = 42. The verse then stacks the arc and these results in a column and subtracts each from the one over it, so the signs alternate. The divisors 6, 20 and 42 are 2·3, 4·5 and 6·7, exactly the factors (2k + 2)(2k + 3) by which the program turns one term into the next, so no factorial is ever computed. Multiply them and the factorials appear: 6 is 3 factorial, 6·20 = 120 is 5 factorial, and 120·42 = 5040 is 7 factorial. Divide out the radius and the rule reads sin θ = θ − θ³/6 + θ⁵/120 − θ⁷/5040 + …

Madhava of Sangamagrama (c. 1350–c. 1425) is credited with these series, but no surviving work of his states them. The attribution comes from later writers of the Kerala school. In the works of Nilakantha Somayaji (1444–1544) and Jyesthadeva (c. 1500–c. 1575) the series are plainly given to Madhava, alongside proofs and commentary that suggest how he may have found them. Jyesthadeva’s Yukti-Bhasa, written in Malayalam, explains the derivation, by a method some historians have read as term-by-term integration.

Madhava also recast the series for hand calculation. For a circle whose quarter measures 5,400 minutes of arc he gave the radius as 3437′ 44″ 48‴, with five computed constants, the first 2220′ 39″ 40‴; the modern rendering counts one division, six multiplications and five subtractions for a sine. The same commentary states the limit of a neighbouring rule, the one for finding an arc from its sine. Use the smaller of the sine and the cosine as the given sine, it says. “Otherwise, there would be no termination of results even if repeatedly (computed).”

*At the bench.* Print the lesson program’s multiplier −x²/((2k + 2)(2k + 3)) for k = 0, 1, 2. You get −x²/6, −x²/20 and −x²/42, the divisors of the verse. Then multiply 6 · 20 · 42 and check that you get 5040, which is 7 factorial.

*What is disputed.* No surviving work of Madhava states the series, so the attribution rests on Nilakantha and Jyesthadeva. Dates given for the Yuktibhasa range from about 1530 to about 1550. Whether any of this reached Europe is a separate question: David Bressoud wrote that “There is no evidence that the Indian work on series was known beyond India, or even outside Kerala, until the nineteenth century.”

Sources: [Wikipedia: Madhava series (translations of Tantrasamgraha-vyakhya / Yuktidipika verses; translator not named on the page)](https://en.wikipedia.org/wiki/Madhava_series) · [MacTutor: Madhava of Sangamagrama](https://mathshistory.st-andrews.ac.uk/Biographies/Madhava/) · [Wikipedia: Kerala school of astronomy and mathematics](https://en.wikipedia.org/wiki/Kerala_school_of_astronomy_and_mathematics)

#### A coffeehouse remark and two names

*R7-08 · margin note · after P1: “Near zero the leading error in sin θ ≈ θ is −θ³/6…”*

Brook Taylor traced his series to a conversation. In a letter to John Machin of 26 July 1712 he wrote that the idea came from something Machin said in Child’s Coffeehouse in London, about using “Sir Isaac Newton’s series” on Kepler’s problem and “Dr Halley’s method of extracting roots”. His 1715 book Methodus incrementorum directa et inversa holds two versions of the theorem. According to one modern study, one began as a generalisation of Halley’s method for the Kepler equation, and the other as a way of expanding solutions of fluxional equations. The theorem drew little notice until 1772, when Lagrange declared it the foundation of the differential calculus, and the phrase Taylor’s series seems first to appear in 1786, in Lhuilier. The case at a = 0, the one this lesson tabulates for sin, cos and eˣ, carries another name. Colin Maclaurin used it in his Treatise of Fluxions (1742) and acknowledged Taylor.

Sources: [MacTutor: Brook Taylor](https://mathshistory.st-andrews.ac.uk/Biographies/Taylor/) · [MacTutor: Colin Maclaurin](https://mathshistory.st-andrews.ac.uk/Biographies/Maclaurin/)

▣ **M1-22** Hidden singularities at ±i set the radius (static diagram, high priority)
  - Drawing cue from R7-09: Mark the distance from the origin to each singularity on the plane (1 for ±i, 1 for −1) and draw the circle through them, so that the radius of convergence reads as a measured length. Add a note that Cauchy proved the general statement in Turin, 1831–1832.

#### Cauchy in Turin, and a series that stops at one

*R7-09 · margin note · after P1: “A Taylor series is a claim about a neighbourhood. The series of…”*

In 1831 Augustin-Louis Cauchy went to Turin. After the July Revolution of 1830 he did not return to Paris to swear the new regime’s oath, and lost his positions there. The King of Sardinia, whose capital was Turin, offered him a chair of theoretical physics. Menabrea, who attended the courses, remembered “obscure clouds” of lecture, jumping from formula to formula, and said that of the thirty who enrolled “I was the only one to see it through.”

Yet it was in the Turin memoirs of 1831–1832 that he seems first to have proved the theorem behind this lesson’s warning: a function of a complex variable with a continuous derivative develops into a power series that converges in a circle whose boundary contains the next singularity. For 1/(1 + x²), smooth for every real x, the singularities sit at x = ±i, one unit from the origin. The series cannot converge beyond |x| = 1 although nothing happens on the real line. The same memoirs give an integral expression for the remainder when the series is cut off.

*What is disputed.* That the circle-of-convergence theorem was proved in these memoirs is a cautious reading: it “seems to have been proved” there, in one historian’s words. A summary appeared in 1837 and the papers were republished in 1840–1841.

Sources: [Hans Freudenthal, Dictionary of Scientific Biography: Augustin-Louis Cauchy](https://www.encyclopedia.com/people/science-and-technology/mathematics-biographies/augustin-louis-cauchy) · [MacTutor: Augustin-Louis Cauchy](https://mathshistory.st-andrews.ac.uk/Biographies/Cauchy/)

▣ **M1-23** Partial sums of ln(1 + x) at x = 0.9 and 1.1 (interactive figure, medium priority)

▣ **M1-24** Same flat well, two clocks: inertial swing and drag creep (small multiples, medium priority)

▣ **M1-25** Slide a through zero: single well to double well (interactive figure, medium priority)

### Solve x′ = kx and x″ = −ω²x with exponentials, sines and cosines

`mp-calc-exp-trig`

▣ **M1-26** Phase-plane companion (x, v/ω) for the oscillator figure (interactive figure, high priority)

▣ **M1-27** e^{iθ} on the unit circle with cos and sin as shadows (interactive figure, medium priority)
  - Drawing cue from R7-10: In the faded series row, add the e series as a second line with Euler’s 1748 value 2.718281828459045235 and the first omitted term, 1/20 factorial ≈ 4 × 10⁻¹⁹, so the figure shows the same stop-and-estimate rule used for sin θ.

▣ **M1-28** One photograph, two films (comparison, low priority)

▣ **M1-29** The 5 cm circle from the readings (3, −4) (interactive figure, high priority)

#### The number e began as a question about interest

*R7-11 · margin note · after P2: “Suppose x′ = kx and x(0) = x₀. Try the series x…”*

For decades e hovered unnoticed behind logarithms. In 1661 Christiaan Huygens worked out the base-ten logarithm of e to 17 decimal places, yet only as a constant in his calculations. When e was finally isolated, it came through compound interest, not logarithms. In 1683 Jacob Bernoulli, studying interest added continuously, asked what happens to (1 + 1/n)ⁿ as n grows, and used the binomial theorem to show that it stays between 2 and 3. By one historian’s count, it was the first number ever defined by a limiting process. The values close in: 2 for n = 1, 2.594 for n = 10, 2.705 for n = 100, 2.717 for n = 1000.

Turn the sign round and you have this lesson’s decay. Let a quantity lose 1/n of itself in each of n equal steps across one time constant τ. It keeps (1 − 1/n)ⁿ: 0.349 for n = 10, 0.366 for n = 100, closing on 1/e = 0.3679. In 1690 the number got its first name, when Leibniz wrote to Huygens and called it b.

Sources: [MacTutor: The number e](https://mathshistory.st-andrews.ac.uk/HistTopics/e/)

▣ **M1-30** Decay curve with τ ladder and tangent intercept (plot, medium priority)
  - Drawing cue from R7-11: Add a small inset to the τ ladder showing (1 − 1/n)ⁿ for n = 10, 100, 1000 (0.349, 0.366, 0.3677) closing on the marked first rung at 0.368, so the equal-ratio steps are seen to come from finer and finer compounding.
  - Drawing cue from R7-12: Give the decay curve a carbon-14 preset: half-life 5,600 years on the half-life axis and τ = 8,079 years on the ladder. Mark the 5,000-year Egyptian sample at 0.62 τ, where the curve stands at 0.54.

#### Libby’s clock runs on e⁻ᵗ/τ

*R7-12 · margin note · after P3: “With k = −1/τ the solution decays with time constant τ, falling…”*

At the 1960 Nobel ceremony, Professor A. Westgren explained Willard Libby’s method of dating with carbon-14. Cosmic rays make carbon-14 high in the atmosphere, and in the carbon dioxide of the air about one atom in a million million is of that kind. Living things hold it in the same ratio as the air does. Death ends the exchange, and the carbon-14 decays: 5,600 years to turn half of it into nitrogen, another 5,600 to leave a quarter. Westgren also gave the average lifetime, “approximately 8,000 years”. That is the lesson’s time constant τ, and 5,600/ln 2 = 8,079 years.

Libby, who published the idea in 1947, tested the clock on charcoal and wood from Egyptian graves whose dates the Egyptologists had fixed, the oldest about 5,000 years old, from the time of Vizier Hemaka. A sample that age should keep e^(−5000/8079), about 54%, of its carbon-14. He also checked redwood heartwood whose age the tree rings gave exactly, and found petroleum, from organisms that lived millions of years ago, completely inactive.

Sources: [NobelPrize.org: Nobel Prize in Chemistry 1960, presentation speech](https://www.nobelprize.org/prizes/chemistry/1960/ceremony-speech/) · [NobelPrize.org: Willard F. Libby, biographical](https://www.nobelprize.org/prizes/chemistry/1960/libby/biographical/)

#### Eighteen decimals of e, and no working shown

*R7-10 · story · after P1: “Insert x = iθ into the series of eˣ. The even powers…”*

**In 1748 Euler printed e to eighteen places and gave the formula this lesson proves from series, with sine and cosine as functions to expand, not chords.**

In the Introductio in analysin infinitorum (1748), Leonhard Euler (1707–1783) printed e as 2.718281828459045235, eighteen decimal places, without saying where the digits came from. He probably worked them out himself. About twenty terms of the sum of reciprocal factorials, a series the book sets beside the limit of (1 + 1/n)ⁿ, would give that accuracy. The count agrees with the first-omitted-term rule of the Taylor lesson. Stop after the term 1/19 factorial, and the first omitted term, 1/20 factorial, is about 4 × 10⁻¹⁹, too small to disturb the eighteenth place.

Euler is credited with being the first to treat sine and cosine as functions, where Ptolemy had used chords. The Introductio defines analysis as the study of functions and builds the calculus on elementary functions rather than on geometric curves. With eˣ, sin x and cos x all standing as functions with series, the step this lesson takes in its Euler-formula section is to put an imaginary argument into the exponential. The same book gives the result, eⁱˣ = cos x + i sin x.

Accounts of his route differ. One has him reaching the tie between sine, cosine and the complex exponential by way of De Moivre’s formula. Another has him, around 1740, setting the series of the exponential beside those of the trigonometric functions, as this lesson does. Roger Cotes had presented a geometrical argument in 1714 that can be read, once a misplaced factor of −1 is corrected, as ix = ln(cos x + i sin x). And the letter i is Euler’s own, though it dates from 1777, almost thirty years after the book.

Put x = π and the formula says e^(iπ) = −1, the same relation as ln(−1) = πi, up to the many values a complex logarithm can take. Euler had found that logarithm in 1727, yet the Introductio treats logarithms of positive numbers only. He did not publish a complete theory of logarithms of complex numbers until 1751.

*At the bench.* The program in this section sums 24 terms of (2i)ⁿ divided by n factorial and compares the result with cos 2 and sin 2. Change 2i to 1 and the same loop sums Euler’s series for e. Print it beside 2.718281828459045235. Python floats carry about 16 digits, so the match ends there.

*What is disputed.* Sources differ on how Euler reached the formula: through De Moivre’s formula, or by comparing series around 1740. Cotes’s 1714 result is stated for a logarithm, and a complex logarithm has many values, so it is not the same statement as Euler’s.

◇ **New portrait.** Pastel portrait of Euler by Jakob Emanuel Handmann, 1753, Kunstmuseum Basel. Caption: Leonhard Euler, pastel on paper by Jakob Emanuel Handmann, signed and dated 1753, in the Kunstmuseum Basel. Euler had printed the Introductio in analysin infinitorum five years earlier, and Handmann, like Euler, came from Basel. ([source](https://commons.wikimedia.org/wiki/File:Leonhard_Euler.jpg); rights: Public domain (Creative Commons Public Domain Mark 1.0))

Sources: [MacTutor: The number e](https://mathshistory.st-andrews.ac.uk/HistTopics/e/) · [MacTutor: Leonhard Euler](https://mathshistory.st-andrews.ac.uk/Biographies/Euler/) · [Wikipedia: Euler’s formula (history)](https://en.wikipedia.org/wiki/Euler%27s_formula)

▣ **M1-31** Add a negative real part: the circle becomes a spiral (interactive figure, low priority)
  - Drawing cue from R7-10: Label the spiral with its two factors, e^{(−1/τ + iω)t} = e^{−t/τ} · e^{iωt}: the first sets the radius, the second the angle. Euler’s formula is what lets the second factor be read as a point on the unit circle.

▣ **M1-32** Two phase conventions agree at t = 0 and disagree in slope (comparison, medium priority)

### Solve separable and linear first-order differential equations

`mp-calc-first-order-ode`

▣ **M2-01** Force balance at three speeds, with the sign of dv/dt (annotated illustration, high priority)
  - Drawing cue from R7-13: Note beside the upward bv arrow that for a sphere in slow flow b grows with the radius, not the area, as Stokes found, so shrinking the ball weakens the weight faster than the drag.

▣ **M2-02** Several starting speeds, one gap decaying by e (interactive figure, medium priority)

▣ **M2-03** One curve, four physical dressings (small multiples, medium priority)

▣ **M2-04** Linear drag against quadratic drag, same terminal speed (plot, medium priority)
  - Drawing cue from R7-13: Add a second small panel or label showing how each law’s terminal speed responds when the object is made ten times smaller: ÷100 for linear drag, ÷√10 for quadratic. The straight and curved log-gap lines then read as two answers to Stokes’s cloud question.

#### The clouds that ought to have fallen

*R7-13 · story · after L4: “Always check an ODE solution twice. Substitute it back: does v′ equal…”*

**Stokes asked how fast a cloud droplet should fall under the quadratic law and got an answer the sky contradicts. The model has to follow the physics.**

On 27 April 1719 a gallery of St Paul’s Cathedral served as a laboratory. The experiments were overseen by John Theophilus Desaguliers, and the apparatus was hogs’ bladders. To make each one round, he wetted it, laid it in a hinged wooden box with a spherical hollow, and inflated it until it filled the cavity. Dropped from the gallery and timed with a pendulum and with a stop watch, the bladders were meant to show “how much the resistance of the air retards falling bodies”. Balls of lead, glass and pasteboard went down the same drop.

The question came from Book 2 of Newton’s Principia, where resistance is taken proportional to the speed, to the square of the speed, or to a mixture of the two. The first case is the gentle one: horizontal and vertical motion can be treated separately, and a body dropped from rest follows this lesson’s v = gτ(1 − e^(−t/τ)). The second is m dv/dt = mg − cv², with its tanh. Which law applies is a fact about the fluid and the falling thing, not a choice of convenience.

In 1851 George Gabriel Stokes found a place where the choice mattered by factors of twenty to six hundred. His paper was about pendulums, but it reached a result about spheres: at low speed the resistance is proportional “not to the surface, but to the radius of the sphere”. In today’s notation the drag is bv with b growing as the radius a. Weight grows as a³, so the terminal speed mg/b grows as a². Under the quadratic law the drag grows as a²v², and the terminal speed √(mg/c) grows only as √a.

Stokes then did the sum for a cloud, whose water droplets are heavier than the air yet hang in it. A droplet a thousandth of an inch across, he found, falls at 1.593 inches per second. One ten times narrower falls a hundred times slower, at .01593. The common theory gave 32.07 in/s and 10.14 in/s, because tenfold narrowing costs it only a factor of √10, about 3.2. At the larger size, he noted, the part of the resistance that goes as v² was not quite a four-hundredth of the weight. His conclusion: “It appears then that the apparent suspension of the clouds is mainly due to the internal friction of air.”

The same regime turns up in the Nobel presentation speech of 1923 for Robert Millikan. His oil droplets, with a radius near a thousandth of a millimetre, fell at “only a fraction of a millimeter a second”, each seen through a telescope “like a bright star on a black background”. Before the fall could serve as a measurement, the speech adds, he had to work out how very small bodies fall through a gas.

*At the bench.* This lesson’s boat coasts at 6, 3 and 2 m/s at 0, 2 and 4 s. Test both laws as Stokes did. Linear drag halves the speed every 2 s and predicts 1.5 m/s; the square law, v = 6/(1 + t/2), predicts 2 m/s. The boat obeys the square law. Stokes’s slow, tiny droplets obey the linear one.

◇ **New portrait.** Portrait of Sir George Gabriel Stokes from the 1860s (Wikimedia Commons). Caption: George Gabriel Stokes in a portrait of the 1860s, about a decade after the paper that worked out how fast a cloud droplet falls. The friction of air in his sum came from pendulum experiments. ([source](https://commons.wikimedia.org/wiki/File:Ggstokes.jpg); rights: Public domain (Creative Commons Public Domain Mark 1.0), as stated on the Wikimedia Commons file page.)

Sources: [George Gabriel Stokes, On the Effect of the Internal Friction of Fluids on the Motion of Pendulums (1851), Internet Archive](https://archive.org/stream/b22464074/b22464074_djvu.txt) · [Charles Leedham-Green, Desaguliers, Hogs’ bladders, and St Paul’s cathedral (Principia translation blog)](https://principia.blog/2021/09/23/desaguliers-hogs-bladders-and-st-pauls-cathedral/) · [NobelPrize.org: Nobel Prize in Physics 1923, Presentation Speech](https://www.nobelprize.org/prizes/physics/1923/ceremony-speech/)

▣ **M2-05** Buoy strip: do the spacings ever stop shrinking? (two-state predict/reveal, high priority)

▣ **M2-06** Thrust and drag arrows at three speeds (annotated illustration, medium priority)
  - Drawing cue from R7-14: Add a small note that each of the three boats corresponds to one towed run, with the dynamometer reading standing for the drag arrow bv.

▣ **M2-07** Euler step size against the gap: decay, overshoot, blow-up (interactive figure, high priority)

#### A falling bead and the multiplier without a name

*R7-15 · margin note · after P2: “When the coefficients vary, look for a product derivative. For x′ +…”*

In May 1690 Jacob Bernoulli published a paper in Acta Eruditorum on the isochrone, the curve down which a particle reaches the bottom in the same time wherever it starts. Huygens had studied it in 1687 and Leibniz in 1689. Bernoulli reduced it to a nonlinear differential equation of the first order and solved that by the method now called separation of variables, the move this lesson makes with du/u = −dt/τ.

The lesson’s other tool, the multiplier μ with μ′ = pμ, came more untidily. Fatio de Duillier had used such a factor by 1687, and Johann Bernoulli’s teaching of it to l’Hôpital reached print as Reyneau’s summary in 1708. In 1739–1740 Clairaut proved that one always exists for a linear first-order equation, with Euler working on the same question alongside him. The phrase “integrating factor” itself is found in 1832, in W. C. Ottley’s Treatise on Differential Equations.

Sources: [MacTutor History of Mathematics: Jacob Bernoulli](https://mathshistory.st-andrews.ac.uk/Biographies/Bernoulli_Jacob/) · [Complete Dictionary of Scientific Biography: Alexis-Claude Clairaut](https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/clairaut-alexis-claude) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (I)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/i/)

▣ **M2-10** RC charging schematic with the charging curve (real-world photo or schematic, low priority)

▣ **M2-08** Net force against speed: the tangent at the balance speed (plot, medium priority)
  - Drawing cue from R7-14: Label the two marked points on the curve as two tow-tank runs and the tangent as the slope between them: one run is one point on this curve.

#### A truck on rails above a covered tank

*R7-14 · margin note · after P2: “Suppose a tow test finds that an extra 0.2 m/s requires an…”*

Beside William Froude’s house at Chelston Cross in Torquay lay a covered tank, 250 feet by 33 and 10 deep. A railway hung above it, and a truck on the railway could be drawn at any chosen speed. Under the truck a model hull was pulled through the water, and a self-acting dynamometer recorded how hard the water held it back. Froude had started on a first tank in 1859, with his own resources. In 1870 the Admiralty took up an offer to test ship models, which Edward James Reed, who headed the Navy’s constructive staff, had urged him to make, and in 1872 the Admiralty Experiment Works opened beside his home.

Every run gave one pair: a speed and the pull that held it. A set of them traces the curve that this lesson’s tow test samples twice, and two neighbouring runs give its slope, here 12 N for each 0.2 m/s, or 60 N per m/s.

Sources: [Grace’s Guide to British Industrial History: Admiralty Experiment Works](https://www.gracesguide.co.uk/Admiralty_Experiment_Works) · [Victor M. Ponce, San Diego State University: History of the Froude Number](https://ponce.sdsu.edu/froude_history.html)

▣ **M2-09** Probe memory: the exponential weighting kernel (interactive figure, medium priority)
  - Drawing cue from R7-15: Show the multiplier e^(s/τ) as a third faint curve under the weighting kernel, with a note that multiplying by it is the step that turns P′ + P/τ into a product derivative.

▣ **M2-11** Three coasting readings under two resistance laws (small multiples, medium priority)
  - Drawing cue from R7-13: Tag the two predictions in Panel A with the question Stokes asked of each law: which one reproduces the third reading? Mark 1.5 m/s as the linear-law prediction and 2 m/s as the quadratic-law value.

### Take partial derivatives and the gradient of a field

`mp-calc-gradient`

#### Atled, slope and a harp

*R7-17 · margin note · after L2: “A partial derivative changes one variable and holds the others fixed. ∂U/∂x…”*

In 1786 Adrien-Marie Legendre wrote ∂u/∂x for the coefficient of x in the difference of u, and kept du/dx for the complete difference of u divided by dx. He then abandoned the symbol; Carl Jacobi revived it in 1841, in a paper on functional determinants, choosing d for ordinary differentials and ∂ for partial ones.

The inverted triangle has a livelier record. Peter Guthrie Tait used ∇ for “the very singular operator devised by Hamilton” in his Elementary Treatise on Quaternions (1867), and William Robertson Smith, struck by its likeness to an Assyrian harp, suggested the name nabla. Maxwell, writing to Tait on 7 November 1870, tried the delta spelled backwards, “Atled”, and on 23 January 1871 began another letter with “Still harping on that Nabla?” In his 1873 Treatise he called it the slope. The word gradient arrived in 1897, when Horace Lamb wanted a name for “the property of a curve which is measured by the derived function”.

Sources: [MacTutor: Earliest Uses of Symbols of Calculus](https://mathshistory.st-andrews.ac.uk/Miller/mathsym/calculus/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (N)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/n/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (G)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/g/)

▣ **M2-12** Direction dial: D_u U against angle (interactive figure, high priority)
  - Drawing cue from R7-17: Label the gradient arrow in the direction dial with both historical names: slope (Maxwell, 1873) and the lesson’s ∇U, so the arrow of steepest ascent carries its older name.

#### The contour map that was never printed

*R7-16 · story · after P2: “Slide the rail sideways and repeat. The result resembles a contour map.…”*

**To weigh the Earth by a Scottish mountain’s pull, Charles Hutton drew lines of equal height to fill gaps in a table. His map is lost.**

No contour map of Schiehallion by Charles Hutton survives, and there is no evidence that he ever published one. We know the lines only from his description of them in 1778, and he drew them to fill gaps in a table.

The task began in 1774, when the Astronomer Royal, Nevil Maskelyne, made plumb-line observations on Schiehallion in Perthshire to measure the gravitational attraction of the mountain. It is 1,083 m high, with a simple sail-like profile and no neighbours close by. To turn the sideways tug on a plumb line into a density for the whole Earth, someone had to know the mountain’s mass, and so its shape. The survey was done under Maskelyne’s supervision by his former assistant, Barrow, and a local surveyor, Menzies: base lines north and south of the hill, a traverse around it, and transects running out from fixed points. The Royal Society asked Hutton, now professor of mathematics at Woolwich and author of the first English book on surveying, to process the data.

He divided the landscape into vertical prisms, arranged in circular sections, and took each prism’s height from the survey points inside it. Some prisms had none. His solution, in his own words, was “connecting together by a faint line all the points which were of the same relative altitude”. The result was a set of irregular nested polygons, “so many level or horizontal sections of the hills”, and since several of them crossed every little base he could read off an altitude for it. Isobaths, lines of equal depth, had appeared on sea charts since the early eighteenth century. For lines of equal height on land maps, the authors of a 2019 study say Hutton has some claim to be first.

From the mountain’s volume and the plumb-line readings came an answer: Maskelyne and Hutton put the Earth’s mean density at about 4,500 kg/m³, against 5,515 kg/m³ today. In 1811 John Playfair re-examined Schiehallion’s rock structure and recalculated it as 4,560 to 4,870.

*At the bench.* Hutton read heights between his lines; this lesson reads slopes from their spacing. On the reading card’s hill h = 100 − 2x² − 3y², find ∇h at (3, 2). Contours drawn for every metre of height then lie about 0.06 m apart there. Where on the hill would they sit twice as far apart?

*What is disputed.* The reasons the map was never printed are not known. The researchers who studied the surviving account note that Hutton expressed significant doubts about the accuracy of some of the observations, and raise the possibility that he blocked publication because of them. His claim to be the first to use contours on land maps is also hedged: lines of equal value were already used on some maps and sea charts.

◇ **New portrait.** Nineteenth-century engraving of Charles Hutton (1737–1823), 15.2 × 10.8 cm, from Smithsonian Libraries via Wikimedia Commons. Caption: Charles Hutton (1737–1823), engraved in the nineteenth century. In 1778 he explained how joining points of equal altitude with faint lines let him estimate the height of every prism in his model of Schiehallion. ([source](https://commons.wikimedia.org/wiki/File:Charles_Hutton.jpg); rights: Public domain (PD-Art, PD-old-100; Creative Commons Public Domain Mark), as stated on the Wikimedia Commons file page. Engraver: William G. Jackman.)

Sources: [Karen Rann, David Fairbairn and Ella Southern, Reconstructing the lost contours of Charles Hutton (ICA Abstracts, 2019), quoting Hutton’s 1778 account](https://ica-abs.copernicus.org/articles/1/307/2019/) · [The Geological Society of London: Schiehallion (100 Great Geosites)](https://www.geolsoc.org.uk/science-and-policy/100-great-geosites/historical-scientific-importance/schiehallion/)

▣ **M2-13** Contour map with two separate probes (two-state predict/reveal, medium priority)
  - Drawing cue from R7-16: Draw the contours in this map as closed, uneven and nested rather than as neat ellipses, the way Hutton’s polygons would look, and let the 1 mm probe moves cross two or three of them so that spacing reads directly as steepness.

▣ **M2-14** Rotating rail: energy per metre against rail angle (interactive figure, medium priority)

▣ **M2-15** Moving bead, moving contours: 12 J/s plus 5 J/s (two-state predict/reveal, medium priority)

▣ **M2-16** Slice the potential: holding y fixed (interactive figure, medium priority)
  - Drawing cue from R7-16: Mark where the slice y = y₀ crosses each contour on the map and carry those crossings down to the one-variable curve as points: the heights Hutton read from his lines, which now become the samples whose slope is ∂U/∂x.
  - Drawing cue from R7-17: Print Legendre’s distinction on the slice view: du/dx for the whole change, ∂U/∂x for the change with y held at y₀.

▣ **M2-17** xy/(x²+y²): flat on the axes, one half on the diagonal (small multiples, high priority)
  - Drawing cue from R7-18: Add a one-line note under the three one-variable plots: partial derivatives only look along the two axes, where f is 0, and the diagonal is the direction they never visit.

#### Genocchi’s name on Peano’s book

*R7-18 · margin note · after P1: “Differentiability guarantees D_u f = ∇f · u. A single linear approximation…”*

In 1882, preparing to teach the area of a curved surface, Giuseppe Peano realised that the definition in the course’s standard text, Serret’s, was incorrect. Hermann Schwarz, it turned out, had told Angelo Genocchi so the year before. In 1884 a text based on Genocchi’s lectures in Turin appeared, Calcolo differenziale e principii di calcolo integrale, with extensive additions by Peano. They pointed out errors in the better textbooks then in use: a function whose mixed partial derivatives do not commute, a counterexample to the prevailing account of minima. Genocchi declared in public that he had no part in compiling the book and that “everything is due to that outstanding young man Dr Giuseppe Peano”.

This lesson’s xy/(x² + y²) belongs to the same family of warnings. It is 0 on both axes, so both partial derivatives exist and vanish at the origin, yet it equals ½ along the diagonal and is not even continuous there.

Sources: [MacTutor History of Mathematics: Giuseppe Peano](https://mathshistory.st-andrews.ac.uk/Biographies/Peano/) · [Complete Dictionary of Scientific Biography: Giuseppe Peano](https://www.encyclopedia.com/history/historians-and-chronicles/historians-miscellaneous-biographies/giuseppe-peano) · [Harvard Math 21a exhibit: discontinuous function whose partial derivatives exist](https://legacy-www.math.harvard.edu/archive/21a_fall_09/exhibits/bitch/index.html)

▣ **M2-18** Second trap: a tangent step is free only to first order (static diagram, low priority)

### Integrate a force along a path and decide whether work depends on the route

`mp-calc-line-integral`

▣ **M2-19** One step of the line integral: dr, F and the projection (annotated illustration, high priority)

▣ **M2-20** The punctured plane: a field that passes the test and still circulates (comparison, high priority)
  - Drawing cue from R7-19: In the right panel add a thin closed canal circling the missing origin, labelled with the pressure change 2πρ per lap, so the figure shows why the test passes everywhere yet the loop fails to close.

▣ **M2-21** The fan table with two routes (two-state predict/reveal, high priority)
  - Drawing cue from R7-20: Add a note on the closed route: the area enclosed between the two routes, 2 m², times k = 3 N/m is the 6 J that a planimeter-style trace of the table’s outline would give.

#### A wheel that adds up a loop

*R7-20 · margin note · after P2: “On the northern edge every eastward metre earns 3 J. The north-first…”*

Mechanical planimeters astonished the nineteenth century for a particular reason. One built on a rotating cone could read off the area of a shape just by being carried round its edge, and, as Carl Maximilian von Bauernfeind wrote in 1853, “the area of a figure is known not to have any mathematical relationship whatsoever to the size of the circumference”. In 1854 Jakob Amsler, a mathematical physicist teaching at the Gymnasium in Schaffhausen, devised a practical, inexpensive polar planimeter and set up a workshop to make it; his shop produced 50,000 in his lifetime. Engineers used them to measure steam-engine indicator diagrams, the traces of pressure inside an engine.

What the instrument does is the lesson’s closed trip. Run one round the outline of the fan table and it reads 2 m². Multiply by k = 3 N/m and you have the 6 J of work the fans deliver on one lap.

◇ **New apparatus.** Amsler polar planimeter, 1876, made in Switzerland (Science Museum Group object 1876-626). Caption: A polar planimeter by Jakob Amsler, made in Switzerland in 1876 (Science Museum Group). It reports the area inside a traced outline, the way this lesson’s closed-loop work reports the area between two routes. ([source](https://collection.sciencemuseumgroup.org.uk/objects/co59825/polar-planimeter-amslers); rights: Image released under a CC BY-NC-SA 4.0 Licence, as stated on the page; catalogue text CC BY 4.0.)

Sources: [MacTutor History of Mathematics: Jacob Amsler](https://mathshistory.st-andrews.ac.uk/Biographies/Amsler/) · [Science Museum Group Collection: Polar planimeter, Amsler’s (1876-626)](https://collection.sciencemuseumgroup.org.uk/objects/co59825/polar-planimeter-amslers) · [ETHeritage (ETH-Bibliothek): Measuring Areas using the Orthogonal Planimeter](https://etheritage.ethz.ch/2023/06/28/orthogonalplanimeter/?lang=en)

▣ **M2-22** Same curve, two timings, same work (small multiples, medium priority)
  - Drawing cue from R7-20: Say in the caption that the same speed independence holds for a planimeter: it reads the same area however fast the tracer is moved.

▣ **M2-23** Quarter circle with a turning force (annotated illustration, medium priority)

▣ **M2-24** Why ∂P/∂y = ∂Q/∂x: work around a tiny rectangle (annotated illustration, medium priority)
  - Drawing cue from R7-19: Caption the tiny rectangle as a canal that comes back to itself: the four side terms are the pressure changes along it, and the leftover (∂Q/∂x − ∂P/∂y) dx dy is the pressure the canal fails to return to.

#### A canal inside the Earth that returns to itself

*R7-19 · story · after P2: “In the plane, for F = (P, Q) with continuous partial derivatives…”*

**Clairaut’s spinning fluid planet gave the cross-partial test its first job, and a later reader found the field where it fails.**

Alexis Clairaut left Paris for Lapland on 20 April 1736 to measure one degree of a meridian inside the Arctic Circle, and was back on 20 August 1737. The shape of the Earth was in dispute: Newton and Huygens expected an oblate ellipsoid, flattened at the poles, and the Cassinis a prolate one. The book that followed in 1743, Théorie de la figure de la Terre, asked what shape a spinning ball of fluid ought to take.

Newton, Huygens and Maclaurin had tested a fluid body by imagining narrow canals through it and asking whether the fluid in each would stay put; usually the canals were straight columns. Clairaut’s first chapter states the principle in full. Freeze everything except one thin canal, and the fluid inside must still be in equilibrium. Isaac Todhunter, summarising it in 1873, notes that the canal may be straight or curved, may pass through the mass, or may lie “altogether within the mass returning to itself”.

The loop is the point. In today’s notation, for a fluid of constant density ρ and a force X, Y on each unit of it, the pressure changes by ρ(X dx + Y dy) along a stretch of canal, and still fluid in a closed canal must return to the pressure it started with. So the work of the force around every closed loop has to vanish, which is the same as X dx + Y dy being what Clairaut called a complete differential, and that is the condition ∂X/∂y = ∂Y/∂x. Todhunter credits Clairaut with introducing both the notion and the condition. The analytical theory built on it has been called the theory of potential since George Green’s work in 1828.

Clairaut stated it with more confidence than the mathematics allows. Once the equation held, he wrote, one could be sure of equilibrium: “Toutes les fois que cette Equation aura lieu, on sera sur qu’il y aura equilibre dans le fluide.” Todhunter called the book “a great advance beyond what his predecessors had given” but “not free from obscurity”, and thought it obvious that Clairaut asserted too much. The counterexample, in the plane, integrates to a pressure whose differential is ρ(y dx − x dy)/(x² + y²), this lesson’s field up to a sign. The value of p that results, he says, is “not admissible”: it would take more than one value at the same point. He sends the reader to d’Alembert’s Opuscules Mathématiques, volume 5, page 10.

Go once round the origin and the angle grows by 2π. A canal circling the missing point would come back with its pressure changed by 2πρ.

*At the bench.* In the lesson’s test P = −y/(x² + y²) and Q = x/(x² + y²). Check that both cross-partials equal (y² − x²)/(x² + y²)². Then walk the unit circle, x = cos t, y = sin t, and evaluate ∮ F · dr: it is 2π, the pressure change per lap in Clairaut’s canal.

*What is disputed.* Who first noticed the failure is not certain. Todhunter gives the example himself and refers readers to d’Alembert’s volume.

Sources: [Isaac Todhunter, A History of the Mathematical Theories of Attraction and the Figure of the Earth, vol. 1 (1873), Internet Archive](https://archive.org/stream/historyofmathema01todhrich/historyofmathema01todhrich_djvu.txt) · [Complete Dictionary of Scientific Biography: Alexis-Claude Clairaut](https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/clairaut-alexis-claude)

▣ **M2-25** Straight route against detour on the incline (comparison, medium priority)

#### Forty weights on a wheel that comes back to the start

*R7-21 · margin note · after P1: “A designer proposes a static electric field acting on a charged cart…”*

In his Century of Inventions the Marquis of Worcester described a wheel 14 feet across with 40 weights of 50 pounds apiece, arranged so that the weights on the descending side hung always farther from the centre than those on the rising side. He wrote that it had been tried before the king in the Tower. The idea was old: the sketchbook of the architect Villard de Honnecourt, preserved in Paris, shows a wheel of jointed mallets under the note: “Many a time have skilful workmen tried to contrive a wheel that shall turn of itself”.

The 1911 Britannica’s answer is the lesson’s: turn the wheel once, so that “each ball returns to its original position”, and the work done by the balls can at most equal the work done on them. In 1775 the Paris Academy of Sciences refused to receive any more schemes for perpetual motion, classing them with duplicating the cube, trisecting the angle and squaring the circle. The lesson’s fan table earns its 6 J a lap only because the fans draw on a power supply. An unpowered static field that did the same would be Worcester’s wheel again.

*What is disputed.* The Tower demonstration is known only from Worcester’s own report.

Sources: [Perpetual Motion, 1911 Encyclopædia Britannica vol. 21 (Wikisource), quoting Worcester’s Century of Inventions and Villard de Honnecourt](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Perpetual_Motion)

▣ **M2-26** Fan table with the repaired field (ky, kx) (comparison, low priority)
  - Drawing cue from R7-21: Add a one-line note to the repaired field: with (ky, kx) every closed lap is worth 0 J, so no static arrangement can behave like the Marquis of Worcester’s wheel, which promised a gain on every turn.

## Linear algebra

### Combine vectors in 3D with dot and cross products

`mp-lin-dot-cross`

▣ **M3-01** The wrench in 3D: r, F, the squeeze part and the turning part (annotated illustration, high priority)
  - Drawing cue from R8-01: Tag the squeeze readout F·r̂ and the torque arrow τ as the two halves of one quaternion product, with a small note that Hamilton’s scalar half was −r·F. The figure then shows what Gibbs separated, and why the wrench needs two products.

#### The minus sign Gibbs left out

*R8-01 · story · after L3: “The cross product a × b = (a₂b₃ − a₃b₂, a₃b₁ −…”*

**Two products had once been one object with a minus sign inside it. Gibbs pulled them apart, and the wrench problem in this lesson asks for both halves.**

On 2 April 1891 Nature printed a reply from Josiah Willard Gibbs of Yale to a sentence that had, he wrote, only recently come to his notice. It stood in the preface Peter Guthrie Tait had written for a third edition of his Quaternions: “Even Prof. Willard Gibbs must be ranked as one of the retarders of quaternion progress, in virtue of his pamphlet on Vector Analysis, a sort of hermaphrodite monster, compounded of the notations of Hamilton and of Grassmann.” The pamphlet was printed for his own students in 1881 and 1884.

Gibbs began with the quaternion product. In that algebra two vectors α and β have a product αβ that is neither a vector nor a number but the sum of one of each: αβ = Vαβ + Sαβ. The part Vαβ is what this lesson calls the cross product, a vector at right angles to both, whose length is the product of the two lengths and the sine of the angle between them. The part Sαβ is the product of the lengths and the cosine, with its sign reversed. In today’s notation, treat the wrench’s r and F as such vectors and the single product rF carries both answers the lesson asks for: a scalar part −r·F, which is 0 because the force puts no squeeze along the handle, and a vector part, the twist r × F = (0, −8, 6) N·m.

Gibbs objected to the starting point. A system of vector analysis should not define the simple notions by means of the less simple ones, as a treatise on quaternions must. What geometry needs are the pieces: the sum of two vectors, the cosine product, the vector whose length is the area of the parallelogram on two sides, and the volume of the parallelepiped on three edges, which is the number this lesson calls the triple product a·(b × c). “These conceptions are the very foundations of geometry.” His sharpest test was dimension. The cosine product makes sense in four or more dimensions. The cross product, defined as the direction at right angles to two given vectors, does not carry over word for word, though a small change would allow it. Quaternions, he said, could be applied there only “in such a limited and artificial manner as to rob them of their value as a system of geometrical algebra.”

The signs he treated as an afterthought. A dot and a cross were already tied to multiplication, but ordinary multiplication was best left to writing the factors side by side, and a printing office had both marks in its case. “I have no especial predilection for these particular signs.” What he defended was the sign of the cosine product: from any point of view but the quaternionist’s, the product of the lengths and the cosine seemed simpler than the same quantity taken negatively. So he wrote α · β for what quaternions express as −Sαβ, and α × β for Vαβ.

Ten years later, Gibbs’s student Edwin Bidwell Wilson published Vector Analysis, a textbook founded upon Gibbs’s lectures. The scalar triple product and the vector triple product, the two products of three vectors this lesson ends on, appear in it under those names.

*At the bench.* Compute both halves of the quaternion product for the wrench, r = (2, 0, 0) m and F = (0, 3, 4) N. Then repeat with the checkpoint’s F = (5, 0, 0) N. The scalar part −r·F is 0 for the wrench and −10 for the checkpoint force; r × F is (0, −8, 6) and 0.

*What is disputed.* Gibbs did not work alone. The historian M. J. Crowe counts Oliver Heaviside as having built the modern system independently, at nearly the same time, and Gibbs himself wrote that the point of view of his pamphlet was much nearer to Grassmann’s than to Hamilton’s.

Sources: [J. W. Gibbs, On the Rôle of Quaternions in the Algebra of Vectors (Nature, 2 April 1891), in Scientific Papers vol. 2, Wikisource](https://en.wikisource.org/wiki/Scientific_Papers_of_Josiah_Willard_Gibbs,_Volume_2/Chapter_VII) · [MacTutor: J. Willard Gibbs](https://mathshistory.st-andrews.ac.uk/Biographies/Gibbs/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (V)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/v/)

▣ **M3-04** Door set-up: top view and tilt view (two-state predict/reveal, medium priority)

#### Ninety-five, and what the number leaves out

*R8-02 · margin note · margin P2: “For a unit vector u, the number F·u is the component of…”*

In astronomy a radius vector was only a length. John Harris’s technical dictionary of 1704 defined the vector as the line drawn from a planet to the centre or focus of its orbit, “that Line by which the Planet seems to be carried round its Center.” The word comes from the Latin for carry.

William Rowan Hamilton dropped the first word and changed the meaning. His example was the sun: its mean geocentric radius vector is nearly ninety-five million miles, so with a million miles as the unit the single number 95 says all the old term ever said. The new vector of the sun has direction as well as length, and needs three numbers. Real numbers he called scalars, because they lie on one scale from negative to positive infinity. In this section F·u is a scalar; (F·u)u is not.

The two products got their spoken names last. Wilson’s 1901 textbook notes that A·B is read “A dot B”, and the 1909 edition says A × B is read “A cross B”.

Sources: [J. Harris, Lexicon Technicum (1704), and Hamilton, Lectures on Quaternions, art. 17, as quoted on MacTutor](https://mathshistory.st-andrews.ac.uk/Miller/mathword/v/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (V), quoting Harris and Hamilton](https://mathshistory.st-andrews.ac.uk/Miller/mathword/v/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (D), quoting Wilson](https://mathshistory.st-andrews.ac.uk/Miller/mathword/d/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (C), quoting Wilson](https://mathshistory.st-andrews.ac.uk/Miller/mathword/c/)

▣ **M3-05** Split F = (3, 4, 5) N along and across u (annotated illustration, low priority)
  - Drawing cue from R8-02: Label the 5 N along u as a scalar, one number on one scale, and the arrow (3, 4, 0) N as the vector part that needs three numbers. Hamilton’s sun example and this picture make the same distinction.

▣ **M3-02** Right-hand rule and the out-of-plane a × b (interactive figure, high priority)
  - Drawing cue from R8-01: Beside the swap toggle, add a short line that the length of a × b is the parallelogram’s area, one of Gibbs’s “foundations of geometry”, and that b × a flips the arrow just as swapping the quaternion product’s order flips the vector part.

▣ **M3-03** The box spanned by three vectors, and the flat box (interactive figure, high priority)

▣ **M3-06** Fixed force versus tangential force on the sweeping handle (comparison, medium priority)

### Read a vector’s coordinates in an orthonormal frame

`mp-lin-orthonormal`

▣ **M3-07** The 50 N crate in slope axes (two-state predict/reveal, medium priority)

▣ **M3-09** Which observer owns this arrow? A setup sketch (static diagram, low priority)
  - Drawing cue from R8-03: Add a margin line under the setup sketch: three free particles sent from one point fix a frame, as Lange defined it in 1885. The question “which observer owns this arrow” then asks which frame, not which axes.

▣ **M3-08** Boat: chart axes, deck axes and the current (annotated illustration, high priority)

▣ **M3-10** Failure case for the slanted basis (interactive figure, low priority)
  - Drawing cue from R8-04: Draw the slanted preset’s axes (1, 0) and (1, 1) as Descartes’s oblique pair, with a short note that his coordinates were measured along such lines. The failed rebuild (3, 2) against the true (1, 1) then shows exactly what perpendicularity buys.

#### Descartes’s axes were slanted

*R8-04 · margin note · margin P2: “If e₁, e₂, e₃ are orthonormal, every vector is v = c₁e₁…”*

The axes that carry Descartes’s name were not at right angles. Throughout La Géométrie (1637) he used oblique coordinates, distances that the figure of each problem supplies, not the fixed horizontal and vertical grid of later analytic geometry. A slanted pair like the exercise’s (1, 0) and (1, 1) would not have troubled him.

The algebra of right-angled frames in space came later. In 1770 Leonhard Euler wrote “Problema algebraicum ob affectiones prorsus singulares memorabile”, printed in 1771 in the Petersburg Academy’s Novi Commentarii. Its Eneström catalogue summary lists the orthogonality conditions for rectangular coordinates in space, and the coefficients of linear transformations that keep a sum of n squares constant, in trigonometric form for n = 3, 4 and 5 and in rational form for n = 3 and 4.

The lesson’s frame of thirds does just that. Take v = (3, 6, 9). Its coordinates are (11, −2, 1), and 11² + 2² + 1² = 126 = 3² + 6² + 9².

Sources: [Euler Archive: E407, Problema algebraicum ob affectiones prorsus singulares memorabile (written 1770, printed 1771)](https://scholarlycommons.pacific.edu/euler-works/407/) · [Stanford Encyclopedia of Philosophy: Descartes’ Mathematics, Notes (M. Domski)](https://plato.stanford.edu/entries/descartes-mathematics/notes.html)

▣ **M3-11** A boost moves the origin; a rotation does not (comparison, medium priority)
  - Drawing cue from R8-03: In both panels mark the two particles as free, with straight constant-velocity arrows. Keep the separation arrow (−4, −2, 0) the same colour in both, and add a note to the right panel that the straightness survives the boost although the origin does not.

#### Three particles to fix a frame

*R8-03 · story · after P1: “Changing the basis keeps the origin and the observer fixed and relabels…”*

**The law of inertia needs a frame to mean anything. The 1880s answer separates turning your axes from changing observers, the split this section draws.**

A free particle moves in a straight line at constant speed. In 1870 Carl Neumann asked what that sentence is measured against. If the answer is absolute space, the law would be no empirical claim at all, since nobody can observe a trajectory relative to absolute space. Neumann’s own remedy was to suppose a body somewhere in the universe, which he called Alpha, relative to which the free particle goes straight. Ernst Mach’s, in 1883, was less exotic: the fixed stars serve as the frame and the rotation of the Earth as the clock.

Neumann had also noticed that any motion whatever can be declared uniform unless two free particles are compared, and Ludwig Lange carried the same idea into space in 1885. Any single trajectory can be called straight, he saw, because a coordinate system can always be built in which it is. Even for two particles moving anyhow, a coordinate system exists in which both paths are straight. Only three free particles make the claim bite. Lange’s inertial system is one in which three free particles, sent out from a single point in directions that do not lie in a plane, travel in straight lines and cover distances in fixed proportion to one another. The law of inertia then becomes an empirical statement: any fourth free particle will move straight and uniformly too.

Three directions that do not lie in a plane are what this course calls a basis, the independence the triple product tests. Nothing in Lange’s definition says the axes must be turned a particular way, and nothing says the origin must be at rest. Around the same time, apparently unaware of Mach, Neumann and Lange, James Thomson, the older brother of Lord Kelvin, wrote the law with “a REFERENCE FRAME and a REFERENCE DIAL-TRAVELLER”, the frame for space and the dial for time.

So the particles fix a family of frames, not one. Subtract a constant u from every velocity, as the boost in this section does, and every particle that moved at constant velocity still does. Turn the axes by v → Qᵀv and the same holds. In 1905 Einstein could treat it as obvious to his readers that classical mechanics needs no single privileged frame, only a class of frames in uniform motion relative to one another, related, in this section’s letters, by x′ = x − ut. The maps between such frames are affine: they take straight lines to straight lines and parallel lines to parallel lines, and a boost moves the zero velocity, which no matrix can do. That is why the section’s two particles, (5, 1, 0) and (1, −1, 0), can have both velocities shifted by u = (3, 0, 0) while their relative velocity (−4, −2, 0) stays where it was.

*At the bench.* Shift the section’s two velocities by u = (3, 0, 0), then separately turn both with the 3-4-5 frame. Both changes leave constant velocities constant. Only the boost changes the length of the total momentum: with masses 2 and 1 it goes from √122 to √5.

Sources: [Stanford Encyclopedia of Philosophy: Space and Time: Inertial Frames (R. DiSalle)](https://plato.stanford.edu/entries/spacetime-iframes/)

▣ **M3-12** Heading chooser: velocity triangle for the crossing (interactive figure, medium priority)

### Turn a frame with rotation matrices

`mp-lin-rotation`

▣ **M3-18** rotationOrder: preset for the (1, 2, 3) example (interactive figure, low priority)
  - Drawing cue from R8-05: Next to the result (2, −3, −1), x first (R_y R_x), print its quaternion (1 + i + j − k)/2, and next to (3, 1, 2), y first (R_x R_y), print (1 + i + j + k)/2, so the sign of k shows what the order did. As the small-angle slider shrinks, let the two products and the two results converge together.

▣ **M3-17** K as a quarter turn: ẑ × v (small multiples, low priority)

▣ **M3-14** Two films of one bead: platform view and room view (two-state predict/reveal, high priority)

▣ **M3-15** Acceleration of the bead: the rotating pair eᵣ, eθ (annotated illustration, high priority)
  - Drawing cue from R8-06: Colour the two r′ω pieces on the marked frames the same, and label their sum 2r′ω = 1.60 m/s² as the sideways push the groove must supply, so the figure reads as Coriolis’s radial-motion term at work.

#### Coriolis wrote about waterwheels

*R8-06 · margin note · margin P4: “With constant sliding speed and constant angular speed the acceleration components are…”*

The sideways term in this lesson’s bead problem is named for a man who was writing about machines. In 1835 Gaspard-Gustave de Coriolis published “Sur les équations du mouvement relatif des systèmes de corps” in the Journal de l’École polytechnique, and its subject was the forces acting on water wheels and other turning machinery. A body moving radially on something that turns, he showed, veers to one side as seen from the turning thing, while an observer on the ground sees it go straight on.

With r = 0.30 m, ω = 2 rad/s and r′ = 0.40 m/s, each of the two r′ω terms is 0.80 m/s², so the groove must supply 1.60 m/s² sideways. Released, the bead goes straight in the room while the groove turns away from it.

Carried over to a turning Earth, the same reasoning bends air moving north from the equator to the right, and the effect now runs through the physics of winds and ocean currents. The draining bathtub belongs to neither Coriolis nor the meteorologists. At that scale the effect is several orders of magnitude smaller than the motion the water already carries.

◇ **New facsimile.** First page of Coriolis’s 1835 paper in the Journal de l’École polytechnique, from the Linda Hall Library serials collection. Caption: The first page of Coriolis’s 1835 paper on the equations of relative motion, in the Journal de l’École polytechnique, as held in the Linda Hall Library’s serials collection. The paper was written about forces on water wheels and similar rotating machinery. ([source](https://www.lindahall.org/about/news/scientist-of-the-day/gustave-coriolis/); rights: The page footer reads “All Rights Reserved” (The Linda Hall: Science Library and Arboretum) and the scan is credited to the Linda Hall Library with no open licence. Seek permission, or use a public-domain scan of the 1835 Journal de l’École polytechnique from an open repository.)

Sources: [Linda Hall Library, Scientist of the Day: Gustave Coriolis (W. B. Ashworth Jr.)](https://www.lindahall.org/about/news/scientist-of-the-day/gustave-coriolis/) · [MacTutor: Gaspard-Gustave de Coriolis](https://mathshistory.st-andrews.ac.uk/Biographies/Coriolis/)

▣ **M3-13** Read the columns: where e₁ and e₂ land (interactive figure, medium priority)

#### The triplets that needed a fourth number

*R8-05 · story · after P1: “With column vectors, RyRx means: turn by Rx first, then by Ry.…”*

**Hamilton wanted a product of triples that turned space as complex numbers turn the plane. The one he found gave up commutativity, which rotations in space also lack.**

Before long the question had reached Hamilton’s children. William Rowan Hamilton (1805–1865) had been trying for years to extend his algebra of number pairs to triples, and every morning they asked him, “Well, Papa can you multiply triplets?” He could only confess that addition and subtraction were all he had managed.

His hope was reasonable. In 1833 he had read to the Royal Irish Academy a paper that treated complex numbers as ordered pairs of real numbers, and a pair multiplies the way turns of the plane combine: multiply by a unit complex number and the plane rotates, and two such turns can be made in either order. A triple of numbers is a point in space, so the natural wish was a product of triples that turned space in the same way.

On Monday 16 October 1843 he was walking along the Royal Canal in Dublin with his wife, on the way to preside at a meeting of the Academy’s Council. She spoke to him now and then; he hardly heard. In his own account the notion that dawned was “that we must admit, in some sense, a fourth dimension of space for the purpose of calculating with triples”, and, as he put it, “An electric circuit seemed to close, and a spark flashed forth.” As they passed Brougham Bridge, as he called it, he is said to have carved into its stone the formula i² = j² = k² = ijk = −1.

The price was commutativity. In today’s notation that formula forces ij = k but ji = −k, so the order of the factors changes the sign. Space turns the same way. This section’s quarter turn about x followed by a quarter turn about y sends (1, 2, 3) to (2, −3, −1), and the opposite order sends it to (3, 1, 2). In today’s convention a turn by θ about a unit axis n is the quaternion cos(θ/2) + n sin(θ/2), so the two quarter turns are (1 + i)/√2 and (1 + j)/√2. Composed x first, then y, they give (1 + j)(1 + i)/2 = (1 + i + j − k)/2; y first gives (1 + i)(1 + j)/2 = (1 + i + j + k)/2. The two differ only in the sign of k. The paper Hamilton read to the Academy on 11 November 1844 ends, as printed, with formulae for rotating vectors by conjugating with unit quaternions.

He judged the find to matter, for mid-century, as much as the calculus, then called fluxions, had mattered at the end of the seventeenth. In 1958 the Royal Irish Academy put up a plaque at the bridge.

*At the bench.* Check the two quaternion products above with ij = k, jk = i, ki = j and ji = −k, ik = −j, kj = −i. Then shrink both quarter turns to 1° and see how close the two orders come, as the section’s small angles do.

*What is disputed.* The carving on the bridge comes down through a biographical account, which also links an engraving described as showing him “supposedly” carving it. The date, the walk and his own words about the spark are better documented than the knife.

Sources: [Hamilton, On Quaternions, Proc. Royal Irish Academy (read 11 November 1844), as quoted and described by MacTutor’s Words of Mathematics (V)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/v/) · [MacTutor: William Rowan Hamilton](https://mathshistory.st-andrews.ac.uk/Biographies/Hamilton/)

▣ **M3-16** Circle with r, v = ω ẑ × r and the centripetal a (static diagram, low priority)

▣ **M3-19** Released bead: a straight line in the room, a trailing groove in the camera (comparison, medium priority)
  - Drawing cue from R8-06: Label the room panel “straight line, no force” and the camera panel “veers sideways, as if pushed”, in the terms of Coriolis’s argument, keeping the −0.259 m transverse readout as it is.

### Build an orthonormal frame with Gram–Schmidt

`mp-lin-gram-schmidt`

#### From a book on neurons to Householder’s reflections

*R8-08 · margin note · margin L4: “In exact arithmetic the two common versions agree. Classical Gram–Schmidt subtracts the…”*

The Householder named in the lesson’s last paragraph arrived by an odd road. Alston Householder studied philosophy, took a Chicago doctorate in 1937 on the calculus of variations, and then spent eight years in mathematical biology, writing 33 papers and, with Herbert Landahl, a 1944 book, Mathematical Biophysics of the Central Nervous System. In 1946 he joined the Mathematics Division at Oak Ridge National Laboratory and moved to numerical analysis, which was gaining importance as computers advanced.

J. H. Wilkinson described what he found there: “In the 1950s our knowledge of this topic was in a rather chaotic state.” Householder’s papers showed that many apparently different algorithms for linear equations and eigensystems were essentially the same, and Wilkinson singled out his appreciation of elementary Hermitian matrices. The transformations that carry his name are now routinely taught in linear algebra courses.

Sources: [MacTutor: Alston Householder](https://mathshistory.st-andrews.ac.uk/Biographies/Householder/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (Q)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/q/)

▣ **M3-24** Loss of orthogonality against near-dependence (plot, medium priority)
  - Drawing cue from R8-07: Label the classical curve “Schmidt’s form (1907)” and the modified curve “Gram’s form (1883), given earlier by Laplace (1816), on Farebrother’s reading”, so the plot and the naming story agree.
  - Drawing cue from R8-08: If the experiment can be extended, add Householder QR as a third curve near the machine-precision floor, with a note naming Householder as the person who put the 1950s algorithms in order and whose reflections the lesson’s last paragraph recommends.

▣ **X-26** Camera levelling with plumb line (gravity) and dipping magnetic compass (annotated illustration, medium priority)

▣ **M3-20** Plumb line, dipping sensor and its shadow (two-state predict/reveal, high priority)

▣ **M3-21** A short shadow amplifies error (interactive figure, medium priority)

▣ **M3-22** Three-vector Gram–Schmidt stepper (interactive figure, medium priority)
  - Drawing cue from R8-07: In the stepper, label each subtracted part “what the earlier directions already hold” and each leftover “the new direction”, and show the leftover lengths √2, √1.5 and 2/√3 as the quantities Gram and Schmidt both divided by.

#### Page 442, and an insurance office in Copenhagen

*R8-07 · story · after P2: “Start with a nonzero vector and keep its direction by setting q₁…”*

**Erhard Schmidt credited Jørgen Gram, an actuary, for the formulae the lesson uses. Laplace had them earlier still, and the names do not settle which version is whose.**

On page 442 of a long paper on integral equations, printed in Mathematische Annalen in 1907, Erhard Schmidt wrote out formulae for building a set of orthonormal functions from an independent one. He added a remark: essentially the same formulae were already in a paper by J. P. Gram of 1883. Schmidt, who had taken his doctorate under David Hilbert at Göttingen two years before, was proving Hilbert’s results again, more simply.

Gram held no university post and had no students. From 1875 he worked for the Hafnia Insurance Company in Copenhagen, and the calculations of his working days, probability and numerical analysis, led him to fitting a function by a series using least squares. In 1879 a paper he called “On series expansions determined by the methods of least squares” won him a higher doctorate, and it proved fundamental to the theory of integral equations. He also built a mathematical model of forest management and refined it with experiments on trees carried out over a number of years.

The step itself is the lesson’s. Remove from each vector what the earlier directions already hold, then rescale. For v₁ = (3, 4) and v₂ = (1, 1), q₁ = (0.6, 0.8) holds 1.4 of v₂, the leftover is (0.16, −0.12) of length 0.2, and q₂ = (0.8, −0.6). Gathered into A = QR, the same factorisation is what numerical libraries use for least squares.

Gram was not first either. Laplace appears to have had it first, in the First Supplement (1816) to his Théorie analytique des probabilités, and Cauchy used it in essence in 1836. The joint name is younger than any of them: the earliest printed use a search has turned up is a 1935 paper on least squares by Y. K. Wong. And writers sometimes divide it, using “Gram–Schmidt” for Schmidt’s form and “modified Gram–Schmidt” for Gram’s. The numerical analyst R. W. Farebrother proposed in 1988 that Gram’s form be renamed Laplace’s method. If his identification holds, the version this lesson codes, which subtracts each projection from the running leftover, is the older one.

*At the bench.* Replace v₂ = (1, 1) with (3, 4.1) and repeat the step. The leftover shrinks from length 0.2 to 0.06, so a rounding error of 0.001 in it becomes 1.7% of what you divide by instead of 0.5%. That is the short shadow of the lesson’s second experiment.

*What is disputed.* Writers use the names inconsistently, and the claim that “modified” Gram–Schmidt is Gram’s form, and Laplace’s before him, rests on Farebrother’s reading of the sources rather than on a settled convention.

Sources: [Schmidt’s 1907 remark on p. 442 of Mathematische Annalen 63 and Gram’s 1883 paper, as cited on MacTutor](https://mathshistory.st-andrews.ac.uk/Miller/mathword/g/) · [MacTutor: Jørgen Pedersen Gram](https://mathshistory.st-andrews.ac.uk/Biographies/Gram/) · [MacTutor: Erhard Schmidt](https://mathshistory.st-andrews.ac.uk/Biographies/Schmidt/) · [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (G)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/g/)

▣ **M3-23** Volume as the product of leftover heights (annotated illustration, medium priority)

▣ **M3-25** Telescope axes from the pointing direction and a second star (annotated illustration, low priority)

### Solve n equations, find the rank and read volume from the determinant

`mp-lin-elimination`

▣ **M4-02** Why a pivot of 1e-20 ruins the answer (comparison, medium priority)

#### The brackets in Gauss’s paper on Pallas

*R8-09 · story · after L2: “Gaussian elimination solves the system by subtracting multiples of a pivot row…”*

**Gauss’s name sits on elimination for a habit of bookkeeping, not a discovery: he eliminated the symmetric equations of least squares and wrote each stage down.**

On page 25 of Gauss’s paper on the orbit of the asteroid Pallas, published in 1810, the elimination appears as a plain list of numbers, each tagged with a label in his own bracket notation: [cd] = 1.13382, then [cd,1] = 1.09773, then [cd,2] = 1.11063. He set the figures down in the order he computed them. Nothing on the page looks like the row-by-row tableau of this lesson, and it is the same arithmetic.

Heinrich Olbers had found Pallas in March 1802, and when Gauss visited him that June he took up its orbit. Observations made between 1803 and 1809 left him with six linear equations to solve for six unknowns. By then he had already used least squares in 1801 to say where the lost Ceres would reappear, and the astronomer Franz Xaver von Zach found it almost exactly there on 7 December 1801. Least squares picks the values that make the sum of squared misfits smallest, and the equations that result have a feature worth noticing: the coefficient joining the jth unknown to the kth equation is the same as the one joining the kth to the jth. They are symmetric, in the sense of the next lesson.

Gauss built his method on that symmetry. He wrote the sum of squares as a quadratic form and removed one unknown at a time, in a chain Ω − A²/[aa] − B²/[bb,1] − C²/[cc,2] − … = [nn,μ], where each of A, B, C, … has one fewer unknown than the one before. Setting them to zero and solving in reverse order gives the unknowns, which is the lesson’s substitution from the last row. In today’s terms the divisors [aa], [bb,1] and [cc,2] are the pivots, and because the system was symmetric he could avoid repeating calculations that a general system would repeat.

As bare elimination, none of this was new. Newton, writing about 1670, and Rolle, in 1690, had separately given rules for removing unknowns one after another, and by 1800 the schoolbook form was fairly standard in algebra texts. Legendre called it “ordinary” and Gauss himself “common”. (A far older version, from Han China, is the subject of the margin note at the pivot step.) What carried the name into the textbooks was the notation. Professional hand computers in geodesy adopted it, their citations shrank to “Gauss’s procedure”, and after the Second World War that phrase was read as crediting him with the schoolbook method itself. Joseph Grcar, who reconstructed this history in a paper of 2011, calls “Gaussian elimination” “an honorific and not an attribution”.

*At the bench.* Eliminate the lesson’s tripod by hand, with the swap: the pivots are 2, 1 and −3, with one swap, so the determinant is 6. Count the unknowns left in each row afterwards (three, two, one), then substitute back from the last row and confirm c₁ = c₂ = c₃ = 2.

*What is disputed.* Histories word the credit differently. One calls the Pallas calculation “precisely Gaussian elimination”; Grcar argues that the schoolbook method is older and that Gauss’s own contribution was a specialised, symmetric scheme for least squares. Newton, Rolle and a Han-dynasty text all had plain elimination before him.

Sources: [Joseph F. Grcar, How Ordinary Elimination Became Gaussian Elimination (Historia Mathematica 38, 2011), arXiv text](https://arxiv.org/html/0907.2397) · [MacTutor, Carl Friedrich Gauss](https://mathshistory.st-andrews.ac.uk/Biographies/Gauss/) · [MacTutor, Matrices and determinants](https://mathshistory.st-andrews.ac.uk/HistTopics/Matrices_and_determinants/)

▣ **M4-01** Elimination stepper that reads off det and rank (interactive figure, high priority)
  - Drawing cue from R8-09: In the stepper, print beside each row how many unknowns it still contains after every step (three, two, one for the tripod), and the pivot taken at that step. Those counts are what the labels [aa], [bb,1], [cc,2] kept track of in Gauss’s paper.
  - Drawing cue from R8-10: Add a preset with the corn problem (rows 3 2 1 | 39, 2 3 1 | 34, 1 2 3 | 26) and a transpose toggle that lays the equations out as the board’s columns. The stepper should end on 3 2 1 | 39, 0 5 1 | 24, 0 0 36 | 99, the board’s table read by rows.

▣ **M4-03** Cone of nonnegative tensions inside the span (static diagram, medium priority)

▣ **M4-04** Plank on two scales: setup then reveal (two-state predict/reveal, high priority)

▣ **M4-05** Plank with movable supports and load (interactive figure, high priority)

▣ **M4-06** Statically indeterminate: a line of solutions (plot, low priority)

#### Three grades of corn on a counting board

*R8-10 · margin note · margin P2: “Elimination subtracts multiples of a pivot row to clear the entries below…”*

A Han-dynasty handbook of 246 problems, the Nine Chapters, is dated to between 200 and 100 BC, and its eighth chapter opens with corn of three grades. Bundles in the proportions 3, 2, 1 yield 39 measures, bundles 2, 3, 1 yield 34, and bundles 1, 2, 3 yield 26. The text lays each equation out as a column on the counting board, multiplies the middle column by 3 and subtracts the right column as often as it can, then treats the left column likewise. A second pass leaves the columns (3, 2, 1 | 39), (0, 5, 1 | 24) and (0, 0, 36 | 99): the lesson’s triangular form turned on its side.

Reading from the last column, 36z = 99 gives 2¾ measures for a bundle of the third grade, and back-substitution gives 4¼ for the second and 9¼ for the first. Check: 3 × 9¼ + 2 × 4¼ + 2¾ = 39. Its larger problems reach six unknowns, and it states rules for working with negative numbers. Its authors are anonymous.

Sources: [Nine Chapters on the Mathematical Art, Chapter 8, corn problem (translation quoted on MacTutor)](https://mathshistory.st-andrews.ac.uk/HistTopics/Matrices_and_determinants/) · [MacTutor, Nine chapters](https://mathshistory.st-andrews.ac.uk/HistTopics/Nine_chapters/) · [Joseph F. Grcar, How Ordinary Elimination Became Gaussian Elimination, arXiv text](https://arxiv.org/html/0907.2397)

▣ **M4-07** Tripod and flat-cable geometry (annotated illustration, medium priority)

▣ **M4-08** Add tension readouts to the cable box (interactive figure, medium priority)
  - Drawing cue from R8-11: Draw the tetrahedron on the origin and the three cable directions inside the cableBox, shaded and labelled one sixth of the box, so the determinant, the box and Lagrange’s tetrahedron read as one volume. Keep the swapped-column numerator box beside it.

#### Cramer’s rule before it was a box

*R8-11 · margin note · margin P2: “Cramer’s rule shows how the determinant enters: each unknown is a ratio…”*

Gabriel Cramer printed his rule in 1750 in an appendix to a book on algebraic curves, where he wanted the equation of a curve through given points. He gave no proof. Each unknown, he wrote, is found “by forming n fractions of which the common denominator has as many terms as there are permutations of n things”, and the numerators come from the same calculation with the constant terms put in place of certain coefficients. Colin Maclaurin had already proved the 2 × 2 and 3 × 3 cases in a treatise written in the 1730s and published in 1748.

Neither man drew a box. The reading of cᵢ = det Aᵢ / det A as a ratio of two volumes belongs to a later paper. In 1773 Lagrange, writing on mechanics, showed that the tetrahedron on the origin and three points has volume one sixth of the determinant of their coordinates, one of the earliest known readings of a determinant as a volume.

*What is disputed.* Priority is tangled. Maclaurin published the 2 × 2 and 3 × 3 rule before Cramer, and Leibniz is credited with essentially the same result. The volume reading is called the first on the strength of one history of determinants, and Lagrange himself saw no connection between that paper and other work on determinants.

Sources: [Gabriel Cramer, Introduction à l’analyse des lignes courbes algébriques (1750), statement of the rule as quoted on MacTutor](https://mathshistory.st-andrews.ac.uk/HistTopics/Matrices_and_determinants/) · [MacTutor, Matrices and determinants](https://mathshistory.st-andrews.ac.uk/HistTopics/Matrices_and_determinants/)

### Diagonalise a symmetric matrix with an orthonormal basis

`mp-lin-symmetric`

▣ **M4-09** Three-mass chain and its three mode shapes (small multiples, high priority)
  - Drawing cue from R8-13: Label the three mode shapes as tones, and beside each eigenvalue (0.5858, 2, 3.4142) print its reciprocal (1.7071, 0.5, 0.2929), the number Hilbert’s 1904 convention would have called the Eigenwert.

#### The war over a hybrid word

*R8-13 · margin note · margin L2: “It does, and that is the spectral theorem. A real symmetric matrix…”*

When David Hilbert wrote Eigenwert in 1904, in the first of his papers on integral equations, he did not mean quite what this lesson means. His starting point was an equation with a parameter λ, in matrix form (I − λA)x = y, and his Eigenwerte were the values of λ that give the homogeneous version a non-zero solution: the reciprocals of the characteristic roots. For [[3, 1], [1, 3]] that would be ½ and ¼, not 2 and 4. He may have been following Helmholtz’s Eigentöne, the “proper tones” of acoustics. John von Neumann’s paper of 1929, defining an eigenvalue by Rf = λf, made the other usage dominant.

English never agreed. Dirac argued against “proper” because it had other meanings in physics. Paul Halmos used “proper value” in 1958, then wrote in 1967 that “the war is over, and eigenvalues have won it”.

Sources: [P. R. Halmos, A Hilbert Space Problem Book (1967), p. x, as quoted on MacTutor](https://mathshistory.st-andrews.ac.uk/Miller/mathword/e/) · [MacTutor, Earliest Known Uses of Some of the Words of Mathematics (E)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/e/)

▣ **M4-10** Jacobi sweeps zeroing the off-diagonals (interactive figure, medium priority)
  - Drawing cue from R8-12: Add a one-line note to the Jacobi stepper that the method was first published in 1846 as a way to solve the secular equation numerically, and keep the trace (6) bar visible: the rotations never move it, which is why the eigenvalues must still add to 6.

▣ **M4-11** Symmetric versus non-symmetric eigenvector pairs (comparison, medium priority)

▣ **M4-12** Two carts: same-direction and opposite motions (two-state predict/reveal, medium priority)

▣ **M4-13** Splitting (6,0) into two modes over time (animation, high priority)

▣ **M4-14** Dot product moved across A: symmetric versus shear (comparison, low priority)

▣ **M4-15** Same vector in two frames (static diagram, medium priority)

#### The secular equation, named by the astronomers

*R8-12 · story · after P1: “The number xᵀAx is the quadratic form of A. In the eigenvector…”*

**The equation whose roots are the extremes of xᵀAx was met first in planetary theory, which is why papers on symmetric determinants carry the planets in their titles.**

The title of Cauchy’s memoir of 1829 promises the planets: it concerns the equation by which the secular inequalities of their motions are found. What the memoir establishes is a fact about determinants, that when A is symmetric the equation det(A − λI) = 0 has only real roots. “Secular” means “continuing through long ages”, and the word came from Laplace and Lagrange, who had met the equation while studying how the solar system behaves over the long run.

The bridge was the question this lesson asks of xᵀAx. Cauchy asked for the x that makes xᵀAx as large as possible with xᵀx = 1 (in modern notation), and saw that the problem led to an equation of the kind the astronomers had been solving. Try it on the lesson’s example. For A = [[3, 1], [1, 3]] the equation is (3 − λ)² − 1 = 0, that is λ² − 6λ + 8 = 0, with roots 2 and 4: the smallest and largest values of xᵀAx that the angle scan finds, at 135° and at 45°. That recognition is all the title meant. It advertised the sky, and the paper did the algebra.

The word kept turning up. Jacobi’s rotation method, the one this lesson codes, was first proposed in 1846 in a paper whose title speaks of the equations that occur in the theory of Säkularstörungen, the secular disturbances. In 1883 James Joseph Sylvester published “On the Equation to the Secular Inequalities in the Planetary Theory”, a title even more misleading about its content, and used the paper to introduce the “latent roots” of a matrix: “latent in a somewhat similar sense as vapour may be said to be latent in water or smoke in a tobacco-leaf.”

Textbooks now begin with Ax = λx and reach the polynomial last. History ran the other way. The polynomial from celestial mechanics came first, around 1780. The same equation written with determinants followed around 1830, its association with matrices around 1880, and the study of integral equations around 1900. The opening with Ax = λx became the standard order only around 1940.

*At the bench.* For the lesson’s [[3, 1], [1, 3]], expand det(A − λI) and solve it. The roots should be the 2 and 4 that the angle scan found as the least and greatest values of xᵀAx. Check that they add to the trace, 6, and multiply to the determinant, 8.

*What is disputed.* How much Cauchy saw in 1829 is a judgement made with hindsight. The history that credits him with the real-roots result adds that he and Sturm each worked inside a specific problem and did not see how far their ideas reached. The dates c. 1780 to c. 1940 are approximate in the source, which draws on Kline and Hawkins.

Sources: [Sylvester, On the Equation to the Secular Inequalities in the Planetary Theory (1883), passage as quoted on MacTutor](https://mathshistory.st-andrews.ac.uk/Miller/mathword/e/) · [Jacobi (1846), Crelle’s Journal 30, as listed in the reference notes of the Jacobi eigenvalue algorithm article](https://en.wikipedia.org/wiki/Jacobi_eigenvalue_algorithm) · [MacTutor, Earliest Known Uses of Some of the Words of Mathematics (E)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/e/) · [MacTutor, Matrices and determinants](https://mathshistory.st-andrews.ac.uk/HistTopics/Matrices_and_determinants/)

▣ **M4-16** xᵀAx against angle (plot, low priority)
  - Drawing cue from R8-12: On the xᵀAx curve, draw horizontal guide lines at 2 and 4 and print λ² − 6λ + 8 = 0 beside them, so the curve’s extremes and the secular equation’s roots read as the same two numbers.

▣ **M4-17** The ω → 0 limit of sin(ωt)/ω (plot, medium priority)

### Find the principal axes of a rigid body

`mp-lin-principal-axes`

▣ **M4-18** Book with three principal axes (two-state predict/reveal, medium priority)
  - Drawing cue from R8-14: Draw Explorer 1’s long, narrow body beside the book, with its long axis marked as the smallest moment and the end-over-end windmill axis as the largest, so the book’s three axes and the satellite’s two are the same labels.

▣ **M4-19** Four-mass body with ω and oblique L (annotated illustration, high priority)

▣ **M4-20** Three launches: ω₁ against time (small multiples, high priority)
  - Drawing cue from R8-14: On the smallest-axis panel add a faint dashed curve labelled “with flexing antennas” that starts as the same bounded oscillation but creeps upward over many cycles, and keep the largest-axis panel flat. Caption the pair with Explorer 1 so the rigid-body result and its real-world limit sit in one figure.

▣ **M4-21** Tilted two-bead rotor and bearing couple (two-state predict/reveal, high priority)
  - Drawing cue from R8-15: Draw the two bearing forces as a pair of equal and opposite arrows above and below the hub and label the pair “a couple”, with net force 0 and torque (0, −8, 0) N·m.

▣ **M4-22** Symmetrised rotor (two-state predict/reveal, low priority)

#### A spinning solid and its three axes

*R8-15 · margin note · margin P1: “In general L = Iω points in a different direction from ω.…”*

Johann Andreas von Segner took the first chair of mathematics at Göttingen in 1735. While he was there he found, as one biography puts it, three axes of symmetry belonging to every solid: in this lesson’s language, three perpendicular principal axes, which a body has whatever its shape. He also worked on the theory of spinning tops, and in 1755, with Euler’s help, he moved to a chair at Halle.

What the bearings must supply to the lesson’s tilted rotor is what Louis Poinsot, in his statics of 1803, taught readers to call a couple: (−4, 0, 0) N above the hub and (4, 0, 0) N below it, no net force, and a torque of (0, −8, 0) N·m.

*What is disputed.* Segner is said to have found “three axes of symmetry”. The phrase is loose, and whether he had the principal-axis theorem in the form the lesson proves is not certain.

Sources: [MacTutor, Johann Andreas von Segner](https://mathshistory.st-andrews.ac.uk/Biographies/Segner/) · [MacTutor, Louis Poinsot](https://mathshistory.st-andrews.ac.uk/Biographies/Poinsot/)

▣ **M4-23** Show the 33.69° skew case in inertiaTilt (interactive figure, low priority)
  - Drawing cue from R8-15: Label the three perpendicular principal axes with their moments 2, 8 and 10 kg·m² and add a margin line “Segner, at Göttingen 1735–1755: every solid has three special axes”.

#### A satellite told to spin like a pencil

*R8-14 · story · after P2: “The constant is positive, so the small components oscillate, when I_k is…”*

**Explorer 1 was meant to spin about its smallest-moment axis, which the rigid-body equations call stable. Its flexible antennas broke the rigid-body assumption, and it was soon tumbling end over end.**

On 31 January 1958 a Jupiter-C rocket lifted Explorer 1 from Cape Canaveral, Florida. The Army Ballistic Missile Agency, working with the Jet Propulsion Laboratory, had built a satellite 80.75 inches long and narrow as a pencil. James Van Allen’s instruments filled 37.25 inches of it, and four flexible whip antennas stuck out from the body, kept extended by its rotation. The plan was to spin it about its long centreline, like a pencil spinning on its lead. In the language of this lesson that is the axis of smallest moment, and for a rigid body a small wobble about it only oscillates.

The antennas were not rigid. Ronald Bracewell, a radio astronomer at Stanford, had tracked the first Sputnik and concluded that it was spinning about its maximum-moment axis: its flexing antennas had dissipated a little rotational energy, which destabilised any spin that was not about that axis. The energy argument is short. With no torque the angular momentum L is fixed, and the kinetic energy is K = L²/(2I), the formula of this lesson’s skater. At fixed L a larger moment means less energy, so the largest-moment axis is the lowest-energy way for the body to spin. A body that keeps losing energy to flexing metal drifts toward it.

In the account Peter Likins gave in a 1985 talk, Bracewell saw what Explorer’s engineers had not: that its rotation would be unstable. He telephoned the Jet Propulsion Laboratory to warn them, and the people in charge of security would not let him speak to the engineers. In the same account an engineer named Landon at RCA had described the instability in laboratory notes in 1957, but never published them and did not know of Explorer’s problem.

In Likins’s telling Explorer 1 made a single orbit before it turned over. From then on it tumbled end over end, spinning more slowly about its largest-moment axis. Bracewell and Owen Garriott published the explanation, “Rotation of Artificial Earth Satellites”, in Nature on 20 September 1958, seven months after the launch.

*At the bench.* Run the lesson’s skater the other way. At fixed L = 7.2π kg m²/s, doubling the moment from 1.2 to 2.4 kg m² halves K, from 21.6π² J to 10.8π² J. Explorer’s flip is the same move, between its smallest and largest moments, with the flexing antennas as the drain.

*What is disputed.* Likins’s account reaches us through John Lienhard’s radio essay. The NASA mission page says nothing of the flip’s timing, Bracewell’s call or the security refusal, so those details are that retelling’s, not a documented record.

◇ **New photo.** Exploded view of Explorer 1 on the NASA mission page, credited NASA/MSFC. Caption: Exploded view of Explorer 1, the first successful U.S. satellite, launched 31 January 1958 (NASA/MSFC). James Van Allen’s science section takes 37.25 of its 80.75 inches. Look for the slender body meant to spin about its centreline and the four flexible whip antennas. ([source](https://science.nasa.gov/mission/explorer-1/about/); rights: Credit line on the page: NASA/MSFC. Terms of reuse are not restated on the page.)

Sources: [John H. Lienhard, The Engines of Our Ingenuity No. 1332: Moment of Inertia (University of Houston)](https://engines.egr.uh.edu/episode/1332) · [NASA Science, About Explorer 1](https://science.nasa.gov/mission/explorer-1/about/)

▣ **M4-24** Spin rate against time: exact area against chord (plot, low priority)

## Vector fields

### Build a double integral from rings

`mp-field-rings`

▣ **M5-01** One ring cut into wedges: where r Δθ Δr comes from (annotated illustration, high priority)
  - Drawing cue from R9-01: Beside the wedge, draw Kepler’s triangle with its tip at the centre, base R Δθ and height R, and label its area ½R² Δθ. Show it as the stack of inner wedges r Δθ Δr from r = 0 to R, so the single triangle and the ring-by-ring sum are seen to agree.

#### A merchant’s rod, and a circle cut into triangles

*R9-01 · story · after L3: “Cut a ring at radius r into wedges. A wedge of angle…”*

**Pricing wine at a wedding sent Kepler to the circle, where he did what this lesson asks of a ring: slice by angle, add up, and keep the dimensions honest.**

In 1613 Johannes Kepler married for the second time, in Linz. Two years earlier his seven-year-old son and then his wife had died, and he had moved to Linz with the surviving children. He bought the wine for the wedding and watched the merchant price it. A rod went down through the bung-hole at the top of the cask on a slant until it touched the far edge of the lid, and the length that fitted set the price. Kepler questioned how a single length could fix a volume. The dedicatory letter of the book that followed says as much.

The question grew until Kepler was computing volumes for nearly 100 solids of revolution, and the result was his Nova stereometria doliorum vinariorum of 1615, a stereometry (a measuring of solids) for wine casks. He paid for it himself. Printing in Augsburg fell through, so he fetched a printer, Johannes Plank, from Erfurt, and the book was the first printed in Linz.

It opens with a circle. Kepler cut it into infinitely many thin triangles, each with its tip at the centre and its base on the circumference, so that every height is the radius. A triangle is half its base times its height, and the bases together make the circumference, so the circle is half the circumference times the radius. In this lesson’s notation one triangle is the wedge of angle Δθ: base R Δθ, height R, area ½R² Δθ. It is also what you get by adding the ring pieces r Δθ Δr from the centre out, since ∫₀ᴿ r dr = ½R² for each radian. Turn through 2π radians and the total is πR². He then built a sphere from cones whose tips met at the centre and found its volume to be a third of the surface times the radius.

He set himself a rule, and it is this lesson’s units check. His infinitesimal pieces had to have the dimension of the thing being measured: to find an area, add areas, and to find a volume, add solids. The lesson puts it in one line about the integrand. Without the factor r you are left with a mass per length, and no number of those makes a mass.

The merchant’s rod proved less foolish than it looked. Kepler tabulated the volumes of cylinders that share one diagonal, the rod’s length, and saw that near the largest of them the volume barely changes as the shape does. Austrian barrels sat close to that proportion, so one length priced them tolerably well. In his Rhenish homeland, he observed, barrels were narrower and taller.

*At the bench.* Take the lesson’s R = 3 m. One radian of Kepler’s triangle has base 3, height 3 and area ½ × 3 × 3 = 4.5 m². Multiply by σ = 2 kg/m² and compare with the 9 kg per radian that the lesson’s ring sum gives. Then multiply by 2π.

◇ **New facsimile.** Title page and opening diagrams of Kepler’s Nova stereometria doliorum vinariorum (Linz, 1615), digitised by the ETH-Bibliothek Zürich. Caption: The 1615 Linz edition of Kepler’s Nova stereometria doliorum vinariorum, printed by Johannes Plank at the author’s expense and held by the ETH-Bibliothek Zürich. The treatise begins with the circle and its thin triangles. ([source](https://www.e-rara.ch/zut/doi/10.3931/e-rara-11051); rights: Public Domain Mark (ETH-Bibliothek Zürich))

Sources: [Johannes Kepler, Nova stereometria doliorum vinariorum (Linz, 1615), ETH-Bibliothek Zürich / e-rara](https://www.e-rara.ch/zut/doi/10.3931/e-rara-11051) · [MacTutor · Johannes Kepler](https://mathshistory.st-andrews.ac.uk/Biographies/Kepler/) · [Roberto Cardil, Kepler: The volume of a Wine Barrel, MAA Loci: Convergence (2012)](http://www.matematicasvisuales.com/loci/kepler/doliometry.html) · [Wolfram MathWorld · Kepler’s Wine Barrel Problem](https://mathworld.wolfram.com/KeplersWineBarrelProblem.html)

#### A pole, an axis, and a name from a translation

*R9-02 · margin note · margin P1: “On graph paper a pixel carries power I times its area. Polar…”*

Around 1671 Newton listed ten coordinate systems for curves in his Method of Fluxions, and one of them fixed a point by a distance and an angle. The treatise was not printed until 1736. By then Jakob Bernoulli had made the idea public, in the Acta Eruditorum of 1691: a fixed line, a fixed point on it, and for every other place in the plane a distance from the point and an angle from the line. We call the line the polar axis and the point the pole.

The English name came later. “Polar co-ordinates” turns up in 1816, in a translation of Lacroix’s calculus: “The variables in this equation are what Geometers have called polar co-ordinates”. The wording suggests a name already in circulation, and Italian writers of the eighteenth century are on record using it. For this lesson’s beam the pole is the centre of the spot, and x = r cos θ, y = r sin θ is the whole translation from graph paper to rings.

Sources: [MacTutor · Earliest Known Uses of Some of the Words of Mathematics (P)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/p/)

▣ **M5-02** Three views of one beam: I(r), dP/dr and I against area fraction s (small multiples, high priority)
  - Drawing cue from R9-02: Mark the beam centre as the pole and a ray at θ = 0 as the polar axis, and label r as the distance from the pole. The three panels then use the standard names for the two things Bernoulli fixed in 1691.

▣ **M5-03** Aperture at R/2: graded beam versus uniform beam (comparison, medium priority)

### Project a field through a surface

`mp-field-gate`

▣ **M5-04** The slanted prism of water behind a patch (annotated illustration, high priority)

▣ **M5-05** Straws cut squarely and on the slant (two-state predict/reveal, medium priority)

▣ **M5-06** Parabolic profile and the rings that add up to half the centre speed (small multiples, medium priority)
  - Drawing cue from R9-04: Add a dashed comparison curve, speed falling in a straight line from v₀ at the axis to zero at the wall, beside the parabola, with its ring sum πR²v₀/3 and mean speed v₀/3. Next to the parabola’s v₀/2, the figure shows that the rings can tell two profiles apart even when the centre speed is the same.

#### The profile nobody could see in the tube

*R9-04 · margin note · margin P3: “A nonuniform flow calls for a local version of the same argument.…”*

Jean Léonard Marie Poiseuille, a physician, studied blood in the arteries. In 1840 he announced that distilled water forced through glass tubes only 0.03 to 0.14 mm wide discharged in proportion to D⁴p/L: diameter to the fourth power, times the pressure difference, over the length. Turbulence had spoiled earlier trials in wider tubes.

This lesson’s rings show where a fourth power can hide. With speed v₀(1 − r²/R²) they give Q = πR²v₀/2, two powers of R from the area. In today’s notation a steady pressure drop makes the centre speed v₀ itself grow as R², which supplies two more. His tubes gave discharge, not a profile. The parabola came from theory: Stokes got it in 1845, and Franz Neumann and Hagenbach independently derived the law in 1860. G. H. L. Hagen had found the same law in 1839 with brass tubes 2.5 to 6 mm across, but his theory used a wedge-shaped profile, a wrong one, and his work went unnoticed. Hagenbach named it for Poiseuille in 1860, and only in 1925 did Ostwald argue for adding Hagen.

Sources: [Complete Dictionary of Scientific Biography (Encyclopedia.com) · Jean Léonard Marie Poiseuille](https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/poiseuille-jean-leonard-marie)

▣ **M5-09** Faraday’s ring-coil apparatus (historical image, low priority)
  - Caption from R9-03: Faraday’s ring-coil apparatus, made in the basement laboratory of the Royal Institution in August 1831: copper wire insulated with cotton, wound on an iron ring 170 mm across and 32 mm high. Now in the Faraday Museum. Find the two windings, set on opposite sides.

#### Less wire, a tenth of the battery, and a pulse

*R9-03 · margin note · after margin: “On 29 August 1831 Michael Faraday used two coils on an iron…”*

Faraday did not print his results in the order he got them. He wanted, he wrote, “the most concise view of the whole”, so his paper begins without iron. Two coils of 203 feet of copper wire lay interleaved on a wooden block, one joined to a galvanometer, the other to a hundred pairs of plates. Closing the circuit gave “a sudden and very slight effect”, and breaking it gave another. In between, nothing.

Only later does the reader reach the ring, though it had worked on 29 August 1831. It was welded soft bar-iron, the bar seven-eighths of an inch thick, the ring six inches across. Three helices of about 24 feet each lay on one side, about 60 feet of wire on the other, with half an inch of bare iron between. The galvanometer stood three feet away and the battery had ten pairs of plates. The needle moved at once, “to a degree far beyond” the hundred-plate trial, then “soon came to rest in its natural position”. Breaking the contact threw it the other way. About a third of the wire, a tenth of the plates, and iron: that was the difference.

◇ **New photo.** Photograph of Faraday’s ring-coil apparatus in the Faraday Museum, credited to Paul Wilkinson. Caption: Faraday’s ring-coil apparatus, made at the Royal Institution in August 1831 from cotton-insulated copper wire and an iron ring 170 mm across. In his printed account its strong kick is set against the faint twitches of coils without iron. ([source](https://www.rigb.org/explore-science/explore/collection/michael-faradays-ring-coil-apparatus); rights: Credit: Paul Wilkinson / Royal Institution; rights not stated on the page)

Sources: [Michael Faraday, Experimental Researches in Electricity, Vol. 1, §§ 10, 27–28 (Project Gutenberg #14986)](https://www.gutenberg.org/files/14986/14986-h/14986-h.htm) · [Royal Institution · Michael Faraday’s ring-coil apparatus](https://www.rigb.org/explore-science/explore/collection/michael-faradays-ring-coil-apparatus)

▣ **M5-07** Tilted roof: rain flux stays fixed while wind flux grows (comparison, medium priority)

▣ **M5-08** Doorway with inflow below and outflow above (annotated illustration, medium priority)

### Recover a source from outward flux

`mp-field-source`

▣ **M5-10** A small box: the two x faces and the flux difference (annotated illustration, high priority)
  - Drawing cue from R9-05: Add a small note under the box: sum the net outflow per volume over every box that fills a solid, and you have the statement Ostrogradsky submitted in 1826. Colour the “per volume” quotient the same as the ∭ div F dV on the right of the theorem.
  - Drawing cue from R9-06: Label the box’s net outflow per volume “div F, positive when more leaves than enters”. Add in small type that Maxwell’s 1870–73 convergence was the same quantity with the sign reversed, so a source reads positive in the figure and negative in his word.

#### Convergence, with the sign the other way

*R9-06 · margin note · margin L3: “Start with a box of width h. The two x faces give…”*

What this lesson calls divergence once had the opposite sign and another name. In an 1870 letter to Tait, on what Hamilton’s ∇ does to a vector function, Maxwell wrote that the scalar part “I would call the Convergence”. He proposed the word more formally in a paper of 1871 and explained it again in his Treatise of 1873.

The sign has a likely source. In quaternion algebra, as Gibbs put it, the product of two lengths and the cosine between them appears “taken negatively”. The scalar part of ∇ acting on F is then −(∂Fₓ/∂x + ∂Fᵧ/∂y + ∂Fz/∂z), minus this lesson’s div F. That may be why Maxwell reached for a word for flow inward. William Kingdon Clifford’s divergence, in his Elements of Dynamic (1878), was the negative of Maxwell’s quantity, and it is Clifford’s sign that this lesson keeps. Heaviside began using the word in 1883, perhaps independently, and “divergence theorem” is in print by 1892.

Sources: [MacTutor · Earliest Known Uses of Some of the Words of Mathematics (D)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/d/) · [MacTutor · Earliest Known Uses of Some of the Words of Mathematics (C)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/c/) · [J. Willard Gibbs, Scientific Papers vol. 2, ch. VII (Wikisource)](https://en.wikisource.org/wiki/Scientific_Papers_of_Josiah_Willard_Gibbs,_Volume_2/Chapter_VII)

▣ **M5-11** Open container, lid and subtraction (annotated illustration, low priority)

▣ **M5-12** E(r) for a solid cloud and a thin shell, with r²E (small multiples, high priority)

#### The student the ministry would not graduate

*R9-05 · story · after margin: “Mikhail Ostrogradsky published a form of the divergence theorem in 1831 after…”*

**A theorem that the West calls Gauss’s was stated and proved in Paris in 1826 by a young man from Kharkov, who never held a degree.**

On 13 February 1826 a twenty-four-year-old with no degree sent the Paris Academy of Sciences a paper called Démonstration d’un théorème du calcul intégral. In it Mikhail Ostrogradsky stated and proved the general divergence theorem, the statement this lesson writes ∯ F · n dS = ∭ div F dV.

The degree had slipped away six years before. He had passed the examinations at Kharkov in 1820, but his examiner, the mathematics professor Timofei Osipovsky, was dismissed that year for an alleged lack of fervour in saying “God lives” while orally examining a graduate student. The Ministry of Education would not confirm Ostrogradsky’s result and ordered him to sit again. Knowing the real reason, he refused, and never received the degree. As a child he had carried a stone tied to a long string, so that he could sound every well he met.

In May 1822 he left for Paris, against his family’s wishes, short of money and robbed on the road. He heard Laplace, Fourier, Poisson, Cauchy and others lecture. When his father stopped sending money and a court took up his unpaid lodging bills, Cauchy paid the debts and found him a teaching post at the Collège Henri IV.

The 1826 paper was not printed. Ostrogradsky presented the theorem again in Paris in August 1827 and in St Petersburg on 5 November 1828, and only the last did he publish, in 1831, in a note on the theory of heat. The earlier two survive as manuscripts.

Others held pieces of it. Lagrange had reduced triple integrals to double ones in a memoir on sound in 1760–61. Gauss gave the double integrals in a more definite form in 1813, in a paper on the attraction of ellipsoids, and proved special cases without knowing Ostrogradsky’s paper in 1833 and 1839. Green’s Essay of 1828 used integral identities equivalent to it. Some of Ostrogradsky’s most important results, one historian judged, were “totally ignored, at least in Western Europe”. The second edition of Maxwell’s Treatise, in 1881, credited him.

*At the bench.* Test the 1826 statement on the lesson’s F = (ax − by, bx + ay, 0) over a cylinder of radius R and height H. Compute the volume side, 2a × πR²H. Then the wall side, aR × 2πRH. Show that b drops out of both, and that the caps add nothing.

*What is disputed.* The theorem was reached in several forms: Lagrange’s reduction (1760–61), Gauss’s definite forms (1813) and special cases (1833, 1839), Green’s identities (1828) and Ostrogradsky’s general proof (1826, printed 1831). Whether the theorem is called Gauss’s, Ostrogradsky’s or both varies by tradition.

Sources: [MacTutor · Mikhail Vasilevich Ostrogradski](https://mathshistory.st-andrews.ac.uk/Biographies/Ostrogradski/) · [MacTutor · Earliest Known Uses of Some of the Words of Mathematics (D)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/d/)

▣ **M5-13** Two adjacent boxes and the cancelling shared face (annotated illustration, medium priority)
  - Drawing cue from R9-05: In the strip of small boxes, colour each cancelling shared-face pair grey and the outer faces in one strong colour. Caption the strip with the theorem’s two sides, so the cancellation reads as why a volume sum becomes a surface sum.

▣ **M5-14** From E = ar² to enclosed charge and density (small multiples, low priority)

### Connect circulation to curl with Stokes’ theorem

`mp-field-spin`

▣ **M5-15** Small rectangle: four edges and two derivatives (annotated illustration, high priority)
  - Drawing cue from R9-08: Draw a small paddle wheel at the rectangle’s centre, turning in the xy plane about z, so the figure reads as rotation in a plane and not as a screw advancing along z. That is the sense of (curl F)z that Maxwell’s “twirl” was meant to keep.

#### A word that would not suggest a screw

*R9-08 · margin note · margin L3: “Walk counterclockwise around a small rectangle in the xy plane. Right minus…”*

The vector part of ∇ acting on a field was first called the Twist, and Maxwell took the word back in the same paragraph. In an 1870 letter to Tait he wrote that “twist suggests a screw”, which is wrong for what the quantity measures: the small rotation this lesson finds with a paddle wheel, spinning about an axis without travelling along it. Twirl, he went on, “is free from the screw notion and is sufficiently racy”, but perhaps too dynamical for pure mathematicians, “so for Cayley’s sake I might say Curl (after the fashion of Scroll)”.

In print, in the Treatise of 1873, he offered curl “with great diffidence”. By 1901 E. B. Wilson’s Vector Analysis could say the name was widely accepted. The quantity is older. It is believed to have first appeared in a paper of 1839 by James MacCullagh on light in crystals, chosen to force the waves to be transverse, before any compact vector notation existed.

Sources: [MacTutor · Earliest Known Uses of Some of the Words of Mathematics (C)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/c/)

▣ **M5-16** Right-hand rule and interior edges cancelling (annotated illustration, high priority)
  - Drawing cue from R9-07: Draw the dome and a flat disk over the same rim in one colour, with the interior edges grey, and caption the pair “any surface with this rim”. That is the freedom the 1854 question grants and the lesson uses when it trades an awkward surface for a flat one.

▣ **M5-17** End-on coil with a loop outside the field (two-state predict/reveal, medium priority)

▣ **M5-18** E(r) inside and outside the coil with the worked comparison (plot, medium priority)

▣ **M5-19** Four edges of the unit square for F = (y, 0, 0) (annotated illustration, medium priority)

#### Cauchy on loan, a despairing tutor, and question eight

*R9-07 · story · after margin: “William Thomson described the result in an 1850 letter to Stokes. Stokes…”*

**Maxwell’s student years: Edinburgh library borrowings, a despairing Cambridge tutor, and the 1854 Smith’s Prize paper whose question eight he later cited.**

The University of Edinburgh still keeps a record of the books Maxwell took home as an undergraduate. They include Cauchy’s Calcul Différentiel, Fourier’s Théorie de la Chaleur, Monge’s Géométrie descriptive, Newton’s Optics and Poisson’s Mechanics. He had entered in November 1847, at sixteen, for Kelland’s mathematics, Forbes’s natural philosophy and William Hamilton’s logic, and Forbes let him use the class apparatus for experiments of his own. Two papers from those years, on rolling curves and on elastic solids, appeared in the Edinburgh Transactions.

He went up to Cambridge in October 1850, to Peterhouse, and moved to Trinity because he thought a fellowship was easier to win there. His private tutor was William Hopkins. Peter Guthrie Tait, who had known him at Edinburgh, wrote that Maxwell brought “a mass of knowledge which was really immense for so young a man, but in a state of disorder appalling to his methodical private tutor”, and took his own way regardless. No high wrangler of recent years, Tait added, had entered the Senate-house less trained to produce the kind of work that pays.

In 1854 he graduated as Second Wrangler, behind Edward Routh, who had mastered the cramming that the Tripos rewarded. In the higher test, the Smith’s Prize, the two were bracketed equal. Question eight was Stokes’s: a theorem that the lesson states as ∮ F · dr = ∬ (curl F) · n dS, a circulation round a rim equal to the curl flux through any surface filling it.

Nineteen years later, in the Treatise on Electricity and Magnetism, he wrote on page 27: “This theorem was given by Professor Stokes, Smith’s Prize Examination, 1854, question 8.” The question was later reprinted in the fifth volume of Stokes’s collected papers. He cited it as one cites a book, by examination, year and question number.

*At the bench.* In the lesson’s coil (a = 0.10 m, b = 2 T/s) the field on the 0.20 m loop is −0.050 V/m, a circulation of −2π(0.20)(0.050) ≈ −0.063 V. Fill the loop with a flat disk or a dome. The curl of E is −b inside r = a and zero outside, so the curl flux is −πa²b on either.

*What is disputed.* The theorem carries Stokes’s name because Maxwell cited it as Stokes’s, though the editor of Stokes’s collected papers notes in a footnote that William Thomson had already put it to Stokes, by letter, in July 1850.

Sources: [MacTutor · James Clerk Maxwell](https://mathshistory.st-andrews.ac.uk/Biographies/Maxwell/) · [MacTutor · Earliest Known Uses of Some of the Words of Mathematics (S)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/s/)

▣ **M5-20** Field zoo: what divergence and curl can and cannot see (small multiples, high priority)

▣ **M5-21** Rectangle loop sliding across the changing coil region (interactive figure, low priority)

### Test a theorem at a missing point

`mp-field-hole`

▣ **M5-22** Annulus with outer ccw and inner cw boundary (annotated illustration, medium priority)
  - Drawing cue from R9-09: Beside the annulus, add a strip headed “Green’s test”: a potential V would make a lap integral V(end) − V(start) = 0. Mark the outer circle’s 2π in a contrasting colour from that zero, so the figure shows the test and its failure.

▣ **M5-23** The order of limits in the (a, r) plane (interactive figure, high priority)

#### Electrons round a magnet they never touch

*R9-10 · margin note · margin P5: “Zero curl on the annulus predicts this cancellation. To claim zero circulation…”*

In 1959 Yakir Aharonov and David Bohm, at Bristol, proposed splitting an electron beam and sending the halves round opposite sides of a narrow solenoid. The field is confined inside, so both paths cross an essentially field-free region, yet the potential there is not zero. In today’s notation, outside an ideal solenoid of flux Φ, one choice is A = (Φ/2π)(−y, x, 0)/(x² + y²): this lesson’s vortex times a constant, with zero curl off the axis and circulation Φ round any loop that encircles the core. The paths would pick up different phases, shifting the recombined beam’s interference.

The idea met skepticism, and early experiments were criticised because the paths might not be strictly free of field. In 1986 Akira Tonomura and colleagues at Hitachi sheathed a toroidal magnet in superconductor and copper, and used electron holography to compare a beam through the toroid’s hole with one outside it. They found the expected phase shift. Any surface stretched across the two paths must cut through the shielded magnet, and no electron enters it.

*What is disputed.* A 1949 paper by Ehrenberg and Siday had already hinted at the effect. Peshkin and Berry argue that the credit for first understanding it properly still belongs to Aharonov and Bohm.

Sources: [A. Tonomura et al., Evidence for Aharonov-Bohm effect with magnetic field completely shielded from electron wave, Phys. Rev. Lett. 56, 792 (1986)](https://journals.aps.org/prl/abstract/10.1103/PhysRevLett.56.792) · [APS Physics · Landmarks: Ghostly Influence of Distant Magnetic Field (2011)](https://physics.aps.org/story/v28/st4)

▣ **M5-24** A loop linked with the excluded axis has no spanning surface (annotated illustration, medium priority)
  - Drawing cue from R9-10: Relabel the vertical axis “shielded flux Φ” and the horizontal loop “two electron paths”. Under the three candidate surfaces, add one line: A = (Φ/2π)(−y, x, 0)/(x² + y²) has curl 0 off the axis and circulation Φ round the loop.

#### A top-floor desk in a Sneinton windmill

*R9-09 · story · after margin: “George Green studied mathematics while working in a Nottingham mill. His 1828…”*

**A baker’s son with four terms of school wrote the essay that named the potential function, then entered Cambridge at forty.**

In 1807 George Green’s father, a Nottingham baker, bought a plot at Sneinton, just outside the town, and built on it a brick windmill for grinding corn. The tower rose 16 metres, among the first brick mills in the county. His son worked there, and studied mathematics alone on the top floor.

That son’s schooling had been four terms, from 1801 to midsummer 1802, at Robert Goodacre’s school, the best and most expensive in Nottingham. He left at nine to work in the bakery. How he came to read the French mathematics of his day is not recorded. A Nottingham headmaster, John Toplis, who translated Laplace in 1814, is the one candidate a scholar has found, with no proof. In 1823 Green joined the Subscription Library at Bromley House, which gave him the Transactions of the Royal Society.

On 14 December 1827 an advertisement in the Nottingham Review offered his book by subscription at 7s. 6d. The Essay, applying mathematical analysis to electricity and magnetism, appeared in March 1828 with 51 subscribers, most of them library members. Its preface asked for indulgence in view of the limits of the author’s education. Its central idea was that nearly all attractive and repulsive forces are such that the effect on a point, in a given direction, “will be expressed by a partial differential of a certain function” of its position. Green called that function the potential function. In today’s notation, add m divided by distance for each particle, and the force components are its partial derivatives.

That is the test this lesson sets a field. Take F = (−y, x, 0)/(x² + y²). Its two cross-derivatives agree, yet one counterclockwise lap gives 2π. Were F the gradient of one single-valued function, a lap would end where it began and give zero. Locally F is the gradient of the polar angle θ, but θ climbs by 2π each time round the axis, so no single-valued potential exists on the plane without that axis.

Sir Edward Bromhead, one of the 51, wrote offering to send Green’s papers to learned societies, and in October 1833, at forty, Green entered Caius College, Cambridge. He graduated fourth Wrangler in 1837, with Sylvester second, and was elected a Fellow in October 1839. By May 1840 he was back in Nottingham, ill. He died on 31 May 1841. The Nottingham Review’s obituary knew little of his work but ended: “Had his life been prolonged, he might have stood eminently high as a mathematician.”

*At the bench.* Test Green’s idea on the lesson’s field. If F were the gradient of a single-valued V, what would its circulation have to be on every closed path? Then check the lesson’s circle of radius 3, where (1/3) × 6π = 2π. One path that fails is enough.

*What is disputed.* Green is often credited with coining “potential function” in 1828. Daniel Bernoulli had used the phrase in Hydrodynamica (1738), by one nineteenth-century account, and Gauss named the function “Potential” in 1840.

Sources: [MacTutor · George Green](https://mathshistory.st-andrews.ac.uk/Biographies/Green/) · [MacTutor · Earliest Known Uses of Some of the Words of Mathematics (P)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/p/)

▣ **M5-25** Smooth core: curl spike and cumulative circulation as ε shrinks (small multiples, high priority)

▣ **M5-26** Two wires and the winding paths (annotated illustration, medium priority)

## Dynamics from measured traces

### Equilibria, stability and the time to return

`mp-dyn-stability`

▣ **M6-09** Maxwell's On Governors, first page (historical image, low priority)
  - Caption, for the lesson’s own history note: The opening page of James Clerk Maxwell’s On Governors (1868), where he sorted a machine’s disturbances by what became of them after a nudge: growing or fading, with or without swinging. A tank whose only state is its depth can do just two of those four things.

▣ **M6-01** The tank, the tap and the calibrated hole (annotated illustration, high priority)
  - Drawing cue from R9-11: Beside the calibrated-tank drawing, add a small column listing √h for the three marks (1, 2, 3) against the outlet arrows (2, 4, 6 L/min), so the reader sees the outlet scale as √h rather than h.

#### Why Ctesibius drilled his water clock’s hole through gold

*R9-11 · story · after P2: “Calibrate the outlet with a bucket. At depths of 1, 4 and…”*

**An Alexandrian clockmaker fought the slowing outflow that this lesson’s bucket calibration measures. Torricelli’s law of 1644 says why it slows, and by exactly how much.**

The hole in Ctesibius’s water clock was drilled through gold, or through a precious stone. Gold would not rust or grow verdigris, and the stone would not wear, so the opening stayed the width it was cut. In this lesson’s notation, Ctesibius was guarding k, the outlet coefficient, against drift. He worked in Alexandria around 270 BCE.

What he wanted to cure was older than his clock. In the simple clepsydra, the “water thief” that timed speeches in Greek law courts, water dripped from a small opening at the bottom of a vessel. The drips came fast when the vessel was full and slowed as it emptied, because the pressure behind the opening fell with the level. Ctesibius did not try to model that slowing. He removed it. His vessel was pierced at the base and fitted with an overflow, so the level could not creep above a fixed mark and the stream through the hole stayed steady. The steady stream ran into a cylinder and lifted a float carrying a pointer. When he tried to vary the flow to match the unequal hours of the seasons, the attempt failed, so he left the flow alone and let the steady pointer cross hour lines traced on a cylinder that was turned a little each day.

The law behind the slowing arrived in 1644, in De motu gravium, the second part of Torricelli’s Opera geometrica. It says the outflow grows in proportion to the square root of the depth of liquid over the opening. Today it is put as a speed: water leaves the hole as fast as a body would be moving after falling freely through that height. Your bucket calibration is the law in numbers. Depths of 1, 4 and 9 cm have square roots 1, 2 and 3, and the outlet delivers 2, 4 and 6 litres per minute.

Switch off the tap and the equation becomes h′ = −√h, which is the clock Ctesibius avoided. From 4 cm the level reads 2.25, 1, 0.25 and 0 cm at the end of successive minutes. It falls 1.75 cm in the first minute and 0.25 cm in the last, so a scale on the wall would need marks spaced 7, 5, 3 and 1 quarter-centimetres apart. His overflow pinned h, and with it √h.

*At the bench.* Set Q = 0 in C h′ = Q − k√h with C = 2 and k = 2, and check that 4 cm empties in 4 min. Then ask what an overflow does to the outlet term k√h, and why the level in your tank holds still at 4 cm without one.

*What is disputed.* Athenaeus gives a second date for Ctesibius, in the reign of Ptolemy VII Physkon (145–116 BCE), which led some scholars to posit two men of that name. The likelier explanation is a fault in the manuscripts, with Ptolemy I Soter meant. Torricelli’s law is often dated 1643; the printed proof is in the 1644 volume.

Sources: [Neuburger and the Dictionary of Scientific Biography · Ctesibius · Encyclopedia.com](https://www.encyclopedia.com/people/science-and-technology/technology-biographies/ctesibius) · [MacTutor · Evangelista Torricelli](https://mathshistory.st-andrews.ac.uk/Biographies/Torricelli/) · [History of Information · Ctesibius builds the first truly automatic self-regulatory device](https://www.historyofinformation.com/detail.php?id=1946) · [Torricelli’s law, clepsydra problem](https://en.wikipedia.org/wiki/Torricelli%27s_law)

▣ **M6-02** Dip out a little water: which flow reacts? (two-state predict/reveal, low priority)
  - Drawing cue from R9-11: In the reveal panel, draw a second tank with Ctesibius’s overflow pipe at 4 cm, labelled constant head, beside the lesson’s tank, whose outlet arrow shortens when water is dipped out.

▣ **X-21** Watt centrifugal flyball governor (Maxwell 1868 'On Governors') (historical image, medium priority)
  - Caption, for the lesson’s own history note: A centrifugal governor of the kind fitted to steam engines. As the shaft speeds up, the balls swing out and lift a linkage that closes the valve. The balls have a position and a speed of their own, so the correction can arrive late and overshoot. That extra state is what the lesson’s tank lacks.

▣ **M6-03** The phase line above the rate curve (annotated illustration, high priority)

▣ **M6-04** Why trajectories cannot cross the equilibrium (small multiples, medium priority)

#### Reading a slowing clock from a noisy record

*R9-12 · margin note · margin P1: “The arrows tell us where the level goes. To decide when to…”*

Most records arrive with no calibration bucket. Nobody knows the rate curve of a lake or a forest, yet the lesson’s local clock still shows in the data. Christian Wissel described critical slowing down in 1984: as a system is forced toward a tipping point its restoring feedbacks weaken, and it recovers more sluggishly from small disturbances. The leading eigenvalue approaches zero from below. In your notation, f′(hₑ) creeps toward 0⁻ and τ = 1/|f′| grows.

Clean nudges are rare, so Marten Scheffer and colleagues (2009) looked for the effect in the ordinary jitter. With random kicks and a linear restoring law, readings Δt apart stay related by a factor e^(−Δt/τ). For the tank, with τ = 4 min and a reading every minute, that is 0.78. Double the inlet, so τ = 8 min, and it is 0.88. That lag-1 autocorrelation tends to 1 as the system slows, and the variance should rise with it, which helps tell slowing from a merely noisier input.

Sources: [Global Tipping Points Report 2023 · 1.6.1.1 Theory of critical slowing down](https://report-2023.global-tipping-points.org/section1/1-earth-system-tipping-points/1-6-early-warning-signals-of-earth-system-tipping-points/1-6-1-theory-and-methods-of-early-warning-signals/1-6-1-1-theory-of-critical-slowing-down/) · [Global Tipping Points Report 2023 · 1.6.1.2 Temporal methods](https://report-2023.global-tipping-points.org/section1/1-earth-system-tipping-points/1-6-early-warning-signals-of-earth-system-tipping-points/1-6-1-theory-and-methods-of-early-warning-signals/1-6-1-2-temporal-methods/)

▣ **M6-05** Tangent model against the true rate curve (plot, medium priority)
  - Drawing cue from R9-12: Add a strip under the tangent figure showing two noisy simulated level records, one with τ = 4 min and one with τ = 8 min, labelled with their lag-1 correlations 0.78 and 0.88 for readings a minute apart.

▣ **M6-06** Three flat-slope rate curves and their arrows (small multiples, high priority)
  - Drawing cue from R9-12: Under the flat-slope panels, note that a slope of zero means no single τ at all, and so the nearer a record gets to such a point the closer the lag-1 correlation creeps to 1.

▣ **M6-07** Add the tangent-versus-gauge comparison to the lab figure (interactive figure, medium priority)

▣ **M6-08** Rate against temperature for the heated bath (plot, low priority)

### Damping and the evidence in a free decay

`mp-dyn-damping`

▣ **M6-14** Seismograph room photograph with the walkway (historical image, low priority)
  - Caption, for the lesson’s own history note: The seismograph room at Göttingen, about 1905. The walkway hangs clear of the floor so that an observer’s footsteps do not reach the instruments. It keeps an unwanted push out. The air damper on each instrument does something else: it changes how the instrument answers every push.
  - Drawing cue from R9-13: Label two parts on the Göttingen room view or the instrument drawing: the air piston (the damper) and the counterweighted stylus (the friction fix), so the picture shows what the walkway story leaves out.

▣ **M6-10** The decay trace with crests, times and heights (annotated illustration, high priority)
  - Drawing cue from R9-13: Draw a faint second trace with crests 9, 5, 1 mm beside the 4, 2, 1 trace, marked equal drops against equal ratios, so the two kinds of loss can be told apart by eye.
  - Drawing cue from R9-14: Add a small inset beside the pen-and-drum trace: the same decay read out two ways, a stylus on soot and a coil moving between magnet poles feeding a recorder, to show what changes (the rubbing contact) and what does not (the crest ratios).

#### A pendulum that was not allowed to ring

*R9-13 · story · after P3: “Assume a linear spring and a resistive force proportional to velocity. The…”*

**Wiechert’s seismographs needed a heavy mass that swung slowly and a damper that stopped it swinging on its own account. The same two demands sit behind this lesson’s free-decay trace.**

In 1902 a small building went up in the grounds of Göttingen’s Institute of Geophysics, to shelter instruments too sensitive and fragile to stand in the open. They were the seismographs of Emil Wiechert, and the original instruments there are still in operation, with well over a century of almost continuous recording behind them. Wiechert had trained in Königsberg, where he experimented with cathode rays and X-rays, and in 1898 he took the new chair of geophysics at Göttingen. The institute grew out of the magnetic observatory of Gauss and Weber, and its director’s taste for seismology decided what it worked on. He developed what he called a theory of automatic seismographs, which still register what he named the “tidings from afar”.

The instrument was this lesson’s mass on a spring, grown large. Spindler & Hoyer, a Göttingen firm, built an inverted pendulum whose heavy mass, likely 80 kg in the model shown in London, stood on a pillar that pivoted at the foot, with springs holding it upright. Soft support meant a slow pendulum: the 200 kg version could swing with a natural period beyond 15 seconds, slow enough to follow long waves. But a slow pendulum disturbed by a tremor will go on swinging by itself, just as your pen goes 4, 2, 1 mm after release. Air pistons prevented that resonance from interfering with the recorded motion, which is to say they raised γ until the pendulum’s own ring no longer competed with the ground’s.

Then the motion had to be written down. A lever magnified it, by a factor of 80 on the 80 kg horizontal instrument that Saint Louis University installed in 1909, and a stylus scratched the trace through soot on a rotating drum of smoked paper. A stylus on soot is a rubbing contact, and a counterweight was fitted to reduce the friction between stylus and drum. Rubbing is not the damper the lesson models. A viscous damper takes the same fraction from each crest, so crests of 4, 2 and 1 mm have constant ratios. Sliding friction takes roughly the same amount per swing, so crests of 9, 5 and 1 mm would lose 4 mm each time.

The Saint Louis instrument recorded its first earthquake on 9 October 1909.

*At the bench.* With crests 4, 2, 1 mm at 0, 2, 4 s, the ratios are 2 and 2, so γ = ln 2 ÷ 2 ≈ 0.35 per second. For 9, 5, 1 mm the drops are equal but the ratios, 1.8 and 5, are not. Which record would you fit with a single γ, and which would you question?

◇ **New apparatus.** Wiechert inverted pendulum seismograph by Spindler & Hoyer, Göttingen, installed at Eskdalemuir Observatory in 1909 (Science Museum Group object 1928-280). Caption: Wiechert’s inverted pendulum seismograph, made by Spindler & Hoyer of Göttingen and installed at Eskdalemuir Observatory, Scotland, in 1909. A heavy mass on a pivoted pillar is held by springs; air pistons damp it, and a counterweight eases the stylus on smoked paper. ([source](https://collection.sciencemuseumgroup.org.uk/objects/co53984/wiechert-inverted-pendulum-seismograph-c-1909); rights: Catalogue data CC0; descriptions CC BY 4.0; image rights not stated on the text page)

Sources: [Steffen, Brunk, Leven and Wedeken · From San Francisco to Tōhoku, 111 yr of continuous earthquake recording in Göttingen, Hist. Geo Space Sci. 5 (2014)](https://hgss.copernicus.org/articles/5/1/2014/) · [Siebert · Emil Wiechert (1861–1928) · Wiechert’sche Erdbebenwarte Göttingen](https://www.erdbebenwarte.de/en/emil-wiechert-1861-1928/) · [Science Museum Group · Wiechert inverted pendulum seismograph, c. 1909](https://collection.sciencemuseumgroup.org.uk/objects/co53984/wiechert-inverted-pendulum-seismograph-c-1909) · [University of Messina · 200 kg horizontal Wiechert seismograph](https://south-risk.inaf.it/ArticlesUNIME/UNIME05ENG.html) · [Saint Louis University Earthquake Center · Wiechert seismograph](https://www.eas.slu.edu/eqc/eqc_instruments/wiechert.html)

▣ **X-19** 1905 Göttingen Wiechert air-damped seismograph room with suspended walkway (historical image, high priority)
  - Caption, for the lesson’s own history note: Wiechert’s instruments at Göttingen, about 1905. The heavy mass tends to stay put while the building moves under it, and the air damper stops it ringing afterwards. The suspended walkway is for the visitor, whose steps would otherwise be recorded along with the Earth’s.
  - Drawing cue from R9-13: Add the same two callouts to the Wiechert photograph, with a line from the air piston to the words changes the response and a line from the stylus counterweight to the words limits rubbing.

▣ **M6-11** Naive fit against the correct launch fit (comparison, high priority)

▣ **M6-12** Three damping regimes on the root plane and in time (interactive figure, medium priority)

▣ **M6-13** Show the straight bracket under the trace (interactive figure, medium priority)

#### Taking the pen off the pendulum

*R9-14 · margin note · margin P1: “A different sensor has successive positive turning heights of 9, 3 and…”*

The Problems section asks why a record of 9, 5 and 1 mm should not be fitted with one damping law. A smoked-paper stylus gives sliding friction a place to hide. In 1906 the Russian physicist Boris Golitsyn, who had started in molecular physics and moved to seismometry by 1899, did away with the stylus. His pendulum carried wire coils that swung through a magnetic field when the ground moved. The motion induced a current, and a recorder in the laboratory measured that current.

A three-component Golitsyn instrument, made by Hugo Masing in St Petersburg in 1910–1912, carried a coil on the end of each of its three pendulum booms, set between two magnets’ poles. It was installed at Eskdalemuir Observatory in Scotland, the same observatory that had received a smoked-paper Wiechert in 1909.

◇ **New apparatus.** Three-component Golitsyn (Galitzin) seismograph made by Hugo Masing, St Petersburg, 1910–1912 (Science Museum Group). Caption: Three-component seismograph designed by Boris Golitsyn and made by Hugo Masing in St Petersburg, 1910–1912. The boom of each pendulum carries an induction coil set between two magnets, so earth motion is registered electromagnetically rather than by a stylus. ([source](https://collection.sciencemuseumgroup.org.uk/objects/co54048/three-component-seismograph-designed-by-boris-golitsyn-galitzin); rights: Catalogue data CC0; text CC BY 4.0; image rights not stated on the text page)

Sources: [Physics Today · Boris Borisovich Golitsyn](https://physicstoday.aip.org/news/boris-borisovich-golitsyn) · [Science Museum Group · Three-component seismograph designed by Boris Golitsyn (Galitzin)](https://collection.sciencemuseumgroup.org.uk/objects/co54048/three-component-seismograph-designed-by-boris-golitsyn-galitzin) · [Science Museum Group · Wiechert inverted pendulum seismograph, c. 1909](https://collection.sciencemuseumgroup.org.uk/objects/co53984/wiechert-inverted-pendulum-seismograph-c-1909)

### Forced motion, phase and resonance

`mp-dyn-resonance`

▣ **M6-19** Helmholtz resonators (historical image, low priority)
  - Caption from R9-15: Four Helmholtz resonators made by Max Kohl about 1900, now in the Whipple Museum of the History of Science, Cambridge (HC15). Each vessel pairs a neck, the mass of air, with a cavity that acts as the spring; larger vessels answer lower pitches.

#### A bottle’s worth of air as mass and spring

*R9-15 · margin note · margin P2: “Now imagine applying a sinusoidal force of fixed amplitude to a cart…”*

A Helmholtz resonator is this lesson’s cart and spring made of air. The slug of air in the neck is the mass, pushed in and out. The air shut in the cavity is the spring, squeezed and stretched as the neck air moves. The natural frequency ω₀ = √(k/m) depends on the size of the vessel and on the pressure of the atmosphere, and the larger the vessel, the lower the pitch it answers. Blow across a bottle and it sings at its ω₀.

Helmholtz used vessels built to a precise natural frequency, each with a thin nipple at the back to put in his ear, to pick out the relative strengths of the components of musical and vowel sounds. Rudolph Koenig later improved them. In this lesson’s bandwidth, each vessel answers over a band about 2γ wide. A set can separate two components only if its steps are wider than that band; closer, and two vessels answer the same one.

Sources: [Rees and Lipton · Helmholtz resonators: tools for the analysis of sound · Whipple Museum of the History of Science, Cambridge (2009)](https://www.whipplemuseum.cam.ac.uk/explore-whipple-collections/acoustics/hermann-von-helmholtz/helmholtz-resonators-tools-analysis)

▣ **M6-15** Force, velocity and work over one cycle (two-state predict/reveal, high priority)

▣ **X-20** Helmholtz brass acoustic resonators (Whipple Museum / historical set) (historical image, medium priority)
  - Caption from R9-15: Glass Helmholtz resonator of the mid to late nineteenth century, Whipple Museum, Cambridge (Wh.6268). Look for the neck and the cavity behind it: together they fix the single frequency this vessel answers.

▣ **M6-16** The force triangle that gives amplitude and lag (interactive figure, high priority)

▣ **M6-17** Three readings, three peaks (small multiples, medium priority)

▣ **M6-18** Half-power width and Q on a power curve (annotated illustration, medium priority)
  - Drawing cue from R9-16: Add a thin second peak labelled caesium clock, with its centre marked to about one part in 10¹⁰, beside the half-power-width figure, so the Q = ω₀/(2γ) reading is shown being used as a dial.

#### The Flying Bedstead and the second

*R9-16 · margin note · margin P2: “This gives a second way to measure the quality factor Q from…”*

Early in June 1955, listeners to the BBC’s time signal were hearing, in part, a clock in a laboratory at Teddington. The engineers called it the Flying Bedstead. It stretched over a metre and was surrounded by racks of electronics and vacuum pumps. Louis Essen and Jack Parry had built it at the National Physical Laboratory around a beam of caesium atoms, checked with microwave methods that owed their origin to Essen’s radar work in the war.

The clock read one particular vibration of the caesium-133 atom, much as the lesson reads a power peak. Its error was put at one second in 300 years: thirty times better than the quartz clocks brought in during the 1930s, three hundred times better than the finest pendulum clocks. One second in 300 years is roughly one part in 10¹⁰, which on a 9.2 billion hertz scale is about a hertz. Compared with the astronomical second over the next few years, the clock proved steadier than the Earth. In 1967 the second was defined as 9,192,631,770 periods of that vibration.

◇ **New apparatus.** Caesium atomic clock built by Louis Essen and J. V. L. Parry, National Physical Laboratory, 1955 (Science Museum Group). Caption: The caesium atomic clock built by Louis Essen and Jack Parry at the National Physical Laboratory, Teddington, in 1955, now in the Science Museum Group Collection. Engineers nicknamed it the Flying Bedstead; it ran on a beam of caesium atoms. ([source](https://collection.sciencemuseumgroup.org.uk/objects/co855/caesium-atomic-clock-1955); rights: Image released under a CC BY-NC-SA 4.0 licence, as stated on the page)

Sources: [Science Museum Group · Caesium Atomic Clock, 1955](https://collection.sciencemuseumgroup.org.uk/objects/co855/caesium-atomic-clock-1955) · [National Physical Laboratory · What is a leap second?](https://www.npl.co.uk/resources/q-a/what-is-a-leap-second) · [Physics World · Celebrating Louis Essen and the birth of atomic time (2014)](https://physicsworld.com/a/celebrating-louis-essen-and-the-birth-of-atomic-time/)

▣ **M6-20** Why the peak is at the geometric mean (plot, low priority)

### Coupled motion and normal modes

`mp-dyn-modes`

▣ **M6-26** Huygens' two clocks on a common support (historical image, low priority)
  - Caption, for the lesson’s own history note: Huygens’s two clocks of 1665, hung side by side from one support. Nothing joins the pendulums but the wood they hang from, which gives a little at every swing. It plays the part of the lesson’s middle spring, with one difference: the clocks are driven, and they forget how they were started.

▣ **M6-21** Two carts, one spring, two cameras (two-state predict/reveal, high priority)

▣ **M6-22** Centre of mass plus relative coordinate decomposition (annotated illustration, high priority)

▣ **M6-23** Where the kinetic energy goes at π/4 s (plot, medium priority)

▣ **M6-24** Oblique mode arrows in displacement space (annotated illustration, high priority)

▣ **M6-25** Wheel velocities in the (a, b) plane (annotated illustration, medium priority)

▣ **M6-27** Read the masses off the velocity film (plot, low priority)
  - Drawing cue from R9-18: Add a second panel that relabels the same film as the radial velocity of a star against time, with the planet’s own trace drawn faint and much larger, to show that the smaller trace belongs to the heavier body.

#### A star’s velocity film

*R9-18 · margin note · margin P1: “In another free pair, the connecting spring is relaxed at t =…”*

The Problems film gives a rule: the heavier cart makes the smaller excursion, 2 cm/s for 4 kg against 4 cm/s for 2 kg. Swap carts for a star and a planet and the rule becomes a telescope. Both circle their common centre of gravity, so the star swings to and fro along the line of sight, and the Doppler effect turns its speed into a shifting colour. The excursions are small: Jupiter moves the Sun at about 12 m/s, Earth at 0.09 m/s. Michel Mayor’s first spectrograph, mounted at Haute-Provence in 1977, could not resolve better than about 300 m/s. Measuring thousands of wavelengths at once brought precision.

On 6 October 1995, at a conference in Florence, Mayor and Didier Queloz announced 51 Pegasi b: a Jupiter-like gas giant circling a star 50 light years away in four days, only eight million kilometres out. For a given mass, a planet that close moves much faster than Jupiter, and by the lesson’s rule the star’s recoil grows with it. Jupiter takes almost 12 years round the Sun; a four-day period let astronomers watch the star’s film repeat, and Paul Butler and Geoffrey Marcy soon confirmed it.

Sources: [The Royal Swedish Academy of Sciences · The Nobel Prize in Physics 2019, popular science background](https://www.nobelprize.org/prizes/physics/2019/popular-information/)

## First-order differential equations

### Read a slope field and follow a solution

`de-slope-field`

▣ **M7-03** Ball in oil: what does the law alone say? (two-state predict/reveal, medium priority)

▣ **M7-04** Euler’s integral calculus: the polygon method (historical image, low priority)
  - Caption from R10-01: The first volume of Euler’s Institutionum calculi integralis (St Petersburg, Imperial Academy of Sciences, 1768). Problem 85 stands in §650 of the second part, chapter VII; look for the successive points that the tangent recipe produces, the valores successivi.

▣ **M7-02** Two Euler steps against the exact curve (annotated illustration, medium priority)
  - Drawing cue from R10-01: Add Problem 86 as a second, dashed walk on the same axes: parabola arcs from (0, 0) to 7.35 m/s at t = 1 s and on to 11.94 m/s at t = 2 s, so the bracket at t = 2 reads +2.31 for the tangents and −0.45 for the parabolas.

#### Problem 85, for equations with no formula

*R10-01 · story · after worked: “Use dv/dt = 9.8 − 0.5v from v = 0 with two…”*

**In 1768 Euler asked for an approximate integral of any differential equation at all. His recipe is the walk this lesson runs, and his next problem is its repair.**

Problem 85 is a single sentence. In the first volume of his Institutionum calculi integralis, written in 1763 and printed in 1768 by the Imperial Academy in St Petersburg, Euler asks in §650 for something that sounds almost too modest: given any differential equation whatever, find for its integral “a close approximation”.

The modesty has a reason. Formulas run out. Riccati’s equation y′ = x² + y² looks harmless, yet it has no solution in elementary functions, a fact Liouville proved in 1841. Even when every integral can be done, the result may be of little use: for y′ = y⁴ + 1 the answer arrives as an equation in x and y built from a logarithm and arctangents, a poor way to find y at a given x. The ball in oil of this lesson is the lucky kind. Its exact solution, 19.6(1 − e^(−t/2)), exists, and that is why it can referee the walk.

Euler’s recipe needs nothing but the equation’s own slope. Choose a step h. Over the stretch from x₀ to x₀ + h, replace the unknown curve by its tangent, which brings you to y₁ = y₀ + h f(x₀, y₀). There, work out the direction afresh and do it again. He called the points that result valores successivi, and the tangents joined end to end are now called Euler’s polygon. In 1824 Cauchy carried the same recipe over to two unknowns at once. A second-order equation such as a pendulum’s needs exactly that, one slope for the position and one for the velocity.

The lesson’s worked example shows what the polygon costs. Two steps of 1 s on dv/dt = 9.8 − 0.5v give 14.7 m/s where the exact curve has 12.39, because each tangent lies above a curve that bends away beneath it. Problem 86 comes next and asks for the same job done so that the answer strays less from the truth. A modern retelling of the chapter answers by keeping one more term of the Taylor series, ½h²v″, with v″ found by differentiating the equation itself. Here v″ = −0.5v′. The first step becomes 9.8 − ½ · 4.9 = 7.35 m/s (exact 7.712), and the second 7.35 + 6.125 − 1.531 = 11.94 m/s. The error is −0.45 m/s against +2.31 m/s for the tangent walk, about a fifth. On Riccati’s equation, halving the step halves the polygon’s error but divides the error of the parabolas by four.

*At the bench.* Repeat the lesson’s two steps with the extra term ½h²v″, v″ = −0.5v′, and confirm 7.35 and 11.94 m/s. Then halve h in both walks and see which error shrinks faster: the tangent walk should lose a factor of 2, the parabola walk a factor of 4.

◇ **New facsimile.** Problem 85 (§650) in Euler’s Institutionum calculi integralis, vol. 1, from the Euler Archive record E342 (the 1824 edition PDF is linked there). Caption: Euler’s Problem 85, in the first volume of his integral calculus (St Petersburg, 1768; the Euler Archive holds the 1824 edition). The recipe takes the tangent over a short step, reads the direction again at its end, and repeats. ([source](https://scholarlycommons.pacific.edu/euler-works/342/); rights: Not stated on the page; the 1768 and 1824 printings are old enough to be out of copyright, but check the Euler Archive’s terms before use.)

Sources: [Euler Archive E342, Institutionum calculi integralis, vol. 1 (1768)](https://scholarlycommons.pacific.edu/euler-works/342/) · [Hairer and Wanner, Analysis by its History (Springer, 2008), ch. II.9; translations of Euler’s Problems 85 and 86 are theirs](https://archive.org/stream/X98QJX98HXQ98HXHXSQ7H/Wanner%20G.%2C%20Hairer%20E.%20Analysis%20by%20its%20history%20%28Springer%2C%202008%29%28ISBN%200387770313%29%28O%29%28390s%29_MCet__djvu.txt)

#### A pencil of rays beside the curves

*R10-02 · margin note · after P1: “A capacitor charges through a resistor from a 5 V source, so…”*

The picture of an equation y′ = f(x, y) as a field of directions is traced to Johann Bernoulli in 1694. Carl Runge turned it into a drawing technique. In his Columbia University lectures on graphical methods (New York, 1909–10, printed in 1912) the equation, he wrote, “prescribes a certain direction for the curve that satisfies it” at every point. On the page he joined up all the points where f has one fixed value, and beside those curves he set a pencil of rays, each ray carrying the number of its curve and pointing in the direction that curve demands. To follow a solution from a point P on curve (a), run parallel to ray (a) to a point midway toward curve (b), then parallel to ray (b), and so on: a broken line.

Runge saw one virtue no formula has: the drawing does not depend on the axes, whereas rewriting an equation in new coordinates takes calculation. For this lesson’s autonomous equation the curves of fixed slope are horizontal lines, v = 0, 10 and 19.6, and the rays that go with them have slopes 9.8, 4.8 and 0.

◇ **New facsimile.** Figure 88 in Runge’s Graphical Methods (1912, p. 121): curves of constant slope with the numbered pencil of rays and the broken-line first approximation. Caption: Runge’s Figure 88 (Graphical Methods, Columbia University Press, 1912). Curves of equal slope sit beside a pencil of rays carrying the same labels; the broken line from P is drawn parallel to each ray in turn. ([source](https://archive.org/details/graphicalmethods00runguoft); rights: No copyright notice is visible on the Internet Archive page; the 1912 date puts it in the US public domain.)

Sources: [Carl Runge, Graphical Methods (Columbia University Press, 1912), §15](https://archive.org/stream/graphicalmethods00runguoft/graphicalmethods00runguoft_djvu.txt) · [Internet Archive record for Graphical Methods](https://archive.org/details/graphicalmethods00runguoft) · [Hairer and Wanner, Analysis by its History (Springer, 2008), ch. II.9; translations of Euler’s Problems 85 and 86 are theirs](https://archive.org/stream/X98QJX98HXQ98HXHXSQ7H/Wanner%20G.%2C%20Hairer%20E.%20Analysis%20by%20its%20history%20%28Springer%2C%202008%29%28ISBN%200387770313%29%28O%29%28390s%29_MCet__djvu.txt)

▣ **M7-01** The phase line drawn beside the slope field (static diagram, high priority)
  - Drawing cue from R10-02: Beside the phase line draw a small pencil of rays, one per marked level: slopes +9.8 at v = 0, +4.8 at v = 10, 0 at v = 19.6 and −2.7 at v = 25, each ray labelled with its level as in Runge’s numbered curves and rays.

### Find equilibria and decide whether they are stable

`de-equilibria`

▣ **M7-06** Three equilibria with f′ = 0 (small multiples, medium priority)

▣ **M7-05** Landscape U(x) paired with rate f(x) (interactive figure, high priority)

▣ **M7-07** Linear estimate against the full decay (plot, medium priority)
  - Drawing cue from R10-04: Draw the unchecked exponential growth curve faintly beside the logistic one, so the two part company as y nears K. Label the ceiling K, and in a margin note give Verhulst’s K for Belgium, 9.4 million.

#### A ceiling of 9,400,000 for Belgium

*R10-04 · margin note · after P2: “Logistic growth, y′ = r y (1 − y/K), has equilibria at…”*

Malthus, Verhulst wrote in 1838, had put forward a law of unchecked growth: a population multiplies by a fixed factor in equal times, doubling for example every twenty-five years. In today’s notation that is y′ = ry, with r = ln 2 / 25 ≈ 0.028 per year. The law stands, Verhulst granted, if one sets aside the growing difficulty of finding food. But he went on: “The virtual increase of the population is therefore limited by the size and the fertility of the country.” The population approaches a steady state. His equation for that is now called logistic, and the steady state is this lesson’s K.

In a communication of 30 November 1844 he called the curve la courbe logistique and never said why. One guess is the army’s logistics of supply, from his post at the Military Academy in Brussels; another is the French logis, a place to live. Using the equation, he predicted that Belgium’s population could not pass 9,400,000. In 1994 it stood at 10,118,000.

Sources: [MacTutor biography of Pierre Verhulst](https://mathshistory.st-andrews.ac.uk/Biographies/Verhulst/)

▣ **M7-08** Where starts end up, and the bisection closing in (plot, medium priority)

### Solve a driven first-order equation with an integrating factor

`de-integrating-factor`

▣ **M7-09** The weighted past: e^(−(t−s)/τ) under the drive (interactive figure, high priority)
  - Drawing cue from R10-05: Mark the halvings of the fading weight band along the age axis, at τ ln 2, 2τ ln 2, 3τ ln 2, with weights ½, ¼, ⅛, so the band shows the same doubling ladder as Newton’s table 12, 24, 48, 96, 192.

▣ **M7-10** Low-pass response: amplitude and phase against ωτ (plot, medium priority)
  - Drawing cue from R10-06: Add a faint rectangular band edge at ωτ = 1 behind the amplitude curve, labelled “what the telephone line needed”, so the gap between the smooth 1/√(1 + ω²τ²) fall and a sharp cut-off is visible. Mark ωτ = 10 at about 0.1.

#### A filter that must have an edge

*R10-06 · margin note · after L4: “For a sinusoid V = sin ωt the same recipe gives a…”*

A long telephone line with amplifiers in it can begin to sing. On 15 July 1915 George Campbell of AT&T filed a patent for a cure. Put a filter in front of each vacuum-tube repeater, one that passes the currents needed for intelligible speech, say between 200 and 2,200 cycles per second, and extinguishes the rest, and the repeaters are never set into “sustained interaction or singing”. Campbell had come to filters in 1910 through his theory of loading coils. The company had a second use for them: many conversations on one pair of wires, without crosstalk.

The lesson’s one-stage filter shows why this took more than a resistor and a capacitor. Its amplitude 1/√(1 + ω²τ²) falls smoothly: a ripple at ωτ = 6.28 is cut to 0.157, and one at ωτ = 10 still passes at about 0.1. Campbell’s patent asks for almost no loss inside the band and almost nothing let through outside it. It gets this from a chain of identical sections, each pairing a coil with a condenser, one element along the line and the other bridged across it, with values calculated in advance from the two edge frequencies.

◇ **New facsimile.** The circuit drawings of Campbell’s Electric wave-filter patent, US 1,227,113, as shown on Google Patents. Caption: Drawings from George Campbell’s patent for an electric wave-filter (US 1,227,113, filed 15 July 1915). Each section pairs a coil and a condenser, one in series with the line and one across it; the sections repeat along the line. ([source](https://patents.google.com/patent/US1227113A/en); rights: Listed on Google Patents as expired; a US patent of this age is in the public domain.)

Sources: [George A. Campbell, Electric wave-filter, US Patent 1,227,113 (filed 15 July 1915)](https://patents.google.com/patent/US1227113A/en) · [National Inventors Hall of Fame: George Ashley Campbell](https://www.invent.org/inductees/george-ashley-campbell)

#### Reading red-hot iron from a clock

*R10-05 · story · after P1: “A thermometer with a lag time of 3 minutes sits in a…”*

**Newton’s oil thermometer stopped at melting tin. To go higher he timed a cooling iron bar in a steady wind: the lesson’s τT′ = T_env − T as an instrument.**

The thermometer Newton trusted most was a vessel of linseed oil. Let the oil fill 10,000 parts in melting snow, and it swells to 10,256 at the heat of the human body, to 10,705 in water just beginning to boil, and to 11,516 in melted tin just beginning to solidify. Call snow 0 and body heat 12, and boiling water comes out at 33, the tin near 72. Beyond melting tin the oil was no use.

For hotter things Newton used a clock. He made a thick bar of iron red-hot and set it in a cold spot with a steady wind across it. On the bar he laid specks of several metals and other substances that melt easily, and noted when each stopped being liquid, until the iron itself had cooled to the heat of the human body.

The wind is the physics. It carried off the air that the iron had warmed and brought cold air in at an even rate, so that equal parts of air were heated in equal times and each took up heat in proportion to the iron’s heat. That is the lesson’s law, τT′ = T_env − T, with the surroundings held fixed. Its solution, in today’s notation T − T_env = (T₀ − T_env)e^(−t/τ), says the excess over the air falls by the same factor in every equal interval, and this is what Newton assumed: excesses in geometrical progression while the times run in arithmetical progression. Equal intervals on the clock then mean equal ratios of heat, and a table of logarithms turns the moment a particle froze into a temperature.

What came out was a ladder of doublings: 12 for body heat, 24 for melting wax, 48 for an alloy of equal parts tin and bismuth at its lowest melting heat, 96 for lead, and 192 for a small coal fire left to burn without bellows. Lead was eight times as hot as the body, the coal fire sixteen times. Where the two methods overlapped, the heats found from the iron stood in the same ratios as the thermometer’s, which bore out his assumption that the oil swells in proportion to heat. That test has two assumptions inside it, the oil’s and the cooling law’s, and their agreement supports them together. If the air is taken as the zero of the scale, each rung of the ladder is one half-life, τ ln 2, of the excess, and the three rungs from 12 to 96 cost three of them.

*At the bench.* Use T − T_env = (T₀ − T_env)e^(−t/τ) to show that a ratio of 8 between two excesses takes τ ln 8 = 2.08τ, which is three halvings of τ ln 2. Then find the ratio reached after 4.6τ, the lesson’s 1 % mark.

*What is disputed.* The account of the method comes from a nineteenth-century summary of Newton’s 1701 paper, and it speaks of excesses above the temperature of the air. How the air’s own heat entered the table’s numbers is not set out there, so the equal-halvings reading of the ladder holds only if the air stood near zero on his scale.

◇ **New facsimile.** The opening page of Newton’s Scala graduum Caloris in Philosophical Transactions, vol. 22 (1701), pp. 824–829, with its table of heats. Caption: Newton’s Scala graduum Caloris, printed in Philosophical Transactions in 1701. The table pairs arithmetical degrees of heat with geometrical ones, 12, 24, 48 and onward; look for the doubling in the second column. ([source](https://archive.org/details/philtrans07084697); rights: Public Domain Mark 1.0, as stated on the Internet Archive page.)

Sources: [Newton, Scala graduum Caloris, Philosophical Transactions 22 (1701), Internet Archive](https://archive.org/details/philtrans07084697) · [David Brewster, Memoirs of the Life, Writings, and Discoveries of Sir Isaac Newton, vol. 2 (1855), ch. XXV, The Newton Project](https://www.newtonproject.ox.ac.uk/view/texts/normalized/OTHE00086)

▣ **M7-11** Colour-matched recipe for y′ + 2ty = 2t (annotated illustration, low priority)

### Know when a model has exactly one solution

`de-uniqueness`

▣ **M7-13** Lipschitz as a cone: chords from the origin (annotated illustration, high priority)
  - Drawing cue from R10-07: Beside the cone of allowed chord slopes ±L, add a second, narrower picture labelled with the 1844 condition, a bounded derivative ∂f/∂y, and note that it is the stronger demand. For 2√y mark the chord slopes 2, 20, 200 and 2000 climbing out of both.

#### What Cauchy’s lectures assumed, and what Lipschitz let go

*R10-07 · story · after L3: “What goes wrong is visible in the slope field. For uniqueness the…”*

**Cauchy’s lectures proved existence by walking Euler’s polygons and asked for a bounded derivative. Lipschitz’s chord bound, the weaker condition this lesson tests at y = 0, came later.**

In 1810 Augustin-Louis Cauchy, then an engineer, was sent to Cherbourg to work on the port Napoleon meant to use against England. He took two books with him, Laplace’s Mécanique céleste and Lagrange’s Théorie des fonctions, by authors who had visited his family’s house in Paris when he was a boy, Lagrange taking an interest in his schooling. He wrote home: “I get up at four o’clock each morning and I am busy from then on.” He went on to write the Cours d’analyse (1821), for students at the École Polytechnique, and 789 papers.

His lectures reached print in 1844, in a course of integral calculus by the abbé Moigno. Lessons 26 and 27 prove that a solution of dy = f(x, y)dx exists, using Euler’s polygons, and they ask that ∂f/∂y be continuous and bounded. Uniqueness gets a brief mention. The reason a bounded derivative should give it takes two lines in today’s language. Two solutions start together. The gap g between them changes at the rate f(x, y₁) − f(x, y₂), at most L|g| in size if |∂f/∂y| never exceeds L, so a gap that begins at zero can grow only as e^(Lx) times zero.

Rudolf Lipschitz, using Euler’s method again, cited neither Cauchy nor Moigno. His proof of existence and uniqueness put the condition on chords instead of on a derivative: |f(x, y₁) − f(x, y₂)| ≤ L|y₁ − y₂|. He remarked that uniqueness might fail without the condition, and gave no example. Lindelöf’s first paper, in 1890, dealt with existence of solutions, and Picard at the Sorbonne used successive approximations, which is where the lesson’s Picard–Lindelöf name comes from.

The lesson supplies the example in one line. For f = 2√|y| the chord from y = 0 has slope 2/√y, which is 2, 20, 200 and 2000 as y shrinks, so no L exists, and y = 0 and y = t² both start at 0.

*At the bench.* The derivative of 2√y is 1/√y, which stays below 100 only for y above 10⁻⁴, so no bound holds down to 0. Now ask the chord version: which L do you need between y = 0 and y = 10⁻⁶, and what does that say about your answer?

*What is disputed.* The proof printed in 1844 is Moigno’s book of Cauchy’s lectures, not Cauchy’s own text, so how much of its wording is his is uncertain. One historian of the theorem conjectures that Cauchy knew an existence and uniqueness theorem as early as 1820.

◇ **New portrait.** Portrait of Augustin-Louis Cauchy, from the MacTutor biography page. Caption: Augustin-Louis Cauchy (1789–1857). His integral-calculus lectures proved that solutions of dy = f(x, y)dx exist by walking Euler’s polygons; Lipschitz later replaced the bounded derivative the course asked for with a bound on chords. ([source](https://mathshistory.st-andrews.ac.uk/Biographies/Cauchy/); rights: Not stated on the page text; use an image that MacTutor or Wikimedia Commons marks as public domain.)

Sources: [MacTutor biography of Augustin-Louis Cauchy](https://mathshistory.st-andrews.ac.uk/Biographies/Cauchy/) · [Review of the history of the existence and uniqueness theorem, in a 2025 arXiv paper on the Picard–Lindelöf argument](https://arxiv.org/html/2512.24283) · [MacTutor biography of Rudolf Lipschitz](https://mathshistory.st-andrews.ac.uk/Biographies/Lipschitz/) · [MacTutor biography of Ernst Lindelöf](https://mathshistory.st-andrews.ac.uk/Biographies/Lindelof/) · [MacTutor biography of Émile Picard](https://mathshistory.st-andrews.ac.uk/Biographies/Picard_Emile/)

▣ **M7-12** Empty at noon: what was in the bucket at 11:00? (two-state predict/reveal, medium priority)
  - Drawing cue from R10-08: Add a third small panel beside the bucket’s fan of curves: the dome’s fan r = (t − T)⁴/144 leaving 0 at T = 1, 2 and 3, so the many pasts of the empty bucket and the many futures of the resting mass read as the same picture.

▣ **X-32** Torricelli's 1643 efflux tank and Norton's dome profile (annotated illustration, low priority)
  - Caption from R10-08: Norton’s dome, drawn from his profile h = (2/3g) r^(3/2) below the apex. A mass at rest at r = 0 may stay or, at any chosen time T, move off along r = (t − T)⁴/144; compare the right half with Torricelli’s tank, whose jet speed is also a square root.

#### A dome that lets the mass slide off at any moment

*R10-08 · margin note · after P2: “Where the condition fails, a model may still have unique solutions, but…”*

A mass sits at the top of a frictionless dome and nothing disturbs it. John Norton, of the Department of History and Philosophy of Science at the University of Pittsburgh, showed in a web page of 2005 that Newton’s second law lets it stay there for ever or move off at any moment, in any direction, with no cause. Give the dome a profile that falls h = (2/3g) r^(3/2) below the apex at surface distance r. The pull along the surface is then r^(1/2), so d²r/dt² = r^(1/2). One solution is r = 0. Another, for any T, is r = (t − T)⁴/144 for t ≥ T and 0 before it: differentiating twice gives (t − T)²/12, the square root of r.

It is the lesson’s square-root right side again, and it fails the same test at zero. To make the motion less strange, Norton sends a ball up the dome with just enough speed to stop at the apex and runs the film backward. He warns that this only makes it plausible; the equations are the proof.

*What is disputed.* Norton notes that many other profiles behave this way, though not all, and that the spontaneous motion needs a dome of the right shape: a hemispherical dome does not allow it.

Sources: [John D. Norton, The Dome (University of Pittsburgh, 2005)](https://sites.pitt.edu/~jdnorton/Goodies/Dome/)

▣ **M7-14** Euler running toward t = 2 (plot, medium priority)
  - Drawing cue from R10-07: Label the asymptote at t = 2 “a local guarantee only”: y′ = y² is Lipschitz near every point, yet its solution from 0.5 stops existing, so uniqueness and existence for all time are separate questions.

▣ **M7-15** Two leaks side by side (comparison, low priority)

### Compare Euler, midpoint and Runge–Kutta, and see when a step is too big

`de-euler-rk4`

▣ **M7-16** Anatomy of one step: k1, k2, k3, k4 (annotated illustration, medium priority)
  - Drawing cue from R10-09: Colour k₂ and k₃ alike and k₁ and k₄ alike, and show the two means p and q as marked points on the step, with the final slope drawn a third of the way from p toward q, as in Runge’s arrangement of the same rule.

#### A footnote that credits someone else

*R10-09 · story · after L1: “Following the slope field with steps of length h gives Euler’s method,…”*

**Carl Runge’s 1912 book prints the four-slope rule in his own arrangement and sends the reader to Kutta. He had spent eighteen years as a mathematician among physicists.**

In his book Graphical Methods (1912), Carl Runge describes how to find the change k of y over a step h by working out four numbers, k₁, k₂, k₃ and k₄, in succession. Then comes the arithmetic that fixes the weights. Form the means of the two middle values and of the first and last, call them p and q, and the step is p + ⅓(q − p). Multiplied out, that is (k₁ + 2k₂ + 2k₃ + k₄)/6, the 1, 2, 2, 1 of this lesson. A footnote sends the reader to W. Kutta, in volume 46 of the Zeitschrift für Mathematik und Physik, page 443.

Written this way, the rule shows what it is. When f depends on x alone, k₂ and k₃ are equal and the sum reads (k₁ + 4k₂ + k₄)/6, which is Simpson’s rule for an area. Runge’s four slopes are Simpson’s weights with the middle slope measured twice, once by following the first slope and once by following the second.

The rule was put together in stages. Runge’s paper of 1895 started the family. Karl Heun completed the order-3 methods in 1900 and pointed toward order 4. Kutta, in the Munich thesis he took his doctorate with in 1900 and printed in 1901, gave a complete classification of the methods of order 4.

Runge was not the obvious author of such a book. Born in Bremen in 1856, he grew up partly in Havana with English as the language of the house, and studied in Munich, where he and Max Planck became friends for life, and then in Berlin under Weierstrass and Kummer. His doctorate of 1880 was on differential geometry. In 1886 he took a chair at the Technische Hochschule in Hannover and stayed eighteen years, most of them measuring and ordering the wavelengths of spectral lines, first with Heinrich Kayser and then with Friedrich Paschen. Many mathematicians thought him a traitor to mathematics for it, and physicists took him for a mathematician. In 1904 Felix Klein persuaded Göttingen to offer him a chair of applied mathematics, and Paschen later wrote that Runge “was the pioneer in introducing this kind of mathematics into Germany”.

*At the bench.* Run one step of the lesson’s RK4 on y′ = −y from y = 1 with h = 1. The slopes are k₁ = −1, k₂ = −0.5, k₃ = −0.75, k₄ = −0.25, so p = q = −0.625 and y becomes 0.375. Compare with e⁻¹ = 0.368.

◇ **New portrait.** Portrait of Carl Runge from the MacTutor biography page. Caption: Carl Runge (1856–1927), professor of applied mathematics at Göttingen from 1904. His 1912 book writes the four-slope rule as two means and a third of a step, and credits it in a footnote to Kutta. ([source](https://mathshistory.st-andrews.ac.uk/Biographies/Runge/); rights: Not stated on the page text; use an image that MacTutor or Wikimedia Commons marks as public domain.)

Sources: [Carl Runge, Graphical Methods (Columbia University Press, 1912), pp. 132–134](https://archive.org/stream/graphicalmethods00runguoft/graphicalmethods00runguoft_djvu.txt) · [MacTutor biography of Carl Runge](https://mathshistory.st-andrews.ac.uk/Biographies/Runge/) · [MacTutor biography of Wilhelm Kutta](https://mathshistory.st-andrews.ac.uk/Biographies/Kutta/) · [John C. Butcher, Runge-Kutta methods, Scholarpedia (2007)](http://www.scholarpedia.org/article/Runge-Kutta_methods)

▣ **M7-19** Three step sizes on y′ = −50y (two-state predict/reveal, low priority)
  - Drawing cue from R10-10: Add a fourth panel with backward Euler on y′ = −50y at h = 0.05: dots at 1, 0.286, 0.082 and 0.023, decaying smoothly above the true curve, next to the exploding forward-Euler panel.

▣ **M7-17** Error against step: slopes 1, 2 and 4 on log-log axes (plot, medium priority)
  - Drawing cue from R10-09: Label the RK4 line “four slopes per step, order 4: Kutta 1901, set out in Runge’s 1912 book”, so the 32 against 4096 evaluations reads as the payoff of that classification.

▣ **M7-18** Where |R(z)| crosses 1 (interactive figure, high priority)
  - Drawing cue from R10-10: Add the factor of backward Euler, 1/(1 + z), to the R(z) plot. It starts at 1 and falls toward 0, never reaching the ±1 lines, so the shaded stable band covers the whole axis. Mark z = 2.5, where Euler gives −1.5 and backward Euler 0.286.

#### The method dismissed for being less accurate

*R10-10 · margin note · after P2: “The program scans z upward until |R(z)| reaches 1. For Euler and…”*

In March 1952 the Proceedings of the National Academy of Sciences printed “Integration of Stiff Equations” by C. F. Curtiss and J. O. Hirschfelder, where backward differentiation formulas appear to be used first. The first of the family is this lesson’s backward Euler, y_new = y + h f(y_new). A decade later Peter Henrici’s textbook set such methods aside as less accurate than the matching Adams–Moulton formula. For equations that are not stiff, that is a fair point.

Take the predict section’s y′ = −50y with h = 0.05 s, so λh = 2.5. Forward Euler multiplies y by 1 − 2.5 = −1.5 at every step, and the numbers grow. Backward Euler solves y_new = y − λh y_new for y_new, which is y/(1 + λh) = y/3.5, a factor of 0.286. The true factor is e^(−2.5) = 0.082, so the accuracy is poor, but the numbers shrink, and they do for every h. The whole family up to order 6 keeps that property along the negative real axis, which lets it take large steps when a fast decay hides inside a slow problem.

Sources: [Bill Gear, Backward differentiation formulas, Scholarpedia (2007), citing Curtiss & Hirschfelder (1952) and Henrici (1962)](http://www.scholarpedia.org/article/Backward_differentiation_formulas)

## Second-order differential equations

### Solve a second-order linear equation with the characteristic equation

`de-char-eq`

▣ **M8-04** The cart in oil: setup with signs (annotated illustration, low priority)

▣ **M8-01** Eigen-directions in the (x, v) plane (interactive figure, high priority)
  - Drawing cue from R10-12: Under the two eigen-direction lines, show the determinant of the columns (1, r₁) and (1, r₂), which is r₂ − r₁. Add a note that it is the lesson’s Wronskian, so the learner sees the determinant shrink as the two lines swing together at a repeated root.

▣ **M8-03** The characteristic polynomial as a curve in r (interactive figure, medium priority)
  - Drawing cue from R10-11: Label the curve p(r) as “Euler’s polynomial, 1739”, and add a line showing that e^(rt) put into the equation leaves p(r)e^(rt). The roots are then literally the places where the exponential is allowed to be a solution.

#### A letter to Basel, and a double root that left a straight line

*R10-11 · story · after P1: “Putting x = e^(rt) into x″ + bx′ + kx = 0…”*

**In 1739 Euler told his old teacher how to turn a linear equation into a polynomial. The repeated-root case, where the method seems to fail, reduces to u″ = 0.**

On 15 September 1739 Leonhard Euler wrote to Johann Bernoulli about linear differential equations with constant coefficients, of any order. The letter went to Basel, where Euler had once asked the very busy professor for private lessons and been refused flatly. Bernoulli had advised him instead to work through harder books alone and to come on Sunday afternoons with whatever he could not follow, as Euler recalled in his autobiographical notes. Now Euler was in St Petersburg, and he had an answer to the question this lesson’s cart asks outright: what function has a second derivative, a first derivative and a value that cancel at every instant?

His answer was to try e^(λx). Each derivative multiplies the exponential by λ, so the equation collapses to a polynomial in λ of the same degree as the equation, and every root of the polynomial hands over a solution. He worked the idea into a short treatise in 1742, and it was printed in 1743 in volume 7 of the Miscellanea Berolinensia (E62 in the Eneström catalogue).

The difficulty came when two roots coincided, because the method then supplied one exponential where the equation needed two. In the 1743 treatise, as later authors set it out, Euler removed the exponential by writing the unknown as e^(ax) times a new function u(x). In this lesson’s notation, put x = e^(−2t)u(t) into x″ + 4x′ + 4x = 0. Then x′ = e^(−2t)(u′ − 2u) and x″ = e^(−2t)(u″ − 4u′ + 4u), and when the three terms are added the u′ terms and the u terms each cancel, leaving e^(−2t)u″ = 0. A function with zero second derivative is a straight line, so u = A + Bt.

The factor t is therefore no trick pulled from a hat. It is what remains of a double root once the exponential has been divided out. A triple root leaves u‴ = 0, whose solutions are quadratics. Euler’s theorem for the general case says that a root repeated m times multiplies its exponential by an arbitrary polynomial of degree m − 1, so the pieces carry exactly as many constants as the order of the equation. For the cart, that is two constants for the two numbers x(0) and x′(0).

*At the bench.* Put x = e^(−2t)u(t) into x″ + 4x′ + 4x = 0 and watch everything collapse to u″ = 0. Then fit x(0) = 1 and x′(0) = 0 to u = A + Bt and compare with the lesson’s (1 + 2t)e^(−2t).

Sources: [Euler Archive, E62: De integratione aequationum differentialium altiorum graduum (record)](https://scholarlycommons.pacific.edu/euler-works/62/) · [MacTutor: 15th September (Euler to Johann Bernoulli, 1739)](https://mathshistory.st-andrews.ac.uk/Miscellaneous/messages/09-15/) · [MacTutor biography of Leonhard Euler](https://mathshistory.st-andrews.ac.uk/Biographies/Euler/) · [Hairer and Wanner, Analysis by its History (Springer, 2008), section II.8](https://archive.org/stream/X98QJX98HXQ98HXHXSQ7H/Wanner%20G.%2C%20Hairer%20E.%20Analysis%20by%20its%20history%20%28Springer%2C%202008%29%28ISBN%200387770313%29%28O%29%28390s%29_MCet__djvu.txt)

#### A lieutenant’s determinants, named after he was gone

*R10-12 · margin note · after P2: “The start has two numbers, x(0) and x′(0), which are the two…”*

The determinant r₂ − r₁ that decides whether this lesson’s start can be fitted is a Wronskian, and the man it is named for died nearly thirty years before the name existed. Josef Hoëné served as a second lieutenant of artillery in the Kościuszko Uprising of 1794, was captured, and was made to serve in the Russian army until 1797. By about 1810 he was living in Paris under the surname Wronski. He found fault with Lagrange’s treatment of infinite series and put forward a “universal series” of his own, whose coefficients are determinants.

His claims were grand and his temper short, and for many years his work was dismissed. In 1882 Thomas Muir named those determinants Wronskians. In this lesson’s equations the determinant is nonzero while the two exponentials differ and vanishes exactly when the roots merge.

Sources: [MacTutor biography of Józef Hoëné Wroński](https://mathshistory.st-andrews.ac.uk/Biographies/Wronski/)

▣ **M8-02** Two roots merging into t e^(rt) (interactive figure, high priority)
  - Drawing cue from R10-11: Add a second panel for the double root −2 that shows x = e^(−2t)u(t) with u″ = 0 drawn as a straight line A + Bt, beside the merging-roots difference quotient. The two readings of the same factor t then sit side by side.

### Classify damping: overdamped, critical and underdamped

`de-damping`

▣ **X-22** Cutaway schematic of an automotive shock absorber / hydraulic door closer (real-world photo or schematic, medium priority)
  - Drawing cue from R10-14: Beside the shock-absorber schematic, add a small suspended-coil galvanometer with the suspension wire labelled as the spring term and whatever resists the swing labelled as the damper term. The same labels then read on the door, the shock and the instrument.

#### One hanging mirror, two jobs

*R10-14 · margin note · after L1: “A door closer, a car shock absorber and a galvanometer needle are…”*

Thomson’s mirror galvanometer, patented in 1858 after Poggendorff had first developed the idea in 1826, hung small permanent magnets by a silk thread inside a coil, with a mirror that swung a spot of light across a far scale. It could read the faint signals that crept out of the far end of an Atlantic cable. In 1882 Jacques-Arsène d’Arsonval and Marcel Deprez reversed the arrangement: a fixed permanent magnet, and a light coil hung on fine wires between its poles, with the mirror on the coil. Its deflection followed the current linearly, which a moving-iron instrument’s does not, and it was free of that type’s errors from the Earth’s field.

A coil that twists against its wire and swings back is this lesson’s oscillator in rotation. To read a steady current you want that swing to die at once. Albert Campbell wanted it to live. His vibration galvanometer, dated 1912 in one history, had a suspension whose length could be adjusted until the mirror resonated with an alternating current, so that a high Q magnified a voltage too weak to see otherwise.

Sources: [Trevor L. Cass, A Short History of the Galvanometer (Museum of Technology)](https://www.museumoftechnology.org.uk/stories/galvos.php)

▣ **M8-05** Root locus as damping grows (interactive figure, high priority)

▣ **M8-06** Settling time against damping, and the band (interactive figure, medium priority)

▣ **M8-09** Door at three damper settings: setup then reveal (two-state predict/reveal, low priority)

▣ **M8-08** Peaks above 5% for chosen Q (interactive figure, medium priority)
  - Drawing cue from R10-13: Add a log-scale strip of real Q values under the peak-count readout: golf ball 8–9, concert hall 250–350, quartz crystal about 2 × 10⁶. Place the figure’s four chosen Q values (1, 2, 5, 20) at the bottom so the learner sees where the lesson sits among them.

#### Q was all he had left

*R10-13 · story · after P1: “How many visible oscillations does an underdamped system make? Each period the…”*

**The ringing count Q = ω₀/(2γ) began as a telephone engineer’s ratio for coils, named for want of a better letter. A bouncing ball has one too.**

Through the 1910s, telephone engineers graded their coils with a number that shrank as the coil improved: the ratio of effective resistance to reactance, called d. A good coil had a d with zeros after the decimal point, and Estill Green, writing for Bell Laboratories in 1955, observed that it was strictly a figure of demerit.

Kenneth Johnson, in the engineering department of Western Electric, saw by 1914 that the reciprocal was handier. Reactance over resistance came out as a whole number, and for a while he called it Km. In 1920, while putting George Campbell’s wave filter to practical use, he first wrote it as Q. It stood for nothing. Green reports that, since “the other letters of the alphabet had already been pre-empted for other purposes, Q was all he had left”. It seems first to have reached print in one of Johnson’s patents, and his textbook called it the coil dissipation constant. V. E. Legg later supplied “quality factor”.

Johnson meant the symbol only for the ratio of reactance to resistance, and, Green writes, was somewhat disturbed when others stretched it. They stretched it because, for a coil in series with a capacitor, it is this lesson’s number: the damping rate is γ = R/(2L), so ω₀L/R is exactly ω₀/(2γ). By 1955 Green could list a resonant circuit, a spectral line, a mechanical vibrator and a bouncing ball.

The ball is the plainest test of what Q counts. Measure the heights of successive rebounds and you have its Q: about 8 or 9 for a golf ball. Green puts moderate-sized halls at 250 to 350 and a precision crystal at two million, and he adds that a golf ball with a crystal’s Q would still be rebounding to half its original height after 440,000 bounces.

*At the bench.* The lesson says the energy falls by a factor e in Q radians of oscillation. For Q = 2 × 10⁶, find the radians until the energy halves (Q ln 2), convert to half-cycles of π radians each, and compare with Green’s 440,000 bounces.

Sources: [Estill I. Green, The Story of Q, American Scientist 43 (October 1955), Bell Telephone System monograph](https://archive.org/stream/Q00012/Q00012_djvu.txt)

▣ **M8-07** Reading a ringing trace (annotated illustration, medium priority)
  - Drawing cue from R10-13: Mark the torsion pendulum’s Q = 6.703 on the same strip and note that it lies just below a golf ball’s 8 or 9, so a few swings of the pendulum are of the same kind as a few bounces of a ball.

### Solve oscillations with complex exponentials

`de-complex-exp`

▣ **M8-14** x, x′ and x″ as turned arrows (small multiples, low priority)
  - Drawing cue from R10-16: Show the quarter-turn panel with an explicit “× i = turn through 90°” arrow between the x and x′ panels, in the form Argand gave it.

▣ **M8-12** The oscillator state turning on a circle (animation, medium priority)

▣ **M8-10** One turning arrow and its shadow, with the a − ib sign (interactive figure, high priority)
  - Drawing cue from R10-16: Add a small caption under the arrow Ĉ = 3 − 4i: “drawn as an arrow by Wessel (1797) and by Argand (1806)”. Keep it away from the a − ib labels so the sign convention stays the lesson’s own.

#### An unsigned essay, and a plea to its author

*R10-16 · margin note · after P1: “A sinusoid a cos ωt + b sin ωt is the horizontal…”*

Complex numbers were drawn as arrows twice before anyone looked. Caspar Wessel, a Norwegian-born surveyor on the Danish triangulation, developed the plane picture from geometric problems, and it appears already in a surveying report of 1787. On 10 March 1797 his only mathematical paper was put before the Royal Danish Academy, which had never before accepted one from a non-member, and in 1799 it was printed in Danish. Mathematicians noticed it in 1895.

In 1806 a man called Argand, who began from algebra and looked for a picture, left an essay with Legendre in Paris, in which i is a rotation through 90°. It bore neither name nor address. Legendre was sceptical, then read it and saw its quality, and passed word of it to François Français. In 1813 Français’s brother Jacques, who had found the essay among François’s papers, published its ideas and asked the unknown author to come forward. He did, and the picture took his name.

Sources: [MacTutor biography of Caspar Wessel](https://mathshistory.st-andrews.ac.uk/Biographies/Wessel/) · [MacTutor biography of Jean-Robert Argand](https://mathshistory.st-andrews.ac.uk/Biographies/Argand/)

▣ **M8-15** Three equal arrows 120° apart (static diagram, low priority)
  - Drawing cue from R10-15: Relabel the three arrows 120° apart as the three phases of a power system, and note that they sum to zero. Steinmetz’s patents included changing two-phase power into three-phase.

▣ **M8-11** atan versus atan2 for −7 − 24i (comparison, medium priority)

#### The engineer who let j mean a quarter of a period

*R10-15 · story · after P1: “For a sinusoid Re(Ĉe^(iωt)) each derivative multiplies Ĉ by iω: x′ corresponds…”*

**A mathematics student who fled Breslau became the engineer whose book turned alternating-current circuits into complex arithmetic. The step he used is this lesson’s: a derivative becomes a quarter turn.**

In the preface to the first edition of his book on alternating currents, Charles Proteus Steinmetz promised readers that he would use only common algebra and trigonometry and practically exclude calculus. In the same preface he admitted that much of the book rested on complex imaginary quantities, “the method which I found most useful in dealing with” alternating-current phenomena. Those two statements describe one idea.

Sections 26 to 29 of the 1900 edition show how. A sine wave is drawn as an arrow with horizontal and vertical parts a and b and written a + jb, where at first j is an otherwise meaningless letter that marks the vertical part. Then Steinmetz gives it a meaning: multiplying by j rotates the wave through a quarter of a period. Two quarter turns reverse the wave, so j² = −1. A coil answers a changing current with a back-voltage of its own. Its size is the current times the reactance x = 2πNL, which is ωL in this lesson’s terms; it runs a quarter period behind the current; and he writes it jxI. No derivative appears anywhere. That is the step x′ ↔ iωĈ: differentiating, turning a quarter and scaling by ω are one multiplication. His j retards a wave where this lesson’s i advances it.

The author had reached this by an odd road. Born Karl August Rudolf Steinmetz in Breslau in 1865, he spent five years at the university there, became an ardent socialist and was under police surveillance by 1887. He fled to Zurich in 1888, shortly before finishing a doctorate in mathematics, reached the United States in 1889 and found work as a draftsman for the motor maker Rudolf Eickemeyer. By 1892 two long papers on the law of magnetic hysteresis had made his name, and in 1893 the new General Electric Company bought Eickemeyer’s patents and Steinmetz with them. That year he presented the complex-number method to the International Electrical Congress in Chicago; the book, written with Ernst J. Berg, is an expansion of that paper. He took the name Charles Proteus on becoming a citizen in 1894.

One biographer judges that the book played a decisive part in the argument then raging between alternating and direct current. Steinmetz stayed at General Electric as a consulting engineer for the rest of his life, with 195 patents, among them the transformation of two-phase power into three-phase.

*At the bench.* Take the lesson’s arrow Ĉ = 3 − 4i at ω = 2. Multiply by iω, then again by iω, and check the figure: x′ should have length 10 and x″ length 20, a quarter turn and a half turn from x.

Sources: [C. P. Steinmetz (with E. J. Berg), Theory and Calculation of Alternating Current Phenomena, third edition (1900), prefaces and sections 26–29](https://archive.org/stream/theorycalculatio00steiuoft/theorycalculatio00steiuoft_djvu.txt) · [Complete Dictionary of Scientific Biography: Steinmetz, Charles Proteus](https://www.encyclopedia.com/people/science-and-technology/electrical-engineering-biographies/charles-steinmetz) · [National Inventors Hall of Fame: Charles Proteus Steinmetz](https://www.invent.org/inductees/charles-proteus-steinmetz)

▣ **M8-13** p(iω) traced as the drive frequency sweeps (interactive figure, medium priority)
  - Drawing cue from R10-15: Add a one-line margin on the trace of p(iω): the whole differential operator has become a single complex number at each ω, which is what Steinmetz’s multiplication by j made possible for circuits. Keep the real and imaginary labels already planned.

### Solve a forced oscillator: transient plus steady state

`de-forced`

▣ **M9-01** The denominator as an arrow: amplitude is 1/length, lag is its angle (interactive figure, high priority)

▣ **M9-03** Particular + free: the start picks one point on the plane (interactive figure, medium priority)
  - Drawing cue from R10-17: Add a second mode in which the start point is not fixed: let the free-motion constants (a, b) drift as the force acts, so the learner sees the point on the phase plane being pushed around. The ellipse and the spiral onto it are then the two halves of the same motion.

#### Letting the constants of the free motion drift

*R10-17 · story · after L3: “The steady motion cannot match an arbitrary start, so the general solution…”*

**Lagrange’s recipe for a forced linear equation lets the free solution’s two constants change in time. It handles any force, and its kernel is the impulse response.**

“One will not find figures in this work,” Lagrange wrote in the preface to his Mécanique analytique, which was printed in Paris in 1788 after he wrote it in Berlin. His methods, he said, needed “neither constructions, nor geometrical or mechanical arguments, but only algebraic operations”.

He had begun as Giuseppe Lodovico Lagrangia of Turin, eldest of eleven children and one of only two to reach adulthood, in a family whose money his father had lost in speculation. He later said that had he been rich he would probably not have given himself to mathematics. Weeks after Euler wrote to praise his work on maxima and minima, Lagrange was appointed professor at the Royal Artillery School in Turin, at nineteen. At thirty he took Euler’s place as head of mathematics at the Berlin Academy, and in 1787 he moved to Paris.

The problem this lesson meets is how to add a force to a motion that can already be solved. The method called variation of constants, usually cited to Lagrange in 1775 and 1788, begins with the free motion and its two constants, then lets the constants change with time. In today’s notation, for x″ + ω₀²x = f(t), write x = a(t) cos ω₀t + b(t) sin ω₀t. Require that the velocity keep its free form, a′ cos ω₀t + b′ sin ω₀t = 0. The equation then asks only that −ω₀a′ sin ω₀t + ω₀b′ cos ω₀t = f. The determinant of this pair is the Wronskian of the two free solutions, and solving gives a′ = −f sin ω₀t/ω₀ and b′ = f cos ω₀t/ω₀. Integrating, x(t) = (1/ω₀) ∫₀ᵗ f(s) sin ω₀(t − s) ds.

Read it in the lesson’s phase plane: the pair (a, b) names which free motion the system is on, and the force moves that point. A push at time s adds a free motion that starts at s, scaled by f(s) ds. The kernel sin ω₀(t − s)/ω₀ is the response to a unit kick, the impulse response of a later lesson in this chapter. Run the same steps with the damped free solutions and the kernel becomes a decaying sine, and the formula is valid for any force f(t), not only a cosine.

*At the bench.* Check the formula on x″ + 4x = 1 from rest (ω₀ = 2, f = 1). The integral gives x = (1 − cos 2t)/4. Differentiate twice, add 4x, and confirm you recover 1 with x(0) = x′(0) = 0.

*What is disputed.* Euler’s biography also lists a method of variation of constants among his work on differential equations, so credit for the method is often shared between them.

Sources: [MacTutor biography of Joseph-Louis Lagrange](https://mathshistory.st-andrews.ac.uk/Biographies/Lagrange/) · [Hairer and Wanner, Analysis by its History (Springer, 2008), section II.8](https://archive.org/stream/X98QJX98HXQ98HXHXSQ7H/Wanner%20G.%2C%20Hairer%20E.%20Analysis%20by%20its%20history%20%28Springer%2C%202008%29%28ISBN%200387770313%29%28O%29%28390s%29_MCet__djvu.txt) · [MacTutor biography of Leonhard Euler](https://mathshistory.st-andrews.ac.uk/Biographies/Euler/)

#### A cone that works best above its own note

*R10-18 · margin note · after P1: “A loudspeaker cone is driven by an alternating current at 440 Hz.…”*

Before Rice and Kellogg published, it was widely believed that a loudspeaker had to rely on resonance to be loud enough, because amplifiers had so little power. At General Electric’s research laboratory C. W. Rice and E. W. Kellogg began by building a laboratory amplifier strong enough to let them do without it. They then found that a moving-coil cone gives a flat response when driven above its fundamental resonance, where the mass of the diaphragm dominates.

This lesson’s algebra says why. Well above ω₀ the denominator ω₀² − ω² + 2iγω is close to −ω², so Ĉ ≈ −F/ω²: the cone moves opposite to the drive, with a lag near 180°, and its acceleration, −ω² times its displacement, has amplitude close to F at any frequency. A steady force gives a steady acceleration. The design reached the public in 1926, sold with its own power supply and amplifier as the Radiola Model 104 for \$250.

Sources: [Acoustics Research Centre, A brief history of electroacoustics, part 5: moving coil loudspeakers of lasting impact](https://acousticsresearchcentre.no/a-brief-history-of-electroacoustics-pt-5-moving-coil-loudspeakers-of-lasting-impact-2/)

▣ **M9-04** Cone motion: start-up mixture, then one frequency (two-state predict/reveal, low priority)
  - Drawing cue from R10-18: Add to the reveal state a note that a cone of this kind is designed to be driven well above its resonance, so the steady one-frequency motion it settles to is the regime Rice and Kellogg chose on purpose.

▣ **M9-02** Lag against ω: arctangent jumps, atan2 does not (plot, medium priority)
  - Drawing cue from R10-18: Shade the region ω &gt; ω₀ on the lag curve, where the lag approaches 180°, and label it with the working range of a cone loudspeaker. Mention that the displacement there falls like 1/ω² while the acceleration stays level.

### Read resonance from the amplitude and phase curves

`de-resonance`

▣ **M9-06** Mark ω_r, ω_d and ω₀ and zoom on the gap (annotated illustration, medium priority)
  - Drawing cue from R10-20: Add a Lodge preset to the peak-region inset with a Q of about 2 (the spark’s one or two waves) beside a Q of 50. The wide, low peak against the narrow tall one shows why a prolonged ring was needed before tuning could pick one station.

▣ **M9-05** From beating to linear growth as ω approaches ω₀ (interactive figure, high priority)
  - Drawing cue from R10-19: Add a third trace beside the beating and the linear growth F t/(2ω₀): an oscillation with γ below zero, whose envelope grows like e^(|γ|t) with no drive at all. Label it “self-excited” and note that the frequency ratio, not the growth, is what separates it from resonance.

#### The twist came at 0.23 hertz

*R10-19 · story · after L4: “With no damping at all there is no steady state at ω…”*

**Textbooks long taught the Tacoma Narrows collapse as resonance with the wind. The frequencies on record, read through this lesson’s resonance curve, do not fit that account.**

Around ten o’clock on the morning of 7 November 1940, the deck of the Tacoma Narrows Bridge stopped heaving and began to twist. Earlier it had moved up and down at 0.60 to 0.63 Hz. Now the motion switched abruptly to a torsional oscillation at 0.23 Hz, and the deck tilted by as much as 45 degrees before the span fell at eleven. The bridge, which had opened on 1 July, was the third longest suspension span anywhere.

A tidy explanation took hold in textbooks. One undergraduate fluid mechanics text says that “wind-excited vortex shedding caused resonance with the natural torsional oscillations of the bridge”, and the texts of Den Hartog (1985) and of Serway and Jewett (2018) are cited for similar statements.

This lesson supplies a test. A resonance is a peak of width about 2γ around ω₀, so a push has to arrive near the natural frequency. In 1982 Robert Scanlan argued that the bridge’s twisting did not match a naturally shed vortex street. In 1991 he and K. Yusuf Billah, in an American Journal of Physics article titled “Resonance, Tacoma Narrows bridge failure, and undergraduate physics textbooks”, showed that the vortex-shedding frequency, about 1 Hz, was far from the twist at 0.23 Hz. The ratio is 4.3. On the lesson’s curve a lightly damped oscillator driven at 4.3 times its natural frequency responds with about 1/(4.3² − 1), roughly an eighteenth, of its static displacement: the far flank of the curve, nowhere near the peak.

What they found instead was self-excitation. As the deck twists it shapes the flow around it, and the flow does net work on the deck. In this lesson’s equation that is a damping rate γ below zero, which puts the roots −γ ± iω_d in the right half-plane, so the oscillation grows with nobody pushing at ω₀. Larsen’s analysis of the deck section, published in 2000, put the critical wind speed for that switch at about four times the product of the oscillation frequency and the deck width, and the wind in 1940 at about eight times it. Vortex shedding was not irrelevant: Billah and Scanlan affirmed it as an essential ingredient.

*At the bench.* Take ω₀ = 2π × 0.23 rad/s and drive at 2π × 1 rad/s. With γ small, |Ĉ| ≈ F/(ω² − ω₀²), against the static F/ω₀². Compare with the Q = 50 peak of 50 times static: the off-peak response comes out about 900 times smaller.

*What is disputed.* The cause is still discussed. Nonlinear structural models by Berchio and Gazzola and by Arioli and Gazzola transfer energy from large vertical motion into twist above an energy threshold, and Arioli and Gazzola concluded in 2017 that the failure was neither resonance with the Kármán vortex street nor pure aeroelasticity. A 2022 flow simulation reproduced the vertical motion as lock-in with vortex shedding and the twist as flutter. The textbook picture of the twist as a resonant response to the vortex street is the part that the frequencies do not support.

Sources: [Journal of Fluid Mechanics (2022): Vertical and torsional vibrations before the collapse of the Tacoma Narrows Bridge in 1940](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/vertical-and-torsional-vibrations-before-the-collapse-of-the-tacoma-narrows-bridge-in-1940/C2CFEF100A9D081515C09310070BEEEB) · [Washington State Department of Transportation: Tacoma Narrows Bridge history](https://www.wsdot.wa.gov/tnbhistory/)

▣ **M9-07** Two terms of the denominator, at ω = 1 and ω = 2 (two-state predict/reveal, medium priority)

#### A spark that rang for one or two waves

*R10-20 · margin note · after P1: “The half-power band is the set of frequencies where the amplitude is…”*

In the simplest arrangement in use before it, as Oliver Lodge’s 1898 patent describes it, a spark sets the sender oscillating and the oscillation emits only one or two waves before it is damped out. By this lesson’s count of about 0.95 Q visible oscillations, that is a Q of one or two, and the resonance such a ring can excite in a receiver is correspondingly broad. Lodge’s remedy was to put a coil of the greatest self-inductance for its resistance in the circuit, to prolong the oscillations and give the sender a definite pitch, and to build each receiver with the same natural frequency so that it could accumulate the received impulses.

His reasoning is the lesson’s buildup law in words. Exact response, he wrote, depends on the number of oscillations in the circuit being very great, so that a very weak impulse grows by accumulation until it has a visible effect. He proposed switching between coils to change the frequency, so that a station could tune to one sender and ignore the rest. He called the agreement syntony.

Sources: [Oliver J. Lodge, Electric Telegraphy (syntony), US Patent 609,154 (application filed 1898)](https://patents.google.com/patent/US609154A/en) · [National High Magnetic Field Laboratory: Lodge’s Experiment](https://nationalmaglab.org/magnet-academy/watch-play/interactive-tutorials/lodge-s-experiment/)

▣ **M9-08** Build-up envelopes against cycles, for Q = 5, 20, 100 (plot, low priority)
  - Drawing cue from R10-20: Mark the receiver’s buildup as Lodge’s “cumulative action” on the Q = 20 curve, and show the first few cycles of ringing underneath. A faint spark-train ending after one or two waves, drawn for comparison, shows what the long ring gained.

### Build any response from the impulse response

`de-impulse`

▣ **M9-09** One kick: velocity jumps, position does not, then h(t) (small multiples, medium priority)
  - Drawing cue from R10-21: Add a short caption linking the unit kick to the operator form: the response to a kick is the function of time that goes with the reciprocal of the polynomial in p.

▣ **M9-10** Convolution as a weighted pile of shifted copies of h (interactive figure, high priority)
  - Drawing cue from R10-22: Add a preset with a pulse of width a and height 1/a for the force, and let the learner shrink a. The weighted pile of shifted copies of h tends to a single copy of h, which is what a delta is defined to do under the integral.

#### The spike that no function could be

*R10-22 · margin note · after L3: “The equation is linear and does not change with time, so responses…”*

Heaviside’s p and Dirac’s spike each served the applications they were made for, yet neither had been built on a rigorous foundation. Laurent Schwartz supplied one. By his own account he lay awake at night in bed with the light off, doing mathematics without writing anything down, and on one night in 1944 he felt sure of himself and filled with “a sense of exaltation”. He went at once to Henri Cartan, who lived next door. Schwartz remembered Cartan’s verdict as “Now we’ll never again have functions without derivatives”.

In today’s terms the spike is not an ordinary function but a rule, defined by what it does under an integral: handed a smooth f, it returns f(0). That is how this lesson uses it. The lesson’s narrow pulses of width a and height 1/a stand in for it, and what survives as a shrinks is the number the integral returns. Schwartz first published the theory in 1945, issued two volumes in 1950 and 1951, and received a Fields Medal in August 1950.

Sources: [Schwartz, Généralisation de la notion de fonction (Annales de l’université de Grenoble 21, 1945), Numdam](https://www.numdam.org/item/AUG_1945__21__57_0/) · [MacTutor biography of Laurent Schwartz](https://mathshistory.st-andrews.ac.uk/Biographies/Schwartz/)

▣ **M9-11** The lower-triangular, constant-diagonal response matrix (annotated illustration, medium priority)

▣ **M9-13** Bell timeline: two strikes and the listening instants (two-state predict/reveal, low priority)

▣ **M9-12** Step response as the running area under h, peak at h = 0 (interactive figure, high priority)
  - Drawing cue from R10-21: Label the running-area panel “1/p: integrate once” and the h panel “1/(p² + 2γp + ω₀²) turned back into time”. The learner sees Heaviside’s algebra and the lesson’s picture as one statement.

#### A telegrapher who set Maxwell aside

*R10-21 · story · after P1: “A force switched on and held is a kick at every instant,…”*

**Heaviside replaced d/dt by a letter and solved circuits as algebra before anyone could prove it sound. This lesson’s impulse and step responses are what that algebra returns.**

Oliver Heaviside left his post as a telegraph operator to study one book. Born in Camden Town in 1850, he caught scarlet fever as a small child, which damaged his hearing, and he left school at sixteen. He taught himself Morse code, electricity, Danish and German, advised by his uncle Charles Wheatstone, and worked as a telegrapher in Denmark from 1868 and in Newcastle from 1871. His papers on electricity drew Maxwell’s notice: the second edition of Maxwell’s Treatise mentioned the results of his 1873 paper. Heaviside worked through the Treatise for several years. “Then I set Maxwell aside and followed my own course,” he wrote. “And I progressed much more quickly.”

His course led to operational methods. Between 1880 and 1887 he built a calculus for the differential equations of circuit theory, replacing the operation of differentiating by a single letter p, so that a differential equation became an algebraic one. The algebraic answer was turned back into a function of time with conversion tables. In today’s notation this lesson’s oscillator reads (p² + 2γp + ω₀²)x = f. The impulse response h(t) is the function of time that goes with 1/(p² + 2γp + ω₀²), and a force switched on and held brings in one more 1/p, which is why the step response here is the running integral of h.

Rigour did not interest him. Euclid had been his poorest subject at school, and he wrote that it was shocking that young people should addle their brains over logical subtleties. Burnside rejected one of his operational papers from the Royal Society’s Proceedings, on the grounds that it “contained errors of substance and had irredeemable inadequacies in proof”. Heaviside is credited with the reply: “Why should I refuse a good dinner simply because I don’t understand the digestive processes involved.” The calculus went on giving right answers until Bromwich proved it correct, and Whittaker placed it among the three most significant discoveries of the late nineteenth century.

*At the bench.* For ω₀ = 2 and γ = 0.4, ω_d = 1.9596. The first peak of the step response comes where h crosses zero, at t = π/ω_d = 1.603 s, overshooting the final value 1/ω₀² = 0.25 by the fraction e^(−πγ/ω_d) = 0.527. Find that crossing in the figure.

Sources: [MacTutor biography of Oliver Heaviside](https://mathshistory.st-andrews.ac.uk/Biographies/Heaviside/) · [MacTutor: Quotations by Oliver Heaviside](https://mathshistory.st-andrews.ac.uk/Biographies/Heaviside/quotations/)

## Linear systems

### Solve x′ = Ax with eigenvectors

`de-system-eig`

#### A degree that had to match an order

*R11-01 · margin note · margin L2: “Try the simplest motion, one in which the two temperatures keep their…”*

When Augustin-Louis Cauchy gave the characteristic equation its name, the matrix was not yet on the page. In a memoir on integrating linear equations, printed in the Comptes rendus in 1839, he wrote that Lagrange’s method yields a solution built from the roots of a certain equation, which he said he would call the characteristic equation, “the degree of this equation being precisely the order of the differential equation that must be integrated.”

The count is the one this lesson relies on. Eliminate x₂ from the plates and you get x₁″ + 7x₁′ + 10x₁ = 0, a second-order equation whose characteristic equation is the matrix’s own, λ² + 7λ + 10 = 0. Lagrange’s method was seventy-odd years old by then. His papers in the third volume of the Turin scientific society’s journal, which appeared in 1766, are credited with solving systems of linear differential equations through the characteristic value of a linear substitution, and he turned the same methods on the orbits of Jupiter and Saturn.

Sources: [Cauchy (1839), Mémoire sur l’intégration des équations linéaires, quoted with a translation in a footnote of the article on eigenvalues](https://en.wikipedia.org/wiki/Eigenvalues_and_eigenvectors) · [MacTutor: Joseph-Louis Lagrange](https://mathshistory.st-andrews.ac.uk/Biographies/Lagrange/)

▣ **M10-01** Skewed eigen-axes: coordinates c from a parallelogram, not dot products (static diagram, high priority)
  - Drawing cue from R11-01: Beside the skewed eigen-axes, write the quadratic λ² + 7λ + 10 = 0 once as the matrix’s trace-and-determinant equation and once as the characteristic equation of x₁″ + 7x₁′ + 10x₁ = 0, so that the two routes to −2 and −5 sit in one place.

#### A parent, a daughter and the same two exponentials

*R11-02 · margin note · margin L4: “For the plates, with the eigenvectors written as (1, 1) and (2,…”*

The large plate’s curve, x₂ = (10/3)(e^{−2t} − e^{−5t}), starts at zero, climbs to about 1.09 K at 0.31 h and sinks. Heat is not the only thing that does this. Ernest Rutherford formulated equations for a radioactive decay chain in 1905: each isotope is lost at its own rate and gains from the one before. Start with pure parent, decaying at 2 per hour into a daughter that decays at 5 per hour, and the daughter’s population is proportional to e^{−2t} − e^{−5t}. It peaks when e^{3t} = 5/2, the lesson’s own condition.

Harry Bateman solved the whole chain in 1910, for any length, by Laplace transform. One difference matters. In a chain the flow runs from each isotope to the next and never back, so the matrix is triangular and its eigenvalues can be read straight off the diagonal: the decay rates, with minus signs. The plates trade heat both ways. Their diagonal reads −4 and −3, and the eigenvalues −2 and −5 have to be found.

Sources: [MacTutor: Harry Bateman](https://mathshistory.st-andrews.ac.uk/Biographies/Bateman/) · [Bateman equation (reference article)](https://en.wikipedia.org/wiki/Bateman_equation)

▣ **M10-02** Plate temperatures against time, split into slow and fast modes (plot, high priority)
  - Drawing cue from R11-02: Mark the peak of x₂ at t = ln(5/2)/3 ≈ 0.31 h and 1.09 K, and add a one-line note that a daughter nuclide fed by a parent decaying at 2 per hour and itself decaying at 5 per hour has the same two exponentials and the same peak time.

▣ **M10-03** Two-tank exchange schematic (static diagram, medium priority)

▣ **M10-04** Conservation lines and the two eigendirections in the (c_A, c_B) plane (static diagram, high priority)

▣ **M10-05** Concentration curves for the two tanks (plot, low priority)

### Read spirals and centres from complex eigenvalues

`de-complex-eig`

▣ **M10-06** The (p, q) frame: an ellipse in (x, v) that is a circle in (p, q) (annotated illustration, medium priority)

▣ **M10-07** Three regimes of the same oscillator as small multiples (small multiples, medium priority)

▣ **M10-08** Pointer response u(t) with the envelope and the successive extrema (plot, high priority)
  - Drawing cue from R11-03: Label each pair of neighbouring extrema with their ratio 0.456, and add a note that the logarithm of its inverse, ln(1/0.456) = π/4 ≈ 0.785, is the decrement Fleming describes; the 5 % band stays as it is.

#### A spot of light that had to stop swinging

*R11-03 · story · after P3: “The result does not depend on the start. For any complex pair…”*

**A galvanometer’s damping was rated by how much each swing shrank on the one before. Here that factor is e^{aπ/ω}, and for the scale pointer it is 0.456.**

By 1911 a mirror galvanometer could register a current of a hundred-millionth of an ampere: the spot of light on a scale one metre away moved by a millimetre. Earlier instruments had carried a long pointer over a scale of degrees. Kelvin shrank the needle to a fragment of watchspring cemented behind a tiny mirror, which hung from one fibre of cocoon silk, and let a lamp and a fixed scale do the pointing. A light mirror on a fibre is also an oscillator, and John Ambrose Fleming, writing the Britannica article on the galvanometer that year, set down what users wanted from its swing.

Some work needed the needle back at zero as fast as possible, with no oscillations or very few. Such an instrument was said to be dead-beat. Other work, such as comparing the capacities of condensers, needed as little retardation as possible after an impulsive blow, and that kind was ballistic. To place an instrument between the two, Fleming gave the logarithmic decrement: the logarithm of one swing’s size divided by the size of the swing after it.

The lesson’s scale pointer has that ratio built in. Its eigenvalues −1 ± 4i put successive extrema half a period apart, each e^{−π/4} = 0.456 of the one before. In natural logarithms the decrement is π/4 ≈ 0.785, and it depends on a/ω alone. A highly damped instrument has a large decrement, and Fleming’s recipe for one was to wind the coil on a silver frame, or to fix light pieces of mica to the needles. For a ballistic instrument everything runs the other way. The coil should meet as little friction from the air as possible, so that a stays near zero and each swing almost repeats the last.

Between the two lies the edge the lesson’s trace and determinant locate. The pointer has 2γ = 2 and ω₀² = 17 s⁻², and its swings vanish only when γ reaches ω₀ = √17 ≈ 4.12 s⁻¹, where ω falls to 0 and the decrement grows without limit. A maker who wanted a dead-beat instrument was aiming at that line or just short of it, since Fleming allows “either no, or very few, oscillations”. On the line there is no second swing to take a ratio of.

*At the bench.* For u″ + 2u′ + 17u = 0, check that successive extrema shrink by 0.456 and that the decrement is π/4. Then raise the damping coefficient 2γ until the roots go real, and say how many times larger than 2 it must become: a little over four.

Sources: [J. A. Fleming, Galvanometer, Encyclopædia Britannica (11th ed., 1911), on Wikisource](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Galvanometer)

▣ **M10-09** Eigenvalues in the complex plane as damping increases (interactive figure, medium priority)
  - Drawing cue from R11-03: Name the two ends of the path: the near-the-circle start is the ballistic end, and the landing on the real axis at −√5 is the dead-beat edge, where the decrement would grow without limit.

### Compute the matrix exponential, and see where diagonalising fails

`de-matrix-exp`

#### Raised to a power, it vanishes

*R11-06 · margin note · margin L3: “If A has a full set of independent eigenvectors, then A =…”*

The door closer’s N = A + I is not the zero matrix, yet N² = 0, and that one fact cuts the series for e^{Nt} down to I + tN. Algebra had a word for such objects before this lesson. Benjamin Peirce read his memoir Linear Associative Algebra to the National Academy of Sciences in Washington in 1870 and published it as a lithograph the same year. “When an expression raised to the square or any higher power vanishes, it may be called nilpotent”, he wrote, and one that gives itself back when raised to a power he called idempotent.

The two words sort matrices by what their powers do. An idempotent keeps what it is given, A² = A. A nilpotent runs out, Aⁿ = 0. Peirce’s son, Charles S. Peirce, reprinted the memoir in the American Journal of Mathematics in 1881.

Sources: [B. Peirce, Linear Associative Algebra (1870), as excerpted in the Earliest Known Uses pages](https://mathshistory.st-andrews.ac.uk/Miller/mathword/i/)

▣ **M10-10** Critically damped door: time plot against the plain exponential (plot, medium priority)
  - Drawing cue from R11-06: In the door-closer inset, label the shear matrix N = A + I with “N² = 0, nilpotent” and tag the te^{−t} term on the curve as coming from tN.

▣ **M10-11** Non-commuting flows: two paths to different endpoints (two-state predict/reveal, high priority)
  - Drawing cue from R11-05: Label the gap between the A-then-B endpoint and the A + B endpoint as e^{A+B} ≠ e^{A}e^{B}, and note that the series relating the two is governed by the commutator AB − BA (the Baker–Campbell–Hausdorff formula).

▣ **M10-12** Velocity spiral: rotate by 2t, shrink by e^{-0.5t} (annotated illustration, medium priority)

▣ **M10-13** Partial sums of the e^{-40} series: terms grow to 10^16 before they cancel (plot, low priority)
  - Drawing cue from R11-05: Add a second, much smaller bar series for the terms of e^{−0.625}, drawn on the same log axis, so that the 10¹⁶ hill and the scaled series (whose largest term is 1) can be compared at a glance.

#### Nineteen ways round a series that is always right

*R11-05 · story · after P2: “The repair is e^{At} = (e^{At/64})⁶⁴. The matrix At/64 is small, so…”*

**The series for e^{At} is exact on paper and treacherous on a machine. A 1975 Manchester report began a famous survey of how to compute it.**

Add up the series for e^{−40} on a machine that keeps about sixteen digits and the answer is wrong by about 1. The true value is 4.25 × 10⁻¹⁸. The series is not at fault: it converges for every number and, as this lesson shows, for every square matrix.

The matrix series is older than any computer. Edmond Laguerre introduced it in 1867. In 1887, lecturing at the University of Turin and at the city’s Military Academy, Giuseppe Peano published a way to solve systems of linear differential equations by successive approximations. In today’s notation, feed the starting vector through x ↦ x(0) + ∫Ax dt again and again, and for a constant A each pass adds one term: x(0), then (I + At)x(0), then (I + At + (At)²/2)x(0). The next year Peano’s Geometrical Calculus gave what is called the first definition of a vector space.

Computing the series is another matter. Charles Van Loan, a postdoctoral visitor at the University of Manchester in 1974–75, wrote A study of the matrix exponential as Numerical Analysis Report No. 10 in August 1975. It was an early version of a paper he wrote with Cleve Moler, published in SIAM Review in 1978 and reprinted in updated form in 2003: “Nineteen Dubious Ways to Compute the Exponential of a Matrix”. The title is the verdict. In the Taylor series, the most direct method, large terms should almost cancel, and rounding error spoils the cancellation. The scalar e^{−10} already shows it.

The lesson’s numbers make the failure concrete. The terms 40ᵏ divided by k factorial grow until k = 40, where the term is about 1.5 × 10¹⁶, and then shrink. Each is stored to roughly one part in 10¹⁶, so the rounding errors alone are of order 1. The true sum lies seventeen orders of magnitude beneath them, and nothing of it survives.

The repair is to shrink the exponent first. The matrix At/64 has exponent −0.625, its terms fall at once, and six squarings give back (e^{At/64})⁶⁴. Scaling and squaring, joined to a Padé approximant, is what MATLAB, GNU Octave, R and SciPy use, and in 2009 Awad Al-Mohy and Nicholas Higham published a new version of it.

*At the bench.* Check the lesson’s figures: 40⁴⁰ divided by 40 factorial is about 1.5 × 10¹⁶, and e^{−40} ≈ 4.25 × 10⁻¹⁸. Then find the largest term in the series for e^{−0.625}. It is the first, 1, so nothing near 10¹⁶ has to cancel.

Sources: [Van Loan, A study of the matrix exponential, Manchester Numerical Analysis Report No. 10 (1975), as catalogued by Higham](https://nhigham.com/2016/02/10/manchester-numerical-analysis-reports/) · [Nick Higham: What Is the Matrix Exponential?](https://nhigham.com/2020/05/28/what-is-the-matrix-exponential/) · [MacTutor: Giuseppe Peano](https://mathshistory.st-andrews.ac.uk/Biographies/Peano/) · [Matrix exponential (reference article)](https://en.wikipedia.org/wiki/Matrix_exponential)

### Classify a fixed point by trace and determinant

`de-phase-plane`

▣ **M11-01** Six phase portraits next to the six verdicts (small multiples, high priority)
  - Drawing cue from R11-07: Under the centre panel, add a small note that closed orbits there come as a whole nested family, and draw beside it the single closed curve of Poincaré’s 1882 example, the circle x² + y² = 1, with orbits shown staying on one side of it.

#### The blackboard he could not read

*R11-07 · story · after L2: “Solve it: λ = (T ± √(T² − 4D))/2. If D &lt;…”*

**Poincaré studied what a differential equation draws in the plane. This lesson reads a portrait from two numbers, a trace and a determinant.**

Henri Poincaré (1854–1912) was so nearsighted that in lectures he could not make out the symbols written on the blackboard. He listened, and turned what he heard into pictures. A biography adds that his memory worked by linking ideas, particularly in a visual way, and not by rote.

His thesis, for the University of Paris in 1879, was on differential equations. The examiners praised the results near the start, found the rest “a little confused”, and recommended the degree all the same, “considering the great difficulty of the subject and the talent demonstrated”. He finished it while working briefly as a mining engineer at Vesoul, taught at Caen for two years, and in 1881 took a chair in Paris.

The memoirs he published in those years are titled On curves defined by a differential equation: not formulas for solutions, but the curves the equation draws. In the second, in 1882, he introduced the limit cycle, and his first example, built to make the point, is the circle x² + y² = 1. A moving point can never cross it, so an orbit stays always inside the circle or always outside. For limit cycles that are not algebraic curves he saw the price: “we can never find, in finite terms, the equation of limit cycles.”

That sentence is the case for drawing. A curve that cannot be written can still be followed, and the lesson makes the same trade where the formula does exist: T and D give the portrait without it.

Three years later, in 1885, a French engineer, Henry Léauté, drew such a picture for a working machine. Machines driven by hydraulic motors suffered feedback oscillations that repeated about every ten seconds, and he plotted the valve opening against the corresponding speed of the machine, in a plane like this lesson’s plane of x against x′. A later textbook note says he was apparently unaware of Poincaré’s memoir.

*At the bench.* Take x″ + cx′ + 4x = 0 as z′ = [[0, 1], [−4, −c]]z. For c = 0, 0.02 and 4, read T and D, sketch each portrait from those two numbers alone, then check your sketches against the figure.

Sources: [Poincaré (1882), Mémoire sur les courbes définies par une équation différentielle, as quoted by Ginoux](http://www.scholarpedia.org/article/Scholarpedia:Attic/20111108074050/GINOUX_Jean-Marc/Proposed/Poincar%C3%A9%27s_Limit_Cycles) · [MacTutor: Henri Poincaré](https://mathshistory.st-andrews.ac.uk/Biographies/Poincare/) · [Ginoux: Poincaré’s limit cycles (Scholarpedia draft)](http://www.scholarpedia.org/article/Scholarpedia:Attic/20111108074050/GINOUX_Jean-Marc/Proposed/Poincar%C3%A9%27s_Limit_Cycles)

▣ **M11-06** Eigenvalue plane linked to the (T, D) point (interactive figure, medium priority)
  - Drawing cue from R11-08: Label the shaded left half-plane with Maxwell’s condition, all real parts negative, and mark the imaginary axis as the place where the governor begins to dance.

#### Maxwell’s four kinds of disturbance

*R11-08 · margin note · margin L3: “Stability needs both eigenvalues to have a negative real part, and in…”*

In 1868 James Clerk Maxwell sorted every disturbance of an engine with a governor into four kinds: it may continually increase, continually diminish, oscillate with continually increasing amplitude, or oscillate with continually decreasing amplitude. Only the second and fourth are admissible in a good governor. In his words, every possible root, and every possible part of an impossible root, of a certain equation must be negative: the real roots, and the real parts of the complex ones.

The boundary had been seen in a machine. A governor built by Fleeming Jenkin had adjustable regulating power, and as regulation was made more rapid, a dancing motion of the governor and a jerking of the main shaft set in. Maxwell read it as a change among the impossible roots. The lesson calls it crossing T = 0. He could settle his conditions only up to the third degree and hoped mathematicians would take up the rest. In 1877 Edward Routh won the Adams Prize for his “Treatise on the stability of a given state of motion, particularly steady motion”.

Sources: [J. C. Maxwell, On Governors, Proceedings of the Royal Society no. 100 (1868), on Wikisource](https://en.wikisource.org/wiki/On_Governors) · [MacTutor: Edward Routh](https://mathshistory.st-andrews.ac.uk/Biographies/Routh/)

▣ **M11-04** Bead on a hilltop, then the saddle it makes (two-state predict/reveal, medium priority)

▣ **M11-03** Friction slides the point along a horizontal line (static diagram, high priority)

▣ **M11-02** Live phase portrait beside the trace-determinant point (interactive figure, high priority)

▣ **M11-05** Three orbits for epsilon = −0.02, 0 and +0.02 (small multiples, medium priority)
  - Drawing cue from R11-07: Run the three panels on one shared axis and label the closed orbit at ε = 0 with T = 0, so the picture reads as the knife-edge the lesson warns about, with the two nearby orbits leaving it on either side.

### Linearise a nonlinear system at a fixed point

`de-linearise`

#### A determinant that kept a shorter name

*R11-10 · margin note · margin L2: “Write s = s* + u with u small. The Taylor expansion…”*

In 1841 Carl Jacobi published a paper titled De determinantibus functionalibus, on determinants built from partial derivatives. James Joseph Sylvester (1814–1897) first used the word “Jacobian” in 1852, and in the Philosophical Transactions of 1853 he explained it. He was considering “the differential determinant, so called by Jacobi, but which for greater brevity I call the Jacobian.”

So the name began on a determinant, not on the matrix this lesson builds. Today it covers both: the matrix of the ∂fᵢ/∂sⱼ, and its determinant, which is sometimes called simply the Jacobian. The lesson uses the determinant at once. At the top of the pendulum J = [[0, 1], [4, 0]], so D = −4, and that negative sign alone makes it a saddle.

Sources: [J. J. Sylvester, Philosophical Transactions 143 (1853), as quoted in the Earliest Known Uses pages](https://mathshistory.st-andrews.ac.uk/Miller/mathword/j/) · [Jacobian matrix and determinant (reference article)](https://en.wikipedia.org/wiki/Jacobian_matrix_and_determinant)

▣ **M11-08** Jacobian entries tied to the arrows of the vector field (static diagram, low priority)
  - Drawing cue from R11-10: Beside the matrix J = [[0, 1], [4, 0]], print its determinant D = −4 with the note “Jacobi’s determinant: the sign of D decides the saddle”, so that the matrix and the older object are both on the page.

▣ **M11-07** Pendulum phase portrait with linear patches at each fixed point (interactive figure, high priority)

▣ **M11-09** Spinning hoop: setup and the rest angles (two-state predict/reveal, medium priority)

▣ **M11-10** Rest angles and their stability against spin rate (interactive figure, high priority)
  - Drawing cue from R11-09: Mark Ω² = 16 as the point where the bottom branch hands over to the two new branches ±θ*, and add a one-line note that Lyapunov traced the same kind of handover in rotating liquid, from Maclaurin to Jacobi ellipsoids.

#### A question about spinning liquid

*R11-09 · story · after P2: “At the bottom θ* = 0, f′ = Ω² − g/R =…”*

**Lyapunov asked what a rotating liquid does when its shape stops being an equilibrium. The lesson’s hoop asks it of a bead, then shows where linearising falls silent.**

In 1882 Pafnuty Chebyshev put a question to a former student at St Petersburg. Above a certain angular velocity, he observed, ellipsoidal shapes cease to be equilibria of a rotating liquid. Do they then shift into “new forms of equilibrium which differ little from ellipsoids”? The student was Aleksandr Lyapunov (1857–1918), who had graduated in 1880 and published two papers on hydrostatics in 1881. His master’s thesis, presented in 1884 and defended the next year, did not answer the question but grew out of it.

Put a bead on a hoop and the question shrinks to one angle. In the lesson, with g/R = 16 s⁻², the bottom is a rest state only while Ω² stays below 16. At Ω = 5 rad/s its matrix [[0, 1], [9, 0]] has eigenvalues ±3, a saddle, and the bead rests instead at cos θ* = 16/25, 50.2° from the bottom on either side. In the liquid, Lyapunov established that as the angular velocity varies, Maclaurin ellipsoids pass into Jacobi ellipsoids, at a shape known as an ellipsoid of bifurcation.

His first solution of Chebyshev’s problem was in a first approximation: linearised. Proving that the shapes were stable took more. He built on a variational principle of Thomson and Tait and showed that stability follows when the second variation of the potential energy, and every higher one, is positive, admitting that his extra constraints narrowed the method, though “hardly any other method of investigation could be said to be completely satisfactory.”

On 12 October 1892 he defended in Moscow a doctoral thesis, “The general problem of the stability of motion”. Surveys of his work on stability list among its topics the stability of critical points, the Lyapunov function and the second Lyapunov method. The lesson’s last warning shows why a method beyond linearising was needed. The system x′ = y − x(x² + y²), y′ = −x − y(x² + y²) has a perfect linear centre at the origin, yet r′ = −r³. In today’s notation, V = x² + y² has V′ = −2r⁴, which is negative: it falls along every orbit, as the energy of a damped oscillator does, and settles what the matrix cannot.

He went back to Chebyshev’s question in a series of papers that continued to the end of his life. In the autumn of 1918, in Odessa, his wife Natalia died of tuberculosis. He took his own life, and died three days after her.

*At the bench.* Compute θ* = arccos(16/Ω²) for Ω² = 17, 18, 20 and 25: 0.345, 0.476, 0.644 and 0.876 rad. At Ω² = 16 the linearisation has a zero eigenvalue, so it cannot say how fast the angle opens; the lesson’s cubic term does.

*What is disputed.* The link between the bead and the liquid is an analogy drawn in this lesson. Neither Chebyshev nor Lyapunov wrote about a bead on a hoop, and the energy argument for r′ = −r³ is a modern illustration of a Lyapunov function, not an example from his thesis.

Sources: [Chebyshev’s 1882 question to Lyapunov, as quoted in MacTutor](https://mathshistory.st-andrews.ac.uk/Biographies/Lyapunov/) · [MacTutor: Aleksandr Mikhailovich Lyapunov](https://mathshistory.st-andrews.ac.uk/Biographies/Lyapunov/)

▣ **M11-11** Competition model: nullclines and the coexistence point (static diagram, low priority)

▣ **M11-12** Linear centre against the real inward spiral in the phase plane (comparison, high priority)
  - Drawing cue from R11-09: Print V = x² + y² and V′ = −2r⁴ under the true spiral, so the falling radius and the falling V are read together, and mark the linear circle as the place where the Jacobian alone cannot decide.

### Find normal modes from K φ = λ M φ

`de-generalised-eig`

▣ **M11-15** Pluck one cart: irregular motion built from three clean modes (interactive figure, medium priority)
  - Drawing cue from R11-11: Under the three mode traces add a stacked bar of the energy in each mode against time. The bars stay constant, which shows Rayleigh’s point that the energy of the whole motion is the plain sum of the modes’ energies.

#### The frequency you get from a bad guess

*R11-11 · story · after L2: “Newton’s second law for the displacements x is Mx″ = −Kx, where…”*

**Rayleigh began The Theory of Sound on the Nile. Its chapter on vibrating systems holds the modes and a theorem that turns a rough guessed shape into a good frequency.**

In the last months of 1872 John William Strutt sailed down the Nile with his wife Evelyn. Soon after their marriage a rheumatic fever had nearly ended his scientific work, and he had been told to go to Egypt. He came home in the spring of 1873 recovered and with a book under way, The Theory of Sound. His father died shortly afterwards, and Strutt became the third Baron Rayleigh.

At Cambridge his coach had been Edward Routh, the most famous coach of the day and himself a fine applied mathematician in dynamics, and in 1865 Strutt came out Senior Wrangler. The first volume appeared in 1877. Its fourth chapter, “Vibrating Systems in General”, does the job of this lesson, and its preface admits that a pure mathematician would sometimes complain, with justice, of deficient rigour.

The chapter works with the kinetic energy T and the potential energy V of a system of masses and springs, in the lesson’s notation ½ẋᵀMẋ and ½xᵀKx. Rayleigh says he might have started from an algebraic fact: any two such quadratic expressions can be reduced together to sums of squares by a linear change of variables. He chose to reach it through Lagrange’s equations. In the new variables, the normal coordinates, every cross term is gone, each coordinate oscillates at its own frequency, and the total energy is simply the sum of the energies of the parts. These are the lesson’s modes φₖ.

The theorem worth keeping comes a few pages on, in his §§88 and 89. Force a system to vibrate in some assumed pattern and ask for its period. The period is stationary, he shows, exactly when the pattern is one of the system’s own. Stray from a normal mode by a small amount and the period shifts only by the square of that amount. For the slowest pattern the sign is known in advance: the period worked out from an assumed shape comes out too small, so the frequency comes out too high.

Try it on the lesson’s two floors, where the slow sway is φ = (1, √2) and λ = 0.293 k/m. Guess instead that the upper floor swings 1.5 times as far as the lower, φ = (1, 1.5), a shape about 6% off. In today’s notation, φᵀKφ = 1.25k and φᵀMφ = 4.25m, so λ ≈ 0.2941 k/m: 0.4% above the true value, and about 0.2% in the frequency. At k/m = 100 s⁻² that is 5.42 rad/s for the true 5.41.

The same section gives a rule for the lesson’s last slider. Remove mass from any part of a vibrating system, Rayleigh shows, and no free period can lengthen. Every frequency rises, except where the mass sat at a point the mode leaves still, and there it stays as it was.

*At the bench.* With k/m = 100 s⁻², compute φᵀKφ ÷ φᵀMφ for the guesses (1, 1.5), (1, 1) and (1, 2). Compare each with the true 29.29 s⁻². Which side of it do all three land on, and what does that say about guessing the slowest mode?

*What is disputed.* Rayleigh did not originate the reduction to normal coordinates; he cites Thomson and Tait’s Natural Philosophy (1867) for it. The text used here is the second edition (1894), which marks its additions with square brackets. The remark that the energy is the plain sum of the modes’ energies is one of those additions. The theorem about the period stands outside the brackets.

Sources: [Lord Rayleigh, The Theory of Sound, vol. 1, 2nd ed. (1894), prefaces and chapter IV, §§ 86–89 (Internet Archive scan)](https://dn790000.ca.archive.org/0/items/theorysound00raylgoog/theorysound00raylgoog_djvu.txt) · [MacTutor: John William Strutt (Lord Rayleigh)](https://mathshistory.st-andrews.ac.uk/Biographies/Rayleigh/)

#### Three wavenumbers apart in carbon dioxide

*R11-12 · margin note · margin L4: “The same method applies to molecules. Take carbon dioxide as three masses…”*

The symmetric stretch this lesson finds, where ω² is k over the oxygen mass, has a figure attached in spectroscopy: a calculated, unperturbed 1337 cm⁻¹. The word matters. Carbon dioxide also bends, at 667 cm⁻¹, and two quanta of bending, the bend’s first overtone, sit at 2 × 667 = 1334 cm⁻¹ when anharmonicity is ignored. That is three wavenumbers from the stretch, and the two states have the same symmetry.

States that close and alike mix. The pair is pushed apart, and the weak overtone borrows intensity from the strong stretch, so two bands of similar strength appear where the model has one. Enrico Fermi explained this in a 1931 paper on the Raman effect of carbon dioxide, and the effect carries his name. The lesson’s model has one frequency per mode and no overtones to mix, so it cannot show the effect; its ratio of 1.915 is set against 2349/1337 = 1.757, which uses the unperturbed figure.

Sources: [Enrico Fermi, “Über den Ramaneffekt des Kohlendioxyds”, Zeitschrift für Physik 71 (1931), 250–259 (cited on the Fermi resonance page; not opened)](https://en.wikipedia.org/wiki/Fermi_resonance) · [Chemistry LibreTexts: Combination Bands, Overtones and Fermi Resonances](https://chem.libretexts.org/Bookshelves/Physical_and_Theoretical_Chemistry_Textbook_Maps/Supplemental_Modules_%28Physical_and_Theoretical_Chemistry%29/Spectroscopy/Vibrational_Spectroscopy/Vibrational_Modes/Combination_Bands_Overtones_and_Fermi_Resonances)

▣ **M11-16** Three modes of CO2, including the one that is not a vibration (annotated illustration, high priority)
  - Drawing cue from R11-12: Under the symmetric-stretch row add a small energy ladder: the stretch at 1337 cm⁻¹ beside the bend’s second quantum at 2 × 667 = 1334 cm⁻¹, joined by a double arrow marked “same symmetry, mix”. Keep the three mode arrows unchanged.

▣ **M11-13** Two-floor building: setup, then the two sway patterns (two-state predict/reveal, high priority)

▣ **M11-14** Perpendicular only after the masses are stretched in (static diagram, high priority)
  - Drawing cue from R11-11: Add a dashed trial vector φ = (1, 1.5) beside φ₁ in the plain panel. In the stretched panel draw it as a small angle θ from y₁ and print λ(trial) = λ₁cos²θ + λ₂sin²θ, so a shape error of θ costs the frequency only θ².

▣ **M11-17** Two frequencies as the top floor gets lighter (plot, low priority)

## Fourier series and PDEs

### Treat functions as vectors

`de-function-inner-product`

#### Two notes to Paris, two months apart

*R11-13 · story · after L2: “Sample u at n points x₁, …, xₙ. The list (u(x₁), …,…”*

**In 1907 Riesz and Fischer showed that a function with finite ∫f² and its list of coefficients carry the same information, so the lesson’s infinite lists form a real space.**

Frigyes Riesz spent the winter of 1903–04 at Göttingen, attending Hilbert’s lectures. On 30 August 1904 he began as a substitute teacher at the academy in Levoča, and by September 1906 he held a full-time post there. From that post he sent the Paris Academy a note on square-integrable functions, printed in Comptes Rendus in 1907. Two months later the same journal printed a similar result from Ernst Fischer, a privatdozent (a junior university lecturer) at the German technical college in Brünn. Neither man was in Göttingen.

They were answering a question this lesson raises and leaves open. Sample a function at n points and you hold a list of n heights; let n grow, scale by Δx, and the dot product becomes ∫ f g dx. But which functions have a length √∫f² dx, and does every list of numbers that looks like a set of coordinates belong to some function? On [0, 1] the sine modes have ⟨φₙ, φₙ⟩ = ½, and a function f has coordinates cₙ = ⟨f, φₙ⟩ / ⟨φₙ, φₙ⟩. Riesz and Fischer proved the converse. In today’s notation: any list cₙ with Σ cₙ² · ½ finite is the list of coordinates of some f with ∫ f² dx finite. Fischer’s two papers settled exactly which sequences of constants occur as Fourier coefficients of a square-integrable function.

Riesz reached it by joining two things that had been kept apart. He used Fréchet’s idea of distance to link Lebesgue’s work on real functions with the integral equations of Hilbert and his student Schmidt.

A year later Erhard Schmidt wrote the geometry on the side of lists. His space held sequences of complex numbers whose squared magnitudes add to a finite total. He gave them an inner product, the products of matching terms summed, and a length, the square root of a sequence’s inner product with its own complex conjugate. He defined orthogonality and showed that mutually orthogonal elements are linearly independent. Lengths and right angles for lists, lengths and right angles for functions, and a theorem that each function is a list: together they make a function a vector with infinitely many coordinates, the picture the lesson draws from its sampled heights.

Later, the same correspondence supplied the groundwork for showing that matrix mechanics and wave mechanics are equivalent.

*At the bench.* On [0, 1] the lesson’s shape u = x(1 − x) has cₙ = 8/(n³π³) for odd n. Add cₙ² · ½ for n = 1, 3, 5 and compare with ∫ u² dx = 1/30. The list and the function should share one squared length, 0.033333.

*What is disputed.* Authors use the name Riesz–Fischer theorem for several closely related statements, among them the completeness of the space of square-integrable functions and the coefficient result told here. Both notes appeared in 1907.

Sources: [Riesz and Fischer, notes in Comptes Rendus (1907) and Schmidt, 1908 paper, as described on the MacTutor pages (originals not opened)](https://mathshistory.st-andrews.ac.uk/Biographies/Fischer/) · [MacTutor: Frigyes Riesz](https://mathshistory.st-andrews.ac.uk/Biographies/Riesz/) · [MacTutor: Ernst Fischer](https://mathshistory.st-andrews.ac.uk/Biographies/Fischer/) · [MacTutor: Erhard Schmidt](https://mathshistory.st-andrews.ac.uk/Biographies/Schmidt/) · [Riesz–Fischer theorem](https://en.wikipedia.org/wiki/Riesz%E2%80%93Fischer_theorem)

▣ **M12-03** Projecting an arrow and projecting a function, side by side (comparison, medium priority)
  - Drawing cue from R11-13: In the function panel add a running readout of the squared length of the partial sum, Σ cₙ² · ½ over the modes included so far, beside the squared length of the leftover. The two add to ∫ u² dx, as the squared sides of a right triangle add to the hypotenuse.

▣ **M12-04** Same pair, different interval: orthogonal or not (interactive figure, high priority)

▣ **M12-05** Leaning functions and their Gram–Schmidt replacements (small multiples, low priority)

▣ **M12-02** Two string shapes, then their product (two-state predict/reveal, medium priority)

▣ **M12-01** A function as a list of n heights, and the dot product that needs Δx (interactive figure, high priority)
  - Drawing cue from R11-13: Add a final state, n → ∞, where the bars of sampled heights give way to a bar chart of the coefficients cₙ = 8/(n³π³) for u = x(1 − x), with two readouts side by side: ∫ u² dx = 0.033333 and Σ cₙ² · ½ climbing toward it.

▣ **M12-06** Coefficient bars and the leftover curve beside the projection plot (small multiples, medium priority)

▣ **M12-07** Two modes that share four sample points (static diagram, medium priority)

### Write a periodic function as a Fourier series

`de-fourier-series`

▣ **M12-09** Shift by π: which harmonics flip sign (interactive figure, high priority)

▣ **M12-08** Generator, amplifier, spectrum analyser (real-world photo or schematic, medium priority)

▣ **X-23** Michelson & Stratton 1898 mechanical harmonic analyser and Gibbs spike trace (historical image, high priority)
  - Caption from R11-15: Michelson’s eighty-element harmonic analyser, made by William Gaertner & Co. of Chicago. This example reached the Science Museum in 1904 (object 1904-75). Springs took the place of Kelvin’s stretching cords; look for the eighty elements, one for each sine term.

▣ **M12-15** Michelson's harmonic analyser and Gibbs's letters (historical image, low priority)
  - Caption from R11-15: Gibbs’s two Nature letters, “Fourier’s Series”, printed on 29 December 1898 and 27 April 1899, as reprinted in his Scientific Papers, vol. 2 (1906), pp. 258–260. Read the opening of the second: he calls the first answer a careless error.

▣ **M12-10** Coefficient as signed area: f times sin nx (small multiples, medium priority)

▣ **M12-12** The ramp and its periodic extension (static diagram, low priority)

▣ **M12-11** Square, triangle and smooth wave: waveform and spectrum (small multiples, high priority)

#### A relation written before the series it belongs to

*R11-16 · margin note · margin P1: “Parseval’s relation says the mean square of the wave equals the half-sum…”*

The memoir that holds Parseval’s relation has no Fourier series in it. Marc-Antoine Parseval presented only five papers to the Académie des Sciences, and the second, dated 5 April 1799, was about summing series and integrating a second-order linear partial differential equation with constant coefficients. His result took two power series in x, set x = cos u + i sin u, and split each into real and imaginary parts. A weighted sum of the products of their coefficients then equals the integral over half a turn of the product of the real parts. Take the two series to be the same and it becomes a statement about the mean square of a cosine series.

Parseval thought it so plain that he remarked only that de Moivre’s formula for powers of cos x + i sin x gives it. A restriction he had noted was lifted in 1801. He was a royalist, imprisoned in 1792, and later had to flee after publishing poetry against Napoleon’s regime.

Sources: [Parseval, memoir of 5 April 1799 and note of 1801, as described on MacTutor (originals not opened)](https://mathshistory.st-andrews.ac.uk/Biographies/Parseval/) · [MacTutor: Marc-Antoine Parseval](https://mathshistory.st-andrews.ac.uk/Biographies/Parseval/)

▣ **M12-13** Where the squared error lives: narrow spike, small area (small multiples, medium priority)
  - Drawing cue from R11-15: In the new second panel, draw the zigzag limit of the graphs, with its vertical stroke from −1.179 to +1.179, behind the (f − S_N)² area. Label the stroke “limit of the graphs” and the single midpoint “graph of the limit”.
  - Drawing cue from R11-16: Put the two sides of Parseval’s relation on the panel as two bars of equal height: the shaded area of the squared leftover, and the half-sum of the dropped squared amplitudes. Both come to 0.067 at N = 5.

#### Gibbs’s first letter got the limit wrong

*R11-15 · story · after P2: “The same partial sum overshoots the jump by about 9 % at…”*

**The 1898–99 Nature letters on Michelson’s sums hold a distinction between the limit of the graphs and the graph of the limit, and a correction by Gibbs himself.**

On 29 November 1898 J. Willard Gibbs wrote from New Haven to add a few words to a quarrel in Nature. Albert Michelson had written on 6 October about Fourier series, and the only reply Gibbs had seen, on 13 October, hardly considered Michelson’s point of view. The series Gibbs chose to examine was the lesson’s ramp, 2(sin x − ½ sin 2x + ⅓ sin 3x − …), which equals x on (−π, π): its first three coefficients are the lesson’s 2, −1, 2/3.

Michelson had built a machine for such sums. Lord Kelvin’s tide analyser used stretching cords; Michelson put elastic springs in their place, first in a twenty-element model in 1897 and then in an eighty-element one described with Stratton in 1898, made by William Gaertner & Co. of Chicago. He wanted to be spared the arithmetic of analysing the light of flames, and it ran both ways, breaking a curve into sines and adding sines into a curve. A tale often told says the drawn curve overshot at each jump of a square wave and Michelson blamed his machine. Historians who went back to the record found less than that: curves probably too rough to show the overshoot clearly, and no mention of one in the paper with Stratton or in his later letters to Nature.

Gibbs’s point was about words as much as curves. Call Cₙ the graph of the sum of the first n terms. As n grows these curves close in on a zigzag of sloping lines joined by vertical strokes at the jumps. That is the limit of the graphs. It is not the graph of the limit, the function the series reaches at each x, which has no vertical strokes except their midpoints. In that first letter he made each stroke span the jump exactly.

Nature printed his correction on 27 April 1899. He began, “I should like to correct a careless error which I made”, and later called it an unfortunate blunder. The strokes, he now wrote, run past the corners where they meet the sloping lines, and their total length is four times the integral of (sin u)/u from 0 to π. That integral is 1.852, so the stroke is 7.408 long against a jump of 2π = 6.283: a ratio of 1.179. Scaled to the lesson’s ±1 V square wave, with a jump of 2 V, that is a stroke from −1.179 V to +1.179 V.

He added that much of the disagreement came from writers who had the limit of the graphs in mind and others the graph of the limit, a muddle that the habit of calling either of them the sum of the series invites.

*At the bench.* Read the peak of the lesson’s partial sum for N = 5 and N = 101: about 1.188 V and 1.179 V. Then check Gibbs’s number, 4 × 1.852 ÷ 2π, which is the same factor on a jump of 2π. Which of his two graphs does each peak belong to?

*What is disputed.* Wilbraham’s 1848 paper had the overshoot first, and the name was given by Bôcher in 1906. The story that Michelson saw the spikes and distrusted his machine is repeated widely, but the printed record does not support it.

Sources: [J. Willard Gibbs, “Fourier’s Series”, Nature 59 (1898) p. 200 and (1899) p. 606, reprinted in Scientific Papers, vol. 2 (1906), pp. 258–260 (Internet Archive)](https://ia801408.us.archive.org/30/items/scientificpapers02gibbuoft/scientificpapers02gibbuoft_djvu.txt) · [Science Museum Group: Michelson 80-Element Harmonic analyser (1904-75)](https://collection.sciencemuseumgroup.org.uk/objects/co60126/michelson-80-element-harmonic-analyser) · [Gibbs phenomenon, history section](https://en.wikipedia.org/wiki/Gibbs_phenomenon)

▣ **M12-14** Line spectrum of the 200 Hz, ±1.5 V square wave with the 2 kHz cutoff (plot, low priority)

### Use complex exponentials and the discrete Fourier transform

`de-fourier-complex`

▣ **M12-19** Roots of unity and the winding picture of X_k (interactive figure, medium priority)
  - Drawing cue from R11-17: After the N = 8 picture, add a toggle that splits the eight arrows into the four even-j arrows and the four odd-j arrows. Each group forms a square of fourth roots of unity, and the odd group carries a common extra turn e^{−2πik/8}. Show Xₖ as the sum of the two four-point sums.

#### Two tellings of one classified meeting

*R11-17 · story · after L3: “With N samples xⱼ = f(2πj/N) take the sum in place of…”*

**The fast Fourier transform is often traced to Cold War seismology. The tellings disagree about who needed it for what; the arithmetic of the saving is not in doubt.**

In 1963 John Tukey, a statistician who taught at Princeton and worked at Bell Labs, sat in Washington at a session of the Science Advisory Committee that advised President Kennedy. The discussion was classified: how to detect other countries’ underground nuclear tests. Also at the meeting was Richard Garwin, then head of IBM’s Watson Scientific Laboratory at Columbia University. A seismograph writes the waves of an earthquake or a blast down as one tangled line, and a Fourier transform is the tool for sorting such a line into its frequencies.

The difficulty was cost. The lesson’s sum Xₖ = Σ xⱼ e^{−2πi jk/N} has N terms for each of N values of k, so N² products: 64 for the lesson’s eight samples, about a million for 1,024. Seismic records are long. Harold Stone, a former IBM Research staff member, is quoted in IBM’s 2025 retelling saying that “The Fourier transform was far too slow to calculate in practice,” and that “It couldn’t keep up with the seismic data.”

From there the tellings part. IBM Research’s own retelling has Garwin ask around the laboratory for someone who could write numerical code for fast computers, hear that James Cooley was the man, and introduce him to Tukey at Princeton. Another account has Tukey conceive the idea in that very meeting, and Garwin see that it served more than national security, including a problem of his own: the periodicities of spin orientations in a crystal of helium-3. One version adds that Garwin made sure Cooley was told only about the crystal.

The lesson names what Cooley then wrote: split the sum into even-numbered and odd-numbered samples, so an N-point transform becomes two of N/2, and repeat. He wrote it as a Fortran program, and IBM showed it at the Watson Research Center in Yorktown Heights in 1964, at least a hundred times faster than earlier demonstrations. The paper, five pages in Mathematics of Computation, appeared in April 1965. By one account it cited as inspiration only the earlier work of I. J. Good.

*At the bench.* Count the multiplications in the lesson’s double loop for N = 8: 64. Compare N log₂N = 24, a saving of about 2.7. Then take N = 1,024: 1,048,576 against 10,240. How does the saving grow with N?

*What is disputed.* Retellings differ on who first wanted the algorithm and for what. One names seismology and a nuclear test ban, another a crystal of helium-3, and one adds that Cooley was told only the second. None is given here as settled.

Sources: [Cooley and Tukey, “An algorithm for the machine calculation of complex Fourier series”, Mathematics of Computation 19 (1965), 297–301 (not opened); Garwin (1969) and Cooley (1987), cited by the Fast Fourier transform page (not opened)](https://doi.org/10.1090/S0025-5718-1965-0178586-1) · [IBM Research: How IBM Research first demonstrated the Cooley–Tukey FFT (2025)](https://research.ibm.com/blog/how-ibm-research-first-demonstrated-the-revolutionary-cooley-tukey-fft) · [Cooley–Tukey FFT algorithm, history section](https://en.wikipedia.org/wiki/Cooley%E2%80%93Tukey_FFT_algorithm) · [Fast Fourier transform, history section](https://en.wikipedia.org/wiki/Fast_Fourier_transform) · [History of Information: The Cooley–Tukey FFT Algorithm (1965)](https://www.historyofinformation.com/detail.php?id=833)

▣ **M12-20** Leakage: the window tiled twice shows a seam (comparison, medium priority)

▣ **X-24** Strobe / wagon-wheel aliasing sequence (backward-turning wheel) (small multiples, medium priority)

▣ **M12-17** Eight readings: three cycles or five? (two-state predict/reveal, high priority)

▣ **M12-16** One complex number, two counter-rotating phasors (interactive figure, high priority)

▣ **M12-18** Add a time-domain trace and the full two-sided spectrum to dftTone (interactive figure, medium priority)
  - Drawing cue from R11-18: Label the line at N/2 “Nyquist: 2B samples for bandwidth B” and, for the 8-sample window, mark B = 4 cycles per window next to it.

#### Six names for one limit

*R11-18 · margin note · margin P2: “The first two lists are identical: five cycles per window looks like…”*

The limit of N/2 cycles per window, beyond which this lesson’s 5 cycles pass for 3, carries Harry Nyquist’s name, but his 1928 paper on telegraph transmission was about pulses. He showed that a system of bandwidth B can pass no more than 2B independent pulse samples, which is two samples for each unit of bandwidth. He did not consider rebuilding a continuous signal from its samples.

That step came in Claude Shannon’s Communication in the Presence of Noise, printed in the Proceedings of the I.R.E. in January 1949. A footnote gives the date the Institute received it as 23 July 1940, and the gap is put down to the war. Others had reached similar results earlier: E. T. Whittaker in 1915, V. A. Kotelnikov in 1933, J. M. Whittaker in 1935 and Dennis Gabor in 1946. At the 44,100 samples a second of a sound card, the limit falls at 22,050 Hz.

*What is disputed.* The result is variously called the Nyquist–Shannon theorem or the Whittaker–Kotelnikov–Shannon theorem; each name credits a different early statement.

Sources: [Nyquist (1928) and Shannon (1949), as cited on the History of Information page (originals not opened)](https://www.historyofinformation.com/detail.php?entryid=77) · [History of Information: The Nyquist–Shannon Sampling Theorem, Published Nine Years After It Was Written](https://www.historyofinformation.com/detail.php?entryid=77)

▣ **M12-21** The folding ladder: where a frequency lands after sampling (static diagram, low priority)
  - Drawing cue from R11-18: On the folding ladder mark the 8 Hz line “B” and the 16 Hz sampling rate “2B”, so the zigzag of 19 Hz down to 3 Hz can be read as a statement about 2B.

### Separate variables for a vibrating string

`de-wave-separation`

▣ **M13-02** Why only k = (nπ/L)² fits: the shooting picture (interactive figure, high priority)

▣ **M13-01** Standing-wave modes with nodes and the pluck point (small multiples, high priority)
  - Drawing cue from R11-20: Draw a small A-shaped rider on each node and each loop of the stacked mode panels, with the loop riders shown tipping off, so that the dots marking nodes read as the places where riders stay seated.

▣ **M13-03** Method-of-images view of the same pluck (interactive figure, medium priority)
  - Drawing cue from R11-19: In the unfolded view, label the left and right halves of the triangle “one formula each” and mark the corner at x = a, so the two half-height pulses visibly inherit the corner from the shape that d’Alembert’s rule excluded.

▣ **M13-04** Sines converging to a cornered shape (small multiples, low priority)
  - Drawing cue from R11-19: Under the three partial-sum panels, add a one-line strip showing y = |x| as two formulas and as √(x²), with the zoomed corner area labelled “Euler: mixed function; Cauchy 1844: one formula”.

#### A triangle made of two formulas

*R11-19 · story · after L4: “There is a second description you may know from the travelling-wave lessons:…”*

**D’Alembert’s rule shut a plucked string’s triangular shape out of the theory, and Euler objected. The quarrel ended when Fourier stopped asking for a formula.**

Pull a string aside at x = a and let go, as this lesson does, and at the moment of release it is a triangle: hx/a to the left of the pluck, h(L − x)/(L − a) to the right. Two formulas and one corner. In the 1740s that corner was the trouble, because Euler sorted functions by their formulas. The simplest kind needed one analytic formula. A mixed function was assembled from two or more formulas. A wider class took in curves drawn freehand. The plucked triangle was a mixed function at best.

D’Alembert published his solution for the vibrating string in 1746 and insisted that the string’s starting shape be a single analytic expression, which left the triangle out. In 1749 Euler objected: for physical reasons the initial form had to be allowed to be more general. D’Alembert did not agree, and what began was a long controversy over which functions could go into a partial differential equation. Daniel Bernoulli, for his part, held that a musical string moves as an infinite number of harmonic vibrations laid one on another. If he was right, sums of smooth sines could make shapes that no single formula described.

Lagrange went round the quarrel. He built his string out of separate masses, solved that system, and let the number of masses grow without end. The limit was Euler’s solution. It is the picture of a chain of masses in the last paragraph of this lesson’s Learn block.

Fourier attacked the categories from another side. In 1805 he stated that Euler was wrong, because some discontinuous functions can be represented by trigonometric series. In his Théorie analytique de la chaleur (1822) he defined a function as a run of ordinates that need obey no common law: they “succeed each other in any manner whatever”. Dirichlet’s convergence results of 1829 then separated a function from any one way of writing it down. By 1844 Cauchy could point out that the old sorting failed even on its own terms. The corner y = x for x ≥ 0 and y = −x for x &lt; 0, built from two formulas, is the single formula y = √(x²).

*At the bench.* Run the lesson’s example. For a = 0.3 the series and the two travelling pulses agree at every t printed. Multiply each printed amplitude by n²: the products stay below 2hL²/(π²a(L − a)) ≈ 9.65 mm. That bounded 1/n² is the corner’s fingerprint.

*What is disputed.* Accounts date d’Alembert’s solution to 1746 or to 1747.

Sources: [MacTutor: The function concept](https://mathshistory.st-andrews.ac.uk/HistTopics/Functions/) · [MacTutor: Daniel Bernoulli](https://mathshistory.st-andrews.ac.uk/Biographies/Bernoulli_Daniel/) · [MacTutor: Joseph-Louis Lagrange](https://mathshistory.st-andrews.ac.uk/Biographies/Lagrange/)

▣ **M13-05** Guitar string: fundamental, overtones, finger at the midpoint (two-state predict/reveal, medium priority)

▣ **M13-06** Function as a vector: modes as orthogonal basis (annotated illustration, medium priority)

▣ **M13-07** Where mode 3 has its nodes at L/3 and 2L/3 (static diagram, low priority)

▣ **M13-09** Residual against ω (plot, low priority)

#### Paper riders on a bowed string

*R11-20 · margin note · margin P1: “For a pluck at x = a the mode amplitudes are proportional…”*

A standard lecture demonstration of 1911 touched a string at its midpoint and bowed it a quarter of the way along, which brings out the first overtone. Light paper riders, shaped like an A and laid at nodes and loops, then showed where the string moved: “the riders at the loops are thrown off, while those at the nodes remain seated.” The same account states the rule this lesson turns into the factor sin(nπa/L): “When a string is struck or bowed at a point, any harmonic with a node at that point is absent.”

F. E. Melde made the loops visible in another way. He tied a silk or cotton thread to a vibrating tuning fork and ran it over a pulley with weights hung from its end. At one tension the thread showed one loop. Cut the tension to a quarter and it showed two, at a ninth, three. The fork fixes the frequency, and ωₙ = nπc/L with c = √(T/μ) says n doubles when T falls to a quarter.

Sources: [Encyclopædia Britannica, 11th ed. (1911), “Sound” (Wikisource)](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Sound)

▣ **M13-08** Spectrum bars for two pluck points (plot, medium priority)
  - Drawing cue from R11-20: Under each spectrum, add the rule “a harmonic with a node at the pluck point is absent”, with a rider sitting on the node at a = 1/2 for n = 2, 4, 6, to link the crossed-out bars to the physical test.

### Separate variables for the heat equation

`de-heat`

▣ **M13-10** Hot rod in ice: setup and predicted profile (two-state predict/reveal, medium priority)

#### Between the swamps of Bourgoin and the Institute

*R11-21 · story · after L1: “A metal rod 0.2 m long, with thermal diffusivity α = 1.0…”*

**Fourier worked out his theory of heat as prefect of Isère, after the Terror and Egypt. A prize came in 1811 and a printed book only in 1822.**

At twenty-one Joseph Fourier was still unsure whether to become a priest, and he wrote to C. L. Bonard, the mathematics professor at Auxerre: “Yesterday was my 21st birthday, at that age Newton and Pascal had already acquired many claims to immortality.” He was the ninth of twelve children of a tailor’s second marriage, his mother had died when he was nine and his father the next year. He never took vows.

The life that followed was not a mathematician’s. In July 1794 he was arrested after speaking up in Orléans for one side in the Revolution’s infighting, and he feared the guillotine until Robespierre’s own fall freed him. By 1797 he held Lagrange’s chair of analysis and mechanics at the École Polytechnique. In 1798 he went to Egypt with Napoleon’s army as a scientific adviser, served as secretary of the Cairo Institute for the whole French occupation, and was put in charge of collating what the expedition found. Back in France, Napoleon appointed him prefect of Isère, an offer he could not refuse.

In Grenoble, between draining the swamps of Bourgoin and building a highway to Turin, he began his work on heat around 1804. On 21 December 1807 his memoir, “On the Propagation of Heat in Solid Bodies”, was read to the Paris Institute. This lesson’s rod shows what the committee was being asked to swallow. The rod starts at a flat 100 °C, and the method builds that flat profile from sine modes that all vanish at the ends, with coefficients 400/(nπ) for odd n. Lagrange and Laplace objected in 1808 to the trigonometric expansions, and further explanation from Fourier did not persuade them.

The Institute then set heat as its prize subject for 1811. Fourier entered the memoir with additions, and with only one other entry he won. The committee, Lagrange and Laplace among them, still wrote that his analysis “leaves something to be desired on the score of generality and even rigour”, and no one in Paris moved to print it. In 1822 he published a book instead, Théorie analytique de la chaleur. That same year Delambre, secretary of the Académie’s mathematical section, died, having arranged for the prize memoir itself to be printed at last. The man elected to his post, and in office when it came out, was Fourier.

*At the bench.* At t = 10 s the lesson’s middle reads 99.5 °C from mode 1 alone and 94.9 °C once mode 3, nine times faster and of opposite sign, is added. At t = 0, add the middle values of 400/(nπ) with their signs and watch the flat 100 °C emerge slowly.

Sources: [MacTutor: Joseph Fourier](https://mathshistory.st-andrews.ac.uk/Biographies/Fourier/)

▣ **M13-12** Same modes, oscillation versus decay (comparison, medium priority)

▣ **M13-11** Modes decaying side by side, and their sum (interactive figure, high priority)
  - Drawing cue from R11-21: Open the lower mode panel at t = 0 with the sum of b₁, b₃, b₅ building toward the flat 100 °C top while every term is pinned at 0 °C at the ends, and label that picture “the kind of expansion Lagrange and Laplace questioned”.

▣ **M13-13** Explicit scheme stable at r = 0.4, blowing up at r = 0.52 (interactive figure, high priority)
  - Drawing cue from R11-22: Offer a second stepper beside the explicit one that solves the tridiagonal system. At r = 0.52 with 20 cells the explicit run multiplies the shortest wave by about −1.07 a step and the sawtooth grows; the second run multiplies it by about −0.02, and it is gone at once. Then let the reader raise only the second stepper to r = 10. The cell beside each end swings from 100 °C to about −28, 44 and −15 °C, and the swings fade. Label the three behaviours “growing”, “gone at once” and “flipping but fading”, so stable is not read as smooth.

▣ **M13-14** Profile snapshots: steep sides, hump, flat (two-state predict/reveal, low priority)

▣ **X-25** Fourier's 1822 Théorie analytique de la chaleur heated-ring/plate plate (historical image, medium priority)
  - Caption from R11-21: The title page and plates of Fourier’s Théorie analytique de la chaleur (Paris, 1822), the book that grew from the memoir read to the Institute in 1807 and crowned in 1811. Look on the plates for the solids whose temperatures the sine series is asked to follow.

▣ **M13-15** Time-constant ladder (plot, medium priority)

#### A fire problem in wartime Manchester

*R11-22 · margin note · margin P1: “The explicit scheme multiplies the kth sine vector by 1 − 4r…”*

One cure for this lesson’s sawtooth began with a wartime question about burning. It came down to a heat equation, made very non-linear by a term that depended on the temperature itself. Douglas Hartree was asked to look into it, and he suggested John Crank and Phyllis Nicolson (née Lockett), who had worked in his Manchester group. When that group’s differential analyser could not do a job and everyone went back to desk calculators, she was remembered as the fastest.

A simple explicit method existed, but it gave an oscillating error: the sawtooth of this lesson’s r &gt; 1/2. Their paper of 1947 solved a tridiagonal system at each time level instead. That costs more arithmetic per step, and it allows much bigger steps. In today’s notation the factor 1 − 4r sin²(kπ/2N) becomes (1 − 2r sin²(kπ/2N)) / (1 + 2r sin²(kπ/2N)), which stays smaller than 1 in size for every r, so no error can grow. It can still change sign. With 20 cells and r = 10 the shortest wave is multiplied by about −0.90 a step, and its sawtooth takes 23 steps to shrink to a tenth.

Sources: [MacTutor: Phyllis Nicolson](https://mathshistory.st-andrews.ac.uk/Biographies/Nicolson/)

▣ **M13-16** Amplification factor against k (plot, low priority)
  - Drawing cue from R11-22: Add two dashed curves for the Crank–Nicolson factor (1 − 2r sin²)/(1 + 2r sin²). At r = 0.6 it ends near −0.09 while the explicit curve leaves the ±1 band. At r = 10 it falls to about −0.90 at k = 19: still inside the band, so stable, but negative, so that wave flips sign at every step.

### Solve Laplace’s equation on a rectangle

`de-laplace`

▣ **M13-17** Plate with one hot edge: setup and predicted heat map (two-state predict/reveal, high priority)
  - Drawing cue from R11-23: Next to the centre readout, show the arithmetic (100 + 0 + 0 + 0)/4 = 25 °C and label the map “no clock: the equation Laplace used for gravitational potential”, so the human story and the steady-state picture meet on the plate.

#### The examiner and the minister of six weeks

*R11-23 · story · after L1: “A square metal plate 1 m on a side has its top…”*

**Laplace passed a sixteen-year-old cadet named Bonaparte in 1785 and was dismissed from his government in 1799. His name is on an equation that predates him.**

In 1785 Pierre-Simon Laplace, examiner to the Royal Artillery Corps, examined and passed a sixteen-year-old named Napoleon Bonaparte. In 1799 Bonaparte made him Minister of the Interior and removed him after six weeks. The reason comes from Napoleon himself, in memoirs written on St Helena: “because he brought the spirit of the infinitely small into the government.” That is the dismissing party’s account, set down long afterwards.

Laplace was born in 1749 at Beaumont-en-Auge in Normandy. Accounts that call his family poor peasants are inaccurate: his father did comfortably in the cider business. At sixteen he entered Caen to study theology, two mathematics teachers saw what he could do, and at nineteen he went to Paris without a degree, carrying a letter of introduction from one of them to d’Alembert. D’Alembert found him a post teaching mathematics at the École Militaire. He was passed over for the Académie des Sciences in 1771 and again in 1772, and was very angry about it. When he was elected on 31 March 1773 he had already read thirteen papers there in under three years.

His Mécanique céleste, five volumes with the first two published in 1799, set up differential equations for the equilibrium and motion of solids and fluids, for universal gravitation, the shape of the Earth and the tides. The equation uₓₓ + u_yy + u_zz = 0 appears in it and carries his name, but it was known before him, and the book gives few references to the people whose methods it borrows, Lagrange and Legendre above all. Under Napoleon he became a count in 1806, and after the Bourbons returned a marquis in 1817.

On heat his record is odd. In 1780 he and Lavoisier used an ice calorimeter of their own invention to show that respiration is a form of combustion. Later he kept to a theory of heat as a fluid, in conflict with what Petit and Fourier had found, and he was still writing papers on fluids of heat and light past seventy. The steady plate of this lesson asks nothing of that theory. He died on 5 March 1827, and the Academy cancelled its meeting that day.

*At the bench.* Average the plate’s four edge temperatures, 100, 0, 0 and 0 °C, and compare with the series value 25.0000 °C at the centre. The mean-value property the lesson states for circles is the same neighbour-averaging that relaxation repeats on every cell.

*What is disputed.* The equation now named for Laplace was in use before him, and his great treatise gives few references to the sources of its methods, so the name does not settle who found it first. Napoleon’s remark about the infinitely small is his own explanation, given years later.

Sources: [MacTutor: Pierre-Simon Laplace](https://mathshistory.st-andrews.ac.uk/Biographies/Laplace/)

▣ **M13-18** Oscillate in x, grow in y (annotated illustration, high priority)

#### Three dates for the word harmonic

*R11-24 · margin note · margin L3: “Two features of this formula carry over to every harmonic function. First,…”*

Nothing on the steady plate vibrates, yet its temperature is a harmonic function. The name is credited to William Thomson, later Lord Kelvin, and the date depends on whom you ask. Morris Kline gives 1850. Another reader traced it to Thomson’s 1863 paper on elastic spheroidal shells. The Oxford English Dictionary’s earliest quotation is from Thomson and Tait’s Treatise on Natural Philosophy of 1867, which replaces the English writers’ “Laplace’s Co-efficients” with spherical harmonic analysis and defines a spherical harmonic function as a homogeneous solution of Laplace’s equation.

Thomson used the word elsewhere too. By 1873–74 he could write that Fourier’s expansion in sines and cosines was “now commonly called the harmonic analysis of a periodic function”. Whatever led him from strings to Laplace’s equation, the word fits this plate. Every term of its solution carries a factor sin(nπx/a), the shape of a sounding string.

Sources: [MacTutor: Earliest Known Uses of Some of the Words of Mathematics (H)](https://mathshistory.st-andrews.ac.uk/Miller/mathword/h/)

▣ **M13-19** Mean-value property and four-rotation symmetry (static diagram, medium priority)
  - Drawing cue from R11-24: Under the circle-mean figure, add the note “harmonic function: Thomson, c. 1850–1867” and a small row showing sin(nπx/a) for n = 1, 3, so the name and the string-like sine factor appear on the same page as the mean-value property.

▣ **M13-20** Relaxation as a 2D heat map that fills in (interactive figure, medium priority)

▣ **M13-22** Where is the centre between the edges? (two-state predict/reveal, low priority)

▣ **M13-21** Modes with y-factor shrinking away from the hot edge (plot, medium priority)

▣ **M13-23** Centre value against sweeps (5, 50, 500) (plot, low priority)

▣ **M13-24** 2 m × 1 m plate sketch with edge temperatures (static diagram, low priority)

## Applied problems

### Applied exercises for physics

`mp-applied`

▣ **M14-02** Pendulum release angles (two-state predict/reveal, low priority)

▣ **M14-01** Where each model leaves the exact period (plot, high priority)

▣ **M14-03** Circuit with the voltage budget (annotated illustration, medium priority)

▣ **M14-04** Exact decay against Euler steps at h = RC and 2RC (small multiples, medium priority)

▣ **M14-06** Lift setup: surface, R and h (two-state predict/reveal, low priority)

▣ **M14-05** mgh against exact work from the surface (plot, medium priority)

▣ **M14-07** Question-to-tool decision map (concept map, high priority)

▣ **X-28** Linear-algebra tool-selector visual decision map (concept map, medium priority)

▣ **M14-08** Torque vector and its projection on three axes (interactive figure, high priority)

▣ **M14-09** Reveal for the −20 N·m sign (annotated illustration, low priority)

▣ **M14-10** Plate with its three principal axes (annotated illustration, medium priority)
  - Drawing cue from R11-25: Label the middle axis of the plate with the wing-nut observation (“flips every few seconds in orbit”), and mark the two tilt directions with the energy changes +(L²/4) sin²θ, −(L²/12) sin²θ so that the launch-error arrows near the middle axis carry both signs.

#### A wing nut that turned itself over

*R11-25 · story · after P1: “A thin rectangular plate has principal moments 1, 2 and 3 kg·m².…”*

**In 1985 a freely spinning wing nut flipped back and forth in orbit. The lesson’s energy saddle and Poinsot’s 1834 geometry of free rotation say why.**

In 1985 Vladimir Dzhanibekov was in command of a repair mission to the space station Salyut 7. He flicked a wing nut off its bolt, and it floated away spinning. Every few seconds it turned over, then back again, with no force or torque on it. The angular momentum never changed. What moved was the axis of the rotation inside the nut.

This lesson asks about the same effect for a plate with principal moments 1, 2 and 3 kg·m². The plate can spin exactly about the middle axis, since L and ω are then parallel and nothing changes. Whether a small error stays small is a different question. Hold |L| fixed and tilt it by θ away from the middle axis. Toward the axis with I = 1 the energy rises by (L²/4) sin²θ. Toward the axis with I = 3 it falls by (L²/12) sin²θ. Both signs occur however small θ is, which is what a saddle is. About the axis with I = 3 every tilt costs energy, and about I = 1 every tilt releases it, so those two axes are centres.

Louis Poinsot gave this picture a geometry. His Théorie nouvelle de la rotation des corps was presented to the Institut on 19 May 1834. It extended the eighteenth-century work of Euler, d’Alembert and Lagrange, established by purely geometric means the existence of axes of permanent rotation, and described the rotation of a free body as the rolling of its ellipsoid of inertia on a fixed plane.

On the angular-momentum sphere the nut’s behaviour reads off at once. If L starts very close to the middle axis it stays there a long time, then moves away quickly to the antipodal point, where it stays again, so the body-frame components of L change sign while L itself is constant. The theorem was known by the early 1800s. A tossed object hits the ground too soon to show repeated flips, and in orbit nothing stops the nut.

A story says the observation was classified for ten years, for fear that the Earth itself might flip. It comes from a popular video, and the mathematician who reports it writes “allegedly”. The same writer notes that the Earth spins about the axis of largest moment of inertia, where the kinetic energy is smallest.

*At the bench.* Take |L| = 2 kg·m²/s. From the middle axis, a tilt of 0.1 rad toward I = 1 raises E by sin²(0.1) ≈ 0.0100 J, and toward I = 3 lowers it by about 0.0033 J. Both signs appear, however small the tilt.

*What is disputed.* The ten-year secrecy story is told in a popular video and reported by one mathematician with the word “allegedly”; no document is cited. The theorem itself is older than the observation.

Sources: [Poinsot, Théorie nouvelle de la rotation des corps (Paris, 1834), as listed in the Dictionary of Scientific Biography entry](https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/poinsot-louis) · [Peter Lynch (ThatsMaths): The Intermediate Axis Theorem (2019)](https://thatsmaths.com/2019/12/12/the-intermediate-axis-theorem/) · [Dictionary of Scientific Biography: Poinsot, Louis](https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/poinsot-louis)

▣ **M14-11** Polhode on the angular-momentum sphere (interactive figure, high priority)
  - Drawing cue from R11-25: Add a path that starts near the middle-axis saddle, lingers, swings along the separatrix to the antipodal point and lingers again, labelled as the wing-nut flip; optionally draw Poinsot’s ellipsoid rolling on its plane in a small inset.

▣ **M14-12** Two flywheels, equal M and R (two-state predict/reveal, medium priority)

▣ **M14-13** I/(MR²) against exponent p (plot, medium priority)

▣ **M14-14** Circle probe with flux and circulation (annotated illustration, medium priority)

▣ **M14-15** Family of matrices that share both readings (small multiples, medium priority)

▣ **M14-16** Coil, field profile and traversal (annotated illustration, high priority)

▣ **M14-17** Flux and emf against time (plot, medium priority)

▣ **M14-18** Two traces with a hidden limit (two-state predict/reveal, high priority)

▣ **M14-19** Two resonance curves, two peaks (plot, high priority)

▣ **M14-20** Ring-down trace and two frequencies (small multiples, low priority)

▣ **X-29** First-order and second-order ODE tool-selector maps (concept map, medium priority)

▣ **M14-21** Wording-to-tool decision map (concept map, medium priority)

▣ **M14-22** Error against steps for Euler, midpoint, RK4 (plot, medium priority)

▣ **M14-23** Wording-to-form map for second-order problems (concept map, low priority)

▣ **X-27** Side-by-side mechanical spring-damper and series RLC circuit analogy (comparison, medium priority)

▣ **M14-24** Scope trace and phase portrait with eigen-directions (annotated illustration, medium priority)

▣ **M14-25** Lock-in as projection (interactive figure, high priority)
  - Drawing cue from R11-26: Add a small inset of a switch alternating between “antenna” and “reference load” as a square wave, with the product-and-average panel run on it, so the lock-in projection reads as a measuring habit as well as a formula.

▣ **X-31** Lock-in amplifier signal-in-noise extraction block diagram (real-world photo or schematic, medium priority)
  - Drawing cue from R11-26: Label the reference input of the block diagram “switching rhythm (Dicke radiometer: antenna/load)” and keep the two multiplier branches and averagers unchanged.

#### The lock-in that Dicke said he had only read about

*R11-26 · margin note · margin P2: “The amplitude is then √(a² + b²) and the lag is atan2(b,…”*

Average a signal times cos ωt and times sin ωt over whole periods, double both, and the lesson’s 0.30 and 0.40 give amplitude 0.50 and lag 0.927 rad. In hardware that is the lock-in amplifier, commonly credited to Robert H. Dicke of Princeton. Dicke told Martin Harwit in an interview that he believed he had read of it in a review of scientific equipment by Walter C. Michels of Bryn Mawr. It may have been a 1941 paper by Michels and N. L. Curtis, “A Pentode Lock-In Amplifier of High Frequency Selectivity”, which cites C. R. Cosens’s 1934 paper on a balance-detector for alternating-current bridges.

Dicke’s own instrument, the radiometer that bears his name, became a standard astronomical tool for picking up cosmic thermal radiation. At its heart is a switch that keeps swapping the receiver between the antenna and a load at a known temperature; the difference in noise between the two readings yields the sky temperature. The bargain is the lesson’s: make the quantity you want arrive in a pattern you control, and everything else averages away.

Sources: [Lock-in amplifier (history section, with citations to Michels and Curtis 1941 and Cosens 1934)](https://en.wikipedia.org/wiki/Lock-in_amplifier) · [National Science and Technology Medals Foundation: Robert H. Dicke](https://nationalmedals.org/laureate/robert-h-dicke/) · [Microwave radiometer: design (Dicke switch)](https://en.wikipedia.org/wiki/Dicke_radiometer)

▣ **M14-26** One spatial mode, three clocks (small multiples, high priority)

▣ **X-30** Triptych: one sine basis sin(n*pi*x/L), three equations (Wave, Heat, Laplace) (small multiples, high priority)

▣ **M14-27** Truncated square wave, spectrum and overshoot (small multiples, medium priority)

▣ **M14-28** Aliasing: two tones, same samples (two-state predict/reveal, high priority)
