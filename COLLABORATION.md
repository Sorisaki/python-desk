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

The reviewer comments; it does not push to the author's branch.

- **Claude's PR, reviewed by Codex.** Comment `@codex review` on the PR. Codex code review must be enabled for this repository in Codex settings.
- **Codex's PR, reviewed by Claude.** In the Python Desk project chat, ask Claude to "review PR #N". Claude posts a GitHub review on the PR.

Both reviewers use the checklist in the PR template. They check for scope creep, weakened tests, unverified claims and conflicts with open PRs. They also confirm that the "Not verified" list is honest.

## Who does what

| Work | Usual owner |
| --- | --- |
| Roadmap packets ([executor kit](research/roadmap-plan/executor-kit.md)), test-heavy refactors, scoped bug fixes | Codex |
| Visual and UI passes, lesson and content expansion, planning and new issues | Claude |
| Integration: STATUS, HANDOFF, forum summaries, choosing the next batch | Claude |
| Checks that need the owner's PC, a real browser or Windows Edge | Codex CLI on the PC, or a Claude thread connected to the PC, with the `agent:jordan` label until someone owns it |
| Review | Whichever agent did not write the PR |

These are defaults, not limits. The label on the issue decides.

## The owner's PC

- The main checkout follows `main` through the launcher. No agent edits it, commits in it or merges in it.
- Codex CLI or a local Claude session makes its own worktree on an agent branch (`git worktree add ..\pythondesk-<task> -b codex/<task>`), pushes the branch and opens a PR. Remove the worktree after the PR merges (`git worktree remove ..\pythondesk-<task>`).
- Prefer Codex cloud for normal coding. It works in its own container, so it cannot leave stray changes on the PC.

## Conflicts

- **Same file, two open PRs.** The PR overlap check shows a warning on the PR. The later PR waits for the first to merge, then merges `main` into its branch and re-runs checks.
- **Shared hot files** (`outputs/python-tutor/HANDOFF.md`, `research/roadmap-plan/packets/STATUS.md`, forum threads). Append a dated entry, never rewrite another agent's text. The integrator folds entries together.
- **Disagreement in review.** If author and reviewer still disagree after one round, label the PR `agent:jordan` and summarise both positions in a comment for the owner.
- **Something landed on `main` outside a PR.** Do not rewrite history. Open an issue describing it, and fix forward in a PR.
