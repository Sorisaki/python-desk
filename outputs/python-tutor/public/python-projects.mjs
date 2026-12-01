import { projects } from './python-course-book.mjs'
import { pythonLiteral } from './python-study.mjs'

const plans = {
  fundamentals: {
    signature: 'trip_report(legs_km, cost_per_km, budget)',
    contract: 'Return [distance_km, cost, over_budget]. Leg distances and cost per kilometre are nonnegative integers. The flag is true only when cost exceeds the budget.',
    objective: 'loops-total',
    cases: [
      ['Exactly on budget', [[3, 4], 2, 14], [7, 14, false]],
      ['No legs', [[], 2, 14], [0, 0, false]],
      ['One unit over', [[3, 4], 2, 13], [7, 14, true]]
    ]
  },
  programs: {
    signature: 'measurement_report(readings)',
    contract: 'Return [count, mean]. Inputs are signed numbers or None. Exclude only None. Return [0, None] when there are no valid readings.',
    objective: 'functions-guard',
    cases: [
      ['A valid mean of zero', [[-2, null, 2]], [2, 0]],
      ['No valid readings', [[null]], [0, null]],
      ['Fractional mean', [[0, 3, null]], [2, 1.5]]
    ],
    onward: ['/math#learn/math-calculus@1/math-average-rate', 'Compare mean and average rate in Numerical Calculus']
  },
  'python-bridge-unit': {
    signature: 'workshop_counts(labels)',
    contract: 'Return a dictionary of counts. Strip spaces at both ends and apply lower case to each label. Skip empty normalized labels. Dictionary display order is flexible.',
    objective: 'text-count',
    cases: [
      ['Different spellings', [[' Drawing ', 'drawing', 'Clay', '  ']], { drawing: 2, clay: 1 }],
      ['Only blank labels', [[' ', '']], {}],
      ['Keep distinct labels', [['wheel', 'wheel basics', 'WHEEL']], { wheel: 2, 'wheel basics': 1 }]
    ]
  },
  'python-practical-unit': {
    signature: 'booking_summary(bookings)',
    contract: 'Each record has room, minutes, and cancelled fields. Return a list of [room, active_minutes] rows. Skip cancelled records. Sort by decreasing minutes, then by room name ascending.',
    objective: 'py-record-group',
    cases: [
      ['Cancellation and tie', [[{room:'B',minutes:20,cancelled:false}, {room:'B',minutes:60,cancelled:true},
        {room:'B',minutes:10,cancelled:false}, {room:'A',minutes:30,cancelled:false}]], [['A',30],['B',30]]],
      ['All cancelled', [[{room:'A',minutes:20,cancelled:true}]], []],
      ['Minutes take priority', [[{room:'A',minutes:3,cancelled:false},{room:'B',minutes:5,cancelled:false}]], [['B',5],['A',3]]]
    ]
  },
  'python-combine-unit': {
    signature: 'supply_report(deliveries, returns)',
    contract: 'Each input row is [item_id, quantity]. Keep every ID present on either side and use zero for a missing side. Return rows [item_id, delivered, returned, net] sorted by ID.',
    objective: 'py-combine-aggregate',
    cases: [
      ['Multiple rows on both sides', [[['A',8],['A',4]], [['A',1],['A',1],['A',3],['B',2]]], [['A',12,5,7],['B',0,2,-2]]],
      ['Both empty', [[],[]], []],
      ['Unmatched item on each side', [[['B',3]], [['A',2]]], [['A',0,2,-2],['B',3,0,3]]]
    ]
  },
  'python-algorithms-unit': {
    signature: 'lookup_report(readings, threshold, sorted_keys, key)',
    contract: 'Scan the log in arrival order for the first value at or above threshold. Search strictly increasing calibration keys for an exact key. Return [log_index, key_index], using −1 for each miss.',
    objective: 'py-search-half',
    cases: [
      ['Fluctuating log and missing key', [[2,9,3,11],8,[2,4,8],5], [1,-1]],
      ['First reading qualifies exactly', [[8,2],8,[2,4,8],8], [0,2]],
      ['Empty inputs', [[],8,[],5], [-1,-1]]
    ],
    onward: ['/cpp#learn/cpp-vector-algorithms@1/cpp-algo-find', 'See how C++ handles an unsuccessful search']
  },
  'python-structures-unit': {
    signature: 'museum_route(neighbors, start, goal)',
    contract: 'Neighbors lists outgoing doors for each room. All rooms appear as keys and each door costs one hop. Return the minimum hops from start to goal, or −1 when unreachable.',
    objective: 'py-graph-hops',
    cases: [
      ['Follow a cycle without revisiting', [{A:['B'],B:['C'],C:['A'],D:[]},'A','C'], 2],
      ['Stay in the same room', [{A:['B'],B:[]},'A','A'], 0],
      ['One-way door', [{A:['B'],B:[]},'B','A'], -1]
    ]
  },
  'python-streams-unit': {
    signature: 'greenhouse_report(lines)',
    contract: 'Each string is one physical line. Skip blank lines. Split on whitespace. A valid line has exactly two fields: a case-sensitive greenhouse label and a signed adjustment accepted by int(). Return [totals, issues]. totals maps labels to net adjustments, keeping zero totals and counting repeated deliveries. For each malformed nonblank line, append [1-based line number, reason] in input order. Use "fields" for the wrong field count and "integer" for failed conversion. The case selector passes a list. To check one-shot input, choose a mix of valid and malformed rows. Add an assertion below your function comparing the results for your list and a fresh generator over it.',
    objective: 'py-stream-report',
    cases: [
      ['Blank, zero and a malformed amount', [[' ', 'bay 0', 'bay ?', 'annex 2']], [{bay: 0, annex: 2}, [[3, 'integer']]]],
      ['Repeated rows, cancellation and extra fields', [['east -2', 'east -2', 'east 4', 'north 2 extra', 'solo']], [{east: 0}, [[4, 'fields'], [5, 'fields']]]],
      ['No lines', [[]], [{}, []]]
    ]
  },
  'repair-dispatch': {
    unit: 'python-combine-unit',
    title: 'Plan a repair dispatch',
    signature: 'plan_dispatch(roster, requests, limit)',
    contract: 'A roster maps each crew to an ordered list of existing job IDs. Each request is [crew, job_id] in arrival order. Crew names and job IDs are nonempty, case-sensitive strings. Existing IDs are unique within a crew, and two crews may start with the same list object. limit is a nonnegative integer per crew.',
    rules: [
      'Return [queues, issues]. queues maps every original crew to its proposed queue. Keep all existing jobs and their order, even when a crew starts over capacity. Append accepted jobs in arrival order. Dictionary key order is flexible.',
      'For each rejected request, put [request_number, reason] in issues in arrival order. Number all requests starting at 1. Apply the first rule that fits: "unknown" for a missing crew, "duplicate" for a job already in that crew’s current queue, then "full" if the crew is at or above limit. Otherwise, accept the request. The same ID can appear in different crews.',
      'Leave both arguments unchanged. After the call, editing any returned crew queue must leave the original roster and all other returned queues unchanged.'
    ],
    steps: 'Write down how you will represent each crew’s proposed queue. Before you run anything, predict one case and write a test that could distinguish a plausible mistake. Use the sample cases to check your interpretation, then add assertions below your function for effects that a displayed return value cannot show.',
    hints: [
      'Trace one accepted and one rejected request. What changes after each? Which requirement only becomes observable if the caller edits a returned queue?',
      'Try constructing a Python roster in which two crew keys start with the same list. After calling your function, change one returned list and check both the original roster and the other crew’s returned list. A custom JSON case can test values, but it cannot create shared lists.',
      'Make one new list per crew before processing requests. Then choose whether to keep the rejection rules in your processing loop or extract them into a small helper.'
    ],
    reflection: 'After the cases pass, compare a short loop with a helper that decides the rejection reason. Explain where you would add a new rule and which test would catch a change to rejection priority.',
    reference: `def plan_dispatch(roster, requests, limit):
    queues = {crew: roster[crew].copy() for crew in roster}
    issues = []
    position = 0
    for crew, job in requests:
        position += 1
        if crew not in queues:
            issues.append([position, "unknown"])
        elif job in queues[crew]:
            issues.append([position, "duplicate"])
        elif len(queues[crew]) >= limit:
            issues.append([position, "full"])
        else:
            queues[crew].append(job)
    return [queues, issues]`,
    objective: 'py-combine-verify',
    cases: [
      ['Arrival order, repeats, and crew capacity', [{North: ['J0'], South: [], West: []},
        [['East', 'J0'], ['North', 'K'], ['South', 'Z'], ['South', 'B'], ['North', 'J0'], ['North', 'N'], ['South', 'K']], 3],
      [{North: ['J0', 'K', 'N'], South: ['Z', 'B', 'K'], West: []}, [[1, 'unknown'], [5, 'duplicate']]]],
      ['Duplicate and full at the limit', [{Bench: ['X', 'Y'], Spare: []},
        [['Bench', 'X'], ['Bench', 'Z'], ['Spare', 'X'], ['Spare', 'X']], 2],
      [{Bench: ['X', 'Y'], Spare: ['X']}, [[1, 'duplicate'], [2, 'full'], [4, 'duplicate']]]],
      ['Zero capacity with existing work', [{A: ['R'], B: []}, [['B', 'Q'], ['A', 'Q']], 0],
        [{A: ['R'], B: []}, [[1, 'full'], [2, 'full']]]]
    ]
  }
}

