# Combining the pieces

Part of the [Python Desk game reference library](README.md). Read this when you invent something new. Deal cards from [idea-cards.tsv](idea-cards.tsv) with `node tools/game-library.mjs combine`, and log what you used in [use-log.tsv](use-log.tsv).

> This file is the master copy. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).

**For:** whoever invents a new place, creature, instrument or story. Not for fixes, tuning, reviews, or building from a finished brief.

**One hand per design.** The person who designs the place deals once and passes the result on. If each helper deals its own cards, the room's look, sound and puzzle stop belonging together.

**In The Silent Giant** the world is almost Earth, only a little stranger, and nothing in it names or copies a culture of Earth. Take how a thing works and leave its look, names and ornaments behind: a stick chart may become a way to read swell, but no stick chart hangs on a wall there. The game's own physics problems and places come first, and a dealt card may lose to them.

The library is a box of parts, not a menu. The job is to put two or three distant parts together until something appears that neither part had alone: a new rule, a mechanic, a principle, a creature or a sound. One part used on its own, or a familiar part dressed in a new skin, is the average answer this library exists to avoid. So is a strange mix that serves nothing: every combination has to earn its place in the world, in play and in the look. Agents drift toward the most typical idea by default, so the method below works against that on purpose.

**The method**

- **Draw, don’t pick.** Start from a dealt set of idea cards rather than your own choice: `node tools/game-library.mjs combine` deals two or three cards of different kinds, from different fields and cultures, weighted toward rare and rarely used ones. Put the card ids in your pull request; `combine --cards` with those ids deals the same set again, while a seed repeats a deal only until the cards or the log change. Hand-picking slides back to the familiar.
- **At least one niche part,** and one from a minority, Indigenous, diaspora or small-language tradition whenever the draw allows it.
- **Write five ideas and drop the first three.** The first ideas are the most typical ones. Rate each idea by how typical it is, and keep the least typical one that passes the keep-or-cut test.
- **Emergence, not collage.** Test whether a new rule or principle comes from how the parts interact. If you can remove one part and the idea still works, that part was a costume. Juul’s games of emergence and Breath of the Wild’s chemistry rules, below, show the target: a few rules that combine into many situations.
- **Earn its place: the keep-or-cut test.** Novelty is not the goal on its own; a combination stays only if it passes all three checks. **World:** it fits the ecology and logic of where it lands, so a creature has something to eat, a building answers its climate and a machine has a reason to exist there. **Play:** it makes play clearer, richer or more meaningful, and the player can learn and use it. **Look and sound:** it belongs with what surrounds it. If it fails one, change it or cut it, however clever it is. Nature is the model: in [Biomes, landscapes and natural phenomena](biomes-phenomena.md), every strange thing has a job.
- **Borrow the logic, not only the look.** Take how a thing works as well as how it appears: Llull’s rotating wheels as a way to recombine, a khipu’s knots as a way to store state, a stick chart as a model of waves.
- **Keep the physics true.** Whatever the parts, the physics and maths must check out against the textbooks in this library. The strangeness goes everywhere else.
- **Keep several directions alive.** Offer two or three ideas that differ in kind, not three versions of one. Quality-diversity search, below, is the model: the best idea in each niche, not one winner.
- **Use a twist when stuck.** The combine command prints one constraint, such as “do it the other way round” or “make the mistake the mechanic”. Oulipo, Oblique Strategies and TRIZ are where this habit comes from.
- **Treat living and sacred traditions with care.** Draw on what communities have published, follow each entry’s licence and notes, and never copy a sacred object.
- **Say why it works and log it.** Explain the combination in one sentence, then add a row to the use log, [`use-log.tsv`](use-log.tsv). Cards used often are dealt less, so the whole set keeps rotating.

**A worked example**

`node tools/game-library.mjs combine --cards ans-synth,himmapan,banu-musa` deals the ANS synthesizer (Russian: drawings on glass that play as sound), Himmapan creatures (Thai: hybrids from a hidden forest) and Banū Mūsā’s trick vessels (Arabic: siphons and valves that pour and refill by themselves), with the twist “swap a sense: hear what was seen”.

1. A Himmapan beast that sings. Dropped: one of the first, most typical ideas.
2. A trick vessel shaped like a Himmapan beast. Cut: the creature is a costume, and removing it changes nothing.
3. Drawings that summon creatures. Dropped: typical, and the drawing does no work.
4. **Kept.** The hidden forest’s water runs through chains of self-filling vessels, and Himmapan hybrids nest in their air chambers. As siphons fill and empty, each chamber’s resonant pitch changes, so the creatures’ calls tell the player where the water is. *World:* the creatures use the pitch to know when to move, so the vessels and the beasts belong together. *Play:* flow puzzles are solved by ear, and the player learns siphons and air-column resonance, which the physics textbooks can check. *Look and sound:* the vessels are carved in the forest’s own style, so the Abbasid design gives the logic, not the look.
5. **Changed, then kept as a second direction.** The player paints a spectrum on glass to compose a call; each part of a hybrid answers one band, so drawing the call assembles the creature. It failed *World* at first (why would a forest answer drawings?) and passed once the glass became the forest’s own wind-chimes, so the drawing became a tuning.

