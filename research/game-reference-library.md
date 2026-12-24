# Python Desk game reference library

> Exported on Dec 24, 2026 from the project owner's private Claude Doc, which stays the working copy. Re-export this file after large edits there.

## How to use this library

This is a toolkit of references for the people and agents building the Python Desk game: pick from it to give the game physics that feels true, and objects, places, art and sound that feel unlike any other game. No written design for the game existed when this was compiled, so the picks suit a physics-and-maths game in general; trim them once the genre and setting are set. Find your role in “Start here by role” below and read only the sections it lists; the rest is there when a task needs it.

- **Reuse vs study:** every entry carries a licence tag. Only **Reuse** items can go into the game as assets or text. **Study** items are for learning ideas, mood and mechanics; never copy their art, music, levels or text.
- **Licence tags:** **PD** = public domain. **CC0** = free for any use, no credit needed. **CC BY** = free with credit. **CC BY-SA** = free with credit, and changes must share the same licence. **CC BY-NC** = credit, no commercial use. **Free to read** = free online, but copyrighted. **Paid** = buy or borrow.
- **Check each item’s own page:** museums mark licence per object, and Freesound marks it per sound. A PD painting photographed by a museum can still carry the museum’s own terms, so record the source and licence of every asset you take in a credits file.
- **Start small:** each section opens with the two or three picks most worth a first look.

**Now and later.** The library is chosen for what the game could become, not only what it is today. Many entries look ahead on purpose: advanced physics (Tong’s notes, Egan’s alternate universes), new kinds of space (HyperRogue, 4D games, Flatland), a full computer-building track (Turing Complete), 3D worlds (Poly Haven, Smithsonian 3D scans), procedural sound (Designing Sound) and space settings (NASA colony art, Atomic Rockets). The science fiction section marks each entry **Now** or **Later**; elsewhere, treat anything beyond the current physics and maths chapters as a later direction.

**Links.** Every link was checked on Dec 23 or 24, 2026, and goes straight to the source: the book or its publisher, the scan, the course page, the museum record or the official site. Go to the link rather than searching for the title. An encyclopedia article appears only where the subject is a place, object or idea with no better page of its own, and it is named as an overview. Paid books link to the publisher’s page. If a link breaks, search the exact title and the holding institution named beside it. One exception: the BBC Sound Effects archive blocks automated checks, so its address comes from news coverage of the archive.

**Minority cultures and niche topics come first.** This is a standing priority for every worker. When you choose references for any part of the game, look first at minority, Indigenous, diaspora and small-language traditions and at niche subjects, not only the best-known canon. When you add to this library, fill a thin region, people or topic before adding another familiar one, and list what is still thin under *Open questions and limits*. Name each culture you draw from, and follow the respect note at the start of *World traditions*.

## Start here by role

Each worker reads only its own row: the sections listed and the first picks. Everything else is optional.

| Role | Building | Read these sections | First picks |
| --- | --- | --- | --- |
| Physics and maths content | Puzzles, facts, worked answers, in-game explanations | Physics and maths (rigorous textbooks and problem sets first for puzzles and lessons); Non-English (physics and maths table); World traditions (maths and physics rows); Music theory (tuning and acoustics table) | OpenStax University Physics, MIT 8.02 notes, Kvant’s problem archive, sangaku and Līlāvatī puzzles |
| Simulation and engine code | Game loop, physics, grids, procedural shapes | Physics and maths (“Making physics run in a game”); Gameplay (design books) | Gaffer on Games, The Nature of Code, Game Programming Patterns |
| Game and systems design | Mechanics, progression, puzzles, economy | Gameplay; Science fiction (games table) | Outer Wilds, Opus Magnum, Baba Is You, the Machinations chapter |
| Art direction and visuals | Look, palette, UI, characters, props | Visual design; Furniture and interiors; Niche art; Bestiaries; Non-English (art table); World traditions (art rows); Image banks | Obra Dinn’s 1-bit notes, Haeckel’s plates, the Public Domain Image Archive, Met Open Access |
| World, props and level building | Machines, objects, places, landmarks | Tools and architecture; Furniture and interiors; Sacred sites; World traditions; Niche art | 507 Mechanical Movements, Piranesi’s Imaginary Prisons, Jantar Mantar, Borobudur |
| Creatures | Animals, monsters, beings | Bestiaries (including the sea and land tables); World traditions (creature rows) | Aldrovandi, Renard’s fish, the Shan Hai Jing, Sekien’s yokai |
| Story and lore | Setting, invented texts, ciphers, myths | Niche art; Bestiaries; World traditions; Science fiction; Non-English; Sacred sites; Furniture and interiors | Atalanta Fugiens, the Voynich Manuscript, Flatland, the Motif-Index of Folk-Literature |
| Audio and music | Sound effects, music, procedural sound | Music and sound; Music theory; Non-English (sound table); World traditions (sound rows) | Kenney audio packs, Tone.js, Designing Sound, the music of Outer Wilds |

Any worker about to put an asset into the game also reads “How to use this library” above for the licence rules.

**Tools.** Anyone who builds, checks or profiles the game, in code, art or sound, also reads the [agent tools guide](agent-tools.md). It names the tools to adopt first (Playwright MCP and a physics check harness), says agents may install what a tool needs or build reusable tools of their own, and gives the guardrails for both.

**Sections, in order:** Physics and maths references · Visual design and art direction · Gameplay mechanics, systems and games to study · Tools, machines, trinkets, inventions and architecture · Furniture and interiors across cultures and periods · Niche art · Sacred sites, observatories and historic science places · Bestiaries, monsters and folklore · Science fiction and speculative design · Non-English references worth porting · World traditions: Africa, Oceania, the Americas and Asia · Music, sound effects and sound design · Music theory across times and cultures · Image banks, maps, fonts and free 3D assets · Open questions and limits.

## Physics and maths references

First picks: OpenStax University Physics for any fact a puzzle rests on, The Nature of Code for turning that physics into moving things on screen, and Gaffer on Games before writing the game loop. For puzzles and lessons, also read the rigorous textbooks and problem sets at the end of this section. Every entry carries its licence.

