import { practice } from './studio-defs.mjs'
import { pythonLiteral } from './python-study.mjs'
import { DAY, itemExposure } from './model.mjs'

const skill = {
  id: 'python-event-registration', title: 'Event registration report', optional: true,
  requires: ['python-text', 'python-testable-functions'],
  summary: 'Clean a registration list, report unique attendance, and test which rules change the totals.'
}

const rules = [
  'Each row is a dictionary with a nonempty session name under "session" and a string ID under "attendee_id". Only rows with "status" exactly equal to "confirmed" qualify. A missing status, "Confirmed", and "waitlisted" do not qualify.',
  'Apply strip().casefold() to the attendee ID and ignore it if the result is empty. Keep interior whitespace in IDs. Keep session names exactly as given.',
  'Count each cleaned ID once per session and once across the whole event. Leave out sessions with no qualifying attendees.',
  'Return a dictionary with two keys. "sessions" holds a list of [session name, count] lists in ascending Python sorted() order by session name. "event_total" holds the distinct attendee count. Either dictionary key order is fine. With no qualifying rows, return {"sessions": [], "event_total": 0}.'
]

const row = (session, attendee_id, status = 'confirmed') => ({ session, attendee_id, status })
const report = (sessions, event_total) => ({ sessions, event_total })
const testCase = (fn, rows, want, label, category = 'return') => ({ fn, args: [rows], want, label, category })
const displayRows = rows => '[\n' + rows.map(entry => '    ' + pythonLiteral(entry) + ',').join('\n') + '\n]'

const reading = [
  { label: 'Normalize IDs before comparing', section: 'normalize-text', heading: 'check-for-key-collisions' },
  { label: 'Separate counting from display order', section: 'dictionary-counts', heading: 'separate-update-order-from-display-order' },
  { label: 'Pick a test that distinguishes two behaviors', section: 'test-for-a-bug', heading: 'separate-neighbor-cases' }
]

const exampleRows = [
  row('Print Studio', ' N-7 '), row('Print Studio', 'n-7'), row('Book Lab', 'N-7'),
  row('Zine Table', 'Q-2', 'waitlisted')
]
const worked = practice('py-capstone-registration-predict', skill.id, 'worked', 'Predict the event totals', {
  optional: true, prompt: 'The fictional Canal Arts Open House wants a report for room leads and a distinct attendee count for the event coordinator. Read its four registration rows and predict both totals.',
  example: {
    code: 'rows = ' + displayRows(exampleRows),
    why: 'What should the report say for each session and for the whole event? What happens to Zine Table?',
    reasoning: 'Print Studio and Book Lab each count the same attendee. The waitlisted row leaves Zine Table out. Adding the room counts gives two seat bookings, and the event total is one person.',
    trace: {
      columns: ['Registration visited', 'Cleaned ID used', 'Print Studio', 'Book Lab', 'Distinct event attendees'],
      rows: [
        ['Print Studio · first row', 'n-7', '1', '0', '1'],
        ['Print Studio · repeated ID', 'n-7', '1', '0', '1'],
        ['Book Lab · same person', 'n-7', '1', '1', '1'],
        ['Zine Table · waitlisted', 'None added', '1', '1', '1']
      ],
      result: report([['Book Lab', 1], ['Print Studio', 1]], 1)
    }
  }
})

