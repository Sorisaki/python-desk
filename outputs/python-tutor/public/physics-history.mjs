// Physics history strips: one short story per lesson part, shown at the top of the lesson.
// Each strip poses the puzzle that people actually faced, tells how it was answered, and says what the
// learner does with that idea on the stage. Rules (agreed with the Physics course thread):
// - every strip names a primary source (the historical text, a facsimile or an edition of it) and at least
//   one scholarly secondary source, each a URL that was opened when the strip was written;
// - quotations are short and come from the opened page, never from memory;
// - a story that historians dispute carries `contested`;
// - a strip never repeats a sentence of the part's textbook `margin` (tests/physics-history.test.mjs).
import { oerstedApparatus } from './physics-compass.mjs'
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
    secondary: [['Capecchi · “Newton’s Laws of Motion”, Encyclopedia 3(2), 705–720 (2023)', 'https://www.mdpi.com/2673-8392/3/2/51/htm']]  },
  'physics-repeat-motion': {
    year: 1638, when: '1602 and 1638', who: 'Galileo Galilei',
    title: 'Can a swinging weight keep time?',
    puzzle: 'A pendulum’s swings die away. If each smaller swing took less time, a pendulum would be useless as a clock. Do they?',
    story: [
      'In Two New Sciences Galileo has Salviati claim that each vibration, “whether of ninety, fifty, twenty, ten, or four degrees occupies the same time”. Sagredo then shows how to find a cord’s length by counting its vibrations against a cord of known length.',
      'Galileo also gives the scaling: the times of swing go as the square roots of the lengths, so “the lengths are to each other as the squares of the times”.',
      'Modern reconstructions treat the equal-time claim as an approximation that holds only for small swings, which is why a pendulum clock’s amplitude has to be kept small.'
    ],
    bench: 'Shrink the amplitude slider and the period stays put: the phasor turns at the same rate whatever its length. That is exactly true for the ideal model on the stage, and only approximately true for a real pendulum.',
    contested: 'Vincenzo Viviani’s 1654 life of Galileo says the law came from watching a lamp swing in Pisa Cathedral in 1583. The Museo Galileo presents the story with the warning that such episodes may be “merely part of the legend”. Palmieri’s study of the pendulum experiments begins from the modern fact that “simple pendulums are not isochronous”.',
    primary: ['Galileo · Two New Sciences (1638), the pendulum passages (Crew and de Salvio translation), in Fowler’s University of Virginia edition', 'https://galileoandeinstein.phys.virginia.edu/tns_draft/tns_061to108.html'],
    secondary: [
      ['Palmieri · “A phenomenology of Galileo’s experiments with pendulums”, British Journal for the History of Science 42(4), 479–513 (2009)', 'https://www.cambridge.org/core/journals/british-journal-for-the-history-of-science/article/phenomenology-of-galileos-experiments-with-pendulums/494C00BA710DB3244C683CDE216457B9'],
      ['Museo Galileo · Galileo’s first researches on time, the pendulum and the Pisa lamp', 'https://brunelleschi.imss.fi.it/pencil/eng/html/Time/02%20PrimeRicerche.htm']
    ]
  },
  'physics-spring-motion': {
    year: 1678, when: '1676 and 1678', who: 'Robert Hooke',
    title: 'A law hidden in an anagram',
    puzzle: 'Springs drive watches. Why should a balance spring keep steady time when its swings grow small as the watch runs down?',
    story: [
      'In 1676 Hooke printed a scrambled string of letters at the end of a book on helioscopes, to claim priority without revealing anything. In Lectures de potentia restitutiva (1678) he unscrambled it: “Vt tensio sic vis; That is, The Power of any Spring is in the same proportion with the Tension thereof”.',
      'He drew the consequence for timekeeping: the vibrations “shall be of equal duration whether they be greater or less”.',
      'That is the linearity argument in words. Force proportional to stretch makes the motion scale with the release, so the clock does not care how far the spring is wound.'
    ],
    bench: 'Switch the release from 4 cm to 8 cm: the trace doubles and the period does not move. Then add damping and watch the eigenvalues leave the imaginary axis: Hooke’s rule survives friction, but the steady period becomes a decaying one.',
    primary: ['Hooke · Lectures de potentia restitutiva, or Of spring (London, 1678), transcription in the Early English Books Online Text Creation Partnership, Oxford Text Archive A44322', 'https://ota.bodleian.ox.ac.uk/repository/xmlui/handle/20.500.12024/A44322?show=full'],
    secondary: [
      ['MacTutor · Robert Hooke quotations: the 1676 anagram and its 1678 solution', 'https://mathshistory.st-andrews.ac.uk/Biographies/Hooke/quotations/'],
      ['Hooke · Lectures de potentia restitutiva (1678), page images, Internet Archive', 'https://archive.org/details/bim_early-english-books-1641-1700_lectures-de-potentia-res_hooke-robert_1678']
    ]
  },
  'physics-wave-travel': {
    year: 1759, when: '1747 to 1759', who: 'Jean d’Alembert, Leonhard Euler, Daniel Bernoulli, Joseph-Louis Lagrange',
    title: 'A string made of beads',
    puzzle: 'A plucked string can take almost any shape. Can every one of those shapes be built from simple sine waves?',
    story: [
      'In 1747 d’Alembert wrote the vibrating string as a partial differential equation and found its general solution as two shapes travelling in opposite directions. Euler extended it to kinked starting shapes, and in 1753 Daniel Bernoulli argued that every motion is a sum of a fundamental sine and its harmonics.',
      'The argument that followed was, in one modern account, “somewhat bitter”. Nobody yet knew how to find the coefficients of Bernoulli’s sum, or whether an arbitrary shape had one.',
      'The young Lagrange, in his 1759 memoir on the propagation of sound, took a different route: a string of n masses joined by weightless threads. He solved the n equations, then let n grow without bound. In modern words he diagonalised the matrix of the bead system and proved the solutions converge to the string’s.'
    ],
    bench: 'Go from 2 beads to 40. The eigenvectors stay sampled sines, the frequencies bend away from the ideal straight line only at short wavelengths, and a projected pulse travels at the wave speed: Lagrange’s limit, in miniature.',
    contested: 'Who was right is still weighed. One recent analysis concludes that “D’Alembert was both right and wrong”: he doubted kinked starting shapes, Euler accepted them, and Bernoulli could not yet compute the coefficients of his sums.',
    primary: ['Lagrange · “Recherches sur la nature et la propagation du son”, Miscellanea Taurinensia I (1759), reprinted in Œuvres de Lagrange, ed. Serret, vol. 1 (Paris, 1867), BnF catalogue record', 'https://catalogue.bnf.fr/ark:/12148/cb41682102r'],
    secondary: [
      ['MacTutor · Joseph-Louis Lagrange biography (the n-mass model of the string)', 'https://mathshistory.st-andrews.ac.uk/Biographies/Lagrange/'],
      ['Villarini · “Lagrange’s discrete model of the wave equation in dimension greater than one”, arXiv:2307.06347', 'https://arxiv.org/abs/2307.06347'],
      ['Ciblak · “Resolution of the 300-year-old vibrating string controversy”, arXiv:1803.05287', 'https://arxiv.org/abs/1803.05287']
    ]
  },
  'physics-wave-superpose': {
    year: 1801, when: '1800 to 1802', who: 'Thomas Young',
    title: 'Waves that unite their motions',
    puzzle: 'Two waves arrive at the same place at the same time. Does one push the other aside, or do they simply add?',
    story: [
      'Young came to light through sound. In 1800 he set out what he called “a close and material analogy between light and sound”, and he knew from music that two notes heard together can swell and fade.',
      'In his Bakerian Lecture, read to the Royal Society on 12 November 1801, he made the addition a proposition: when two undulations from different origins coincide in direction, “their joint effect is a Combination of the Motions belonging to each.”',
      'His first corollary turned it into a test. Send two parts of one wave along paths of different length: where the difference is half a wave they destroy each other, and where it is a whole wave they double. Cancellation, not collision, became the signature of a wave.'
    ],
    bench: 'Make the second pulse inverted, then upright. The displacements and the velocities each add, point by point: Young’s combination of motions, with the energy that the sum hides in plain sight.',
    contested: 'The theory had, in one historian’s words, “limited success” when it appeared; its acceptance came later, through Fresnel’s work after 1815.',
    primary: ['Young · “On the Theory of Light and Colours”, the Bakerian Lecture, Philosophical Transactions 92 (1802), 12–48 (Project Gutenberg transcription)', 'https://www.gutenberg.org/cache/epub/79490/pg79490-images.html'],
    secondary: [
      ['Morizot · “The wavelength of light as Thomas Young invented it”, arXiv:2609.24793 (Archive for History of Exact Sciences, 2026)', 'https://arxiv.org/pdf/2609.24793']
    ]
  },
  'physics-wave-nodes': {
    year: 1677, when: '1673 to 1701', who: 'William Noble, Thomas Pigot, John Wallis, Joseph Sauveur',
    title: 'Paper riders on a trembling string',
    puzzle: 'Sound one string and a second string tuned an octave higher starts to hum by itself. Does all of it move, or only parts?',
    story: [
      'At Oxford in the 1670s, William Noble and then Thomas Pigot hung small bits of paper on a string and sounded a neighbouring string. Wallis reported it to the Royal Society in March 1677: the string split into trembling segments, while certain points stayed still.',
      'He was careful about credit. The effect was “first of all, (that I know of) discovered by Mr. William Noble”, and Pigot found it again independently.',
      'In 1701 Joseph Sauveur gave the Paris Academy the general account: a string vibrates in whole-number parts, separated by still points he called noeuds, and these harmonics sound together in every musical tone and shape its timbre. He also used beats between two pipes to measure frequencies outright.'
    ],
    bench: 'Touch the middle lightly. The odd modes, with their antinode at the middle, are struck out, and the string rings an octave higher: the paper riders’ experiment in projection coefficients.',
    contested: 'Priority is muddled. Sauveur apparently did not know of the Oxford paper riders until someone in his audience raised Wallis’s report, and Huygens had already noticed that touching a string at these points gives higher notes.',
    primary: ['Wallis · “Letter to the Publisher, Concerning a New Musical Discovery”, Philosophical Transactions 12 (1677), transcription', 'https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-101761/'],
    secondary: [
      ['Royal Society · Wallis to Oldenburg, 14 March 1677, on the nodes of a string (manuscript record)', 'https://makingscience.royalsociety.org/items/el_w2_36'],
      ['Dostrovsky · “Sauveur, Joseph”, Complete Dictionary of Scientific Biography', 'https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/sauveur-joseph'],
      ['Fix · “A Science Superior to Music: Joseph Sauveur and the Estrangement between Music and Acoustics”, Physics in Perspective 17 (2015)', 'https://link.springer.com/article/10.1007/s00016-015-0164-x']
    ]
  },
  'physics-wave-sound': {
    year: 1842, when: '1842 to 1845', who: 'Christian Doppler, C. H. D. Buys Ballot',
    title: 'Trumpeters on a train',
    puzzle: 'A source moves toward you while it sounds a steady note. Does the note you hear change, and if so, why?',
    story: [
      'On 25 May 1842 Christian Doppler read a paper in Prague on the coloured light of double stars. His key step: for an observer moving toward the source, the interval between successive wave crests “sich verkürzen muss”, must shorten. Approach should shift light toward blue and recession toward red.',
      'In June 1845 the young Dutch scientist Buys Ballot tested the idea with sound on the railway between Utrecht and Maarssen. Trumpeters on the train held a steady note; listeners by the track heard it about a half-tone higher as the train came and a half-tone lower as it left.',
      'A first attempt that February had been spoiled by hail and snow. The June result, in one historian’s words: “The experiment validated Doppler’s theory for sound.”'
    ],
    bench: 'Move the source and play it. Crests bunch ahead and spread behind, and the derivative dτ/dt of the emission time gives the heard frequency, f/(1 − u/c): Buys Ballot’s half-tone, at railway speeds.',
    contested: 'Doppler was right about the frequency and wrong about the stars: motion does not change a star’s broad colour, and Buys Ballot refused to accept that light could change colour at all. In 1852, after an attack by Joseph Petzval, the academy in Vienna ruled that Doppler’s theory must be “abandoned, since it is false, as has been demonstrated.”',
    primary: ['Doppler · “Ueber das farbige Licht der Doppelsterne und einiger anderer Gestirne des Himmels”, Abhandlungen der königl. böhmischen Gesellschaft der Wissenschaften 5/2 (1842), 465–482 (scan)', 'https://www.zobodat.at/pdf/Abhandlungen-Boehmische-Ges-Wissenschaften_5_2_0465-0482.pdf'],
    secondary: [
      ['Nolte · “The fall and rise of the Doppler effect”, Physics Today 73(3), 2020', 'https://physicstoday.aip.org/features/the-fall-and-rise-of-the-doppler-effect']
    ]
  },
  'physics-electric-potential': {
    year: 1828, when: '1828', who: 'George Green',
    title: 'A single number at each point',
    puzzle: 'A force has three components. How could one number per point describe the influence of a whole group of charges?',
    story: [
      'In Nottingham, George Green published an essay by subscription. Only 51 people subscribed. One of its most useful ideas was to add up a number for each source before worrying about directions.',
      'Green called the sum a potential function. Each contribution depended on distance. To recover a component of force he could ask how the sum changed when the observation point moved a little in that direction.',
      'In modern electrostatics we can make a map of voltage this way. Closely spaced contours a volt apart tell us where even a small move can make a big difference.'
    ],
    bench: 'Find a place where the voltage vanishes. Now look at the slope through that point. What does a nearby reading tell you that the first one could not?',
    primary: ['Green · An Essay on the Application of Mathematical Analysis to the Theories of Electricity and Magnetism (1828), §1, transcription of the Crelle reprint', 'https://arxiv.org/pdf/0807.0088'],
    secondary: [['O’Connor and Robertson · George Green, MacTutor History of Mathematics Archive', 'https://mathshistory.st-andrews.ac.uk/Biographies/Green/']]
  },
  'physics-capacitor-time': {
    year: 1749, when: '1749', who: 'Benjamin Franklin',
    title: 'Two bottles share a charge',
    puzzle: 'Can a charged glass bottle give some of its charge to another bottle and still keep some?',
    story: [
      'In a letter to Peter Collinson, Franklin described a test with two Leyden jars. After one connection he found both jars partly charged. In another arrangement both discharged.',
      'A Leyden jar has conducting surfaces separated by glass. The insulating layer lets opposite charges collect on the two sides. An external connection gives charge a route between conductors.',
      'Franklin was comparing the states before and after contact. A modern resistor and capacitor let us slow the change enough to follow the voltage during it.'
    ],
    bench: 'Discharge one capacitor through a resistor. Increase the resistance and check what the meter reads after the same elapsed time.',
    primary: ['Franklin · Letter to Peter Collinson, 29 April 1749, Founders Online', 'https://founders.archives.gov/documents/Franklin/01-03-02-0148'],
    secondary: [['Smithsonian National Museum of American History · The Electrical Years, Part 2, The Electric Dr. Franklin', 'https://americanhistory.si.edu/explore/exhibitions/electric-dr-franklin/online/electrical-years-2']]
  },
  'physics-magnetic-sources': {
    year: 1820, when: '1820', who: 'Hans Christian Ørsted', illustration: oerstedApparatus,
    title: 'The needle that moved too little to see',
    puzzle: 'Did the wire pull the needle toward itself? Moving the compass from one side of the wire to the other could settle the question.',
    story: [
      'One account of a demonstration in Copenhagen has Ørsted closing a circuit and spotting a twitch of the compass so slight that the audience missed it.',
      'That summer he tried again with a pile of twenty copper rectangles. Neither glass nor wood between wire and needle stopped the effect. Reversing the current reversed the deflection.',
      'In a four-page Latin pamphlet circulated on 21 July, Ørsted singled out a geometric clue. The needle swung sideways, and exchanging the positions of wire and needle reversed the swing. The tangents on opposite sides of a circle point in opposite directions.',
      'Ørsted pictured two kinds of electricity running in spirals. That explanation fell away. The circular pattern of the magnetic field survived.'
    ],
    contested: 'Accounts differ on whether Ørsted set out to test the connection in that lecture. The familiar engraving by Louis Figuier appeared in 1867, nearly half a century later.',
    bench: 'Keep the current fixed. Sketch the tangent at the bottom of a circle and again at the top.',
    primary: ['Ørsted · Experiments on the Effect of a Current of Electricity on the Magnetic Needle (1820), English translation · Princeton', 'https://commons.princeton.edu/josephhenry/oersteds-theory/'],
    secondary: [['APS News · Oersted and Electromagnetism', 'https://www.aps.org/apsnews/2008/07/1820-oersted-electromagnetism'],
      ['Linda Hall Library · Hans Christian Oersted', 'https://www.lindahall.org/about/news/scientist-of-the-day/hans-christian-oersted/']]
  },
  'physics-magnetic-paths': {
    year: 1897, when: '1897', who: 'J. J. Thomson',
    title: 'Steer the rays past the collector',
    puzzle: 'Cathode rays lit up a glass tube. Was the negative charge detected nearby actually travelling with the rays?',
    story: [
      'Thomson arranged a collector that the beam would ordinarily miss. He used a magnet to steer the beam into the opening. The collector then registered negative charge.',
      'When he steered the rays away, the large signal disappeared. Making the charge follow a deliberate detour gave much stronger evidence than finding it somewhere near a glowing patch.',
      'The amount of bending offered another clue. Together with measurements of the energy carried by the beam, it helped Thomson estimate the ratio of mass to charge.'
    ],
    bench: 'The stage uses a much heavier bead. Choose which side to place a collector on for a negative charge, then reverse the field.',
    primary: ['Thomson · Cathode Rays, Philosophical Magazine 44 (1897), 293–316, Giunta transcription', 'https://web.lemoyne.edu/giunta/thomson1897.html'],
    secondary: [['American Physical Society · October 1897, The Discovery of the Electron, APS News', 'https://www.aps.org/apsnews/2000/10/discovery-of-the-electron']]
  },
  'physics-faraday-lenz': {
    year: 1831, when: '1831', who: 'Michael Faraday',
    title: 'Watch the needle when the circuit opens',
    puzzle: 'Can switching a battery off in one wire start a current in a separate wire?',
    story: [
      'Faraday wound two sets of insulated wire around an iron ring. A battery fed one winding. A galvanometer in the other registered a brief current when the battery connection was made.',
      'With the battery still attached the needle settled back. Breaking the connection sent it the other way. A reading taken only during the steady interval would have missed both effects.',
      'The iron gave the two windings a shared magnetic path. We can describe the experiment today by tracking how much flux links each turn of the second winding.'
    ],
    bench: 'Compare a ramp, a hold and a return. The straight ramps let you test the sign with simple numbers.',
    primary: ['Faraday · Experimental Researches in Electricity, First Series, §§27–32, ring experiment (1831)', 'https://www.gutenberg.org/files/14986/14986-h/14986-h.htm'],
    secondary: [['Royal Institution · Michael Faraday’s ring-coil apparatus, collection notes', 'https://www.rigb.org/explore-science/explore/collection/michael-faradays-ring-coil-apparatus']]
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
    ${entry.illustration?.() ?? ''}
    ${entry.contested ? `<p class="story-contested"><strong>Contested.</strong> ${esc(entry.contested)}</p>` : ''}
    <ul class="story-sources">
      <li><span class="story-source-kind">Primary source</span> ${cite(entry.primary)}</li>
      ${entry.secondary.map(source => `<li><span class="story-source-kind">Scholarship</span> ${cite(source)}</li>`).join('')}
    </ul></details>
    ${entry.bench ? `<p class="story-bench"><strong>On the bench.</strong> ${richText(entry.bench)}</p>` : ''}
    </aside>`
}
