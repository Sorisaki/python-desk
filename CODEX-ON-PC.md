# Codex on the owner's PC

How Claude runs Codex on Jordan's PC: worktrees, the dispatcher, the read-only plugin, one-time setup, models and profiles, and what splitting has cost. The shared rules for all agents are in [COLLABORATION.md](COLLABORATION.md). This file is only needed when you dispatch Codex or ask it something through the plugin.

## Agents on the owner's PC

The main checkout follows `main` through the launcher. No agent edits it, commits in it or merges in it. Codex cloud would be the better place for normal coding, since its own container leaves no stray changes on the PC, but it is unavailable while its environment shows "Unknown repository" (see [What works today](COLLABORATION.md#what-works-today-and-the-workarounds)). Until that is fixed, Codex runs here.

1. Never run it in the launcher's checkout. From that checkout, make a worktree: `git worktree add ..\pythondesk-<task> -b codex/<task> origin/main`, then `cd ..\pythondesk-<task>`.
2. Run Codex there, interactively (`codex`) or for one prompt (`codex exec "Do issue #N, follow AGENTS.md"`).
3. Push the branch and open a PR. Nothing is merged locally.
4. After the PR merges, `git worktree remove ..\pythondesk-<task>`.

### Claude driving Codex on the PC

While `@codex` tasks don't work, this is the usual way to hand work to Codex. A Claude thread starts a Remote Control session on the owner's PC, and that session:

1. Runs only `git fetch` and `git worktree` in the launcher checkout. It makes one worktree per task, on the PR's branch, or on a new `codex/<topic>` branch when Codex goes first.
2. Runs `<bundled codex.exe> exec -p <profile> --sandbox workspace-write -C <worktree> -o <last-message file> -`, with the brief on stdin. The bundled `codex.exe` lives under the Codex app's install folder (`…\OpenAI.Codex_<version>…\app\resources\codex.exe`). The brief is the handoff comment's ask, the full issue text, and the line "No GitHub writes. Don't commit. Report in your final message only." Codex edits the files and stops.
3. Checks that `git status` shows only files the issue allows, and runs the handoff's "Done when" commands outside the sandbox with the repo's `windows\node.exe`.
4. Commits with a message that names the Codex profile, pushes without force, and removes the worktree.
5. Runs one task at a time, because the app tests use fixed ports.

The session reports back with, for each task: the branch and commit, Codex's final message, the model Codex's header showed, its own check results, and the diff stat. The Claude thread then posts **Handoff → Claude** with that summary on Codex's behalf, reviews the commit, and continues. One session can run several tasks in a row; on 2026-12-02 one session ran #20, #21 and #22. The owner approves each Remote Control session. Stopping a session part way can leave a worktree behind, so the next session lists the worktrees and removes any stale ones first.

[tools/codex-dispatch.mjs](tools/codex-dispatch.mjs) does steps 1 to 4 in one command, so the Remote Control session needs one approval and one report. Its header lists the options.

- Give it the brief, optional `--issue <N>` (also auto-detected from the brief), one `--allow` per file the issue lets Codex change, and the handoff's "Done when" commands as `--check` (run from `outputs/python-tutor`) or `--root-check` (run from the worktree root, e.g. `node agent-forum/forum.mjs --check`).
- When it stops on scope or on checks, it keeps the worktree. Fix the cause (a wrong `--allow`, a dispatcher bug, a flaky check), then rerun with `--resume`. That skips Codex and doesn't spend its tokens again. Send Codex back with a new brief only when its own code is wrong.
- Each run—including git, worktree or push failures—adds a row to `codex-runs.csv` next to the repo, with the model, reasoning effort, numeric tokens, Codex seconds, check seconds, result, issue, commit SHA, command, exit code, failure stage and prompt ref (and saves `codex-stdout-<topic>.log` if Codex fails or its banner isn't parsed). Older 11- or 12-column files gain the new trailing columns automatically on the next run; earlier rows stay intact. Read it (or pass `--codex-csv` to `tools/agent-audit.mjs`) before choosing a profile or deciding whether a task is worth splitting.

Brief the Remote Control session to run that one command and nothing else. On 2026-12-02 a session asked only to commit also rewrote the dispatcher and this file on its own.

### Codex plugin

OpenAI's [Codex plugin for Claude Code](https://github.com/openai/codex-plugin-cc) lets a Claude Code session on the PC ask Codex for a review or a task and read the result back, without a GitHub round trip. It runs the local Codex CLI with the PC's existing Codex sign-in, so it adds no account and works only where Codex is signed in: on the owner's PC, not in cloud Claude threads.

It sits beside the dispatcher, not in place of it:

| Need | Use | Why |
| --- | --- | --- |
| Codex does a volume half and pushes it | [tools/codex-dispatch.mjs](tools/codex-dispatch.mjs) | The plugin has no scope allowlist, acceptance checks, commit, push or run ledger. |
| Review of a Claude PR | `@codex review` on GitHub | Costs Claude nothing and leaves the review on the PR. |
| **Investigate then decide**: a reproduction or a cause hunt with no commit | `ask`, then `result` | Codex reports and changes nothing, so there is no scope check or worktree cleanup to pay for. An experiment that must change files goes through the dispatcher with `--no-push`. |
| A follow-up to that investigation | `ask --resume` | Codex keeps its earlier context instead of re-reading the repo from a fresh brief. |
| A design challenge before a branch goes up, or on a kept dispatcher worktree | `challenge --focus "<what to question>"` | Takes focus text, which `@codex review` doesn't, and catches problems before CI wakes a thread. |

The plugin's slash commands call a bare `node` and `codex`, and the PC has neither in a usable form, so sessions run the plugin through [tools/codex-plugin.mjs](tools/codex-plugin.mjs). It offers a closed set of commands and builds the plugin's arguments itself, so nothing the caller types reaches the plugin as an option. There is no write mode: work that changes files goes through the dispatcher, which checks scope and runs the checks before it commits, so there is one write path to trust. The review gate and session transfer are left out too. The wrapper puts the repo's `windows\node.exe` and the Codex app's `codex.exe` first on PATH, turns `--profile <name>` into the plugin's model and effort, and adds a row to `codex-runs.csv` for each `review`, `challenge` and `ask`.

```
N = <repo>\outputs\python-tutor\windows\node.exe
N tools\codex-plugin.mjs ask --dir ..\pythondesk-<task> --profile deep --brief brief.md
N tools\codex-plugin.mjs ask --dir ..\pythondesk-<task> --resume --prompt "try the second hypothesis"
N tools\codex-plugin.mjs challenge --dir ..\pythondesk-<task> --profile review --focus "question the retry design"
N tools\codex-plugin.mjs stop --dir ..\pythondesk-<task>
```

- Run it in a worktree on the PR's branch, made after `git fetch`, as for the dispatcher. The launcher's checkout can lag `origin/main` by many commits (26 on 2026-12-03), so the wrapper may not exist there. A brief still ends with "No GitHub writes. Report in your final message only."
- The plugin keeps a shared Codex runtime running for the folder, which holds the worktree open. Run `stop --dir <worktree>` before `git worktree remove`. It keeps finished jobs, so `result` and `ask --resume` still work if the worktree stays.
- `status` shows run times but no token counts. Read Codex usage on the ChatGPT plan's usage page.
- One-time install, by the owner in a terminal on the PC: `claude plugin marketplace add openai/codex-plugin-cc`, then `claude plugin install codex@openai-codex`. A Remote Control session can't do it (see [What works today](COLLABORATION.md#what-works-today-and-the-workarounds)). Then `N tools\codex-plugin.mjs setup` should report node, codex and auth as ready.
- Measured on the PC, 2026-12-03, plugin 1.0.6 with codex-cli 0.171.0-alpha.13.2 (the app's copy, so the PATH fix works): `setup` ready in 2 s; a branch review took 146 s and then 157 s; a short read-only task answered in 17 s. Two review rounds found real holes in an earlier version of this wrapper that forwarded the caller's arguments and tried to guard writes. Each fix exposed another spelling, which is why the wrapper now builds the arguments itself and has no write mode.

## Setting up Codex for this repo

One-time steps for the owner:

1. Turn on GitHub code review for `Sorisaki/python-desk` in Codex settings, so standalone `@codex review` PR comments work.
2. Leave Codex's branch prefix at `codex/`.

*(Codex cloud task environments are not used on this repo; implementation and plugin tasks run locally on the PC.)*

## Codex models and reasoning

Pick the smallest model and effort that fits the task. Model IDs and the task wording below follow OpenAI's Codex [Models](https://learn.chatgpt.com/codex/models) and [Model selection](https://learn.chatgpt.com/codex/model-selection) pages, checked 2026-12-25. Re-check them when OpenAI ships a new model.

| Task | Model | Reasoning | Profile |
| --- | --- | --- | --- |
| Roadmap packets, multi-file features, planning work across the app | `gpt-6.3-astra` | `medium` | `packet` |
| Open-ended problems: an unexplained failure, a design with trade-offs | `gpt-6.3-astra` | `xhigh` | `deep` |
| Implementing a spec with failing tests, scoped bug fixes, small features | `gpt-6.2-sol` | `medium` | `build` |
| Multi-step work that needs testing and revising along the way | `gpt-6.2-sol` | `xhigh` | `build-long` |
| Reviewing a PR (`@codex review`) | `gpt-6.2-sol` | `high` | `review` |
| Browser or desktop checks on the PC, focused fixes you can verify by eye | `gpt-6.1-terra` | `medium` | `qa` |
| Small mechanical edits where the result is clear: renames, field extraction | `gpt-6-luna` | `low` | `chore` |

- **`packet` and `deep` lag behind.** Their files on the PC still named `gpt-6.2-astra` on 2026-12-25, which OpenAI now calls an earlier model. Until their `model` line is changed, `-p packet` and `-p deep` run the old one. The dispatcher and the plugin wrapper take their model from these files too.
- **Codex CLI on the PC:** choose per run with `codex -m <model>` or `codex exec -m <model> "<task>"`, or with `codex -p <profile>` using the profile files below. Levels are `low`, `medium`, `high`, `xhigh`, `max` and `ultra`. Not every model offers every level.
- **GitHub `@codex review`:** uses the model picked in Codex's GitHub code-review settings.
- A model can be missing for a plan, client or sign-in method. If the CLI rejects one, update the CLI first, then fall back one row down the table, and say so in the PR.

### Astra for game work

What it is called for, and who checks it, is in [Working on a game with helpers](research/game-team.md#roles). Use `gpt-6.3-astra` on medium or high, and name the effort every time, because its default is low.

- **From a T3 Code thread:** `delegate_task` with provider `codex`, model `gpt-6.3-astra` and option `reasoningEffort`.
- **From a shell:** `codex exec -m gpt-6.3-astra -c model_reasoning_effort="high" --sandbox workspace-write -C <folder> -`, with the brief on stdin. The game has no profile of its own.
- The brief limits it to its own folder, with no engine and no commits, like any other helper.

### Profile files

Profiles on the owner's PC (set up 2026-12-02, read again 2026-12-25). Current Codex CLIs refuse `[profiles.*]` tables inside `config.toml`, so each profile is its own file, `~/.codex/<profile>.config.toml`, with two lines:

```toml
# ~/.codex/build.config.toml
model = "gpt-6.2-sol"
model_reasoning_effort = "medium"
```

| Profile file | `model` | `model_reasoning_effort` |
| --- | --- | --- |
| `packet.config.toml` | `gpt-6.2-astra` | `medium` |
| `deep.config.toml` | `gpt-6.2-astra` | `xhigh` |
| `build.config.toml` | `gpt-6.2-sol` | `medium` |
| `build-long.config.toml` | `gpt-6.2-sol` | `xhigh` |
| `review.config.toml` | `gpt-6.2-sol` | `high` |
| `qa.config.toml` | `gpt-6.1-terra` | `medium` |
| `chore.config.toml` | `gpt-6-luna` | `low` |

Run one with `codex exec -p build "<task>"`. On the owner's PC the CLI ships inside the Codex desktop app (Microsoft Store), which keeps it updated. Older copies of `codex.exe` that the app leaves in `%LOCALAPPDATA%\OpenAI\Codex\bin` may not know the newest models, so call the app's current one. On 2026-12-02, with CLI 0.171.0-alpha.13.2, `packet`, `build`, `qa` and `chore` each ran on their named model with no fallback.

## When splitting pays

Measured on 2026-12-02. Claude figures come from the thread's own usage records, and Codex figures from the dispatcher report.

| | #44 topological order lesson (Spec then build) | #47 browser checks for 13 figures (Codex first, brief only) |
| --- | --- | --- |
| Codex work | Figure, Practice task, wiring: 126 lines, 209 s, 70k tokens (`build`) | Spec file: 158 lines, 246 s, 84k tokens (`build`) |
| Result | Tests passed, but only through a workaround for a bug in Claude's contract test, which Claude's review caught | 26 of 26 browser tests passed in CI first time |
| Claude calls for the Codex part | About 20: brief, dispatcher fixes, two Remote Control starts, review and repair | About 11: issue with brief, one Remote Control start, PR, CI check, review |
| Claude alone, estimated | About 10 calls | About 15 calls, with a local Playwright loop |
| Wall time to a reviewed commit | 25 min of Claude work, plus a 2 h 15 min stall when the Remote Control session hit a usage limit | 12 min, including 4 min of Codex and the CI run |

What the numbers say:
- The first run cost Claude more than doing the build itself. The chunk was small, the contract test had a bug, and the tooling was new.
- The second run saved Claude about a quarter of its calls and finished faster, because the brief pointed at an existing pattern and CI did the checking.
- In both runs, the biggest Claude cost was not the task. It was the thread re-reading a long conversation on every call, including about twenty wake-up turns from expected red checks and bot comments that needed no action.
- Codex is worth it for large mechanical chunks with a pattern or a checkable result. It is not worth it for learner prose, maths correctness, chunks under about 150 lines, or work whose check costs as much as doing it.
- These runs measured dispatcher handoffs only. Plugin reviews and read-only tasks (2026-12-03: 146 s and 17 s) cost Claude one command each, so the 150-line floor doesn't apply to them.
