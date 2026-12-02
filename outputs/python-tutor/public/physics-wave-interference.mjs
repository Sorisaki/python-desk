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
        'Adding displacements point by point gives +3 − 3 = 0 mm everywhere, so the string is flat. The motions of the string add too. On one half of the overlap both pulses are moving the string downward, and on the other half both are moving it upward. The flat string is moving fastest at that instant. Its energy has not vanished; for that moment it is all kinetic. A moment later the pulses separate and continue with their original shapes. Two upright pulses of 2 mm and 3 mm would add to 5 mm at full overlap and then pass through each other in the same way.'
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
      margin: { title: 'Young used interference as evidence', text: 'In the first section of Young’s 1803 Bakerian lecture, an obstruction and overlapping light produce a pattern of bright and dark bands. The bands made the wave account testable: at different places the contributions can reinforce or cancel.', source: ['Young · Bakerian Lecture, 1803, Royal Society manuscript', 'https://makingscience.royalsociety.org/items/l-and-p_12_60/paper-experiments-and-observations-relative-to-physical-optica-bakerian-lecture-by-thomas-young'] },
      source: openStaxPhysics('17.4 Doppler effect', '17-4-doppler-effect-and-sonic-booms')
    }
  ],
  quiz: [
    choice('physics-q-pulse-sign', overlap, 'At one spot two pulses give +5 mm and −2 mm. What does the marked point do at that instant?', ['+7 mm', '+3 mm', '−3 mm'], 1, 'Add the two signed values at that spot.'),
    choice('physics-q-fixed-end', nodes, 'At the third harmonic of a string fixed at both ends, how many interior nodes are there?', ['One', 'Two', 'Three'], 1, 'Three half-wave gaps require four nodes including the endpoints.'),
    choice('physics-q-beat', sound, 'A 306 Hz tone and a 310 Hz tone are heard together. What is their beat frequency?', ['4 Hz', '308 Hz', '616 Hz'], 0, 'The beat frequency is their difference.')
  ]
}
