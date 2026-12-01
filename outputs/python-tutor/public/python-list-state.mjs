import { practice } from './studio-defs.mjs'

export const listStateSkill = {
  id: 'python-list-state', title: 'Reason about shared list state', requires: ['lists'],
  summary: 'Trace which object changes and preserve caller data when creating a new result.'
}
const objective = 'lists-shared-state'
function check(id, kind, title, signature, prompt, solution, cases, hints, feedback, walkthrough = hints, starter = 'pass') {
  const fn = signature.split('(')[0]
  const source = body => 'def ' + signature + ':\n' + body.split('\n').map(line => '    ' + line).join('\n')
  return practice(id, listStateSkill.id, kind, title, {
    objective, prompt: 'Complete ' + signature + '. ' + prompt,
    starter: source(starter), solution: source(solution), hints,
    tests: cases.map(([args, want, label]) => ({ fn, args, want, label, category: 'return', preserveArgs: true })),
    study: { sample: 0, walkthrough, takeaway: feedback[0], feedback }
  })
}

export const listStateBank = [
  check('py-list-state-proof', 'guided', 'Repair a proof copy before adding a mark', 'make_proof(pages, mark)',
    'Return the original page labels followed by mark, even when mark is already present. Leave pages unchanged. The starter can return the expected list while breaking the caller’s next operation. Predict what a second call on the same input would see.',
    'proof = pages.copy()\nproof.append(mark)\nreturn proof',
    [[[['map'], 'stamp'], ['map', 'stamp'], 'Marked proof'], [[[], 'stamp'], ['stamp'], 'Empty source'],
      [[['stamp', 'map'], 'stamp'], ['stamp', 'map', 'stamp'], 'Repeated mark']],
    ['Trace pages and proof just before append.', 'Make proof a separate list before appending.'],
    ['Inspect what the caller still holds after the call.', 'Check that the caller still has no pages.', 'Keep duplicates and append at the end.'],
    ['Trace the starter with a single page and compare both names after append.', 'Construct a new outer list with the same page labels.', 'Append to the proof and compare the original after the call, including when the mark repeats.'],
    'proof = pages\nproof.append(mark)\nreturn proof'),
  check('py-list-state-manifest', 'independent', 'Propose a loading manifest', 'loading_plan(booked, waiting, capacity)',
    'booked and waiting are lists of parcel labels in order. capacity is a nonnegative integer. Return the booked labels followed by as many waiting labels from the front as fit within capacity. If booked already meets or exceeds capacity, keep all bookings and add nothing. Keep repeats and leave both arguments unchanged.',
    'free = max(0, capacity - len(booked))\nreturn booked + waiting[:free]',
    [[[['W'], ['B', 'A', 'B'], 3], ['W', 'B', 'A'], 'Book only the first two'],
      [[['X', 'X'], ['Y'], 1], ['X', 'X'], 'Keep an overbooked manifest'],
      [[[], ['B', 'B'], 5], ['B', 'B'], 'All fit and repeats count'],
      [[['W'], ['A'], 1], ['W'], 'Exactly full'],
      [[[], [], 0], [], 'No parcels and zero capacity']],
    ['Track the number of unfilled slots separately from the total capacity.', 'What should the number of additions be when booked already exceeds capacity?'],
    ['Compare the first excluded parcel with the capacity after existing bookings.', 'Existing bookings survive even when they are over capacity.', 'Each waiting entry represents a parcel, including repeated labels.', 'At the limit there are zero additional slots.', 'Empty inputs with zero space still yield a list.'],
    ['Begin with all booked entries even when booked is already over capacity.', 'Choose a nonnegative allowance and take waiting entries from the front in order.', 'Combine those entries into a proposed manifest and check that neither original list changed.']),
  practice('py-list-state-live', listStateSkill.id, 'delayed', 'Publish an update to a live display', {
    objective,
    prompt: 'Run the starter program. Two displays already share the schedule list. Change the update line so both displays see all current items followed by the new departure. Keep both displays attached to the original list and keep the setup and final prints as given.',
    starter: 'published = "08:20"\ndeparture = "09:15"\nschedule = published.split()\nentry_display = schedule\nplatform_display = schedule\n\nschedule = schedule + [departure]\nprint(entry_display)\nprint(platform_display)',
    solution: 'published = "08:20"\ndeparture = "09:15"\nschedule = published.split()\nentry_display = schedule\nplatform_display = schedule\n\nschedule.append(departure)\nprint(entry_display)\nprint(platform_display)',
    tests: [
      { bindings: { published: '08:20', departure: '09:15' }, want: "['08:20', '09:15']\n['08:20', '09:15']", label: 'Both displays see the update', category: 'output' },
      { bindings: { published: '', departure: '11:00' }, want: "['11:00']\n['11:00']", label: 'First departure', category: 'output' },
      { bindings: { published: '10:00 10:40', departure: '10:40' }, want: "['10:00', '10:40', '10:40']\n['10:00', '10:40', '10:40']", label: 'Two departures at one time', category: 'output' }
    ],
    hints: ['Which list does each display read at the final prints?', 'Choose an edit that reaches the already shared object.'],
    study: {
      takeaway: 'Append changes the existing schedule list, so both displays see the update through their original names.',
      feedback: ['Trace what each display reads after schedule is assigned.', 'An empty schedule can still be shared.', 'Two separate departures may have the same time.']
    }
  }),
  check('py-list-state-sample', 'delayed', 'Select readings for a retest', 'retest_batch(readings, low, high)',
    'Return the readings from low through high inclusive in arrival order. The inputs are integers and low is at most high. Retain repeats and leave readings unchanged so another retest can start from the original data.',
    'selected = []\nfor value in readings:\n    if low <= value <= high:\n        selected.append(value)\nreturn selected',
    [[[[4, -1, 2, 4, 6, 0], 0, 4], [4, 2, 4, 0], 'Both limits, a repeat and an outlier'],
      [[[-5, -2, -3], -4, -3], [-3], 'Signed readings'], [[[2, 3, 2], 2, 2], [2, 2], 'Single allowed value'],
      [[[], 0, 4], [], 'Empty log']],
    ['Compare each reading with both limits.', 'Ask which list should receive accepted readings.'],
    ['Check both boundaries and trace retained values in their original order.', 'Compare signed values directly.', 'Both limits can be the same.', 'The result remains empty when there are no visits.']),
  check('py-list-state-take', 'delayed', 'Amend a cue sheet without changing the original', 'add_cue(rows, position, cue)',
    'rows is a list of lists of cue labels. If position is a nonnegative index in range, return the same rows by value except with cue appended to the specified row. For a position outside that range, return all rows by value unchanged. Leave the caller’s rows unchanged in all cases. Only values and the caller’s state after the call are checked here.',
    'result = []\nfor index in range(len(rows)):\n    row = rows[index].copy()\n    if index == position:\n        row.append(cue)\n    result.append(row)\nreturn result',
    [[[[['dim'], ['bell']], 1, 'fade'], [['dim'], ['bell', 'fade']], 'Append in the second row'],
      [[[[], ['bell']], 0, 'rise'], [['rise'], ['bell']], 'Empty target row'],
      [[[['dim']], -1, 'fade'], [['dim']], 'Negative position is invalid'],
      [[[], 0, 'fade'], [], 'No rows']],
    ['Which object receives append?', 'Trace the selected inner list through an outer copy.'],
    ['Compare the source row before and after the call.', 'An empty row still exists and can acquire a cue.', 'Avoid interpreting a negative number as an index.', 'There is no row to change.']),
  check('py-list-state-transfer', 'transfer', 'Move part of a lending queue into a dispatch', 'split_dispatch(queue, count)',
    'queue is a list of lists, each [item label, integer priority], in arrival order. Mark the first count rows for dispatch by increasing their priority by one. Return [dispatch, remaining], two lists of rows in their original order. count is nonnegative and may exceed the length. Keep repeating labels distinct. Leave the caller’s queue and rows unchanged.',
    'dispatch = []\nremaining = []\nfor index in range(len(queue)):\n    label, priority = queue[index]\n    if index < count:\n        dispatch.append([label, priority + 1])\n    else:\n        remaining.append([label, priority])\nreturn [dispatch, remaining]',
    [[[[['P', 0], ['P', 3], ['Q', 2]], 2], [[['P', 1], ['P', 4]], [['Q', 2]]], 'Two rows with one label'],
      [[[['C', 3]], 0], [[], [['C', 3]]], 'Nothing dispatched'],
      [[[['R', -1]], 4], [[['R', 0]], []], 'Short queue'], [[[], 1], [[], []], 'Empty queue']],
    ['Track position separately from each row’s priority.', 'Trace the original queue after reprioritizing one row.'],
    ['Both P rows are separate entries and keep their relative order.', 'The untouched row belongs in remaining.', 'There is only one row to dispatch.', 'Both groups are empty.'])
]
