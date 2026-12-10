// Physics history strips: one short story per lesson part, shown at the top of the lesson.
// Each strip poses the puzzle that people actually faced, tells how it was answered, and says what the
// learner does with that idea on the stage. Rules (agreed with the Physics course thread):
// - every strip names a primary source (the historical text, a facsimile or an edition of it) and at least
//   one scholarly secondary source, each a URL that was opened when the strip was written;
// - quotations are short and come from the opened page, never from memory;
// - a story that historians dispute carries `contested`;
// - a strip never repeats a sentence of the part's textbook `margin` (tests/physics-history.test.mjs).
import { esc, richText } from './physics-stage.mjs'

export const physicsHistory = {
  'physics-measure': {
    year: 1632, when: '1632', who: 'Galileo Galilei',
    title: 'Below decks, nothing tells you the ship is moving',
    puzzle: 'If the Earth turns, why does a stone dropped from a tower land at its foot, and why does nobody feel the motion?',
    story: [
      'In the Dialogue on the two chief world systems, Galileo’s Salviati (in the English translation MacTutor quotes) shuts the reader in a cabin below decks with “gnats, flies, and such other small winged creatures”, fishes in a tub, and a bottle dripping into a narrow vessel.',
      'At anchor or under smooth sail, every one of those motions looks the same: “nor can you gather by any of them whether the ship moves or stands still.”',
      'The argument answered a real objection to a moving Earth. It also made the reference frame something the observer chooses, not something nature supplies.'
    ],
    bench: 'When you set an origin and a positive direction, you are choosing a frame. Galileo’s claim is that the laws you then write must come out the same in any frame moving steadily relative to it.',
    primary: ['Galileo · Dialogue Concerning the Two Chief World Systems (1632), the ship passage · MacTutor extract (an English translation whose translator the page does not name)', 'https://mathshistory.st-andrews.ac.uk/Extras/Galileo_Dialogue'],
    secondary: [['Machamer · “Galileo Galilei”, Stanford Encyclopedia of Philosophy (Summer 2006 archive)', 'https://plato.stanford.edu/archives/sum2006/entries/galileo/']]
  },
  'physics-graphs': {
    year: 1878, when: '1878', who: 'Étienne-Jules Marey',
    title: 'Let the motion draw its own curve',
    puzzle: 'How do you study a motion that is too fast, too brief or too tangled to watch: a pulse, a wingbeat, a stride?',
    story: [
      'The physiologist Étienne-Jules Marey built inscribing instruments that recorded movement against time as a continuous trace, and made the case for them in La méthode graphique.',
      'A trace keeps every instant in order, so a reader can see where a change is fast or slow at a glance, which a column of numbers hides.',
      'But a curve does not interpret itself. Its slope is a rate only to a reader who knows what each axis measures, and that reading is the skill this lesson trains.'
    ],
    bench: 'On the stage the position trace is drawn as the cart moves. Read the slope at a point before reading off any speed.',
    primary: ['Marey · La méthode graphique dans les sciences expérimentales (Paris: Masson), Wellcome Collection digitised copy', 'https://wellcomecollection.org/works/b9bufp7p'],
    secondary: [
      ['Braun · Marey exhibition, Université Paris Cité (Numerabilis)', 'https://numerabilis.u-paris.fr/expositions/marey/intro_en/intro07.htm'],
      ['History of Information · Marey’s graphic method', 'https://historyofinformation.com/detail.php?entryid=3817']
    ]
  },
  'physics-acceleration': {
    year: 1638, when: '1638', who: 'Galileo Galilei',
    title: 'Slow gravity down without changing its character',
    puzzle: 'A dropped ball lands in under a second. How could anyone in the seventeenth century measure how its distance grows with time?',
    story: [
      'In Two New Sciences Galileo describes a board “about 12 cubits long” with a groove, “a hard, smooth, and very round bronze ball”, and a water clock: a thin jet was caught in a glass during each descent and the water weighed on “a very accurate balance”.',
      'Having “repeated a full hundred times”, he reports that “the spaces traversed were to each other as the squares of the times”.',
      'The ramp slows the motion so it can be timed, and the argument depends on the slowing not changing the kind of motion. That assumption is worth testing, not just accepting.'
    ],
    bench: 'Distance growing as the square of time is the parabola on the position graph. Use the stage to check that doubling the time quadruples the distance from rest.',
    contested: 'Historians have doubted that Galileo could time runs to the “one-tenth of a pulse-beat” he claims. A 2025 water-clock reconstruction concluded that “such accuracy can only be achieved through repeated measurements and statistical analysis of the data”. The famous drop from the Leaning Tower of Pisa is a legend, and it is not the experiment reported here.',
    primary: ['Galileo · Two New Sciences (1638), Third Day, the inclined-plane passage, quoted in Fowler’s University of Virginia lecture', 'https://galileo.phys.virginia.edu/classes/109/lectures/gal_accn96.htm'],
    secondary: [
      ['Schirripa Spagnolo, Satta, Fina, De Angelis & Leccese · Reconstructing Galileo’s inclined plane experiments: problems of time measurements, IMEKO TC26 MetroArchaeo (2025)', 'https://iris.uniroma3.it/retrieve/2964f211-6914-4ab8-a2df-bcef04c77ab7/MetroArchaeo_Galileo_12_09.pdf'],
      ['Machamer · “Galileo Galilei”, Stanford Encyclopedia of Philosophy (Summer 2006 archive)', 'https://plato.stanford.edu/archives/sum2006/entries/galileo/']
    ]
  },
  'physics-samples': {
    year: 1360, when: '14th century', who: 'Nicole Oresme',
    title: 'A triangle that proved a theorem about motion',
    puzzle: 'A body speeds up steadily. You know only its first and last speeds. How far did it go?',
    story: [
      'In the Tractatus de configurationibus, Nicole Oresme drew time as a base line and stood the intensity of speed on it as perpendiculars, so a uniformly accelerating motion became a right triangle.',
      'The mean-speed rule had been discovered at Oxford in the 1330s. Comparing the triangle with a rectangle of the middle speed’s height gave what the Stanford Encyclopedia calls its first proof.',
      'Oresme’s figures were about the shape of a quality, not yet about measured motion. Centuries later, the same triangle sits under every straight velocity graph.'
    ],
    bench: 'Rebuild a displacement from a velocity log by adding up strips. When the velocity is a straight line, the strips fill Oresme’s triangle exactly.',
    contested: 'Oresme speaks of figures and their configurations, not explicitly of the area under a curve. Reading his triangle as an early integral is a modern interpretation.',
    primary: ['Oresme · Tractatus de configurationibus qualitatum et motuum, edited and translated in Clagett, Nicole Oresme and the Medieval Geometry of Qualities and Motions (1968) · record on Xavier University’s ORESME reading-group site', 'https://exhibit.xavier.edu/oresme_2023feb/4'],
    secondary: [['Kirschner · “Nicole Oresme”, Stanford Encyclopedia of Philosophy, §2.6', 'https://plato.stanford.edu/ENTRIES/nicole-oresme/']]
  },
  'physics-system': {
    year: 1687, when: '1687', who: 'Isaac Newton',
    title: 'The finger is also pressed by the stone',
    puzzle: 'If the horse pulls the cart and the cart pulls back just as hard, how does anything ever start moving?',
    story: [
      'Newton’s third law comes with homely examples: “If anyone presses a stone with a finger, the finger is also pressed by the stone”, and a horse drawing a stone on a rope “will (so to speak) also be drawn back equally toward the stone”.',
      'The two forces of a pair act on different bodies, so they never appear together on one free-body diagram and can never cancel each other.',
      'Whether the horse speeds up depends only on the forces on the horse: the ground’s push forward against the rope’s pull back.'
    ],
    bench: 'Choose a system, then keep only the forces on it. Every force you leave out has its partner on some other body.',
    primary: ['Newton · Philosophiae naturalis principia mathematica (1687), Axioms, Law III · Library of Congress digitised copy', 'https://www.loc.gov/item/2021667054/'],
    secondary: [['Capecchi · “Newton’s Laws of Motion”, Encyclopedia 3(2), 705–720 (2023), quoting the Cohen–Whitman translation', 'https://www.mdpi.com/2673-8392/3/2/51/htm']]
  },
  'physics-components': {
    year: 1586, when: '1586', who: 'Simon Stevin',
    title: 'A wreath of spheres that refuses to turn',
    puzzle: 'A long gentle slope and a short steep one meet at a peak. What load on each side balances the other?',
    story: [
      'In De Beghinselen der Weeghconst, Simon Stevin hung a closed loop of fourteen spheres over a triangle whose two slopes differ in length.',
      'If the loop started to turn, it would come back to the same arrangement and turn forever; Stevin rejected that perpetual motion, so “the wreath will not begin to rotate by itself”.',
      'Cut away the hanging part and four spheres on the long slope still balance two on the short one. The pull along a slope per unit weight is therefore inversely proportional to the slope’s length, a result Minnaert connects to the parallelogram of forces.'
    ],
    bench: 'Tilt the axes to lie along the slope. The weight’s component along the slope is the pull that Stevin’s spheres balance.',
    primary: ['Stevin · De Beghinselen der Weeghconst (Leiden, 1586) · ECHO facsimile, Max Planck Institute for the History of Science', 'https://echo.mpiwg-berlin.mpg.de/content/scientific_revolution/stevin/stevi_weegc_085_nl_1586'],
    secondary: [
      ['Minnaert · “Stevin, Simon”, Complete Dictionary of Scientific Biography', 'https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/stevin-simon'],
      ['Linda Hall Library · Scientist of the Day: Simon Stevin', 'https://www.lindahall.org/about/news/scientist-of-the-day/simon-stevin/']
    ]
  },
  'physics-contact': {
    year: 1699, when: '1699 and 1781', who: 'Guillaume Amontons, Charles-Augustin Coulomb',
    title: 'Friction ignores how much surface touches',
    puzzle: 'Why should a brick resist sliding just as much on its narrow face as on its broad one?',
    story: [
      'Guillaume Amontons told the Paris Académie in 1699 that friction is proportional to the load and does not depend on the apparent area of contact, about one third of the load for the greased pairs he tested. The claim seemed strange enough that the Académie had it checked.',
      'Leonardo da Vinci had recorded the same regularities, with a ratio nearer one quarter, in notebooks that stayed unpublished.',
      'Charles-Augustin Coulomb’s prize memoir of 1781 separated friction at rest from friction in motion, and found that friction at rest depends on how long the surfaces have been in contact.'
    ],
    bench: 'Push the box and watch static friction match your push until it reaches its limit. The drop to kinetic friction at the slip is Coulomb’s distinction.',
    primary: ['Coulomb · Théorie des machines simples, en ayant égard au frottement de leurs parties (Paris: Bachelier, 1821 edition) · HathiTrust', 'https://catalog.hathitrust.org/Record/001478467'],
    secondary: [
      ['Singer · “Friction’s founding fathers”, MRS Bulletin 24(12) (1999)', 'https://link.springer.com/content/pdf/10.1557/S0883769400053756.pdf'],
      ['Gillmor · “Coulomb”, Dictionary of Scientific Biography · MacTutor copy', 'https://mathshistory.st-andrews.ac.uk/DSB/Coulomb.pdf'],
      ['Popova & Popov · “The research works of Coulomb and Amontons and generalized laws of friction”, Friction 3 (2015)', 'https://link.springer.com/article/10.1007/s40544-015-0074-6']
    ]
  },
  'physics-circular': {
    year: 1659, when: '1659 and 1679', who: 'Christiaan Huygens, Robert Hooke',
    title: 'Is the pull outward or inward?',
    puzzle: 'A stone whirled on a sling seems to pull outward. Why does physics say its acceleration points in?',
    story: [
      'In a 1659 manuscript, De vi centrifuga, published only in 1703, Christiaan Huygens showed that a whirled body’s tendency to recede from the centre grows as the square of its speed and falls as the radius grows.',
      'In letters of 1679, Robert Hooke proposed to Newton that an orbit be compounded from straight tangential motion and an attraction toward the centre, the inward picture this lesson uses.',
      'Both had the same v²/r. Huygens measured the pull the whirler feels on the string; Hooke described what the string does to the stone. In the ground’s frame only the inward force acts on the stone.'
    ],
    bench: 'Cut the string at any instant and the puck leaves along the tangent: the straight motion Hooke started from. The inward pull is what bends that line into a circle.',
    contested: 'How much Newton’s orbital dynamics owed to Hooke’s letters was disputed at the time and is still argued over by historians.',
    primary: ['Huygens · De vi centrifuga, in Oeuvres complètes, tome XVI · DBNL', 'https://www.dbnl.org/tekst/huyg003oeuv16_01'],
    secondary: [
      ['Bos · “Huygens”, Dictionary of Scientific Biography · MacTutor copy', 'https://mathshistory.st-andrews.ac.uk/DSB/Huygens.pdf'],
      ['Nauenberg · “Robert Hooke’s seminal contribution to orbital dynamics”, Physics in Perspective 7 (2005)', 'https://link.springer.com/content/pdf/10.1007%2Fs00016-004-0226-y.pdf']
    ]
  },
  'physics-work': {
    year: 1829, when: '1829', who: 'Gaspard-Gustave Coriolis',
    title: 'An engineer gives work its name',
    puzzle: 'What single number measures what a machine does for you, whatever the machine?',
    story: [
      'In Du calcul de l’effet des machines (1829), Gaspard-Gustave Coriolis, inspired by Lazare Carnot, set out mechanics as general principles for the economy of motors and machinery.',
      'He gave the French word travail its technical meaning, and applied the name force vive to one half of mV², which Costabel calls “a simple matter of coefficient” that tidied the general equations of dynamics.',
      'With the half in place, the work done on a body equals its change in ½mv². That is the theorem this stage turns into a line integral.'
    ],
    bench: 'Watch the shaded area under F·T̂ grow along the path: that area is Coriolis’s travail, and the kinetic-energy graph rises by exactly the same amount.',
    primary: ['Coriolis · Du calcul de l’effet des machines (Paris: Carilian-Goeury, 1829) · catalogue record, Czech National Library of Technology', 'https://tech.knihovny.cz/Record/ntk.STK01-000602300'],
    secondary: [['Costabel · “Coriolis, Gaspard Gustave de”, Dictionary of Scientific Biography · MacTutor copy', 'https://mathshistory.st-andrews.ac.uk/DSB/Coriolis.pdf']]
  },
  'physics-energy': {
    year: 1740, when: '1740', who: 'Émilie du Châtelet',
    title: 'Does a moving body carry v or v²?',
    puzzle: 'Double a ball’s speed. Does it carry twice as much “force”, or four times as much?',
    story: [
      'For decades natural philosophers argued over the measure of a moving body’s force: the Cartesian quantity of motion, mv, or Leibniz’s vis viva, mv².',
      'In her Institutions de physique (1740), Émilie du Châtelet sided with Leibniz. Drawing on Willem ’s Gravesande’s experiments, in which brass balls dropped from different heights left imprints of different depths in clay, she argued that vis viva depends on the square of the speed. The stand led to a public dispute with Mairan.',
      'Both measures survive. mv is the momentum of the next lesson; ½mv² is the kinetic energy here, which is conserved when only gradient forces do work.'
    ],
    bench: 'On the energy landscape, the gap between the energy line and the potential is ½v² per kilogram. Double the speed and that gap grows fourfold.',
    contested: 'Popular accounts often credit du Châtelet herself with the clay experiment and give it a precise date. The sources here say she drew on ’s Gravesande’s experiments, and they disagree about when he first described his apparatus.',
    primary: ['Du Châtelet · Institutions de physique (1740) · digitised copy, Max Planck Institute for the History of Science (ECHO)', 'https://echo-old.mpiwg-berlin.mpg.de/content/mpiwglib/mpiwg/chatelet_institutions_1740/sources.zpt'],
    secondary: [
      ['“Émilie du Châtelet”, Stanford Encyclopedia of Philosophy', 'https://plato.stanford.edu/entries/emilie-du-chatelet/'],
      ['Musielak · “Emilie du Châtelet and Euler: a rare convergence on the hypotheses of physics”, arXiv:2212.12665', 'https://arxiv.org/pdf/2212.12665'],
      ['Europa-Universität Flensburg, HistoLab · ’s Gravesande’s falling-ball apparatus, reconstructed', 'https://www.uni-flensburg.de/en/working-group-physics/histolab/thematical-subsections/mechanics/demonstration-experiment-on-kinematics-on-the-model-of-s-gravesande']
    ]
  },
  'physics-impulse': {
    year: 1668, when: '1668 and 1687', who: 'Christopher Wren, Isaac Newton',
    title: 'Hard bodies, springy bodies, and what survives a collision',
    puzzle: 'Two bodies collide and both speeds change. Is anything left exactly as it was?',
    story: [
      'On 17 December 1668 Christopher Wren’s paper “The law of nature concerning the collision of bodies” was read to the Royal Society and printed in Philosophical Transactions the next month. John Wallis’s account of the general laws of motion sits beside it in the Society’s papers.',
      'In the Principia, Newton reports colliding the bobs of two pendulums himself, and refers to Wren and Huygens for elastic bodies and to Wallis for hard ones.',
      'Those two ideals are the ends of the restitution slider: e = 1 keeps kinetic energy, e = 0 makes the bodies move on together, and momentum is kept in both.'
    ],
    bench: 'Slide e from 0 to 1 in the eigenbasis. The momentum coordinate never moves; only the relative-motion coordinate is flipped and scaled.',
    primary: ['Wren · Lex naturae de collisione corporum (1668), Royal Society Classified Papers CLP/3i/43 · Science in the Making', 'https://makingscience.royalsociety.org/items/clp_3i_43/paper-lex-naturae-de-collisione-corporum-the-law-of-nature-concerning-the-collision-of-bodies-by-christopher-wren'],
    secondary: [['Capecchi · “Newton’s Laws of Motion”, Encyclopedia 3(2), 705–720 (2023)', 'https://www.mdpi.com/2673-8392/3/2/51/htm']]
  }
}

