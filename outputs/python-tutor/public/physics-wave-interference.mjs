import { standingNodes } from './physics-visuals.mjs'
import { choice } from './studio-defs.mjs'
import { numericProblem, openStaxPhysics, waveform } from './physics-study.mjs'
import { codingTask } from './math-linear.mjs'

const id = 'physics-wave-interference'
const overlap = 'physics-wave-superpose', nodes = 'physics-wave-nodes', sound = 'physics-wave-sound'
const standing = 'https://www.ocw.mit.edu/courses/8-03sc-physics-iii-vibrations-and-waves-fall-2016/pages/part-i-mechanical-vibrations-and-waves/lecture-9/'
export const harmonicTask = numericProblem('physics-wave-string-modes', id, nodes, 'Choose the vibration mode that fits a string', [3, 80, 30], {
  prompt: 'A 120 cm ideal string is fixed at both ends and has wave speed 2400 cm/s. A snapshot at maximum deflection shows two interior nodes. Enter [harmonic number, wavelength in cm, frequency in Hz] as whole numbers. Briefly check whether a whole number of half-wavelengths fits the string.',
  reflection: 'Optional explanation. Where do the nodes go, and how do they rule out the second harmonic?',
  category: 'fixed-end-boundary',
  hints: ['Count the spaces between successive nodes, including the ends.', 'Each space between neighboring nodes is half a wavelength.'],
  explanation: 'Two interior nodes and the two end nodes make three intervals. Each is 40 cm, so the wavelength is 80 cm and 2400/80 = 30 Hz.'
})
export const waveOverlapLab = { ...codingTask('physics-wave-overlap-lab', id, overlap, 'lab',
  'Add two sampled pulses at matching positions',
  'Implement combined_snapshot(first_mm, second_mm). Each list contains signed whole-millimetre displacements measured at the same ordered positions and at the same instant. The lists have equal lengths, including zero. Return a new list of the signed sum at each position, in the given order.',
  'def combined_snapshot(first_mm, second_mm):\n    output = []\n    for i in range(len(first_mm)):\n        # Combine the two measurements at this one position.\n        pass\n    return output',
  'def combined_snapshot(first_mm, second_mm):\n    return [a + b for a, b in zip(first_mm, second_mm)]',
  [['combined_snapshot', [[0, 4, 3, 0], [0, 0, -3, -2]], [0, 4, 0, -2], 'Partial overlap with cancellation', 'Only one index cancels. Keep the unchanged displacements at other positions.'],
    ['combined_snapshot', [[-2, 2, 0], [-3, 1, 0]], [-5, 3, 0], 'Same-sign displacements reinforce', 'Two negative displacements add to a more negative value.'],
    ['combined_snapshot', [[], []], [], 'No sensor locations', 'The empty snapshot contains no displacements.']],
  ['Use the same index in each list for each new element.', 'Predict a value where the first pulse is zero and the second one is negative.'],
  'Pointwise signed addition can cancel, reinforce or leave a value unchanged. Adding just the peaks discards the locations.'), optional: true }
