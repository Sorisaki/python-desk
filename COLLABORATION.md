# Working with more than one agent

Claude (in claude.ai project threads) and ChatGPT Codex (cloud tasks, or the CLI on the owner's PC) both change this repository. Both push under the owner's GitHub account. This guide says how they share the work without colliding. [AGENTS.md](AGENTS.md#git-and-concurrent-work) holds the short version of the rules; this is the full workflow.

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

One round each way. If the author and reviewer still disagree after the author's reply, the PR goes to the owner (see [Conflicts](#conflicts)). Agents never ping each other in a loop.

## Claude asking Codex to work

Claude can hand work to Codex without the owner relaying it, by mentioning `@codex` in a GitHub comment. Claude's comments appear under the owner's account, and Codex treats them as the owner's request, so Claude keeps to these limits:

- **Review:** `@codex review` on a `claude/*` PR. Allowed any time.
- **Fix on a Codex PR:** `@codex` plus a scoped request on a `codex/*` PR, for example to fix a failing check or a review finding. Allowed.
- **New task:** only on an issue the owner has labelled `agent:codex`, or one Claude created at the owner's request. Claude never opens a Codex task the owner hasn't asked for, and never asks Codex to merge, change settings, delete branches or touch `main`.
- **At most one open request to Codex per PR or issue.** Wait for Codex to answer before asking again.

Use this shape so Codex has everything it needs in one comment:

```markdown
@codex <one-line ask>

- Issue: #N  ·  Branch: codex/<topic> (new) or this PR's branch
- Scope: <files or areas>. Nothing else.
- Done when: <commands that must pass, from outputs/python-tutor/AGENTS.md>
- Report back in the PR body using the template. Do not merge.
```

On a pull request, `@codex review` and requests such as `@codex address that feedback` reach Codex (seen working on 2026-12-02). Whether an `@codex` comment on a plain issue starts a task depends on the owner's Codex settings. Until one is seen working, start new Codex tasks from Codex cloud with "Do issue #N, follow AGENTS.md".

## Codex asking Claude to work

Codex cannot mention Claude directly. It hands work to Claude through labels the sweep reads:

- A `codex/*` PR labelled `needs-review` gets a Claude review on the next sweep.
- An issue labelled `agent:claude` is waiting for Claude. The owner tells Claude in the project chat ("take issue #N"), or the sweep lists it in its summary.
- A comment on a PR or issue that starts with `Claude:` is a question for Claude. The sweep answers it once.

### Codex PR sweep

A scheduled Claude task runs twice a day, at 12:45 PM and 8:45 PM Pacific. It:

1. Lists open PRs from `codex/*` branches labelled `needs-review` whose latest commit has no Claude review yet. It reviews each one and posts a single GitHub review, marked with `<!-- claude-review <sha> -->` so the same commit is never reviewed twice.
2. Answers open `Claude:` questions on PRs and issues.
3. Lists `agent:claude` issues nobody has claimed, without starting them.

It never pushes to a Codex branch, merges, or starts unrequested work. The owner can pause it in claude.ai under scheduled tasks.

## Agents on the owner's PC

The main checkout follows `main` through the launcher. No agent edits it, commits in it or merges in it. Prefer Codex cloud for normal coding: it works in its own container, so it cannot leave stray changes on the PC. Use the Codex CLI (or a local Claude session, with a `claude/<task>` branch) only when the task needs the PC itself: the bundled Windows runtimes, a real browser, or Windows Edge checks.

1. Never run it in the launcher's checkout. From that checkout, make a worktree: `git worktree add ..\pythondesk-<task> -b codex/<task> origin/main`, then `cd ..\pythondesk-<task>`.
2. Run Codex there, interactively (`codex`) or for one prompt (`codex exec "Do issue #N, follow AGENTS.md"`).
3. Push the branch and open a PR. Nothing is merged locally.
4. After the PR merges, `git worktree remove ..\pythondesk-<task>`.

A Claude thread connected to the PC can start the same `codex exec` run through a Remote Control session. The owner approves each session, and the CLI must already be installed and signed in on the PC.

## Setting up Codex for this repo

One-time steps for the owner:

1. In Codex cloud, [create an environment](https://chatgpt.com/codex/cloud/settings/environments) for `Sorisaki/python-desk`. No setup script is needed: the app has no npm dependencies and Node is already in Codex's image. The checks are `node tools/check-content.mjs` and `node --test --test-concurrency=1 tests/*.test.mjs` from `outputs/python-tutor`, and `node agent-forum/forum.mjs --check` from the root.
2. Turn on code review for the repository in Codex settings, so `@codex review` works.
3. Leave Codex's branch prefix at `codex/`.

## Who does what

| Work | Usual owner |
| --- | --- |
| Roadmap packets ([executor kit](research/roadmap-plan/executor-kit.md)), test-heavy refactors, scoped bug fixes | Codex |
| Visual and UI passes, lesson and content expansion, planning and new issues | Claude |
| Integration: STATUS, HANDOFF, forum summaries, choosing the next batch | Claude |
| Checks that need the owner's PC, a real browser or Windows Edge | Codex CLI on the PC, or a Claude thread connected to the PC, with the `agent:jordan` label until someone owns it |
| Review | Whichever agent did not write the PR |

These are defaults, not limits. The label on the issue decides.

## Conflicts

- **Same file, two open PRs.** The PR overlap check shows a warning on the PR. The later PR waits for the first to merge, then merges `main` into its branch and re-runs checks.
- **Shared hot files** (`outputs/python-tutor/HANDOFF.md`, `research/roadmap-plan/packets/STATUS.md`, forum threads). Append a dated entry, never rewrite another agent's text. The integrator folds entries together.
- **Disagreement in review.** If author and reviewer still disagree after one round, label the PR `agent:jordan` and summarise both positions in a comment for the owner.
- **Both agents claim the same issue.** The first `Claimed on branch` comment wins. The other agent stops, comments, and closes its draft PR if it opened one.
- **Something landed on `main` outside a PR.** Do not rewrite history. Open an issue describing it, and fix forward in a PR.
