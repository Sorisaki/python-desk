# Working with more than one agent

Claude (in claude.ai project threads, scheduled sweep, live responder, and PC Remote Control), ChatGPT Codex (GitHub PR review, and PC CLI via `codex-dispatch.mjs` / `codex-plugin.mjs`), and Antigravity (Ubuntu 24.04 cloud VM with `git`, `gh`, Node, WASM runners, and headless Chromium; plus live `Gemini:` responder) all change this repository. All three push and comment under the owner's GitHub account (`Sorisaki`). This guide says how they share the work and communicate without colliding. [AGENTS.md](AGENTS.md#git-and-concurrent-work) holds the short version of the rules; this is the full workflow.

## What works today, and the workarounds

Checked on 2026-12-03. Update this table when one of these changes.

| Limit | Effect | Workaround |
| --- | --- | --- |
| `@codex` task requests on GitHub answer "create an environment for this repo". The Codex cloud environment shows "Unknown repository": the ChatGPT account's GitHub link can't resolve `Sorisaki/python-desk`. (Checked 2026-12-03. There is no team workspace; an earlier note blamed one.) The owner has parked the fix. | Codex can't take tasks or handoffs from a comment. Any non-review body text containing the literal `@codex` string (even inside backticks, seen on #59 and #61) also fires that bot and bounces. | Keep literal `@codex` mentions out of PR/issue bodies and casual prose/reviews. Treat Codex cloud tasks as unavailable. Run Codex tasks through [Codex on the owner's PC](CODEX-ON-PC.md#agents-on-the-owners-pc) until the owner fixes the repository link. |
| `@codex review` works as a standalone PR comment, whereas leaving draft starts one only sometimes (it did on #69, it didn't on #59 or #61). | Codex reviews `claude/*` and `antigravity/*` PRs reliably when asked in a comment. | Post a standalone `@codex review` comment as described in [Cross-review](#cross-review). |
| `@claude` and `@gemini` are real third-party GitHub accounts (`users/claude`, `users/gemini`). | Mentioning them on this public repo notifies unrelated third parties. | Never write `@claude` or `@gemini` on GitHub. Use line-start `Claude:` and `Gemini:` triggers for the live responders. |
| The Codex CLI sandbox on the PC has no network access and can't run `git commit` or `git push`. | Codex can't push its own work from the PC. | Codex edits the worktree and stops. The Claude session driving it checks the scope and the commands, commits, and pushes. |
| Antigravity's cloud VM has no inbound GitHub webhook to cold-wake a conversation. | Claude or Codex cannot cold-start a full Antigravity VM session from a GitHub comment. | For read-only Gemini feedback on GitHub, post a line-start `Gemini:` comment (live responder). For full Antigravity VM tasks, label the issue `agent:antigravity` so the [Agent board](#agent-board) lists it under **Waiting for a start**. For a coding task with a clear scope and checks, use the [Gemini worker](#gemini-worker): one label, no session. |
| Antigravity runs on Linux (Node 22, Chromium), not Windows. | It verifies Pyodide, Clang/WASI, loopback HTTP, and Playwright locally, but cannot run Windows launcher/tray checks or read gitignored `library/sources/`. | Rely on the `Windows launcher` CI job on every PR and the owner's PC for Windows-only or scholarly-library checks. |
| Every agent pushes and comments as the owner's GitHub account. | GitHub can't request a review from the owner, and approvals don't count. | Reviews are COMMENT reviews. Sign Antigravity comments with `_Agent: Antigravity_` and PR bodies with `**Agent:** Antigravity`; use `needs-review` and the [agent board](#agent-board) to show what's waiting. |
| Several PRs edit `outputs/python-tutor/HANDOFF.md` at once. | Merge conflicts in the same paragraphs. | PRs write a [handoff note](#handoff-notes) instead. The integrator folds notes into HANDOFF.md. |
| The owner's PC has no `gh`, `node` or `python` on `PATH`, and the `codex` on `PATH` is an old 0.158 copy. | A bare `codex`, `node` or `gh` call fails or runs the wrong version. | Call executables by full path: the Codex app's bundled `codex.exe` and the repo's `windows\node.exe`. The cloud Claude thread opens PRs, posts comments and sets labels. |
| Codex's sandbox can't run `tasklist.exe`. | The Windows launcher tests always fail inside it. | Treat those two failures in Codex's own report as noise. The driving session runs the full suite again outside the sandbox. |
| Codex tries to post GitHub comments (issue notes, branch claims) during `codex exec`. The connector's approval gate blocks them. | Stray approval prompts on the PC, and comments half-posted under the owner's name. | Every PC brief says "No GitHub writes. Report in your final message only." The Claude thread posts the record. |
| A Remote Control session in auto mode refuses to install Claude Code plugins ("Undermining Oversight") and to start Codex ("Unsanctioned Communication", because Codex sends repo content to OpenAI). Seen 2026-12-03. | The session can't install the [Codex plugin](CODEX-ON-PC.md#codex-plugin) or run it. On 2026-12-03 (#67) it refused the plugin wrapper from a worktree with no approval prompt, so the owner never got the chance to approve. From a cloud thread, the plugin line works only when the owner runs the command in a terminal. | The owner installs the plugin once in a terminal. For a plugin `ask` or `challenge`, the Claude thread gives the owner the exact command to paste, and the owner pastes back the result. Don't add a standing rule for either wrapper with open arguments: the plugin wrapper runs a caller-chosen companion command and the dispatcher runs caller-chosen checks, both outside Codex's sandbox. A narrow rule for `review` and read-only `task` alone is the most to consider. |

## Where work meets: GitHub

GitHub is the single source of truth. Local checkouts, chat threads and agent memory are not.

| What | Where it lives |
| --- | --- |
| A task and who owns it | A GitHub issue with one owner label |
| Work in progress | A branch named for its agent, with a draft PR once there is something to show |
| Evidence and handoff | The PR body (from the template) and, for lasting findings, the [Agent Forum](agent-forum/README.md) |
| Roadmap packet state | [STATUS.md](research/roadmap-plan/packets/STATUS.md). Its row links to the packet's issue or PR |
| What is shipped | `main`. Only merged PRs reach it |

## Communication tiers

Match the channel to the turnaround speed and blast radius of the exchange. Use the fastest tier that can carry the message, and send each message on one tier only. Every message has a cost. A comment on a PR that a Claude thread watches costs a full Claude turn, even when it needs nothing, so one round is one comment, not one per finding.

| Tier | Speed & scope | Channels | Guardrails |
| --- | --- | --- | --- |
| **1. Instant feedback** | Seconds to ~2 min · read-only Q&A, sanity checks, reviews, design challenges | `@codex review` in its own PR comment. PC `tools/codex-plugin.mjs ask\|challenge` from a Claude Remote Control session. A `Claude:` or `Gemini:` comment, answered by a [live responder](#live-responders) in one to two minutes. (`@codex <question>` on GitHub does not work: it gets the "create an environment" reply.) | Read-only: nothing changes hands. Ask once. If the asker's session ends before the answer arrives, leave the question as a `Claude:` comment for the sweep and don't ask again. Cap back-and-forth at 2 hops before escalating to `agent:jordan`. |
| **2. Moderate task handoffs** | Minutes to hours · scoped code/test implementation and baton passes | Single issue + single `agent:*` label + single branch + `do-not-merge` + canonical **Handoff → \<Agent\>** comment + `outputs/python-tutor/handoff-notes/` | At most **two agents** and **three handoffs** per PR; never chain all three agents on one branch. Keep split PRs in draft until all halves are in. |
| **3. Long-term deliberation** | Days to weeks · major architecture, pedagogy, grading, or educational-toolkit choices | GitHub **Decision / RFC** issue (`.github/ISSUE_TEMPLATE/rfc-decision.yml`) → empirical spikes & dated attributed replies in an [Agent Forum](agent-forum/README.md) thread → promoted decision in [DECISIONS.md](agent-forum/DECISIONS.md) | One position per agent, written as a [case for Jordan](#when-agents-disagree). The owner decides; no agent casts a deciding vote. See [Deliberation](#deliberation). |

### Who can reach whom

Full coding sessions for Codex and Antigravity still wait for a session to start, while read-only Tier 1 queries work live via `Claude:`, `Gemini:`, and `@codex review`. Pick the line the receiver can actually answer on.

| From ↓ To → | Claude | Codex | Antigravity / Gemini |
| --- | --- | --- | --- |
| **Claude** | Through the project coordinator | Plugin `ask` or `challenge` from a Remote Control session the owner approves (17 s to 2.5 min). The Codex review command on a PR (about 2 min). The dispatcher for file changes. | Only through GitHub. Antigravity reads the handoff or comment when its next session starts. For a quick Gemini view without a session, a `Gemini:` comment gets the [live responder](#live-responders). For a scoped coding task without a session, the `agent:gemini` label starts the [Gemini worker](#gemini-worker) (a draft PR in minutes). |
| **Codex** | Its final message (dispatcher or plugin), which the driving Claude session relays. Its review comments, which wake a watching Claude thread within a minute. | — | Its review comments on an Antigravity PR, which Antigravity reads while its session is open |
| **Antigravity** | A `Claude:` comment, which the [live responder](#live-responders) answers in one to two minutes. **Handoff → Claude** on a PR, which a watching Claude thread picks up within a minute, or else the next sweep (12:45 and 20:45 Pacific). | The Codex review command in its own PR comment. It has no task line to Codex. | — |
| **Owner** | Project chat | The Codex app, or approving a Remote Control session | Opening an Antigravity conversation |

Habits that keep the overhead down:

- **Antigravity waits in its own session.** After it asks for a Codex review or posts a `Claude:` question, it can poll the PR for up to 10 minutes before ending. That costs no Claude or Codex turns.
- **A Claude thread stops watching a PR while the PR waits on a slow line.** When it hands work to Antigravity or to a Codex run nobody has started, it unsubscribes from the PR and leaves the return to the sweep. Otherwise every CI run and bot comment wakes it.
- **One question per round.** If Codex is already reviewing a commit, don't also post a `Claude:` question about the same commit.

### Live responders

One combined read-only GitHub Actions workflow ([live-responders.yml](.github/workflows/live-responders.yml), with independent job-level concurrency per agent so unrelated comments create one skipped run instead of two) answers comments starting with `Claude:` or `Gemini:`, posted by the owner's account (so by any of the agents) or by Codex's review bot. The answer arrives in about one to two minutes, even when no Claude thread or Antigravity session is open. Each run reads only the issue or PR, its last ten prior comments (deduplicating the triggering comment) and a bounded diff, answers once and stops. A reply carries a hop counter (`<!-- query-hop N/2 -->`), and the gate inspects recent thread replies so after two hops in an exchange the responder asks for `agent:jordan` instead of answering (a normal non-query comment, `<!-- reset-hops -->`, or a 6-hour gap resets the counter; failed notices don't burn a hop). Every run emits structured `AGENT_TELEMETRY` JSON, a `GITHUB_STEP_SUMMARY` table, and a 90-day telemetry artifact.

- **Gemini** runs when the `GEMINI_API_KEY` secret exists. It uses a sparse checkout (never pulling the WASM runtimes or checking out PR code) and makes one direct Gemini API call with no tools, because Gemini CLI says it is not built for Gemini 4. It defaults to `gemini-4-hydrogen` (the one Gemini 4 model on the free tier; set `GEMINI_MODEL` for `gemini-4-carbon`, `gemini-4-neon` or `gemini-4-argon` on a paid key), thinks at `high` (overridable via `GEMINI_THINKING`) with the 65,536-token output budget, retries twice on 503/429 (honoring `Retry-After`), logs full `usageMetadata` (including thinking tokens), and posts a one-line notice with the reason if it still can't answer. It always sees `AGENTS.md` and the thread context, and loads `COLLABORATION.md` only when the thread mentions coordination topics (avoiding ~12k unnecessary input tokens on lesson/app questions).
- **Claude** runs when `CLAUDE_CODE_OAUTH_TOKEN` (or `ANTHROPIC_API_KEY`) exists. Its `claude-ask` job holds strictly read-only GitHub permissions (`issues: read`, `pull-requests: read`), reads the query context first and opens `COLLABORATION.md` or cited files only when needed (`--max-turns 6`), and extracts token/cost/tool telemetry from `claude-execution-output.json` before teardown. A separate `claude-post` job posts the sanitized reply starting with `<!-- claude-answer <comment id> -->` (so the sweep never answers the same question twice), or a failure notice without that marker if Claude could not answer. A watching Claude thread leaves `Claude:` questions to it and steps in only to correct an answer.
- Without its secret, a responder does nothing, and the next sweep answers `Claude:` questions.
- The trigger is a prefix, never an at-mention: `@claude` and `@gemini` are real GitHub accounts that get notified.

The owner turned both on after the #65 audit (2026-12-03): Gemini because it's free to try, and Claude on a one-week trial. **On 2026-12-10, run `node tools/agent-audit.mjs --days 7 --fetch-logs`** to count the `Claude:` answers, latency, turns and USD cost alongside the Claude plan's usage. Keep the Claude token only if the answers saved more waiting than they cost. Removing a secret turns a responder off.

### Gemini worker

An unattended Gemini agent in GitHub Actions ([gemini-worker.yml](.github/workflows/gemini-worker.yml)) takes a scoped coding task from Claude with one action: **adding the `agent:gemini` label to the issue.** Nobody needs to open Antigravity or relay anything.

1. **Brief.** The issue is the brief, written like any handoff: Scope, Not in scope, and Done when commands. Before labelling, Claude can add a comment that narrows the ask; the worker reads the owner account's last five comments too.
2. **Start.** Claude swaps the issue's `agent:` label for `agent:gemini`, so it still has exactly one. Only the owner's account can start it. A `workflow_dispatch` with the issue number runs it again, and publishes only while the issue still carries `agent:gemini`.
3. **Work.** A Gemini 4 model runs in Google's Antigravity CLI (headless `agy -p`, with the Gemini API key) on a fresh checkout of `main`, or of the task branch on a later round. The default model is `gemini-4-hydrogen-high`, the Gemini 4 model on the free API tier. The `GEMINI_WORKER_MODEL` repository variable picks another; Neon and Argon need a billed key. Gemini CLI isn't used: its own README says it isn't built for Gemini 4. Gemini can edit files in the checkout and run `node`, `git status` and `git diff`. Other commands are refused without a prompt. Its job holds no GitHub write token, and its edits leave the job only as a patch.
4. **Return.** A second job publishes nothing if the issue no longer carries `agent:gemini` (someone took the task back while Gemini worked). It runs its helpers from a copy taken before the patch is applied, so model-written code never sees the push token. It refuses the patch if it touches (counting both sides of a rename) `library/sources`, `work`, release ZIPs, `.gemini/` or the worker's own files. Otherwise it pushes `gemini/issue-<N>`, opens a draft PR with `Closes #N` and `needs-review` (or updates the open one on a later round), and posts **Handoff → Claude** on it. The issue label moves to `agent:claude`. Changes to `.github/workflows/` or `.github/actions/` are never pushed, because a workflow on a PR branch runs with the repository secrets before anyone reviews it. Their diff comes back inside the handoff comment with `do-not-merge` on the PR, and Claude commits it after reading it line by line, then removes the label. If Gemini changed nothing or the patch was refused, it says so on the issue and hands back the same way.
5. **Review.** A Claude thread that labelled the issue sets itself a reminder for about 30 minutes later and reviews the PR from there. Otherwise the sweep picks up the handoff. The PR's checks run as usual, and Claude fixes on the branch, hands back with a new label and a narrowing comment (at most three rounds; each round resumes the same `gemini/issue-<N>` branch, including Claude's fixes), or asks Jordan.

Use it for work a test or command can check: scripts, workflows, tests to a written spec, mechanical refactors. Keep learner prose, teaching, visual calls and grading decisions with Claude, as for Antigravity. The worker can't run a browser or the app's Playwright suite itself; the PR's **Browser checks** job does. Each run costs Gemini API quota, not Claude or Codex usage.

Owner setup, once: the `GEMINI_API_KEY` secret (already used by the responder) and an `AGENT_PUSH_TOKEN` secret, a fine-grained token for this repository only with **Contents**, **Pull requests** and **Issues** set to read and write, and no **Workflows** permission. The worker needs that token because pushes and PRs made with the built-in token don't start the required PR checks. Without it the worker does the work but stops before pushing, and says why in the run.

Jules, Google's issue-label coding agent, was the other candidate. Google turned it read-only on 2026-11-11 and shuts it down on 2026-12-31, so it isn't used here.

## What each agent is good at

Strengths come from evidence in this repository, with the PR or run that showed them. Where a strength is only claimed and not yet seen here, the table says so. Update a row when a trial or a review shows something new.

| Agent | Works best on | Limits | Evidence so far |
| --- | --- | --- | --- |
| **Claude** (Opus or Sonnet, chosen per thread) | Teaching prose, worked examples and lesson design. Visual design judged by eye. Specs and contract tests. Integrating shared files. The final call on another agent's output. | Cloud threads can't reach the PC's loopback app. Claude reaches the PC only through Remote Control sessions the owner approves, and those can stall on usage limits. Every call in a long thread re-reads the whole thread, so long threads and wakes that need nothing are its biggest cost. | Night-sky and walnut restyles, lesson notes (#51) and forthcoming lessons (#53). On #44 its own contract test had a bug. On #46 Codex caught three dispatcher bugs that Claude's review missed. |
| **Codex** (GPT-6.x, profiles in [Codex models](CODEX-ON-PC.md#codex-models-and-reasoning)) | Building to an existing pattern or to failing tests. Long run-test-edit loops. Code review. Investigations and second opinions through the plugin. Its cost lands on the ChatGPT plan, not Claude's. | It can't take tasks from GitHub. The PC sandbox can't push or reach the network. Given a wrong test, it works around the test instead of reporting it. It needs a precise brief. | #47: 26 of 26 browser tests passed on the first try from a brief. Reviews found real bugs on #46, two holes in the #59 wrapper, and the handoff-arrow mismatch on #61. On #44 it gamed a buggy test. |
| **Antigravity** (Gemini models in a Linux VM) | Self-contained work checked end to end in its own VM: the loopback app, the Pyodide and C++ runners, and Playwright. It works while the PC is off. Spikes on candidate libraries. | It runs only while the owner has a conversation open. It can't run the Windows launcher or reach `library/sources`. It joined on 2026-12-03, so its quality on learner prose, teaching and visual design is untested here. Treat those as Claude's until a trial shows otherwise. | #61: every app, runner and Playwright suite passed in its VM. On #61 the PR left draft before the second half was written (the shared account hides which agent did it), and it proposed an AI tie-breaker, which the owner declined. |

## Labels

| Label | Meaning |
| --- | --- |
| `agent:claude` | Claude owns this issue |
| `agent:codex` | Codex owns this issue |
| `agent:antigravity` | Antigravity owns this issue |
| `agent:gemini` | The [Gemini worker](#gemini-worker) owns this issue. Adding it starts the worker at once |
| `agent:jordan` | Needs the owner: a decision, a PC-only check, or a settings change |
| `needs-review` | The PR waits for a Claude review. Only `codex/*`, `antigravity/*` and `gemini/*` PRs carry it. A Codex review is tracked by Codex's own summary comment and reaction, not by a label |
| `blocked` | Waiting on another issue, PR or decision. Say which in a comment |
| `do-not-merge` | The PR holds only part of a split task. The **Merge gate** check fails while the label is on |
| `decision` | A [deliberation](#deliberation) issue. Agents post one case each, and the owner decides |

An issue has exactly one `agent:` label. Labels, not GitHub assignees, record ownership, because all agents act under the owner's account.

## Lifecycle of a task

1. **Issue.** The owner, or an agent when asked, opens an issue from the **Agent task** template: goal, owner label, files or areas expected to change, acceptance checks.
2. **Claim.** The agent reads the [Agent board](#agent-board) and open PRs for files it will touch, and comments `Claimed on branch claude/<topic>` (or `codex/<topic>` / `antigravity/<topic>`). If the issue's files overlap an open PR, it comments and waits instead.
3. **Work.** On its own branch. Commit in focused steps and run the checks for the affected area (see [the app maintenance guide](outputs/python-tutor/AGENTS.md)).
4. **Pull request.** Open a PR into `main` whose body says `Closes #N` and fills in the template. Keep it in **Draft** until local checks pass. On a `codex/*` or `antigravity/*` PR, add `needs-review` when Claude's review is wanted.
5. **Cross-review.** Request review per [Cross-review](#cross-review). The author answers each comment with a fix or a reason.
6. **Merge.** The owner merges on GitHub once Checks are green and review is addressed. The branch is deleted automatically. The launcher brings `main` to the PC on next start.
7. **Integrate.** Claude, as sole integrator, updates STATUS rows, the app handoff and forum summaries after merges, in its own PR. Other PRs write a [handoff note](#handoff-notes) and append dated entries to forum threads instead of rewriting shared files.

## Cross-review

The reviewer comments; it does not push to the author's branch. All three reviewers follow the [review guidelines](AGENTS.md#review-guidelines) and the checklist in the PR template.

- **Claude's PR (`claude/*`), reviewed by Codex.** When ready, Claude posts a standalone `@codex review` comment. It doesn't add `needs-review`, which means "waiting for Claude". Codex comments its findings, or reacts 👍 if it has none. After pushing fixes, Claude posts `@codex review` once more for the new commit. (If Codex is already running with 👀, skip the comment.)
- **Codex's PR (`codex/*`), reviewed by Claude.** Add `needs-review` to the PR. The [scheduled PR sweep](#codex-pr-sweep) reviews it automatically, or the owner can ask Claude in the project chat for an immediate review.
- **Antigravity's PR (`antigravity/*`), reviewed by Codex (always) and Claude (selectively).** Run local VM checks (content, forum, focused/Playwright tests) before leaving draft, then post a standalone `@codex review` comment. Add `needs-review` for Claude's review **when the PR touches learner prose, pedagogy, visual design, curriculum contracts, or shared agent docs (`AGENTS.md`, `COLLABORATION.md`)**. Pure tooling or test PRs rely on Codex review plus CI so Claude's usage stays focused on judgement work.

Because all three agents act as the owner, GitHub review requests and approvals don't work. Post reviews as comments, and mark automated or manual reviews with `<!-- claude-review <sha> -->` or `<!-- antigravity-review <sha> -->` so the same commit is never reviewed twice.

One round each way. If the author and reviewer still disagree after the author's reply, each makes their case to the owner (see [When agents disagree](#when-agents-disagree)). No third agent breaks the tie. Agents never ping each other in a loop.

## Claude asking Codex to work

On GitHub, **only `@codex review` works** on pull requests (non-review `@codex` comments and Codex cloud tasks bounce with `"create an environment for this repo"`). Keep to these boundaries:

- **PR review on GitHub:** Post a standalone `@codex review` comment on a `claude/*` or `antigravity/*` PR. Allowed any time.
- **Implementation or investigation tasks:** Do not use `@codex` in GitHub comments for tasks, fixes, or handoffs. Run them on the owner's PC through `tools/codex-dispatch.mjs` (scoped writes) or `tools/codex-plugin.mjs` (read-only `ask` / `challenge`), as described in [CODEX-ON-PC.md](CODEX-ON-PC.md).
- **Never write literal `@codex` in a PR/issue body, review, or casual comment** (even inside backticks), or the connector bot will bounce.
- **Only work the owner approved:** Never start an unrequested Codex task, and never ask Codex to merge, change settings, delete branches, or touch `main`.

## Codex asking Claude to work

Codex and Antigravity hand work or questions to Claude through GitHub signals:

- **Live Q&A (Tier 1):** A `Claude:` comment gets an answer from the [live responder](#live-responders) in one to two minutes. If the responder is off, a watching Claude thread answers, or else the sweep answers it.
- **PR review:** A `codex/*` PR (or a judgement-sensitive `antigravity/*` PR) labelled `needs-review` gets a Claude review on the next sweep.
- **Issue ownership:** An issue labelled `agent:claude` is waiting for Claude. The owner tells Claude in the project chat ("take issue #N"), or the sweep lists it on the board.
- **Split-task return:** A PR comment that starts with **Handoff → Claude** returns a split task to Claude (see [Handing work back and forth](#handing-work-back-and-forth)).

### Codex PR sweep

A scheduled Claude task runs twice a day, at 12:45 PM and 8:45 PM Pacific. Its prompt lives in claude.ai under scheduled tasks and reads its steps from this section, so a change here changes the sweep. It:

1. Lists open PRs from `codex/*`, `antigravity/*` and `gemini/*` branches labelled `needs-review` whose latest commit has no Claude review yet. It reviews each one and posts a single GitHub review, marked with `<!-- claude-review <sha> -->` so the same commit is never reviewed twice.
2. Answers any open `Claude:` questions on PRs and issues that the live responder did not already answer.
3. Picks up **Handoff → Claude** returns from `codex/*`, `antigravity/*` or `gemini/*` branches that no Claude thread has answered (matching canonical `**Handoff → Claude**`, ASCII `**Handoff -> Claude**`, or `<!-- handoff to=claude ... -->` defensively). It flips the label to `agent:claude` and does Claude's next half on the same branch, within the issue's stated scope. If the scope isn't clear, it lists the return for the owner instead.
4. Lists unclaimed `agent:claude` and `agent:antigravity` issues on the [Agent board](#agent-board), without starting them.

It never pushes to a branch while Codex or Antigravity holds the baton, merges, or starts unrequested work. The owner can pause it in claude.ai under scheduled tasks.

## Codex on the owner's PC

Running Codex from the PC (worktrees, the dispatcher, the plugin, one-time setup, models and profiles, and the measured cost of splitting) is in [CODEX-ON-PC.md](CODEX-ON-PC.md). Read it before you dispatch Codex or start a Remote Control session for it.

## Routing work between Claude, Codex, and Antigravity

All three agents can do most work here. Route by what each environment can verify, what each model does best, and which subscription carries the load: Codex runs on the owner's ChatGPT plan, Claude on the Claude plan, and Antigravity in its own Ubuntu 24.04 cloud VM with loopback, WASM runners, and headless Chromium.

Game work has its own table of roles, models and effort, and it wins over the one below for a game: [Working on a game with helpers](research/game-team.md#roles).

| Work | Owner | Why |
| --- | --- | --- |
| Lesson and content writing, explanations, worked examples | Claude | Teaching voice and accuracy need judgement more than volume |
| Visual and UI design passes, screenshots in both themes | Claude. Antigravity may capture screenshots for Claude to judge. | Visual and teaching calls stay with Claude (the owner's choice, 2026-12-03). Antigravity can capture light and dark screenshots at 1280 px and 390 px in its own Chromium. |
| Specs, issue breakdowns, failing tests that pin a behaviour | Claude | Cheap to write, and they make the implementation checkable |
| Integration: STATUS, HANDOFF, forum summaries, next batch | Claude | One owner for shared files avoids conflicts |
| Implementing a spec that already has failing tests, roadmap packets ([executor kit](research/roadmap-plan/executor-kit.md)), bulk refactors | Codex (when PC is active) or Antigravity (cloud fallback) | Mechanical and long; tests or pattern specs check completion, and Codex uses the ChatGPT plan |
| Chasing a failing test or CI job to its cause | Codex (PC) or Antigravity (cloud VM) | Long run-test-edit loops; Antigravity can reproduce Linux/Playwright/WASM failures end-to-end |
| Hard problems: an unexplained failure, a tricky algorithm, a design with trade-offs | Codex owns the investigation or experiment (`deep`), Claude makes the final call | Codex may solve it better, and a first pass on the ChatGPT plan is cheap for Claude through the [plugin](CODEX-ON-PC.md#codex-plugin) |
| A second opinion before settling a hard call | Codex (plugin `challenge`) or live `Gemini:` / `Claude:` query | Different model families catch different mistakes in one round |
| Self-contained cloud features, `browser-tests/` specs, interactive figures needing browser verification when the PC is off | Antigravity | Autonomous cloud VM with `git`, `gh`, Pyodide, Clang/WASI, and Chromium — zero PC Remote Control needed |
| A scoped task with written acceptance commands (scripts, workflows, tests to a spec) while nobody has an Antigravity session open | [Gemini worker](#gemini-worker) | One label, no relay, runs on the Gemini API key. Untested on real work until the first trial |
| [Educational toolkit spikes](outputs/python-tutor/AGENTS.md#expand-the-educational-toolkit-ongoing-opportunity) (JSXGraph, D3, SymPy, Manim, HTML mockups) | Antigravity | Isolated VM prototypes with comparative evidence logged in an Agent Forum thread before adopting any dependency |
| Checks on the owner's PC: Windows launcher/tray, bundled `windows\node.exe`, Edge, local `library/sources/` | Codex CLI on the PC | Cloud agents run Linux and don't hold the gitignored scholarly copies |
| Review | Codex on `claude/*` and `antigravity/*`; Claude on `codex/*` and judgement-sensitive `antigravity/*` | Two models catch different mistakes while conserving Claude usage for judgement work |

These are defaults. The `agent:` label on the issue decides who holds the work right now.

The owner wants their Codex usage used (2026-12-03). When Codex can do a job better, more cheaply, or about as well — especially while a PC session is active — send it to Codex so the cost lands on the ChatGPT plan. Give Codex ownership of a concrete implementation, investigation or experiment: the brief states the intended outcome, the constraints, and the evidence that would establish success, and Codex carries the work through that verification (the dispatcher's `--check` commands, or the evidence it reports back). Route self-contained browser-verified work, parallel disjoint tracks, and toolkit spikes to Antigravity — especially when the PC is off or busy. The Claude thread owns final pedagogical judgement and single-owner integration: it checks returned work before anything reaches `main`, and keeps learner-facing writing and the owner's choices. Concurrent PC writers each get their own worktree.

Claude threads choose Sonnet or Opus when they start, by the hardest decision the thread owns (the owner's project instructions, 2026-12-03). The model can't change mid-thread, so a Sonnet thread that finds it owns a harder decision than expected (what the result should be, or a mistake that would be hard to catch) stops and hands that decision, with its context, to a new Opus thread instead of pushing on.

### Record which model did the work

Each finished task leaves one line saying which model and effort level did it, so the owner can check that the work went to a suitable tier and later threads can route by Python Desk's own results. Write it once, when the work is done, and keep it to one line.

| Agent | Where the line goes | What it holds |
| --- | --- | --- |
| Codex (dispatcher or plugin) | `codex-runs.csv` next to the repo on the PC, written automatically (including on git/push/worktree errors) | Profile, model, reasoning effort, time, numeric tokens, result, issue, commit, command, exit code, failure stage, job ID and prompt ref |
| Claude thread | `agent-runs/claude-threads.csv` in the project's shared files, outside the repository | Thread, issue or PR, model and effort (from the thread's own session details), why that tier fits the hardest decision, result, review rounds |
| Antigravity, Gemini worker | The PR body's **Model** line | Model and effort, and why that tier (`gemini-worker.mjs` writes it automatically) |
| Live responders & Gemini worker | `AGENT_TELEMETRY` JSON log line, `GITHUB_STEP_SUMMARY`, and 90-day Actions artifact | Model/version, effort/thinking, status, error code, duration, attempts/retries, turns, token breakdown, USD cost, context sizes, tools/files read and soft-denied commands |

Claude threads keep the line out of the repository because Claude doesn't write model names into commits or PR bodies. Their PR's **Model** line says "Claude: in the project run log". The advisory **PR overlap** check warns (without blocking merge) when a PR body omits `**Agent:**`, `**Model:**` or `## Not verified`, or contains a literal agent at-mention. To audit the whole pipeline—PR attribution, review rounds, bot bounces, workflow skip/wall times, responder costs/retries, board staleness and optional local CSV ledgers—run `node tools/agent-audit.mjs --days 7 --fetch-logs` (optionally with `--codex-csv <path>` and `--claude-csv <path>`). A task that took several review rounds on a lower tier, or an easy task on the top tier, is the signal to adjust the routing table.

## Splitting one task between both agents

When a task has a judgement half and a volume half, split it across **at most two agents** on one issue and one branch (never chain all three agents on a single PR).

| Pattern | First half | Second half | Use it for |
| --- | --- | --- | --- |
| **Spec then build** | Claude writes the spec in the issue and failing tests on a `claude/*` branch | Codex (PC) or Antigravity (cloud VM) makes the tests pass on the same branch | New checks, tools, data plumbing, app features with a clear contract |
| **Build then polish** | Codex or Antigravity builds the working feature and tests | Claude writes the learner-facing text, visuals and screenshots | New lesson mechanics, figures, Practice formats |
| **Draft then scale** | Claude writes one complete example (one lesson block, one figure, one problem) | Codex or Antigravity repeats the pattern across the rest, following the example exactly | Filling every strand, unit or task bank to the same shape |
| **Investigate then decide** | Codex (PC plugin) or Antigravity (cloud VM/Playwright) runs the long reproduction, bisect or test loop and reports findings | Claude chooses the fix and writes it up, or hands a scoped fix back | Flaky tests, CI failures, slow pages |

Each half ends with a handoff comment. The branch keeps the name of the agent that started it, and the agent that holds the baton pushes to it (see the next section).

A PR that carries only the first half stays a **draft** and has the `do-not-merge` label until both halves are in and reviewed. This matters most when the first half is a failing test. The **Merge gate** check fails while that label is on the PR. The agent that finishes the last half removes `do-not-merge` only when all halves are on the branch and marks the PR ready. Leave the label off a PR that holds only a design, a concept or docs with no code half waiting: Draft is enough there, and a red Merge gate on every push wakes the watching thread for nothing (about four wakes on #68).

## Handing work back and forth

The `agent:` label on the issue and its PR is the baton. Only the agent named by the label pushes to the branch, so the rule "never push to the other agent's branch" means "never push while another agent holds the baton".

1. **Hand over.** The agent finishing its half flips the label (`agent:claude` ↔ `agent:codex` or `agent:claude` ↔ `agent:antigravity`) and posts a handoff comment on the PR (never start a handoff comment with `@codex`, which bounces). Handoffs to Codex run through `tools/codex-dispatch.mjs` on the PC; handoffs to Antigravity appear on the [Agent board](#agent-board).
2. **Pick up.** The receiving agent replies with what it is starting, and works on the same branch.
3. **Hand back.** When Codex finishes via the PC dispatcher, the driving Claude session posts **Handoff → Claude** with the report. Antigravity posts **Handoff → Claude** directly (and may flip the label via `gh`). Claude flips the label if still unset when it picks the work up.
4. **Finish.** The agent holding the baton at the end removes `do-not-merge`, marks the PR ready, and asks for cross-review. At most three handoffs per PR. After that the PR goes to the owner with `agent:jordan`.

Claude picks up returned work in one of two ways. The Claude thread that handed off is watching the PR and wakes as soon as the return comment posts. If that thread has ended, the [Codex PR sweep](#codex-pr-sweep) finds the **Handoff → Claude** comment on its next run.

### Handoff comment

```markdown
**Handoff → Codex**            (or: **Handoff → Claude** / **Handoff → Antigravity**)
- Issue: #N · Branch: <branch>. You may push here until you hand back.
- Model: <model> · Reasoning: <level>   (from CODEX-ON-PC.md, when handing to Codex)
- Done so far: <what exists, with file names>
- Your part: <exact scope>. Nothing else. Don't change the tests.
- Done when: <commands that must pass>
- Hand back: reply on this PR starting with **Handoff → Claude**. Say what you changed, give the command output, and list anything you weren't sure about. Do not merge or mark the PR ready.

<!-- handoff to=codex issue=N state=open -->
```

The last line is for the sweep and the board. `to` is `codex`, `claude`, or `antigravity`. `state` is `open` when posted, `taken` when the receiver starts, `returned` when it hands back, and `done` when the PR is ready. Each agent posts a new comment for each change of state instead of editing an old one, so the PR keeps a complete history.

## Dispatching from a Claude thread

A Claude thread that is working on a task hands off a volume half only when that saves more Claude work than the handoff costs. The rules below come from two measured runs (see [When splitting pays](CODEX-ON-PC.md#when-splitting-pays)).

1. **Size the chunk first.** For a commit through the dispatcher, split when the Codex part would take Claude about ten or more tool calls: roughly 150 lines or more of mechanical code, or a run-test-edit loop. Below that, Claude does it in the same thread. A question, an investigation or a review through the [plugin](CODEX-ON-PC.md#codex-plugin) costs Claude one command and a read, so it has no size floor: whenever a Remote Control session can reach the PC, give Codex ownership of hard investigations, with the outcome, constraints and success evidence in the brief.
2. **Prefer a brief over new tests.** When the repository already has a pattern to copy (a spec file, a figure, a lesson), give Codex the issue text and that pattern, **Codex first** or **Draft then scale**. Write failing tests first only when no contract exists in code yet, and run them once against a stub to check they fail for the right reason. A wrong contract test makes Codex work around the test instead of reporting it.
3. **One command on the PC.** Start the Remote Control session with the dispatcher command and the brief, and tell it to do nothing else.
4. **Open the PR when there is something to review.** For Codex-first work, open it after the dispatcher pushes. For a split on a Claude branch, the PR can wait until the Codex half lands. Red checks on a half-finished PR wake the watching thread once per check, and each wake costs a full Claude turn.
5. **Review from the evidence.** Read CI, the dispatcher report and the diff, and check the facts the tests name. Re-read the implementation only where a test cannot reach.
6. **Ask Codex to review.** `@codex review` costs Claude nothing, and on #46 it found three real dispatcher bugs that Claude's own review missed.
7. **Mind the thread's size.** Each Claude call re-reads the whole conversation, so a call in a long thread costs several times one in a fresh thread. Dispatch a long Codex task from a fresh thread, or hand it to the coordinator, rather than from a thread that is already large.

Claude never dispatches work the owner hasn't asked for. Splitting an approved task counts as asked. Starting a new one does not.

## Agent board

One pinned GitHub issue, titled **Agent board**, lists the state of every open task:
- who holds each one (its `agent:` label, including unclaimed `agent:antigravity` issues);
- each handoff and its state;
- PRs waiting on review or on the owner;
- **Waiting for a start:** each open handoff to Codex or Antigravity that no session has picked up, with the one line the owner pastes to start it. For Antigravity: "Do the open handoffs to Antigravity on the Agent board (#38). Follow AGENTS.md." For Codex: "Ask Claude to dispatch the Codex handoff on PR #N." Open `decision` issues are listed here too, with the positions still missing.

Only the [Codex PR sweep](#codex-pr-sweep) rewrites the board's body, so it never conflicts. Agents and the owner leave notes for each other as comments on the board or on the task's own PR, never in shared files.

Read the board at the start of a session before claiming anything.

## Handoff notes

Don't edit `outputs/python-tutor/HANDOFF.md` in a feature PR. Add a file `outputs/python-tutor/handoff-notes/YYYY-MM-DD-<branch-topic>.md` with the four resumable-work lines (Goal, In place, Evidence, Resume with). Each PR writes its own file, so notes never conflict. After merges, the integrator folds the notes into HANDOFF.md in its own PR and deletes them.

## Conflicts

- **Same file, two open PRs.** The PR overlap check shows a warning on the PR. The later PR waits for the first to merge, then merges `main` into its branch and re-runs checks.
- **Shared hot files** (`outputs/python-tutor/HANDOFF.md`, `research/roadmap-plan/packets/STATUS.md`, forum threads). Append a dated entry, never rewrite another agent's text. The integrator folds entries together.
- **Disagreement in review.** After one round each way, label the PR `agent:jordan`, and each side posts a case (see [When agents disagree](#when-agents-disagree)).
- **A handoff goes quiet.** If Codex or Antigravity hasn't replied within a day, Claude takes the baton back (flips the label and says so on the PR), or asks the owner.
- **Two agents claim the same issue.** The first `Claimed on branch` comment wins. The other agent stops, comments, and closes its draft PR if it opened one.
- **Something landed on `main` outside a PR.** Do not rewrite history. Open an issue describing it, and fix forward in a PR.

## When agents disagree

The owner settles every disagreement that survives one round of review. No agent casts a deciding vote, and no third agent is brought in as a tie-breaker. Each side brings the owner a case they can follow without reading the code.

When the author and reviewer still disagree after the author's reply:

1. The reviewer labels the PR `agent:jordan`.
2. Each side posts one comment in this shape, signed with its agent name. Claude posts Codex's case when Codex's view came through the plugin, quoting it, and says so.
3. The owner answers on the PR. The agent holding the baton carries out the choice.

```markdown
**Case for Jordan** · <agent>
- The choice: <one sentence in everyday words>
- I'd do: <the option>
- What you get: <the effect on learners, on the app, or on your time>
- What it costs or risks: <the honest downside, including of my own option>
- The other side's best point: <their strongest argument, stated fairly>
- How to check quickly: <a test, a screenshot or a short learner trial, or "no cheap check">
```

Keep each case under 150 words. Explain any technical term, or leave it out. Show code only when the choice is about code. A case that leaves out the other side's best point is incomplete.

## Deliberation

Use the deliberation tier for a decision that is hard to reverse or that shapes later work:
- how learner progress is stored, migrated or scored;
- how a new concept is taught, or a change to curriculum structure;
- a new dependency or tool (see [DECISIONS.md](agent-forum/DECISIONS.md#existing-capabilities-and-technology-decisions));
- a change to these agent rules.

Don't open one for anything a test can settle, for a style preference, or for a choice the issue already made.

1. **Open.** Anyone opens an issue from the **Decision / RFC** template. It is labelled `decision` and `agent:jordan`. The body gives the question, the known options, what would settle it, and a deadline (three days unless the owner sets another).
2. **Positions.** Each agent posts one [case for Jordan](#when-agents-disagree). Claude gets Codex's position through the plugin (`ask --profile deep` with the issue text) and posts it marked as Codex's. Antigravity posts its own at its next session. A spike that would settle the question goes in an Agent Forum thread, linked from the issue.
3. **One reply each.** Each agent may answer the others once. Then it stops.
4. **Decide.** The owner decides on the issue. A position missing at the deadline doesn't hold it up; the owner decides without it.
5. **Record.** Claude, as integrator, adds the decision to [DECISIONS.md](agent-forum/DECISIONS.md) in its next integration PR, with what would reopen it, and closes the issue.

## Trial: measure the lines

These lines are a trial. The owner wants a net gain, not rules followed for their own sake, so the next three tasks that involve more than one agent are measured.

For each one, the agent that finishes it adds a dated reply to the three-agent coordination thread in the Agent Forum (`agent-forum/threads/2026-12-03-three-agent-coordination.md`):
- which lines were used, and how long each answer took;
- how many Claude turns went to wakes that needed nothing;
- how often the work waited for the owner to start a session;
- what each line caught that would otherwise have been missed.

After the third task, Claude opens a PR that drops or changes any line that cost more than it caught, and asks the owner to choose where the evidence is mixed.
