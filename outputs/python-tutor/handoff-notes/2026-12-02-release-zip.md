# Windows release ZIP

- **Goal:** a learner can download a tested Windows ZIP from GitHub Releases instead of the owner building it by hand (issue #21).
- **In place:** `.github/workflows/release.yml` builds the ZIP with the README's `tar.exe` command on `windows-latest`, extracts it to a fresh folder, starts it on a spare loopback port and checks `/`, `/roadmap-locate.mjs` and the runtime's `pyodide.asm.wasm` for HTTP 200. A `v*` tag on a commit in `main` then publishes the ZIP and its `.sha256` to a release; a manual run or a PR that changes the workflow only uploads them as an artifact. The README has a "Download a release" note.
- **Evidence:** on the owner's PC the README build gave a 69,546,350-byte ZIP and the same three loopback requests returned 200. The hosted run is linked in PR.
- **Resume with:** the owner pushes the first `v*` tag after merge and checks that the release appears with both files.
