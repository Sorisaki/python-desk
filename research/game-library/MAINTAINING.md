# Maintaining the game reference library

How to add to the library without breaking it. Run `node tools/game-library.mjs check` before every pull request; the Checks workflow runs it too.

## What is generated and what is hand-made

| File | Made by | Edit it by |
| --- | --- | --- |
| `README.md`, the section files, `combining.md`, `open-questions.md` | `split`, from the owner's working copy (a private Claude Doc) | Editing the doc and re-splitting, or a direct edit noted in the pull request (below) |
| `index.tsv` | `split` or `index` | Never by hand: run `node tools/game-library.mjs index` |
| `idea-cards.tsv`, `use-log.tsv`, `local-sources.tsv` | Hand | Editing them directly |
| `design-brief.md`, `style-guide.md` | Hand, as drafts | A pull request; the owner decides |
| `sources/` | `fetch` | Never committed; re-run `fetch` |

`split` rewrites only the generated files, so hand-made files survive it.

## Add an entry

1. **Choose well.** Minority, Indigenous, diaspora and small-language traditions and niche topics come first. Prefer a good source in the place's own language over an English one, and tag the language in the link text, such as "(Spanish)".
2. **Link the source itself.** Open the page and link it directly: the book or publisher, the scan, the museum record, the paper. An encyclopedia article only as a named overview.
3. **Tag the licence** from the source's own page, using the tags in [How to use this library](README.md#how-to-use-this-library). For a living or sacred tradition, add a note such as "living tradition" or "sacred, don't copy".
4. **Put it in the right table** of the right section, in that table's columns. A new section needs a line in `SECTIONS` in `tools/game-library.mjs` and a place in the role table.
5. **Run `index`, then `check`.**

**Where the edit happens.** The owner exports the doc and runs `split <export.md>` after removing personal notes; the byline is dropped automatically. An agent without the doc edits the section file directly, runs `index`, and says in the pull request which rows changed so the owner can carry them into the doc before the next export, which would otherwise overwrite them.

## Add an idea card

A card is one row of `idea-cards.tsv`:

| Column | What goes in it |
| --- | --- |
| `id` | Short, unique, lower case with hyphens |
| `hook` | One line: the thing, a colon, then the idea in plain words. Say what it does, not only what it looks like. |
| `kind` | One of mechanic, principle, physics, visual, sound, story, creature, place, object |
| `field` | The discipline, such as acoustics, architecture, folklore, maths |
| `culture` | The people, tradition or region it comes from |
| `rarity` | 1 well known, 2 known to specialists, 3 rare. Rare cards are dealt more. |
| `entry` | The entry's title exactly as in `index.tsv`, so the deal can show its link and licence |

Cards are for the strongest entries, not all of them. Leave out sacred objects and living sacred landscapes.

## Log a deal

After `combine`, add one row to `use-log.tsv`: date, seed, the card ids separated by commas, who you are, what came of it, kept or dropped, and the pull request or file. Cards used often are dealt less.

## Add a local source

Add a row to `local-sources.tsv` for a public-domain text that agents read often: id, the entry's title as in `index.tsv`, a direct https link to a plain-text or small file, the licence and a note. Then run `fetch --id <id>`.
