# Mastery and exam mode (2026-12-09)

**Goal:** a per-course readiness signal that means "proven, not just read", and mixed exams, for all five courses. Replaces draft PR #108.

**In place:**
- `public/evidence.mjs`: one read-only evidence stream per course (Practice grades, Learn checkpoints, quiz results). Shared learner model: the spaced-review scheduler and the diagnosing tutor import it. Record fields are documented at the top of the file.
- `public/mastery.mjs`: `masteryReport`, `buildExam`, `scoreExam`, `examHistory`, `readiness`. Rules in `MASTERY`:
  - A skill is mastered when you have unaided first-try passes on 3 different checks (fewer if the skill has fewer), at least 80% of counted attempts passed, two passes at least 20 hours apart, and a transfer or application pass where one exists. Evidence counts for 120 days.
  - A skill drops to "fading" when spaced review's retrievability falls below 0.8.
  - A course is ready when every core skill is mastered and an exam scoring at least 80% was passed in the last 45 days. Each exam score carries a 90% Wilson interval.
- Exams (Jordan's decision, 2026-12-09): fresh items count as normal evidence. When those run out, items last seen at least 21 days ago, and never revealed, fill the paper. These cold retests count toward spacing and the pass rate, but not as a new item. Exams never use delayed checks, capstone items, or Maths items whose readiness gate is closed.
- `public/exam-ui.mjs`: `#exam` (readiness table, exam start, past exams) and `#exam/<seed>-<start>-<length>` (paper, then report). A Mastery and readiness panel sits at the top of Progress.
- Grades go through `recordGrade` with session `exam:<seed>-<start>`. Exam answers in progress, and the paper's item list, live in this tab's `sessionStorage`. There is no new localStorage key and no migration.

**Evidence:** `node --test tests/mastery.test.mjs` (13 pass). `browser-tests/exam.spec.mjs` (2 pass: a Physics paper with blanks, a Python answer run in Pyodide). The content checker passes.

**Resume with:**
- Wire `review` in `createExamUI` to `reviewState` from the spaced-review module once it lands. Until then, "fading" never shows.
- Call the tutor's `explainMisses` from the exam report's Missed items.
- The exam pools are small (non-delayed checks: Python 43, Physics 39, C++ 27, Maths 12, C 8). Parameterised item variants would end the reliance on cold retests.
