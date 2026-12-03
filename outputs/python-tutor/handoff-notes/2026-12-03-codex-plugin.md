# Codex plugin for Claude Code on the owner's PC (no issue; asked in the project thread)

- **Goal:** use OpenAI's `codex-plugin-cc` where it beats the dispatcher: read-only investigations, resumable follow-ups and design-challenge reviews on the PC.
- **In place:** `tools/codex-plugin.mjs` runs the plugin's companion with the bundled `windows\node.exe` and the Codex app's `codex.exe`, maps `--profile` to `--model`/`--effort`, and refuses `task --write` in the launcher checkout and the review gate. `findCodex` is now exported from `tools/codex-dispatch.mjs`. COLLABORATION.md has a "Codex plugin" section and a new limits row.
- **Evidence:** `node --test --test-concurrency=1 tests/companion-wrapper.test.mjs tests/codex-dispatch.test.mjs` 9/9 in the cloud. On the PC (after the owner installed plugin 1.0.6): `setup --json` ready, `review --base origin/main --profile review` 146 s with two P1 findings (now fixed), read-only `task --profile chore` 17 s, `task --write` in the launcher checkout refused.
- **Resume with:** on the PC, rerun `review --base origin/main --profile review` on this branch to confirm the guard fixes, then `stop -C <worktree>` and remove the worktree.
