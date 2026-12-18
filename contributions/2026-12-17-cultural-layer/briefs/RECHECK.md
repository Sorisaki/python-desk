# Cultural layer, stage 4: the second check

Every story has been fact-checked once and then corrected. **Your job is to confirm that the corrections are right and that nothing wrong is left.** Learners will read these stories as true. You do not rewrite prose and you do not edit any draft. You report.

Run every command from the repository root. Node is `outputs/python-tutor/windows/node.exe`.

For each slice you are given:

1. Print the current text: `outputs/python-tutor/windows/node.exe work/cultural/render.mjs <SLICE>`. Judge this text only. Older copies in `work/cultural/out/` are out of date.
2. Print the first check's findings: `outputs/python-tutor/windows/node.exe work/cultural/fcshow.mjs <SLICE>`. For each finding, decide whether the current text is now right. `TEXT:` in that output is the OLD wording.
3. Read every story from start to finish once more, in full, and look for:
   - **Wrong physics or mathematics.** Recompute every number, including the bench. Check signs, units, directions and the notation.
   - **Self-contradiction.** A story whose body, dek, bench, contested note, caption or title disagree with each other, or with another story in your slices.
   - **Assertions the claims do not support.** The claims, urls and snippets are in `work/cultural/drafts/<SLICE>.json`. Open the saved page when in doubt: `outputs/python-tutor/windows/node.exe work/cultural/fetch.mjs "<url>" --grep "word"`.
   - **Facts you know to be wrong**, even when a cited page agrees with the story. Give your evidence, with a second source where you can find one.
   - **Damage from editing.** Broken sentences, a pronoun that no longer refers to anything, a doubled word, a reference to something that has been cut.

Do not report matters of taste, requests for more detail, missing primary sources, or image-rights wording. A claim note that says "the page says X; the correct date is Y" is deliberate.

Write one file, `work/cultural/checks2/<GROUP>.json` (the group name is in your task). Write no other file except scratch files in `work/cultural/tmp/<GROUP>/`. Do not use the shared preview browser.

```json
{
 "group": "G1",
 "stories": [
  { "id": "R1-01", "verdict": "ok | fix",
    "issues": [ { "severity": "error | warn", "field": "body[2]", "text": "exact current words", "problem": "what is wrong", "evidence": "url and snippet, or the calculation", "fix": "the correct fact" } ] }
 ],
 "summary": "counts and anything the editor should know"
}
```

Every story in your slices gets an entry. Use `ok` with an empty `issues` list when nothing is wrong. Use `fix` only for something a learner would be misled by. Validate the JSON by parsing it before you finish. Your final message should be short: counts, and each `fix` in one line.
