# Music, sound effects and sound design

Part of the [Python Desk game reference library](README.md). Licence tags: **PD**, **CC0**, **CC BY** and **CC BY-SA** items can go into the game, with credit where the tag asks, and **CC BY-NC** only while the game is non-commercial. Everything else, including **Study**, **Free to read** and **Paid**, is for ideas only. Full rules: [How to use this library](README.md#how-to-use-this-library).

> This file is the master copy. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).

First picks: Kenney’s CC0 sound packs for placeholder and UI sound today, the recorded orchestra in the [tools guide](../agent-tools.md#tools-to-add) for the score, and Farnell’s Designing Sound for sounds generated from the physics itself.

**Sound libraries you can reuse**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Kenney audio: UI](https://kenney.nl/assets/ui-audio), [sci-fi](https://kenney.nl/assets/sci-fi-sounds), [digital](https://kenney.nl/assets/digital-audio), [music jingles](https://kenney.nl/assets/music-jingles) | Clean, consistent packs for clicks, beeps, machines and short stings. | CC0, reuse |
| [Freesound](https://freesound.org/help/faq) | Huge community library of field recordings and effects; search for real machines, bells, water, glass. | Per sound: CC0, CC BY or CC BY-NC; filter before use |
| [Sonniss GDC game audio bundles](https://gdc.sonniss.com/) | Gigabytes of professional effects released free each year for games. | Royalty-free, commercial use; check the bundle’s licence file |
| [Musopen](https://musopen.org/) | Recordings and scores of classical music released free; period music for historic or alchemical scenes. | Mostly PD; check per recording |
| [BBC Sound Effects archive](https://sound-effects.bbcrewind.co.uk/search) | 33,000 archive recordings, great for study and prototypes. | Personal, educational or research use only; not for release |

**Making sound from rules**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Tone.js](https://github.com/Tonejs/Tone.js) | For browser pages only. A Web Audio framework for synths, sequencing and effects; tie notes to physics events, such as a pendulum’s period. | MIT, reuse |
| [sfxr.me (jsfxr)](https://sfxr.me) and [jfxr](https://github.com/ttencate/jfxr) | Make retro sound effects in seconds with sliders, then export or generate them in code. | Open source; sounds you make are yours |
| [Designing Sound (Andy Farnell)](https://penguinrandomhouse.ca/books/655213/designing-sound-by-andy-farnell/9780262014410) | Builds sounds from their physics (fire, rain, engines, bells) in Pure Data; the reference for procedural audio. Some [practical chapters](https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical34.html) are free online. | Paid book; free sample chapters |

**Music and sound to study**

| Reference | What to learn from it | Licence |
| --- | --- | --- |
| [The music of Outer Wilds](https://www.gamedeveloper.com/audio/everything-but-lost-exploring-the-mesmerising-musical-legacy-of-outer-wilds) | Each traveller plays one instrument, and the player finds them by ear; music as a game system. | Study |
| [Disasterpeace on the Fez soundtrack](https://vice.com/en/article/layers-disasterpeace-resamples-his-soundtrack-for-ifezi-and-breaks-it-down-for-us) | Chiptune-rooted, warm and spacious; how a small palette can sound huge. | Study |
| [Daphne Oram’s Oramics machine](https://collection.sciencemuseumgroup.org.uk/objects/co8242587) | Sound made by drawing shapes on film; a direct idea for a draw-a-waveform mechanic. | Study; check museum image terms |
| [Harry Partch’s instruments](https://en.wikipedia.org/wiki/Instruments_by_Harry_Partch) and [43-tone scale](https://en.wikipedia.org/wiki/Harry_Partch%27s_43-tone_scale) | Invented instruments tuned by whole-number ratios; tuning as physics, and strange instruments as in-game objects. | Study |
| [Kepler’s Harmonices Mundi](https://archive.org/details/ioanniskepplerih00kepl/page/n65) and an [overview](https://en.wikipedia.org/wiki/Harmonice_Mundi) | Planets’ speeds turned into musical intervals; a 1619 “music of the spheres” ready to be made audible. | Original PD |
| [Chladni, Entdeckungen über die Theorie des Klanges (1787), plates](https://publicdomainreview.org/collection/chladni-figures-1787/) | Plates of the figures that sand draws on a ringing plate, where the still lines gather it. Each note has its own shape, so a drawing can be predicted, sounded and read. | CC BY-SA scans of a PD book |
