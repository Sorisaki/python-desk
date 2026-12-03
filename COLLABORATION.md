# Working with more than one agent

Claude (in claude.ai project threads) and ChatGPT Codex (cloud tasks, or the CLI on the owner's PC) both change this repository. Both push under the owner's GitHub account. This guide says how they share the work without colliding. [AGENTS.md](AGENTS.md#git-and-concurrent-work) holds the short version of the rules; this is the full workflow.

## What works today, and the workarounds

Checked on 2026-12-02, last row 2026-12-03. Update this table when one of these changes.

| Limit | Effect | Workaround |
| --- | --- | --- |
| `@codex` task requests on GitHub answer "create an environment for this repo". The Codex environment sits in the owner's personal workspace, and the GitHub connector belongs to a team workspace. | Codex can't take tasks or handoffs from a comment. | Handoffs to Codex run through [Codex on the owner's PC](#agents-on-the-owners-pc), driven by a Claude Remote Control session. Keep posting the handoff comment on the PR anyway: it is the record, and it will start working once the workspaces match. |
| `@codex review` works. | Codex reviews Claude's PRs. | Use it as described in [Cross-review](#cross-review). |
| The Codex CLI sandbox on the PC has no network access and can't run `git commit` or `git push`. | Codex can't push its own work from the PC. | Codex edits the worktree and stops. The Claude session driving it checks the scope and the commands, commits, and pushes. |
| Every agent pushes and comments as the owner's GitHub account. | GitHub can't request a review from the owner, and approvals don't count. | Reviews are COMMENT reviews. The `needs-review` label and the [agent board](#agent-board) show what's waiting. |
| A PR can merge while its other half is still missing. | A test-only half reached `main` once (#30) and had to be reverted. | Spec halves carry the `do-not-merge` label, which makes the required **Merge gate** check fail (see [Splitting one task](#splitting-one-task-between-both-agents)). |
| Several PRs edit `outputs/python-tutor/HANDOFF.md` at once. | Merge conflicts in the same paragraphs. | PRs write a [handoff note](#handoff-notes) instead. The integrator folds notes into HANDOFF.md. |
| The owner's PC has no `gh`, `node` or `python` on `PATH`, and the `codex` on `PATH` is an old 0.158 copy. | A bare `codex`, `node` or `gh` call fails or runs the wrong version. | Call executables by full path: the Codex app's bundled `codex.exe` and the repo's `windows\node.exe`. The cloud Claude thread opens PRs, posts comments and sets labels. |
| Codex's sandbox can't run `tasklist.exe`. | The Windows launcher tests always fail inside it. | Treat those two failures in Codex's own report as noise. The driving session runs the full suite again outside the sandbox. |
| Codex tries to post GitHub comments (issue notes, branch claims) during `codex exec`. The connector's approval gate blocks them. | Stray approval prompts on the PC, and comments half-posted under the owner's name. | Every PC brief says "No GitHub writes. Report in your final message only." The Claude thread posts the record. |
| A Remote Control session in auto mode refuses to install Claude Code plugins ("Undermining Oversight") and to start Codex ("Unsanctioned Communication", because Codex sends repo content to OpenAI). Seen 2026-12-03. | The session can't install the [Codex plugin](#codex-plugin) or run it on its own. | The owner installs the plugin once in a terminal and approves each Codex command when the session asks. Don't add a standing rule for either wrapper with open arguments: the plugin wrapper runs a caller-chosen companion command and the dispatcher runs caller-chosen checks, both outside Codex's sandbox. A narrow rule for `review` and read-only `task` alone is the most to consider. |

## Where work meets: GitHub

GitHub is the single source of truth. Local checkouts, chat threads and agent memory are not.

| What | Where it lives |
| --- | --- |
| A task and who owns it | A GitHub issue with one owner label |
| Work in progress | A branch named for its agent, with a draft PR once there is something to show |
| Evidence and handoff | The PR body (from the template) and, for lasting findings, the [Agent Forum](agent-forum/README.md) |
| Roadmap packet state | [STATUS.md](research/roadmap-plan/packets/STATUS.md). Its row links to the packet's issue or PR |
| What is shipped | `main`. Only merged PRs reach it |

## Labels

| Label | Meaning |
| --- | --- |
| `agent:claude` | Claude owns this issue |
| `agent:codex` | Codex owns this issue |
| `agent:jordan` | Needs the owner: a decision, a PC-only check, or a settings change |
| `needs-review` | The PR is ready for the other agent's review |
| `blocked` | Waiting on another issue, PR or decision. Say which in a comment |
| `do-not-merge` | The PR holds only part of a split task. The **Merge gate** check fails while the label is on |

An issue has exactly one `agent:` label. Labels, not GitHub assignees, record ownership, because both agents act as the same account.

## Lifecycle of a task

1. **Issue.** The owner, or Claude when asked, opens an issue from the **Agent task** template: goal, owner label, files or areas expected to change, acceptance checks.
2. **Claim.** The agent reads the issue, checks open PRs for files it will touch, and comments `Claimed on branch claude/<topic>` (or `codex/<topic>`). If the issue's files overlap an open PR, it comments and waits instead.
3. **Work.** On its own branch. Commit in focused steps and run the checks for the affected area (see [the app maintenance guide](outputs/python-tutor/AGENTS.md)).
4. **Pull request.** Open a PR into `main` whose body says `Closes #N` and fills in the template. Add `needs-review` when it is ready.
5. **Cross-review.** The other agent reviews (below). The author answers each comment with a fix or a reason.
6. **Merge.** The owner merges on GitHub once Checks are green and review is addressed. The branch is deleted automatically. The launcher brings `main` to the PC on next start.
7. **Integrate.** Claude, as integrator, updates STATUS rows, the app handoff and forum summaries after merges, in its own PR. Other PRs append dated entries to those files instead of rewriting them.

## Cross-review

The reviewer comments; it does not push to the author's branch. Both reviewers follow the [review guidelines](AGENTS.md#review-guidelines) and the checklist in the PR template.

- **Claude's PR, reviewed by Codex.** When the PR is ready, Claude adds `needs-review` and comments `@codex review`. Codex comments its findings, or reacts 👍 if it has none. After pushing fixes, Claude comments `@codex review` once more for the new commit. The owner can post that comment too. Codex's settings also say it reviews on its own when a PR opens as ready or leaves draft. If that review is already running (Codex reacts 👀), skip the comment.
- **Codex's PR, reviewed by Claude.** Add `needs-review` to the PR. The [Codex PR sweep](#codex-pr-sweep) reviews it automatically, or the owner can ask Claude in the project chat to "review PR #N" for an immediate review.

Because everyone pushes as the owner, GitHub review requests and approvals don't work. Post reviews as comments, and use the `needs-review` label to say a review is wanted.

One round each way. If the author and reviewer still disagree after the author's reply, the PR goes to the owner (see [Conflicts](#conflicts)). Agents never ping each other in a loop.

## Claude asking Codex to work

Claude can hand work to Codex without the owner relaying it, by mentioning `@codex` in a GitHub comment. Claude's comments appear under the owner's account, and Codex treats them as the owner's request, so Claude keeps to these limits:

- **Review:** `@codex review` on a `claude/*` PR. Allowed any time.
- **Fix on a Codex PR:** `@codex` plus a scoped request on a `codex/*` PR, for example to fix a failing check or a review finding. Allowed.
- **Handoff on a split task:** `@codex` plus a [handoff comment](#handoff-comment) on a PR for a task the owner approved. Allowed (see [Splitting one task between both agents](#splitting-one-task-between-both-agents)).
- **New task:** only on an issue the owner has labelled `agent:codex`, or one Claude created at the owner's request. Claude never opens a Codex task the owner hasn't asked for, and never asks Codex to merge, change settings, delete branches or touch `main`.
- **At most one open request to Codex per PR or issue.** Wait for Codex to answer before asking again.

Use the [handoff comment](#handoff-comment) so Codex has everything it needs in one comment.

On a pull request, `@codex review` works (seen on 2026-12-02). Task requests such as `@codex address that feedback` or a handoff also need a Codex cloud environment for this repo in the same ChatGPT workspace as the Codex GitHub connector. On 2026-12-02 Codex answered a handoff with "create an environment for this repo" even though reviews worked. Whether an `@codex` comment on a plain issue starts a task depends on the owner's Codex settings. Until one is seen working, run Codex tasks through [Claude driving Codex on the PC](#claude-driving-codex-on-the-pc), or start them from Codex cloud with "Do issue #N, follow AGENTS.md".

## Codex asking Claude to work

Codex cannot mention Claude directly. It hands work to Claude through labels the sweep reads:

- A `codex/*` PR labelled `needs-review` gets a Claude review on the next sweep.
- An issue labelled `agent:claude` is waiting for Claude. The owner tells Claude in the project chat ("take issue #N"), or the sweep lists it in its summary.
- A comment on a PR or issue that starts with `Claude:` is a question for Claude. The sweep answers it once.
- A PR comment that starts with **Handoff → Claude** returns a split task to Claude (see [Handing work back and forth](#handing-work-back-and-forth)).

### Codex PR sweep

A scheduled Claude task runs twice a day, at 12:45 PM and 8:45 PM Pacific. It:

1. Lists open PRs from `codex/*` branches labelled `needs-review` whose latest commit has no Claude review yet. It reviews each one and posts a single GitHub review, marked with `<!-- claude-review <sha> -->` so the same commit is never reviewed twice.
2. Answers open `Claude:` questions on PRs and issues.
3. Picks up **Handoff → Claude** returns that no Claude thread has answered. It flips the label to `agent:claude` and does Claude's next half on the same branch, within the issue's stated scope. If the scope isn't clear, it lists the return for the owner instead.
4. Lists `agent:claude` issues nobody has claimed, without starting them.

It never pushes to a branch while Codex holds the baton, merges, or starts unrequested work. The owner can pause it in claude.ai under scheduled tasks.

## Agents on the owner's PC

The main checkout follows `main` through the launcher. No agent edits it, commits in it or merges in it. Prefer Codex cloud for normal coding: it works in its own container, so it cannot leave stray changes on the PC. Use the Codex CLI (or a local Claude session, with a `claude/<task>` branch) only when the task needs the PC itself: the bundled Windows runtimes, a real browser, or Windows Edge checks.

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

- Give it the brief, one `--allow` per file the issue lets Codex change, and the handoff's "Done when" commands as `--check`.
- When it stops on scope or on checks, it keeps the worktree. Fix the cause (a wrong `--allow`, a dispatcher bug, a flaky check), then rerun with `--resume`. That skips Codex and doesn't spend its tokens again. Send Codex back with a new brief only when its own code is wrong.
- Each run adds a row to `codex-runs.csv` next to the repo, with the model, tokens, Codex seconds, check seconds and result. Read it before you choose a profile, and before you decide whether a task is worth splitting.

Brief the Remote Control session to run that one command and nothing else. On 2026-12-02 a session asked only to commit also rewrote the dispatcher and this file on its own.

### Codex plugin

OpenAI's [Codex plugin for Claude Code](https://github.com/openai/codex-plugin-cc) lets a Claude Code session on the PC ask Codex for a review or a task and read the result back, without a GitHub round trip. It runs the local Codex CLI with the PC's existing Codex sign-in, so it adds no account and works only where Codex is signed in: on the owner's PC, not in cloud Claude threads.

It sits beside the dispatcher, not in place of it:

| Need | Use | Why |
| --- | --- | --- |
| Codex does a volume half and pushes it | [tools/codex-dispatch.mjs](tools/codex-dispatch.mjs) | The plugin has no scope allowlist, acceptance checks, commit, push or run ledger. |
| Review of a Claude PR | `@codex review` on GitHub | Costs Claude nothing and leaves the review on the PR. |
| **Investigate then decide**: a reproduction or a cause hunt with no commit | Plugin `task`, then `result` | Codex reports and changes nothing, so there is no scope check or worktree cleanup to pay for. An experiment that must change files goes through the dispatcher with `--no-push`. |
| A follow-up to that investigation | Plugin `task --resume-last` | Codex keeps its earlier context instead of re-reading the repo from a fresh brief. |
| A design challenge before a branch goes up, or on a kept dispatcher worktree | Plugin `adversarial-review --base origin/main <focus>` | Takes focus text, which `@codex review` doesn't, and catches problems before CI wakes a thread. |

The plugin's slash commands call a bare `node` and `codex`, and the PC has neither in a usable form, so sessions call the plugin's companion script through [tools/codex-plugin.mjs](tools/codex-plugin.mjs). It puts the repo's `windows\node.exe` and the Codex app's `codex.exe` first on PATH, turns `--profile <name>` into the plugin's `--model` and `--effort` flags, and keeps Codex read-only: it refuses `--write` in every spelling the companion accepts, the review gate, and the commands this repo doesn't use. Work that changes files goes through the dispatcher, which already checks scope and runs the checks before it commits, so there is one write path to trust instead of two. `stop` shuts down the plugin's shared runtime for a folder.

```
<repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs task --profile deep -C ..\pythondesk-<task> --prompt-file brief.md
<repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs task --resume-last -C ..\pythondesk-<task> "try the second hypothesis"
<repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs adversarial-review --wait --base origin/main --profile review -C ..\pythondesk-<task> question the retry design
```

- Run it in a worktree, as for the dispatcher. A brief still ends with "No GitHub writes. Report in your final message only."
- The plugin keeps a shared Codex runtime running for the folder, which holds the worktree open. Run `tools\codex-plugin.mjs stop -C <worktree>` before `git worktree remove`.
- `status` shows run times but no token counts. Read Codex usage on the ChatGPT plan's usage page.
- Leave the review gate off (`setup --enable-review-gate`). It runs a Codex review on every Claude stop and can loop both agents until a plan runs out.
- `transfer` moves a local Claude Code session into a Codex thread. It doesn't apply to cloud threads.
- One-time install, by the owner in a terminal on the PC: `claude plugin marketplace add openai/codex-plugin-cc`, then `claude plugin install codex@openai-codex`. A Remote Control session can't do it (see [What works today](#what-works-today-and-the-workarounds)). Then `tools\codex-plugin.mjs setup --json` should report node, codex and auth as ready.
- First run on the PC, 2026-12-03, plugin 1.0.6 with codex-cli 0.171.0-alpha.13.2 (the app's copy, so the PATH fix works): `setup` ready in 2 s; `review --base origin/main --profile review` on this branch took 146 s and found two real P1 bugs in the wrapper's guard and docs that Claude's own pass missed; a read-only `task --profile chore` answered in 17 s.

## Setting up Codex for this repo

One-time steps for the owner:

1. In Codex cloud, [create an environment](https://chatgpt.com/codex/cloud/settings/environments) for `Sorisaki/python-desk`. No setup script is needed: the app has no npm dependencies and Node is already in Codex's image. The checks are `node tools/check-content.mjs` and `node --test --test-concurrency=1 tests/*.test.mjs` from `outputs/python-tutor`, and `node agent-forum/forum.mjs --check` from the root.
2. Turn on code review for the repository in Codex settings, so `@codex review` works.
3. Leave Codex's branch prefix at `codex/`.

## Routing work between Claude and Codex

Both agents can do almost everything here. Route by what each does best and by what it costs: Codex runs on the owner's ChatGPT plan and Claude on the Claude plan, so moving bulky, well-specified work to Codex saves Claude usage for the parts that need judgement.

| Work | Owner | Why |
| --- | --- | --- |
| Lesson and content writing, explanations, worked examples | Claude | Teaching voice and accuracy need judgement more than volume |
| Visual and UI design passes, screenshots in both themes | Claude | Has produced the night-sky look; judges layout by eye |
| Specs, issue breakdowns, failing tests that pin a behaviour | Claude | Cheap to write, and they make the implementation checkable |
| Integration: STATUS, HANDOFF, forum summaries, next batch | Claude | One owner for shared files avoids conflicts |
| Implementing a spec that already has failing tests | Codex | Mechanical and long; the tests tell it when it is done |
| Roadmap packets ([executor kit](research/roadmap-plan/executor-kit.md)) | Codex | Already written as executor prompts with allowlisted files |
| Refactors, renames and bulk edits across many files | Codex | High token volume, low judgement |
| Chasing a failing test or CI job to its cause | Codex | Long run-test-edit loops |
| Hard problems: an unexplained failure, a tricky algorithm, a design with trade-offs | Codex owns the investigation or experiment (`deep`), Claude makes the final call | Codex may solve it better, and a first pass on the ChatGPT plan is cheap for Claude through the [plugin](#codex-plugin) |
| A second opinion before Claude settles a hard call | Codex (plugin `adversarial-review`) | Two models catch different mistakes; one command for Claude |
| Checks on the owner's PC: Windows runtimes, a real browser, Edge | Codex CLI on the PC | Cloud agents can't reach the PC's loopback app |
| Review | The agent that didn't write the PR | Two models catch different mistakes |

These are defaults. The `agent:` label on the issue decides who holds the work right now.

The owner wants his Codex usage used (2026-12-03). When Codex can do a job better, more cheaply, or about as well, send it to Codex so the cost lands on the ChatGPT plan. Give Codex ownership of a concrete implementation, investigation or experiment: the brief states the intended outcome, the constraints, and the evidence that would establish success, and Codex carries the work through that verification (the dispatcher's `--check` commands, or the evidence it reports back). The Claude thread owns the final judgement and the integration: it checks what Codex returns before anything reaches a PR, and keeps learner-facing writing and the owner's choices. Concurrent writers each get their own worktree.

Claude threads choose Sonnet or Opus when they start, by the hardest decision the thread owns (the owner's project instructions, 2026-12-03). The model can't change mid-thread, so a Sonnet thread that finds it owns a harder decision than expected (what the result should be, or a mistake that would be hard to catch) stops and hands that decision, with its context, to a new Opus thread instead of pushing on.

## Codex models and reasoning

Pick the smallest model and effort that fits the task. Model IDs and the task wording below follow OpenAI's Codex [Models](https://learn.chatgpt.com/codex/models) and [Model selection](https://learn.chatgpt.com/codex/model-selection) pages, checked 2026-12-02. Re-check them when OpenAI ships a new model.

| Task | Model | Reasoning | Profile |
| --- | --- | --- | --- |
| Roadmap packets, multi-file features, planning work across the app | `gpt-6.2-astra` | `medium` | `packet` |
| Open-ended problems: an unexplained failure, a design with trade-offs | `gpt-6.2-astra` | `xhigh` | `deep` |
| Implementing a spec with failing tests, scoped bug fixes, small features | `gpt-6.2-sol` | `medium` | `build` |
| Multi-step work that needs testing and revising along the way | `gpt-6.2-sol` | `xhigh` | `build-long` |
| Reviewing a PR (`@codex review`) | `gpt-6.2-sol` | `high` | `review` |
| Browser or desktop checks on the PC, focused fixes you can verify by eye | `gpt-6.1-terra` | `medium` | `qa` |
| Small mechanical edits where the result is clear: renames, field extraction | `gpt-6-luna` | `low` | `chore` |

- **Codex CLI on the PC:** choose per run with `codex -m <model>` or `codex exec -m <model> "<task>"`, or with `codex -p <profile>` using the profile files below. Levels are `low`, `medium`, `high`, `xhigh`, `max` and `ultra`. Not every model offers every level.
- **Codex cloud and `@codex` on GitHub:** OpenAI's docs don't describe choosing a model from a comment. Cloud tasks and reviews use the model picked in Codex's settings or task composer. Every handoff still names the model and effort it was written for, so the owner can pick them when starting a cloud task by hand.
- A model can be missing for a plan, client or sign-in method. If the CLI rejects one, update the CLI first, then fall back one row down the table, and say so in the PR.

Profiles on the owner's PC (set up 2026-12-02). Current Codex CLIs refuse `[profiles.*]` tables inside `config.toml`, so each profile is its own file, `~/.codex/<profile>.config.toml`, with two lines:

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

## Splitting one task between both agents

When a task has a judgement half and a volume half, split it across one issue and one branch instead of giving it all to one agent.

| Pattern | First half | Second half | Use it for |
| --- | --- | --- | --- |
| **Spec then build** | Claude writes the spec in the issue and failing tests on a `claude/*` branch | Codex makes the tests pass on the same branch | New checks, tools, data plumbing, app features with a clear contract |
| **Build then polish** | Codex builds the working feature and tests | Claude writes the learner-facing text, visuals and screenshots | New lesson mechanics, figures, Practice formats |
| **Draft then scale** | Claude writes one complete example (one lesson block, one figure, one problem) | Codex repeats the pattern across the rest, following the example exactly | Filling every strand, unit or task bank to the same shape |
| **Investigate then decide** | Codex runs the long reproduction, bisect or test loop and reports findings | Claude chooses the fix and writes it up, or hands a scoped fix back | Flaky tests, CI failures, slow pages |

Each half ends with a handoff comment. The branch keeps the name of the agent that started it, and the agent that holds the baton pushes to it (see the next section).

A PR that carries only the first half stays a draft and has the `do-not-merge` label until both halves are in and reviewed. This matters most when the first half is a failing test. The required **Merge gate** check fails while that label is on the PR. The agent that finishes the last half removes the label when it marks the PR ready.

## Handing work back and forth

The `agent:` label on the issue and its PR is the baton. Only the agent named by the label pushes to the branch, so the rule "never push to the other agent's branch" means "never push while the other agent holds the baton".

1. **Hand over.** The agent finishing its half flips the label (`agent:claude` ↔ `agent:codex`) and posts a handoff comment on the PR. Claude adds `@codex` at the start when handing to Codex.
2. **Pick up.** The receiving agent replies with what it is starting, and works on the same branch.
3. **Hand back.** Codex can't change labels from a cloud task, so it hands back by replying on the PR with a comment that starts **Handoff → Claude**. Claude flips the label when it picks the work up.
4. **Finish.** The agent holding the baton at the end marks the PR ready and asks for the other agent's review. At most three handoffs per PR. After that the PR goes to the owner with `agent:jordan`.

Claude picks up returned work in one of two ways. The Claude thread that handed off is watching the PR and wakes as soon as Codex replies. If that thread has ended, the [Codex PR sweep](#codex-pr-sweep) finds the **Handoff → Claude** comment on its next run.

### Handoff comment

```markdown
@codex <one-line ask>          (or: Handoff → Claude)

**Handoff → Codex**
- Issue: #N · Branch: <branch>. You may push here until you hand back.
- Model: <model> · Reasoning: <level>   (from the table in COLLABORATION.md)
- Done so far: <what exists, with file names>
- Your part: <exact scope>. Nothing else. Don't change the tests.
- Done when: <commands that must pass>
- Hand back: reply on this PR starting with **Handoff → Claude**. Say what you changed, give the command output, and list anything you weren't sure about. Do not merge or mark the PR ready.

<!-- handoff to=codex issue=N state=open -->
```

The last line is for the sweep and the board. `to` is `codex` or `claude`. `state` is `open` when posted, `taken` when the receiver starts, `returned` when it hands back, and `done` when the PR is ready. Each agent posts a new comment for each change of state instead of editing an old one, so the PR keeps a complete history.

## Dispatching from a Claude thread

A Claude thread that is working on a task hands off a volume half only when that saves more Claude work than the handoff costs. The rules below come from two measured runs (see [When splitting pays](#when-splitting-pays)).

1. **Size the chunk first.** For a commit through the dispatcher, split when the Codex part would take Claude about ten or more tool calls: roughly 150 lines or more of mechanical code, or a run-test-edit loop. Below that, Claude does it in the same thread. A question, an investigation or a review through the [plugin](#codex-plugin) costs Claude one command and a read, so it has no size floor: whenever a Remote Control session can reach the PC, give Codex ownership of hard investigations, with the outcome, constraints and success evidence in the brief.
2. **Prefer a brief over new tests.** When the repository already has a pattern to copy (a spec file, a figure, a lesson), give Codex the issue text and that pattern, **Codex first** or **Draft then scale**. Write failing tests first only when no contract exists in code yet, and run them once against a stub to check they fail for the right reason. A wrong contract test makes Codex work around the test instead of reporting it.
3. **One command on the PC.** Start the Remote Control session with the dispatcher command and the brief, and tell it to do nothing else.
4. **Open the PR when there is something to review.** For Codex-first work, open it after the dispatcher pushes. For a split on a Claude branch, the PR can wait until the Codex half lands. Red checks on a half-finished PR wake the watching thread once per check, and each wake costs a full Claude turn.
5. **Review from the evidence.** Read CI, the dispatcher report and the diff, and check the facts the tests name. Re-read the implementation only where a test cannot reach.
6. **Ask Codex to review.** `@codex review` costs Claude nothing, and on #46 it found three real dispatcher bugs that Claude's own review missed.
7. **Mind the thread's size.** Each Claude call re-reads the whole conversation, so a call in a long thread costs several times one in a fresh thread. Dispatch a long Codex task from a fresh thread, or hand it to the coordinator, rather than from a thread that is already large.

Claude never dispatches work the owner hasn't asked for. Splitting an approved task counts as asked. Starting a new one does not.

### When splitting pays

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

## Agent board

One pinned GitHub issue, titled **Agent board**, lists the state of every open task:
- who holds each one (its `agent:` label);
- each handoff and its state;
- PRs waiting on review or on the owner.

Only the [Codex PR sweep](#codex-pr-sweep) rewrites the board's body, so it never conflicts. Agents and the owner leave notes for each other as comments on the board or on the task's own PR, never in shared files.

Read the board at the start of a session before claiming anything.

## Handoff notes

Don't edit `outputs/python-tutor/HANDOFF.md` in a feature PR. Add a file `outputs/python-tutor/handoff-notes/YYYY-MM-DD-<branch-topic>.md` with the four resumable-work lines (Goal, In place, Evidence, Resume with). Each PR writes its own file, so notes never conflict. After merges, the integrator folds the notes into HANDOFF.md in its own PR and deletes them.

## Conflicts

- **Same file, two open PRs.** The PR overlap check shows a warning on the PR. The later PR waits for the first to merge, then merges `main` into its branch and re-runs checks.
- **Shared hot files** (`outputs/python-tutor/HANDOFF.md`, `research/roadmap-plan/packets/STATUS.md`, forum threads). Append a dated entry, never rewrite another agent's text. The integrator folds entries together.
- **Disagreement in review.** If author and reviewer still disagree after one round, label the PR `agent:jordan` and summarise both positions in a comment for the owner.
- **A handoff goes quiet.** If Codex hasn't replied within a day, Claude takes the baton back (flips the label and says so on the PR), or asks the owner.
- **Both agents claim the same issue.** The first `Claimed on branch` comment wins. The other agent stops, comments, and closes its draft PR if it opened one.
- **Something landed on `main` outside a PR.** Do not rewrite history. Open an issue describing it, and fix forward in a PR.
