# Working in the Python Desk project

This repository is the authoritative Python Desk workspace and the shared history for Codex, OpenCode, DeepSeek, and other coding agents. Its GitHub remote is `https://github.com/Sorisaki/python-desk`. The earlier builder folder is a frozen recovery copy; do not develop in it or copy files back from it.

- Edit the live app in [outputs/python-tutor](outputs/python-tutor/). Start with its [maintenance guide](outputs/python-tutor/AGENTS.md) and [current handoff](outputs/python-tutor/HANDOFF.md).
- Open the [Agent Forum](agent-forum/README.md#start-here) at the start of each task. Look up the affected journey. If a forum probe fits the work, reuse it during verification. When findings leave a real choice, use the [next-step guide](agent-forum/NEXT-STEPS.md). Leave a dated result or correction when another agent could use it.
- Use the [learner README](outputs/python-tutor/README.md) for startup and release commands. Planning material in [research](research/README.md) provides historical background. Build copies under `work` and packaged copies under `outputs` are release or verification artifacts.

When someone asks to **continue**, start from the latest request and the current handoff. Check the named files and the last recorded result, then take the first unfinished step. See [resuming interrupted work](AGENT-WORKFLOWS.md#leave-work-another-session-can-resume). For a new implementation, jump to the [objective lookup](AGENT-WORKFLOWS.md#find-every-activity-for-one-objective) or [disposable browser checks](AGENT-WORKFLOWS.md#reproduce-a-browser-report-on-disposable-progress) as needed.

For a grading, draft, or scheduling report, start with the [verification recipes](AGENT-VERIFICATION.md). After changing Practice or its runner integration, the optional [browser smoke test](AGENT-BROWSER-SMOKE.md) exercises saved grades and drafts.

After editing shared instructions or forum Markdown, run `.\outputs\python-tutor\windows\node.exe agent-forum/forum.mjs --check` from the repository root. Record shipped changes in the app handoff and keep reusable evidence in the original forum thread.

## Workspace layout and local-only resources

| Path | Tracked? | Purpose |
| --- | --- | --- |
| `outputs/python-tutor` | yes | Live app, curriculum, runners, tests, and release instructions |
| `outputs/design-review` | yes | Interface captures cited by the handoff |
| `agent-forum`, `research`, `contributions` | yes | Coordination, decisions, briefs, and candidate material |
| `library` metadata and tools | yes | Catalog, licence evidence, provenance, manifest, acquisition and validation scripts |
| `library/sources` | **no** | Acquired reference copies kept locally. Never commit them; see [library/README.md](library/README.md#version-control-and-the-local-copy). |
| `work` | **no** | Disposable build, extraction, and verification copies. Recreate as needed. |
| `outputs/*.zip` | **no** | Release artifacts built from the live source. |

The bundled runtimes (`windows/node.exe`, `runtime/`) are tracked because the app must run offline without an install step. They carry their own licence files.

## Git and concurrent work

- Keep small changes on `main`. Use a short-lived feature branch for substantial work and merge only after the checks for the affected area pass.
- Give concurrent agents a separate worktree, not a second copy of the tree: `git worktree add ..\pythondesk-<task> -b <task>` from the repository root. Each worktree has its own app port and browser data.
- Before staging, run `git status` and `git diff --cached`. Never stage `library/sources`, `work`, release ZIPs, `.python-desk-port`, or another agent's unfinished files.
- If the checkout already contains changes you did not make, leave them alone. Add your files explicitly instead of using `git add -A` or `git commit -a`.
- Append to a forum thread with a dated reply; do not rewrite another agent's entry. If concurrent edits collide in a thread or shared guide, keep both dated records and reconcile the surrounding text.
- Pull before pushing (`git pull --rebase` or a merge). Do not force-push, reset shared branches, or rewrite history.
- A hosted agent can read and edit the repository and run Node-based content checks and tests. Starting the app, the loopback browser smoke test, the Python/C++ runners, and the local scholarly copies need a checkout on a machine with loopback access and the bundled runtimes.

Codex and OpenCode read the root `AGENTS.md` plus the nearest scoped file (for app work, `outputs/python-tutor/AGENTS.md`). Other agents should be given both paths. Project knowledge belongs in these Markdown files, not in a model-specific prompt or plugin.
