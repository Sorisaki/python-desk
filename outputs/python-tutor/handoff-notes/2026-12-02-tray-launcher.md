# Windows tray launcher and automatic releases · 2026-12-02

**Goal.** One double-click launches Python Desk and always runs the current version, with no Git, console window or hand-made release tags. Requested by the owner in the project thread (no issue).

**In place.** `PythonDesk.exe` ([launcher/PythonDesk.cs](../launcher/PythonDesk.cs)) installs to `%LOCALAPPDATA%\PythonDesk`, adds Start menu and desktop shortcuts, and runs from the tray (Open, Quit). [tools/desk-update.mjs](../tools/desk-update.mjs) updates `app/` to the latest GitHub release by Git blob hash, downloads only changed files, and rebuilds the launcher locally with Windows' own `csc.exe` when its source changes. `release.yml` tags the next patch version and publishes the ZIP and exe after every green Checks run on `main`, skipping runs older than the last release. `Start Python Desk.cmd` stays as the checkout and ZIP fallback.

**Evidence.** `tests/desk-update.test.mjs` runs against a fake GitHub: latest release over newer unreleased commits, only changed files, deleted files removed, app stopped before swapping, tampered download rejected, offline usable, failed launcher build retried. Its two Windows-only cases (replacing a running `node.exe`, building with `csc.exe`) run in the Windows CI job. Codex review found three issues, all fixed.

**Resume with.** After merge, Actions → "Windows release" should publish `v0.1.0` with `PythonDesk.exe`. Running it on the owner's PC should install, open http://127.0.0.1:4317 and show the tray icon. Not yet verified on the PC.
