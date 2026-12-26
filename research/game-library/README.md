# Python Desk game reference library

> This file is the master copy. Section files live beside this one; read only the ones your role lists. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).

## How to use this library

This is a toolkit of references for the people and agents building the Python Desk game: pick from it to give the game physics that feels true, and objects, places, art and sound that feel unlike any other game. It serves any game in this repository. The one being built is **The Silent Giant**, a 3D adventure in Unreal Engine (`games/silent-giant`). Its own `DESIGN.md`, `LOOK.md`, `WORLD.md` and `TEACHING.md` are decided and win over anything here. Use the library when you invent something new: search it for your role's subjects, as described under “Start here by role”.

- **Reuse vs study:** every entry carries a licence tag. Only **Reuse** items can go into the game as assets or text. **Study** items are for learning ideas, mood and mechanics; never copy their art, music, levels or text.
- **Licence tags:** **PD** = public domain. **CC0** = free for any use, no credit needed. **CC BY** = free with credit. **CC BY-SA** = free with credit, and changes must share the same licence. **CC BY-NC** = credit, no commercial use. **Free to read** = free online, but copyrighted. **Paid** = buy or borrow.
- **Check each item’s own page:** museums mark licence per object, and Freesound marks it per sound. A PD painting photographed by a museum can still carry the museum’s own terms, so record the source and licence of every asset you take in a credits file.
- **Start small:** each section opens with the two or three picks most worth a first look.

**Now and later.** The library is chosen for what the game could become, not only what it is today. Many entries look ahead on purpose: advanced physics (Tong’s notes, Egan’s alternate universes), new kinds of space (HyperRogue, 4D games, Flatland), a full computer-building track (Turing Complete), 3D worlds (Poly Haven, Smithsonian 3D scans), procedural sound (Designing Sound) and space settings (NASA colony art, Atomic Rockets). The science fiction, furniture and music theory sections mark each entry **Now** or **Later**; elsewhere, treat anything beyond the current physics and maths chapters as a later direction.

**Links.** The links were collected on Dec 23 and 24, 2026, mostly from search results, and most pages were not opened in full. Entries added since were opened by the agent that added them. Each goes straight to the source: the book or its publisher, the scan, the course page, the museum record or the official site. Go to the link rather than searching for the title. An encyclopedia article appears only where the subject is a place, object or idea with no better page of its own, and it is named as an overview. Paid books link to the publisher’s page. If a link breaks, search the exact title and the holding institution named beside it. One exception: the BBC Sound Effects archive blocks automated checks, so its address comes from news coverage of the archive.

**Minority cultures and niche topics come first.** This is a standing priority for every worker. When you choose references for any part of the game, look first at minority, Indigenous, diaspora and small-language traditions and at niche subjects, not only the best-known canon. When you add to this library, fill a thin region, people or topic before adding another familiar one, and list what is still thin under [Open questions and limits](open-questions.md). Name each culture you draw from, and follow the respect note at the start of [World traditions](world-traditions.md).

**Native-language sources first.** This is also a standing rule. Where a good source exists in the language of the place or tradition, use it ahead of an English one, and add an English source only when it gives something the original lacks. Tag the language in the link text, such as “(Spanish)” or “(Vietnamese)”. When you port an idea from such a source, take it from the original.

## Start here by role

**Search, don't read through.** A whole row is 30 to 85 KB, far more than one task needs. This prints every entry that holds all the words, with its link and licence, and works in any shell (use `.\outputs\python-tutor\windows\node.exe` where `node` is not installed):

```sh
node tools/game-library.mjs search bell
```

