# G12 · Shared course-order reading query

- **Goal:** one exported `readCourseView(descriptor, storage)` in `public/roadmap.mjs` computes a course's `nextHref` and `resumeHref`, and Roadmap's `courseView` delegates to it with no visible change (packet [G12](../../../research/roadmap-plan/packets/G12.md), issue #20).
- **In place:** `readCourseView` holds the old `courseView` body unchanged. `courseView` keeps the descriptor lookup, missing-ID handling and per-render cache. Three G12 tests in `tests/roadmap.test.mjs` cover a fresh start, a pending draft, a wrong attempt with saved position, a finished sequence, zero storage writes, and both Maths strands.
- **Evidence:** `node tools/check-content.mjs` passed for 4 subjects; `node --test --test-concurrency=1 tests/*.test.mjs` gave 240 pass, 0 fail on the owner's PC, outside the Codex sandbox.
- **Resume with:** I24 can now read the shared query. No UI or scheduler change was made.