const guided = practice('py-capstone-registration-guided', skill.id, 'guided', 'Build the Makers Night report', {
  optional: true, objective: 'py-test-compose',
  prompt: 'Makers Night volunteers need a count for each session and a count for the event. Finish makers_report(rows) by completing two helpers: first decide which ID to accept, then decide how a qualifying ID changes the two groups. Run the public sample. Add a test of your own as an assert below the functions. Write down the expected report first and choose the smallest input that could expose a mistake.',
  starter: `def confirmed_id(row):
    # Return a cleaned ID, or "" when this row should be ignored.
    return ""

def collect(rows):
    by_session = {}
    all_ids = set()
    for row in rows:
        attendee = confirmed_id(row)
        if not attendee:
            continue
        session = row["session"]
        # Update the collection for this session and the collection for the event.
    return by_session, all_ids

def makers_report(rows):
    by_session, all_ids = collect(rows)
    ordered = [[name, len(by_session[name])] for name in sorted(by_session)]
    return {"sessions": ordered, "event_total": len(all_ids)}

# Add an assert here with a small input and the report you expect.
`,
  solution: `def confirmed_id(row):
    if row.get("status") == "confirmed":
        return row["attendee_id"].strip().casefold()
    return ""

def collect(rows):
    by_session = {}
    all_ids = set()
    for row in rows:
        attendee = confirmed_id(row)
        if not attendee:
            continue
        session = row["session"]
        if session not in by_session:
            by_session[session] = set()
        by_session[session].add(attendee)
        all_ids.add(attendee)
    return by_session, all_ids

def makers_report(rows):
    by_session, all_ids = collect(rows)
    ordered = [[name, len(by_session[name])] for name in sorted(by_session)]
    return {"sessions": ordered, "event_total": len(all_ids)}`,
  tests: [
    testCase('makers_report', [row('Repair', 'K3'), row('Clay', 'k3'), row('Clay', 'J5')], report([['Clay', 2], ['Repair', 1]], 2), 'One guest in two sessions'),
    testCase('makers_report', [row('Weaving', ' M2 '), row('Weaving', 'm2'), row('Weaving', 'M3')], report([['Weaving', 2]], 2), 'Repeated ID spellings'),
    testCase('makers_report', [row('Stitching', '  '), row('Repair', 'Z9', 'waitlisted')], report([], 0), 'No qualifying attendees', 'branch'),
    testCase('makers_report', [], report([], 0), 'Empty roster', 'empty-input')
  ],
  hints: [
    'Pick one row to trace. Should it reach collect at all? Decide what confirmed_id can return to tell the caller to skip it.',
    'Imagine K3 joining Clay after already joining Repair. Should the Clay set grow? Should the event set grow? A set keeps one copy of a value even after repeated add calls.'
  ],
  study: {
    sample: 0,
    takeaway: 'A single accepted registration can update two sets whose sizes answer different questions.',
    walkthrough: [
      'The first helper decides eligibility and returns one normalized string. An ignored row returns an empty string, so collect skips it before creating a session entry.',
      'Collect keeps one set for each session and one for the event. The same ID can belong to two session sets and only occupy one place in the event set.',
      'The report converts set sizes into counts, then sorts session names for display. Test two confirmed rows with one ID and two different sessions to catch a report that sums room counts.'
    ],
    feedback: [
      'Write down the two session counts and the event count separately. K3 should enter both session collections while adding only one person to the event.',
      'Compare the cleaned ID from each Weaving row. The first two rows should share one place in the session and the whole event.',
      'Check whether any session bucket was created before the status and blank-ID checks.',
      'Trace the collections immediately after initialization. Empty input should still return a report.'
    ],
    after: 'The cleanup helper gives the collector either one usable ID or an empty string to skip. The collector preserves two kinds of membership. The last function just sorts and counts. To catch accidental addition of session counts, assert a report for two confirmed rows with the same ID in different sessions. Each session should show 1 and the event should show 1.'
  }
})

