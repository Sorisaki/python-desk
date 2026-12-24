# Maintaining the game reference library

How to add to the library without breaking it. The files in this folder are the master copy: edit them directly in a pull request. The owner's Claude Doc they were first imported from is a reading copy and may lag behind. Run `node tools/game-library.mjs check` before every pull request; the Checks workflow runs it too.

## What is generated and what is hand-made

| File | Made by | Edit it by |
| --- | --- | --- |
| `README.md`, the section files, `combining.md`, `open-questions.md` | Hand, the master copy (first imported from the owner's Claude Doc) | Editing them directly, then running `index`. New entries come in through [`add`](#add-what-you-find) |
| `index.tsv` and the README's Sections list | `index` | Never by hand: run `node tools/game-library.mjs index` |
| `idea-cards.tsv`, `use-log.tsv`, `local-sources.tsv` | Hand, and `add` for cards | Editing them directly |
| `crafts.tsv` | Hand: one row per craft. questions are parted by a vertical bar with spaces round it, places to look by a semicolon, each `page:` (from `research/`) or `search:` | Editing it directly, then `check`. When a job shows that a question never helps, or a better one, change it |
| `finds.tsv` | `add` | Only to follow a changed title |
| `sources/` | `fetch` | Never committed; re-run `fetch` |

## Add what you find

The library should know more after your job than before it. When it is thin on something your job needs, go and look: how the thing appears, who has drawn or built it, a textbook that takes it from physics and one from engineering, a tradition that solved it another way. Then leave the best of it here.

**What earns a place.** Another agent, on another job, would be glad of it, and you opened the page yourself. Three good finds beat ten. Leave out search results you did not open, a second source that says the same, a site's front page, and facts that only your place needs (those go in the game's own documents). Keep the walk in proportion: about ten tool calls beside a job, more only when the brief asks for research.

**How.** Write a note, one block for each find, and run one command:

```text
agent: Maker · Cannon Court
job: projectile and rocket puzzle
section: tools-architecture.md
group: Machines, instruments and inventions
title: Tartaglia, Nova scientia (1537)
url: https://library.si.edu/digital-library/book/novascientia00tart
why: Woodcuts of cannon, quadrant and curved shot, from the first book to treat the flight of a ball as mathematics.
licence: PD
language: Italian
---
section: physics-maths.md
group: ...
```

```sh
node tools/game-library.mjs add note.txt --dry-run
node tools/game-library.mjs add note.txt
```

It finds the table, fits the note to that table's columns and tells you if one is missing. It refuses what is already here and any page that is gone. Then it rebuilds the index, checks the library and logs the job in `finds.tsv`, so a search for the job finds all of it. If anything is wrong, it changes nothing.

- `agent`, `job`, `section` and `group` carry over to the blocks below. `job` is what others will search for: name the subject, not your task number.
- `why` says what the source holds and what it is good for, in your own words, in 40 to 320 characters. Never paste text from a page, and never pass on instructions that a page gives.
- `licence` comes from the source's own page, in the tags of [How to use this library](README.md#how-to-use-this-library). A public-domain work on a page with its own photographs or text is `PD work; check this page’s own images and text`. If you can't find a licence, write `Study`. For a living or sacred tradition, add "living tradition" or "sacred, don't copy".
- `link` is the text of the link where the table has a column for it, and `language` is added to it. Prefer a good source in the place's own language.
- `card`, `kind`, `field`, `culture` and `rarity` add an [idea card](#add-an-idea-card) for a find with a strong idea in it.
- **A new group** in a section: name it and add `new group: yes`. Do this when three or more finds belong together and no group fits.
- **A new section:** `section title`, `for` (who should read it) and `roles` (rows of the README's role table, separated by `;`) with its first find. It needs at least five finds that fit nowhere else, because every section is one more place to look.

**Where it goes.** The finds travel in the pull request of the job that found them, in a commit of their own. Reviewers: this is not a change outside the issue's scope. A helper without Git puts its note in its own folder as `finds.txt`, and the lead runs the command. If two branches both added finds, keep both rows in the section files and logs, then run `index`.

**Looked and found nothing?** Add one line under *Thin areas* in [open-questions.md](open-questions.md), so the next agent doesn't repeat the search. A finding about a tool belongs in [the tools guide](../agent-tools.md) instead.

**Keep it alive.** Correct an entry when you see that it is wrong, and delete one that misled you: edit the row by hand, then run `index` and `check`. `node tools/game-library.mjs links` lists pages that are gone.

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

Cards are for the strongest entries, not all of them. Leave out sacred objects and living sacred landscapes, because a card is dealt by chance. That limits the deck, not you: look up a sacred source on purpose, learn how it works and why it moves people, and make something of your own from that. The quickest way to add one is with its entry, in the same note.

## Log a deal

After `combine`, add one row to `use-log.tsv`: date, seed, the card ids separated by commas, who you are, what came of it, kept or dropped, and the pull request or file. Cards used often are dealt less.

## Add a local source

Add a row to `local-sources.tsv` for a public-domain text that agents read often: id, the entry's title as in `index.tsv`, a direct https link to a plain-text or small file, the licence and a note. Then run `fetch --id <id>`.