const position = [0, 1, 2, 3, 4]
const contributions = [[0, 3, 2, 0, 0], [0, 0, -2, -3, 0]]
const traces = contributions.map((values, i) => ({ label: ['First pulse', 'Second pulse'][i], points: position.map((x, n) => [x, values[n]]) }))
const overlaid = { ...waveform('Two contributions during partial overlap', 'At 2 m the contributions are +2 and −2 mm. The other nonzero samples occur at 1 m and 3 m.', 'Position (m)', 'Displacement (mm)', position, [-4, -2, 0, 2, 4], traces), dots: [[2, 2], [2, -2]] }
function standingMode(n) {
  return { ...waveform('Standing pattern at maximum displacement',
    'The ' + n + ' half-wave sections meet at fixed nodes, with neighboring sections bending in opposite directions.',
    'Position (m)', 'Displacement (cm)', [0, 1, 2, 3, 4], [-2, -1, 0, 1, 2],
    [{ label: 'One instant of motion', points: Array.from({ length: 49 }, (_, i) =>
      [i / 12, 2 * Math.sin(Math.PI * n * i / 48)]) }]),
    dots: standingNodes(n, 4), markers: 'Node locations', caption: 'Standing pattern at maximum displacement · dots mark permanent nodes' }
}
export const waveInterferenceUnit = {
  id, title: 'Interference, standing waves, and sound',
  intro: 'Combine waves at the same place, use boundaries to predict allowed frequencies, and read everyday sound patterns.',
  before: 'Know the difference between a position snapshot and a time record, and how wavelength, frequency, and speed relate.',
  practice: harmonicTask.id,
  parts: [
    {
      id: overlap, title: 'Add the displacements at the same position',
      lesson: [
        'Mark one position at one instant. Add the two signed displacements there. Repeat at every position in a linear medium.',
        'Predict before reading on. An upright pulse 3 mm high travels right along a string. An inverted pulse of the same shape, 3 mm deep, travels left. At the instant they exactly overlap, the string looks flat. Is the string at rest at that instant?',
        'Adding displacements point by point gives +3 − 3 = 0 mm everywhere, so the string is flat. The motions of the string add too. On one half of the overlap both pulses are moving the string downward, and on the other half both are moving it upward. The flat string has its maximum kinetic energy at that instant, because zero displacement means zero elastic (potential) energy. Its energy has not vanished; for that moment it is all kinetic. A moment later the pulses separate and continue with their original shapes. Two upright pulses of 2 mm and 3 mm would add to 5 mm at full overlap and then pass through each other in the same way.'
      ],
      prose: [
        'Superposition means that two small waves in the same linear medium have a total displacement equal to the sum of their separate displacements. First draw a vertical line at the point you care about. Read where that line meets each wave and add the two values. The crests can be at different coordinates and still overlap elsewhere.',
        'At one location +2 mm and −2 mm give zero. At another +3 mm and 0 give +3 mm. Cancellation at one instant and point does not erase either travelling pulse. In the ideal model the two patterns pass through each other and continue. For steady sinusoidal waves at the same frequency, phase describes how far through a cycle each is; equal waves half a cycle apart cancel locally.'
      ],
      prediction: 'At 2 m the first pulse is above equilibrium and the second is equally far below. Predict the measured displacement there before revealing the traces.',
      graph: overlaid,
      table: { caption: 'Add only at matching positions', columns: ['Position (m)', 'First (mm)', 'Second (mm)', 'Total (mm)'],
        rows: [['1', '+3', '0', '+3'], ['2', '+2', '−2', '0'], ['3', '0', '−3', '−3']] },
      worked: ['Two pulses contribute −2 mm and −4 mm at the same point. What will the sensor read?', 'It reads −6 mm. The signs reinforce downward; direction and amplitude are separate quantities.'],
      check: ['When two pulses cancel briefly during overlap on an ideal linear string, what happens afterward?', ['They are gone', 'They re-emerge travelling in their original directions', 'The larger wave borrows the speed of the smaller one'], 1, 'Only the displacement sum was zero during overlap. The two solutions still propagate through one another.'],
      mistakes: {
        0: 'Cancellation of displacement at one instant never destroys energy: the string is moving fastest at flat overlap and carries each pulse onward.',
        2: 'Wave speed depends on the medium, not the other pulse; in a linear medium both waves pass right through unchanged.'
      },
      teaching: {
        predict: 'When an asymmetric broad pulse (+3, +4, +3 mm) overlaps a narrow trough (0, −2, 0 mm), predict the values at the side shoulders as well as the centre.',
        columns: ['Position x', 'First pulse y₁ (mm)', 'Second pulse y₂ (mm)', 'Total y₁ + y₂ (mm)'],
        rows: [
          ['Left shoulder', '+3', '0', '+3'],
          ['Centre overlap', '+4', '−2', '+2'],
          ['Right shoulder', '+3', '0', '+3']
        ],
        experiment: {
          prompt: 'Verify asymmetric point-by-point superposition and flat-string cancellation.',
          inputs: [
            {
              id: 'asymmetric-overlap',
              label: 'Asymmetric broad (+3,+4,+3) & narrow (0,-2,0) pulses',
              code: 'a = [0, 3, 4, 3, 0]\nb = [0, 0, -2, 0, 0]\nprint([x + y for x, y in zip(a, b)])',
              observed: '[0, 3, 2, 3, 0]',
              explanation: 'Only the overlapping middle slot drops to +2 mm while the outer shoulders remain at +3 mm.'
            },
            {
              id: 'flat-cancellation',
              label: 'Exact destructive cancellation keeps zero peak only momentarily',
              code: 'a = [0, 1.5, 3, 1.5, 0]\nb = [0, -1.5, -3, -1.5, 0]\nprint("overlap:", [x + y for x, y in zip(a, b)], "after:", a)',
              observed: 'overlap: [0, 0.0, 0, 0.0, 0] after: [0, 1.5, 3, 1.5, 0]',
              explanation: 'Zero sum across the string happens only for that instant; afterward pulse a keeps its full +3 mm shape.'
            }
          ]
        },
        reflection: {
          question: 'When can simple linear addition y₁ + y₂ fail on a real string?',
          answer: 'When amplitudes are large enough that tension changes appreciably (nonlinear regime) or energy dissipates strongly, waves no longer pass cleanly unchanged.'
        }
      },
      bridge: 'wave-components',
      example: { label: 'Run the position-by-position sum', prediction: 'Which of these coordinates remains at +3 mm, and which cancels?',
        code: 'left = [3, 2, 0]\nright = [0, -2, -3]\nprint([a + b for a, b in zip(left, right)])', observed: '[3, 0, -3]' },
      source: ['Wittmann, Steinberg & Redish · Wave Superposition, pp. 4–6', 'https://arxiv.org/pdf/physics/0207092']
    },
    {
      id: nodes, title: 'Fit whole half-waves between fixed ends',
      lesson: [
        'A fixed end must have zero displacement at all times. Fit an integer number of half-wavelengths between the two fixed ends.',
        'Predict before reading on. A guitar string 0.65 m long, fixed at both ends, sounds its first mode at 110 Hz. What is the wave speed on the string? If you touch the string lightly at its exact middle, which modes can still ring?',
        'The first mode fits half a wavelength, so λ₁ = 1.30 m and v = fλ = 110 × 1.30 = 143 m/s. A light touch at the middle forces a node there. The first mode needs an antinode at the middle, so it dies away. The second mode already has a node at the middle and keeps ringing at 2 × 110 = 220 Hz, as do the higher even modes. Pressing the string firmly onto a fret at the middle is different. It shortens the vibrating length to 0.325 m, and that shorter string’s first mode is also 220 Hz. The same frequency can arise from different conditions on the string.'
      ],
      prose: [
        'A wave reflects from a fixed end with reversed displacement. Matching oppositely travelling sinusoids can make a standing pattern. A node stays at zero while an antinode has the largest possible oscillation. A point that happens to cross zero in a snapshot need not be a node; watch what it does at other times.',
        'For a string of length L fixed at both ends, the simplest mode fits one half-wavelength, giving λ₁ = 2L. Two halves fit the second harmonic. At fixed wave speed v the frequencies are n times the first. These results use the stated end conditions. A string free at one end can have a displacement antinode there, and the allowed modes differ.'
      ],
      math: ['L = nλₙ/2', 'fₙ = nv/(2L), for n = 1, 2, 3, … and two fixed ends'],
      investigation: { prompt: 'A 4 m string is fixed at both ends. Before revealing a shape, predict where it must stay at zero.',
        label: 'Number of half-waves', action: 'Reveal the standing pattern',
        caption: 'The axes stay fixed when you change modes. Dots mark permanent zeros. Compare the centre in the two modes.',
        choices: [{ id: 'first', label: 'One half-wave', graph: standingMode(1), explanation: 'Nodes at 0 and 4 m, one antinode at 2 m. The wavelength is 8 m.' },
          { id: 'second', label: 'Two half-waves', graph: standingMode(2), explanation: 'Nodes at 0, 2 and 4 m. The wavelength is 4 m.' }] },
      worked: ['A 2 m string fixed at both ends supports 16 m/s waves. What are its first two frequencies?', 'The wavelengths are 4 m and 2 m, so the frequencies are 4 Hz and 8 Hz. Check that each pattern gives zero at both ends.'],
      check: ['The entire standing wave passes through zero at one instant. Which points are nodes?', ['All points', 'Only the points that stay at zero at every instant', 'Only the points that move farthest'], 1, 'A node is a condition for all times, rather than a feature of one snapshot.'],
      mistakes: {
        0: 'At t = T/4 antinodes pass swiftly through zero displacement on their way to the opposite extreme; only nodes remain at zero for all times.',
        2: 'Points that move farthest are antinodes, the exact opposite of nodes.'
      },
      teaching: {
        predict: 'Before running the harmonic ladder for L = 0.65 m, predict which modes survive a light touch right at the midpoint L/2.',
        columns: ['Harmonic n', 'Half-waves', 'Total nodes (incl. ends)', 'λₙ', 'Midpoint status'],
        rows: [
          ['1 (fundamental)', '1', '2', '2L', 'Antinode (damped by touch)'],
          ['2 (octave)', '2', '3', 'L', 'Node (survives!)'],
          ['3', '3', '4', '2L/3', 'Antinode (damped)']
        ],
        experiment: {
          prompt: 'Check fixed–fixed harmonic wavelengths, frequencies, and midpoint-node filtering.',
          inputs: [
            {
              id: 'fixed-fixed-modes',
              label: 'First 4 harmonics on 0.65 m string (f₁ = 110 Hz)',
              code: 'L, v = 0.65, 143\nfor n in [1, 2, 3, 4]:\n    lam = round(2 * L / n, 4)\n    print(n, lam, round(v / lam, 1), "node at L/2?" , n % 2 == 0)',
              observed: '1 1.3 110.0 node at L/2? False\n2 0.65 220.0 node at L/2? True\n3 0.4333 330.0 node at L/2? False\n4 0.325 440.0 node at L/2? True',
              explanation: 'Only even harmonics (n = 2, 4) place a permanent node at the string midpoint.'
            },
            {
              id: 'touch-midpoint-filter',
              label: 'Light touch at L/2 keeps only even modes',
              code: 'modes = [n * 110 for n in range(1, 6) if n % 2 == 0]\nprint(modes)',
              observed: '[220, 440]',
              explanation: 'Forcing a node at L/2 leaves 220 Hz and 440 Hz ringing while suppressing odd modes.'
            }
          ]
        },
        reflection: {
          question: 'How does the allowed mode pattern change if one end is free to slide up and down instead of fixed?',
          answer: 'A free end becomes a displacement antinode rather than a node, so only odd multiples of quarter-wavelengths fit (L = λ/4, 3λ/4, …) and even harmonics disappear.'
        }
      },
      source: ['MIT 8.03SC · Lecture 9 and Georgi, Chapter 5, boundaries and modes', standing]
    },
    {
      id: sound, title: 'Interpret sound, beats, and a Doppler shift',
      lesson: [
        'Sound in air is a travelling pattern of pressure and particle displacement. Distinguish frequency, amplitude, and the speed of the pattern.',
        'Predict before reading on. A speaker plays a 686 Hz tone in air where sound travels at 343 m/s. You turn the volume up. Does the wavelength change? What if the same tone is sent into water, where sound travels at about 1480 m/s?',
        'The wavelength in air is v/f = 343/686 = 0.50 m. Turning up the volume increases the pressure amplitude, so the tone is louder. The frequency and speed are unchanged, and so is the wavelength. Loudness and pitch are separate properties. In water the source still sets 686 Hz, but the medium sets a faster speed, so the wavelength stretches to about 1480/686 ≈ 2.2 m. The frequency is unchanged, so a listener underwater hears the same note. Wave speed depends on the medium, not on how strongly the source is driven.'
      ],
      prose: [
        'An air parcel oscillates longitudinally as a sound wave passes. The air alternately compresses and rarefies. A louder tone typically has a greater pressure amplitude at a listener; a higher-pitched pure tone has a higher frequency. Sound needs a material medium. Use a specified sound speed for the conditions of a problem.',
        'Two nearby tone frequencies drive a listener’s pressure up and down in an amplitude envelope. At a steady listener with stable sources, maxima of loudness follow at the difference frequency: 258 Hz and 262 Hz give 4 beats per second. For a source approaching a stationary observer in still air, later crests start closer to the observer; the observed wavelength in front is shorter and the observed frequency is higher. The sound speed in the air has not increased.'
      ],
      math: ['Beat frequency = |f₁ − f₂| for two nearby tones'],
      worked: ['A tuner sounds at 440 Hz. An instrument note below it gives six beats per second. What is the instrument frequency?', 'It is 434 Hz. Without “below,” 446 Hz would be possible too. Beats alone do not determine which frequency is higher.'],
      check: ['A siren drives toward a stationary listener in still air at less than sound speed. What increases at the listener?', ['Speed of the sound through the air', 'Observed frequency', 'Wavelength in front of the siren'], 1, 'Crests arrive more often because their spacing in front of the moving source is shorter.'],
      mistakes: {
        0: 'Air sets the speed of sound regardless of whether the siren is moving; motion changes crest spacing, not wave speed through air.',
        2: 'In front of an approaching siren, each new crest starts closer to the earlier one, making the wavelength SHORTER rather than longer.'
      },
      teaching: {
        predict: 'If a guitar string and a 512 Hz fork produce 4 beats/s, and tightening the string (which raises its pitch) reduces the beats to 2/s, predict whether the string started at 508 Hz or 516 Hz.',
        columns: ['Sound phenomenon', 'Cause', 'Quantity changed', 'Speed in medium'],
        rows: [
          ['Volume turned up', 'Larger pressure amplitude', 'Loudness', 'Unchanged'],
          ['Beats |f₁ − f₂|', 'Two nearby tones', 'Amplitude envelope rate', 'Unchanged'],
          ['Approaching siren (Doppler)', 'Source motion', 'Shorter λ, higher f_obs', 'Unchanged']
        ],
        experiment: {
          prompt: 'Resolve beat tuning ambiguity and compare air vs water wavelengths at fixed source frequency.',
          inputs: [
            {
              id: 'beat-tuning',
              label: 'Raise 508 Hz vs 516 Hz toward 512 Hz fork',
              code: 'for f_before, f_after in [(508, 510), (516, 518)]:\n    print(f_before, abs(512 - f_before), "->", f_after, abs(512 - f_after))',
              observed: '508 4 -> 510 2\n516 4 -> 518 6',
              explanation: 'Only raising a lower frequency (508 -> 510 Hz) shrinks |512 − f| from 4 to 2 beats/s.'
            },
            {
              id: 'air-to-water',
              label: '686 Hz tone in air (343 m/s) vs water (1480 m/s)',
              code: 'f = 686\nfor medium, v in [("air", 343), ("water", 1480)]:\n    print(medium, f, round(v / f, 2))',
              observed: 'air 686 0.5\nwater 686 2.16',
              explanation: 'Moving into water raises speed over fourfold while frequency stays 686 Hz, stretching wavelength from 0.50 m to 2.16 m.'
            }
          ]
        },
        reflection: {
          question: 'Why does a louder speaker tone never travel faster through the same room air than a quiet tone?',
          answer: 'In linear acoustics the speed of sound is fixed by the air\'s temperature and elastic properties, independent of wave amplitude or frequency.'
        }
      },
      margin: { title: 'Young used interference as evidence', text: 'In the first section of Young’s 1803 Bakerian lecture, an obstruction and overlapping light produce a pattern of bright and dark bands. The bands made the wave account testable: at different places the contributions can reinforce or cancel.', source: ['Young · Bakerian Lecture, 1803, Royal Society manuscript', 'https://makingscience.royalsociety.org/items/l-and-p_12_60/paper-experiments-and-observations-relative-to-physical-optica-bakerian-lecture-by-thomas-young'] },
      source: openStaxPhysics('17.4 Doppler effect', '17-4-doppler-effect-and-sonic-booms')
    }
  ],
  quiz: [
    { ...choice('physics-q-pulse-sign', overlap, 'At one spot two pulses give +5 mm and −2 mm. What does the marked point do at that instant?', ['+7 mm', '+3 mm', '−3 mm'], 1, 'Add the two signed values at that spot.'),
      mistakes: { 0: 'Do not add magnitudes (+5 + 2): keep the opposite signs (+5 − 2 = +3 mm).', 2: 'Check the sign: +5 mm up outweighs −2 mm down, leaving +3 mm.' } },
    { ...choice('physics-q-fixed-end', nodes, 'At the third harmonic of a string fixed at both ends, how many interior nodes are there?', ['One', 'Two', 'Three'], 1, 'Three half-wave gaps require four nodes including the endpoints.'),
      mistakes: { 0: 'One interior node corresponds to the second harmonic (2 half-waves), not the third.', 2: 'Three half-waves span four total nodes; subtracting both fixed ends leaves two interior nodes.' } },
    { ...choice('physics-q-beat', sound, 'A 306 Hz tone and a 310 Hz tone are heard together. What is their beat frequency?', ['4 Hz', '308 Hz', '616 Hz'], 0, 'The beat frequency is their difference.'),
      mistakes: { 1: '308 Hz is the average pitch you hear, whereas the loudness pulses at the difference |310 − 306| = 4 Hz.', 2: '616 Hz adds the two frequencies; beats occur at the difference |f₁ − f₂|.' } }
  ]
}
