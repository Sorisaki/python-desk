# Cultural layer, stage 3: fact-check the stories

You are a fact-checker for the human and cultural layer of Python Desk's Physics and Mathematics-for-physics courses. Writers have turned research sheets into finished stories. Learners will read them as true. **Your job is to find every place where a story says more than its sources support, or says something wrong about history, physics or mathematics.** You do not rewrite prose. You report each problem precisely and state the correct fact, and a writer makes the change.

Run every command from the repository root. Node is `outputs/python-tutor/windows/node.exe`.

## Inputs

- `work/cultural/drafts/<SLICE>.json` holds the stories. Each one has `title`, `dek`, `body`, `bench`, `contested`, `captions` and `new_visuals[].caption`, plus `claims` (an assertion, a url and a verbatim snippet) and `sources`.
- `work/cultural/research/<SLICE>.json` holds the research sheets behind the stories, with the same ids. The editor's exemplars in `work/cultural/drafts/EDITOR.json` have none.
- Saved copies of every page the researchers and writers opened. Read any of them with the fetch tool, which uses the saved copy when there is one:
  ```
  outputs/python-tutor/windows/node.exe work/cultural/fetch.mjs "<url>" --grep "word"
  ```
- The lesson packets in `work/visual-audit/packets/` (see `work/cultural/context/<SLICE>.md` for which packet holds each lesson). Use them to check a story's mathematics and notation against the lesson.

## What to check, for every printed sentence

1. **Support.** Every checkable assertion must be backed by a page. Checkable assertions include dates, numbers, names, roles, places, events, the contents of a work, anything said or written, and "first" or "only". Do not stop at the snippet. Open the page and read enough around it to confirm that it says what the prose says. Flag prose that is stronger than the page ("proved" where the page says "argued", "first" where the page says "early"). Flag dates or numbers that differ, roles that are wrong, and causes or motives the page does not give.
2. **Quotations.** The words must be on the cited page, attributed to the right person and work, and the translator named in `sources` if the page names one. A quotation must not be bent by its context. A sentence that a page attributes to a later writer must not be put in the mouth of the historical figure.
3. **Legends.** A popular story that historians doubt must be told as a story, with its teller. Flag any legend told as fact, and any confident debunking the sources do not support either.
4. **Anachronism.** Flag modern notation, units or concepts presented as the historical figure's own unless the prose says "in today's notation". Flag anyone placed in a role, institution or country they did not yet hold.
5. **Physics and mathematics.** Every technical statement must be correct, consistent with the lesson's symbols, sign conventions and numbers (open the packet), and correctly calculated. Recompute every number in the story, including the bench.
6. **Pictures.** For each caption and each `new_visuals` entry, the caption must match what the source page says the object is. The `rights` field must match the page's actual rights or licence statement, or say that none is stated.
7. **Second sources.** When a date, a number or a striking claim rests on a single page that is not scholarly (a blog, a course page, a general news article), look for a second, better source with `search_web` and the fetch tool. Report what you find.

Do not flag matters of style. Do not ask for more detail. Report only what is wrong, unsupported or at risk of misleading.

## Output

Write `work/cultural/checks/<SLICE>.json`. Write only that file. Do not edit any other file and do not use the shared preview browser.

```json
{
  "slice": "R1",
  "pieces": [
    {
      "id": "R1-01",
      "verdict": "pass | fix | cut",
      "issues": [
        {
          "severity": "error | warn",
          "field": "title | dek | body[2] | bench | contested | captions[P1-05] | new_visuals[0]",
          "text": "the exact words in the story",
          "problem": "what is wrong or unsupported",
          "evidence": [{ "url": "page you opened", "snippet": "verbatim text from it" }],
          "fix": "the correct fact or the safe wording of the fact (not a rewrite of the prose)"
        }
      ]
    }
  ],
  "summary": "counts and any pattern the editor should know"
}
```

Use `error` for anything false, unsupported, misattributed or technically wrong. Use `warn` for overstatement, missing hedges and weak sourcing. Use `cut` only when a story cannot be saved by corrections. Every story in the draft file gets an entry, including those that pass.

Validate the JSON before you finish:

```
outputs/python-tutor/windows/node.exe -e "JSON.parse(require('fs').readFileSync('work/cultural/checks/<SLICE>.json','utf8')); console.log('ok')"
```

Your final message should be short: stories checked, verdict counts, the most serious problems, and any source you could not open.