**Textbooks to check the physics and maths against**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [OpenStax University Physics, vols 1 to 3](https://openstax.org/books/university-physics-volume-1/pages/preface) | Calculus-based intro physics in clear sections; the safest source for numbers, worked examples and puzzle answers. | CC BY, reuse with credit |
| [Light and Matter (Crowell)](https://lightandmatter.com/lm) | A second intro text with a lot of hand-drawn figures and conceptual questions that make good in-game riddles. | CC BY-SA |
| [MIT 8.02 Electricity and Magnetism](https://www.ocw.mit.edu/courses/8-02-physics-ii-electricity-and-magnetism-spring-2007/pages/syllabus) and the [TEAL course notes](https://web.mit.edu/8.02t/www/coursedocs/overview/book.htm) | The free stand-in for Purcell & Morin that the physics helper already needs; strong on field-line pictures. | OCW: CC BY-NC-SA |
| [MIT TEAL field visualizations](https://web.mit.edu/viz/EM/visualizations/coursenotes/) | Animated field and charge visualizations; a direct model for how fields could look and move in the game. | Study |
| [Feynman Lectures on Physics](https://www.feynmanlectures.caltech.edu) | Intuition-first explanations, good for in-game lore, a mentor character’s voice or a puzzle’s “aha”. | Free to read, copyrighted |
| [David Tong’s lecture notes](https://davidtong.org/teaching/) | Cambridge notes from mechanics to field theory; for late-game or advanced content. [Electromagnetism](https://davidtong.org/teaching/electromagnetism/) is a free Purcell-level companion. | Free to read |
| [MIT 18.06SC Linear Algebra (Strang)](https://www.ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011) | Strang’s lectures and notes, the free route to the Strang material the maths helper wanted. | OCW: CC BY-NC-SA |
| [Book of Proof (Hammack)](https://www.people.vcu.edu/~rhammack/BookOfProof/indexRED.html) | Sets, logic and proof; fits proof-style puzzles where the player builds an argument step by step. | CC BY-NC-ND, read only |
| [Byrne’s Euclid, interactive edition](https://www.c82.net/euclid/) | Euclid drawn in coloured shapes instead of letters (1847). Both a maths source and a striking visual style for geometry. | Original PD; check the site’s terms for the redraw |
| [Sangaku temple geometry](https://en.wikipedia.org/wiki/Sangaku) | Edo-period Japanese geometry problems painted on wooden tablets and hung in shrines; ready-made in-world puzzles with a beautiful look. [More on the solving methods](https://arxiv.org/pdf/1701.08815). | Problems are old and free to use; check image licences |

**Making physics run in a game**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [The Nature of Code (Shiffman)](https://natureofcode.com/) | Forces, oscillation, particles, flocking and cellular automata, coded step by step in JavaScript; the closest fit for a browser game. | CC BY-NC-SA |
| [Gaffer on Games: Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/) and [Integration Basics](https://gafferongames.com/post/integration_basics/) | Why a game’s physics drifts or explodes and how to keep it stable; read before writing the game loop. | Free to read |
| [Erin Catto’s Box2D talks](https://box2d.org/files/ErinCatto_SequentialImpulses_GDC2006.pdf), plus [Understanding Constraints](https://box2d.org/files/ErinCatto_UnderstandingConstraints_GDC2014.pdf) | How real game physics engines solve contacts and joints; for anything with ropes, hinges or stacked blocks. | Free to read |
| [Red Blob Games: hexagonal grids](https://redblobgames.com/grids/hexagons) and [Amit’s A\* pages](https://theory.stanford.edu/~amitp/GameProgramming/) | Grids, coordinates and pathfinding explained with interactive diagrams. The site is also a model for teaching maths interactively. | Free to read |
| [Inigo Quilez: distance functions](https://iquilezles.org/articles/distfunctions) | Building shapes and scenes from pure maths (signed distance fields); a way to make maths itself the art. | Free to read |

**Worth buying or borrowing**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Visual Complex Analysis (Needham)](https://mitpressbookstore.mit.edu/book/9780192868923) | Complex numbers as rotations and flows, all in pictures; rich source of visual puzzles. | Paid |
| [Purcell & Morin, Electricity and Magnetism](https://www.cambridge.org/9781107014022) | The helper’s preferred E&M text; add a copy when you can, and use MIT 8.02 until then. | Paid |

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
| PhET simulations (University of Colorado Boulder) | Each simulation is tested with students and built around a common wrong intuition. | [PhET](https://phet.colorado.edu/) | CC BY |
| Falstad applets | Live ripple tanks, circuits and quantum states where the physics itself is the toy. | [Falstad maths and physics](https://www.falstad.com/mathphysics.html) | Free to use; check terms before reuse |
| Seeing Theory (Brown) | Probability and statistics taught through interactive visuals. | [Seeing Theory](https://seeing-theory.brown.edu/) | Free to read |
| Quantum Country | A quantum primer with review questions built into the text and spaced over days; a model for in-game review. | [Quantum Country](https://quantum.country/) | Free to read |

**How good teaching and problems are built**

| Source | Idea to take | Where to read | Licence |
| --- | --- | --- | --- |
| Pólya, How to Solve It | Understand the problem, make a plan, carry it out, look back; a ready-made ladder of hints. | [Princeton University Press](https://press.princeton.edu/books/paperback/9780691164076/how-to-solve-it) | Paid |
| Context-rich problems (University of Minnesota) | Problems written as real situations with no symbols given, so the solver must choose the physics; close to quest design. | [Introduction](https://groups.physics.umn.edu/physed/Research/CRP/crintro.html), [PhysPort guide](https://www.physport.org/methods/Context_Rich_Problems) | Free to read |
| Peer Instruction and ConcepTests (Mazur, Harvard) | Short conceptual questions that expose a wrong intuition before any maths; good checkpoints between levels. | [Mazur group](https://mazur.harvard.edu/research-areas/peer-instruction) | Free to read |

## Visual design and art direction

First picks: Lucas Pope’s notes on the 1-bit look of Return of the Obra Dinn, which shows how one strong rule can carry a whole game’s art, and Haeckel’s plates as a free, reusable source of natural geometry. Byrne’s Euclid (in the physics and maths section) belongs here too as a ready-made style for diagrams.

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Lucas Pope on Obra Dinn’s 1-bit style](https://blog.playstation.com/archive/2019/10/17/lucas-pope-on-return-of-the-obra-dinns-art-style) and the [dither-punk write-up](https://www.gamedeveloper.com/design/lucas-pope-and-the-rise-of-the-1-bit-dither-punk-aesthetic) | Two colours and dithering made a distinctive, cheap-to-render look that reads like an old engraving. | Study |
| [Monument Valley design notes](https://gamedeveloper.com/design/making-the-impossible-possible-in-i-monument-valley-i-) | Escher-style impossible geometry turned into a mechanic; a model for maths-driven level art. | Study |
| [The visual tapestry of Chants of Sennaar](https://gamedeveloper.com/design/deep-dive-the-visual-tapestry-of-i-chants-of-sennaar-i-) | Flat colour, bold line and invented scripts that the player learns to read; fits a game where symbols carry meaning. | Study |
| [The Witness: designing environments](https://www.fletcher.studio/blog/2017/5/26/the-witness-designing-video-game-environments) and its [architecture notes](https://gameinformer.com/games/the_witness/b/pc/archive/2011/12/06/architecture-of-the-witness) | How a puzzle world uses real architects and sight lines to teach without words. | Study |
| [Haeckel, Kunstformen der Natur (100 plates, 300 dpi scans)](https://archive.org/details/KunstformenDerNaturErnstHaeckel) | Radiolarians, jellyfish and crystals drawn as symmetric ornament; ideal for creatures, machines and UI borders. Also on the [Biodiversity Heritage Library](https://www.biodiversitylibrary.org/bibliography/87040). | PD, reuse |
| [Lospec palette list](https://lospec.com/palette-list) | Thousands of curated limited palettes, searchable by mood; [a CC0 tag](https://lospec.com/palette-list/tag/cc0) for palettes released outright. | Varies per palette |

## Gameplay mechanics, systems and games to study

First picks: Outer Wilds for a world run by real physics where knowledge is the only upgrade, Opus Magnum for machines the player designs, and the Machinations chapter for balancing any resource system. All games here are for study only: borrow the idea behind a mechanic, never its levels, art or names.

**Games, grouped by what to learn from them**

| Game | What to learn from it | Where to read about it |
| --- | --- | --- |
| Outer Wilds | A solar system on real orbital physics, where the player progresses only by understanding it. | [Game Developer: how it piques curiosity](https://www.gamedeveloper.com/design/live-die-repeat-how-i-outer-wilds-i-piques-curiosity-in-an-ambivalent-solar-system), [Vice: making space physics fun](https://www.vice.com/en/article/how-outer-wilds-developers-mobius-digital-made-space-physics-fun) |
| Kerbal Space Program | Orbital mechanics learned through failure; already used to teach Kepler’s laws in classrooms. | [Study on teaching with it](https://arxiv.org/html/2508.13259) |
| Opus Magnum | Alchemy-themed machine building, scored on cost, speed and size so every puzzle has many answers. | [Steam page](https://store.steampowered.com/app/558990/Opus_Magnum) |
| Turing Complete | Build a working computer from logic gates, one puzzle at a time; a model for a long, layered curriculum. | [Steam page](https://store.steampowered.com/app/1444480/Turing_Complete) |
| Baba Is You | The rules are objects the player pushes around; logic and grammar as the mechanic. | [Designing its rule system](https://www.gamedeveloper.com/design/designing-i-baba-is-you-i-s-delightfully-innovative-rule-writing-system) |
| Euclidea | Compass-and-straightedge constructions, scored on fewest moves; geometry as pure puzzle. | [euclidea.xyz](https://euclidea.xyz/), plus a [Python clone](https://github.com/mirefek/py_euclidea/) |
| HyperRogue | A whole game set on the hyperbolic plane; shows non-Euclidean geometry can be felt, not just shown. | [Paper on its geometry](https://www.researchgate.net/profile/Dorota-Celinska-Kopczynska/publication/336702574_HyperRogue_Playing_with_Hyperbolic_Geometry/links/5dae0eb2299bf111d4bf8e60/HyperRogue-Playing-with-Hyperbolic-Geometry.pdf), [itch.io](https://zenorogue.itch.io/hyperrogue) |
| Noita | Every pixel simulated (sand, liquids, fire, gas); emergent chemistry from simple local rules. | [GDC talk on its tech and design](https://gdcvault.com/play/1025695/Exploring-the-Tech-and-Design) |
| Poly Bridge | Structural engineering as a sandbox, with stress shown in colour. | [Steam page](https://store.steampowered.com/app/367450/Poly_Bridge/) |
| Shapez | Automation and factory logic with abstract shapes; scales from one machine to huge systems. | [Steam page](https://store.steampowered.com/app/1318690) |
| Braid | Each world bends time in a different way; one twist per world, fully explored. | [Design lesson](https://www.gamedeveloper.com/design/design-lesson-101---em-braid-em-) |
| The Witness | Teaches its own puzzle language with no words; see the visual design section. | [Environment design](https://www.fletcher.studio/blog/2017/5/26/the-witness-designing-video-game-environments) |

**Design books and tools**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Machinations chapter, Game Mechanics: Advanced Game Design (Adams and Dormans)](https://ptgmedia.pearsoncmg.com/imprint_downloads/peachpit/peachpit/samplechapters/0321820274/0321820274_gamemechanics_ch05section.pdf) | A diagram language for resources, flows and feedback loops; draw the economy before building it. | Free sample chapter; book paid |
| [Game Programming Patterns (Nystrom)](https://gameprogrammingpatterns.com/contents.html) | Game loop, update method, state machines and more, explained plainly; the coding companion to everything above. | Free to read |
| [The Art of Game Design: A Book of Lenses (Schell)](https://www.routledge.com/The-Art-of-Game-Design-A-Book-of-Lenses-Third-Edition/Schell/p/book/9781315208435) | About 100 question “lenses” for reviewing any design; good checklist for review passes. | Paid |
| [A Theory of Fun for Game Design (Koster)](https://www.oreilly.com/library/view/theory-of-fun/9781449363208/) | Fun as learning patterns; directly relevant to a game that teaches. | Paid |

## Tools, machines, trinkets, inventions and architecture

First picks: 507 Mechanical Movements for animated mechanisms that could become in-game parts, Cornell’s Reuleaux models for real teaching machines, and Piranesi’s Imaginary Prisons for impossible interior spaces. Most of the source drawings are old enough to be public domain.

**Machines, instruments and inventions**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [507 Mechanical Movements, animated](https://507movements.com/about.html) | Henry T. Brown’s 1868 catalogue of gears, cams, linkages and escapements, many animated; a parts bin for contraptions. | Book PD; check site for animations |
| [Cornell Reuleaux kinematic models (KMODDL)](https://digital.library.cornell.edu/collections/kmoddl/about) | 19th-century brass teaching models of mechanisms, photographed and simulated; perfect “museum of machines” material. See also the [Reuleaux Collection page](https://www.duffield.cornell.edu/mae/reuleaux-collection/). | Check per item |
| [Ramelli’s Theatre of Machines (1588)](https://publicdomainreview.org/collection/agostino-ramelli-theatre-of-machines/) and the [full scan](https://digital.sciencehistory.org/works/4b29b614k) | Pumps, mills, siege engines and the famous [book wheel](https://digital.sciencehistory.org/works/w6634396g); Renaissance engineering as spectacle. | PD |
| [Al-Jazari’s Ingenious Mechanical Devices](https://publicdomainreview.org/collection/arabic-machine-manuscript/) | 1206 book of automata, water clocks and pumps with painted diagrams; machines and art in one. | PD |
| [Diderot’s Encyclopédie plates (ARTFL plate search)](https://artfl-iiif.uchicago.edu/encyc_plate_search) | Thousands of 18th-century engravings of trades, tools and workshops; a whole crafting system’s worth of objects. | PD |
| [Antikythera mechanism research (NYU ISAW)](https://isaw.nyu.edu/research/antikythera-mechanism) and [the 2021 reconstruction paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC7955085) | An ancient Greek gear computer for the sky; an ideal “lost device” the player could rebuild. | Paper open access; study |
| [Su Song’s astronomical clock tower](https://en.wikipedia.org/wiki/Su_Song) | 11th-century Chinese water-driven clock tower with armillary sphere and escapement. | Study |
| [Oxford astrolabe catalogue (History of Science Museum)](https://www.mhs.ox.ac.uk/astrolabe/catalogue/) | Detailed records of Islamic and European astrolabes; beautiful working instruments for navigation or star puzzles. | Check per item |
| [Jansen’s linkage (Strandbeest legs)](https://en.wikipedia.org/wiki/Jansen%27s_linkage) and [MathWorld](https://mathworld.wolfram.com/JansenLinkage.html) | A walking mechanism from 11 rods; easy to simulate and fascinating to watch. Theo Jansen’s beasts themselves are study only. | Mechanism free; study the art |
| [The Secret Life of Machines (Tim Hunkin)](https://en.wikipedia.org/wiki/The_Secret_Life_of_Machines) | Hand-drawn, funny explanations of how everyday machines work; a tone model for explaining tech in-game. | Study |

**Architecture and imagined spaces**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Piranesi, Carceri d’invenzione (Met)](https://www.metmuseum.org/art/collection/search/337725) and the [Digital Piranesi](https://scalar.usc.edu/works/piranesidigitalproject/carceri-dinvenzione) | Vast impossible prison interiors with stairs, wheels and chains; level design that feels mechanical and endless. | PD; Met marks open-access images |
| [Boullée’s Cenotaph for Newton (Library of Congress)](https://www.loc.gov/item/2021669836/) | A 1784 design for a hollow sphere that is a model of the cosmos, honouring Newton; a ready-made landmark for a physics game. | Check LOC rights note |
| [Gaudí’s hanging chain models](https://www.dezeen.com/2026/06/16/colonia-guell-hanging-models-gaudi-centenary/) and [the maths of funicular curves](https://link.springer.com/article/10.1007/s00004-023-00655-x) | Arches found by hanging chains upside down; physics directly shaping architecture, easy to turn into a puzzle. | Study |
| [Islamic geometric design (Eric Broug’s GeoGebra constructions)](https://www.geogebra.org/m/dtdza7gp) | Step-by-step compass constructions of star patterns; tiles, floors and doors built from real geometry. | Patterns free; check GeoGebra terms |
| [Chand Baori stepwell](https://en.wikipedia.org/wiki/Chand_Baori) | 3,500 steps arranged in a deep geometric well; a striking descending level. | Study |
| [Yingzao Fashi, the 1103 Chinese building manual](https://en.wikipedia.org/wiki/Yingzao_Fashi) | Modular timber rules and interlocking bracket sets; a building system with built-in maths, good for a construction mechanic. | Study |

## Furniture and interiors across cultures and periods

**For:** Art direction and visuals; World, props and level building; Story and lore. Physics and maths content can skip this section.

**First picks:** the Gubbio studiolo for a ready-made “scholar’s study” room full of instruments, Petronella Oortman’s dolls’ house for a whole furnished home in one cabinet, and the Science History Institute’s Fisher Collection for alchemists’ laboratories. All three have public-domain images.

How to read this section: the licence tags follow “How to use this library” above (PD, CC0, CC BY, Study and so on). A scan of an old book is marked PD when the book is long out of copyright, but a library can still attach its own terms to its scan, so record the source of anything you take. “Now” means useful for the rooms, props and study spaces the game is likely to need first; “Later” means a direction for new regions, eras or cultures.

**Pattern books and design treatises (public-domain plates for props)**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Chippendale, *The Gentleman and Cabinet-Maker’s Director* (1754), Smithsonian Libraries](https://library.si.edu/digital-library/book/gentlemancabine00chip), with the Met’s [essay on the Director](https://www.metmuseum.org/toah/hd/tcgc/hd_tcgc.htm) | 160 engraved designs for chairs, bookcases, desks and Chinese and Gothic fancies; a catalogue of drawable 18th-century furniture. | CC0 (Smithsonian scan) | Now |
| [Hepplewhite, *The Cabinet-Maker and Upholsterer’s Guide* (1788), Met record](https://www.metmuseum.org/art/collection/search/700240) | Lighter Neoclassical chairs, sideboards and shield backs; the plate images shown are downloadable. The full book is not on this page. | PD (Met Open Access) | Later |
| [Sheraton, *The Cabinet-Maker and Upholsterer’s Drawing-Book* (1793), Internet Archive](https://archive.org/details/cabinetmakerupho00sher_0/mode/2up) | Full scan with plates, including Sheraton’s perspective lessons and trick furniture with hidden mechanisms; good for puzzle desks and secret drawers. | PD book | Now |
| [Roubo, *L’Art du menuisier* (1769–75), overview](https://en.wikipedia.org/wiki/Andr%C3%A9_Jacob_Roubo) | 383 engraved plates on joinery, coaches, cabinetmaking and marquetry; the workbench-and-tools view of furniture. Scans of the plates are linked from the article but were not checked. | PD book; article CC BY-SA | Now |
| [Thomas Hope, *Household Furniture and Interior Decoration* (1807), full PDF](https://ia801507.us.archive.org/13/items/Householdfurnit00Hope/Householdfurnit00Hope.pdf), with the [Met’s record and plates](https://www.metmuseum.org/art/collection/search/351777) | Regency rooms styled as Egyptian, Greek and Indian fantasies; a model for themed rooms that mix cultures on purpose. | PD book | Later |
| [Percier and Fontaine, *Recueil de décorations intérieures* (Internet Archive scan, 70 plates)](https://archive.org/details/gri_33125003480577/gri_33125003480577) and the [1812 edition on Europeana](https://www.europeana.eu/item/07931/diglit_percier1812) | Napoleonic Empire style: beds, thrones, bronzes, wall schemes; crisp line plates that suit an engraved art style. | PD (Archive scan); CC BY-SA 3.0 DE (Heidelberg scan) | Later |
| [Viollet-le-Duc, *Dictionnaire raisonné du mobilier français*, vol. 2 (1873–74)](https://archive.org/details/dictionnairerai02violuoft) | Medieval French furniture, utensils, musical instruments, games and tools, drawn by the restorer of Notre-Dame; the best single source for medieval rooms. | PD book | Later |
| [Owen Jones, *The Grammar of Ornament* (1856), full scan](https://archive.org/details/McGillLibrary-rbsc_grammar-ornament_elfNK1510J71856-22115), with the [Met’s article on it](https://www.metmuseum.org/perspectives/grammar-of-ornament) | 100 colour plates of ornament from Egypt, Greece, the Islamic world, India, China, the Celts and more; a pattern source for wallpapers, tiles and borders. | PD book | Now |
| [Eastlake, *Hints on Household Taste* (1869), Internet Archive](https://archive.org/details/hintsonhousehold00eastiala/page/88/mode/2up) | The Victorian reformer’s guide, with 34 plates of furniture, metalwork and wallpaper; sets a cluttered-versus-honest contrast. | PD book | Later |
| [Wharton and Codman, *The Decoration of Houses* (1897), Project Gutenberg](https://www.gutenberg.org/ebooks/40367) | A room-by-room guide (libraries, studies, ballrooms, nurseries) with illustrations; useful for how each room’s purpose shapes its layout. | PD (US) | Now |
| [Edward Morse, *Japanese Homes and Their Surroundings* (1886), Project Gutenberg](https://gutenberg.org/ebooks/52868) | Hundreds of line drawings of Japanese houses: sliding screens, alcoves, cabinets, gardens, joinery; a complete washitsu kit. | PD (US) | Later |

**Period rooms you can walk through (layouts and lighting)**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Studiolo from the Ducal Palace in Gubbio (ca. 1478–82), Met](https://www.metmuseum.org/art/collection/search/198556) | A small study whose inlaid wooden walls fake open cupboards full of instruments, books and scientific objects; perfect for a trompe-l’oeil puzzle room. | PD (Met Open Access) | Now |
| [Cubiculum from the Villa at Boscoreale (ca. 50–40 BCE), Met](https://www.metmuseum.org/art/collection/search/247017) | A whole Roman bedroom with painted architecture, grotto and townscapes; Roman domestic space beyond temples. | PD (Met Open Access) | Later |
| [The Damascus Room (1707), Met essay](https://www.metmuseum.org/toah/hd/dama/hd_dama.htm) | An Ottoman-era Syrian reception room with painted and gilded woodwork, stained-glass windows, muqarnas and calligraphy panels. | Free to read | Later |
| [Boiserie from the Hôtel de Varengeville (ca. 1736–52), Met](https://www.metmuseum.org/art/collection/search/202996) | Carved and gilded Rococo panelling with scrolls, flowers and long-necked birds; the reference for a lavish Rococo salon. | PD (Met Open Access) | Later |
| [The Lansdowne Dining Room (1766–69), Met essay](https://www.metmuseum.org/toah/hd/lans/hd_lans.htm) | Robert Adam’s Neoclassical room with stucco ceiling, column screen, sculpture niches and Chippendale furniture; Georgian order and symmetry. | Free to read | Later |
| [Shaker Retiring Room (ca. 1835), Met](https://www.metmuseum.org/about-the-met/collection-areas/the-american-wing/period-rooms/shaker-room), with the [Shaker furniture essay](https://www.metmuseum.org/toah/hd/shak/hd_shak.htm) | Built-in cupboards, peg rails and plain furniture; a calm, minimal room style that reads clearly in a game. | Free to read | Now |
| [Chinese Scholar’s Study (1797), Minneapolis Institute of Art](https://new.artsmia.org/programs/teachers-and-students/teaching-the-arts/artwork-in-focus/chinese-scholars-study) | “The Studio of Gratifying Discourse”: desk, rocks, root stand and lacquer; a Qing scholar’s room ready to adapt. | Study | Later |
| [Chinese period rooms, Philadelphia Museum of Art guide](https://philamuseum.libguides.com/period-rooms/east-asian/chinese) and [Iranian and Persian rooms guide](https://philamuseum.libguides.com/period-rooms/east-asian/iranian-persian) | A Ming palace reception hall, a coffered temple ceiling and scholar’s study panels; plus a Sasanian portal, Safavid tile court and a 17th-century Persian room. Each links to the object record. | Study; check each object | Later |
| [Dolls’ house of Petronella Oortman (ca. 1686–1710), Rijksmuseum](https://rijksmuseum.nl/en/collection/BK-NM-1010), with [10 things about it](https://www.rijksmuseum.nl/en/stories/10-things/story/10-things-about-petronella-s-doll-house) | A wealthy Amsterdam house in miniature: kitchen with running water, a library of 83 tiny books, linen room, nursery; a dollhouse-scale level layout. | PD (Public Domain Mark) | Now |
| [Thorne Miniature Rooms (1932–40), overview](https://en.wikipedia.org/wiki/Thorne_miniature_rooms) | About 100 rooms at 1:12 scale, Europe from the 13th century and America from the 17th century to the 1930s; a style guide in miniature. Most are at the Art Institute of Chicago. | Study | Later |
| [Rooms Through Time, Museum of the Home, London](https://www.museumofthehome.org.uk/whats-on/rooms-through-time) | One London living room shown from 1630 to a speculative 2049; how the same room changes across four centuries. | Study | Later |
| [Mackintosh House virtual tour, Hunterian, Glasgow](https://www.gla.ac.uk/hunterian/visit/our-venues/mackintosh-house/mackintosh-house-virtual-tour) | A 3D walk through the reassembled Mackintosh home: Glasgow Style white rooms, high-backed chairs, stencilled motifs. | Study | Later |
| [Case Study House #8 (1949), Eames Office](https://eamesoffice.com/the-work/case-study-house-8/) | The Eames house kept as they lived in it: steel-and-glass frame, books, objects and their own furniture; the mid-century modern reference. | Study | Later |

**Cultures and periods, by region**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Tutankhamun object cards, Griffith Institute](https://tutankhamun.griffith.ox.ac.uk/object-cards) | Howard Carter’s excavation cards for the tomb’s chests, beds, chairs and boxes; Egyptian furniture with an archaeologist’s notes attached. | © Griffith Institute; low-resolution downloads; Study | Later |
| [Canopy of Queen Hetepheres I (reproduction), MFA Boston](https://www.mfa.org/collections/object/canopy-of-queen-hetepheres-i-reproduction-148163) | A gilded portable bed-canopy from about 2575 BC, rebuilt from tomb remains; Old Kingdom furniture that folds and travels. | Study | Later |
| [Miniature furniture from a Ming tomb, Smarthistory](https://smarthistory.org/miniature-furniture-and-figurines-ming-tomb) and [Ming furniture in woodblock prints, Sotheby’s](https://www.sothebys.com/en/articles/at-home-in-ming-dynasty-china-a-golden-age-of-furniture-seen-in-woodblock-illustrations) | A complete set of 16th-century miniature household furniture, and woodblock scenes showing stools, couch-beds and incense stands in use. | Study | Later |
| [Korean munbangdo and chaekgeori paintings, Met essay](https://www.metmuseum.org/ja/essays/korean-chaekgeori-paintings) (English text) and [scholar’s studio objects, Smarthistory](https://smarthistory.org/?p=55411) | Joseon screens of books, brushes and inkstones stacked on shelves; illusionistic bookcases for a Korean study. | Free to read | Later |
| [Tansu chest from Sado Island, Brooklyn Museum](https://brooklynmuseum.org/opencollection/objects/111947) | A Meiji paulownia-and-iron chest of drawers; a usable prop with an open licence. | CC BY | Now |
| [Beyond the Throne: India’s seats and chairs, Google Arts & Culture](https://artsandculture.google.com/exhibit/beyond-the-throne-the-untold-story-of-india-s-seats-and-chairs/9AKiE_B1vhUNIA) and [silver throne chairs, V&A](https://collections.vam.ac.uk/item/O90873/throne-chairs-and-unknown/) | Indian seating from low stools and thrones through Indo-Islamic and colonial forms; the V&A pair is teak sheathed in silver. | Study; V&A images non-commercial only | Later |
| [Čehel Sotūn, Isfahan, Encyclopaedia Iranica](https://www.iranicaonline.org/articles/cehel-sotun) | The Safavid pavilion of painted halls and columns (1647); a Persian palace interior with its murals described. | Free to read | Later |
| [Gold in Asante courtly arts, Met essay](https://www.metmuseum.org/en/essays/gold-in-asante-courtly-arts) | The Golden Stool and the carved stools of Asante chiefs; a stool as a seat of power and soul, ideal for lore. | Free to read | Later |
| [Headrests, stools and chairs, SIU exhibition](https://conversation2art.siu.edu/headrests-stools-chairs) and [Abbink on southwest Ethiopian headrest-stools (PDF)](https://exchange.umma.umich.edu/system/local_files/files/000/000/199/original/Abbink__Artistry_and_Identity_in_the_Headrests_and_Stools_of_Southwest_Ethiopian_Peoples.pdf) | Ethiopian, Lobi, Ashanti and Kongo seats and headrests; the article explains forms, carving and what each says about its owner. | Study | Later |
| [Te Hau-ki-Tūranga meeting house, Te Ara](https://teara.govt.nz/en/interactive/43104/te-hau-ki-turanga-meeting-house) and a [papahou treasure box, Te Papa](https://collections.tepapa.govt.nz/object/147564) | An 1840s carved Māori house you can explore panel by panel, and a carved box for treasured items. Treat these as cultural treasures to learn from, not to copy. | Te Ara text CC BY-NC 3.0 NZ; Te Papa image all rights reserved; Study | Later |
| [Tlingit house partition (about 1840), Denver Art Museum](https://denverartmuseum.org/object/1951.315A-E) and [Northwest Coast bentwood boxes, Smarthistory](https://smarthistory.org/bentwood-boxes-northwest-coast/) | A painted clan-crest screen that divided a house, and boxes bent from a single board; Northwest Coast interiors. Treat as study only. | Study | Later |
| [Traveling desk (escritorio), Oaxaca, Brooklyn Museum](https://www.brooklynmuseum.org/opencollection/objects/1052) and [cabinet and writing desk, Paraguay missions, LACMA](https://collections.lacma.org/node/2300449) | Inlaid 18th-century Latin American colonial desks; portable writing boxes with many compartments make good puzzle props. | Study | Later |
| [Biedermeier side chair (ca. 1815–20), Met](https://www.metmuseum.org/art/collection/search/208558) | A Viennese chair in the plain, curved Biedermeier style; a cozy middle-class look between Empire and Victorian. | PD (Met Open Access) | Later |
| [Watercolor interiors from the Thaw Collection, Cooper Hewitt](https://collection.cooperhewitt.org/highlights/2318805565) | 36 “room portraits” painted 1816 to the 1840s in England, Russia, Austria, Italy, Germany and France; exactly how real 19th-century rooms were furnished and lit. | Check per item | Now |
| [Carl Larsson, *Ett hem* (A Home), Nationalmuseum via Europeana](https://www.europeana.eu/en/item/2064116/Museu_ProvidedCHO_Nationalmuseum__Sweden_24212) | Watercolours of Larsson’s own Swedish house; the root of the bright Scandinavian home style. | PD (Public Domain Mark) | Later |
| [Hôtel Tassel (1892–93), overview](https://en.wikipedia.org/wiki/H%C3%B4tel_Tassel) | Horta’s first Art Nouveau house: whiplash curves, iron columns and a glass-roofed stair; organic metalwork for a greenhouse or observatory. | Study | Later |
| [French Art Deco, Met essay](https://www.metmuseum.org/essays/french-art-deco) | Ruhlmann’s luxury furniture and the 1925 Paris exhibition; streamlined, geometric, rich materials. | Free to read | Later |
| [Bauhaus-Archiv furniture holdings](https://www.bauhaus.de/en/sammlung/6300_bestaende/6304_moebel/) | Breuer and Mies tubular-steel prototypes and workshop interiors; the clean, functional end of the spectrum. The digital collection is still being built. | Study (images © VG Bild-Kunst) | Later |

**Studies, libraries, laboratories and cabinets of curiosities**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Fisher Collection of alchemy and laboratory art, Science History Institute](https://digital.sciencehistory.org/collections/6108vb26w) | 123 paintings, prints and objects of alchemists, laboratories and early pharmacies; the furnishings of a working lab, shelf by shelf. | PD (122 items); 1 item CC BY | Now |
| [Ole Worm’s cabinet of curiosities (1655), Public Domain Image Archive](https://pdimagearchive.org/images/71cd4c17-e8e3-471e-b6fb-03b24b2ba864/) | The famous engraving of a collector’s room hung with fish, skulls and specimens; a template for a collection room the player fills. | PD | Now |
| [The Oval Room (1784), Teylers Museum](https://www.museum.nl/en/teylers-museum/showpiece/de-ovale-zaal) | An intact 18th-century science museum room with display cases and the great electrostatic machine; a real physics room to model. | Study | Now |
| [Strahov Library halls, Prague](https://www.strahovskyklaster.cz/en/architecture/library-halls) | Baroque Theological Hall (1671–79) with globes and the larger Philosophical Hall (1792–94) with walnut cases and a painted ceiling. | Study | Now |
| [Admont Abbey library architecture](https://stiftadmont.at/en/architektur/) | The largest monastic library hall: 70 m long, seven domes, 48 windows and a diamond-patterned marble floor; a grand library level. | Study | Later |

**American Arts and Crafts and Indigenous American homes**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [The Arts and Crafts Movement in America, Met essay](https://www.metmuseum.org/essays/the-arts-and-crafts-movement-in-america) | Stickley, Greene and Greene and the Roycrofters: plain oak, exposed joints and hand-hammered copper; honest furniture for a workshop or cabin. | Free to read | Now |
| [Gamble House (Greene and Greene, 1908), Craft in America](https://www.craftinamerica.org/artist/the-gamble-house) and [SAH Archipedia entry](https://sah-archipedia.org/buildings/CA-01-037-0072) | A whole house designed down to the light fittings, with rounded teak and stained glass; a model of total-design interiors. | Study | Later |
| [Knife River earthlodge, National Park Service](https://www.nps.gov/places/knife-river-earthlodge.htm) and [Hidatsa women and earthlodges](https://www.nps.gov/articles/knri-hidatsa-women-earthlodges-cultural-landscape.htm) | A round timber-and-earth home built and owned by Hidatsa women, with a central fire and a smoke hole; a warm domed interior. | Study | Later |
| [Seneca bark longhouse, Ganondagan](https://www.ganondagan.org/bark-longhouse) and [Mohawk village construction, New York State Museum](https://exhibitions.nysm.nysed.gov/iroquoisvillage/constructionone.html) | Haudenosaunee longhouses shared by related families, with fires down the middle and sleeping platforms on each side. | Study | Later |

**Gaps and what was not checked**

- Roubo’s plates and a full Hepplewhite scan could not be opened; the entries point to an overview and to the Met’s plate images instead.
- The Columbia and Wisconsin scans of Stickley’s *The Craftsman* (American Arts and Crafts) would not open; the Met essay and the Gamble House cover American Arts and Crafts instead.
- Coverage is still thin for Pueblo, Southeastern and Arctic interiors, for Ethiopia beyond headrests and stools, and for Pacific furniture beyond Aotearoa.
- Several museum pages do not state image terms (MFA Boston, Denver, LACMA, Cooper Hewitt highlights). Treat those as Study until the object’s own rights line says otherwise.

## Niche art: alchemy, manuscripts, mandalas and outsider art

First picks: the Public Domain Image Archive for a fast, reusable mood board, Atalanta Fugiens because it joins alchemical images with real music, and Robert Fludd’s engravings for cosmic diagrams that already look like game UI.

**Alchemy, cosmology and esoteric diagrams**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Public Domain Image Archive](https://pdimagearchive.org/about) by [The Public Domain Review](https://publicdomainreview.org/about/) | 10,000+ hand-picked historical images, searchable, all free to use; the best single starting point for this whole section. | PD, reuse |
| [Atalanta Fugiens: Furnace and Fugue digital edition](https://open.upress.virginia.edu/projects/furnace-and-fugue) | Michael Maier’s 1618 alchemy book of 50 emblems, each paired with a three-voice fugue you can play and hear. A model for linking puzzles, images and music. | Original PD; check the edition’s terms for recordings |
| [Robert Fludd’s images of the divine](https://publicdomainreview.org/essay/robert-fludd-and-his-images-of-the-divine/) and [full scans of Utriusque Cosmi](https://archive.org/details/utriusquecosmima01flud) | 17th-century engravings of the cosmos as nested rings, monochords and machines. | PD |
| [Splendor Solis (British Library, Harley MS 3469)](https://www.medievalists.net/2012/08/harley-ms-3469-splendor-solis-or-splendour-of-the-sun-a-german-alchemical-manuscript/) | Lavish 16th-century alchemical paintings with flasks, suns and kings; colour and symbolism to borrow. A 1920s [black-and-white edition](https://archive.org/details/cu31924012366021) is on Internet Archive. | PD |
| [Voynich Manuscript (Beinecke Library)](https://beinecke.library.yale.edu/collections/highlights/voynich-manuscript) and the [full digitized copy](https://pre1600ms.beinecke.library.yale.edu/docs/pre1600.ms408.HTM) | An unreadable illustrated book of plants, stars and bathing figures; perfect for an in-game cipher or lost text. | Check Yale’s rights note |
| [Athanasius Kircher, Mundus Subterraneus](https://digital.sciencehistory.org/works/48i3cct) | 1665 cutaways of a fire-filled, water-veined Earth; volcanic and underground level ideas. | PD |
| [Codex Seraphinianus (Serafini)](https://en.wikipedia.org/wiki/Codex_Seraphinianus) | A modern encyclopedia of an imaginary world in an invented script; the gold standard for fake-scientific worldbuilding. | Study only, copyrighted |

**Illuminated manuscripts and sacred art**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Book of Kells (Trinity College Dublin)](https://www.tcd.ie/library/research-collections/book-of-kells.php) | Interlace knots and decorated capitals; ideal for borders, titles and knot puzzles. TCD also opened [60 more manuscripts](https://www.irishtimes.com/culture/books/2023/12/02/not-just-the-book-of-kells-trinity-college-dublin-opens-online-access-to-60-of-its-medieval-manuscripts). | Check TCD’s terms |
| [Mandalas at the Rubin Museum](https://rubinmuseum.org/collection/f1996-1-8/) and [Himalayan Art Resources](https://www.himalayanart.org/items/364) | Tibetan mandalas: symmetric maps of a palace and cosmos; a natural layout for a hub level or skill map. | Check per item |
| [Hokusai’s Manga sketchbooks at the Met](https://metmuseum.org/art/collection/search/57804) | Woodblock prints and sketchbooks; waves, machines and everyday crafts in bold line. | PD; Met open-access items free to use |
| [Angkor at UNESCO](https://whc.unesco.org/en/list/668/) and [time and astronomy in Angkor Wat](https://www.ece.lsu.edu/kak/ang3.pdf) | A temple laid out as a model of the cosmos, with astronomical alignments; a level whose geometry carries a secret. | Study |

**Outsider art**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Collection de l’Art Brut, Lausanne](https://artbrut.ch/en/events/permanent-exhibition) and its [Adolf Wölfli page](https://artbrut.ch/en/artists/woelfli-adolf) | The founding collection of outsider art; Wölfli’s dense, map-like pages mix music staves, numbers and invented cities. | Study; Wölfli died 1930, check image rights |
| [Prinzhorn Collection, Heidelberg](https://www.sammlung-prinzhorn.de/en/sammlung/kuenstlerinnen/) | Early 20th-century art made in psychiatric hospitals; strange machines and personal cosmologies. | Study |
| [Hilma af Klint](https://hilmaafklint.se/hilma-af-klint-catalogue-raisonne/) | Early abstract spiritual diagrams: spirals, petals and paired symbols in soft colour. | Study; she died 1944, so check rights per image |

## Sacred sites, observatories and historic science places

First picks for a physics game: San Petronio’s meridian line, Konark’s sundial wheels, Newgrange’s solstice light and the Darb-e Imam quasicrystal tiles. These are optional: draw on one only where it suits a given part of the game. Many of the strongest picks are places where faith and measurement meet: a cathedral floor used as a solar observatory, a sun temple whose wheels tell time, a tomb lit only at the winter solstice. Treat living sacred places with respect: use their geometry, light and structure as inspiration, and avoid copying ritual objects or using sites as enemy lairs or for jokes.

**Hindu**

| Site or style | What to draw from it | Where to read |
| --- | --- | --- |
| Konark Sun Temple, Odisha | A temple built as the sun god’s chariot; its carved stone wheels work as sundials. | [UNESCO](https://whc.unesco.org/en/list/246/), [World History](https://www.worldhistory.org/Konark_Sun_Temple) |
| Khajuraho temples | Towers that rise in repeating, nested peaks, an almost fractal profile. | [UNESCO](https://whc.unesco.org/fr/list/240) |
| Meenakshi Temple, Madurai | Gateway towers (gopurams) covered in painted figures; dense colour and vertical layering. | [Smarthistory](https://smarthistory.org/?p=25759) |

**Buddhist**

| Site or style | What to draw from it | Where to read |
| --- | --- | --- |
| Borobudur, Java | A whole hill shaped as a mandala; pilgrims climb terrace by terrace past carved panels. A natural model for a level you ascend. | [UNESCO](https://whc.unesco.org/en/list/592/) |
| Mogao Caves, Dunhuang | Hundreds of painted caves on the Silk Road, now digitized. | [Smarthistory](https://smarthistory.org/?p=1924), [Digital Dunhuang](https://en.people.cn/n3/2023/0419/c90000-20007995.html) |
| Tibetan mandalas | See the Niche art section. |  |

**Islamic, including al-Andalus**

| Site or style | What to draw from it | Where to read |
| --- | --- | --- |
| Alhambra, Granada | Andalusian palace of tiled patterns, carved plaster, water channels and courts. | [UNESCO](https://whc.unesco.org/en/list/314/) |
| Mosque-Cathedral of Córdoba | A forest of striped double arches; a hypnotic repeating space. | [UNESCO, Historic Centre of Córdoba](https://whc.unesco.org/en/list/00313/) |
| Sheikh Lotfollah Mosque, Isfahan | A dome whose tilework spirals to a single point; muqarnas (honeycomb vaults) at the entry. | [UNESCO, Meidan Emam](https://whc.unesco.org/en/list/115/) |
| Darb-e Imam shrine girih tiles, Isfahan | 15th-century tiles that form near-perfect quasicrystal patterns, centuries before Penrose. A real maths secret hidden in decoration. | [Nature news](https://www.nature.com/news/2007/070219/full/news070219-9.html), [Physics World](https://physicsworld.com/a/islamic-quasicrystals-predate-penrose-tiles/), [tiling details](https://tilings.math.uni-bielefeld.de/substitution/darb-i-imam-shrine/) |

**Sikh**

| Site or style | What to draw from it | Where to read |
| --- | --- | --- |
| Harmandir Sahib (Golden Temple), Amritsar | A gilded temple in the middle of a pool, reached by a causeway, with doors on all four sides open to everyone. | [Incredible India](https://www.incredibleindia.gov.in/en/punjab/amritsar/sri-harmandir-sahib-golden-temple) |

**Christian: Catholic and Orthodox**

| Site or style | What to draw from it | Where to read |
| --- | --- | --- |
| Chartres Cathedral | Gothic stained glass and the floor labyrinth, a path to walk as a puzzle. | [UNESCO](https://whc.unesco.org/en/list/081), [the labyrinth](https://artsandculture.google.com/asset/the-labyrinth-chartres-cathedral/agHRAEoLfkfYrw) |
| San Petronio, Bologna | Cassini’s meridian line: a hole in the roof casts the sun onto a 67 m brass line on the floor, turning the church into an observatory. | [Linda Hall Library](https://www.lindahall.org/experience/digital-exhibitions/sun-in-early-modernity/04-architecture-solar-design/meridian-lines/), [Cassini’s account](https://ssp.imcce.fr/meridienne/italie.php?lang=en) |
| Hagia Sophia, Istanbul | A vast dome floating on pendentives over a ring of windows; Byzantine engineering at its peak. | [ASCE engineering article](https://www.asce.org/publications-and-news/civil-engineering-source/civil-engineering-magazine/issues/magazine-issue/article/2022/01/tent-of-the-heavens) |
| Kizhi Pogost, Russia | Orthodox wooden churches with 22 onion domes, built without nails. | [UNESCO](https://whc.unesco.org/en/list/544) |
| Rock-hewn churches of Lalibela, Ethiopia | Ethiopian Orthodox churches carved downward out of solid rock. | [UNESCO](https://whc.unesco.org/en/list/18/), [Met essay](https://www.metmuseum.org/essays/the-rock-hewn-churches-of-lalibela) |
| Urnes Stave Church, Norway | A wooden church whose carvings of interlocking beasts carry Viking-age style into Christian building. | [UNESCO](https://whc.unesco.org/en/list/58) |

**Shinto and Confucian**

| Site or style | What to draw from it | Where to read |
| --- | --- | --- |
| Ise Grand Shrine | Rebuilt from new timber every 20 years for over a millennium; a world where renewal is the rule. | [National Geographic](https://www.nationalgeographic.com/travel/article/this-japanese-shrine-is-torn-down-every-20-years) |
| Itsukushima Shrine | Shrine and torii gate standing in the sea, changing with the tide. | [UNESCO](https://whc.unesco.org/en/list/776/) |
| Temple of Confucius, Qufu | Courtyards in strict axial order; architecture as ritual hierarchy. | [UNESCO](https://whc.unesco.org/en/list/704/) |
| Temple of Heaven, Beijing | Round halls for heaven on square terraces for earth, laid out in sacred numbers; the Echo Wall carries a whisper around its curve. | [UNESCO](https://whc.unesco.org/en/list/881/), [Beijing government guide](https://english.beijing.gov.cn/latest/news/202505/t20250504_4080373.html) |

**Ancient, pagan and Mesoamerican**

| Site or style | What to draw from it | Where to read |
| --- | --- | --- |
| Newgrange, Ireland | A passage tomb older than the pyramids; a roof box lets the winter-solstice sunrise light the inner chamber. | [Brú na Bóinne](https://www.worldheritageireland.ie/world-heritage-properties/bru-na-boinne/historical-background/), [National Museum of Ireland](https://museum.ie/en-IE/Collections-Research/Irish-Antiquities-Division-Collections/Irish-Antiquities-Articles/The-Winter-solstice-at-Newgrange) |
| Stonehenge | Stones framing midsummer sunrise and midwinter sunset. | [English Heritage: celestial Stonehenge](https://www.english-heritage.org.uk/visit/places/stonehenge/things-to-do/stone-circle/celestial-stonehenge/) |
| Göbekli Tepe, Turkey | Carved T-shaped pillars about 11,000 years old; the oldest known monumental site. | [UNESCO](https://whc.unesco.org/en/list/1572/) |
| Chichén Itzá, El Castillo | At the equinoxes, shadows form a serpent descending the pyramid’s stairs. | [Exploratorium](https://annex.exploratorium.edu/ancientobs/chichen/HTML/castillo.html), [CyArk 3D scans](https://cyark.org/projects/chichen-itza/in-depth) |

**Greco-Roman**

| Site or style | What to draw from it | Where to read |
| --- | --- | --- |
| Parthenon, Athens | Columns and floors are subtly curved; whether that corrects an optical illusion is still argued. A good puzzle about perception. | [Reed College guide](https://reed.edu/glam/studyguides/temples/parthenon-refinements.html), [Smithsonian](https://www.smithsonianmag.com/smart-news/centuries-ago-an-architect-characterized-the-parthenons-curves-as-a-clever-optical-illusion-now-a-mathematician-begs-to-differ-180989520/) |
| Pantheon, Rome | An unreinforced concrete dome with an open oculus; a moving disc of sunlight tracks the day. | [MIT course notes](https://web.mit.edu/21h.405/www/Pantheon/Pantheon/Dome.html) |
| Temple of Apollo, Didyma | Full-size construction drawings were found scratched into its unfinished walls. | [Haselberger’s paper](https://bpb-us-e1.wpmucdn.com/wp.nyu.edu/dist/d/19032/files/2020/09/Haselberger-1985.-Construction-Plans-Apollo-Didyma.pdf) |

**Observatories**

| Site | What to draw from it | Where to read |
| --- | --- | --- |
| Jantar Mantar, Jaipur | 19 giant stone instruments, including a 27 m sundial; buildings that are measuring tools. | [UNESCO](https://whc.unesco.org/en/list/1338) |
| Ulugh Beg Observatory, Samarkand | A 15th-century observatory built around a huge meridian arc sunk into the ground. | [Ulugh Beg, Prince of Stars](https://arxiv.org/pdf/1804.08352) |
| Uraniborg and Stjerneborg, Hven | Tycho Brahe’s island castle of instruments, half of it underground. | [MacTutor: Tycho Brahe](https://mathshistory.st-andrews.ac.uk/Biographies/Brahe/) |
| Royal Observatory, Greenwich | The prime meridian and the hunt for longitude. | [Royal Museums Greenwich](https://www.rmg.co.uk/stories/space-astronomy/history-royal-observatory) |

**Places where science happened**

| Site | What to draw from it | Where to read |
| --- | --- | --- |
| Panthéon, Paris | Foucault hung his pendulum here in 1851 to show the Earth turning; a perfect in-game proof. | [Foucault pendulum](https://en.wikipedia.org/wiki/Foucault_pendulum) |
| Leiden anatomical theatre | A steep wooden amphitheatre for dissections, decorated with skeletons and mottos. | [Oxford Cabinet](https://www.cabinet.ox.ac.uk/node/7348), [Wellcome etching](https://wellcomecollection.org/works/taghxdj9) |
| Museo Galileo, Florence | Galileo’s telescopes and the Medici instruments, with an [online catalogue](https://catalogue.museogalileo.it/introduction/Introduction.html). | [Museo Galileo](https://museogalileo.it/en/collections.html) |

## Bestiaries, monsters and folklore

First picks: Aldrovandi’s Monstrorum historia and the Hortus Sanitatis for the strangest beings in plain woodcut, the Shan Hai Jing for a whole world of impossible creatures, and the Kitab al-Bulhan for demons in bright colour. None of these aims at biological accuracy; take the ideas, odd body plans and drawing styles. Most are old enough to be public domain, so the images can often be reused.

**European bestiaries and books of marvels**

| Source | What makes it useful | Where to see it | Licence |
| --- | --- | --- | --- |
| Aberdeen Bestiary (c. 1200) | Gold-leaf beasts, each with a moral; the classic medieval look. | [Hyperallergic on the digitization](https://hyperallergic.com/338199/a-lavishly-illuminated-medieval-bestiary-goes-online), [bibliography](https://www.abdn.ac.uk/bestiary/bibliography.php) | PD; check Aberdeen’s image terms |
| The Medieval Bestiary (bestiary.ca) | A searchable index of beasts across many manuscripts, with sources for each creature. | [bestiary.ca primary sources](https://bestiary.ca/primarysrc.htm) | Free to read |
| Getty, Book of Beasts | A major exhibition and guide to bestiaries and their imagery. | [Getty exhibition](https://www.getty.edu/art/exhibitions/bestiary/), [10 surprising facts](https://www.getty.edu/news/10-surprising-facts-about-books-of-beasts-from-the-european-middle-ages) | Study; check per image |
| Hortus Sanitatis (1491) | An early printed encyclopedia whose woodcuts include fish-monks, plant-people and odd hybrids. | [Full scan (NLM)](https://archive.org/details/9413026.nlm.nih.gov/mode/2up), [Cambridge on its imaginary creatures](https://exhibitions.lib.cam.ac.uk/ywa/?p=71) | PD |
| Nuremberg Chronicle (1493) | Woodcuts of the “monstrous races”: one-legged, headless and dog-headed peoples. | [Library of Congress](https://www.loc.gov/item/2021666735) | PD |
| Gessner, Historiae animalium (1551 to 1558) | Real animals beside sea monsters, unicorns and mermaids, in confident woodcut. | [NLM exhibit](https://www.nlm.nih.gov/exhibition/historicalanatomies/gesner_home.html), [Linda Hall](https://www.lindahall.org/conrad-gessner/) | PD |
| Olaus Magnus, Carta Marina (1539) | A map of the north seas swarming with sea serpents and whale-islands. | [National Geographic](https://www.nationalgeographic.com/history/article/carta-marina-renaissance-sea-monsters), [Public Domain Review](https://www.publicdomainreview.org/essay/olaus-magnus-sea-serpent) | PD |
| Topsell, History of Four-footed Beasts and Serpents (1607, 1658) | The English bestiary of lamia, manticore and gorgon beside cats and dogs. | [Public Domain Review](https://publicdomainreview.org/collections/the-history-of-four-footed-beasts-and-serpents-1658/) | PD |
| Aldrovandi, Monstrorum historia (1642) | Perhaps the weirdest of all: harpies, many-headed and plant-like beings. | [Full scan](https://archive.org/details/vlyssisaldrouan00aldra/page/n59/mode/2up), [Linda Hall](https://www.lindahall.org/about/news/scientist-of-the-day/ulisse-aldrovandi-4/) | PD |
| Paré, On Monsters and Marvels (1573) | A surgeon’s catalogue of prodigies and sea monsters. | [Wellcome Collection](https://wellcomecollection.org/works/yrvk4xw2) | PD; Wellcome licence per item |

**Bestiaries and folklore from other regions**

| Source | What makes it useful | Where to see it | Licence |
| --- | --- | --- | --- |
| Shan Hai Jing, Classic of Mountains and Seas (China) | An ancient guide to mountains and their impossible creatures: nine-tailed foxes, headless warriors, birds with one wing. | [Chinese text, Project Gutenberg](https://www.gutenberg.org/ebooks/25288), [Strassberg’s translation, A Chinese Bestiary](https://www.ucpress.edu/books/a-chinese-bestiary/paper) | Text PD; translation paid |
| Toriyama Sekien, yokai encyclopedias (Japan, 1776 on) | Hundreds of yokai drawn in ink, from umbrella spirits to living lanterns; the source of most yokai imagery. | [National Diet Library guide](https://www.ndl.go.jp/en/imagebank/column/sekienyokai), [Library of Congress copy](https://www.loc.gov/item/2021666551/) | PD |
| Qazwini, Wonders of Creation (Persian and Arabic) | A 13th-century cosmography of angels, stars, sea creatures and marvels, copied with lively paintings. | [Manchester digitized copy](https://www.digitalcollections.manchester.ac.uk/view/MS-PERSIAN-00004), [Walters Art Museum](https://art.thewalters.org/detail/385/wonders-of-creation-2/) | Check per library |
| Kitab al-Bulhan, Book of Wonders (14th c.) | Vivid paintings of demon kings, astrology and marvels. | [Public Domain Review](https://publicdomainreview.org/collections/kitab-al-bulhan-or-book-of-wonders-late-14thc/), [Bodleian](https://iiif.biblissima.fr/collections/manifest/248459728d90308ab0c3bc2dbd3f093d55561620) | PD; check Bodleian terms |
| Florentine Codex (Aztec, 16th c.) | Sahagún’s Nahua encyclopedia, with hundreds of paintings of animals, gods and daily life. | [World Digital Library at LOC](https://www.loc.gov/item/2021667856), [Getty’s digital edition](https://www.getty.edu/news/a-rare-500-year-old-manuscript-gets-a-second-life-online) | Check LOC rights |
| Prose Edda (Norse) | World tree, giants, the wolf Fenrir, the serpent around the world. | [Project Gutenberg](https://gutenberg.org/ebooks/18947), [1916 Brodeur translation](https://www.sacred-texts.com/neu/pre/index.htm) | PD |

**Sea creatures, real and imagined**

Also in this section: the Carta Marina, Gessner’s sea monsters and the Hortus Sanitatis fish-monks above. For real deep-sea forms, Haeckel’s plates are in Visual design.

| Source | What makes it useful | Where to see it | Licence |
| --- | --- | --- | --- |
| Louis Renard, Poissons, écrevisses et crabes (1719) | Fish and crabs from the East Indies painted in impossible colours and patterns, plus a mermaid; ideal for a bright, strange sea. | [Biodiversity Heritage Library](https://blog.biodiversitylibrary.org/2016/08/renards-book-of-fantastical-fish), [Public Domain Review](https://publicdomainreview.org/collections/images-from-the-earliest-known-colour-book-on-fish-1754/) | PD |
| Sea monsters on medieval and Renaissance maps | How mapmakers filled oceans with whale-islands, sea-pigs and serpents. | [Smithsonian Ocean](https://ocean.si.edu/human-connections/history-cultures/enchanting-sea-monsters-medieval-maps), [Van Duzer’s book review](https://www.scientificamerican.com/blog/tetrapod-zoology/book-review-sea-monsters-on-medieval-and-renaissance-maps/) | Map images PD; book paid |
| Aspidochelone, the whale-island | A beast so vast sailors land on it and light fires; a ready-made moving level. | [Bestiary.ca entry](https://bestiary.ca/beasts/beast282.htm), [Old English Physiologus](https://www.gutenberg.org/ebooks/14529.html.images) | PD |
| Pontoppidan, Natural History of Norway (1755) | The source of the kraken, mistaken for islands, and the great sea serpent. | [Internet Archive scan](https://archive.org/details/naturalhistoryNc1Pont) | PD |
| HMS Challenger reports (1872 to 1876) | The first deep-ocean survey: radiolarians, glass sponges and abyssal fish in exact plates. | [Illustrated index](https://19thcenturyscience.org/HMSC/HMSC-INDEX/index-illustrated.htm), [Biodiversity Heritage Library](https://biodiversitylibrary.org/subject/Challenger+Expedition,+1872-1876) | PD |
| Twenty Thousand Leagues Under the Sea, Neuville and Riou engravings (1871) | The Nautilus, the giant squid and drowned Atlantis in engraved black and white. | [Project Gutenberg French edition](https://www.gutenberg.org:443/ebooks/54873), [Linda Hall on Neuville](https://lindahall.org/about/news/scientist-of-the-day/alphonse-de-neuville) | PD |
| Japanese sea yokai and Kuniyoshi’s prints | The sea monk umibōzu and Musashi fighting a whale the size of a coast. | [The Sea Monk (Public Domain Review)](https://publicdomainreview.org/collection/the-sea-monk-ca-1845/), [National Diet Library, Kuniyoshi’s yokai](https://www.ndl.go.jp/en/imagebank/theme/kuniyoshiyokai) | PD |

**Land creatures, real and imagined**

Also in this section: Topsell, Aldrovandi, Gessner, the Shan Hai Jing and Sekien above.

| Source | What makes it useful | Where to see it | Licence |
| --- | --- | --- | --- |
| Dürer’s Rhinoceros (1515) | A rhino drawn from a description alone, in plate armour; a perfect lesson in creatures half-understood. | [National Gallery of Art](https://www.nga.gov/artworks/47903-rhinoceros), [Natural History Museum](https://www.nhm.ac.uk/discover/the-legacy-of-durers-rhinoceros.html) | PD; NGA open-access images CC0 |
| Albertus Seba, Cabinet of Natural Curiosities (1734 to 1765) | Snakes, lizards, armadillos and a seven-headed hydra laid out in decorative spreads. | [Biodiversity Heritage Library](https://blog.biodiversitylibrary.org/2013/01/curiositycabinet), [Met essay](https://www.metmuseum.org/perspectives/natural-curiosities) | PD |
| Jan Jonston, Historiae naturalis (1650s) | Engraved plates that mix real animals with dragons and many kinds of unicorn. | [On Jonston’s unicorns](https://penelope.uchicago.edu/oddnotes/jonstonunicorns1.html), [American Philosophical Society](https://www.amphilsoc.org/exhibits/animals/case-two.php) | PD |
| Maria Sibylla Merian, Metamorphosis insectorum Surinamensium (1705) | Insects shown through every life stage on their food plants; spiders eating birds, caterpillars turning to moths. Great for creatures that transform. | [Royal Collection Trust](https://www.rct.uk/collection/exhibitions/maria-merians-butterflies/the-queens-gallery-buckingham-palace/metamorphosis-insectorum-surinamensium), [online copies list](https://www.themariasibyllameriansociety.humanities.uva.nl/?p=65) | PD |

**Finding more folklore**

| Source | What makes it useful | Licence |
| --- | --- | --- |
| [D. L. Ashliman’s Folklore and Mythology texts](https://sites.pitt.edu/~dash/folktexts.html) | Hundreds of folktales from many cultures, grouped by tale type. | Free to read |
| [Thompson’s Motif-Index of Folk-Literature](https://en.wikisource.org/wiki/Motif-Index_of_Folk-Literature/Volume_1) | A huge index of story motifs (magic objects, transformations, tasks); a generator for quests and creatures. | Free to read |
| [Internet Sacred Text Archive](https://sacred-texts.com) | Older translations of myth and scripture from around the world. | Mostly PD texts |

## Science fiction and speculative design

First picks: Greg Egan’s Orthogonal pages for a universe with different but fully worked physics, Flatland for dimensions as a story, and the 1970s NASA space colony paintings as public-domain art. Everything here is study only unless marked PD; the ideas are what to take. The **Fits** column says whether an entry suits a physics-and-maths game **now** or a direction it could grow into **later**.

**Books and stories with physics at their core**

| Work | The idea to take | Fits | Where to read |
| --- | --- | --- | --- |
| Flatland (Abbott, 1884) | Beings who live in fewer dimensions and meet a higher one; a whole level design built on dimensions. | Now | [Project Gutenberg](https://gutenberg.org/ebooks/201) (PD) |
| Greg Egan, Orthogonal and Dichronauts | Universes where time and space follow different, fully worked rules; Egan publishes the maths and applets on his site. | Later | [Orthogonal physics pages](https://gregegan.net/ORTHOGONAL/ORTHOGONAL.html), [Dichronauts](https://en.wikipedia.org/wiki/Dichronauts) |
| Hal Clement, Mission of Gravity | A disc-shaped planet whose gravity varies from 3 g at the equator to hundreds of g at the poles; one physical rule shapes a whole culture. | Now | [Overview](https://en.wikipedia.org/wiki/Mission_of_Gravity), [Mesklin](https://en.wikipedia.org/wiki/Mesklin) |
| Robert Forward, Dragon’s Egg | Tiny beings living fast on a neutron star; time scale as a mechanic. | Later | [Overview](https://en.wikipedia.org/wiki/Dragon%27s_Egg) |
| Ted Chiang, Story of Your Life | Aliens who think in Fermat’s least-time principle; a way to frame variational physics as a way of seeing. | Later | [A physicist on its variational ideas](https://scienceblogs.com/principles/2008/01/10/variational-principles-and-the) |
| Liu Cixin, The Three-Body Problem | A world under chaotic three-star orbits; real physics as the antagonist. | Now | [Carleton on the orbits](https://carleton.ca/news/story/3-body-problem-planetary-orbit/), [islands of regularity research](https://www.ku.dk/news/all-news/islands-of-regularity-discovered-in-the-famously-chaotic-three-body-problem) |
| Italo Calvino, Cosmicomics | Playful fables told by a being who was there for the Big Bang and the Moon’s drift; a tone for lore. | Now | [Overview](https://en.wikipedia.org/wiki/Cosmicomics) |
| Stanisław Lem, The Cyberiad | Two robot inventors build absurd machines, like one that makes anything starting with “n”; inventions as comedy. | Later | [Overview](https://en.wikipedia.org/wiki/The_Cyberiad) |
| Borges, The Library of Babel | A library of every possible book; combinatorics made into a place. A working version exists online. | Now | [libraryofbabel.info](https://libraryofbabel.info/About.html) |

**Art, film science and concept design**

| Work | The idea to take | Fits | Where to read |
| --- | --- | --- | --- |
| NASA space colony art (1970s) | Rotating habitats with farms and towns inside; ready-made settings for later chapters on rotation and orbits. | Later | [Public Domain Review](https://publicdomainreview.org/collection/space-colony-art-from-the-1970s/), [NSS high-res set](https://settlement.nss.org/70sArtHiRes/70sArt/art.html) (mostly NASA, PD; check per image) |
| Interstellar’s black hole Gargantua | The film’s renderer traced light around a spinning black hole; the paper explains how. | Later | [Paper on arXiv](https://arxiv.org/abs/1502.03808v2), [Physics World](https://physicsworld.com/a/decoding-the-dark-arts-of-interstellars-black-hole/) (paper open access) |
| Moebius (Jean Giraud) | Clean line, vast deserts, strange architecture; a huge influence on game art. | Now | [How Moebius changed comic art](https://www.creativebloq.com/illustration/how-moebius-revolutionised-comic-art-21514203) |
| Atomic Rockets (Project Rho) | A deep reference for realistic spacecraft, propulsion and space combat physics. | Later | [the Atomic Rockets site](https://www.projectrho.com/public_html/rocket/) |
| Speculative Everything (Dunne and Raby) | Designing objects from imagined futures to ask questions; a method for inventing in-game artefacts. | Later | [MIT Press](https://mitpressbookstore.mit.edu/book/9780262548687) (paid) |

**Games that point to future directions**

| Game | The idea to take | Fits | Where to read |
| --- | --- | --- | --- |
| Miegakure and 4D Miner | Play in four spatial dimensions, seen as 3D slices; a direct extension of Flatland. | Later | [Miegakure](https://store.steampowered.com/app/355750), [4D Miner](https://store.steampowered.com/app/1941640), [list of 4D games](https://en.wikipedia.org/wiki/List_of_four-dimensional_games) |
| Universal Paperclips | A browser game that grows from clicking to the scale of the universe; exponential growth and scale as the story. | Now | [Paper on its design](https://septentrio.uit.no/index.php/eludamos/article/view/vol10no1-7) |

## Non-English references worth porting

First picks: Kvant’s archive of Russian physics and maths puzzles, Lilavati’s word problems in Sanskrit verse, and the French film series Dimensions for animated higher-dimensional geometry. Each entry names its language and the idea to port. Port ideas and structure; translate and credit any text that is reused, and keep to each source’s licence.

**Physics and maths**

| Source (language) | Idea to port | Where to read | Licence |
| --- | --- | --- | --- |
| Kvant magazine (Russian) | Decades of clever physics and maths problems for students, with articles that build intuition; a deep puzzle bank. | [Kvant on Math-Net.Ru](https://www.mathnet.ru/eng/kvant1060), [about Kvant](<https://en.wikipedia.org/wiki/Kvant_(magazine)>) | Free to read; credit and adapt, don’t copy |
| Yakov Perelman, Physics for Entertainment (Russian) | Everyday paradoxes and quick experiments told as stories; a model for in-game “aha” moments. | [Open Library](https://openlibrary.org/works/OL8643229W/Physics_for_Entertainment), [about Perelman](https://en.wikipedia.org/wiki/Yakov_Perelman) | Check per edition |
| Dimensions film series (French, many dubs) | Nine animated chapters from 2D shadows to the 4D sphere and fibrations; a template for visual maths cutscenes. | [Dimensions site and downloads](https://dimensions-math.org/Dim_download_E.htm) | Free to download; check its licence |
| LEIFIphysik (German) | A large free school-physics site with clear diagrams, experiments and graded exercises. | [LEIFIphysik](https://www.leifiphysik.de/) | Free to read |
| Bhāskara II, Līlāvatī (Sanskrit, 1150) | Maths problems written as verse riddles addressed to a reader, about bees, peacocks and pearls; a voice for in-game puzzles. | [Colebrooke’s 1817 translation](https://archive.org/details/algebrawitharith00brahuoft/page/n5/mode/2up), [lecture notes](https://uou.ac.in/lecturenotes/science/MSCMT-19/lilavati.pdf) | Text PD |
| Jinkōki (Japanese, 1627) | The bestselling Edo maths book, full of illustrated puzzles like rat population growth and dividing oil. | [National Diet Library](https://www.ndl.go.jp/math/e/s1/1.html), [overview](https://en.wikipedia.org/wiki/Jink%C5%8Dki) | PD |
| Euler’s works (Latin, French) | The original papers behind graph theory (Königsberg bridges), mechanics and much more; source puzzles straight from history. | [Euler Archive](https://scholarlycommons.pacific.edu/euler/) | PD originals; translations vary |
| Ibn al-Haytham, Kitāb al-Manāẓir (Arabic, c. 1020) | Careful light experiments with dark rooms and pinholes; an origin story for an optics chapter. | [MacTutor biography](https://mathshistory.st-andrews.ac.uk/Biographies/Al-Haytham/), [Nature](https://www.nature.com/articles/518164a) | Text PD |
| Banū Mūsā, Book of Ingenious Devices (Arabic, 850) | Trick vessels, self-trimming lamps and automata run by water and air pressure; puzzle machines driven by real fluid physics. | [Overview](https://en.wikipedia.org/wiki/Book_of_Ingenious_Devices) | Text PD |

**Art, film and design**

| Source (language) | Idea to port | Where to read | Licence |
| --- | --- | --- | --- |
| La Planète sauvage, Fantastic Planet (French, 1973) | Topor’s surreal alien creatures and plants on a planet where humans are tiny pets. | [Criterion essay](https://www.criterion.com/current/posts/4112-fantastic-planet-gambous-amalga) | Study only |
| Karel Zeman, Vynález zkázy (Czech, 1958) | A Verne film that moves inside 19th-century engravings, with live actors and cut-out machines; a proven animated-engraving style. | [MoMA on Zeman](https://www.moma.org/explore/inside_out/2012/12/04/karel-zemans-the-fabulous-world-of-jules-verne/), [overview](https://en.wikipedia.org/wiki/Invention_for_Destruction) | Study only |
| Tayna tretey planety, The Mystery of the Third Planet (Russian, 1981) | Moebius-influenced alien worlds and invented creatures, drawn with Soviet warmth. | [Reactor review](https://reactormag.com/sf-film-club-the-mystery-of-the-third-planet/) | Study only |
| Tekhnika Molodezhi covers (Russian) | Soviet futurism: domed cities, space trains, bold colour. | [RFE/RL gallery](https://www.rferl.org/a/back-to-the-soviet-future-magazine-covers/29531480.html), [It’s Nice That](https://www.itsnicethat.com/features/tekinkia-molodezhi-russian-sci-fi-barbican-into-the-unknown-160517) | Study; check per cover |
| Ivan Bilibin’s fairy-tale art (Russian) | Ornamental borders and folk patterns around Baba Yaga and firebirds. | [Archive scan of Vasilisa the Beautiful](https://archive.org/details/gri_33125011156474/) | PD |

**Sound**

| Source (language) | Idea to port | Where to read | Licence |
| --- | --- | --- | --- |
| ANS synthesizer (Russian) | A Soviet machine that plays images drawn on glass plates as sound; another draw-to-hear mechanic, with a modern app. | [Overview](https://en.wikipedia.org/wiki/ANS_synthesizer), [Virtual ANS app](https://apps.apple.com/app/id1465860248) | Study |
| Pierre Schaeffer and musique concrète (French) | Building music from recorded objects, sorted by how they sound; a method for organising game sound. | [IRCAM biography](https://brahms.ircam.fr/en/pierre-schaeffer), [Treatise on Musical Objects in English](https://www.ucpress.edu/books/treatise-on-musical-objects/paper) | Study; translation paid |

**Folklore**

| Source (language) | Idea to port | Where to read | Licence |
| --- | --- | --- | --- |
| Afanasyev’s Russian folktales | Baba Yaga’s walking hut, Koschei’s hidden death, the firebird. | [Project Gutenberg](https://www.gutenberg.org/ebooks/62509), [Standard Ebooks](https://standardebooks.org/ebooks/a-n-afanasyev/russian-folktales/leonard-a-magnus/text/single-page) | PD |

The Shan Hai Jing, Sekien, Qazwini, Kitab al-Bulhan and the Florentine Codex in the bestiary section are also non-English sources.

## World traditions: Africa, Oceania, the Americas and Asia

First picks: the Marshall Islands stick charts, which map ocean swells and how islands bend them; Inca khipu, knotted cords that store numbers; and the Chaco Canyon sun dagger, a solstice marker made of light on a spiral. These fill regions the rest of the library covers lightly. The **Use for** column says which part of the game each entry serves, so each role can pick its rows.

Many of these traditions belong to living communities. Use the published ideas, physics and forms; credit the culture by name; keep sacred or restricted knowledge out; and don’t make sacred beings into enemies or jokes. If the game leans heavily on one tradition, look for advice from people of that culture.

**Africa and the ancient Near East**

| Source | Use for | Idea to take | Where to read | Licence |
| --- | --- | --- | --- | --- |
| African fractals (Ron Eglash) | Maths, art, places | Villages, braids and textiles that repeat at smaller and smaller scales; fractals already living in design. | [Eglash’s paper on fractal design tools](https://csdt.org/culture/adinkra/resources/Fractal_Simulations_of_African_Design_in_Pre-Colle.pdf), [book](https://ubcpress.ca/african-fractals) | Study; book paid |
| Ishango bone (Congo, about 20,000 years old) | Maths, lore | A notched bone that may record counting or a lunar calendar; a mysterious first artefact. | [Royal Belgian Institute of Natural Sciences](https://www.naturalsciences.be/en/museum/exhibitions-activities/250-years-of-natural-sciences/the-ishango-bone), [recent paper](https://arxiv.org/pdf/2504.06412) | Study |
| Plimpton 322 (Babylon, about 1800 BCE) | Maths, lore | A clay tablet of Pythagorean triples written in base 60, a thousand years before Pythagoras. | [ISAW exhibit](https://isaw.nyu.edu/exhibitions/before-pythagoras/items/plimpton-322/), [MacTutor](https://mathshistory.st-andrews.ac.uk/HistTopics/Babylonian_Pythagoras/) | Study |
| Great Zimbabwe | Places | Curving dry-stone walls and a conical tower built without mortar. | [UNESCO](https://whc.unesco.org/en/list/00364) | Study |
| Great Mosque of Djenné, Mali | Places, systems | The largest mud-brick building, replastered by the whole town every year; maintenance as a festival and a mechanic. | [Google Arts and Culture](https://artsandculture.google.com/story/iAVBFtM7yl3Rtw) | Study |
| Timbuktu manuscripts | Lore, maths | Centuries of handwritten astronomy, maths and law saved from destruction. | [Google’s Timbuktu Manuscripts](https://artsandculture.google.com/experiment/the-timbuktu-manuscripts/BQE6pL2U3Qsu2A) | Study |
| Book of the Dead, Papyrus of Ani (Egypt) | Creatures, lore, art | The weighing of the heart, Ammit the devourer and a whole illustrated underworld journey. | [British Museum](https://www.britishmuseum.org/collection/object/Y_EA10470-14), [Budge facsimile scan](https://archive.org/stream/papyrusofanirepr01budg/papyrusofanirepr01budg_djvu.txt) | PD |
| Mami Wata (West and Central Africa) | Creatures (sea) | A water spirit of wealth and danger, often a mermaid with snakes; art from many countries. | [Smithsonian](https://www.smithsonianmag.com/smithsonian-institution/the-many-faces-of-mami-wata-44637742/) | Study |
| Anansi tales (Akan, West Africa) | Lore | The spider trickster who wins the world’s stories with cleverness. | [West African Folk-Tales, Project Gutenberg](https://gutenberg.org/ebooks/66923) | PD |
| Mbira (Zimbabwe and Malawi) | Sound | Plucked metal keys over a resonator, with interlocking patterns; a physics-of-vibration instrument. | [UNESCO intangible heritage](https://ich.unesco.org/en/RL/art-of-crafting-and-playing-mbira-sansi-the-finger-plucking-traditional-musical-instrument-in-malawi-and-zimbabwe-01541) | Study |

**Oceania**

| Source | Use for | Idea to take | Where to read | Licence |
| --- | --- | --- | --- | --- |
| Marshall Islands stick charts | Physics, machines | Sticks and shells that model how swells refract and interfere around islands; wave physics as a navigation puzzle. | [Smithsonian Ocean](https://ocean.si.edu/human-connections/history-cultures/navigating-waters-micronesian-stick-charts), [Library of Congress](https://blogs.loc.gov/maps/2021/11/the-unique-seafaring-charts-of-the-marshall-islands/) | Study |
| Polynesian wayfinding and the star compass | Physics, systems | Crossing the Pacific by rising and setting stars, swells and birds; the Hōkūleʻa revival. | [Polynesian Voyaging Society](https://archive.hokulea.com/navigate/stars.html), [Te Ara diagram](https://teara.govt.nz/en/diagram/2220/navigating-by-the-stars) | Study |
| Nan Madol, Pohnpei | Places | A city of basalt columns built on artificial islets over a reef. | [UNESCO](https://whc.unesco.org/en/list/1503/) | Study |
| Budj Bim eel traps (Gunditjmara, Australia) | Machines, systems | Stone channels and weirs over 6,000 years old that farm eels by guiding water flow. | [UNESCO](https://whc.unesco.org/en/list/1577/), [National Museum of Australia](https://nma.gov.au/defining-moments/resources/budj-bim-cultural-landscape) | Study |
| Aboriginal astronomy, such as the Emu in the Sky | Lore, physics | Constellations made of dark dust lanes, tied to seasons and the emus’ breeding. | [Hamacher’s overview](https://ar5iv.arxiv.org/html/1306.0971), [Emu sky paper](https://opus.lib.uts.edu.au/bitstream/10453/115981/1/The%20Emu%20Sky%20Knowledge%20of%20the%20Kamilaroi%20and%20Euahlayi%20Peoples.pdf) | Study; use only what communities have published |
| Taniwha (Māori) | Creatures (water) | Guardians or dangers living in rivers, caves and the sea. | [Te Ara encyclopedia](https://teara.govt.nz/en/taniwha) | Study |

**The Americas**

| Source | Use for | Idea to take | Where to read | Licence |
| --- | --- | --- | --- | --- |
| Chaco Canyon sun dagger, Fajada Butte | Places, physics | Slabs that let daggers of light cross a spiral carving at solstices and equinoxes. | [NCAR High Altitude Observatory](https://www2.hao.ucar.edu/Education/SolarAstronomy/sun-dagger), [National Park Service](https://www.nps.gov/articles/000/archeoastronomy-in-stone.htm) | Study |
| Cahokia Woodhenge | Places | A circle of posts marking sunrise at the solstices, beside the largest earthen mound north of Mexico. | [National Park Service](https://www.nps.gov/articles/000/cahokia-mounds-state-historic-site-world-heritage-site.htm) | Study |
| Inca khipu | Maths, systems | Knotted cords storing numbers in base 10 by knot type and position; a ready-made data puzzle. | [Khipu numeration paper](https://arxiv.org/pdf/1405.6093), [National Geographic](https://www.nationalgeographic.com/history/article/inca-khipus-code-discovery-peru) | Study |
| Machu Picchu’s solar windows | Places, physics | Windows and stones aligned to the solstice sunrise. | [Scientific American](https://www.scientificamerican.com/blog/observations/the-astronomical-genius-of-the-inca/), [NASA Sun-Earth Day](https://science.gsfc.nasa.gov/attic/sunearthday.nasa.gov/2005/locations/machupichu.htm) | Study |
| Northwest Coast formline art (Haida and others) | Art | Bold flowing lines, ovoids and U-shapes that fill a space with a creature. | [Canadian Museum of History](https://www.historymuseum.ca/teachers-zone/haida-arts-and-technologies/formline-design) | Study; don’t copy specific crests |
| Popol Vuh (K’iche’ Maya) | Lore, creatures | Creation in several failed attempts, hero twins and an underworld ball game. | [World History Encyclopedia](https://www.worldhistory.org/Popol_Vuh/) | Text PD; translations vary |
| Sedna (Inuit) | Creatures (sea), lore | The sea woman whose fingers became the sea animals. | [Canadian Museum of History, Cape Dorset prints](https://www.historymuseum.ca/capedorsetprints/themes/myths) | Study |

**South, Southeast and East Asia**

| Source | Use for | Idea to take | Where to read | Licence |
| --- | --- | --- | --- | --- |
| Panchatantra (Sanskrit) | Lore | Animal fables nested inside each other, stories within stories. | [Ryder’s translation](https://franpritchett.com/00litlinks/panchatantra_ryder/index.html) | Translation PD in the US; check elsewhere |
| Himmapan forest creatures (Thailand) | Creatures (land and water) | A mythical forest of hybrids, like elephant-lions and fish-horses, painted on temple walls. | [Paper on their forms](https://he02.tci-thaijo.org/index.php/Veridian-E-Journal/article/view/49809), [Thailand Foundation](https://thailandfoundation.or.th/?p=1926) | Study |
| Bakunawa (Philippines) | Creatures (sea), physics | A sea serpent that swallows the Moon; an eclipse myth to pair with real eclipse physics. | [Overview](https://en.wikipedia.org/wiki/Bakunawa) | Study |
| Wayang shadow puppetry (Indonesia) | Art, physics | Cut leather figures and a lamp; light, shadow and projection as storytelling. | [UNESCO intangible heritage](https://ich.unesco.org/en/RL/wayang-puppet-theatre-00063?RL=00063) | Study |
| Gamelan tuning (Java and Bali) | Sound | Bronze orchestras in sléndro and pélog scales that fit no Western tuning, and paired instruments tuned to beat against each other. | [Bill Alves on gamelan tuning](https://pages.hmc.edu/alves/pleng.html) | Study |
| Cheomseongdae, Gyeongju (Korea) | Places | A 7th-century stone bottle-shaped observatory, among the oldest standing in East Asia. | [World History Encyclopedia](https://www.worldhistory.org/Cheomseongdae) | Study |

**Central Asia and Siberia**

| Source | Use for | Idea to take | Where to read | Licence |
| --- | --- | --- | --- | --- |
| Yurt making (Kyrgyz, Kazakh and Karakalpak) | Places, machines | A house of bent wooden lattice and felt that packs onto animals and goes up in an hour, held by a crown ring at the top. | [UNESCO intangible heritage](https://ich.unesco.org/en/RL/traditional-knowledge-and-skills-in-making-kyrgyz-kazakh-and-karakalpak-yurts-turkic-nomadic-dwellings-02284) | Study |
| Manas epic (Kyrgyz) | Lore | An oral epic of about half a million lines, recited from memory by specialist singers called manaschi. | [UNESCO intangible heritage](https://ich.unesco.org/en/RL/kyrgyz-epic-trilogy-manas-semetey-seitek-00876) | Study |
| Al-Khwarizmi (Khwarazm, about 780–850) | Maths, lore | The scholar whose book gave us the word algebra and whose name gave us algorithm. | [MacTutor](https://mathshistory.st-andrews.ac.uk/Biographies/Al-Khwarizmi/) | Study |
| Suzani embroidery (Bukhara) | Art | Large hangings covered in sun-like rosettes and vines; a pattern source for rugs, banners and walls. | [Met, early 19th-century cover](https://www.metmuseum.org/art/collection/search/447384) | PD (Met Open Access) |
| Tuvan throat singing (khoomei) | Sound, physics | One singer makes two pitches at once by shaping the vocal tract to pick out a single overtone. | [eLife paper with MRI imaging](https://elifesciences.org/articles/50476v2), [Smithsonian Folkways](https://folkways.si.edu/throat-singing-unique-vocalization-three-cultures/world/music/article/smithsonian) | Paper CC BY; Study |

**The Caucasus**

| Source | Use for | Idea to take | Where to read | Licence |
| --- | --- | --- | --- | --- |
| Georgian polyphonic singing | Sound | Three-voice songs with sharp dissonances and intervals outside the Western scale. | [UNESCO intangible heritage](https://ich.unesco.org/en/RL/georgian-polyphonic-song-00008) | Study |
| Khachkars (Armenian cross-stones) | Art, places | Carved stone slabs with lace-like knotwork, no two alike; a model for unique carved markers. | [UNESCO intangible heritage](https://ich.unesco.org/en/RL/armenian-cross-stones-art-symbolism-and-craftsmanship-of-khachkars-00434) | Study |
| Svan towers, Upper Svaneti (Georgia) | Places | Medieval defensive tower houses clustered in high mountain villages. | [UNESCO](https://whc.unesco.org/en/list/709/) | Study |
| Nart sagas (Circassian, Abkhaz, Ossetian and Ubykh) | Lore, creatures | Hero tales with giants, a smith god, a magic cauldron and a wise matriarch, Satanaya. | [Colarusso’s translation, Princeton University Press](https://press.princeton.edu/isbn/9780691169149) | Paid |

**The Arctic**

| Source | Use for | Idea to take | Where to read | Licence |
| --- | --- | --- | --- | --- |
| Inuit katajjaq (throat-singing games) | Sound | Two women face each other and trade rhythmic breath sounds until one laughs; music as a contest. | [Smithsonian Folkways article](https://folkways.si.edu/throat-singing-unique-vocalization-three-cultures/world/music/article/smithsonian) | Study |
| Inuinnait string figures | Maths, art | String figures as topology puzzles, taught by the community itself in video tutorials. | [Kitikmeot Heritage Society tutorials](https://inuinnaqtun.ca/collection/string-figure-tutorials/) | Study; community-made |
| Sámi yoik | Sound, lore | A yoik is said to be its subject, a person, animal or place, rather than a song about it. | [University of Texas Sámi course](https://www.laits.utexas.edu/sami/diehtu/giella/music/yoiksunna.htm) | Study |
| Sámi drums | Art, lore | Painted drum skins that map the Sámi cosmos; one seized after a 1692 trial was handed back to Sámi ownership in 2022. | [University of Texas Sámi course](https://www.laits.utexas.edu/sami/diehtu/giella/music/noaidi.htm), [Library of Congress blog](https://blogs.loc.gov/law/2022/02/return-of-a-smi-drum/) | Study; sacred objects, don’t copy |

**The Caribbean**

| Source | Use for | Idea to take | Where to read | Licence |
| --- | --- | --- | --- | --- |
| Steelpan (Trinidad and Tobago) | Sound, physics | An oil drum hammered into tuned domes, each shaped so its overtones fall on harmonics; physics you can hear. | [Physics Today](https://physicstoday.aip.org/features/music-from-oil-drums-the-acoustics-of-the-steel-pan) | Study |
| Taíno peoples | Art, lore | The first Caribbean peoples Columbus met, long called extinct and very much alive; their zemí spirit figures and carved seats. | [Smithsonian magazine](https://www.smithsonianmag.com/smithsonian-institution/bringing-taino-peoples-back-history-180967637/) | Study; living community |
| Vèvè (Haitian Vodou) | Art, lore | Symmetric ritual diagrams drawn in cornmeal to call each spirit (lwa). | [Figge Art Museum, Vèvè of Atibon Legba](https://figgeartmuseum.org/art/collections/item/veve-of-atibon-legba-20030023/1244), [overview](https://en.wikipedia.org/wiki/Veve) | Study; sacred, don’t copy |
| Lafcadio Hearn, *Two Years in the French West Indies* (1890) | Lore, creatures | Martinique folk tales, ghosts and zombis recorded by a writer who lived there. | [Project Gutenberg](https://gutenberg.org/ebooks/6381) | PD |

## Music, sound effects and sound design

First picks: Kenney’s CC0 sound packs for placeholder and UI sound today, Tone.js for making music and sound live in the browser, and Farnell’s Designing Sound for sounds generated from the physics itself. Since Python Desk runs in the browser, prefer tools that work with Web Audio.

**Sound libraries you can reuse**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Kenney audio: UI](https://kenney.nl/assets/ui-audio), [sci-fi](https://kenney.nl/assets/sci-fi-sounds), [digital](https://kenney.nl/assets/digital-audio), [music jingles](https://kenney.nl/assets/music-jingles) | Clean, consistent packs for clicks, beeps, machines and short stings. | CC0, reuse |
| [Freesound](https://freesound.org/help/faq) | Huge community library of field recordings and effects; search for real machines, bells, water, glass. | Per sound: CC0, CC BY or CC BY-NC; filter before use |
| [Sonniss GDC game audio bundles](https://gdc.sonniss.com/) | Gigabytes of professional effects released free each year for games. | Royalty-free, commercial use; check the bundle’s licence file |
| [Musopen](https://musopen.org/) | Recordings and scores of classical music released free; period music for historic or alchemical scenes. | Mostly PD; check per recording |
| [BBC Sound Effects archive](https://sound-effects.bbcrewind.co.uk/search) | 33,000 archive recordings, great for study and prototypes. | Personal, educational or research use only; not for release |

**Making sound in the browser**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Tone.js](https://github.com/Tonejs/Tone.js) | A Web Audio framework for synths, sequencing and effects; tie notes to physics events, such as a pendulum’s period. | MIT, reuse |
| [sfxr.me (jsfxr)](https://sfxr.me) and [jfxr](https://github.com/ttencate/jfxr) | Make retro sound effects in seconds with sliders, then export or generate them in code. | Open source; sounds you make are yours |
| [Designing Sound (Andy Farnell)](https://penguinrandomhouse.ca/books/655213/designing-sound-by-andy-farnell/9780262014410) | Builds sounds from their physics (fire, rain, engines, bells) in Pure Data; the reference for procedural audio. Some [practical chapters](https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical34.html) are free online. | Paid book; free sample chapters |

**Music and sound to study**

| Reference | What to learn from it | Licence |
| --- | --- | --- |
| [The music of Outer Wilds](https://www.gamedeveloper.com/audio/everything-but-lost-exploring-the-mesmerising-musical-legacy-of-outer-wilds) | Each traveller plays one instrument, and the player finds them by ear; music as a game system. | Study |
| [Disasterpeace on the Fez soundtrack](https://vice.com/en/article/layers-disasterpeace-resamples-his-soundtrack-for-ifezi-and-breaks-it-down-for-us) | Chiptune-rooted, warm and spacious; how a small palette can sound huge. | Study |
| [Daphne Oram’s Oramics machine](https://collection.sciencemuseumgroup.org.uk/objects/co8242587) | Sound made by drawing shapes on film; a direct idea for a draw-a-waveform mechanic. | Study; check museum image terms |
| [Harry Partch’s instruments](https://en.wikipedia.org/wiki/Instruments_by_Harry_Partch) and [43-tone scale](https://en.wikipedia.org/wiki/Harry_Partch%27s_43-tone_scale) | Invented instruments tuned by whole-number ratios; tuning as physics, and strange instruments as in-game objects. | Study |
| [Kepler’s Harmonices Mundi](https://archive.org/details/ioanniskepplerih00kepl/page/n65) and an [overview](https://en.wikipedia.org/wiki/Harmonice_Mundi) | Planets’ speeds turned into musical intervals; a 1619 “music of the spheres” ready to be made audible. | Original PD |

## Music theory across times and cultures

**For:** Audio and music; Physics and maths content (the tuning and acoustics table, where sound becomes ratios, waves and number).

**First picks:** Ableton’s tuning site to hear and edit maqam, gamelan, Persian and historical European tunings in the browser, Benson’s *Music: A Mathematical Offering* for the maths and physics underneath, and Toussaint’s Euclidean rhythms paper for a rhythm generator that is literally Euclid’s algorithm.

How to read this section: the licence tags follow “How to use this library” above. Theory itself (a ratio, a scale, a rhythm cycle) is free for anyone to use; the tags below are about the texts, recordings and images on each page. “Now” means it fits a physics-and-maths game today (tuning as ratios, acoustics, rhythm as number); “Later” means a culture-specific direction for music in new regions of the game.

**Tuning, acoustics and the maths of sound**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Ableton Tuning site](https://tuning.ableton.com/) | Interactive guide to Arabic maqam, equal divisions, European historical temperaments, just intonation, Persian radif and Sundanese gamelan, with tools to try and edit each tuning. | Free to use; Study | Now |
| [Benson, *Music: A Mathematical Offering* (free PDF, author’s page)](https://homepages.abdn.ac.uk/d.j.benson/pages/html/maths-music.html) | A mathematician’s full book on the maths and physics of sound and scales, free as a 531-page PDF; the textbook for any tuning puzzle. | Free to read; the author asks people not to re-post it | Now |
| [Helmholtz, *On the Sensations of Tone* (Ellis translation, 1895), Internet Archive](https://archive.org/details/onsensationsofto00helmrich/mode/2up) | The founding physics of timbre, beats and consonance; its resonators and sirens make good in-game devices. | PD book | Now |
| [Sethares, *Tuning, Timbre, Spectrum, Scale*: sound examples](https://sethares.engr.wisc.edu/html/soundexamples.html) | Shows that a timbre can be built to fit any scale, so strange tunings sound consonant; a direct recipe for alien-but-pleasing instruments. | Study | Now |
| [Xenharmonic Wiki, beginner’s guide to scales and tunings](https://en.xen.wiki/w/Beginners_Guide_to_Scales_and_Tunings) | Generators, periods, cents and equal temperaments explained simply; the door to microtonal and non-12-note music. | Study (licence not checked) | Later |
| [Hass, Tuning and Temperament intro, *Electronic and Computer Music*](https://cmtext.com/appendices/appendix_D.php) | A short, clear walk from the harmonic series through the Pythagorean comma, meantone and microtonal systems, written for electronic musicians. | Free to read, copyrighted | Now |
| [Kepler, *Harmonices Mundi* (1619), Library of Congress](https://www.loc.gov/item/08009734) | Kepler gave each planet a melody from its orbital speeds; the most famous bridge between physics and music, made for a puzzle. | PD book | Now |
| [Open Music Theory (version 2)](https://viva.pressbooks.pub/openmusictheory/) | A free undergraduate textbook on harmony, form, rhythm and counterpoint; the default Western reference for composers. | CC BY-SA 4.0 | Now |

**Ancient Mediterranean and the Near East**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Hurrian songs (Ugarit, about 1400 BCE)](https://en.wikipedia.org/wiki/Hurrian_songs) | The oldest substantially complete notated music, for a nine-string lyre; at least five rival reconstructions, which makes a lovely decoding puzzle. | Study; article CC BY-SA | Later |
| [Hagel, *Music of the Ancient Near East*](https://www.oeaw.ac.at/kal/mane) and [*Ancient Greek Music: The Melodies*](https://www.oeaw.ac.at/kal/agm/docum/main.htm) | A scholar’s notation and MIDI renderings of the Ugarit fragments and the surviving Greek melodies, tuned to the ratios ancient theorists gave. | Study | Later |
| [Musical system of ancient Greece](https://en.wikipedia.org/wiki/Musical_system_of_ancient_Greece) | Tetrachords, the three genera (diatonic, chromatic, enharmonic), tonoi and the Greater Perfect System; Pythagorean ratios as a game mechanic. | Study; article CC BY-SA | Now |
| [Monro, *The Modes of Ancient Greek Music* (1894), Project Gutenberg](https://gutenberg.org/cache/epub/40288/pg40288-images.html) | A full Victorian study of the Greek modes and their sources; good for in-game texts in a scholarly voice. | PD (US) | Later |

**Medieval, Renaissance and Baroque Europe**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Boethius songs project, Cambridge: manuscript sources](https://boethius.mus.cam.ac.uk/sources) | Recovered medieval melodies for Boethius’s *Consolation of Philosophy*, with links to 33 manuscripts; Boethius also passed on the idea of the “music of the spheres”. | Study | Later |
| [Octoechos, the eight church modes](https://en.wikipedia.org/wiki/Octoechos) | The eight-mode system behind Byzantine and medieval chant, compared across Greek, Slavonic and Latin traditions. | Study; article CC BY-SA | Later |
| [Zarlino, *Le Istitutioni Harmoniche* (1558), IMSLP](<https://imslp.org/wiki/Le_Istitutioni_Harmoniche_(Zarlino,_Gioseffo)>) | The Renaissance case for just intonation and the 12 modes; scans of the 1558, 1562 and 1573 editions. | PD scans | Later |
| [Mersenne, *Harmonie universelle* (1636–37), IMSLP](<https://imslp.org/wiki/Harmonie_universelle_(Mersenne,_Marin)>) | Mersenne’s study of vibrating strings and of the instruments of his day; physics and instrument plates together. | PD scans; some typeset extracts CC BY-NC-SA or CC BY-SA | Now |
| [Kircher, *Musurgia Universalis* (1650), IMSLP](<https://imslp.org/wiki/Musurgia_Universalis_(Kircher,_Athanasius)>) | Includes the *arca musarithmica*, a box of rods for composing music by combinatorics; a natural in-game device. | PD scans | Now |

**The Islamic world and Persia**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Maqam World](https://maqamworld.com) | The standard English guide to Arabic maqamat, the ajnas they are built from, and the iqa’at rhythm cycles, with audio. | All rights reserved; Study | Later |
| [Ṣafī al-Dīn al-Urmawī, *Kitāb al-Adwār* (manuscript), University of Pennsylvania](https://colenda.library.upenn.edu/catalog/81431-p3zm0w) | A 13th-century treatise on modal cycles with circle diagrams of intervals; a beautiful public-domain source for a “music wheel” artefact. | No copyright (US) | Later |
| [Introduction to Persian Radif, Ableton Tuning](https://tuning.ableton.com/persian-radif) | The radif of melodic figures (gusheh) grouped into twelve dastgāh, with playable tunings. | Study | Later |

**South, East and Southeast Asia**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Rāga Junglism raga index](https://ragajunglism.org/ragas/about) | A free guide to over 366 Hindustani ragas, each with melodic snapshots, audio and video examples and context. | Free, non-commercial; Study | Later |
| [Tala (music)](<https://en.wikipedia.org/wiki/Tala_(music)>) and [Carnatic tāḷa examples, CompMusic](https://compmusic.upf.edu/examples-taala-carnatic) | How Indian rhythm cycles are counted and grouped around the downbeat (sam), with annotated audio of ādi, rūpaka and chāpu cycles. | Study; article CC BY-SA | Later |
| [Chinese music theory, Harvard’s Sounding China](https://soundingchina.fas.harvard.edu/Service.html) | The twelve lü pitch pipes and how they were generated, the pentatonic scale and the “eight sounds” grouping of instruments by material. | Study | Later |
| [Zhu Zaiyu](https://en.wikipedia.org/wiki/Zhu_Zaiyu) | The Ming prince who calculated equal temperament exactly in 1584; a maths-history character and puzzle. | Study; article CC BY-SA | Now |
| [The modal system in kangen music, Stanford gagaku site](https://gagaku.stanford.edu/en/theory/pitch) | How Japanese court music’s six modes come from the nine tones of the shō mouth organ. | Study | Later |
| [Korean gugak analysis and datasets, KAIST](https://mac.kaist.ac.kr/gugak/gugak.html) | Korean court music digitised from jeongganbo grid notation, with scale and rhythm (jangdan) data; machine-readable traditional music. | Check the dataset terms | Later |
| [Alves, graphic representations of gamelan tunings](https://pages.hmc.edu/alves/laras.html) | Measured slendro and pelog tunings, in cents, of named Javanese gamelan; real numbers for an in-game gamelan. | Study (measurements are facts) | Now |

**Africa and rhythm**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Toussaint, “The Euclidean Algorithm Generates Traditional Musical Rhythms”](https://cgm.cs.mcgill.ca/~godfried/publications/banff.pdf) | Euclid’s gcd algorithm spreads beats as evenly as possible and reproduces many West African, Cuban and other timelines; rhythm as a maths mechanic. | Study | Now |
| [Anku, “Circles and Time”, *Music Theory Online*](https://mtosmt.org/issues/mto.00.6.1/mto.00.6.1.anku.php) | African ensemble music as cycles anchored on a regulative bell pattern; a design model for looping, layered rhythm. | Free to read | Later |
| [Anku, “Principles of Rhythm Integration in African Drumming”](https://sites.ualberta.ca/~michaelf/African%20Music_Site/Rhythm.htm) | How Akan adowa drum parts combine into one composite rhythm that no single player plays. | Free to read | Later |

**More tunings: the Scala archive, African tunings and the Andes**

| Reference | Why it helps the game | Licence | Now or later |
| --- | --- | --- | --- |
| [Scala scale archive, Huygens-Fokker Foundation](https://www.huygens-fokker.org/scala/downloads.html) | Over 5,100 tuning files from every culture and theory, in one plain-text format a game can load. | Free download; check notes in each file | Now |
| [African tunings, Xenharmonic Wiki](https://en.xen.wiki/w/Ugandan) | Equipentatonic and equiheptatonic scales, where the octave is split into near-equal steps unlike any Western scale. | Study | Now |
| [Kubik, “The Structure of Kiganda Xylophone Music”](https://journal.ru.ac.za/index.php/africanmusic/article/view/606/353) | How two or three players on one amadinda xylophone interlock parts into a melody none of them plays alone. | Study | Later |
| [International Library of African Music archive, Rhodes University](https://digitalarchives.ru.ac.za/s/ilam/page/about-the-archive) | Hugh Tracey’s field recordings and instruments from across sub-Saharan Africa; listen before designing any African instrument. | Study; recordings keep their rights | Later |
| [Andean Music Teacher Guide, Ohio State University](https://clas.osu.edu/andean-music-teacher-guide) | The siku panpipe is split into two halves, ira and arka, so two players must alternate notes to play one tune; a ready-made co-op mechanic. | Free to read | Now |

**Gaps and what was not checked**

- The Thesaurus Musicarum Latinarum (the big archive of medieval Latin music treatises) was offline after an outage at Indiana University, so it has no entry.
- Kora and mbira tunings have no measured entry yet; the Xenharmonic and ILAM entries are the place to start.
- North American Indigenous music and Byzantine theory beyond the eight modes have no dedicated entries yet.
- Licences on scholarly pages were mostly not stated; treat them as Study, and take only the theory, never their recordings or text.

## Image banks, maps, fonts and free 3D assets

First picks: the Met, Smithsonian and Art Institute of Chicago open-access collections, because their public-domain images are released as CC0 and can go straight into the game.

**Open-access image collections**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [The Met Open Access](https://www.metmuseum.org/en/hubs/open-access) | Hundreds of thousands of public-domain artworks and objects, high resolution; filter for open-access items. [Policy](https://www.metmuseum.org/en/policies/image-resources). | Open-access items CC0 |
| [Smithsonian Open Access](https://www.si.edu/newsdesk/releases/smithsonian-releases-28-million-free-images-broader-public-use) | Millions of images and 3D scans across science, technology and art, with an [API](https://www.si.edu/openaccess/devtools). | Open-access items CC0 |
| [Art Institute of Chicago open access](https://www.artic.edu/open-access/open-access-images) | Large CC0 collection plus a [public API](https://api.artic.edu/docs) that agents can query directly. | Open-access items CC0 |
| [Wellcome Collection images](https://docs.wellcomecollection.org/collections-information/lQ0fMyP8xr8hWWJiQkfl/enquiries/images-and-copyright/copyright-images) | Medicine, alchemy, anatomy and occult manuscripts. | Per item: PD, CC BY or CC BY-NC |
| [David Rumsey Map Collection](https://www.davidrumsey.com/about) | 130,000+ historical maps, globes and celestial charts; world maps, star charts and route ideas. | Mostly CC BY-NC-SA; [FAQ](https://www.davidrumsey.com/help/faq) |

**Fonts**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [IM Fell typefaces](https://fontsource.org/fonts/im-fell-english/about) | Digitized 17th-century printing types; instantly reads as an old book or treatise. | SIL Open Font License, reuse |
| [Junicode](https://junicode.sourceforge.io/) | A scholarly medieval font with many historic letters and symbols; good for manuscripts and alchemy notes. | SIL Open Font License, reuse |

**3D and texture assets**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Poly Haven](https://polyhaven.com) | Photo-scanned textures, lighting (HDRIs) and models; see its [licence page](https://www.polyhaven.com/license). | CC0, reuse |

## Open questions and limits

- **The game’s design:** no design notes for the game were found, so nothing here is tuned to its genre or setting yet. Once those are set, cut the rows that don’t fit and add a line at the top saying which sections matter most.
- **Licences:** The compiler read the licence on the source’s own page only for Light and Matter (CC BY-SA) and The Nature of Code (CC BY-NC-SA). The rest come from the sources’ own descriptions or are marked “check”; confirm on the item’s page before shipping an asset, and keep a credits file.
- **Commercial use:** several sources (MIT OCW, Rumsey maps, some Wellcome and Freesound items, the BBC archive) forbid commercial use. If the game might ever be sold, ship only PD, CC0, CC BY and CC BY-SA items.
- **Now and later:** only the science fiction section labels each entry. Elsewhere, anything beyond the current physics and maths chapters counts as a later direction.
- **Thin areas:** the World traditions section now covers Africa, Oceania, the Americas and South and Southeast Asia, but each region has only six to ten entries. Central Asia, the Caucasus, the Arctic and the Caribbean now have four or five entries each. Still thin: the Pacific beyond Aotearoa and Micronesia, the Horn of Africa beyond Ethiopia, minority peoples inside larger states such as the Roma and the Ainu, Pueblo and Southeastern homes, and North American Indigenous music. Add depth where a part of the game calls for it.
- **Not opened:** the GDC Vault talk, paid books, films and game store pages were judged from search results and reviews, not opened in full.
