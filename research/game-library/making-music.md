# Making the music: timing, mixing, treatment and other ways to compose

Part of the [Python Desk game reference library](README.md). Licence tags: **PD**, **CC0**, **CC BY** and **CC BY-SA** items can go into the game, with credit where the tag asks, and **CC BY-NC** only while the game is non-commercial. Everything else, including **Study**, **Free to read** and **Paid**, is for ideas only. Full rules: [How to use this library](README.md#how-to-use-this-library).

> This file is the master copy. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).

**For:** Composers, producers, sound designers and music reviewers who have an idea and want it to sound alive, clear and part of a game

**Timing and the human touch**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Sound On Sound, The Sampled Orchestra, part 3](https://www.soundonsound.com/techniques/sampled-orchestra-part3) | Recorded notes speak late ('sample timing slop'), so pull each instrument forward by its own amount and judge by ear. Also: play an octave doubling again instead of copying it, and overlap notes for real legato. | Study |
| [Danielsen and others, Where is the beat in that note? (2019)](https://jyx.jyu.fi/bitstream/handle/123456789/63979/where%20is%20the%20beataccepted.pdf) | Listening tests on where a note is felt to strike: a slow rise and a long note put the beat later and make it vaguer. The reason to line up by feel and not by the start of the file. | Study |
| [Bechtold and Senn, Articulation and dynamics influence the perceptual attack time of saxophone sounds (2018)](https://www.frontiersin.org/articles/10.3389/fpsyg.2018.01692/full) | The same instrument is felt to strike sooner or later depending on how it is tongued and how loud it is, and the length of its rise alone predicts this badly. Check by ear what a formula has placed. | CC BY |
| [Hennig and others, The nature and perception of fluctuations in human musical rhythms (2011)](https://doi.org/10.1371/journal.pone.0026457) | Human timing errors drift in slow waves; each is close to the last. Listeners preferred that to random scatter, so a humanise button that jitters every note alone is the wrong model. | CC BY |
| [Räsänen and others, Fluctuations of hi-hat timing and dynamics in a virtuoso drum track (2015)](https://doi.org/10.1371/journal.pone.0127902) | Jeff Porcaro's sixteenth notes measured: timing and loudness wander together over long spans, a habit returns every two bars, and the tempo leans with the parts of the song. | CC BY |
| [The Rosanna shuffle, measured (2024)](https://arxiv.org/pdf/2411.06892) | A close study of one famous half-time shuffle: how far it swings, how the tempo drifts and how a two-bar pattern shapes it. A model for describing a groove in numbers without flattening it. | Study |
| [Senn and others, Rhythmic density affects listeners' emotional response to microtiming (2017)](https://www.frontiersin.org/articles/10.3389/fpsyg.2017.01709/full) | Listeners disliked irregular timing inside the drum part, but bass against drums could shift without harm, and fixed shifts annoyed more than a player's own flexible ones. Busy music bears less looseness. | CC BY |
| [Ethan Hein, Dilla Time](https://ethanhein.substack.com/p/dilla-time) | A musician takes J Dilla's beats apart: several feels at once, one part straight, one swung, one ahead or behind, and then repeated exactly so that the oddness becomes the groove. | Study |
| [KTH rule system for musical performance](https://www.speech.kth.se/music/performance/performance_rules.html) | A set of playable rules with sound examples: phrase arch, punctuation, duration contrast, final slowing, ensemble swing. A checklist of what players do that the score does not say. | Study |
| [Polak and London, Timing and meter in Mande drumming from Mali (2014)](https://www.mtosmt.org/issues/mto.14.20.1/mto.14.20.1.polak-london.html) | Fast drumming whose beats divide unevenly and stay so, as part of the metre itself. Swing is not a deviation from an even grid here, and the measured proportions are given. | Study |

**Mixing, depth and mastering**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Bob Katz, Depth and dimension in recording, mixing and mastering](https://www.digido.com/portfolio-item/depth-and-dimension/) | A mastering engineer on putting players near and far: early reflections and short delays, highs that fade with distance, and why level and left-right panning alone give a flat picture. | Study |
| [Bob Katz, Level practices, part 2](https://www.digido.com/portfolio-item/level-practices-part-2/) | Why film mixers, working at one fixed listening level, kept their dynamics while records lost theirs, and how to calibrate your own level. The reasoning for setting loudness across a whole game. | Study |
| [Bob Katz, Mixing tricks and tips](https://www.digido.com/portfolio-item/mixing-tricks-and-tips/) | What a mastering engineer wants from a mix: peaks between -10 and -3 dBFS with no limiter chasing level, checks on several systems, and stems when a balance is in doubt. | Study |
| [Vanka and others, The role of communication and reference songs in the mixing process (2023)](https://arxiv.org/pdf/2309.03404) | Interviews with five mix engineers and a survey of 22 more: how they find out what a mix should feel like, and how reference songs and rough mixes carry what words cannot. A model for briefing and reviewing a mix. | Study |
| [ITU-R BS.2434, Loudness in internet delivery](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2434-2018-PDF-E.pdf) | Collects loudness targets, among them game practice near -24 LKFS at home and -18 on portable devices, each within 2. Numbers to aim the whole game at, not single pieces. | Study |
| [Bonedo, 5 Profi-Tipps für mehr Räumlichkeit im Mix (German)](https://bonedo.de/artikel/5-profi-tipps-fuer-mehr-raeumlichkeit-im-mix) | Five ways to build depth, one of them seldom named: soften the attack of strikes that stand far away. Also hard left, middle and right as an exercise before finer placing. | Study |
| [Benedikt Maile, Maus vs. Fader (thesis, 2013) (German)](https://curdt.home.hdm-stuttgart.de/PDF/Maile.pdf) | One song mixed several ways and put to listeners. The version made only with level, panning, a little equalising and compression did better than the elaborate one: balance first, processing last. | Study |
| [Florian Kontny, Echthall und Hallemulationen (thesis, 2016) (German)](https://curdt.home.hdm-stuttgart.de/PDF/Kontny.pdf) | Real rooms against sampled and computed reverb on the same songs, with listeners' comments. Best results came from a real room as the base and artificial reverb as an effect on top. | Study |

**Changing a sound until it is something else**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Paul Nasca, algorithms (PaulStretch and others)](https://www.paulnasca.com/algorithms-created-by-me) | How to stretch a sound eightfold or a thousandfold without stutter by scattering the phases, with code. Turns a creak, a bell or a breath into a place. | Study |
| [William Sethares, Consonance-based tuning](https://sethares.engr.wisc.edu/consemi.html) | Consonance depends on a sound's own overtones, so a stretched or metallic timbre has its own best scale, and the page shows how to compute it. For tuning instruments made of stone, glass or ice. | Study |
| [Julius O. Smith, Physical audio signal processing](https://ccrma.stanford.edu/~jos/pasp/) | A free textbook on computing strings, pipes, bows and rooms from their physics: delay lines, wave models, losses. For an instrument that no one has recorded, or one the player can break. | Free to read |
| [SFZ format tutorials: legato](https://sfzformat.com/tutorials/legato) | How a sampled instrument is made to join notes, and next to it round robins, strums and drum basics. Read before blaming the recording for a line that sounds typed. | Study |

**Sound, sight and play as one thing**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Mizuguchi and Ishihara on Lumines Arise (2025) (Japanese)](https://news.denfaminicogamer.jp/interview/2511272j) | The studio behind Rez and Tetris Effect starts from the music, then takes it apart and decides sound by sound which touch, texture and movement belong to it. Music, picture and effects settle together. | Study |
| [Unreal Engine, Audio Synesthesia](https://dev.epicgames.com/documentation/en-us/unreal-engine/audio-synesthesia-in-unreal-engine) | Built-in analysis of a sound for loudness, onsets and pitch bands, live or baked beforehand, so that light, water or creatures can move with what is really heard. A beta plugin. | Free to read |
| [Tears of the Kingdom's sound team at CEDEC 2024 (Japanese)](https://www.famitsu.com/article/202408/15284) | How Nintendo let composers and sound designers set for themselves when music changes, in one shared database that doubles as the living specification, instead of drawing diagrams for a programmer. | Study |
| [Hearing the music in the sprawling desert world of Sable](https://www.gamedeveloper.com/design/hearing-music-sprawling-desert-world-sable) | The makers of Sable on music that listens to where the player is, how high up and at what time, and a hoverbike made as an instrument, whose voice changes with its parts. | Study |
| [Designing and mixing the sound of Somerville](https://asoundeffect.com/somerville-game-audio/) | A game with hardly any music, where ambience carries unease and music comes afterwards as rest. Trees, tents and flags near the danger react to it, so the player hears where it is. | Study |
| [Austin Wintory on the score of Journey](https://www.gamedeveloper.com/audio/-i-journey-i-s-composer-finds-a-game-s-soul-through-his-music) | Wintory rewrote the score daily as the game changed, and says game music has to be conceived as interactive from the start. On growing music beside a design instead of adding it at the end. | Study |
| [Henry Stobart, Sacrificios sensacionales (2018) (Spanish)](https://www.redalyc.org/journal/886/88657969011/88657969011.pdf) | In the Bolivian Andes music is judged by taste, colour and feel as much as by ear, and each season has its own instruments, tunings and flavour that should not be mixed. Uniting the senses from another starting point. | Study; living tradition, learn the principle |

**Other ways to build a piece**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Katajjaq, from vocal game to protest song](https://www.soas.ac.uk/sites/default/files/2022-06/SURJ0207%20From%20Vocal%20Game%20to%20Protest%20Song%20The%20Complexities%20of%20Katajjaq%20file153616.pdf) | Two Inuit women face each other and interlock voiced and breathed sounds, the second entering half a bar after the first, until one laughs or runs out of breath. A rhythm neither could make alone. | Study; living tradition, learn the principle |
| [Steven Feld, From ethnomusicology to echo-muse-ecology](https://static1.squarespace.com/static/545aad98e4b0f1f9150ad5c3/t/5465b2bee4b0c4e0caea1605/1415951038575/1993+From+Ethnomusicology+to.pdf) | Among the Kaluli of Bosavi, voices, birds and water all sound in lift-up-over style: overlapping, thickening and thinning, never in unison. A way to let music join a place that already sounds. | Study; living tradition, learn the principle |
| [Raven Chacon in conversation](https://earwaveevent.org/article/discussion-with-raven-chacon/) | A Diné composer on playing outdoors: the place already sounds, and the player only takes part, lining up with its cues without answering them. Also on portrait scores made of symbols. | Study |
| [Jerod Impichchaachaaha' Tate on composing](https://nmbx.newmusicusa.org/native-composer-jerod-impichchaachaaha-tate/3/) | A Chickasaw composer joins his people's musical material with fugue and sonata form, takes Bartók as his model and wants the music judged as music. On what may be combined, and by whom. | Study |
| [Dhalwangu manikay and its song versions (ANU Press)](https://press-files.anu.edu.au/downloads/press/n2451/html/ch03.xhtml) | Each subject of a Yolŋu song series is sung in several versions that differ in clapstick pattern, tempo and tie between voice and didjeridu. Form as the same thing seen again in another light. | Study; living tradition, learn the principle |
| [Norman Stanfield, Powwow music and its polymetric construction](https://journals.lib.unb.ca/index.php/MC/article/download/21798/25287/32292) | Writes voice and drum of powwow songs in exact relation, as two layers with speeds of their own, where most notations let the drum go vague. For a line that floats over a beat and still belongs to it. | Study; living tradition, learn the principle |
| [Michael Tenzer, Theory and analysis of melody in Balinese gamelan](https://www.mtosmt.org/issues/mto.00.6.2/mto.00.6.2.tenzer.html) | Uses Balinese ideas of melodic motion to show how cyclic melodies are built from symmetries and told in layers at several speeds. For interlocking parts that agree at every gong. | Study |

**Sound round the listener**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Joseph Rees-Jones, The impact of multichannel game audio on the quality of player experience and in-game performance (thesis, 2018)](https://etheses.whiterose.ac.uk/id/eprint/23687/) | Players heard games in stereo, in surround over loudspeakers and in virtual surround on headphones. Real loudspeakers helped and were preferred; virtual surround with a dummy head did no better than stereo, and several players disliked its changed tone. | Study |
| [Hedke, Ahrens and others, Impact of spatial audio presentation on the quality of experience of computer games (2017)](https://pub.dega-akustik.de/DAGA_2017/data/articles/000368.pdf) | Doom 3 with several kinds of sound, among them headphones that follow the head. 3D sound changed the experience where finding a sound mattered; elsewhere often not, and most players couldn't say what differed. Use it where the direction means something. | Study |
| [Martin and Picinali, Impact of HRTF individualisation and head movements in a real/virtual localisation task (2025)](https://arxiv.org/abs/2510.09161) | A head model measured from the listener against someone else's, with the head still and moving. With it, sounds seemed more real when the head was still, and were found better once it could move. What a general head model costs, and why turning matters. | Study |
| [Zhang and Pras, Subjective evaluation of binaural renderers in music composition and mixing (2024)](https://eprints.whiterose.ac.uk/id/eprint/213771/) | Six electronic tracks, each mixed for headphones through two different 3D tools, and 32 listeners. Which one won depended on the piece, and the tools changed bass, clarity and nearness. Judge the tool on your own music, at equal loudness. | Study |
| [Popp and Murphy, Creating audio object-focused acoustic environments for room-scale virtual reality (2022)](https://eprints.whiterose.ac.uk/id/eprint/189360/) | Instead of a recorded backdrop with music laid over it, every drop, stone and note is a thing with a place, its own rules and a sound the player can walk up to. Practical recipes, what they cost, and a music made by objects in a world. | Study |
