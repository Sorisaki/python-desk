# Play and level design

For whoever lays out a space, a puzzle or a way through, and for whoever reviews one. What the world is comes from [One logic, many faces](game-world.md), and new ideas from [Combining the pieces](game-library/combining.md). This page is about what a player then sees, tries and does. A game's own core rules come before it.

## From idea to a place that plays

Do the smallest thing that teaches you something about the player, and do it soon. Looks come last, because art costs more to change than play.

1. **On paper: the plan and the walk.** Draw rooms, heights and ways in metres, from above and from the side. Then write what a first-time player sees, thinks and does, minute by minute, wrong ideas included.
2. **The riskiest question first.** Name the one thing that would sink the place. Test only that, by sums, a flat sketch or one bare room.
3. **Grey blocks, playable.** True sizes, true physics, plain lights, no art. Everything the player must read has to be readable already.
4. **An automatic player** tries the right way, the sensible wrong ways and random ones. It proves that the place *can* be won, and that wrong ideas lose. It proves nothing about people.
5. **People play. We keep quiet.** See *Watching*. Fix the worst thing, and watch again. The place is finished when it no longer hurts to watch.
6. **Then its [look](#the-view-in-play), [sound](game-music.md) and creatures,** and one more watching, because light and detail change where people look.

## The view in play

**Lead and Maker.** For the first polish pass in The Silent Giant, pick one playable stretch from a reveal to a puzzle response. Keep its physics, route and local direction (`LOOK.md`) intact. What makes it recognisable even in silhouette? Put a familiar measure in the foreground, frame the action in the middle distance or let a far landmark appear as you turn. Keep the walk as a benchmark for quality and cost. Let the next place choose its own palette.

**Specialists and Lighter.** Start with the fault you can see from the path. Try [native tools](agent-tools.md#the-rule-get-the-tool) first. The techniques below are options. Check the [rights and credits](game-library/README.md#how-to-use-this-library) of every imported asset.

- **Form before finish.** Follow the [history of the land](game-landscape.md#shaping-a-landscape) from skyline to ledge to chip. Where rock meets water, carry cracks down through the waterline and collect sediment where the flow slackens. Fix the contour and contact in geometry before blending the join. Try Blender Geometry Nodes for related shapes, baked normals or displacement for relief.
- **Surfaces.** Layer PBR maps at the scale of the material. Let the same wear or wetting change colour, roughness and fine relief as the substance warrants. Try decals for isolated marks or runtime virtual textures for ground contact. Look for repeating stock patterns at walking distance.
- **Light and motion.** Trace shadows and reflections back to their sources. Check softness against apparent source size and exposure on both sides of a threshold. Where would mist collect, what depth does it reveal, what clue does it hide? Let the simulated flow carry Niagara particles where they make a force legible. Keep filmic grading restrained. Cut bloom and busy detail that compete with the interaction.

**Before accepting a change.** Only the lead runs Unreal, one run at a time. For The Silent Giant use the [project checks](agent-tools.md#what-the-game-already-has) for physics, Tour and Studio. Match before and after at player height on approach, at the decision and during the response. Repeat the same camera move and settings. On target hardware report GPU frame time in ms for both runs with GPU, resolution and quality. Check moving edges, reflections and shadows for shimmer, trails or popping.

Give a fresh reviewer the unlabelled views and clips before the design. Ask where the eye goes, what to try and what changed in response. Report faults by view or second. [Watch a new player](#watching) when readability is at stake. Separate what was seen, measured or done by a player and mark missing checks unverified.

## What a good place does

**Finding the way**

- Give people what they need to find their own way, and let them ignore it. They wander off the road on purpose, and that is play.
- Show the goal early. Let slopes and round forms uncover things little by little; a square edge makes them appear all at once. Both are useful.
- People look where they walk, seldom upwards, and at whatever differs in light, colour, shape or movement.
- Start with quiet help (a view, a light, a sound) and add plainer help only where watching shows that it is needed.
- A place is remembered by its paths, edges, districts, crossings and landmarks. If you can't draw it from memory after one visit, neither can they.

**Sub-levels**

- Give each level its own floor plan, light, sound and way of moving, and let at least one be seen from another before it can be reached.
- Join them more than once. A way that loops back and opens a short cut turns a far place into a near one.
- One way in is found only by the curious, and nothing on the road needs it.

**Joins**

- A place is one body, not a pile of parts. Where rooms, ways and slopes belong to the same rock, model them as one shape with one skin, so there is no seam to hide.
- Each asset touches what carries it: ask the surface where it is (a trace) before you set a lamp, a plant or a rope on it. Nothing floats, sinks in or flickers against its neighbour.
- Materials, grain and scale carry on across a join. Water meets rock along a shore, not along a straight cut.
- Feet, camera and swimmer cross every join in both directions without a snag, a jump or a gap.
- Cut the shape across before you build it. Three slices show thin walls, slivers and rooms that break through.

**Teaching without words**

- Teach where nothing threatens. Danger, hurry and forced choices use up the attention that learning needs.
- One idea grows in four beats: meet it safely, use it a little further, meet it turned round, bring it home. The third beat is where the surprise lives.
- Show that trying is allowed, and make failing cheap. Across 53 studies, letting learners try a problem before formal explanation beats instruction-first on average, though not for the youngest pupils, grades two to five (Sinha and Kapur, 2021), and paired contrasting cases help learners invent the right quantity before seeing a formula (Brahmia and others, 2017).
- Remove on-screen chrome cautiously: dropping non-diegetic HUD elements deepened involvement for expert players (Iacovides and others, 2015). The abstract claims nothing for newcomers, so watch some of them play without it.
- An idea that nothing later needs is cut.
- **A great finish is an easy puzzle with time pressure and drama.** Portal's makers dropped three busier endings after watching people play them, and the easy one worked. The hard thinking comes before.

**Moving**

- Fix the measures of the body early: step, leap, reach, safe fall. Then trust watching more than sums.
- Be a little kinder than the player can see: a leap still counts just after the edge, or just before landing. Physics stays exact; the timing of a key press is not physics.

**Pace**

- Chart how much attention each minute asks for, and leave valleys. After a peak comes rest, even when everything is going well.
- Change how *often* things press before you change how *hard*.

**Shallow and deep in one place**

- Don't make people choose how they want to play before they have played. Start them, then offer.
- What the deeper way adds is a further question about the same thing, not a longer road to the same door.

**Creatures**

- A creature finds the player with its own senses. A hidden hand may send it to the right part of the world, but never tells it where you are.
- Before it does anything that matters, it shows that it will, by body and by sound, long enough to answer.

## Watching

Two or three people show most of what is badly wrong with a place. They must not know the answer, and best of all don't know the game.

- **Before:** write down what you expect them to do, and the one thing you want to learn.
- **During:** say only the controls. No hints, no answers, no excuses, however painful. If they're stuck for good, note the minute, then help.
- **What they do counts for more than what they say.** Don't ask them to talk while they play when you are testing a puzzle: it changes how they think.
- **After:** "What were you trying to do there? What did you think that was?" Never "Did you notice the light?"
- **Record it.** Numbers show where, watching shows why. An average hides the one person who was lost for ten minutes.
- **Change little by little,** worst thing first, and look for what happened to several people.

An agent can play by sums, read a plan and guess at trouble. It can't show that something is fun, clear or frightening, and mustn't claim it.

## Reviewing

Answer each line with a place or a minute and what you saw, not with a mark. "Not seen" is an answer.

| Look at | Ask |
| --- | --- |
| First sight | What draws the eye on entering? Is it what matters? |
| Way | Where could someone be lost, and what would bring them back? Can they tell where they've been? |
| Levels | What can be seen before it is reached? Which way loops back? What do only the curious find? |
| Joins | Follow every seam, on foot and by eye: gaps, steps, flicker, floating or sunken things, stretched grain, a sudden change of scale or style? |
| Teaching | Where is each idea first met, and is it safe there? What does a wrong idea show? |
| Wrong ideas | The three likeliest. What happens for each, and can it be read? |
| Luck | What does a random try win? Can it win twice? |
| Body | What do legs and hands do here that they do nowhere near by? Is it pleasant with no goal? |
| Pace | Longest wait, longest rest, longest strain. What changes after each? |
| Loss | What is lost, what is left to learn from, how soon can they try again? |
| Shallow and deep | Is it whole for someone who does no sums? Does the deeper way ask something new? |
| Change | What differs on a second visit, and what caused it? |
| Detail | Three small things worth a closer look, each with a cause |
| Worst thing | One. And the smallest change that would mend it |

A new agent reviews, never the maker, and before it reads the design it says what it thinks the place is about.

## Tools

- **A trail of every play-through:** where the player was and looked, four times a second, and what they touched. In The Silent Giant every game started with `Tools\play.cmd` writes one, and `Tools/trail.py` draws the way from above and from the side, and marks where someone stood still, turned back or tried again.
- **An automatic player** in the real engine with the inputs that a hand has.
- **A chart of the pace,** drawn from the trail, beside the one you planned.

## Where this comes from

All of these are in [Gameplay](game-library/gameplay.md) and [Physics and maths](game-library/physics-maths.md). Read by the lead: Valve on [playtesting](https://cdn.fastly.steamstatic.com/apps/valve/2009/GDC2009_ValvesApproachToPlaytesting.pdf), [Portal's making](https://cdn.fastly.steamstatic.com/apps/valve/2008/GDC2008_PortalPostMortem.pdf), [Half-Life 2's process](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_HL2DesignProcess.pdf) and [its physics puzzles](https://cdn.fastly.steamstatic.com/apps/valve/2006/GDC2006_PhysicalGameplayInHL2.pdf); The Level Design Book on [finding the way](https://book.leveldesignbook.com/process/blockout/wayfinding) and [playtesting](https://book.leveldesignbook.com/process/blockout/playtesting); Hayashida on [four beats](https://www.gamedeveloper.com/design/the-structure-of-fun-learning-from-i-super-mario-3d-land-i-s-director); Thorson on [forgiveness](https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html). Added from the library's teaching and comfort sections: Sinha and Kapur on [Productive Failure](https://eric.ed.gov/?id=EJ1308129), Brahmia and others on [Physics Invention Tasks](https://arxiv.org/abs/1602.02033), Iacovides and others on [removing the HUD](https://eprints.whiterose.ac.uk/id/eprint/130581/), and Malone and Brünken / Dużmańska and others on flat-screen comfort and exposure duration. In part: Nintendo's [triangle rule](https://news.denfaminicogamer.jp/kikakuthetower/171016) (Japanese), [Alien: Isolation's creature](https://www.gamedeveloper.com/design/revisiting-the-ai-of-alien-isolation), [choosing a difficulty](https://www.gamedeveloper.com/design/difficulty-in-games). "Two or three people show most" is our own working rule, not a finding.

**They disagree** on whether a level should steer people without their knowing. Valve and Nintendo design the pull, and The Level Design Book calls that a false picture of how people play. We side with the book for the road, and with Valve for the first minutes of a new idea.

**Not tried yet.** No person has played a place made by this page. After the first three have, cut what nobody used.
