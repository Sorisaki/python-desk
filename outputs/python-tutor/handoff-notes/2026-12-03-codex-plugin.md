# Codex plugin for Claude Code on the owner's PC (no issue; asked in the project thread)

- **Goal:** use OpenAI's `codex-plugin-cc` where it beats the dispatcher: read-only investigations, resumable follow-ups and design-challenge reviews on the PC.
- **In place:** `tools/codex-plugin.mjs` runs the plugin's companion with the bundled `windows\node.exe` and the Codex app's `codex.exe`, maps `--profile` to `--model`/`--effort`, and refuses `task --write` in the launcher checkout and the review gate. `findCodex` is now exported from `tools/codex-dispatch.mjs`. COLLABORATION.md has a "Codex plugin" section and a new limits row.
- **Evidence:** `node --test --test-concurrency=1 tests/companion-wrapper.test.mjs tests/codex-dispatch.test.mjs` 9/9 in the cloud. The PC smoke test stopped at the install: the Remote Control session's auto mode refused `claude plugin install` and running Codex.
- **Resume with:** after the owner installs the plugin, run `<repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs setup --json` in a worktree, then a `review --wait --base origin/main --profile review`, and record seconds and tokens in COLLABORATION.md "When splitting pays".
