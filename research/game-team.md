# Working on a game with helpers

For the thread that leads the work and is about to hand part of it to another agent. **If you are the helper, skip this page:** your brief already holds what you need.

It covers who does what, which model and effort to choose, how a brief and a hand-over look, and the decision board. It was written from building The Silent Giant (Unreal, `games/silent-giant`). Routing between Claude, Codex and Antigravity in general is in [COLLABORATION.md](../COLLABORATION.md#routing-work-between-claude-codex-and-antigravity), and starting new work still needs the owner.

## Hand it over, or do it yourself?

Hand a job over when it can be described in one page, finished without asking you anything, and checked by something other than reading all of it. Otherwise do it yourself. In particular, keep:

- anything under about ten tool calls, because writing the brief and checking the result costs more;
- anything that needs the running engine. There is one graphics card, so only the lead runs Unreal;
- two jobs that keep changing each other's answers. Give both to one helper;
- merging, git, the board and the final choice.

Run at most two makers at once, with a cheap job beside them. More only queue for the same lead, the same graphics card and the same usage limit.

## Roles

**One maker owns a whole place.** Its physics, puzzle, props, sound, words and automatic play-through all come from the same equation, so splitting one room into an art, a sound and a code department costs more in coordination than it saves. What does deserve its own agent is work that needs fresh eyes, or one voice across many places.

| Name | Role | Call it when | Model and effort | Why |
| --- | --- | --- | --- | --- |
| **Maker** | Maker of a place | A new room, creature or instrument, start to finish | Opus, medium. High only if the physics has no settled textbook answer | Taste, teaching and true physics in one head. A mistake here teaches something wrong |
| **Physicist** | Physics reviewer | After every few places | Opus, medium, a new agent each round. Neon, medium, for a second opinion from another family | Solves the machines again before it sees the author's sums. Never tell it earlier scores |
| **Player** | Immersion reviewer | When a stretch can be played through | Opus, medium | Judges look, sound and pace together, from a pack the lead makes: tour pictures, a video, the sound as heard, the play-through log and the words. How it feels in the hands stays with the lead and the owner |
| **Composer** | Music and sound pass | When several places exist and should sound like one world. Not per room | Opus, medium | One composer's ear over the whole. A room's own noises stay with its maker |
| **Lighter** | Light and surface pass | The same, for the look | Opus, medium | Same reason. The lead takes the pictures |
| **Tuner** | Speed audit | After a batch of places, or when a place falls below its floor | Gemini 4 Neon, medium. High for a whole-game audit | Long reading of code and profiles, judged by measurements |
| **Writer** | Words for the player | One voice over many finished places. The maker writes a place's own words | Opus, or Sonnet for a revision to a clear example | The owner wants learner-facing prose from these two only |
| **Builder** | Pattern work | Variants of a finished prop, test scaffolding, tidying documents | Gemini Helium, medium | Clear steps, and a check catches mistakes |
| **Scout** | Reading that has to choose | What in these notes, papers or logs matters to us? | Gemini Helium, medium | Kept to the brief better than Haiku in the trial below |
| **Finder** | Reading that only has to find | Pull out every value, quote, link or licence, in a form a script can check | Claude Haiku 5.5, medium | As exact as Helium in the trial, and third-party price lists put it far below Helium per token. Try low where a script checks everything |
| **Coder** | Code to a written contract | An engine-free core, a tool, or a change to shared engine code whose tests already exist | Codex when a session is open, otherwise Neon, medium. Helium for simple scripts | The tests decide, but a numerical solver can pass them and still be wrong |
| **Auditor** | Audit of a plan, a pull request or a system | Before a large change to how we work, or a merge that is hard to undo | Neon, medium, or Codex. High when it must judge a whole system | Another family catches what the author's own family shares |

**Names.** Every agent is called by its name from the table, then its own subject: `Maker · Salt Garden`, `Physicist · Round 4`, `Composer · Whole score`. The thread that leads is `Lead · The Silent Giant`. A helper's helper puts its lead's name first: `Tuner › Finder · Cave lights`.

- One agent does the work of a name unless a team is called for (below).
- Use the name as the title of the task, in the first line of the brief ("You are Maker · Salt Garden"), as the heading of the hand-over, and wherever one agent mentions another.
- One name, one agent. A second one on the same subject gets a narrower subject, not a number. Only review rounds are numbered.
- If an agent gets a different kind of job, start a new agent, or rename it. The name says what it does now.

**Choosing.** Name the hardest decision in the job, then take the cheapest model and lowest effort that gets it right. If only one part is hard, split that part off. Haiku finds, and does not decide. Opus on extra high needs a sentence in the brief saying what it will achieve that high would not, and so far nothing has needed it. If a cheap run fails its check twice, move up one step instead of trying a third time.

**Helium or Haiku for reading?** One trial, on Dec 24, 2026: both read the Unreal 5.9 release notes (186,000 characters) with the same brief, at medium effort. Each returned 20 quotes, and all 40 were exact with the right line number. Helium's choices fitted the game better. Haiku recommended a feature for a shadow method the brief said we don't use. Both missed the item the lead valued most, foliage that bends to forces. So trust either to find, ask for quotes with line numbers so a script can check them, and look through the source's headings yourself before you rely on what was left out.

**Teams.** One agent does a job, unless all three are true: it splits into similar parts that don't depend on each other, each part can be checked without redoing it, and one agent would clearly struggle with the size. An audit of 30 rooms, a whole score to re-record or a shelf of papers qualifies. One place never does. Then:

- One team lead takes the whole job, makes the choices of taste once, checks the parts and answers for them. You get one report.
- One level deep, at most two helpers at once. The brief says that a team is allowed.
- A lead does best with its own family: Neon with Helium, Codex with a smaller GPT, Opus with Haiku for finding.
- The team ends with the job. If it did no better than one agent would have, say so here and stop using one for that kind of job.

**Keep an agent or start a new one?** Send follow-up work on the same place to the agent that made it, since it already knows it. For a review, always start a new one.

## The brief

One page, in this order. Paste the few lines a helper needs instead of naming long files to read.

1. **Name:** `You are <Name> · <Subject>`, and who leads.
2. **Outcome:** what exists when it is done, and what the player feels.
3. **Hardest decision:** and who takes it.
4. **Facts:** the numbers and positions it must keep to, and the chapter, desk numbers and name prefix **reserved for it** on the board. It takes no others.
5. **Board lines:** the output of the search below, pasted in.
6. **Read:** at most three files or sections, each with the reason.
7. **Check:** the commands that must pass.
8. **Limits:** its own folder to write in; no engine, no git, no changes to the real tree. It saves as it goes, with a `STATE.md` of ten lines at most: done, in progress, next.
9. **Return:** what the hand-over must hold.

Leave out history, praise, and rules for other roles.

## The hand-over

- Changes as patches that say whether they still fit: `git diff` output that passes `git apply --check`, or a script that runs dry first where the files keep moving. A review returns findings only.
- **Depends on:** every pair of changes that only holds together, such as a smaller shadow pool and the light that stopped casting shadows. The speed audit left this out, the lead undid one half, and shadows went missing.
- What was checked, with results, and what was not.
- **Others must know:** new names or numbers taken, and any choice that another place has to match. This is the only part that reaches the board.

**When the lead takes only part of it,** the lead runs the check that belongs to the rest again, and reads the new log, before keeping it. If lead and helper disagree, each says once what would prove them wrong, and the cheapest of those tests decides. Where only taste decides, the owner does.

**When an agent is cut off** by a usage limit, resume the same agent if its limit returns soon. Otherwise give its folder, its `STATE.md` and the brief to a new one with the same name.

## The decision board

Each game keeps one `BOARD.md` in its own folder, and a short `AGENTS.md` that every agent working there loads by itself: who decides, what to read for which job, and the rules for all. It is a list of what is true now, not a discussion:

- One line per decision, at most 200 characters, tagged with whoever it binds: `all`, `physics`, `puzzle`, `look`, `sound`, `words`, `code`, `speed`.
- It holds only what **two or more places must agree on**, or a name or number that can be taken once. A choice inside one room stays in that room.
- **In flight** heads the board: one line per running or paused agent, with its name, its folder and what is reserved for it. The lead writes it *before* the agent starts, so two agents can't take the same number, and a new lead can see who is out.
- **Only the lead writes it**, from the *Others must know* part of each hand-over. Helpers propose there. So it has no conflicts and nobody waits for an answer.
- A changed decision replaces its line. Git keeps the old one. If a helper that is still running is bound by it, the lead sends it the new line at once.
- A line binds everyone it is tagged for. A helper who thinks it is wrong says so in the hand-over with a better line, and does not work around it.
- Two helpers whose places touch don't settle it between themselves. Both tell the lead, who decides once and sends both the same line.
- About 40 lines at most. When it grows past that, move what a test can enforce into the test, and delete the line. The Silent Giant's `Tests/names.py` does this for names; on its first run it found two chapters using the same one.

**Nobody reads the whole board.** The lead searches for the tags of the job and pastes the result into the brief:

```sh
grep -E '^- \[[^]]*\b(all|sound)\b' games/silent-giant/BOARD.md
```

In PowerShell: `Select-String -Path games\silent-giant\BOARD.md -Pattern '^- \[[^\]]*\b(all|sound)\b'`.

The pinned [Agent board](../COLLABORATION.md#agent-board) issue is something else: it tracks who holds which task in the repository.