This table says what to read. Whom to call for a job, on which model, and who checks it is in [Roles](../game-team.md#roles). The row for your role says which files to search and which names to try first. Open a section in full only when you are choosing a direction for a whole place. [Combining the pieces](combining.md) is for whoever invents a new place, creature, instrument or story, and not for a fix, a tuning, a review or building from a finished brief.

| Role | Building | Search these sections | First picks |
| --- | --- | --- | --- |
| Physics and maths content | Puzzles, facts, worked answers, in-game explanations | [Physics and maths](physics-maths.md) (rigorous textbooks, problem sets, and the teaching/Productive Failure table); [Non-English](non-english.md) (physics and maths table); [World traditions](world-traditions.md) (maths and physics rows); [Music theory](music-theory.md) (tuning and acoustics table); [Biomes and phenomena](biomes-phenomena.md) (phenomena table) | OpenStax University Physics, MIT 8.02 notes, Kvant’s problem archive, Sinha & Kapur on Productive Failure |
| Simulation and engine code | Game loop, physics, grids, procedural shapes, rendering performance | [Physics and maths](physics-maths.md) (“Making physics run in a game”); [Gameplay](gameplay.md) (design books, controller feel); [Landforms and geology](landforms.md); [Biomes and phenomena](biomes-phenomena.md) (phenomena table); [Visual design](visual-design.md) (Unreal Engine 5.9 VSM/ray-tracing/Lumen docs) | Gaffer on Games, The Nature of Code, Game Programming Patterns, UE 5.9 Ray Tracing & VSM guides |
| Game and systems design | Mechanics, progression, puzzles, levels, economy, comfort | [Play and level design](../game-levels.md) (the start page and the review sheet); [Gameplay](gameplay.md) (incl. camera comfort, accessibility, HUD); [Physics and maths](physics-maths.md) (“How good teaching and problems are built”); [Science fiction](science-fiction.md) (games table); [Biomes and phenomena](biomes-phenomena.md) (phenomena table); [Worldbuilding](worldbuilding.md) | Outer Wilds, Opus Magnum, Baba Is You, the Machinations chapter, Productive Failure & Contrasting Cases |
| Art direction and visuals | Look, palette, UI, characters, gear, weathering, props | [Visual design](visual-design.md) (incl. wet PBR, typography, water VFX); [Tools and architecture](tools-architecture.md) (suits, wet garments, material weathering); [Furniture and interiors](furniture-interiors.md); [Niche art](niche-art.md); [Bestiaries](bestiaries.md); [Non-English](non-english.md) (art table); [World traditions](world-traditions.md) (art rows); [Biomes and phenomena](biomes-phenomena.md); [Image banks](image-banks.md) (incl. Atkinson Hyperlegible); [Landforms and geology](landforms.md) | Obra Dinn’s 1-bit notes, Haeckel’s plates, Lagarde on wet surfaces, Butterick’s typography rules, Met Open Access |
| World, props and level building | Machines, objects, places, landmarks | [Landscape for a game](../game-landscape.md) for land and coast; [Tools and architecture](tools-architecture.md); [Furniture and interiors](furniture-interiors.md); [Sacred sites](sacred-sites.md); [World traditions](world-traditions.md); [Biomes and phenomena](biomes-phenomena.md); [Niche art](niche-art.md); [Worldbuilding](worldbuilding.md); [Landforms and geology](landforms.md) | 507 Mechanical Movements, Piranesi’s Imaginary Prisons, Jantar Mantar, Samoan sennit architecture, Humboldt’s Tableau physique |
| Creatures | Animals, monsters, beings, measured gaits | [Bestiaries](bestiaries.md) (including measured gaits and locomotion); [World traditions](world-traditions.md) (creature rows); [Biomes and phenomena](biomes-phenomena.md) (ecosystems table); [Worldbuilding](worldbuilding.md) | Aldrovandi, Renard’s fish, Alexander on duty factor, Lacquaniti on hypogravity gaits, Sekien’s yokai |
| Story and lore | Setting, invented texts, ciphers, myths | [Niche art](niche-art.md); [Bestiaries](bestiaries.md); [World traditions](world-traditions.md); [Science fiction](science-fiction.md); [Non-English](non-english.md); [Sacred sites](sacred-sites.md); [Furniture and interiors](furniture-interiors.md); [Biomes and phenomena](biomes-phenomena.md) (landmarks table); [Worldbuilding](worldbuilding.md) | Atalanta Fugiens, the Voynich Manuscript, Flatland, the Motif-Index of Folk-Literature |
| Audio and music | Sound effects, music, procedural sound, acoustics | [Music and sound](music-sound.md); [Instruments of the world](instruments.md) (start from the sound you need); [Making music for a game](../game-music.md) (the start page: idea to master, and the review sheet); [Music theory](music-theory.md); [Non-English](non-english.md) (sound table); [World traditions](world-traditions.md) (sound rows: siku, tonkori, taonga pūoro, RomArchive); [Biomes and phenomena](biomes-phenomena.md) (phenomena table: Mars thin-air sound, Minnaert bubbles); [Making the music](making-music.md) | the list of instruments by sound and VCSL’s free recordings, Kenney audio packs, Designing Sound, Mars soundscape measurements, the music of Outer Wilds |

Any worker about to put an asset into the game also reads [How to use this library](#how-to-use-this-library) above for the licence rules.

**Tools.** Anyone who builds, checks or profiles the game, in code, art or sound, also reads the agent tools guide, [`research/agent-tools.md`](../agent-tools.md). It lists what the game already has, which tools and which unused Unreal and Blender features to reach for, and when to ask the owner. Search it for your need.

**One craft at a time.** The table above is by role. Under the roles lie thirty crafts, from architecture and interiors to creature motion and instruments. `node tools/game-library.mjs craft` lists them, and `craft interiors --place "Home" --game games/silent-giant` prints one craft's questions, matching library sources, the game's ledger state, relevant `KNOWLEDGE.md` findings and contradictions, and its `BOARD.md` lines. [Departments and crafts](../game-team.md#departments-and-crafts) says when to use them.

**Starting something new.** Deal a set of distant idea cards with `node tools/game-library.mjs combine` and follow [Combining the pieces](combining.md). The cards are in [idea-cards.tsv](idea-cards.tsv) and what has been used is in [use-log.tsv](use-log.tsv). 

**Leaving something behind.** The library grows from real work. When a job makes you look further than it reaches, [add what you found](MAINTAINING.md#add-what-you-find) with one command, so the next agent starts where you stopped.

**Finding one thing.** Every entry is a row of [index.tsv](index.tsv): file, group, title, link, licence, a `reuse` class (`yes`, `nc` for non-commercial, `check` per item, `study`), Now or later and Use for where the section gives them, and the start of the entry's description. Search it with `node tools/game-library.mjs search <words>` before opening a section. The search also matches the job an entry was found for, so `search rocket` brings up everything one agent gathered for a rocket puzzle, whichever sections it went to.

**Reading offline.** `node tools/game-library.mjs fetch` downloads the public-domain texts listed in [local-sources.tsv](local-sources.tsv) to `research/game-library/sources/`, which is not committed. Read those copies instead of fetching the same pages again.

## Sections

- [Combining the pieces](combining.md): 9 KB
- [Physics and maths references](physics-maths.md): 51 entries, 17 KB
- [Visual design and art direction](visual-design.md): 15 entries, 6 KB
- [Gameplay mechanics, systems and games to study](gameplay.md): 54 entries, 18 KB
- [Tools, machines, trinkets, inventions and architecture](tools-architecture.md): 28 entries, 10 KB
- [Furniture and interiors across cultures and periods](furniture-interiors.md): 53 entries, 20 KB
- [Niche art: alchemy, manuscripts, mandalas and outsider art](niche-art.md): 14 entries, 5 KB
- [Sacred sites, observatories and historic science places](sacred-sites.md): 35 entries, 10 KB
- [Bestiaries, monsters and folklore](bestiaries.md): 36 entries, 13 KB
- [Science fiction and speculative design](science-fiction.md): 16 entries, 5 KB
- [Non-English references worth porting](non-english.md): 17 entries, 6 KB
- [World traditions: Africa, Oceania, the Americas and Asia](world-traditions.md): 68 entries, 22 KB
- [Biomes, landscapes and natural phenomena](biomes-phenomena.md): 44 entries, 19 KB
- [Music, sound effects and sound design](music-sound.md): 14 entries, 5 KB
- [Music theory across times and cultures](music-theory.md): 35 entries, 12 KB
- [Image banks, maps, fonts and free 3D assets](image-banks.md): 9 entries, 3 KB
- [Instruments of the world, and writing for them](instruments.md): 53 entries, 24 KB
- [Landforms and geology](landforms.md): 12 entries, 5 KB
- [Making the music: timing, mixing, treatment and other ways to compose](making-music.md): 41 entries, 15 KB
- [Worldbuilding: how to build a world, and worlds that show how](worldbuilding.md): 37 entries, 14 KB
- [Open questions and limits](open-questions.md): 4 KB
