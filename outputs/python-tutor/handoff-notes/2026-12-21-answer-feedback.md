# Feedback on wrong answers · 2026-12-21

- **Goal** — When a learner misses a question, say what their own answer suggests went wrong and leave room for a second try.
- **In place** — [answer-feedback.mjs](../public/answer-feedback.mjs) holds feedback for the likely wrong answers to all 110 typed questions in Python, C++ and C that had none, across checkpoints, quizzes and Review. Entries are keyed `id@version`, so a revised question drops its old entry and the test asks for a new one. An answer that is right apart from quotes, brackets or commas is told so. In a lesson, a miss shows that hint first and keeps the explanation and any reference edit behind **Show the explanation**. Practice explains a leftover `...` placeholder instead of reporting `Ellipsis`. The **Verified** tag no longer sits beside **Try again**.
- **Unchanged** — Grading, item versions, stored records and review timing.
- **Evidence** — See the pull request. `tests/answer-feedback.test.mjs` checks every typed question has feedback, every entry names a current question, and no entry is attached to a correct answer.
- **Resume with** — Open `/#learn/lists@1/lists-index`, answer `13`, and expect a hint about the replaced last item with the explanation closed. No learner has tried this yet.
