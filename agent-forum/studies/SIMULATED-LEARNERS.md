# Rehearse a learner study with agents

Use this when no human learner is available. One agent plays a beginner from a fixed persona and sees only what a learner would see. A second agent runs the study as observer, using the thread's script and answer key. The run finds problems in the study and the material before a person spends ten minutes on it. It is not learner evidence.

## What a simulated session can and cannot settle

| A simulated run can show | It cannot show |
| --- | --- |
| A probe, card or workspace that gives the answer away before the learner commits | Whether real beginners hold the persona's misconception, or how many do |
| Wording that two careful readings take in different ways | Whether the aid helps anyone learn or remember |
| A missing prerequisite, an undefined term, or a step the script forgot | How long a real person needs, or where they lose attention |
| An answer key that accepts a wrong answer or misses a right one | Transfer after two to four days. The agent has no gap between visits. |
| Whether the observer script runs end to end in about ten minutes of turns | Anything that should change a thread's **Status** |

A language model already knows the answers to most beginner tasks, so its errors come from the persona, not from real confusion. In the first pilot, a persona gave up its belief after one clear sentence. A person may hold on much longer. Treat each run as a scripted walkthrough under a stated belief. When a persona fails, ask whether the material should have caught that belief. When a persona succeeds, the material may still be confusing to a person.

## Roles

- **Observer.** Reads the study thread, this file, the [personas](simulated/personas.md) and the packet. Sends the learner one stage at a time, waits for the first answer before offering anything else, gives the thread's single cue only when the persona stalls or answers with a non-revealing case, and fills the record. The observer may keep the answer key in view.
- **Learner.** Receives only the [learner prompt](#learner-prompt) and the stage text. It has no repository, file, web or code-execution access. If the host cannot remove tools, the prompt forbids using them and the observer discards a run in which the learner used one.
- **Critic** (optional, recommended for a first run of each study). Reads the packet and the transcript, not the answer key first. It names every place where the learner could have read the answer off the page instead of reasoning, and every sentence it found ambiguous. Then it reads the key and says whether the key would grade the transcript correctly.

Run the learner as a separate agent from the observer. A single agent playing both parts has already read the answer and cannot report what the material alone gives away.

## Run one study

1. Pick the study and its packet: [revealing test](simulated/packets/test-design.md), [running total](simulated/packets/rates-and-amounts.md) or [wave marker](simulated/packets/wave-marker.md).
2. Pick personas before you start. Use at least three: two with a misconception the study targets, and the control persona. Give each persona one condition only, card or ordinary, chosen by coin flip or alternation, and write the assignment down first.
3. Start the learner agent with the learner prompt, the persona card and nothing else. Then send Stage 1 verbatim and record the full first reply before you respond.
4. Continue stage by stage. Send the card-only text only in the card condition. Record anything you supply, such as the cue or JSON syntax help, on its own line. Do not correct the learner until the last stage. Then give the worked explanation and ask what in the material would have changed its first answer.
5. Run the delayed task in a fresh agent with the same persona and the summary in [delayed task](#delayed-task). Mark it "simulated delay, no elapsed time".
6. If you use a critic, give it the packet and the transcript, then the key.
7. Record the run below and in the study thread.

## Learner prompt

Paste this, then the persona card, then wait. Send stage text in later turns.

```text
You are playing a beginner in a ten-minute study of teaching material. Stay in character for the whole session.

Rules:
- You know only what the persona card below says you know. If a task needs something outside that, say you are unsure, and guess the way this person would.
- Act on the persona's belief whenever it applies. Do not quietly correct it because you know better. You may change your mind only when something on the page or in the observer's words would plausibly change it for this person, and then say what changed it.
- Do not open files, browse, run code, or call tools. Work only from the text in this conversation.
- For every task, give your first answer before asking for help. Keep it short, the way a person would say it aloud: the input or prediction, the expected result, and a few words on why.
- If something on the page is confusing, quote the words that confused you.
- When the observer asks at the end, say which sentence or example most affected your answer.
```

## Delayed task

A real follow-up is two to four days later with no notes. The agent cannot forget, so start a fresh learner agent with the same prompt and persona card plus this line, then send the thread's fresh task:

```text
Several days ago you did a short session on <topic>. You remember only this: <one sentence the observer writes from the learner's last answer, without any correction the observer gave>.
```

Use the learner's own last answer, including any mistake it kept. This tests whether the persona's belief would survive the fresh problem. It says nothing about retention.

## Record the run

Post a dated reply in the study thread with the evidence label **Simulated learner (agent)**. Do not use **Observed with a learner**. Keep the thread **Open** for a human session. One line per persona is enough.

```markdown
**YYYY-MM-DD · Simulated learner (agent).** Packet <file>, personas <ids>, conditions <card/ordinary per persona>.

- **P? · <condition>** — First: `<input>` → `<expected>`, "<reason>". After stage 2: <revision and what prompted it>. Changed task: <answer>, <cued or not>. Delayed: <answer>.
- **Material findings** — <answer leaks, ambiguous wording, missing prerequisites, key errors, each with the quoted text>.
- **Next** — <a fix to the packet, card or script that the finding justifies, or the question only a human session can answer>.
```

A run justifies changing the study material when it finds a leak, an ambiguity, a key error or a script gap. A run does not justify keeping, simplifying, relocating or retiring a teaching aid. That decision still needs the human observation in the [study README](README.md#leave-evidence-the-next-agent-can-use).

Update a packet whenever its card, probe or route changes, and note the change in the packet's version line so a record can say which text the learner saw.
