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
