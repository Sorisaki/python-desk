# Verification ledger · 2026-12-01

**Verified working-tree results** for the exact commands in [checks](../checks.md) with bundled Node 24.22.3 and the original [fingerprint](checkout.md).

| Command / environment | Literal result or observed state |
|---|---|
| Content, app folder | `Content checks passed for 4 subjects.` Exit 0. |
| Projects + Roadmap, app folder | `tests 9`, `pass 9`, `fail 0`, `skipped 0`. Exit 0. |
| Five-file serial group, sandbox | `tests 23`, `pass 22`, `fail 1`; HTTP fetch failed with `connect EACCES 127.0.0.1:45318`. |
| Same group, host loopback | `tests 23`, `pass 23`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`. Exit 0. |
| Full serial suite, sandbox | `tests 181`, `pass 177`, `fail 3`, `cancelled 1`. HTTP/launcher access failures and a launcher timeout. |
| Full serial suite, host loopback | `tests 181`, `pass 181`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`, `duration_ms 286847.1564`. Exit 0. |
| Forum checker, root | `Forum threads and local documentation links passed.` Exit 0. |
| Library validator, root | `49 acquired, 10 reference only, 527.7 MB in 22656 distinct files`; `OK`. Exit 0. |
| Browser | Opened all five course detail routes from SVG anchors. Kernel pathway showed 8 of 17. Search for “Algorithms and the cost of work” returned 7 results; ArrowDown/Enter reached and focused the unit summary. Matched captures and camera observations are in the visual rubric. |
| In-memory checks | Zero isolated current nodes, zero same-track skill cycles, zero chapters with nonunique ownership. Filters (all, kernel/planned, modeling/planned) = 17, 7, 0. Both Maths descriptors share the course object and lead to their own units. |

**Verified limits.** No app changes were made for these checks. The resumed pass reused unchanged baseline measurements. Historical sequence-completion and correct-retry observations belong to the Forum/handoff. **Unknown.** Native speech, physical touch, native 200% zoom, low-end browser frame timing, clean release ZIP and learner outcomes. Future packet tests, benchmark as a standalone tool and post-implementation screenshots have not run.
