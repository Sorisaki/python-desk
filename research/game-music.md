# Making music for a game, and reviewing it

A start page for whoever composes, produces, mixes or reviews. It should get you from an idea to a sound in a minute and stop you from relearning what others found out the hard way. It doesn't tell you what to write. Everything here serves the place, the play and the feeling the game is after, and any habit below may be broken on purpose.

**Where to look:** [Instruments of the world](game-library/instruments.md) starts from the sound you need. [Music theory](game-library/music-theory.md) has tunings, modes and rhythm cycles. [Making the music](game-library/making-music.md) has timing, mixing, treatments and other people's ways of building a piece. [World traditions](game-library/world-traditions.md) holds interlocking and regional instruments (such as Andean *siku*, Ainu *tonkori*, Māori *taonga pūoro*, and RomArchive *Muzika*), and [Biomes and phenomena](game-library/biomes-phenomena.md) holds physical acoustics (thin-air Mars attenuation and pressure-scaled Minnaert bubbles). The game's own music page and `KNOWLEDGE.md` say what holds in that world, and what tools it has.

## From idea to finished piece

1. **Stand in the place.** What is it made of, what moves there and how fast, what does the player do, what do the light and the people say? Talk with whoever builds and lights it. A cause in the world, such as a tide or a pressure, should be felt in sound, light and movement together, not decorated three times.
2. **Find one idea** you can hum, tap or say in a sentence, and one odd thing nobody else would have done. Look at an instrument and a way of building a piece that you have never used, then take what serves best, an old friend included.
3. **Sketch ten to thirty seconds** and listen, or have it listened to. Make two or three that differ in kind, and throw most away. Don't polish a sketch.
4. **Write the parts so that they need little mixing.** Give each its own register, moment and place. Decide who leads, and let the others lean back. If two parts fight, take one out before you reach for a knob.
5. **Make it breathe** (below). Then **mix**, then **master**, in that order. A fault goes back to the step it came from.
6. **Build it for the game:** stems that add up to the mix, tails that ring across the loop's join, a chart of beats, chords and good moments to leave, so that the game can start, answer and change the music in time.
7. **Fresh ears.** Someone who didn't write it goes through the [review sheet](#reviewing). Fix, then ask someone new.

## A workshop where an idea is heard in a minute

An agent that must build a synthesiser before it hears a note will write the first thing that works. So give each game these six things before its second piece, and mend them when they get in the way. The Silent Giant has them in `Audio/` (on its branch until its first pull request lands); copy from there.

| What | There | Why |
| --- | --- | --- |
| A list of instruments that says what each is good for and corrects its tuning and its late attack | `kit.py list` | Nobody loses an hour to a flute that speaks 80 ms late |
| A few bars as plain text, turned into sound and a short report | `try.py new idea.txt`, `try.py idea.txt` | Three sketches that differ in kind cost less than one argument |
| Ways to turn a sound into something else: stretched, spoken, played through a gong, echoed | `strange.py` | The odd, personal thing often starts here |
| One tiny runnable sketch for each way of building a piece: phasing, additive layers, unequal beats, one note, breath, clocks that drift | `sketches/school_*.txt` | Try a school by changing it, not by reading about it. They are starting points, not styles to choose from |
| Players with hands: strong and weak strokes, wandering time, a place in the room | `players.py` | The feel is in one place, so every piece gets it and any piece can change it |
| Measurements under the headings of the review sheet, for a mix and its stems | `review.py` | Faults are found before anyone's ears are spent |

A finished piece leaves the workshop as a mix, its stems with their tails, and a chart of bars and beats. Print it at 24 bits and keep the script that made it.

## What makes it feel played