export const projectPlans = Object.fromEntries(Object.entries(plans).map(([id, plan]) => [id, {
  ...plan, unit: plan.unit ?? id, title: plan.title ?? projects[id][0], steps: plan.steps ?? projects[id][3], name: plan.signature.split('(')[0],
  starter: 'def ' + plan.signature + ':\n    # Write your solution here.\n    pass\n'
}]))
export const projectsForUnit = unit => Object.entries(projectPlans).filter(([, plan]) => plan.unit === unit)
export const projectURL = id => '#project/' + id
export function projectReturn(token, pathname, block, lessonURL) {
  if (!token?.startsWith('project~')) return ''
  const id = token.slice(8)
  if (!Object.hasOwn(projectPlans, id)) return ''
  const plan = projectPlans[id]
  return (pathname === '/' && plan.objective === block) || plan.onward?.[0] === pathname + lessonURL
    ? '/' + projectURL(id) : ''
}

export function projectCall(plan, args) {
  if (!Array.isArray(args)) throw new Error('Put the function arguments in a JSON list, in the order shown.')
  const arity = plan.signature.slice(plan.signature.indexOf('(') + 1, -1).split(',').length
  if (args.length !== arity) throw new Error('Supply ' + arity + ' arguments in the outer list.')
  return plan.name + '(' + args.map(pythonLiteral).join(', ') + ')'
}

