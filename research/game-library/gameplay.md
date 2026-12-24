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
