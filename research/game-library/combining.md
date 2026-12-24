# Combining the pieces

Part of the [Python Desk game reference library](README.md). Read this when you invent something new. Deal cards from [idea-cards.tsv](idea-cards.tsv) with `node tools/game-library.mjs combine`, and log what you used in [use-log.tsv](use-log.tsv).

> This file is the master copy. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).

**For:** whoever invents a new place, creature, instrument or story. Not for fixes, tuning, reviews, or building from a finished brief.

**One hand per design.** The person who designs the place deals once and passes the result on. If each helper deals its own cards, the room's look, sound and puzzle stop belonging together. The one exception comes before the design: in an [idea talk](../game-team.md#talking-a-choice-over), two agents each deal a hand and compare what they found, and the designer then builds one idea.

**In The Silent Giant** the land and sky are almost Earth, only a little stranger. That is the ground the strange stands out from, not a limit on it: the owner wants scary, eerie, weird, funny, tender and grand places, with different looks, and no single style for all. Nothing in the world names or copies a culture of Earth. Take how a thing works and leave its look, names and ornaments behind: a stick chart may become a way to read swell, but no stick chart hangs on a wall there. The game's own physics problems and places come first, and a dealt card may lose to them.

The library is a box of parts, not a menu. The job is to put two or three distant parts together until something appears that neither part had alone: a new rule, a mechanic, a principle, a creature or a sound. One part used on its own, or a familiar part dressed in a new skin, is the average answer this library exists to avoid. So is a strange mix that serves nothing: every combination has to earn its place in the world, in play and in the look. Agents drift toward the most typical idea by default, so the method below works against that on purpose.

**The method**

- **Draw, don’t pick.** Start from a dealt set of idea cards rather than your own choice: `node tools/game-library.mjs combine` deals two or three cards of different kinds, from different fields and cultures, weighted toward rare and rarely used ones. Put the card ids in your pull request; `combine --cards` with those ids deals the same set again, while a seed repeats a deal only until the cards or the log change. Hand-picking slides back to the familiar.
- **At least one niche part,** and one from a minority, Indigenous, diaspora or small-language tradition whenever the draw allows it.
- **Write five ideas and drop the first three.** The first ideas are the most typical ones. Rate each idea by how typical it is, and keep the least typical one that passes the keep-or-cut test.
- **Emergence, not collage.** Test whether a new rule or principle comes from how the parts interact. If you can remove one part and the idea still works, that part was a costume. Juul’s games of emergence and Breath of the Wild’s chemistry rules show the target: a few rules that combine into many situations.
- **Earn its place: the keep-or-cut test.** Novelty is not the goal on its own; a combination stays only if it passes all three checks. **World:** it follows from a cause that the world already has ([One logic, many faces](../game-world.md)) and fits the ecology of where it lands, so a creature has something to eat, a building answers its climate and a machine has a reason to exist there. **Play:** it makes play clearer, richer or more meaningful, and the player can learn and use it. **Look and sound:** it belongs with what surrounds it. If it fails one, change it or cut it, however clever it is. Nature is the model: in [Biomes, landscapes and natural phenomena](biomes-phenomena.md), every strange thing has a job.
- **Borrow the logic, not only the look.** Take how a thing works as well as how it appears: Llull’s rotating wheels as a way to recombine, a khipu’s knots as a way to store state, a stick chart as a model of waves.
- **Keep the physics true.** Whatever the parts, the physics and maths must check out against the textbooks in this library. The strangeness goes everywhere else.
- **Then be bold.** The owner wants this work bold, exploratory and ambitious. When two ideas both pass the test, take the one that has not been done before, and find its riskiest part with a small, cheap trial first. A daring idea that fails a trial costs an hour; a safe one costs the player's wonder. Log what failed too.
- **Keep several directions alive.** Offer two or three ideas that differ in kind, not three versions of one. Quality-diversity search is the model: the best idea in each niche, not one winner.
- **Use a twist when stuck.** The combine command prints one constraint, such as “do it the other way round” or “make the mistake the mechanic”. Oulipo, Oblique Strategies and TRIZ are where this habit comes from.
- **Treat living and sacred traditions with care.** Draw on what communities have published, follow each entry’s licence and notes, and never copy a sacred object.
- **Say why it works and log it.** Explain the combination in one sentence, then add a row to the use log, [`use-log.tsv`](use-log.tsv). Cards used often are dealt less, so the whole set keeps rotating.

**A worked example**

`node tools/game-library.mjs combine --cards ans-synth,himmapan,banu-musa` deals the ANS synthesizer (Russian: drawings on glass that play as sound), Himmapan creatures (Thai: hybrids from a hidden forest) and Banū Mūsā’s trick vessels (Arabic: siphons and valves that pour and refill by themselves), with the twist “swap a sense: hear what was seen”. (Dealing the same cards again draws a new twist.)

1. A Himmapan beast that sings. Dropped: one of the first, most typical ideas.
2. A trick vessel shaped like a Himmapan beast. Cut: the creature is a costume, and removing it changes nothing.
3. Drawings that summon creatures. Dropped: typical, and the drawing does no work.
4. **Kept.** The hidden forest’s water runs through chains of self-filling vessels, and Himmapan hybrids nest in their air chambers. As siphons fill and empty, each chamber’s resonant pitch changes, so the creatures’ calls tell the player where the water is. *World:* the creatures use the pitch to know when to move, so the vessels and the beasts belong together. *Play:* flow puzzles are solved by ear, and the player learns siphons and air-column resonance, which the physics textbooks can check. *Look and sound:* the vessels are carved in the forest’s own style, so the Abbasid design gives the logic, not the look.
5. **Changed, then kept as a second direction.** The player paints a spectrum on glass to compose a call; each part of a hybrid answers one band, so drawing the call assembles the creature. It failed *World* at first (why would a forest answer drawings?) and passed once the glass became the forest’s own wind-chimes, so the drawing became a tuning.

Log line: `2026-12-24  21  ans-synth,himmapan,banu-musa  <agent>  idea 4 kept, idea 5 kept after a change  kept  <pull request>`.

The ideas behind this method, with links: [Sources on combining ideas](combining-sources.md). Nobody needs them to use it.
