# Working on a game with helpers

For the thread that leads the work and is about to hand part of it over. **If you are the helper, skip this page:** your brief holds what you need.

Written from building The Silent Giant (Unreal, `games/silent-giant`). Routing between Claude, Codex and Antigravity in general is in [COLLABORATION.md](../COLLABORATION.md#routing-work-between-claude-codex-and-antigravity). Starting new work still needs the owner.

## Hand it over, or do it yourself?

Hand a job over when it fits in a one-page brief, can be finished without asking you anything, and can be checked without reading all of it. Keep:

- anything under about ten tool calls: the brief and the check cost more;
- anything that needs the running engine. There is one graphics card, so only the lead runs Unreal;
- merging, Git, the board and the final choice.

Give two jobs that keep changing each other's answers to one helper. Run at most two Makers at once, with a cheap job beside them.

## Roles

**One Maker owns a whole place.** Its physics, puzzle, props, sound, words and automatic play-through come from the same equation, so don't split a room into departments. Separate agents are for fresh eyes, or for one voice across many places.

| Name | Call it for | Model and effort | Why |
| --- | --- | --- | --- |
| **Maker** | A new room, creature or instrument, start to finish | Opus, medium. High only if the physics has no settled textbook answer | A mistake here teaches something wrong |
| **Physicist** | Physics review after every few places | Opus, medium, a new agent each round. Neon, medium, for a second opinion | Solves each machine before it sees the author's sums. Never tell it earlier scores |
| **Listener** | Every new or changed piece of music, and sound that must sit with it | Neon, high: it can hear. A new agent each round | Answers every heading of the [review sheet](game-music.md#reviewing), timing, sound quality, mix, sound stage and master included. Blind pairs at equal loudness; the key stays with the lead. Check its times against the sound: it can invent a fault. It hears in mono, so [measure the stage](game-music.md#what-an-agent-can-and-cant-judge) |
| **Player** | Immersion review of a stretch that can be played through | Opus, medium | Judges from the lead's pictures, video, sound, log and words. How it feels in the hands stays with the lead and the owner |
| **Composer** | Music and sound across several finished places | Opus, medium | One ear over the whole. A room's own noises stay with its Maker |
| **Lighter** | Light and surfaces across several finished places | Opus, medium | The same, for the look. The lead takes the pictures |
| **Tuner** | Speed, after a batch of places or when one falls below its floor | Gemini 4 Neon, medium. High for the whole game | Long reading of code and profiles, judged by measurements |
| **Writer** | One voice over the words of many places | Opus, or Sonnet for a revision to a clear example | The owner wants learner-facing prose from these two only |
| **Builder** | Variants of a finished prop, test scaffolding, tidying | Gemini Helium, medium | Clear steps, and a check catches mistakes |
| **Scout** | Reading that has to choose what matters to us | Gemini Helium, medium | Kept to the brief better than Haiku in our one trial |
| **Finder** | Pulling out every value, quote, link or licence | Claude Haiku 5.5, medium. Low where a script checks everything | As exact as Helium in that trial, and cheaper |
| **Coder** | An engine-free core, a tool or a shared change whose tests already exist | Codex when a session is open, otherwise Neon, medium. Helium for simple scripts | Tests decide, but a numerical solver can pass them and still be wrong |
| **Auditor** | A plan, pull request or system that is hard to undo | Neon, medium, or Codex. High for a whole system | Another family catches what the author's own family shares |

**Choosing.** Name the hardest decision in the job, and take the cheapest model and lowest effort that gets it right. If only one part is hard, split it off. If a cheap run fails its check twice, move up one step.

- **The lead** runs on high. For one hard, bounded question it may start an Opus agent on extra high, with a sentence in the brief saying what that will achieve that high would not.
- **Reading jobs** ask for quotes with line numbers, so a script can check them. Look through the source's headings yourself: in the trial both models missed the item that mattered most.
- **Follow-up work** goes to the agent that made the place. A review always goes to a new one.

**Names.** `Maker · Salt Garden`, `Physicist · Round 4`, `Lead · The Silent Giant`; a helper's helper is `Tuner › Finder · Cave lights`. Use the name as the task's title, in the first line of the brief and on the hand-over. A second agent on the same subject gets a narrower subject, not a number. For a different kind of job, start a new agent.

**Teams.** One agent does a job unless all three are true: it splits into similar parts that don't depend on each other, each part can be checked without redoing it, and one agent would struggle with the size. Re-recording a whole score or sorting a shelf of papers qualifies. One place never does. Neither does looking for a cause: the speed audit's best findings came from one agent comparing all 34 views, so helpers there may collect facts but not share out the judging.

- One team lead makes the choices of taste, checks the parts and answers for them. You get one report.
- One level deep, at most two helpers at once, and only if the brief allows it.
- A lead does best with its own family: Neon with Helium, Opus with Haiku, Codex with a smaller GPT.
- The team ends with the job. If it did no better than one agent, say so here.

## Talking a choice over

Two agents, sometimes three, may talk before something is decided. The lead starts it, and any helper may ask for it. It is worth it for a choice that several places will depend on, one that is costly to undo, one where two crafts pull apart, or a place that needs a new idea. Not for a fix, a fact that a test or a source settles, or a detail inside one room.

| Need | Who talks |
| --- | --- |
| A design seen from another side | Different crafts: Maker with Tuner (can we afford it?), Physicist (is it true?) or Composer (can it be heard?) |
| A second way to build it | The same craft from another model family, such as Maker on Opus with Coder on Neon or Codex |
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
5. **Board lines:** the output of the board search, pasted in.
6. **Read:** at most three files or sections, each with the reason.
7. **Check:** the commands that must pass.
8. **Limits:** its own folder; no engine, no commits, no changes to the real tree (reading with `git diff` and `git apply --check` is fine). It keeps a `STATE.md` of ten lines at most: done, in progress, next.
9. **Return:** what the hand-over must hold.

## The hand-over

- Changes as patches that say whether they still fit: `git diff` output that passes `git apply --check`, or a script that runs dry first. A review returns findings only.
- **Depends on:** every pair of changes that only holds together, such as a smaller shadow pool and the light that stopped casting shadows.
- What was checked, with results, and what was not.
- **Others must know:** new names or numbers taken, and any choice another place has to match. Only this part reaches the board.
- **For a new place or puzzle:** `trials.md`, the play-through and what the [fresh check](game-library/combining.md#from-idea-to-finished-design) found. If one was skipped, which and why.
- **Finds:** sources worth passing on, as a `finds.txt` note. The lead [adds them to the library](game-library/MAINTAINING.md#add-what-you-find) with one command.

**If the lead takes only part of it,** it runs the check that belongs to the rest again and reads the new log. **If lead and helper disagree,** each says what would prove them wrong, and the cheapest of those tests decides. Where only taste decides, the owner does. **If an agent is cut off** by a usage limit, resume it if the limit returns soon. Otherwise give its folder, `STATE.md` and brief to a new one with the same name.

## The decision board

Each game keeps a `BOARD.md`, which starts with its tags and search command, and a short `AGENTS.md` that every agent there loads. The board lists what is true now. It is not a discussion.

- One line per decision, at most 200 characters. It holds only what **two or more places must agree on**, or a name or number that can be taken once.
- **Only the lead writes it**, from *Others must know*. Helpers who think a line is wrong propose a better one there, and don't work around it.
- **In flight** heads the board: each running or paused agent, its tags, its folder and what is reserved for it, written *before* it starts.
- A changed decision replaces its line. The lead sends the new line at once to every agent in flight with that tag.
- Two helpers whose places touch may talk it over, but the lead decides and sends both the same line.
- About 40 lines at most. When a test can enforce a line, move it into the test and delete it.

The pinned [Agent board](../COLLABORATION.md#agent-board) issue is something else: it tracks who holds which task in the repository.
