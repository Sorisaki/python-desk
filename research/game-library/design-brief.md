# Python Desk game: design brief (draft)

> **Draft for the owner to decide.** Nothing here is settled until the owner says so. It sets a few firm limits and leaves the rest open on purpose, so that agents combine ideas instead of filling in a genre template. Propose changes in a pull request; don't treat a proposal as decided.

## What is already true

- The game lives inside Python Desk, an offline browser app for Python, C++, linear algebra, numerical calculus and physics. It has to run offline, bundled, with no network calls (see the [agent tools guide](../agent-tools.md)).
- Agents build it, so its parts must be checkable: physics against the textbooks, assets against their licence tags.
- The owner wants it full of distinctive things: true physics, niche art, machines, places and sound from many traditions, with minority cultures and niche topics given priority. It is chosen for what it could become, not only for today.

## Firm limits (proposed)

1. **The physics is real.** Every phenomenon in the game can be checked against a source in [Physics and maths](physics-maths.md). Strangeness comes from combining true things, never from wrong physics.
2. **Knowledge is the progression.** What the player understands opens the world, as in Outer Wilds, so the game and the Python Desk lessons can feed each other.
3. **Assembly is the core verb.** The player puts parts together (machines, instruments, maps, creatures, rules) and something new emerges. Each assembled thing has a job in its world, as in nature, where every strange form serves its environment. The game works the way this library asks agents to work.
4. **Many traditions, kept distinct.** Places and objects come from many cultures, each kept true to its own logic, and they meet at clear boundaries rather than blending into one average style. See the [style guide](style-guide.md).

## Open questions for the owner

- Is it 2D or 3D? That decides the rendering library in the tools guide.
- Is it a separate mode of the app, or woven into the lessons?
- Does the player write Python or C++ inside the game, or only use what the lessons taught?
- How long is a session: minutes between lessons, or long evenings?
- What should a player feel at the end: clever, awed, calm, curious?

## Three directions to react to

Each was dealt from the idea cards and combined by the method in [Combining the pieces](combining.md). They show the method; they are not proposals to build as written.

- **Wayfinder's workshop** (cards: `stick-chart`, `fix-timestep`, `gamelan`): the player sails a sea whose swells really refract around islands, learns to read them by building stick charts, and tunes paired instruments whose beating tells them how far they are from a wave crossing. Navigation, wave physics and tuning become one skill.
- **Llull's engine** (cards: `khipu`, `al-jazari`, `kiganda`): the player builds machines from rotating lettered wheels; knotted cords store their state, and two machines play interlocking parts so that a third behaviour appears that neither machine has. Combinatorics and coupled oscillators as the puzzle.
- **Cabinet of impossible beasts** (cards: `shan-hai-jing`, `dragons-egg`, `worm-cabinet`): each room of a collector's cabinet holds a creature from a different bestiary living under a different, true physical regime (crushing gravity, a two-dimensional world, a fast spin). Studying how each one moves is how the player catalogues it.
