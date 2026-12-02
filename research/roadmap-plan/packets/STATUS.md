# Packet status

**Verified · 2026-12-01.** Audit base `b219963fe06314b9d5a6909e3353bf3d4fb7acb1`. This session delivered planning documents. None of these implementation packets was executed.

**Verified · execution SHA · 2026-12-02.** Owner decision H0: packets build on `main` at `61794855043ee82a0bd51eaf3f15c78e861c39fb`. It contains the audit base `b219963`, all 26 audit-time working files (committed in `fecf4ec`; 14 byte-identical to [checkout](../evidence/checkout.md), 12 edited by later commits), the Discrete Mathematics strand and the course-hub foundation. Checks on Node 22: 195/195 app tests passed at `db27570`; content and Forum checks passed at both `db27570` and this SHA, which adds only four documentation lines. Accepted difference from the audit: executors re-baseline against this revision, not the audit working tree. The global hold is lifted: Wave 0 packets R01–R07 may be dispatched in the dependency order below. Packet states below track implementation.

**Inferred one-line update rule.** Integrator updates exactly one row per transition to `not started`, `in progress`, `done` or `blocked`, adding date, owning worktree/commit and report link or blocker; mark done only after review and checks on the integrated revision.

| Packet | Wave | State | Latest note |
|---|---:|---|---|
| [R01](./R01.md) | 0 | done | 2026-12-02 · `9c1be27`, merged in [PR #9](https://github.com/Sorisaki/python-desk/pull/9). 211/211 tests, content and Forum checks passed on Node 22 |
| [R04](./R04.md) | 0 | done | 2026-12-02 · `d042465`, merged in [PR #9](https://github.com/Sorisaki/python-desk/pull/9) |
| [R02](./R02.md) | 0 | done | 2026-12-02 · `586775a`, merged in [PR #9](https://github.com/Sorisaki/python-desk/pull/9) |
| [R03](./R03.md) | 0 | done | 2026-12-02 · `85e6cd8`, merged in [PR #9](https://github.com/Sorisaki/python-desk/pull/9) |
| [R05](./R05.md) | 0 | not started | Owner-reviewed baseline. Needs Browser on the owner's PC |
| [R06](./R06.md) | 0 | done | 2026-12-02 · `5005edd`, merged in [PR #9](https://github.com/Sorisaki/python-desk/pull/9) |
| [R07](./R07.md) | 0 | in progress | 2026-12-02 · `592888f`: guard paragraph with plan and benchmark links. Blocked on R05 for the parity recipe link |
| [V11](./V11.md) | 1 | not started | R04, R05 |
| [V12](./V12.md) | 1 | not started | R05 |
| [G11](./G11.md) | 1 | in progress | 2026-12-01 · Merged into `main` with the Discrete Mathematics strand: the unit locator, search consumer and ambiguity fixtures cover all three Maths strands. Reuse them before scheduling more G11 work. The earlier packet's prerequisite/benchmark review remains separate. [Current handoff](../opus-visual-handoff.md) |
| [G12](./G12.md) | 1 | in review | 2026-12-02 · `aabcc2d` in [PR #37](https://github.com/Sorisaki/python-desk/pull/37): `readCourseView(descriptor, storage)` exported from `roadmap.mjs`, and `courseView` delegates to it. Spec tests by Claude, extraction by Codex (`packet` profile). 240/240 tests, content and Forum checks passed. Depends on R01, R02, R03 (done) |
| [I21](./I21.md) | 2 | not started | G11, R05 |
| [I22](./I22.md) | 2 | not started | G11, R05 |
| [I23](./I23.md) | 2 | not started | G11, R05; serialize after I22 |
| [I24](./I24.md) | 2 | not started | G12, R05; serialize after I23 |
