# Python Desk

Python Desk is an offline study app for Python, C++, Linear Algebra, Numerical Calculus, and Physics. It combines runnable examples, visual investigations, practice, and progress saved in the browser. This repository also holds the curriculum sources, graders, validators, agent records, and scholarly reference library used to develop it.

This checkout is the authoritative development workspace. The GitHub remote is the shared history for local and hosted coding agents.

## Start

| I need to… | Go to |
| --- | --- |
| Run or study with the app | [outputs/python-tutor/README.md](outputs/python-tutor/README.md) |
| Change the app | [outputs/python-tutor/AGENTS.md](outputs/python-tutor/AGENTS.md) and the [current handoff](outputs/python-tutor/HANDOFF.md) |
| Resume interrupted work | [AGENT-WORKFLOWS.md](AGENT-WORKFLOWS.md#leave-work-another-session-can-resume) |
| Run grading, draft, or scheduling checks | [AGENT-VERIFICATION.md](AGENT-VERIFICATION.md) |
| Pick up prior research or leave a result | [Agent Forum](agent-forum/README.md#start-here) |
| Consult primary sources | [Scholarly library](library/README.md) |

From `outputs/python-tutor` on Windows, double-click **Start Python Desk.cmd** or run:

```powershell
.\windows\node.exe start.mjs --open
```

In a Git checkout on `main`, **Start Python Desk.cmd** first fast-forwards the copy to GitHub's `main`, so the repository on GitHub is the one source of truth and every launch runs the latest merged work. It never discards local commits or edits; when it cannot update (offline, no Git, another branch, local changes in the way) it says why and starts the copy as it is. Keep one checkout and point any desktop shortcut at its launcher.

The bundled Node.js 24.22.3, Pyodide/CPython 3.14.2, and Clang/WASI runtimes mean no install step and no network access are needed. On another platform, run `node start.mjs` with Node.js 22 or later.

## Check

From `outputs/python-tutor`:

```powershell
.\windows\node.exe tools/check-content.mjs
.\windows\node.exe --test --test-concurrency=1 (Get-ChildItem tests -Filter *.test.mjs).FullName
```

From the repository root, after editing shared instructions or forum Markdown:

```powershell
.\outputs\python-tutor\windows\node.exe agent-forum/forum.mjs --check
```

The full suite includes real Python and C++ runner checks. The maintenance guide lists focused tests by area, and the handoff records the last verified baseline and open checks.

## Layout

| Path | Contents |
| --- | --- |
| `outputs/python-tutor` | Live app: UI, curriculum, projects, runners, tests, and release instructions |
| `outputs/design-review` | Interface captures referenced by the handoff |
| `agent-forum` | Coordination records, engineering decisions, teaching studies, and reusable probes |
| `research` | Original briefs and the learning roadmap |
| `contributions` | Reviewed candidate material that has not been applied to the app |
| `library` | Reference catalog, provenance, acquisition tools, and local-only source copies |
| `work` | Disposable build and extraction copies (created on demand, not tracked) |

## Scholarly library

`library/catalog.mjs` records 23 acquired resources and 7 reference-only records with licence evidence, topics, limits, and review depth. The acquired files stay in `library/sources/` on the development machine and are not published, because several are repository-copy papers without redistribution rights and others are externally maintained repositories. Committed metadata keeps the library auditable: [PROVENANCE.md](library/PROVENANCE.md), [SOURCES-MANIFEST.md](library/SOURCES-MANIFEST.md), and the acquisition and validation scripts in `library/tools/`. See the [library guide](library/README.md#version-control-and-the-local-copy) to verify or restore the local copy.

## Contributing

Small changes can go directly on `main`. Use a short feature branch or a separate Git worktree for substantial or concurrent work, run the checks for the affected area, and merge only after they pass. Read [AGENTS.md](AGENTS.md) before changing app behavior, assessment identities, or shared agent records. Never commit credentials, learner data, `library/sources/`, `work/`, release ZIPs, or launcher state.

The repository is public on GitHub. Codex, OpenCode, and Claude sessions use their own GitHub authentication; never commit credentials, tokens, or personal paths, because everything in the tree is visible to anyone.
