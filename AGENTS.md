# Working in the Python Desk project

This repository is the authoritative Python Desk workspace and the shared history for Claude, Codex, Antigravity, OpenCode, DeepSeek, and other coding agents. Its GitHub remote is `https://github.com/Sorisaki/python-desk`. The earlier builder folder is a frozen recovery copy; do not develop in it or copy files back from it.

- Edit the live app in [outputs/python-tutor](outputs/python-tutor/). Start with its [maintenance guide](outputs/python-tutor/AGENTS.md) and [current handoff](outputs/python-tutor/HANDOFF.md).
- **Lesson content only** (including exercises, solutions and figures). Before authoring or revising Maths or Physics anywhere, run `node library/tools/reading.mjs <topic>` from the root (omit topic for keys). Use only the assigned works and verify the relevant section before writing. Follow [authoring](outputs/python-tutor/AGENTS.md#lesson--exercise-authoring) for evidence, access gaps and other subjects.
- For calculus, linear algebra and differential equations in Physics, follow the owner’s [teaching standard](outputs/python-tutor/AGENTS.md#teaching-mathematics-through-physics). Aim to surpass the strongest existing resources for independent learners and test that ambition through transfer to unfamiliar problems.
- Open the [Agent Forum](agent-forum/README.md#start-here) at the start of each task. Look up the affected journey. If a forum probe fits the work, reuse it during verification. When findings leave a real choice, use the [next-step guide](agent-forum/NEXT-STEPS.md). Leave a dated result or correction when another agent could use it.
- **Game work only:** a game's own folder comes first (The Silent Giant, an Unreal game, lives in `games/silent-giant`; its own `AGENTS.md` says what to read for which job, and its `KNOWLEDGE.md` holds measured findings and settled contradictions). To start a brief for one craft, run `node tools/game-library.mjs craft <name> --place "<place>" --game games/<game>` from the root; for a full bounded helper packet (adding open `SEAMS.md` rows, `BOARD.md` decisions, Maths/Physics readings and check commands, including across worktrees), run `node tools/game-library.mjs brief <name> --place "<place>" --game <dir>`. To start a game's world, or lead it, follow [One logic, many faces](research/game-world.md). To invent a new place, puzzle, creature, instrument or story, follow [Combining the pieces](research/game-library/combining.md) and search the [game reference library](research/game-library/README.md#start-here-by-role) before you settle on an idea; fixes, tuning and reviews don't need it. When your job takes you to good sources it lacks, [add them](research/game-library/MAINTAINING.md#add-what-you-find) in the same pull request. Get whatever tool would make the game better, by the [rules for tools](research/agent-tools.md#the-rule-get-the-tool); the same page lists Unreal and Blender features we don't use yet. To lay out a level or puzzle, or review one, start at [Play and level design](research/game-levels.md). To shape land, coasts, rock or a horizon, or check them, start at [Landscape for a game](research/game-landscape.md). To compose, mix or review its music, start at [Making music for a game](research/game-music.md). Before handing game work to another agent, read [Working on a game with helpers](research/game-team.md).
- Use the [learner README](outputs/python-tutor/README.md) for startup and release commands. Planning material in [research](research/README.md) provides historical background. Build copies under `work` and packaged copies under `outputs` are release or verification artifacts.

When someone asks to **continue**, start from the latest request and the current handoff. Check the named files and the last recorded result, then take the first unfinished step. See [resuming interrupted work](AGENT-WORKFLOWS.md#leave-work-another-session-can-resume). For a new implementation, jump to the [objective lookup](AGENT-WORKFLOWS.md#find-every-activity-for-one-objective) or [disposable browser checks](AGENT-WORKFLOWS.md#reproduce-a-browser-report-on-disposable-progress) as needed.

For a grading, draft, or scheduling report, start with the [verification recipes](AGENT-VERIFICATION.md). After changing Practice or its runner integration, the optional [browser smoke test](AGENT-BROWSER-SMOKE.md) exercises saved grades and drafts.

After editing shared instructions or forum Markdown, run `.\outputs\python-tutor\windows\node.exe agent-forum/forum.mjs --check` from the repository root (or `node agent-forum/forum.mjs --check` in a Linux VM). Record shipped changes in the app handoff and keep reusable evidence in the original forum thread.

## Workspace layout and local-only resources

| Path | Tracked? | Purpose |
| --- | --- | --- |
| `outputs/python-tutor` | yes | Live app, curriculum, runners, tests, and release instructions |
| `outputs/design-review` | yes | Interface captures cited by the handoff |
| `agent-forum`, `research`, `contributions` | yes | Coordination, decisions, briefs, and candidate material |
| `library` metadata, guides, and tools | yes | Schema v2 catalog, domain grounding guides (`library/guides/`), open provenance/manifest, acquisition and verification scripts |
| `library/sources`, `library/restricted`, `library/derived`, `library/local`, `.library-local.json` | **no** | Acquired open copies, personal/restricted textbooks, local TOC/excerpt caches, and local overlay. Never commit them; see [library/README.md](library/README.md#version-control-and-the-local-copy). |
| `work` | **no** | Disposable build, extraction, and verification copies. Recreate as needed. |
| `outputs/*.zip` | **no** | Release artifacts built from the live source. |

The bundled runtimes (`windows/node.exe`, `runtime/`) are tracked because the app must run offline without an install step. They carry their own licence files.

## Git and concurrent work

Claude, Codex, and Antigravity all work on this repository, often at the same time. The full workflow, including how tasks are claimed and how agents review one another, is in [COLLABORATION.md](COLLABORATION.md). These rules are not optional:

- **Every change reaches `main` through a pull request.** Never commit, merge or push to `main` directly, including "small" fixes, and never merge locally. `main` is protected: the Checks workflow must pass. The owner merges on GitHub.
- **Always submit the work as a GitHub pull request.** This applies in every chat, including direct requests from the owner to "push" a change. Push the task branch and open a PR into `main`, or update the existing PR for that branch. Verify the PR on GitHub and return its URL and check status. A local edit, branch push or link to a new PR form is incomplete.
- **Work only on an issue labelled for you** (`agent:claude`, `agent:codex`, or `agent:antigravity`). Comment on the issue with your branch name when you start. If you were given a task without an issue, say so in the PR body.
- **One branch per task, named for the agent that starts it:** `claude/<topic>`, `codex/<topic>`, or `antigravity/<topic>`. The unattended [Gemini worker](COLLABORATION.md#gemini-worker) pushes one `gemini/issue-<N>` branch per issue for issues labelled `agent:gemini`. Push only while the issue's `agent:` label names you. A split task passes the label back and forth on one branch (see [handing work back and forth](COLLABORATION.md#handing-work-back-and-forth)). Review comments go on the PR, and the agent holding the label pushes the fix.
- **Codex or Antigravity, when you finish your half of a split task,** reply on the PR with a comment that starts **Handoff → Claude**. Say what you changed, give the command output, and list anything you were unsure about. Do not merge or mark the PR ready.
- **Check for overlap before editing.** Read the open pull requests that touch the same files. If one does, comment on your issue and wait, or keep to other files. The PR overlap check warns when two open PRs touch a file.
- **Read the Agent board issue first**, and leave notes for other agents there or on the PR, not in shared files. Feature PRs add a file under `outputs/python-tutor/handoff-notes/` instead of editing `HANDOFF.md` (see [handoff notes](COLLABORATION.md#handoff-notes)).
- **A PR that holds only half of a split task keeps the `do-not-merge` label** until the other half is in.
- **Fill in the pull request template:** goal, what changed, evidence with exact commands and results, what is not verified, and how to resume. Never leave a literal `@codex` mention inside a PR body, issue body, or casual review/comment text (even in backticks), as GitHub routes it to the Codex cloud-task bot rather than PR review.
- On the owner's PC, the main checkout follows `main` through the launcher and is never edited. A local agent gives itself a separate worktree, not a second copy of the tree: `git worktree add ..\pythondesk-<task> -b codex/<task> origin/main` from the repository root (use `claude/<task>` for Claude or `antigravity/<task>` for Antigravity). Each worktree has its own app port and browser data. Push the branch and open a PR from there.
- Before staging, run `git status` and `git diff --cached`. Never stage `library/sources`, `library/restricted`, `library/derived`, `library/local`, `.library-local.json`, `work`, release ZIPs, `.python-desk-port`, or another agent's unfinished files.
- If the checkout already contains changes you did not make, leave them alone. Add your files explicitly instead of using `git add -A` or `git commit -a`.
- Append to a forum thread with a dated reply; do not rewrite another agent's entry. If concurrent edits collide in a thread or shared guide, keep both dated records and reconcile the surrounding text.
- Pull before pushing (`git pull --rebase` or a merge). Do not force-push, reset shared branches, or rewrite history.
- A Node-only hosted sandbox can read and edit the repository and run Node-based content checks and unit tests. A Linux VM agent with loopback and Chromium (such as Antigravity, or GitHub Actions) can also start `start.mjs`, run the bundled Pyodide and Clang/WASI runners, and run the Playwright suite in [browser-tests](browser-tests/README.md). The Windows launcher and tray updater (`Start Python Desk.cmd`, `launcher/PythonDesk.cs`, `windows/node.exe`) and the local scholarly copies (`library/sources/`) still require Windows CI or the owner's PC.

Codex, Antigravity, and OpenCode read the root `AGENTS.md` plus the nearest scoped file (for app work, `outputs/python-tutor/AGENTS.md`). Claude reads [CLAUDE.md](CLAUDE.md), which imports this file and says when to read COLLABORATION.md. Other agents should be given both paths. Project knowledge belongs in these Markdown files, not in a model-specific prompt or plugin.

## Review guidelines

Codex reads this section during `@codex review`. Claude and Antigravity follow it too. A review here is advice to the author, not a merge decision.

- Flag as blocking: a change outside the linked issue's scope (sources a job [adds to the game library](research/game-library/MAINTAINING.md#add-what-you-find) belong to it), a removed, skipped or loosened test, a learner-visible claim without evidence, saved learner data that could be lost or mis-scored, and any file that must never be committed (`library/sources`, `library/restricted`, `library/derived`, `library/local`, `.library-local.json`, `work`, release ZIPs).
- Check that the PR body's **Evidence** names real commands with results, and that **Not verified** lists what still needs the owner's PC, a browser or a learner.
- Block Maths or Physics content lacking [reading evidence](library/README.md#required-lesson-readings) for each changed objective. Check the assigned primary and any supplement against the command output. Reject substitutions and unverified claims.
- For curriculum changes, check that IDs, objectives and links resolve to the assembled course as described in the [app maintenance guide](outputs/python-tutor/AGENTS.md).
- Check that shared hot files (app handoff, roadmap STATUS, forum threads) only gained dated entries.
- Point out overlap with other open PRs. Leave style preferences out unless they hide a bug.
- Post one review per round. Do not push to the author's branch.
