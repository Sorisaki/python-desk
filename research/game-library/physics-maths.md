# Physics and maths references

Part of the [Python Desk game reference library](README.md). Licence tags: **PD**, **CC0**, **CC BY** and **CC BY-SA** items can go into the game, with credit where the tag asks, and **CC BY-NC** only while the game is non-commercial. Everything else, including **Study**, **Free to read** and **Paid**, is for ideas only. Full rules: [How to use this library](README.md#how-to-use-this-library).

> This file is the master copy. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).

First picks: OpenStax University Physics for any fact a puzzle rests on, The Nature of Code for turning that physics into moving things on screen, and Gaffer on Games before writing the game loop. For puzzles and lessons, also read the rigorous textbooks and problem sets at the end of this section. Every entry carries its licence.

**Textbooks to check the physics and maths against**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [OpenStax University Physics, vols 1 to 3](https://openstax.org/books/university-physics-volume-1/pages/preface) | Calculus-based intro physics in clear sections; the safest source for numbers, worked examples and puzzle answers. | CC BY-NC-SA 4.0 |
| [Light and Matter (Crowell)](https://lightandmatter.com/lm) | A second intro text with a lot of hand-drawn figures and conceptual questions that make good in-game riddles. | CC BY-SA |
| [MIT 8.02 Electricity and Magnetism](https://www.ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2007/pages/syllabus) and the [TEAL course notes](https://web.mit.edu/8.02t/www/coursedocs/overview/book.htm) | The free stand-in for Purcell & Morin; strong on field-line pictures. | OCW: CC BY-NC-SA |
| [MIT TEAL field visualizations](https://web.mit.edu/viz/EM/visualizations/coursenotes/) | Animated field and charge visualizations; a direct model for how fields could look and move in the game. | Study |
| [Feynman Lectures on Physics](https://www.feynmanlectures.caltech.edu) | Intuition-first explanations, good for in-game lore, a mentor character’s voice or a puzzle’s “aha”. | Free to read, copyrighted |
| [David Tong’s lecture notes](https://davidtong.org/teaching/) | Cambridge notes from mechanics to field theory; for late-game or advanced content. [Electromagnetism](https://davidtong.org/teaching/electromagnetism/) is a free Purcell-level companion. | Free to read |
| [MIT 18.06SC Linear Algebra (Strang)](https://www.ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011) | Strang’s lectures and notes, the free route to Strang’s material. | OCW: CC BY-NC-SA |
| [Book of Proof (Hammack)](https://www.people.vcu.edu/~rhammack/BookOfProof/indexRED.html) | Sets, logic and proof; fits proof-style puzzles where the player builds an argument step by step. | CC BY-NC-ND, read only |
| [Byrne’s Euclid, interactive edition](https://www.c82.net/euclid/) | Euclid drawn in coloured shapes instead of letters (1847). Both a maths source and a striking visual style for geometry. | Original PD; check the site’s terms for the redraw |
| [Sangaku temple geometry](https://en.wikipedia.org/wiki/Sangaku) | Edo-period Japanese geometry problems painted on wooden tablets and hung in shrines; ready-made in-world puzzles with a beautiful look. [More on the solving methods](https://arxiv.org/pdf/1701.08815). | Problems are old and free to use; check image licences |

**Making physics run in a game**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [The Nature of Code (Shiffman)](https://natureofcode.com/) | Forces, oscillation, particles, flocking and cellular automata, coded step by step in JavaScript and easy to carry over to C++. | CC BY-NC-SA |
| [Gaffer on Games: Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/) and [Integration Basics](https://gafferongames.com/post/integration_basics/) | Why a game’s physics drifts or explodes and how to keep it stable; read before writing the game loop. | Free to read |
| [Erin Catto’s Box2D talks](https://box2d.org/files/ErinCatto_SequentialImpulses_GDC2006.pdf), plus [Understanding Constraints](https://box2d.org/files/ErinCatto_UnderstandingConstraints_GDC2014.pdf) | How real game physics engines solve contacts and joints; for anything with ropes, hinges or stacked blocks. | Free to read |
| [Red Blob Games: hexagonal grids](https://redblobgames.com/grids/hexagons) and [Amit’s A\* pages](https://theory.stanford.edu/~amitp/GameProgramming/) | Grids, coordinates and pathfinding explained with interactive diagrams. The site is also a model for teaching maths interactively. | Free to read |
| [Inigo Quilez: distance functions](https://iquilezles.org/articles/distfunctions) | Building shapes and scenes from pure maths (signed distance fields); a way to make maths itself the art. | Free to read |

**Worth buying or borrowing**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Visual Complex Analysis (Needham)](https://mitpressbookstore.mit.edu/book/9780192868923) | Complex numbers as rotations and flows, all in pictures; rich source of visual puzzles. | Paid |
| [Purcell & Morin, Electricity and Magnetism](https://www.cambridge.org/9781107014022) | The best undergraduate E&M text; use MIT 8.02 where no copy is at hand. | Paid |

**Rigorous textbooks and problem sets from top programmes**

These set the quality bar for any puzzle, lesson or problem in the game. Read a few problems from each before writing your own. A good problem here has these traits:

- **Well posed:** it gives everything needed, asks one clear thing and has one answer that can be checked.
- **Full depth:** it uses calculus, linear algebra or differential equations where the physics needs them, and never hides a step behind “it can be shown”.
- **Checkable:** the solution tests units, limiting cases and symmetry, so a wrong answer shows itself.
- **Built in stages:** an easy case comes first, and each part leans on the last, which maps well onto levels.
- **More than one view:** the same idea appears as an equation, a picture and a number.

| Reference | Where it is taught | What makes it good | Free route | Licence |
| --- | --- | --- | --- | --- |
| Kleppner & Kolenkow, An Introduction to Mechanics | MIT 8.012, honours first-year mechanics | Calculus and vectors from page one, rotating frames and rigid bodies; problems demand a real setup and a clean derivation. | [8.012 problem sets](https://ocw.mit.edu/courses/8-012-physics-i-classical-mechanics-fall-2008/pages/assignments) | Book paid; OCW CC BY-NC-SA |
| Morin, Introduction to Classical Mechanics | Harvard Physics 16 | Hundreds of problems graded by difficulty, each with a full solution that checks limiting cases. | [Morin’s books page](https://davidmorin.physics.fas.harvard.edu/books) has sample chapters and extras | Paid |
| Georgi, The Physics of Waves | Harvard | Builds waves from coupled oscillators, with normal modes as eigenvectors; linear algebra and differential equations working together. | [Author’s free files](https://sites.harvard.edu/hgeorgi/physics-of-wave-files), [LibreTexts edition](<https://phys.libretexts.org/Bookshelves/Waves_and_Acoustics/The_Physics_of_Waves_(Goergi)>) | Free to read |
| Sussman & Wisdom, Structure and Interpretation of Classical Mechanics | MIT 6.946 and 12.620 | Lagrangian and Hamiltonian mechanics written as runnable code, so no step can be skipped; the textbook closest to how a game computes physics. | [MIT HTML edition](https://groups.csail.mit.edu/mac/users/gjs/6946/sicm-html/book-Z-H-1.html), [open-access edition](https://library.oapen.org/handle/20.500.12657/26048) | Open access |
| Tong, Classical Dynamics and Vector Calculus | Cambridge Mathematical Tripos | Lecture notes with example sheets; vector calculus taught through fluids and fields. | [Dynamics](https://davidtong.org/teaching/classical-dynamics/), [Vector Calculus](https://davidtong.org/teaching/vector-calculus/) | Free to read |
| MIT 8.04 Quantum Physics I (Zwiebach) | MIT | Complete notes, problem sets and exams; careful with operators and the linear algebra underneath. | [OCW course](https://ocw.mit.edu/courses/8-04-quantum-physics-i-spring-2016/) | CC BY-NC-SA |
| MIT 18.03SC Differential Equations | MIT | Linear equations, Fourier series and Laplace transforms, with small interactive applets (mathlets) beside the problems. | [OCW course](https://www.ocw.mit.edu/courses/18-03sc-differential-equations-fall-2011) | CC BY-NC-SA |
| Strogatz, Nonlinear Dynamics and Chaos | Cornell; MIT 18.353J | Phase portraits, bifurcations and chaos reasoned out geometrically; rich in systems that surprise. | [18.353J problem sets](https://ocw.mit.edu/courses/18-353j-nonlinear-dynamics-i-chaos-fall-2012/pages/assignments) | Book paid; OCW CC BY-NC-SA |
| Axler, Linear Algebra Done Right (4th edition) | Proof-based linear algebra courses widely | Operators and eigenvalues without determinants first; short, exact proofs. | [Free edition](https://linear.axler.net/), [direct PDF](https://linear.axler.net/LADR4e.pdf) | CC BY-NC |
| Treil, Linear Algebra Done Wrong | Brown | A rigorous free companion with more matrix work and applications. | [Author’s page](https://sites.google.com/a/brown.edu/sergei-treil-homepage/linear-algebra-done-wrong) | Free to read |
| Spivak, Calculus, and Apostol, Calculus | Harvard Math 55, Caltech Ma 1, Chicago | Calculus built from axioms; the exercises teach proof as much as computation. | None free; [Spivak](https://mathpop.com/products/calculus-4th-edition), [Apostol](https://gov.wiley.com/WileyCDA/WileyTitle/productCd-0471000051,descCd-tableOfContents.html) | Paid |
| Griffiths, Electrodynamics and Quantum Mechanics; Schroeder, Thermal Physics; Boas, Mathematical Methods | Standard upper-level texts across top US programmes | Clear derivations and deep problem sets for E&M, quantum, statistical physics and the maths toolbox. | [Griffiths, Electrodynamics](https://www.cambridge.org/highereducation/product/FD23E188E2BDCDB40199CFE3386EC08F), [Schroeder](https://physics.weber.edu/thermal), [Boas](https://gov.wiley.com/WileyCDA/WileyTitle/productCd-0471198269.html) | Paid |

**Problem collections**

| Collection | What makes it good | Where to read | Licence |
| --- | --- | --- | --- |
| Cambridge Tripos past papers | Short, exact, multi-part questions that climb from a definition to a hard result; a model for staged puzzles. | [Past papers](https://www.maths.cam.ac.uk/undergrad/pastpapers) | Free to read |
| Putnam competition archive | Twelve hard maths problems a year with solutions; short statements hiding deep ideas. | [Kedlaya’s archive](https://kskedlaya.org/putnam-archive/) | Free to read |
| Kevin Zhou’s physics olympiad handouts | Problems ordered by difficulty, with full solutions and notes on technique; a model of how to sequence problems. | [Syllabus](https://knzhou.github.io/handouts/Syllabus.pdf), [Mechanics 1](https://knzhou.github.io/handouts/M1.pdf) | Free to read |
| Mahajan, Street-Fighting Mathematics | Estimation, dimensions and easy cases, the habits that catch errors in a rigorous answer. | [Free PDF on MIT OCW](https://ocw.mit.edu/courses/18-098-street-fighting-mathematics-january-iap-2008/resources/mit18_098iap08_text_pdf/) | CC BY-NC-SA |
| Morin, Problems and Solutions in Introductory Mechanics | Hundreds of mechanics problems with complete solutions. | [Morin’s books page](https://davidmorin.physics.fas.harvard.edu/books) | Paid |
| Princeton Problems in Physics with Solutions (Newbury and others) | Problems from Princeton’s graduate preliminary exams. | [Princeton University Press](https://press.princeton.edu/isbn/9781400873142) | Paid |
| Lim Yung-Kuo (ed.), Major American Universities PhD Qualifying Questions and Solutions | Qualifying-exam problems from Berkeley, Columbia, MIT, Princeton and others, by subject. | [World Scientific series page](https://worldscientific.com/worldscibooks/10.1142/4139) | Paid |

From the Russian tradition, Irodov’s Problems in General Physics ([Open Library record](https://openlibrary.org/works/OL4544687W)) is the classic book of hard, compact problems across all of introductory physics; check the licence of any edition before reuse. Kvant, in the Non-English section, comes from the same school.

**Visual and interactive problems**

| Source | What makes it good | Where to see it | Licence |
| --- | --- | --- | --- |
| 3Blue1Brown | Shows what each operation does geometrically, as motion; a model for turning a proof into an animation. | [Linear algebra series](https://3blue1brown.com/topics/linear-algebra) | Free to watch |
| PhET simulations (University of Colorado Boulder) | Each simulation is tested with students and built around a common wrong intuition. | [PhET](https://phet.colorado.edu/) | CC BY-NC 4.0; versions before March 29, 2026 were CC BY 4.0 |
| Falstad applets | Live ripple tanks, circuits and quantum states where the physics itself is the toy. | [Falstad maths and physics](https://www.falstad.com/mathphysics.html) | Free to use; check terms before reuse |
| Seeing Theory (Brown) | Probability and statistics taught through interactive visuals. | [Seeing Theory](https://seeing-theory.brown.edu/) | Free to read |
| Quantum Country | A quantum primer with review questions built into the text and spaced over days; a model for in-game review. | [Quantum Country](https://quantum.country/) | Free to read |

**How good teaching and problems are built**

| Source | Idea to take | Where to read | Licence |
| --- | --- | --- | --- |
| Pólya, How to Solve It | Understand the problem, make a plan, carry it out, look back; a ready-made ladder of hints. | [Princeton University Press](https://press.princeton.edu/books/paperback/9780691164076/how-to-solve-it) | Paid |
| Context-rich problems (University of Minnesota) | Problems written as real situations with no symbols given, so the solver must choose the physics; close to quest design. | [Introduction](https://groups.physics.umn.edu/physed/Research/CRP/crintro.html), [PhysPort guide](https://www.physport.org/methods/Context_Rich_Problems) | Free to read |
| Peer Instruction and ConcepTests (Mazur, Harvard) | Short conceptual questions that expose a wrong intuition before any maths; good checkpoints between levels. | [Mazur group](https://mazur.harvard.edu/research-areas/peer-instruction) | Free to read |
| Sinha and Kapur, When Problem Solving Followed by Instruction Works: Evidence for Productive Failure (2021) | Meta-analysis of 53 studies (166 comparisons) finding problem-solving before instruction beats tell-and-practice (Hedge's g 0.36, rising to 0.37 to 0.58 under high-fidelity Productive Failure), backing let-them-try-first puzzles. Trends ran the other way for second to fifth graders and for domain-general skills. | [ERIC record](https://eric.ed.gov/?id=EJ1308129) | Free to read |
| Brahmia, Boudreaux and Kanim, Developing Mathematical Creativity with Physics Invention Tasks (2017) | Uses Inventing with Contrasting Cases so learners construct physical quantities and units from paired situations before seeing the textbook formula, building transfer to unfamiliar problems. | [arXiv](https://arxiv.org/abs/1602.02033) | Free to read |

**Flight: thrown balls, cannon shot and rockets**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [NASA Glenn, Ballistic Flight Equations](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/ballistic-flight-equations/) | Height, speed and range of a body thrown without drag, each formula derived on one short page. The baseline to compare a real shot against. | PD (US government) |
| [OpenRocket technical documentation (Niskanen)](https://openrocket.info/documentation.html) | How a real rocket simulator works: stability, drag of noses and fins, wind and air models, and flights compared with measured ones. The engineer's side of a rocket puzzle. | CC BY-SA 3.0 |
| [MIT 16.50 Introduction to Propulsion Systems](https://ocw.mit.edu/courses/16-50-introduction-to-propulsion-systems-spring-2012/) | An undergraduate engineering course on rocket and jet engines with ten problem sets and their solutions, for harder problems than a physics textbook sets. | CC BY-NC-SA 4.0 |
| [Galileo, Two New Sciences (Crew and de Salvio translation, 1914)](https://archive.org/details/dialoguesconcern00galiuoft) | The talk among three friends that first proves a thrown body follows a parabola. A model for teaching a proof through argument. | PD (US) |
| [Plume and ground, NASA and JPL (2011)](https://ntrs.nasa.gov/citations/20110014613) | What a landing rocket's exhaust does to the ground on worlds with thin air or none, and at which nozzle pressures the ground feels it most. For landings that leave a true mark. | Check: NASA report, "Public Use Permitted" |
