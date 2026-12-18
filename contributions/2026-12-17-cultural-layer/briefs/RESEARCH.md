# Cultural layer, stage 1: find the stories and research them

You are one of eleven research agents working on Python Desk's **Physics** course and its **Mathematics for physics** course. A previous pass catalogued where *visuals* belong in every lesson. This pass adds the human and cultural layer: how the equations were found, who found them and under what circumstances, the wrong ideas that came first, the instruments that made a quantity measurable, where the words and symbols come from, and where the ideas live in the world today.

**Your job is research and planning, not prose.** For every lesson in your slice, choose the stories worth telling, tie each to the exact place in the lesson where it belongs and to the visual spots it should sit beside, and build a fact sheet from pages you actually opened. A separate writer will later turn your fact sheet into finished prose. That writer is a stylist, not a historian. Anything missing from your sheet will be missing from the story, and anything wrong on your sheet will be printed for learners. Accuracy is the first requirement. Richness is the second: the writer needs concrete particulars, not summaries.

Run every command from the repository root. Node is `outputs/python-tutor/windows/node.exe`.

## Inputs

- `work/cultural/context/<SLICE>.md` covers your slice. For each lesson it lists the sections, any existing history strip or margin note in full, and every visual spot already catalogued, with its id.
- `work/cultural/context/INDEX.md` lists all 95 lessons in both courses with their existing history, so you can see where else a story could live.
- `work/cultural/context/WRITTEN.md` lists stories already written for other slices, and whose life sketches are already placed. Do not propose those episodes again.
- `work/visual-audit/packets/` holds the full lesson text. The context file names the packet for each lesson. **Read the whole packet for every lesson in your slice before choosing stories.** The story must illuminate what *this* lesson teaches, in its own numbers and notation.

## Hard rules

1. **Write only your result file**, `work/cultural/research/<SLICE>.json`. Do not edit any other file. Do not run git commands that change state. Do not start the app.
2. **Do not use the shared T3 browser** (`preview_*` tools). The owner is using it. Open pages only with the fetch tool:
   ```
   outputs/python-tutor/windows/node.exe work/cultural/fetch.mjs "<url>"                 # text, first 20,000 characters
   outputs/python-tutor/windows/node.exe work/cultural/fetch.mjs "<url>" --grep "Grenoble" # passages around a word
   outputs/python-tutor/windows/node.exe work/cultural/fetch.mjs "<url>" --from 20000      # next page of text
   ```
   It follows redirects, including the `vertexaisearch…grounding-api-redirect` links that `search_web` returns, and prints the `FINAL:` URL. **Cite the FINAL url, never a redirect link.** It saves a copy of every page it opens, so every fact and quotation you record will be checked mechanically against the page you cite. Use `search_web` only to discover pages. Never take a fact from a search summary.
