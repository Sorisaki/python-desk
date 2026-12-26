# Gameplay mechanics, systems and games to study

Part of the [Python Desk game reference library](README.md). Licence tags: **PD**, **CC0**, **CC BY** and **CC BY-SA** items can go into the game, with credit where the tag asks, and **CC BY-NC** only while the game is non-commercial. Everything else, including **Study**, **Free to read** and **Paid**, is for ideas only. Full rules: [How to use this library](README.md#how-to-use-this-library).

> This file is the master copy. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).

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

**Level design, wayfinding and spatial guidance**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [The Level Design Book — Wayfinding](https://book.leveldesignbook.com/process/blockout/wayfinding) | Reframing player guidance as wayfinding grounded in architecture and mental maps, with a critique of trying to secretly manipulate players onto a single critical path. | CC BY-NC-SA 4.0 |
| [The Level Design Book — Prospect-refuge](https://book.leveldesignbook.com/process/blockout/massing/prospect-refuge) | Applies Appleton's landscape theory of wide views (prospect) and sheltered vantage points (refuge) to 3D blockouts and spatial massing. | CC BY-NC-SA 4.0 |
| [The Level Design Book — Lighting](https://book.leveldesignbook.com/process/lighting) | Practical guide to motivating light, managing contrast and readability, and using brightness and shadow to shape space during level production. | CC BY-NC-SA 4.0 |
| [Mitchell, Connecting Visuals to Gameplay at Valve (MIGS 2008)](https://cdn.fastly.steamstatic.com/apps/valve/2008/MIGS08_ConnectingVisualsToGameplay.pdf) | Valve slides showing how silhouettes, value gradients and rim highlights establish an instant gameplay read hierarchy in Team Fortress 2 and Left 4 Dead. | Study |
| [El-Nasr et al., Dynamic Lighting for Tension in Games (Game Studies, 2007)](https://gamestudies.org/0701/articles/elnasr_niedenthal_knez_almeida_zupko/) | Open-access journal paper analysing how dynamic lighting contrast and mise-en-scène focus visual attention and shape dramatic tension in 3D play. | Study |
| [Gazzard, Unlocking the Gameworld: The Rewards of Space and Time (Game Studies, 2011)](https://gamestudies.org/1101/articles/gazzard_alison/) | Open-access paper examining how games treat unlocked routes, shortcuts and newly opened spaces as primary rewards alongside progression and sustenance. | Study |
| [Denfaminicogamer, Report on Nintendo's 8 CEDEC 2017 lectures on Breath of the Wild (Japanese)](https://news.denfaminicogamer.jp/kikakuthetower/171016) | Japanese report on Nintendo's CEDEC 2017 talks covering the triangle rule for gradual terrain reveals and attraction points (inryoku) that guide open-world exploration. | Study |
| [Dark Souls 1 Design Works Interview (Hidetaka Miyazaki et al., archived on Souls Lore)](https://soulslore.wikidot.com/das1-design-works) | Transcript of FromSoftware's Design Works interview describing how rough map layouts and spatial flow dictated lore and area design across Lordran's interconnected world. | Study |
| [A Pattern Language — Open Pattern Index (patternlanguage.cc)](https://patternlanguage.cc/) | Browsable index of all 253 architectural patterns from Alexander et al.'s A Pattern Language, useful for looking up path, light, transition and view concepts across scales. | Study |

**Puzzle teaching and movement feel**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Swift and Wolpaw, Integrating Narrative and Design: A Portal Post-Mortem (GDC 2008)](https://cdn.fastly.steamstatic.com/apps/valve/2008/GDC2008_PortalPostMortem.pdf) | Valve post-mortem slides on shrinking the delta between story and gameplay, trimming narrative fat, and letting playtests reveal where players actually need help. | Study |
| [Stelly, Physical Gameplay in Half-Life 2 (GDC 2006)](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_PhysicalGameplayInHL2.pdf) | Valve talk framing game design as training and testing physical skills, listing teaching tools (sandbox, clues, forced choices) and obstacles like peril and combat. | Study |
| [The Structure of Fun: Learning from Super Mario 3D Land's Director (Game Developer)](https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director) | Interview with Koichi Hayashida explaining how Nintendo adapts the four-panel manga structure kishoutenketsu to introduce, develop, twist and conclude one mechanic per level. | Study |
| [Mental staircases and paradoxical suitcases: Crafting the world-hopping puzzles of Cocoon (Game Developer)](https://www.gamedeveloper.com/design/mental-staircases-and-paradoxical-suitcases-crafting-the-world-hopping-puzzles-of-cocoon) | Interview with Jeppe Carlsen on conceptualising nested worlds, evaluating puzzles beyond sheer difficulty, and streamlining mechanics through iteration. | Study |
| [Road to the IGF: Croteam's The Talos Principle (Game Developer)](https://www.gamedeveloper.com/design/road-to-the-igf-croteam-s-i-the-talos-principle-i-) | Lead designer Davor Hunski on shifting a shooter studio into first-person philosophical puzzle design and structuring its mechanics. | Study |
| [Thorson, Celeste & Forgiveness (Maddy Makes Games)](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html) | Creator's concise breakdown of ten movement forgiveness tricks—coyote time, jump buffering, corner correction, halved-gravity peaks and stamina refunds—that make hard platforming feel kind. | Study |
| [Thorson, Celeste & TowerFall Physics (Maddy Makes Games)](https://maddymakesgames.com/articles/celeste_and_towerfall_physics/index.html) | Creator's implementation notes on separating collidable Solids from dynamic Actors with simple grid-based collision rules that keep platformer physics predictable. | Study |
| [Swink, Game Feel: The Secret Ingredient (Game Developer)](https://www.gamedeveloper.com/design/game-feel-the-secret-ingredient) | Foundational essay defining game feel through real-time control, kinetic response and polish, using Super Mario 64 to explain why movement is enjoyable before any goal exists. | Study |
| [The Level Design Book — Metrics](https://book.leveldesignbook.com/process/blockout/metrics) | Defines player and architectural metrics as decision-making tools for scale and clearances while warning against treating numbers as infallible design laws. | CC BY-NC-SA 4.0 |
| [The Level Design Book — Quake metrics](https://book.leveldesignbook.com/process/blockout/metrics/quake) | Concrete engine case study tying player collision bounds, jump reach and movement speed to grid-based architectural proportions. | CC BY-NC-SA 4.0 |
| [Valve, Character Locomotion in Half-Life: Alyx (SIGGRAPH 2021)](http://media.steampowered.com/apps/valve/2021/Half-Life_Alyx_Locomotion_Slides.pdf) | Technical slides on first-person VR locomotion comfort, movement tuning and spatial constraints in a physics-driven environment. | Study |

**Pacing, playtesting and difficulty**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Grip, 4-Layers, A Narrative Design Approach (Frictional Games)](https://frictionalgames.com/2014-04-4-layers-a-narrative-design-approach/) | Thomas Grip's framework integrating story, mechanics, atmosphere and player presence so puzzles and pacing do not break the subjective journey. | Study |
| [Valve, Half-Life 2 Design Process (GDC 2006)](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_HL2DesignProcess.pdf) | Valve's internal account of building Half-Life 2 through decentralised cabals, iterative blockouts and playtest-driven pacing adjustments. | Study |
| [Valve, Replayable Cooperative Game Design: Left 4 Dead (GDC 2009)](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ReplayableCooperativeGameDesign_Left4Dead.pdf) | Valve GDC slides on structuring cooperative maps for varied pacing and repeated playthroughs around a procedural director. | Study |
| [Ambinder, Valve's Approach to Playtesting: The Application of Empiricism (GDC 2009)](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf) | Compares direct observation, think-aloud verbal reports, Q&As, telemetry and physiological data, explicitly listing the biases and blind spots of each method. | Study |
| [The Level Design Book — Playtesting](https://book.leveldesignbook.com/process/blockout/playtesting) | Concise handbook on running playtests, catching unknown unknowns with outside players, prioritising observed behaviour over opinions, and taking lightweight stats. | CC BY-NC-SA 4.0 |
| [Difficulty in games (Game Developer)](https://www.gamedeveloper.com/design/difficulty-in-games) | Developer essay critiquing upfront easy/medium/hard menus because new players lack the context to judge which setting fits their skill before playing. | Study |

**Creature behaviour and readable AI**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Booth, The AI Systems of Left 4 Dead (Valve, 2009)](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf) | Primary slide deck detailing Left 4 Dead's navigation meshes, reactive path following and AI Director, distinguishing pacing frequency from difficulty amplitude. | Study |
| [Thompson, Revisiting the AI of Alien: Isolation (Game Developer)](https://www.gamedeveloper.com/design/revisiting-the-ai-of-alien-isolation) | Breakdown of the Xenomorph's two-part system—an all-knowing director that nudges the area without giving exact positions, and a local behaviour tree that hunts fairly. | Study |
| [Simpson, Behavior trees for AI: How they work (Game Developer)](https://www.gamedeveloper.com/programming/behavior-trees-for-ai-how-they-work) | Clear programmer's guide to composite, decorator and leaf nodes for structuring modular, inspectable NPC decision trees that stay readable as creatures grow complex. | Study |

**Camera comfort, accessibility and controller feel**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Ang and Quarles, Reduction of cybersickness systematic review (Frontiers in Virtual Reality, 2023)](https://www.frontiersin.org/journals/virtual-reality/articles/10.3389/frvir.2023.1027552/full) | Systematic taxonomy of cybersickness mitigations across virtual camera motion, FOV restriction, rest frames, and visual filters, noting that framed desktop displays trigger less sickness than immersive headsets. | CC BY 4.0 |
| [Game Accessibility Guidelines, full list](https://gameaccessibilityguidelines.com/full-list/) | Industry checklist sorted into basic, intermediate, and advanced tiers covering subtitles, non-audio cues, colour-independent signalling, FOV defaults, motion-sickness toggles, and readable scalable text. | Free to read |
| [Xbox Accessibility Guideline 101: Text display (Microsoft Learn)](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101) | Concrete UI lettering baseline specifying minimum body heights of 26 px at 1080p and 52 px at 4K for TV/sofa viewing versus 18 px and 36 px for desktop monitors, plus spacing and scaling controls. | Free to read |
| [W3C WCAG 2.2 Understanding Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) | Normative accessibility standard defining minimum luminance contrast ratios of 4.5 to 1 for normal text and 3 to 1 for large text, giving a testable readability bar for HUD labels and captions. | Free to read |
| [Okabe and Ito, Color Universal Design (Colorblind Barrier Free)](https://jfly.uni-koeln.de/color/) | Widely adopted colour-blind-safe design guide contrasting vermilion and bluish green against ambiguous red-green pairs so critical world states remain separable under protanopia and deuteranopia. | Free to read |
| [Pérez Ramil, Understanding thumbstick deadzones](https://minimuino.github.io/thumbstick-deadzones/) | Technical comparison of axial, radial, scaled radial, and inner-outer gamepad deadzones with pseudocode and visualizers to remove stick drift while preserving smooth diagonal steering and fine aiming. | Free to read (GFDL 1.3) |
| [Malone and Brünken, Hazard Perception, Presence, and Simulation Sickness on Desktop vs HMD (2021)](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.647723/full) | Controlled comparison showing a 180-degree triple flat-monitor desktop setup produced no simulator-sickness increase (M = -6 SSQ) versus +62 SSQ and 7 percent dropout in VR; presence matched on the questionnaire, though VR drew more head sway. Six drives of about 3 minutes each. | CC BY 4.0 |
| [Dużmańska, Strojny and Strojny, Temporal Aspects of Simulator Sickness (2018)](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.02132/full) | Systematic review of how simulator sickness evolves across exposure duration, noting oculomotor strain rising past 25 minutes and adaptation across repeated sessions—key for pacing long rides and time-lapses. | CC BY 4.0 |
| [Iacovides, Cox, Kennedy and others, Removing the HUD: The Impact of Non-Diegetic Game Elements and Expertise on Player Involvement (CHI PLAY, 2015)](https://eprints.whiterose.ac.uk/id/eprint/130581/) | Controlled first-person game study showing removing non-diegetic HUD elements deepens cognitive involvement and sense of control for expert players. The abstract claims this for experts only, so test a bare screen on newcomers. | Free to read |
| [W3C WCAG 2.2 Understanding Three Flashes or Below Threshold (SC 2.3.1)](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html) | Normative photosensitive-seizure thresholds for screens: at most three flashes per second, 20 cd/m2 or 1/17 HDR Michelson contrast limits, saturated-red transition formulas and 10-degree visual-field area caps. | Free to read |
| [W3C WCAG 2.2 Understanding Use of Color (SC 1.4.1)](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) | Accessibility standard forbidding hue as the sole visual signal of state or action, requiring redundant shape, pattern, text or at least 3 to 1 relative luminance contrast. | Free to read |
| [Jagini, Temporal binding in multisensory and motor-sensory contexts (Frontiers in Human Neuroscience, 2021)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8026855/) | Unified Bayesian review of audiovisual temporal binding windows, auditory temporal ventriloquism pulling visual timing, and intentional binding showing how short predictable delays build player agency. | CC BY 4.0 |
