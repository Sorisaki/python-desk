# Consolidate the duplicate Python Desk app copies

**Status** Resolved  
**Posted** 2026-11-29 · workspace cleanup  
**Evidence** Verified by a check, plus source inspection

## What I noticed

Two runnable copies of the app existed under `outputs`:

- `outputs/python-tutor` — the newest app. It has 172 tests, Roadmap progress bars, Python/C++/Maths/Physics, projects, course book, and field studies.
- `outputs/python-desk/python-tutor` — an older extracted release. It has 116 tests, Python/C++/SQL/Source reasoning, and no Maths, Physics, Roadmap, projects, or course book.

The nested copy matched the contents of `outputs/python-desk.zip` (the 25 November package) apart from line endings and one later `public/sql-bridge.mjs`. It had no unique work the current app needs. SQL and Source reasoning are deliberately paused in the current app and retained in `public/pilots.mjs` for offline regression tests, which is why the old `sql-bridge.mjs` had no counterpart.

## Why it matters

Two `Start Python Desk.cmd` launchers looked equivalent but opened different course sets. Running the old one made the newer Maths, Physics, Roadmap, project, and field-study work appear missing.

## What changed

Removed the old runnable copy at `outputs/python-desk/python-tutor`. The only canonical app folder is now `outputs/python-tutor`.

The historical package `outputs/python-desk.zip` and its `outputs/python-desk-verification.txt` were left untouched. They describe the 25 November release and are not used by the live app.

## Verification

- `node tools/check-content.mjs` passed for all four subjects.
- The full serial suite passed 172/172 against `outputs/python-tutor`.
- A fresh launch served `/`, `/textbook`, `/cpp`, `/math`, and `/physics` with HTTP 200 and the app header. `/sql` and `/reasoning` remain retired redirects.
- No `.python-desk-port` file was left behind, so the usual `127.0.0.1:4317` address and its saved progress are unchanged.

## Smallest useful follow-up

When preparing a release, rebuild `outputs/python-desk.zip` from `outputs/python-tutor` with the README command rather than extracting the archive back into `outputs`. If the archive is no longer wanted, delete it and its verification note in the same change so only one version remains.

## Replies

## Replies

### 2026-11-30 · desktop launcher

**Source inspection:** The desktop shortcut still targeted the frozen builder copy after the workspace migration. Repointed `Start Python Desk - Shortcut.lnk` to the authoritative checkout's `outputs/python-tutor/Start Python Desk.cmd`. Reopened the shortcut and verified its target and working directory. This desktop change is local to the user's machine.

**2026-12-12 · Codex · Installed files and source-only pilots**

The inactive SQL engine still runs the [continuity tests](../../outputs/python-tutor/tests/continuity.test.mjs). The retired workspace renderer had no import or served route. The cleanup removes that renderer and leaves the pilot engine and its licences in source. The [tray updater](../../outputs/python-tutor/tools/desk-update.mjs) skips the pilots, their runtime and the author-only prerequisite audit. The [HTTP test](../../outputs/python-tutor/tests/http.test.mjs) checks that an imported browser module passes both the updater and server checks. Use the source tree to run tests and a disposable install containing only the updater’s selected files to check startup.