3. **Every fact needs a page you opened in this session.** Record the FINAL url. If you remember something but cannot find a page that confirms it, it goes in `leads`, not in `facts`. Never invent a date, a quotation, a number, a person's role, a translation or an image's provenance.
4. **Quotations are copied character for character from the opened page**, 40 words at most, with the url, and with the translator if the page names one. The checker compares them to the saved copy, so do not tidy spelling or punctuation. A quotation you cannot find on an opened page does not go in the sheet.
5. **Separate legend from record.** Many famous anecdotes are later inventions or embellishments: Newton's apple, Galileo at the Tower of Pisa, Archimedes's "Eureka", deathbed lines, the bridge that "fell from soldiers marching" or "from resonance". When a story is popular but shaky, record who first told it and when, and what historians conclude, in `legend`. A legend told honestly as a legend is often the best story in the lesson. Disputed priority and interpretation go in `contested`.
6. **Sources.** Prefer primary texts and facsimiles (Gallica/BnF, Internet Archive, Biodiversity Heritage Library, ECHO at the Max Planck Institute for the History of Science, e-rara, Royal Society, Wellcome Collection, Smithsonian, Science Museum Group, Linda Hall Library, Project Gutenberg, Founders Online, Google Books full view) and scholarly secondary sources (MacTutor, Stanford Encyclopedia of Philosophy, Encyclopedia.com's Complete Dictionary of Scientific Biography, Royal Society biographical memoirs, journal articles in the history of science, AIP and IEEE history pages, Nobel Prize pages, university archives and museum catalogues). Wikipedia is acceptable for finding leads but never as the only support for a fact: follow its citation to the source. A page that answers with an error or a "Just a moment…" check is not a source. Use another one.
7. **Respect what already exists.** The context file prints each lesson's existing history strip and margin notes in full. Do not propose the same episode again as if it were new. You may propose a long-form story that **deepens** an existing strip or margin (`extends`) if you bring substantially new material: the circumstances, the wrong turns, what happened next. The writer must never repeat a sentence of the existing text.

## What to look for

Pedagogical relevance is the test. Every story must make the lesson's idea clearer, better motivated or more memorable. It might show the problem that forced the idea into existence, or a wrong model the learner probably shares. It might explain why the notation looks as it does, show the experiment that made the quantity measurable, or show where the learner will meet the idea in the world. Biographical detail belongs only where it explains the work: Fourier writing about heat while running a French département matters, and a list of prizes does not.

Story types (`type`):

- `origin`: how this lesson's central equation, method or concept came to exist. The problem as it looked at the time, the tools available, the failed attempts, the decisive step, the publication and its reception.
- `person`: a life sketch, told through the episode that connects to this lesson. One per person per course (see the cast table).
- `wrong-turn`: a serious historical theory that was wrong and mirrors a learner's misconception: impetus, caloric, the ether, force as proportional to velocity, the vis viva quarrel.
- `instrument`: the apparatus or measurement that made the idea testable: the torsion balance, the water clock, the galvanometer, the seismograph, the harmonic analyser.
- `name`: where a word, symbol or unit comes from, if it teaches something: eigen, matrix, vector and scalar, ∇ called nabla, the integral sign as a long S, "moment", the units named after people.
- `in-the-world`: where the idea lives now, or a famous event it explains: a bridge, a building damper, a spacecraft, a medical scanner, an algorithm in every phone. Use real, documented cases only.
- `anecdote`: a short, telling episode that does not need a full origin story.
- `across-cultures`: the same idea found in another tradition, where the record supports it: the *Nine Chapters* and elimination, the Kerala school's series, Ibn Sahl and refraction, Seki Takakazu and determinants, Zhang Heng's seismoscope. Also include under-credited contributors such as du Châtelet, Germain, Noether, Somerville and Ayrton where they belong. Only where it is real and relevant; never as tokenism.

Sizes (`size`):

- `major`: an essay of 280–520 words. A lesson usually has **one**. It has two only when two different episodes each do real teaching work.
- `minor`: a margin piece of 70–180 words (anecdote, name, instrument, in-the-world, a short across-cultures note). A lesson usually has **one or two**.
- A lesson with nothing worth telling gets a `no_story` entry and a reason. That is rare, but honest.

A **major** fact sheet needs at least 10–20 specific facts. Include concrete particulars a writer can build a scene from: the place, the season or date, the object on the bench, a number from the original work, what a contemporary said, what it cost, who objected and why, what happened afterwards. A **minor** needs 3–6 facts.

Where the history contains numbers, connect them to the lesson's numbers and check the arithmetic yourself. For example, Newton's moon test compares the Moon's centripetal acceleration with g/60². Record such checks in `numbers`.

## Cast: whose life is told where

A person's life sketch appears **at most once per course**, in their home lesson. Anywhere else, tell only the episode that concerns that lesson, and list the home lesson in `cross_refs`. The same anecdote is never told twice, even across the two courses. Homes for the people most likely to collide between slices:

| Person | Physics home | Maths-for-physics home |
| --- | --- | --- |
| Galileo Galilei | `physics-acceleration` | episodes only |
| Isaac Newton | `physics-circular` | R7 chooses one calculus lesson |
| Gottfried Wilhelm Leibniz | episodes only | R7 chooses a different calculus lesson from Newton's |
| Christiaan Huygens | `physics-pendulum-limits` | `mp-dyn-modes` |
| Robert Hooke | R3 chooses | episodes only |
| Leonhard Euler | `physics-spin-axes` | `mp-calc-exp-trig` |
| Joseph-Louis Lagrange | `physics-chain-limit` | `de-forced` |
| Carl Friedrich Gauss | `physics-electric-field` | `mp-lin-elimination` |
| Joseph Fourier | episodes only | R11 chooses (`de-heat` or `de-fourier-series`) |
| Pierre-Simon Laplace | episodes only | `de-laplace` |
| Michael Faraday | R6 chooses | R9 may use `mp-field-gate` |
| James Clerk Maxwell | `physics-electromagnetic-waves` | R9 chooses |
| George Green | `physics-electric-potential` | `mp-field-hole` |
| William Rowan Hamilton, J. Willard Gibbs | episodes only | R8 chooses; R11 tells only the Gibbs-phenomenon episode |
| Oliver Heaviside | episodes only | `de-impulse` |
| Hermann von Helmholtz | R4 chooses | `mp-dyn-resonance` |
| Henri Poincaré | episodes only | R11 chooses |
| Augustin-Louis Cauchy | episodes only | R10 chooses |
| William Thomson (Kelvin) | R5 or R6 (R6 decides) | episodes only |
| Émilie du Châtelet | `physics-energy` | episodes only |
| Emmy Noether | R2 chooses | episodes only |

For anyone not in the table, you may give a life sketch in your slice. List everyone you sketch in `cast` so clashes can be resolved.

## Coordination with the visual spots

The stories and the visuals will be built as one layer, so tie them together.

- `pairs_with`: for each story, list the ids of visual spots in the context file that it should sit beside, caption or motivate. Historical-image spots are the obvious pairs. Concept figures pair too: the Euler-polygon story belongs beside the slope-field figure, and the moon-test story beside the centripetal-acceleration figure. Say in one line how each pair works together.
- `new_visuals`: images the story itself needs and the catalogue lacks, such as a portrait, a facsimile page, an engraving of the apparatus, a map or a small timeline. For each, give a candidate page you opened (museum, library or archive), with the licence or rights statement as the page shows it, or "rights not stated on the page".

## Work economically, and save after every lesson

An earlier run of this stage was cut off by a usage quota before any agent had saved its file, and all of that work was lost. So:

- **Save `research/<SLICE>.json` after you finish each lesson**, with every story so far, and run the checker then. A cut-off then loses at most one lesson.
- **Read passages, not whole pages.** Use `--grep` with a distinctive word to pull the passage you need. Read a page in full only when it is the main source for a major story. Many pages are already saved in `work/cultural/pages/` from the earlier run, and the fetch tool returns those copies at once.
- Do not repeat searches. Note what you have found as you go.

## Output

Write one JSON file, `work/cultural/research/<SLICE>.json`, saving it after each lesson as described above. Validate it with:

```
outputs/python-tutor/windows/node.exe work/cultural/check-research.mjs <SLICE>
```

The checker reports unparseable JSON, unknown lesson or spot ids, anchor quotes that do not match the packet, facts without a saved page, and quotations missing from their saved page. **Fix everything it reports before you finish.** Schema (all strings plain text):

```json
{
  "slice": "R1",
  "lessons_covered": ["physics-measure"],
  "stories": [
    {
      "id": "R1-01",
      "lesson": "physics-acceleration",
      "section": "section id from the context file",
      "anchor": "packet tag, e.g. L2, P3, M1, R1, worked, margin, opening",
      "anchor_quote": "the first 8–15 words of that paragraph, copied verbatim from the packet",
      "placement": "before | after | beside | margin | opening | closing",
      "type": "origin | person | wrong-turn | instrument | name | in-the-world | anecdote | across-cultures",
      "size": "major | minor",
      "working_title": "short",
      "who": ["Name (birth–death)"],
      "when": "year or range",
      "where": "places",
      "angle": "the teaching point: what this story makes clearer about the lesson's idea, tied to a specific sentence or step in the lesson",
      "arc": ["beat 1", "beat 2", "… 3 to 7 beats, a researcher's outline, not prose"],
      "facts": [{ "fact": "one specific claim", "url": "FINAL url of an opened page", "support": "a short verbatim snippet from that page that supports the claim" }],
      "quotes": [{ "text": "verbatim from the page", "by": "author or speaker", "work": "title, year", "translator": "name, or null if the original language or not stated", "url": "FINAL url" }],
      "numbers": "arithmetic that links the history to the lesson's numbers, or null",
      "legend": null,
      "contested": null,
      "extends": "null, or 'strip' or 'margin' if this deepens the existing text",
      "pairs_with": [{ "spot": "P1-05", "how": "one line" }],
      "new_visuals": [{ "kind": "portrait | facsimile | apparatus | map | timeline | photo | other", "what": "what it shows", "candidate_url": "opened page", "rights": "as stated on the page" }],
      "cross_refs": ["other lesson ids, in either course, where this episode or person also matters"],
      "sources": { "primary": [["label", "url"]], "secondary": [["label", "url"]] },
      "confidence": "high | medium | low"
    }
  ],
  "no_story": [{ "lesson": "…", "why": "…" }],
  "leads": [{ "lesson": "…", "lead": "something worth checking that you could not confirm", "why_unverified": "…" }],
  "cast": [{ "person": "…", "home": "lesson id", "sketch_in_story": "story id" }]
}
```

`legend`, when used, is `{ "story": "…", "first_told_by": "who, where, when", "verdict": "what historians conclude", "url": "opened page" }`.

## Finish

Your final message should be short: the number of stories (major and minor) per lesson, the lessons marked `no_story`, the checker's last output, and anything the coordinator must resolve, such as cast clashes or sources you could not open.
