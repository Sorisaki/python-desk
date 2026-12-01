import { practice } from './studio-defs.mjs'

export const extraPracticeModes = ['Modify', 'Debug and test', 'Build']

export function drills(skill, entries) {
  const tasks = entries.map(([objective, mode, title, signature, brief, starter, solution, cases, hints, explanation, preserveArgs = false]) => {
    const fn = signature.slice(0, signature.indexOf('('))
    const wrap = body => 'def ' + signature + ':\n' + body.split('\n').map(line => line ? '    ' + line : '').join('\n')
    return practice('py-extra-' + fn.replaceAll('_', '-'), skill, 'extra', title, {
      objective, mode, prompt: 'Synthetic data. Complete ' + signature + '. ' + brief,
      starter: wrap(starter), solution: wrap(solution), hints,
      tests: cases.map(([args, want, label]) => ({ fn, args, want, label, category: 'return', ...(preserveArgs && { preserveArgs: true }) })),
      study: { sample: 0, takeaway: explanation, walkthrough: hints,
        feedback: cases.map(([, , , next]) => next) }
    })
  })
  return tasks.sort((a, b) => extraPracticeModes.indexOf(a.mode) - extraPracticeModes.indexOf(b.mode))
}

export const smallFunctionPractice = drills('python-testable-functions', [
  ['py-test-rule', 'Modify', 'Calibrate a force reading', 'calibrate_mn(raw, zero, gain)',
    'A force sensor reports an integer raw code. Each code above its zero reading is worth gain millinewtons, with positive integer gain. Return the signed force (raw − zero) × gain in millinewtons. Below-zero codes represent force in the opposite direction. Before running, predict what happens when raw equals zero.',
    'offset = raw - zero\nreturn raw * gain',
    'offset = raw - zero\nreturn offset * gain',
    [[[518, 500, 4], 72, 'Positive force', 'Write the corrected code 518 − 500 before multiplying by 4.'],
      [[500, 500, 8], 0, 'Calibration zero', 'Compare the two codes. Which difference should be zero?'],
      [[485, 500, 4], -60, 'Opposite direction', 'Check the sign of raw − zero before multiplying.']],
    ['The raw code and the corrected code describe different things. Which one is already measured from zero?', 'Subtract the zero code first, then pass that signed difference to the gain calculation.'],
    'Multiplying the raw code includes the baseline force that the calibration is meant to remove. Keeping the correction separate also gives you a value to test.'],
  ['py-test-boundary', 'Debug and test', 'Keep a valid zero measurement', 'choose_force(primary, backup)',
    'Two gauges supply signed integer millinewton readings or None for missing. Return the primary reading when present, otherwise the backup. When both are missing, return None. A colleague used “or” for the fallback. Before editing, propose an input where it picks the wrong reading, then try the public sample.',
    'return primary or backup',
    'if primary is None:\n    return backup\nreturn primary',
    [[[0, 12], 0, 'Zero is a reading', 'Distinguish zero from None. Trace what the starter’s or does at zero.'],
      [[null, -8], -8, 'Use a signed backup', 'Trace which branch runs when primary is None.'],
      [[null, null], null, 'Both gauges missing', 'Both inputs are missing. Check that you return None rather than inventing a zero.'],
      [[-3, 7], -3, 'Primary exists', 'An available primary stays preferred even when the backup is higher.']],
    ['Look for the value meaning “no measurement.” Zero is a measurement.', 'Test the missing sentinel directly with is None. What should happen when the second gauge is missing too?'],
    'A truth test groups zero and None together. The contract distinguishes them, so a zero primary and a nonzero backup expose the faulty fallback.'],
  ['py-test-compose', 'Build', 'Report a corrected mean force', 'mean_force(raw_codes, zero, gain)',
    'Each item is an integer sensor code or None. Ignore missing codes. Return the arithmetic mean of the remaining calibrated forces (code − zero) × gain in millinewtons. Keep zero forces in the mean and return None when no code remains. Do not change the input. Try separating calibration into a small helper so you can test it directly.',
    'pass',
    'def calibrated(code):\n    return (code - zero) * gain\nforces = []\nfor code in raw_codes:\n    if code is not None:\n        forces.append(calibrated(code))\nif not forces:\n    return None\nreturn sum(forces) / len(forces)',
    [[[[499, null, 501, 500], 500, 4], 0, 'A signed mean can be zero', 'List the three corrected forces and check which values entered the mean.'],
      [[[], 500, 4], null, 'Empty input', 'Check for zero usable codes before dividing.'],
      [[[null, null], 500, 4], null, 'Only missing codes', 'The length of the original list does not tell you how many values reached the mean.'],
      [[[500, 501], 500, 3], 1.5, 'Zero contributes to the divisor', 'Compare the force list [0, 3] with [3]. Which one keeps every recorded value?'],
      [[[500, 500, 501], 500, 10], 10 / 3, 'Fractional mean with thirds', 'Keep the fractional part. Check the total of 10 and the count of three usable readings separately.']],
    ['Write down what goes into the calibration helper and what it sends back.', 'Filter on the raw code being present. Check whether the resulting list is empty before dividing its sum by its length.'],
    'Separating calibration from averaging makes the handoff testable. Filtering by truthiness after calibration would drop real zero forces and could change both the result and its divisor.', true]
])
