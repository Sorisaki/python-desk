# Cultural layer, stage 2: write the stories

You are one of several writers adding the human and cultural layer to Python Desk's Physics and Mathematics-for-physics courses. Research agents have already chosen the stories for each lesson and built fact sheets from pages they opened. Your job is to turn your slice's fact sheets into finished prose of the highest standard. You also write the captions that tie each story to the visual spots catalogued beside it.

Run every command from the repository root. Node is `outputs/python-tutor/windows/node.exe`.

## Read first, in this order

1. `work/cultural/STYLE.md`, the standard. Read it twice.
2. `work/cultural/EXEMPLAR.md`, which holds pieces written by the editor, the bar to meet. Do not imitate their topics or their openings. Match their accuracy, precision and life.
3. `work/cultural/research/<SLICE>.json`, your fact sheets. Each story has an `angle` (its controlling idea), an `arc`, `facts` with urls and supporting snippets, `quotes`, `legend` or `contested` notes, `pairs_with` visual spots and `new_visuals`.
4. `work/cultural/context/<SLICE>.md`, which holds each lesson's existing history strip and margin notes in full, and its catalogued visual spots. **Never repeat a sentence of the existing text**, and never reuse an existing title.
5. The lesson packet in `work/visual-audit/packets/` for every lesson you write about. At least read the section each story anchors to and the paragraphs around it. The story has to land on what that lesson teaches, in its symbols and numbers.

## Hard rules

- **Write only your draft file**, `work/cultural/drafts/<SLICE>.json`. Do not edit any other file and do not run git commands that change state.
- **No unsupported facts.** Every checkable assertion in your prose must appear in your piece's `claims`, with a url and a short snippet copied verbatim from that page. Checkable assertions include dates, numbers, names, roles, places, events, the contents of a work and anything said or written. Most come straight from the research facts. If you need a detail the sheet lacks, open a page with the fetch tool and record it the same way:
  ```
  outputs/python-tutor/windows/node.exe work/cultural/fetch.mjs "<url>" --grep "word"
  ```
  Cite the `FINAL:` url it prints. Never take a fact from memory or a search summary. If a detail cannot be confirmed, leave it out.
- **Quotations come only from pages you or the researcher opened**, copied exactly. The checker looks for every quoted passage of five or more words on the cited pages.
- **Original phrasing.** Do not reuse eight or more consecutive words from any source page except inside quotation marks. The checker compares the prose with each cited page.
- If a research story is too thin, open its sources and dig. If it is wrong for the lesson, drop it in `dropped` with a reason. If the lesson clearly lacks a story the sheet missed, you may add one, with the same sourcing.

## Output

Write `work/cultural/drafts/<SLICE>.json` and validate it with:

```
outputs/python-tutor/windows/node.exe work/cultural/check-draft.mjs <SLICE>
```

Fix every error it reports. Treat warnings as editorial notes and resolve most of them. Schema (prose fields are plain text, no Markdown or HTML):

```json
{
  "slice": "R1",
  "pieces": [
    {
      "id": "R1-01",
      "lesson": "physics-acceleration",
      "section": "section id",
      "anchor": "packet tag",
      "placement": "before | after | beside | margin | opening | closing",
      "type": "origin | person | wrong-turn | instrument | name | in-the-world | anecdote | across-cultures",
      "size": "major | minor",
      "idea": "the one thing the reader should carry away, in one sentence (for the editor, not printed)",
      "title": "…",
      "dek": "major only, one sentence, at most 30 words",
      "body": ["paragraph", "paragraph"],
      "bench": "major only, at most 60 words, hands the idea back to the lesson",
      "contested": "null, or a short note printed under the story when historians disagree or a legend is involved",
      "captions": [{ "spot": "P1-05", "caption": "20–55 words" }],
      "visual_cues": [{ "spot": "P1-07", "cue": "one or two sentences on how the visual should be tuned so it and the story reinforce each other" }],
      "new_visuals": [{ "kind": "portrait | facsimile | apparatus | map | timeline | photo | other", "what": "…", "caption": "20–55 words", "source_url": "…", "rights": "as stated on the page" }],
      "cross_refs": ["lesson ids"],
      "claims": [{ "claim": "the assertion as your prose states it", "url": "FINAL url", "support": "verbatim snippet from the page" }],
      "sources": { "primary": [["label", "url"]], "secondary": [["label", "url"]] }
    }
  ],
  "dropped": [{ "id": "R1-07", "why": "…" }],
  "notes": "anything the editor should know"
}
```

`captions` cover paired spots that show something historical or real. `visual_cues` cover paired concept figures. Every `pairs_with` entry in the research sheet should end up in one or the other, unless you judge the pairing wrong and say so in `notes`. `sources` follows the existing strips: at least one primary source (the historical text, a facsimile or an edition) and one scholarly secondary source wherever they exist, each one a page that was opened.

## Process

1. For each story, write `idea` first. If you cannot state it in one sentence, the story is not ready.
2. Draft the piece.
3. Fill `claims` while you draft, not afterwards.
4. Edit against STYLE.md. Cut at least a tenth. Check the opening sentence, the turn and the last sentence with special care. Read every number against the claims.
5. Run the checker, fix, and repeat.

Your final message should be short: pieces written (major and minor), pieces dropped and why, the checker's last output, and anything the editor must decide.