// The timeline marks every strip in the course, so a learner sees where this idea sits among the others.
const span = [1300, 1900]
const ticks = [1300, 1400, 1500, 1600, 1700, 1800, 1900]
const placeOf = year => 12 + (year - span[0]) / (span[1] - span[0]) * 296

export function timelineMarkup(partId, entries = physicsHistory) {
  const here = entries[partId]
  const dots = Object.entries(entries).filter(([id]) => id !== partId)
    .map(([, entry]) => `<circle class="story-dot" cx="${placeOf(entry.year).toFixed(1)}" cy="14" r="3"/>`).join('')
  return `<svg class="story-timeline" viewBox="0 0 320 30" aria-hidden="true" focusable="false">
    <line class="story-axis" x1="12" y1="14" x2="308" y2="14"/>
    ${ticks.map(year => `<line class="story-tick" x1="${placeOf(year)}" y1="10" x2="${placeOf(year)}" y2="18"/>` +
      `<text class="story-year" x="${placeOf(year)}" y="29">${year}</text>`).join('')}
    ${dots}<circle class="story-here" cx="${placeOf(here.year).toFixed(1)}" cy="14" r="5.5"/></svg>`
}

const cite = ([label, url]) => `<a href="${esc(url)}" rel="noopener noreferrer">${esc(label)}</a>`

