# Landforms and geology

Part of the [Python Desk game reference library](README.md). Licence tags: **PD**, **CC0**, **CC BY** and **CC BY-SA** items can go into the game, with credit where the tag asks, and **CC BY-NC** only while the game is non-commercial. Everything else, including **Study**, **Free to read** and **Paid**, is for ideas only. Full rules: [How to use this library](README.md#how-to-use-this-library).

> This file is the master copy. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).

**For:** whoever shapes land, cliffs, coasts, far mountains, sand or rock, and whoever checks whether they could have come about.

**First picks:** the scaling of basalt columns for sizes to copy, the survey of Japan’s sea caves for where a cave or arch may stand, and terrain from uplift and rivers for far mountains.

How to shape land from these, and how to check it, stands in [Landscape for a game](../game-landscape.md).

**How rock and coast get their shape**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Goehring and Morris, The Scaling of Columnar Joints in Basalt (2008)](https://www.physics.utoronto.ca/~nonlin/preprints/GM_JGR08.pdf) | Measured columns of many lava flows. Width and the bands across the faces grow together and shrink with faster cooling; thick flows carry straight columns below and above, with a finer, disordered band between. | Free to read |
| [Columnar Jointing (US National Park Service)](https://www.nps.gov/subjects/volcanoes/columnar-jointing.htm) | The shortest sound account, with pictures: columns have three to seven sides, stand at right angles to the surface that cooled, and a flow can show lower colonnade, entablature and upper colonnade. | PD work; check this page’s own images and text |
| [Shinohara and others, Geological Controls on Marine Cavernous Landforms (2023) (Japanese, abstract in English)](https://www.jstage.jst.go.jp/article/jgeography/132/1/132_132.33/_article/-char/en) | 76 sea caves measured along Japan. Notches come where rock is weak and lies nearly flat; caves, arches and tunnels follow cracks steeper than 30 degrees that run into the cliff. Tells you where an arch may stand. | Free to read |
| [Rocky shore morphology (Coastal Wiki)](https://marinespecies.org/traits/wiki/Rocky_shore_morphology) | How waves take a hard coast apart: they widen existing cracks, bite deepest at high water, and leave a platform that shelters the cliff behind it. Also why some cliffs plunge into deep water with no platform. | Study |
| [Fowler, Kember and Ng, Towards a theory for the formation of sea stacks (2025)](https://eprints.whiterose.ac.uk/id/eprint/235618/1/FKN_2025.pdf) | A retreating cliff can become wavy by itself, until headlands bend back and are cut off as stacks. No special crack is needed. A model to simulate, too. | CC BY |

**How land and sand settle**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Kleinhans and others, Static and dynamic angles of repose under reduced gravity (2011)](https://dare.uva.nl/id/18109ef6-2d5a-4280-9181-072ce10b5238) | Avalanches filmed on 33 low-gravity flights. At a tenth of Earth's pull loose heaps hold about 5 degrees steeper before they slip, and come to rest about 10 degrees flatter. For scree and dunes on small worlds. | Study |
| [Perron, Kirchner and Dietrich, Formation of evenly spaced ridges and valleys (2009)](https://dspace.mit.edu/handle/1721.1/64681) | Running water cuts valleys, creeping soil rounds them off, and the balance of the two sets how far apart the valleys lie. The reason real hills have a rhythm that random noise lacks. | CC BY-NC |
| [Rubin and Carter, Bedforms and Cross-Bedding in Animation (USGS)](https://cmgds.marine.usgs.gov/data/seds/bedforms/animation.html) | Computer models, photographs and films of ripples and dunes, sorted by the current that makes them. For sand that shows which way the water went, and for layers seen in a cut bank. | Study |

**Making land on a computer**

| Reference | Why it helps the game | Licence |
| --- | --- | --- |
| [Galin and others, A Review of Digital Terrain Modeling (2019)](https://www.cs.purdue.edu/homes/bbenes/papers/Galin19CGF.pdf) | The survey to start from: noise, simulated erosion and real height data compared by which landforms they can make and how real these look. Says plainly that height maps can't hold arches, overhangs or caves. | Free to read |
| [Cordonnier and others, Terrain Generation from Tectonic Uplift and Fluvial Erosion (2016)](https://www.cs.purdue.edu/homes/bbenes/papers/Cordonier16CGF.pdf) | Paint where the crust rises, let rivers cut it, and get mountains with real ridges and valleys for little computing time. The best first method for a far range that must not look like noise. | Free to read |
| [Paris, Modeling and simulating virtual terrains (PhD thesis)](https://aparis69.github.io/public_html/phd/axel-paris-phd-thesis.pdf) | Dunes, meanders, arches, overhangs and caves, each with a method. Hard and soft beds, folds and faults are set first and erosion then finds the weak ones, so the shape follows from the rock. | Free to read |
| [ÍslandsDEM, heights of all Iceland at 10 m](https://gee-community-catalog.org/projects/iceland_dem/) | Real basalt country, lava plains, fjords and table mountains, as height data to measure slopes and valley spacing from, or to use for a far horizon with credit. | CC BY |