- **Place notes by when they are felt, not by where the file starts.** A bowed bass may speak 60 ms after its recording begins, a drum 1 ms. Uncorrected, this is what most often makes sampled music stumble. ([Sound On Sound](https://www.soundonsound.com/techniques/sampled-orchestra-part3), [Danielsen](https://jyx.jyu.fi/bitstream/handle/123456789/63979/where%20is%20the%20beataccepted.pdf))
- **People wander, they don't scatter.** Each stroke is off by nearly as much as the last, and loudness drifts along. Random jitter on every note sounds like a fault. ([Hennig](https://doi.org/10.1371/journal.pone.0026457))
- **Players have habits:** a small lean that returns every bar or two, the same each time. A groove can hold several at once, one player straight, one swung, one dragging, as long as each is faithful to its own. ([Räsänen](https://doi.org/10.1371/journal.pone.0127902), [Hein on Dilla](https://ethanhein.substack.com/p/dilla-time))
- **Keep the drums steady among themselves,** and the busier the music, the less looseness it bears. ([Senn](https://www.frontiersin.org/articles/10.3389/fpsyg.2017.01709/full))
- **Phrases arch.** Press on a little into the end, settle on the first beat, let one voice speak while others make room, and stop sometimes. A bar where everybody drops out is worth more than another layer.
- **Never the same stroke twice.** Several takes, changing force, real breaths, slides and releases.
- **Funk is mostly gaps.** A bass that leaves the beat after the first one empty, dry muted answers, and patience.

## Mixing

In this order, and turning things down before turning anything up:

1. **Balance** with everything flat, at one listening level, at the quietest and the fullest moment.
2. **Room for each:** cut a little where a part doesn't lead (often 200-500 Hz), keep what lies below about 100 Hz in the middle and to one part at a time. Let one part step aside for a moment while another strikes.
3. **Stage.** Give every player a place from left to right *and* from near to far. Level and panning alone give a flat picture. Distance is early echoes from the walls that fit the place, fewer highs, a softer attack and more room. ([Katz](https://www.digido.com/portfolio-item/depth-and-dimension/), [Bonedo, German](https://bonedo.de/artikel/5-profi-tipps-fuer-mehr-raeumlichkeit-im-mix)) Everyone stands in the same room unless there is a reason.
4. **Movement:** levels follow the phrase. A mix that never changes is unfinished.
5. **Check** in mono, on headphones, quietly, next to a reference you trust, and together with the game's own sounds.

Simple often wins: in one listening test, a mix made only of level, panning and a little equalising and compression beat the elaborate one ([Maile, German](https://curdt.home.hdm-stuttgart.de/PDF/Maile.pdf)).

## Mastering

Mastering makes a set of pieces one family, and is no place for repairs. Leave the peaks alone and turn the piece down instead of squeezing it; keep true peak under -1 dB. Match loudness by place, not all to one number, and compare bright and dark across the whole set. The whole game together is usually near -24 LUFS at home ([ITU](https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BS.2434-2018-PDF-E.pdf)), so music alone has room to be quiet. Keep 24-bit files. Render loops so that every tail runs over the join, and listen to the join.

## Round the listener

Surround is worth having where a direction *means* something, and it isn't free.

**What is known.** With real loudspeakers round the player, surround was preferred to stereo and players did better. On headphones, virtual surround through a general head model did no better than stereo, and several players disliked what it did to the tone ([Rees-Jones](https://etheses.whiterose.ac.uk/id/eprint/23687/)). Headphones that follow the head helped where finding a sound was the task; elsewhere often not ([Hedke](https://pub.dega-akustik.de/DAGA_2017/data/articles/000368.pdf)). Which 3D tool sounds best depends on the piece ([Zhang and Pras](https://eprints.whiterose.ac.uk/id/eprint/213771/)). In our own test, putting a whole band round the head took 3 to 5 dB out of the bass until it was corrected.

**So, as decided:** the owner compared stereo, only the place round the listener, and everybody round the listener, on three pieces, and preferred the place version of each. Direction is for where it means something; the aim is a world that feels alive and is a pleasure to be in.

- **Things in the world** are single sources at their real place: water, creatures, machines, footsteps. Turning must turn them.
- **The band** stays in ordinary stereo, with its depth, low notes and punch whole.
- **What belongs to the place** may leave the band and stand in the world: a cave's breath behind you, a voice that wanders, an answer from the machine you touched. Give such a part its own mono stem. It can then be walked up to, which is the best reason to do it ([Popp and Murphy](https://eprints.whiterose.ac.uk/id/eprint/189360/)).
- **Lows stay in the middle.** Nobody can point at them, and they lose most.
- **Ask what the player listens on.** A head model is for headphones only. Loudspeakers need ordinary panning, over as many as there are. Offer both, and make sure that one is never fed to the other.
- **Never hide a clue in direction alone.** Many will play in stereo, and some hear with one ear.

To decide for a piece, render it three ways (stereo, only the place round you, everybody round you), match the loudness, and let someone listen on headphones without knowing which is which.

## Woven into the game

- The player's own sound comes at once. The music answers on its next beat, in its present chord. Machines and bells share the key.
- Change by carrying something across: a held note, the pulse, the sound of the place. A bare crossfade between two pieces is the last choice.
- Start everything that must be together from the engine's musical clock (Quartz in Unreal). Keep the *decisions*, what plays and when it may change, in plain code that can be tested without the engine.
- Not always a tune. Silence, and a place's own sound tuned to the music, are part of the score.
- Each touch must tell the player something true or let them feel what they did. If taking it out loses neither, take it out.
- Learn how a tradition builds music; don't take its songs. Nothing sacred, nothing worn as a costume. Credit every recording, and check its licence before it goes in.

## What an agent can and can't judge

Tools can measure timing, tuning, clicks, loudness, balance, width, mono loss and sameness. A model that hears can judge character, and helps most with blind pairs at equal loudness; it also invents faults, so check its times against the sound. Neither can say that a piece is beautiful. The owner's ear settles that. Say which of the three a claim comes from.

**The hearing model hears in mono.** Gemini 4 Neon says so itself, and in a blind test it couldn't tell a new stage from the old one. The game isn't mono; only this reviewer is. It can still judge near and far, tone, timing and what covers what. For left and right, width, and anything round the listener:

1. Measure it: balance between the sides, likeness of left and right in each part of the range, what is lost in mono.
2. Give the model one file per ear or per direction, and ask how they differ.
3. Leave the verdict to a person on headphones, and write "sound stage: not heard" in the review until then.

## Reviewing

For whoever listens: an agent that can hear, the composer going back over their own work, or the owner. Go through every heading. "Nothing to say" is an answer, a heading left out is not. A review that only says whether you like it can't be used.

**Before you listen.** Run the game's own measurements (in The Silent Giant: `Audio/review.py`). They measure what can be measured under these same headings. A line with `!` is a fault. A line with `?` is a choice, fine if it was meant. Read it *after* your first listen, so it doesn't tell your ears what to hear.

**How to listen.** First once through without stopping, with the place in mind, and write one line: what was I doing, where was I? Then once for each group of headings. Give the time for everything you name ("0:41, the low drum"). Compare versions at the same loudness, because the louder one always seems better, and don't let the listener know which is new. Put one old piece in the pile that you know well: if the verdict on it swings, trust the rest less.

### The piece

| Heading | Ask |
| --- | --- |
| **Fit** | Which place is this, and what happens there? Would you know it from a neighbour's? Does it lift what the player sees and does, or ask to be listened to instead? |
| **Idea** | Is there one, and can you hum or tap it afterwards? What is the odd, personal thing in it that nobody else would have written? |
| **Form** | Where does it go? Where does it turn, and is that prepared or random? Does tension build and let go? Too busy or too bare, and when? |
| **Harmony and melody** | Does the mode or the clash say what the place says? Do lines breathe and have a shape? Is any note simply wrong, as against rough on purpose? |
| **Arrangement** | Why these instruments? Who leads at each moment, and does everyone else make room? Is any part there out of habit? Would taking one out help? |
| **Variety** | Heard ten times round, what starts to annoy? What do you still find? |

### The playing

| Heading | Ask |
| --- | --- |
| **Timing** | Do the parts land together where they should? Tap along: where does your hand lose it? Is there a pocket, a shared lean? Which strike stumbles, which is stiff as a machine? Do slow instruments speak in time? In free music: are the gaps alive or arbitrary? |
| **Touch** | Do repeated strokes differ as a hand's would? Does loudness follow the phrase? Do breath, bow and string sound played, with beginnings, middles and ends? |
| **Tuning** | Do the instruments agree with each other and with the home note? Where an instrument keeps its own tuning, does that sound like character or like a mistake? |

### The sound

| Heading | Ask |
| --- | --- |
| **Sound quality** | Clicks, hiss, hum, cut-off tails, warble from stretching, a note that repeats exactly, a recording that sounds small or cheap beside the others? |
| **Mix** | What is masked, and by what? Mud (200-500 Hz), honk (500-1500), harshness (2-5 kHz), dullness? Is the bass one clear thing? Are the levels right at the quietest and at the fullest moment? |
| **Sound stage** | Close your eyes and point: where is each player, left to right and near to far? Are they in the same room? Is the middle clear, is the width real, or is it a wide blur? Does what stands round the listener belong there, and does it turn with the world? Does it hold up on one speaker, and on headphones? |
| **Master** | Loudness beside the other pieces, true peak under -1 dB, room left to swell? Is the balance of dark and bright one family with the others? Any squeezing you can hear? |

### In the game

| Heading | Ask |
| --- | --- |
| **Seams** | Can you hear the loop join? A layer entering, a door to the next piece? Does every tail ring out? |
| **With the world** | Played together with the place's own sounds, footsteps and machines: does it leave them room, answer them, share their pitch and beat? Is a clue ever hidden, or given away? |
| **The senses** | Does what is heard have the same cause, weight and pace as what is seen? |
| **Whose music** | New music, or too near to a tune, a film or a tradition's own piece? Anything sacred, any instrument used as a costume? Every recording credited and allowed in the game? |

### What to hand back

1. For each heading: a mark from 1 (broken) to 5 (I'd leave it alone), one or two sentences and the times.
2. **The three changes that would help most**, in order, each one a thing somebody can do ("the flute at 0:41 is dry: put it in the same room").
3. **What must not be touched.** The composer will otherwise mend the best part away.
4. What you couldn't judge, and how sure you are of the rest.

The composer decides. A note that would make the piece safer but plainer is turned down, with the reason written next to it. The owner's ear settles whether it is good.