export function historyMarkup(partId) {
  const entry = physicsHistory[partId]
  if (!entry) return ''
  const id = 'story-' + esc(partId)
  return `<aside class="physics-story" aria-labelledby="${id}" data-physics-story="${esc(partId)}">
    <div class="story-when">${timelineMarkup(partId)}<p class="story-kicker"><span>${esc(entry.when)}</span> · ${esc(entry.who)}</p></div>
    <h3 id="${id}">${esc(entry.title)}</h3>
    <p class="story-puzzle"><strong>The puzzle.</strong> ${richText(entry.puzzle)}</p>
    <p>${richText(entry.story[0])}</p>
    <details class="story-more"><summary>The rest of the story and its sources</summary>
    ${entry.story.slice(1).map(sentence => `<p>${richText(sentence)}</p>`).join('')}
    ${entry.contested ? `<p class="story-contested"><strong>Contested.</strong> ${esc(entry.contested)}</p>` : ''}
    <ul class="story-sources">
      <li><span class="story-source-kind">Primary source</span> ${cite(entry.primary)}</li>
      ${entry.secondary.map(source => `<li><span class="story-source-kind">Scholarship</span> ${cite(source)}</li>`).join('')}
    </ul></details>
    ${entry.bench ? `<p class="story-bench"><strong>On the bench.</strong> ${richText(entry.bench)}</p>` : ''}
    </aside>`
}