const independent = practice('py-capstone-registration-independent', skill.id, 'independent', 'Build the Harbor Skills Day report', {
  optional: true, difficulty: 'stretch', objective: 'py-test-compose',
  prompt: 'Harbor Skills Day combines registrations from separate sign-up tables. Rows can arrive interleaved and repeat. Write registration_report(rows) so room leads can see their own attendance counts and the organizer can see the number of people across the day. Choose your own helpers and tests. The order in which rows arrive must not affect the report.',
  starter: 'def registration_report(rows):\n    pass\n',
  solution: `def registration_report(rows):
    by_session = {}
    all_ids = set()
    for row in rows:
        if row.get("status") != "confirmed":
            continue
        attendee = row["attendee_id"].strip().casefold()
        if not attendee:
            continue
        session = row["session"]
        if session not in by_session:
            by_session[session] = set()
        by_session[session].add(attendee)
        all_ids.add(attendee)
    return {
        "sessions": [[name, len(by_session[name])] for name in sorted(by_session)],
        "event_total": len(all_ids),
    }`,
  tests: [
    testCase('registration_report', [row('Maps', ' P8 '), row('Dock', 'T4'), row('Maps', 'p8')], report([['Dock', 1], ['Maps', 1]], 2), 'Public sample · repeated registration'),
    testCase('registration_report', [], report([], 0), 'Empty sign-up list', 'empty-input'),
    testCase('registration_report', [row('Beacon', ' \t '), row('Lantern', 'L1', 'Confirmed'),
      { session: 'Jets', attendee_id: 'J2' }, row('Dock', 'T4', 'waitlisted')], report([], 0), 'No qualifying registrations', 'branch'),
    testCase('registration_report', [row('Flags', ' A9 '), row('Mooring', 'b3'), row('Flags', 'a9'), row('Mooring', 'A9')], report([['Flags', 1], ['Mooring', 2]], 2), 'Event counts each attendee across sessions'),
    testCase('registration_report', [row('Print', ' Maß '), row('Print', 'MASS'), row('Print', 'ma ss')], report([['Print', 2]], 2), 'Case-fold IDs and retain interior spaces'),
    testCase('registration_report', [row('yard', 'R2'), row('Gallery', 'X1'), row('Yard', 'Y1'), row('Gallery', 'N7', 'cancelled')], report([['Gallery', 1], ['Yard', 1], ['yard', 1]], 3), 'Exact session names in sorted order')
  ],
  hints: [
    'Choose a row and trace whether it should reach the counting step. Check status separately from the cleaned ID.',
    'Draw two columns for distinct registrations: one distinguished by session and ID, and one distinguished by ID alone. Which totals can each column answer?'
  ],
  study: {
    sample: 0,
    takeaway: 'Unique people within a session and unique people across an event require different groups.',
    walkthrough: [
      'Filter by exact status and clean the ID before creating any group.',
      'Each qualifying row adds the cleaned ID to its session set and the event set. Taking sizes at the end avoids counting repeated registrations.',
      'Sort the session names when making the output list. Test a repeated registration separately from a guest who attended two sessions.'
    ],
    feedback: [
      'Trace both P8 spellings through cleanup. Then compare the order of the two reported session names with sorted().',
      'Check the result with zero loop iterations. The report still needs both keys.',
      'Inspect the ID after stripping and check whether missing or differently cased statuses get through.',
      'Write out the attendee IDs for Flags and Mooring, then make a separate list across the event. A9 belongs to both sessions.',
      'Compare the results of casefold() on "Maß" and "MASS". The space inside "ma ss" still matters.',
      'Check the session names before and after ordering. "Yard" and "yard" are two different sessions here.'
    ],
    reflection: {
      prompt: 'Invent a tiny list of confirmed registrations where adding the session counts gives a larger number than counting the people at the event.',
      answer: 'Two confirmed rows, "Sketch, A" and "Print, A", give two bookings and one person. Repeat "Sketch, A" and there are now three raw rows. The counts stay at two bookings and one person.',
      rubric: [
        'I explain why repeating a raw row within one session leaves both reported counts alone.',
        'I explain that the sum of the session counts measures distinct session–attendee pairs.',
        'I explain why one person with bookings in different sessions contributes several pairs and only one event attendee.'
      ]
    }
  }
})

const logRow = (site, instrument) => ({ site, instrument })
const instrumentCase = (rows, counts, shared, label) =>
  testCase('instrument_report', rows, { site_counts: counts, shared_instruments: shared }, label)

