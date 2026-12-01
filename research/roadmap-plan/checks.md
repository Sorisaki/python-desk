# Reproduce the baseline

**Verified · 1 December 2026.** Use PowerShell in this repository. Paths for commands are significant. Bundled Node reported `v24.22.3`. The editable app is served straight from source. No project-wide linter, package-manager build or dev-server wrapper was found among tracked files. The Clang runtime’s package metadata belongs to the bundled compiler. Do not install a tool to fill that gap.

From the repository root:

```powershell
.\outputs\python-tutor\windows\node.exe agent-forum/forum.mjs --check
.\outputs\python-tutor\windows\node.exe library/tools/verify-library.mjs
Set-Location outputs/python-tutor
```

**Verified.** “Forum threads and local documentation links passed.” The scholarly validator reported “49 acquired, 10 reference only, 527.7 MB in 22656 distinct files” and “OK” with this local collection. It is not a dependency of the app.

From the app folder:

```powershell
.\windows\node.exe tools/check-content.mjs
.\windows\node.exe --test tests/projects.test.mjs tests/roadmap.test.mjs
.\windows\node.exe --test --test-concurrency=1 tests/content.test.mjs tests/roadmap.test.mjs tests/math.test.mjs tests/continuity.test.mjs tests/http.test.mjs
.\windows\node.exe --test --test-concurrency=1 tests/*.test.mjs
```

**Verified.** Content reported “Content checks passed for 4 subjects.” Focused projects/roadmap passed 9/9. The five-file run passed 23/23 with host loopback. Sandbox-only run of those five files gave 22/23, with `connect EACCES 127.0.0.1:45318`. The initial full sandbox run reported 181 tests, 177 passed, 3 failed, 1 cancelled (HTTP/launcher). See [run ledger](evidence/results.md) for the host rerun. Future acceptance means exit 0, no failures, skips, cancellations or TODOs, and at least the baseline’s existing test cases. Additional genuine test cases may increase counts.

```powershell
$env:TUTOR_PORT = Get-Random -Minimum 51000 -Maximum 60000
.\windows\node.exe start.mjs
```

**Verified.** Explicit port avoids writing the normal port preference. Browser reached `Python Desk is ready at http://127.0.0.1:52976` on host loopback. The sandbox launch printed ready but Browser timed out. **Inferred procedure.** Use the exact printed address, a fresh disposable browser profile and an unused port for any synthetic input. Stop on “already running”, prior evidence, an unverified profile or cross-origin mismatch. Close the disposable launcher after testing. Do not export, inspect or clear a real learner history. Keep each browser return test on its original origin. Use only existing app APIs in isolated fixtures, never modify production data to make a test pass.

**Verified.** Windows packaging is documented in the learner README as `tar.exe -a -cf outputs/python-desk.zip --exclude=.python-desk-port -C outputs python-tutor` from root. **Unknown.** Packaging/clean extraction for this tree; excluded from planning-only verification.