Log line: `2026-12-24  21  ans-synth,himmapan,banu-musa  <agent>  idea 4 kept, idea 5 kept after a change  kept  <pull request>`.

**Sources on combining ideas**

| Source | Idea to use | Where to read | Licence |
| --- | --- | --- | --- |
| Koestler, *The Act of Creation* (1964) | Bisociation: a new idea is two unrelated frames of reference colliding. | [Open Library record](https://openlibrary.org/books/OL43325082M) | Study; book in copyright |
| Boden, *The Creative Mind* (2nd ed., 2004) | Three kinds of creativity: combining, exploring a space and transforming it. Aim past combination toward changing the rules of the space. | [Routledge](https://www.routledge.com/9780415314534) | Paid |
| Fauconnier and Turner, *The Way We Think* (2002) | Conceptual blending: a blend has structure that neither input had. The test for emergence above. | [Basic Books](https://www.hachettebookgroup.com/titles/gilles-fauconnier/the-way-we-think/9780465087860/) | Paid |
| Stanley and Lehman, *Why Greatness Cannot Be Planned* (2015) | Fixed objectives mislead; interesting stepping stones lead further. | [Springer](https://www.springer.com/gp/book/9783319155234) | Paid |
| Lehman and Stanley, “Abandoning Objectives: Evolution through the Search for Novelty Alone” (2011) | Novelty search: rewarding difference alone can beat searching for the goal. | [Paper PDF](https://www.cs.swarthmore.edu/~meeden/cs81/f17/papers/lehman_ecj11.pdf) | Study |
| Mouret and Clune, “Illuminating search spaces by mapping elites” (2015) | MAP-Elites: keep the best solution in each niche across chosen traits instead of one overall best. | [arXiv](https://arxiv.org/abs/1504.04909) | Study |
| Zhang and others, “Verbalized Sampling” (2025) | Why language models collapse to typical answers, and a fix: ask for several candidates with how likely each is, then choose from the tail. | [arXiv](https://arxiv.org/abs/2510.01171v3) | Study |
| Johnson, *Where Good Ideas Come From* (2010) | The adjacent possible: new ideas sit one step from parts that already exist. | [Penguin Random House](https://www.penguinrandomhouse.com/books/299687/where-good-ideas-come-from-by-steven-johnson/9781101444207) | Paid |
| Arthur, *The Nature of Technology* (2009) | New technologies arise as combinations of existing ones. | [Simon & Schuster](https://www.simonandschuster.com/books/The-Nature-of-Technology/W-Brian-Arthur/9781416544067) | Paid |
| Lévi-Strauss, *Wild Thought* (*La Pensée sauvage*, 1962; new translation 2021) | The bricoleur: building from a fixed set of odds and ends, much like this library. | [University of Chicago Press excerpt](https://pressblog.uchicago.edu/2021/03/29/read-an-excerpt-from-wild-thought.html) | Paid |
| Ramon Llull’s *Ars* (Majorca, 13th century) | Lettered rotating wheels that generate every combination of a set of ideas; an early combination machine and a ready interface. | [Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/entries/llull/) | Study |
| Ifá divination system (Yoruba, West Africa) | A corpus of 256 odù, each with its own signature cast with palm nuts or a chain; a living tradition built on a combinatorial set of signs. Structure only, never sacred text. | [UNESCO](https://ich.unesco.org/en/RL/ifa-divination-system-00146) | Study; living sacred tradition |
| Mitate-e (見立絵, Japan) | Parody pictures that restage a classic in a contemporary scene, read only by viewers who know both; recombination by allusion. | [JAANUS](https://projects.mcah.columbia.edu/jaanus/record/mitatee) | Study |
| Oulipo, *L’Oulipo : mode d’emploi* (French, BnF, 2014) | Writing under constraints; Queneau’s ten sonnets whose cut lines make 10^14 poems. | [BnF teaching sheet (PDF)](https://multimedia-ext.bnf.fr/pdf/fiche_Oulipo.pdf) | Study |
| Eno and Schmidt, *Oblique Strategies* (1975) | A deck of cards, each with one sideways instruction for breaking a rut. | [V&A record](https://collections.vam.ac.uk/item/O189938/oblique-strategies-card-eno-brian/) | Study |
| TRIZ inventive principles (Altshuller, Soviet Union; Livotov’s 2022 edition) | Forty principles for inventing, such as segmentation, “the other way round” and turning harm into benefit, usable as prompts. | [Livotov brochure (PDF)](https://www.hs-kl.de/fileadmin/betriebswirtschaft/Aus_der_BW/Opinnometh/OntoSustIP/40_Inventive_Principles_with_160_Operators_2022.pdf) | Study |
| Juul, “The Open and the Closed: Games of Emergence and Games of Progression” (2002) | Simple rules combining, leading to variation. | [Author’s site](https://jesperjuul.net/text/openandtheclosed.html) | Free to read |
| Fujibayashi, Takizawa and Dohta, “Change and Constant: Breaking Conventions with Breath of the Wild” (GDC 2017) | A few element rules (fire, wind, electricity) interacting with physics give many solutions. | [GDC Vault](https://gdcvault.com/play/1024562/Change-and-Constant-Breaking-Conventions) | Free to watch |
