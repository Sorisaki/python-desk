# One logic, many faces: groundwork for a game world

For whoever starts a game's world or adds a place to it. Not for fixes, tuning or reviews.

The owner wants worlds as varied as we can make them (grand, tender, funny, eerie, frightening, plain odd) that never feel like random biomes. The way to have both:

> **A cause fixes what a place does. Its palette, craft, music and mood stay free.**

What the physics sets, it sets: how a hall echoes, how thick air slows a jump. Everything else is open, and two places may share a cause and nothing else. When this page would make a place tamer, change the page's answer, not the place. Everything here is on trial: each step says when to drop it, and the lead looks at that after every third place.

## The five steps

### 1. The world page and its shared numbers

*Lead, once, before the first place. One page.*

- **At most about six causes.** For each: what it does turned far up, what it does turned far down, and what it leaves behind. The bold places come from the far ends.
- **What is never broken,** and what is ordinary there. Strangeness needs ground to stand on.
- **The player's measures:** door, step, jump, safe fall, narrowest gap. Every place builds to the same ones, whatever its style.
- **A new cause** needs the lead's yes and one line on what it changes in the places that already exist.
- **Story comes last.** The physics and the play are the hard pieces. The past, the names and the mood bend to fit them, and so does this page when a place finds something better.
- **Numbers have one home.** A number used by two places, two effects or two languages is written once, in the smallest file that all of them can read, and a test looks for typed copies. In Unreal, C++ and shaders can include the same plain header, as Epic does in `Engine/Shaders/Shared`, and a script can read it line by line. Lists and links go in one plain JSON file. Build a generator only when something can read neither.

*Prevents:* a new reason for every idea, and one cause giving two answers that never meet. *Drop it if* nobody quotes the page, or the shared file needs a special case twice in a row.

### 2. Rough trials before a plan

*Maker, before anything is planned.*

The brief gives a cause, its strength there and **three image words**, never a picture of the answer. Deal once and write five ideas in a line each, as in [Combining the pieces](game-library/combining.md). The two boldest each get a quick, ugly version: the smallest piece of the rule that runs, one picture, one sound. Keep one, or blend them. If a trial breaks in an interesting way, follow the break: Giant's Deep in Outer Wilds came from floating islands that kept sinking.

*Prevents:* the first idea winning. *Drop it if* the trials change nothing three times running.

### 3. The place card

*Maker, five lines, right after the trial. Kept in the place's own data, where the look tool can show it.*

1. **Chain:** cause → what it did here → what you can see, hear or measure of it.
2. **Changes:** the one thing that moves on without the player.
3. **Ordinary:** what the player already knows here.
4. **Strange:** what nobody expects, and the plain rule learned earlier that it rests on.
5. **Open:** what is left unexplained on purpose.

The card never becomes text in the game. *Prevents:* a cool place with no reason, and strangeness on every side at once. *Drop it if* cards are filled in afterwards to please somebody.

### 4. Ways from place to place

*Maker, with the lead, when a place joins the world.*

- **Something gets out.** A place sends a sound, a stuff, a creature, a light or a warmth to at least one neighbour, and it is worth meeting by itself. A place meant as a surprise may send nothing, if its card says so.
- **Only the three to five great mysteries** get a web: three finds in three far-apart places, each giving a different piece of the understanding. The game's data holds the links, so that a test can see a gap.
- **The turn gets the best picture.** People stop and look where one place becomes the next. Choose colour, sound and pace against the neighbours.

*Prevents:* islands of style, and trails of signposts. *Drop it if* players solve things without the finds, or never notice what gets out.

### 5. The blind check

*Before a place counts as done, and again with a person at each milestone.*

- **Every place:** a new agent that has read nothing gets a few frames and the sound from just before the entrance. It answers: *What lies ahead? Why do you think so? What would you try?* It need not guess right. It has to name something true that the place is really sending out. A model that can't hear gets a person's description of the sound. The lead has read the briefs, so the lead can't do this.
- **A marked surprise** is asked about inside, not at the entrance: *What happened here? Why?* Never add a clue outside just to pass.
- **Every milestone:** a person who doesn't know the game plays while we watch and say nothing. Pictures can't show an unfair jump or a dull walk.

*Prevents:* logic that lives only in our papers. *Drop it if* the agent never fails anything, or misses what people stumble on at once.

**If only three can be kept:** the world page, the rough trials and the blind check.

**One pair of eyes.** The lead sees every place, not to make them alike, but to notice when two are. One sheet with a small picture of each, laid out like the map, is enough.

## A small example

A planet with one face always to its sun, so the wind never stops. That is one cause.

- **Far up:** a pass where the wind plays the rock like a flute, and the people who once lived there tuned it. Bright, silly, loud.
- **Far down:** the one hollow the wind never enters. All the dust of the world has settled there, and footprints stay for ever. Pale, silent, and some of the prints are fresh.
- **What gets out:** the pass can be heard for miles. The hollow sends nothing, but the wind's note drops as you come near.

One cause, two places with nothing in common to look at, and a player who has understood the first can guess that the second must exist.

## What we decided against

- **A style guide for the whole world.** It is the quickest way to make places alike.
- **A simulator of the whole planet.** Share the few numbers that places really have in common.
- **Pages of lore for the player.** In Riven, a much loved game, a line that a key puzzle needs sits between pages of old history.
- **Three finds for every place.** Fifteen places would need 45 clues in each other's rooms, and no place could surprise.

## Where this comes from

Two agents from different families read the sources, answered apart, then argued it out. All are in [Worldbuilding](game-library/worldbuilding.md).

| Step | Mostly from |
| --- | --- |
| World page | Jemisin, a few causes and then stop; Carson, a world's rules are not broken; Dixon's ordinary ground; Ueda, world last; Skyrim's shared measures |
| Rough trials | Beachum's prototypes; Miyazaki's image words; Skyrim's ugly first |
| Place card | Worch and Smith's chain of events; Beachum's one changing system; notes in the map, from the Hyrule talk |
| Ways between | Beachum's web of finds; Jenkins on telling a thing in several places; Elden Ring's turning view |
| Blind check | Half-Life's silent play tests; Rain World, where years of tuning by its makers still left new players in places they could not win |

**The best argument against it** is Ueda's: he settles the world last, as the piece that lets the others fit. That is why the page is short, may change, and never says how a place looks.