const transfer = practice('py-capstone-instrument-sites', skill.id, 'transfer', 'Find instruments reported across sites', {
  optional: true, objective: 'py-test-compose',
  prompt: 'A fictional maintenance crew logs each instrument incident. Write instrument_report(logs) to give each site its instrument count and flag instruments that appear at two or more distinct sites. Propose a small test: name the logs you would use, what you expect, and what mistake the test would catch. You can keep it as a comment or an assert below your function.',
  rules: [
    'Each row is a dictionary with two nonempty strings, "site" and "instrument". All rows are incident logs. Compare both strings exactly as given.',
    'Return a dictionary with "site_counts", a list of [site, count] lists ordered by site using sorted(), and "shared_instruments", a sorted list of instruments reported at two or more different sites.',
    'Count each instrument once at a given site. An instrument with repeated logs at just one site is not shared. Include every site present. Empty input returns {"site_counts": [], "shared_instruments": []}.'
  ],
  starter: 'def instrument_report(logs):\n    pass\n',
  solution: `def instrument_report(logs):
    instruments_by_site = {}
    sites_by_instrument = {}
    for row in logs:
        site = row["site"]
        instrument = row["instrument"]
        instruments_by_site.setdefault(site, set()).add(instrument)
        sites_by_instrument.setdefault(instrument, set()).add(site)
    return {
        "site_counts": [[site, len(instruments_by_site[site])] for site in sorted(instruments_by_site)],
        "shared_instruments": sorted(name for name in sites_by_instrument if len(sites_by_instrument[name]) >= 2),
    }`,
  tests: [
    instrumentCase([logRow('West', 'Tuner'), logRow('East', 'Meter'), logRow('West', 'Tuner'), logRow('East', 'Tuner')],
      [['East', 2], ['West', 1]], ['Tuner'], 'Public sample · instrument appears at two sites'),
    instrumentCase([], [], [], 'Empty log'),
    instrumentCase([logRow('Hill', 'Analyzer'), logRow('Hill', 'Analyzer'), logRow('Valley', 'Gauge')],
      [['Hill', 1], ['Valley', 1]], [], 'Repeated logs at one site do not qualify'),
    instrumentCase([logRow('Zeta', 'Scope'), logRow('Alpha', 'Scope'), logRow('Zeta', 'Clamp'),
      logRow('Alpha', 'Clamp'), logRow('Bay', 'Scope'), logRow('Alpha', 'Scope')],
      [['Alpha', 2], ['Bay', 1], ['Zeta', 2]], ['Clamp', 'Scope'], 'Multiple shared instruments in sorted order'),
    instrumentCase([logRow('Dock', 'Meter'), logRow('dock', 'meter'), logRow('Dock', 'meter')],
      [['Dock', 2], ['dock', 1]], ['meter'], 'Use exact site and instrument names')
  ],
  hints: ['What two questions does the report answer? For each one, name what you group by and what should be distinct.'],
  study: {
    sample: 0,
    takeaway: 'Cross-site evidence comes from different sites reporting the same instrument.',
    walkthrough: [
      'Group instruments by site to count each instrument once in that site.',
      'Group sites by instrument to count how many distinct sites reported it.',
      'Sort the lists at the end. Use a duplicate at one site as a test of what earns a shared flag.'
    ],
    feedback: [
      'Trace the Tuner logs by site. Which of those visits adds a new site?',
      'With no logs, both lists should still be present.',
      'Analyzer repeats, but both logs are from Hill. List its distinct sites.',
      'Write down all sites for each instrument before sorting the result.',
      'Compare exact strings. Dock and dock identify different sites in this brief.'
    ]
  }
})

export function capstoneFollowup(events, now = Date.now()) {
  const anchor = itemExposure(events, independent).grades[0]
  const due = anchor ? Date.parse(anchor.at) + 7 * DAY : null
  return { due, ready: due !== null && now >= due }
}

export function checkAttendanceWitness({ rows, bookings, attendees }) {
  const lines = rows.trim().split(/\r?\n/).filter(line => line.trim())
  const pairs = lines.map(line => line.split(',').map(value => value.trim()))
  if (!pairs.length || pairs.length > 8 || pairs.some(pair => pair.length !== 2 || !pair[0] || !/^[a-z0-9-]+$/i.test(pair[1]))) {
    return { error: 'Enter one to eight session, ID rows. Use letters A–Z, digits, or hyphens in each ID.' }
  }
  const cleaned = pairs.map(([session, person]) => [session, person.toLowerCase()])
  const pairCount = new Set(cleaned.map(pair => JSON.stringify(pair))).size
  const peopleCount = new Set(cleaned.map(([, person]) => person)).size
  return { raw: pairs.length, pairCount, peopleCount, distinguishes: pairCount > peopleCount,
    countsMatch: [bookings, attendees].every(value => /^\d+$/.test(value)) &&
      Number(bookings) === pairCount && Number(attendees) === peopleCount }
}

export const pythonCapstone = {
  skill, afterUnit: 'python-practical-unit', rules, reading, transfer, bank: [worked, guided, independent, transfer],
  description: 'Plan, build, and test an attendance report from fictional registration records.'
}
