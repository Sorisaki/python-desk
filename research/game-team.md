# Working on a game with helpers

For the thread that leads the work and is about to hand part of it over. **If you are the helper, skip this page:** your brief holds what you need.

Written from building The Silent Giant (Unreal, `games/silent-giant`). Routing between Claude, Codex and Antigravity in general is in [COLLABORATION.md](../COLLABORATION.md#routing-work-between-claude-codex-and-antigravity). Starting new work still needs the owner.

## Hand it over, or do it yourself?

Hand a job over when it fits in a one-page brief, can be finished without asking you anything, and can be checked without reading all of it. Keep:

- anything under about ten tool calls: the brief and the check cost more;
- anything that needs the running engine. There is one graphics card, so only the lead runs Unreal;
- merging, Git, the board and the final choice.

Give two jobs that keep changing each other's answers to one helper. Run no more Makers at once than you can take in and check, and **give every file one owner**, named on the board: in the first audit most trouble came from two or three hands in one file. Spread big jobs over model families, because threads of one family share a usage limit and stop together.

## Roles

**One Maker owns a whole place.** Its physics, puzzle, props, words and automatic play-through come from the same equation, so don't split a room between Makers. Separate agents are for fresh eyes, for one voice across many places (music, light, land), or for a craft that the Maker's own hand leaves thin.

Find the job, then read across. Every maker also opens the card of its craft (`node tools/game-library.mjs craft <name>`), and a brief may name better sources. **On trial** means [no result yet](#astra-on-trial).

| Who makes | Call it for | Model and effort | Opens first | Who checks |
| --- | --- | --- | --- | --- |
| **Lead** | The whole game: engine, Git, board, final choice, every report to the owner | Opus, high | The game's `BOARD.md` | The owner |
| **Maker** | A new room, creature or instrument, start to finish | Opus, medium. High if the physics has no settled textbook answer | [One logic, many faces](game-world.md), [levels](game-levels.md) | Physicist, Player |
| **Puzzle and learning designer** | How understanding becomes play across all places, in ordinary play and learner's mode | Opus, high | [Levels](game-levels.md), `craft puzzles`, `craft "learner's mode"`, the game's `KNOWLEDGE.md` | Physicist, Player |
| **Specialist** | One craft, or two that touch, in one place, where the ledger says thin, owed or never looked at | Opus, medium, for looks and taste | Its craft card | Auditor · art, or the card with `--for look` |
| **Landscape artist** | All land that nobody built, across the game: rock, coast, sand, horizon | Opus, high: one cause has to run through everything | [Landscape](game-landscape.md) | Geologist |
| **3D maker** | Furniture, machines and buildings, where use, joints and measures decide the shape | Astra, high, **on trial**. Opus, medium, where the look decides, and for the final look of anything | The craft card; [tools](agent-tools.md) | Auditor · art for Astra's and Opus's work alike |
| **Composer** | The music of the whole game, one voice. May lead the sound effects as well, so that they share its key, pulse and room | Astra, high: the owner's choice for The Silent Giant since 26 December 2026. Opus, high, where Astra isn't at hand | [Making music](game-music.md) | Listener |
| **Effects maker** | Steps, creatures, water, machines: every sound that isn't music. The Composer's own job in The Silent Giant, where effects are to be somewhat musical; elsewhere a job apart | Astra, high, together with the music. Opus, medium, alone | The cards `sound effects`, `ambience` | Listener |
| **Lighter** | Light and surfaces across several finished places. The lead takes the pictures | Opus, medium | The cards `light and colour`, `materials and textures` | Auditor · art |
| **Writer** | One voice over the words of many places | Opus, or Sonnet for a revision to a clear example. The owner wants learner-facing prose from these two only | The card `names and writing` | Physicist for facts, the lead for voice |
| **Coder** | An engine-free core, a tool, a shared change | Astra: high for a solver or a change across systems, medium for a clear one. `gpt-6.2-sol`, medium, or Neon, medium, when its tests already exist. Helium for simple scripts | The tests; [tools](agent-tools.md) | The tests, and Auditor · code for a solver: it can pass tests and still be wrong |
| **Builder** | Variants of a finished prop, test scaffolding, tidying | Helium, medium | The finished example | A script, or the lead's eye |
| **Tuner** | Speed, after a batch of places or when one falls below its floor | Neon, medium. High for the whole game | [Tools](agent-tools.md) | Measurements before and after |

| Who checks or reads | Call it for | Model and effort | How |
| --- | --- | --- | --- |
| **Coordinator** | One standing agent between departments that work at the same time | Neon, high | Keeps `SEAMS.md`: what they owe each other, each line checked at its source, with its state. Names files with two hands in them and vets the order of hand-overs. It settles facts, numbers and owners; design goes to the lead |
| **Physicist** | Physics review after every few places | Astra, medium, **on trial**, beside Neon, medium. Opus, medium, where the maker wasn't Opus, or as a second opinion | Solves each machine before it sees the author's sums. Never tell it earlier scores |
| **Geologist** | Natural land, first as a rough whole and again when finished | Neon, medium | Blind first: writes what it thinks happened here from the pictures, then reads the maker's history and goes through [the sheet](game-landscape.md#checking-a-landscape). It judges; the maker reshapes |
| **Listener** | Every new or changed piece of music, and sound that must sit with it. Also whether each sound and piece is placed well in the world: where, how far, when | Neon, high: it can hear, in mono | For placement, works from the code, the map and one file for each ear, and says which of them a finding rests on. Answers every heading of the [review sheet](game-music.md#reviewing). Blind pairs at equal loudness; the key stays with the lead. Check its times against the sound, and [measure the stage](game-music.md#what-an-agent-can-and-cant-judge). If Neon composed, another ear judges |
| **Player** | Immersion review of a stretch that can be played through | Opus, medium, never the maker | Judges from the lead's pictures, video, sound, log and words. How it feels in the hands stays with people |
| **Auditor · art** | Finished pieces: sizes, gaps, floating parts, cost | Neon, medium | Measures, and mends small things. It doesn't make whole assets: when it did, measures were right and looks were not |
| **Auditor · code** | A solver, a pull request, a plan or system that is hard to undo | Astra, high, **on trial**. Neon, high, for a whole system, or where Astra wrote the code | Findings with file and line, each with what would show it wrong |
| **Scout** | Reading that has to choose what matters to us | Helium, medium | Kept to the brief better than Haiku in our one trial |
| **Finder** | Pulling out every value, quote, link or licence | Haiku, medium. Low where a script checks everything | As exact as Helium in that trial, and cheaper |

A review always goes to a new agent, except the Coordinator's, whose memory is the point.

**Names to call them by** (seen in the tools on 25 December 2026): Opus `claude-opus-5-6`, Sonnet `claude-sonnet-5-6`, Haiku `claude-haiku-5-5`, Astra `gpt-6.3-astra`, Neon `gemini-4-neon`, Helium `gemini-helium`. **Always set the effort:** left alone, Astra starts on low and Neon on high. [How to start Astra](../CODEX-ON-PC.md#astra-for-game-work).

**Choosing.** Name the hardest decision in the job and take the model and effort that suit it. The owner's rule is neither thrift nor show: "just use the right model and effort level appropriate for the task." If only one part is hard, split it off. If a run fails its check twice, move up one step.

- **Astra or Opus?** What settles whether the result is right? If a sum, a test, a measure or a joint does, Astra. If an eye, an ear or a voice does, Opus. Final visuals are Opus's.
- **Astra or Neon?** Astra for depth in one hard thing: a proof, a solver, a cause. Neon for breadth: many files at once, long logs, sound, comparing every view.
- **Maker and checker come from different families** (Claude, GPT, Gemini), because one family shares its blind spots. For a matter of taste a fresh agent of the same family will do.
- **Astra has a usage limit of its own.** It can go on when the Claude threads stop. Medium or high, by the owner's word.
- **The lead** runs on high. For one hard, bounded question it may start an Opus agent on extra high, with a sentence in the brief saying what that will achieve that high would not.
- **Reading jobs** ask for quotes with line numbers, so a script can check them. Look through the source's headings yourself: in the trial both models missed the item that mattered most.
- **Follow-up work** goes to the agent that made the place.

### Astra on trial

Started on 25 December 2026. OpenAI [rates it](https://learn.chatgpt.com/codex/model-selection) first of its own models for code and, as an estimate, for 3D and design; that says nothing about it beside Opus or Neon. Write the result in the last column, then change the tables above and drop the words *on trial*.

| Job | Effort | It earns the role if | Result |
| --- | --- | --- | --- |
| Code review | high | Its findings hold when checked, and some are new | Named faults that the tests and an earlier audit had missed, and agreed with that audit on the main cost. Whether they hold is being checked |
| Physics review | medium | It finds real errors, solved before it read the author's sums | A good first round: confirmed four models with sums of its own, found errors in three other places, and named what a player could see of it. One finding, a stiffness wrong by up to two, is being settled on high |
| A room's furniture | high | It passes the art audit, and the look needs little from Opus | open |
| Composing, blind, against Opus and Neon | high | The owner's ear prefers it at equal loudness | open |

It can take in sound: in the composing trial it reported hearing its own sketches, in mono, and revising by ear. As a Listener it is untried; give it a pile with known answers first. Then Neon's music could have an ear from another family.

**Making sound with it.** Since 23 December 2026 Codex has a Sound plugin that makes effects, ambience and instrumental music from a description, up to 180 s a call ([OpenAI](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex)). It isn't in the API and refuses named artists' styles. Whether an agent started from another tool can reach it is not tried yet. Each clip carries an [inaudible watermark](https://deploymentsafety.openai.com/sound). The pages read on 26 December name games as a use but don't say who owns the sound: read the terms before anything is sold. Mark generated sounds in the credits and keep prompt, seed and original. A generated instrument has to pass for a real one in a blind pile.

**Names.** `Maker · Salt Garden`, `Physicist · Round 4`, `Lead · The Silent Giant`; a helper's helper is `Tuner › Finder · Cave lights`. Use the name as the task's title, in the first line of the brief and on the hand-over. A second agent on the same subject gets a narrower subject, not a number. For a different kind of job, start a new agent.

**Teams.** One agent does a job unless all three are true: it splits into similar parts that don't depend on each other, each part can be checked without redoing it, and one agent would struggle with the size. Re-recording a whole score or sorting a shelf of papers qualifies. One place never does. Neither does looking for a cause: the speed audit's best findings came from one agent comparing all 34 views, so helpers there may collect facts but not share out the judging.

- One team lead makes the choices of taste, checks the parts and answers for them. You get one report.
- One level deep, at most two helpers at once, and only if the brief allows it. Best within one family: Neon with Helium, Opus with Haiku, Astra with a smaller GPT.
- The team ends with the job. If it did no better than one agent, say so here.

## Departments and crafts

So that no speciality is forgotten, and nobody is hired for show. The owner asked for both on 24 December 2026.

**Departments** are world, art, life, sound, play, learning, story and making. The lead stands over them all. A department gets a thread of its own once it has steady work of its own, and not before; until then the lead or another department looks after its crafts. Once two or more work at the same time, the Coordinator watches what passes between them: whoever changes a number, name, place or time that another uses tells it at once. A department's thread may call Specialists by the rules for teams below.

**Crafts** are the thirty specialities under the departments. Each has a card in [`crafts.tsv`](game-library/crafts.tsv): what it asks, where to look in the library, and what it must show.

```sh
node tools/game-library.mjs craft                                                                 # all crafts, and when each first speaks
node tools/game-library.mjs craft architecture --place "Home" --for first --game games/silent-giant # brief header: card, sources, ledger, KNOWLEDGE.md, BOARD.md
node tools/game-library.mjs owed games/silent-giant/CRAFTS.tsv                                    # what is thin, owed or never looked at
```

| A craft speaks | When | What it gives |
| --- | --- | --- |
| `--for first` | Before anything is built, or on a plan | Ten lines at most: what it needs, one bold idea, one thing to avoid |
| `--for make` | When grey blocks can be walked, or later for looks and sound | The work itself, handed over like any other |
| `--for look` | At the end, by an agent that didn't make it | Each question answered with a spot or a second, and the three worst faults |

**The ledger.** Each game keeps a `CRAFTS.tsv`: place, craft, state, note. *Made* says where it can be seen or heard, *thin* and *owed* say what is missing, *none* says why it is left out on purpose. What nobody has written down counts as never looked at. The place called `Everywhere` holds crafts that are looked after for the whole game at once. Only the lead writes it, from the hand-overs.

- **A place is finished** when no craft in it is owed, thin or never looked at. *None* is a good answer: a bare cave needs no furniture. It has to be somebody's decision, though.
- **In this order:** the Maker reads the card and tries it; one fresh general reader looks over the whole place; then a Specialist for the crafts that are still thin. Start with what people made and use, such as buildings, rooms, furniture and machines, where a sum or a tape measure finds faults that others pass over.
- **Give crafts that touch to one Specialist:** architecture with interiors, landscape with plants, composition with instruments.
- **Everything still comes from one cause.** A Specialist who needs a different cause for its craft's sake asks for a talk; it doesn't decorate.

**Does it help?** In one trial (24 December 2026) three Opus agents read the same plan for a shore, and the place's lead scored their 32 unsigned suggestions from 0 to 3. Architecture with interiors averaged 2.5 and found real faults: floating stair blocks, a roof slab of 49 tonnes, a bed shorter than its sleeper. A general reader without a card averaged 1.8, landscape with plants 1.5. One place and one judge prove little, so add a line here when you learn more.

## Talking a choice over

Two agents, sometimes three, may talk before something is decided. The lead starts it, and any helper may ask for it. It is worth it for a choice that several places will depend on, one that is costly to undo, one where two crafts pull apart, or a place that needs a new idea. Not for a fix, a fact that a test or a source settles, or a detail inside one room.

| Need | Who talks |
| --- | --- |
| A design seen from another side | Different crafts: Maker with Tuner (can we afford it?), Physicist (is it true?) or Composer (can it be heard?) |
| A second way to build it | The same craft from another model family, such as Maker on Opus with Coder on Astra |
| New ideas | Two agents, each with its own hand of cards from the [library](game-library/combining.md) |

1. **Apart first.** The lead sends both the same question and what must stay true. Each writes its own answer before it sees the other's. For ideas, each deals its own hand with `node tools/game-library.mjs combine`, searches the library for its craft, and brings two ideas with their sources.
2. **Then two rounds at most,** in one file that the lead gives them, `talk-<subject>.md`. The lead wakes them in turn. Each reply says what it takes over, what it still disputes and which test, picture or source would settle it, and offers one thing neither had: a better version, or a blend of both. No praise, and no agreeing just to finish.
3. **Then one answer.** The last to write puts ten lines at the top: the choice, the best argument against it, the runner-up, what is still open and the cheapest test. The lead decides, or the owner where it is taste. What binds other places goes on the board, and used cards go in the use log.

Choose different model families where you can. In [published tests](https://arxiv.org/abs/2502.08788), debate between copies of one model did not reliably beat a single agent, and mixing models did help. Groups of agents that talk closely also [settle on similar ideas too early](https://arxiv.org/abs/2604.18005), hence *apart first*. Keep reviews independent: a Physicist or Player who helped choose a design can't be the one who reviews it.

## The brief

One page, in this order. Paste the few lines a helper needs instead of naming long files.

1. **Name:** `You are <Name> · <Subject>`, and who leads.
2. **Outcome:** what exists when it is done, what the player feels there, and how it differs from the places around it. For a new place, give its cause, a mood and a situation that the game's other places don't use, and no picture of the answer ([One logic, many faces](game-world.md)).
3. **Hardest decision:** and who takes it. Say where the helper should be bold, and what small trial shows early whether it works.
4. **Facts:** the numbers and positions to keep to, and the chapter, desk numbers and name prefix **reserved for it**. It takes no others.
5. **Board lines and game knowledge:** run `node tools/game-library.mjs craft <name> --place "<place>" --game games/<game>` and paste its card, matching `KNOWLEDGE.md` facts/contradictions, and `BOARD.md` search output.
6. **Read:** at most three files or sections, each with the reason.
7. **Check:** the commands that must pass.
8. **Limits:** its own folder; no engine, no commits, no changes to the real tree (reading with `git diff` and `git apply --check` is fine). It keeps a `STATE.md` of ten lines at most: done, in progress, next. So does every thread that leads: a usage limit can stop several at the same moment.
9. **Return:** what the hand-over must hold.

## The hand-over

- Changes as patches that say whether they still fit: `git diff` output that passes `git apply --check`, or a script that runs dry first. A review returns findings only.
- **Depends on:** every pair of changes that only holds together, such as a smaller shadow pool and the light that stopped casting shadows.
- What was checked, with results, and what was not.
- **Others must know:** new names or numbers taken, and any choice another place has to match. Only this part reaches the board.
- **For a new place or puzzle:** `trials.md`, the play-through and what the [fresh check](game-library/combining.md#from-idea-to-finished-design) found. If one was skipped, which and why.
- **Finds:** sources worth passing on, as a `finds.txt` note. The lead [adds them to the library](game-library/MAINTAINING.md#add-what-you-find) with one command, distills any game-specific numbers or contradictions into the game's `KNOWLEDGE.md`, and promotes settled contradictions onto `BOARD.md` and `WORLD.md`.

**If the lead takes only part of it,** it runs the check that belongs to the rest again and reads the new log. **If lead and helper disagree,** each says what would prove them wrong, and the cheapest of those tests decides. Where only taste decides, the owner does. **If an agent is cut off** by a usage limit, resume it if the limit returns soon. Otherwise give its folder, `STATE.md` and brief to a new one with the same name.

**People play a copy.** Hand a tested build over to a folder of its own, so that building goes on while somebody plays.

## The decision board

Each game keeps a `BOARD.md`, which starts with its tags and search command, and a short `AGENTS.md` that every agent there loads. The board lists what is true now. It is not a discussion.

- One line per decision, at most 200 characters. It holds only what **two or more places must agree on**, or a name or number that can be taken once.
- **Only the lead writes it**, from *Others must know*. Helpers who think a line is wrong propose a better one there, and don't work around it.
- **In flight** heads the board: each running or paused agent, its tags, its folder and what is reserved for it, written *before* it starts.
- A changed decision replaces its line. The lead sends the new line at once to every agent in flight with that tag.
- Two helpers whose places touch may talk it over, but the lead decides and sends both the same line.
- About 40 lines at most. When a test can enforce a line, move it into the test and delete it.

The pinned [Agent board](../COLLABORATION.md#agent-board) issue is something else: it tracks who holds which task in the repository.
