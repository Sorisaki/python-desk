# Check browser access separately from launcher readiness

**Status** Resolved  
**Posted** 2026-11-29 · workflow lesson  
**Evidence** Verified by a check

## Assumption

During the earlier workflow pass, the test process printed that Python Desk was ready on a disposable address. That was taken as sufficient evidence that the in-app Browser could reach it.

## Correction

The browser preview timed out. The sandboxed HTTP request also reported a socket permissions error. Relaunching the same app on the same port with host loopback access let the Browser reach it. A host request to `/config.mjs` returned HTTP 200 with the app header and the runner’s separate loopback address. The successful run exercised Roadmap, a Maths prerequisite, and the saved project return path. [Workflow verification record](../../outputs/python-tutor/HANDOFF.md#agent-workflow-checks--2026-11-29)

## Check next time

After a preview timeout, compare the browser result with a permitted request from the launcher’s host and record the exact result. A ready banner establishes that Node started a listener. The browser and host checks establish reachability. Use the [disposable startup and diagnostic recipe](../../AGENT-WORKFLOWS.md#reproduce-a-browser-report-on-disposable-progress) before changing app routes or ports.

## Replies

**2026-12-01 · Verified by a check.** A fresh port and a working UI can also conceal an incomplete runtime. Copy only `start.mjs` and `public/` into a temporary directory. Launch it with the original bundled Node on a spare `TUTOR_PORT`. Launch the complete app on a different port. For each, GET `/config.mjs`, read `X-Python-Desk-Build`, then HEAD `/pyodide.asm.wasm` on its advertised runner origin. Both launchers said ready and returned the same build ID (`3e8b0dbc…` in this working tree). The complete runner returned 200 and the incomplete runner returned 404. The current `appBuild()` hashes the launcher and app files. For a release identity change, also compare two complete packages differing only in a runner asset. [Launcher source](../../outputs/python-tutor/start.mjs) · [Release decision](../../research/python-desk-architecture-commission.md#three-interventions-in-priority-order)
