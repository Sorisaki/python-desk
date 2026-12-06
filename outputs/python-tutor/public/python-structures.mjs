import { chapter, choice, short } from './studio-defs.mjs'
import { activity, assessedUnit, coding, lesson, worked } from './python-cs-defs.mjs'

const structures = {
  id: 'python-stack-queue', title: 'Choose a stack or a queue',
  summary: 'Trace last-in-first-out and first-in-first-out, then separate service order from storage.',
  requires: ['lists', 'functions']
}
const graph = {
  id: 'python-graph-hops', title: 'Explore a small network',
  summary: 'Use neighbor lookup, a frontier queue, and a visited set to find minimum hops.',
  requires: [structures.id, 'python-text']
}
const stackId = 'py-structure-undo'
const queueId = 'py-structure-serve'
const indexId = 'py-structure-index'
const neighborId = 'py-graph-neighbors'
const layerId = 'py-graph-layers'
const hopsId = 'py-graph-hops'

const undo = lesson(stackId, 'Undo the latest saved action first', [
  'Suppose an editor saves formatting steps in sequence: border, then date, then initials. Clicking Undo must remove initials first, never border. Removing from the opposite end would undo your earliest work while leaving your latest mistake behind. A stack prevents that by allowing additions and removals only at the same end, enforcing last-in, first-out (LIFO) order.',
  'Represent a stack with a Python list by pairing append(action) to push onto the right end (the top) with pop() to remove from that same end. Older items stay parked toward index 0, so each push places a new top item and each pop() reduces the remaining history by one.',
  'Calling pop() on an empty list raises IndexError rather than silently doing nothing. Always guard removals with while stamps: or if stamps: before popping, and test extra pops past emptiness to make sure idle requests never crash.'
], `stamps = ["border", "date", "initials"]
while stamps:
    print("undo", stamps.pop())
print("no actions remain")`, 'undo initials\nundo date\nundo border\nno actions remain',
{ ...choice('cp-py-structure-undo', stackId, 'You add crop, then caption. Which action should the first undo remove?', ['crop', 'caption', 'both'], 1,
  'Caption was added last, so it is the first thing removed from the stack.'),
mistakes: {
  0: 'crop was added first and sits beneath caption on the stack, so it leaves last.',
  2: 'A single pop() removes only one item from the top of the stack.'
} },
'Predict all three printed actions. Which action would go first if a fourth were added at the end?',
{
  subgoals: [
    { lines: [1, 1], label: 'Initialize stack oldest-at-left, newest-at-right' },
    { lines: [2, 3], label: 'Guard emptiness with while stamps: and pop newest top item' },
    { lines: [4, 4], label: 'Continue after stack empties cleanly' }
  ],
  columns: ['Step', 'Stack before pop()', 'Returned by pop()', 'Stack after'],
  rows: [
    ['1', '["border", "date", "initials"]', '"initials"', '["border", "date"]'],
    ['2', '["border", "date"]', '"date"', '["border"]'],
    ['3', '["border"]', '"border"', '[]']
  ],
  walkthrough: {
    title: 'Follow LIFO pop() from top to bottom',
    purpose: 'See how while stamps: guards each removal until the list is empty.',
    code: [
      'stamps = ["border", "date", "initials"]',
      'while stamps:',
      '    print("undo", stamps.pop())',
      'print("no actions remain")'
    ],
    steps: [
      { title: 'Start with 3 saved actions', line: 1,
        memory: [{ label: 'stamps', value: '["border", "date", "initials"]' }, { label: 'top', value: '"initials"' }],
        note: 'The newest action "initials" sits at the right end of the list.' },
      { title: 'First pop() removes "initials"', line: 3,
        memory: [{ label: 'popped', value: '"initials"', tag: 'updated' }, { label: 'stamps', value: '["border", "date"]', tag: 'changed' }],
        note: 'stamps is truthy (length 3), so pop() removes index -1 and shrinks the list.' },
      { title: 'Second and third pops drain remaining actions', line: 3,
        memory: [{ label: 'popped', value: '"date", then "border"', tag: 'updated' }, { label: 'stamps', value: '[]', tag: 'changed' }],
        note: 'Each pop() takes the current top until stamps becomes empty [].' },
      { title: 'while stamps: exits without IndexError', line: 4,
        memory: [{ label: 'bool(stamps)', value: 'False' }, { label: 'status', value: 'done', tag: 'updated' }],
        note: 'Empty list [] is falsy, ending the loop safely before another pop() runs.' }
    ]
  },
  experiment: {
    prompt: 'Test what happens without an emptiness guard or when pushes and pops interleave.',
    inputs: [
      { id: 'empty-pop-trap', label: 'Unguarded pop() on empty stack raises IndexError',
        code: `stamps = ["border"]
print("first pop:", stamps.pop())
try:
    stamps.pop()
except IndexError as err:
    print("unguarded second pop raised IndexError:", err)`,
        observed: 'first pop: border\nunguarded second pop raised IndexError: pop from empty list',
        explanation: 'Once the last action is removed, calling pop() without checking if stamps: fails with IndexError.' },
      { id: 'interleaved-lifo', label: 'Push A, push B, pop, push C, pop',
        code: `stamps = []
for ev in ["crop", "caption", None, "tint", None]:
    if ev is not None:
        stamps.append(ev)
    elif stamps:
        print("undo", stamps.pop())
print("still saved:", stamps)`,
        observed: 'undo caption\nundo tint\nstill saved: [\'crop\']',
        explanation: 'Each undo removes only the newest item currently on top, leaving "crop" untouched at the bottom.' }
    ]
  },
  reflection: {
    question: 'Why does popping from an empty stack in an application usually require checking if stamps: instead of returning None implicitly?',
    answer: 'Python’s list.pop() raises IndexError when empty rather than returning None, so an explicit emptiness check prevents crashes and lets the caller ignore an idle undo safely.'
  }
})

const service = lesson(queueId, 'Serve waiting arrivals in first-in-first-out order', [
  'Suppose Yu and Isabel are waiting at a service desk when Mara arrives. If your code calls line.pop() instead of line.pop(0), Mara gets served right away while Yu waits indefinitely. A queue enforces first-in, first-out (FIFO) fairness: newcomers always append to the back, and service always takes the earliest arrival at the front.',
  'On a short list, append(name) adds at the back and pop(0) removes index 0 from the front. Note the hidden storage cost: deleting index 0 shifts every remaining waiting reference one position left, doing linear work when lines grow long.',
  'Like a stack, calling pop(0) on an empty list raises IndexError, so always check if line: before serving. Keeping the FIFO contract separate from storage lets you switch to faster structures later without changing service order.'
], `line = ["Yu", "Isabel"]
print("served", line.pop(0))
line.append("Mara")
print("served", line.pop(0))
print("waiting", line)`, "served Yu\nserved Isabel\nwaiting ['Mara']",
{ ...choice('cp-py-structure-serve', queueId, 'Lee and Vic are waiting in that order. Which name goes first after Bo joins at the back?', ['Bo', 'Vic', 'Lee'], 2,
  'Lee is still the earliest waiting arrival.'),
mistakes: {
  0: 'Bo arrived last and joined the back of the queue, so Bo waits behind Lee and Vic.',
  1: 'Vic arrived after Lee; FIFO serves the earliest waiting arrival first.'
} },
'Predict who is next after Mara arrives. Which arrival would pop() remove at that point?',
{
  subgoals: [
    { lines: [1, 2], label: 'Serve earliest arrival at index 0 with pop(0)' },
    { lines: [3, 3], label: 'Append newcomer Mara to the back of the line' },
    { lines: [4, 5], label: 'Serve next front arrival and inspect remaining line' }
  ],
  columns: ['Step', 'Operation', 'Served', 'Queue after'],
  rows: [
    ['1', 'line.pop(0)', '"Yu"', '["Isabel"]'],
    ['2', 'line.append("Mara")', '—', '["Isabel", "Mara"]'],
    ['3', 'line.pop(0)', '"Isabel"', '["Mara"]']
  ],
  walkthrough: {
    title: 'Trace FIFO service across append and pop(0)',
    purpose: 'See why Isabel stays ahead of newcomer Mara even after Yu is served.',
    code: [
      'line = ["Yu", "Isabel"]',
      'print("served", line.pop(0))',
      'line.append("Mara")',
      'print("served", line.pop(0))',
      'print("waiting", line)'
    ],
    steps: [
      { title: 'Initial queue: Yu then Isabel', line: 1,
        memory: [{ label: 'line', value: '["Yu", "Isabel"]' }, { label: 'front', value: '"Yu"' }],
        note: 'Index 0 holds the earliest waiting visitor.' },
      { title: 'pop(0) serves Yu and shifts Isabel to index 0', line: 2,
        memory: [{ label: 'served', value: '"Yu"', tag: 'updated' }, { label: 'line', value: '["Isabel"]', tag: 'changed' }],
        note: 'Removing index 0 slides Isabel left into slot 0.' },
      { title: 'Mara joins at the back', line: 3,
        memory: [{ label: 'line', value: '["Isabel", "Mara"]', tag: 'changed' }],
        note: 'append adds to the right end, leaving Isabel first in line.' },
      { title: 'Second pop(0) serves Isabel; Mara waits', line: 5,
        memory: [{ label: 'served', value: '"Isabel"', tag: 'updated' }, { label: 'line', value: '["Mara"]', tag: 'changed' }],
        note: 'FIFO keeps Mara behind Isabel until the next service.' }
    ]
  },
  experiment: {
    prompt: 'See how pop() turns a queue into a stack, and count how many element shifts pop(0) performs.',
    inputs: [
      { id: 'pop-vs-pop0', label: 'Bug: using pop() instead of pop(0) starves Yu',
        code: `line = ["Yu", "Isabel"]
print("buggy pop():", line.pop())
line.append("Mara")
print("buggy pop():", line.pop())
print("stranded:", line)`,
        observed: "buggy pop(): Isabel\nbuggy pop(): Mara\nstranded: ['Yu']",
        explanation: 'pop() removes from the back, so Yu—who arrived first—is never served while newer items keep arriving.' },
      { id: 'shift-count', label: 'Measure how many shifts pop(0) causes on 5 items',
        code: `line = ["A", "B", "C", "D", "E"]
shifts = 0
while line:
    line.pop(0)
    shifts += len(line)
print("total shifts for 5 items:", shifts)`,
        observed: 'total shifts for 5 items: 10',
        explanation: 'Every pop(0) slides all remaining elements left by one slot, totaling 4 + 3 + 2 + 1 = 10 shifts.' }
    ]
  },
  reflection: {
    question: 'Why does a queue with only one item fail to distinguish append/pop(0) from append/pop()?',
    answer: 'When a list holds only 1 item, index 0 and index -1 are the exact same slot. Put at least two items in before the first removal to tell FIFO apart from LIFO.'
  }
})

const cursor = lesson(indexId, 'Advance a front index to consume without moving the list', [
  'Deleting index 0 with pop(0) slides every remaining reference left on each service call. To keep FIFO service order without shifting elements—and without external imports—leave arrivals where they land in line and track a front integer index. Watch the classic pitfall: once all items are served, bool(line) is still True because old entries remain in the list.',
  'Under this cursor model, line[:front] holds served history and line[front:] is the active waiting queue. Reading line[front] and incrementing front += 1 takes constant time, and appending new arrivals at the end never disturbs front.',
  'The queue is empty exactly when front == len(line) (so front < len(line) is False). Because consumed prefixes stay in memory, a long-running service reclaims space occasionally with line = line[front:]; front = 0 or switches to collections.deque.'
], `line = ["lead", "inspect", "pack"]
front = 0
while front < len(line):
    print(front, line[front], line[front + 1:])
    front += 1
print(front == len(line))`, "0 lead ['inspect', 'pack']\n1 inspect ['pack']\n2 pack []\nTrue",
coding('cp-py-structure-front', indexId,
  'Finish has_waiting(items, front). Return True when front is a valid index into the list. Assume 0 <= front <= len(items).',
  'has_waiting(items, front)', 'return front < len(items)',
  [[[[1], 0], true, 'One waiting'], [[[1], 1], false, 'Stored but consumed'], [[[], 0], false, 'No arrivals']],
  'The waiting suffix is empty when the front reaches the list length.', 'return bool(items)  # This also counts consumed entries.'),
'Predict the final front index. Check why the queue is empty even though the list has not changed.',
{
  subgoals: [
    { lines: [1, 2], label: 'Keep backing list and start front cursor at 0' },
    { lines: [3, 5], label: 'Check front < len(line), serve line[front], advance front' },
    { lines: [6, 6], label: 'Verify emptiness with front == len(line)' }
  ],
  columns: ['Front before service', 'Served', 'Still waiting'],
  rows: [
    ['0', 'lead', 'inspect and pack'],
    ['1', 'inspect', 'pack'],
    ['2', 'pack', 'none']
  ],
  walkthrough: {
    title: 'Walk front past stored history without shifting line',
    purpose: 'Observe how line stays length 3 while line[front:] shrinks to empty.',
    code: [
      'line = ["lead", "inspect", "pack"]',
      'front = 0',
      'while front < len(line):',
      '    print(front, line[front], line[front + 1:])',
      '    front += 1',
      'print(front == len(line))'
    ],
    steps: [
      { title: 'Start with front = 0', line: 2,
        memory: [{ label: 'front', value: '0' }, { label: 'len(line)', value: '3' }, { label: 'waiting', value: '["lead","inspect","pack"]' }],
        note: 'All 3 items sit at or past front.' },
      { title: 'Serve index 0 ("lead"), advance front to 1', line: 5,
        memory: [{ label: 'served', value: '"lead"', tag: 'updated' }, { label: 'front', value: '1', tag: 'updated' }, { label: 'waiting', value: '["inspect","pack"]', tag: 'changed' }],
        note: '"lead" remains in line[0] as history, unshifted.' },
      { title: 'Serve index 1 ("inspect"), advance front to 2', line: 5,
        memory: [{ label: 'served', value: '"inspect"', tag: 'updated' }, { label: 'front', value: '2', tag: 'updated' }, { label: 'waiting', value: '["pack"]', tag: 'changed' }],
        note: 'Only index 2 remains waiting.' },
      { title: 'Serve index 2 ("pack"); front == len(line)', line: 6,
        memory: [{ label: 'front', value: '3', tag: 'updated' }, { label: 'bool(line)', value: 'True' }, { label: 'front < len(line)', value: 'False', tag: 'changed' }],
        note: 'The list still holds 3 items, yet front == 3 means zero items are waiting.' }
    ]
  },
  experiment: {
    prompt: 'Expose the bool(line) emptiness trap and check idle service followed by a new arrival.',
    inputs: [
      { id: 'bool-line-trap', label: 'Bug: testing if line: reports non-empty after serving all items',
        code: `line = ["lead", "inspect", "pack"]
front = 3
print("bool(line) says waiting?:", bool(line))
print("front < len(line) says waiting?:", front < len(line))
print("waiting slice:", line[front:])`,
        observed: 'bool(line) says waiting?: True\nfront < len(line) says waiting?: False\nwaiting slice: []',
        explanation: 'bool(line) counts served prefix entries in line[:front]. Only front < len(line) measures unconsumed items.' },
      { id: 'idle-then-arrive', label: 'Idle service leaves front parked for next arrival',
        code: `line = ["Ada"]
front = 0
for ev in [None, None, "Bo", None]:
    if ev is not None:
        line.append(ev)
    elif front < len(line):
        print("served:", line[front])
        front += 1
    else:
        print("idle (front stays", str(front) + ")")`,
        observed: 'served: Ada\nidle (front stays 1)\nserved: Bo',
        explanation: 'When front == len(line), an idle call must NOT increment front; otherwise Bo at index 1 would be skipped.' }
    ]
  },
  reflection: {
    question: 'If a front-index queue runs all day, what happens to memory, and how can you fix it without changing FIFO behavior?',
    answer: 'Consumed entries pile up in line[:front]. Periodically compacting with line = line[front:]; front = 0 or using collections.deque reclaims consumed memory while keeping identical FIFO service order.'
  }
})

const fifo = `items = []
front = 0
served = []
for event in events:
    if event is not None:
        items.append(event)
    elif front < len(items):
        served.append(items[front])
        front += 1
return served`
const lifo = `pending = []
removed = []
for event in events:
    if event is not None:
        pending.append(event)
    elif pending:
        removed.append(pending.pop())
return removed`
const queueBank = [
  worked(structures, cursor, 'Why can a list containing three items represent an empty queue?', 'The front index passed all three. Only positions at or after front are still waiting.'),
  activity(structures, 'guided', 'Replay the actions removed from an undo stack', coding('py-stack-stamps-guide', stackId,
    'Complete undone(events). Each string saves an action. None undoes the last action still saved, if there is one. Return the undone action strings in the order they are undone.',
    'undone(events)', lifo,
    [[[[ 'trim', 'stamp', null, 'seal', null, null, null]], ['stamp', 'seal', 'trim'], 'Pop the latest and guard an empty stack'],
      [[[null, 'add']], [], 'Empty undo and a new action'], [[[]], [], 'No events']],
    'Append saved actions and remove the newest at each valid undo.',
    lifo.replace('removed.append(pending.pop())', 'pass  # Remove the latest saved action and record it.')),
  ['Ask which end of the list holds the most recent saved action.']),
  activity(structures, 'independent', 'Replay a front-desk service queue', coding('py-queue-desk', indexId,
    'Write serve_visitors(events). A string is an arrival and None is a request to serve the earliest waiting arrival. Ignore a request when nobody is waiting. Return served names in service order, including separate arrivals with the same name. A list and front index can represent the queue.',
    'serve_visitors(events)', fifo,
    [[[[ 'Ada', 'Bo', null, 'Cy', null, null, null]], ['Ada', 'Bo', 'Cy'], 'Keep order across arrivals and empty service'],
      [[[null, 'Lee', null, null, 'Lee', null]], ['Lee', 'Lee'], 'Empty service and repeated arrivals'],
      [[[ 'Mia', 'Tai']], [], 'Arrivals are still waiting'], [[[]], [], 'Empty']],
    'The next waiting item is at the front of the unconsumed suffix.')),
  activity(structures, 'delayed', 'Report work still available to undo', coding('py-stack-remaining', stackId,
    'Write undo_history(events). Strings save actions and None undoes the latest saved action if possible. Return the actions still saved, oldest first.',
    'undo_history(events)', 'history = []\nfor event in events:\n    if event is not None:\n        history.append(event)\n    elif history:\n        history.pop()\nreturn history',
    [[[[ 'A', 'B', null, 'C']], ['A', 'C'], 'Remove newest then append'], [[[null, 'B', null, null]], [], 'Guard empty history'],
      [[[ 'X', 'X']], ['X', 'X'], 'Repeated actions still exist'], [[[]], [], 'No actions']], 'The remaining stack already lists actions oldest first.')),
  activity(structures, 'delayed', 'Show the line still waiting after service', coding('py-queue-waiting', queueId,
    'Write waiting(events). Strings join the line and None serves the oldest waiting arrival when possible. Return the names still waiting, earliest first.',
    'waiting(events)', 'items = []\nfront = 0\nfor event in events:\n    if event is not None:\n        items.append(event)\n    elif front < len(items):\n        front += 1\nreturn items[front:]',
    [[[[ 'L', 'P', null, 'Q']], ['P', 'Q'], 'Keep the suffix only'], [[[ 'P', null, null]], [], 'Stored entry is already consumed'],
      [[[null, 'R', 'R']], ['R', 'R'], 'Ignore idle service and keep repeats'], [[[]], [], 'No events']], 'Use the unconsumed part beginning at front.')),
  activity(structures, 'delayed', 'Count calls made while an intake desk was idle', coding('py-queue-idle', indexId,
    'Write idle_calls(events). A string represents one arrival and None calls the next person. Return how many calls found nobody waiting. An idle call does not consume a future arrival.',
    'idle_calls(events)', `waiting = 0
idle = 0
for event in events:
    if event is not None:
        waiting += 1
    elif waiting:
        waiting -= 1
    else:
        idle += 1
return idle`, [[[[null, 'A', null, null, 'B', null]], 2, 'Calls before first and after depletion'],
      [[[ 'C', 'D', null, null]], 0, 'All calls served'], [[[null, null]], 2, 'Every call idle'], [[[]], 0, 'No calls']],
    'A count of waiting arrivals is enough here because their identities are unused.')),
  activity(structures, 'transfer', 'Unload parcels from a one-ended shelf', coding('py-stack-parcels', stackId,
    'Write unload(events). Strings push parcels onto the accessible end. None removes the parcel at that end. Return one entry for each removal request: the removed label, or None if the shelf is empty.',
    'unload(events)', lifo.replace('elif pending:\n        removed.append(pending.pop())', 'else:\n        removed.append(pending.pop() if pending else None)'),
    [[[[null, 'A', 'B', null, 'C', null, null, null]], [null, 'B', 'C', 'A', null], 'Return something for every request'],
      [[[ 'D', 'T']], [], 'No requests'], [[[ 'D', null, null]], ['D', null], 'Exhausted after one removal']],
    'Represent the accessible end as the top of a stack. Include None for an empty request.'))
]
const queueQuiz = [
  choice('q-py-queue-undo', stackId, 'You save A, B, and C, then undo once. Which oldest-to-newest history remains?', ['B, C', 'A, C', 'A, B'], 2, 'C was the last action and leaves first.'),
  choice('q-py-queue-arrival', queueId, 'A receipt queue has P then B. You serve P and Q arrives. Which service order remains?', ['Q then B', 'B then Q', 'P then Q'], 1, 'The second original arrival is still earlier than the newcomer.'),
  short('q-py-queue-front', indexId, 'A list stores 8 arrivals and its front index is 6. How many are waiting?', 2, 'Only indexes 6 and 7 are still waiting.'),
  choice('q-py-queue-space', indexId, 'What can accumulate in a queue managed with a front index?', ['Old entries before the front', 'Extra shifts on every service', 'Unseen duplicates from append'], 0, 'Advancing the index keeps the old entries in the backing list.'),
  coding('q-py-queue-next', queueId,
    'Write next_job(items, front). Return the next waiting string, or None if no item is waiting. Assume 0 <= front <= len(items) and keep the list as it is.',
    'next_job(items, front)', 'return items[front] if front < len(items) else None',
    [[[[ 'P', 'Q', 'R'], 1], 'Q', 'Read next waiting entry'], [[[ 'P'], 1], null, 'No waiting despite nonempty list'],
      [[[], 0], null, 'Empty list'], [[[ 'X'], 0], 'X', 'First arrival']], 'Use the front index if it still identifies a valid position.')
]

const map = lesson(neighborId, 'Look up outgoing neighbors of a node', [
  'Suppose a floor plan records "shed": ["stairs"] and "stairs": []. Treating links as automatic two-way doors fails immediately when you try to walk back from stairs—or, in a cycle like office -> store -> office, traps a search that never records where it has already been.',
  'Store a directed graph as an adjacency dictionary mapping each node key to its list of one-hop outgoing neighbors (paths[place]). An entry u -> v sits only in paths[u]; symmetric travel requires listing u inside paths[v] too. Pair the lookup dictionary with a seen set for fast membership tests (place in seen) and duplicate-free recording (seen.add(place)).',
  'An empty neighbor list like paths["lot"] == [] denotes a valid node with zero outgoing edges, not a missing location. Accessing a key absent from the dictionary raises KeyError, so graph contracts guarantee every referenced node appears as a key (or use paths.get(node, [])).'
], `paths = {"gate": ["office", "lot"], "office": ["store"], "lot": [], "store": ["office"]}
for place in ["gate", "lot"]:
    print(place, paths[place])
seen = {"gate"}
seen.add("office")
print("gate" in seen, "lot" in seen)`, "gate ['office', 'lot']\nlot []\nTrue False",
{ ...choice('cp-py-graph-neighbors', neighborId, 'If paths["shed"] is ["stairs"] and paths["stairs"] is [], which hop is allowed?', [
  'stairs to shed only', 'shed to stairs only', 'both ways'
], 1, 'Check the neighbor list for the starting point of the hop.'),
mistakes: {
  0: 'paths["stairs"] is empty [], so no outgoing hop leaves stairs toward shed.',
  2: 'Adjacency lists record directed outgoing edges; stairs would need "shed" in its own list to allow both ways.'
} },
'Predict which destinations gate and lot can reach in one hop. How would adding an outgoing link from lot change the answer?',
{
  subgoals: [
    { lines: [1, 1], label: 'Define directed adjacency dictionary from node to outgoing list' },
    { lines: [2, 3], label: 'Look up outgoing neighbors for gate and lot directly' },
    { lines: [4, 6], label: 'Track discovered nodes in a duplicate-free seen set' }
  ],
  columns: ['Lookup or test', 'Value', 'Meaning'],
  rows: [
    ['paths["gate"]', "['office', 'lot']", 'Gate has two outgoing 1-hop links'],
    ['paths["lot"]', '[]', 'Lot is a valid node with zero outgoing links'],
    ['"gate" in seen, "lot" in seen', 'True, False', 'Gate is marked; lot is not yet discovered']
  ],
  experiment: {
    prompt: 'Test directed asymmetry, missing dictionary keys, and adding a return edge.',
    inputs: [
      { id: 'asymmetry-and-cycle', label: 'Asymmetric lot vs cyclic office <-> store',
        code: `paths = {"gate": ["office", "lot"], "office": ["store"], "lot": [], "store": ["office"]}
print("gate -> lot?:", "lot" in paths["gate"])
print("lot -> gate?:", "gate" in paths["lot"])
print("office <-> store?:", "store" in paths["office"] and "office" in paths["store"])`,
        observed: 'gate -> lot?: True\nlot -> gate?: False\noffice <-> store?: True',
        explanation: 'A one-way edge lives in only one neighbor list; bidirectional links require entries on both endpoints.' },
      { id: 'missing-key-error', label: 'KeyError on unlisted node vs paths.get(node, [])',
        code: `paths = {"gate": ["office", "lot"], "lot": []}
try:
    print(paths["roof"])
except KeyError as err:
    print("direct lookup raised KeyError:", err)
print("safe lookup:", paths.get("roof", []))`,
        observed: "direct lookup raised KeyError: 'roof'\nsafe lookup: []",
        explanation: 'Empty outgoing edges use [], whereas omitting a node key entirely raises KeyError on direct lookup.' }
    ]
  },
  reflection: {
    question: 'Why does looking up paths[node] beat scanning every key-value pair in paths on each step?',
    answer: 'Dictionary key lookup goes directly to that node’s neighbor list in roughly constant time, instead of inspecting every edge in the whole graph on each step.'
  }
})

const bfsTrace = `network = {"Dock": ["Hall", "Ramp"], "Hall": ["Deck"],
           "Ramp": ["Dock", "Deck"], "Deck": []}
queue = [("Dock", 0)]
seen = {"Dock"}
front = 0
while front < len(queue):
    node, hops = queue[front]
    front += 1
    print(node, hops)
    for neighbor in network[node]:
        if neighbor not in seen:
            seen.add(neighbor)
            queue.append((neighbor, hops + 1))`
const layers = lesson(layerId, 'Expand the queue one layer at a time', [
  'Suppose Dock links to both Hall and Ramp, and both link to Deck. If your search marks nodes in seen only when popping them off the queue instead of when enqueuing them, Hall and Ramp both see Deck as unseen and push Deck twice. Across a chain of diamonds, duplicate enqueues explode exponentially.',
  'Breadth-first search (BFS) seeds a FIFO queue with [(start, 0)] and a seen set with {start}. Each pass advances front to dequeue the oldest waiting pair (node, hops), then adds every neighbor not in seen to both seen and the back of queue at (neighbor, hops + 1).',
  'Because FIFO pops older layers before newer ones and every neighbor adds exactly 1 hop, hops leave the queue in nondecreasing layer order (0, then 1, then 2). Marking on enqueue guarantees each reachable node enters the queue at most once—even across back-edges like Ramp -> Dock.'
], bfsTrace, 'Dock 0\nHall 1\nRamp 1\nDeck 2',
coding('cp-py-graph-layers', layerId,
  'Repair discover(neighbor_lists, start). Each sublist comes from a different parent in the current layer. Return the newly discovered names in first-seen order. start is already seen. Stop any name from joining twice.',
  'discover(neighbor_lists, start)', 'seen = {start}\nwaiting = []\nfor neighbors in neighbor_lists:\n    for name in neighbors:\n        if name not in seen:\n            seen.add(name)\n            waiting.append(name)\nreturn waiting',
  [[[[['deck'], ['dock', 'deck', 'stairs']], 'dock'], ['deck', 'stairs'], 'Shared child and a return edge'],
    [[[['path', 'path']], 'start'], ['path'], 'Duplicate neighbor'], [[[], 'start'], [], 'No parents']],
  'Mark a node at the same time as appending it so a second parent cannot queue it again.',
  'seen = {start}\nwaiting = []\nfor neighbors in neighbor_lists:\n    for name in neighbors:\n        if name not in seen:\n            # Record the discovery here.\n            waiting.append(name)\nreturn waiting'),
'Predict which layer Deck joins. What would change in the trace if Dock listed Ramp first?',
{
  subgoals: [
    { lines: [1, 2], label: 'Define directed network with diamond paths and cycle' },
    { lines: [3, 5], label: 'Seed queue, seen set, and front cursor with start at 0 hops' },
    { lines: [6, 9], label: 'Dequeue oldest pair (node, hops) in FIFO order' },
    { lines: [10, 13], label: 'Mark unseen neighbors in seen at enqueue time' }
  ],
  columns: ['Visited node', 'Hops', 'Waiting after scan'],
  rows: [
    ['Dock', '0', 'Hall, Ramp'],
    ['Hall', '1', 'Ramp, Deck'],
    ['Ramp', '1', 'Deck, already marked'],
    ['Deck', '2', 'empty']
  ],
  experiment: {
    prompt: 'Expose duplicate enqueues from marking on dequeue, and test neighbor order within a layer.',
    inputs: [
      { id: 'mark-on-dequeue', label: 'Bug: mark seen on dequeue queues Deck twice',
        code: `network = {"Dock": ["Hall", "Ramp"], "Hall": ["Deck"], "Ramp": ["Dock", "Deck"], "Deck": []}
def bfs_late_mark(net, start):
    queue = [(start, 0)]
    seen = set()
    front = 0
    enqueued = []
    while front < len(queue):
        node, hops = queue[front]
        front += 1
        if node in seen:
            continue
        seen.add(node)
        enqueued.append((node, hops))
        for nbr in net[node]:
            if nbr not in seen:
                queue.append((nbr, hops + 1))
    return len(queue), enqueued

print("late mark total queue entries:", bfs_late_mark(network, "Dock"))`,
        observed: "late mark total queue entries: (5, [('Dock', 0), ('Hall', 1), ('Ramp', 1), ('Deck', 2)])",
        explanation: 'The queue grew to 5 entries for a 4-node graph because both Hall and Ramp enqueued Deck before Deck left the front.' },
      { id: 'reordered-layer', label: 'Swap Dock neighbors to ["Ramp", "Hall"]',
        code: `network = {"Dock": ["Ramp", "Hall"], "Hall": ["Deck"], "Ramp": ["Dock", "Deck"], "Deck": []}
queue, seen, front = [("Dock", 0)], {"Dock"}, 0
while front < len(queue):
    node, hops = queue[front]
    front += 1
    print(node, hops)
    for nbr in network[node]:
        if nbr not in seen:
            seen.add(nbr)
            queue.append((nbr, hops + 1))`,
        observed: 'Dock 0\nRamp 1\nHall 1\nDeck 2',
        explanation: 'Ramp now precedes Hall in layer 1, yet Deck still enters at distance 2.' }
    ]
  },
  reflection: {
    question: 'Why does marking a node as seen when it joins the queue—rather than when it leaves—keep queue size bounded by the number of nodes?',
    answer: 'Once a node enters seen at enqueue time, every subsequent neighbor edge pointing to it sees it is already marked and skips appending it again, so each node enters the queue at most once.'
  }
})

const bfs = `queue = [(start, 0)]
seen = {start}
front = 0
while front < len(queue):
    node, hops = queue[front]
    front += 1
    if node == target:
        return hops
    for neighbor in network[node]:
        if neighbor not in seen:
            seen.add(neighbor)
            queue.append((neighbor, hops + 1))
return -1`
const minimum = lesson(hopsId, 'Return the minimum hops or report no route', [
  'Swap the FIFO queue in breadth-first search for a LIFO stack (pop()), and a search on a graph with a 2-hop shortcut and a 3-hop detour can dive down the 3-hop path first and report 3 as the distance. Reachability alone is not enough when shortest hops are required.',
  'Because a FIFO queue processes every node at distance 0, then all at distance 1, then all at distance 2, the very first time node == target leaves the front of the queue its recorded hops are guaranteed minimal—provided every edge costs 1 hop.',
  'Always verify four boundaries: start == target returns 0 on the initial pop; a back-edge cycle like rail -> bus is harmless because start begins in seen; neighbor order cannot change the minimum hop count; and an unreachable node like ferry empties the queue and returns -1 after the loop.'
], 'def min_hops(network, start, target):\n' + bfs.split('\n').map(line => '    ' + line).join('\n') + `

transport = {"bus": ["rail"], "rail": ["bus", "tram"], "tram": [], "ferry": []}
for target in ["tram", "bus", "ferry"]:
    print(min_hops(transport, "bus", target))`, '2\n0\n-1',
short('cp-py-graph-hops', hopsId, 'A connects to B and C. B connects to D. C connects to D and E. How many hops is the shortest route from A to E?', 2, 'A → C → E uses two edges.'),
'Predict all three answers. Which answer would change if bus had a direct edge to tram?',
{
  subgoals: [
    { lines: [1, 4], label: 'Initialize queue at (start, 0), seen = {start}, front = 0' },
    { lines: [5, 9], label: 'Return hops immediately when front pops target', note: 'FIFO layer order ensures first hit is minimum hops.' },
    { lines: [10, 14], label: 'Expand unseen neighbors or return -1 after exhaustion' },
    { lines: [16, 18], label: 'Verify multi-hop, zero-hop self, and unreachable queries' }
  ],
  columns: ['Target from "bus"', 'Visited order', 'Returned hops', 'Reason'],
  rows: [
    ['"tram"', 'bus(0), rail(1), tram(2)', '2', 'bus -> rail -> tram (back-edge to bus skipped)'],
    ['"bus"', 'bus(0)', '0', 'Start equals target before expanding edges'],
    ['"ferry"', 'bus(0), rail(1), tram(2)', '-1', 'Queue empties without finding ferry']
  ],
  walkthrough: {
    title: 'Trace min_hops across shortest path, self-hit, and unreachable target',
    purpose: 'Follow how early return and seen prevent cycles and report -1 after exhaustion.',
    code: [
      'def min_hops(network, start, target):',
      '    queue, seen, front = [(start, 0)], {start}, 0',
      '    while front < len(queue):',
      '        node, hops = queue[front]; front += 1',
      '        if node == target: return hops',
      '        for neighbor in network[node]:',
      '            if neighbor not in seen:',
      '                seen.add(neighbor)',
      '                queue.append((neighbor, hops + 1))',
      '    return -1'
    ],
    steps: [
      { title: 'Query tram: start at ("bus", 0)', line: 2,
        memory: [{ label: 'queue', value: '[("bus", 0)]' }, { label: 'seen', value: '{"bus"}' }],
        note: '"bus" != "tram", so enqueue unseen neighbor ("rail", 1).' },
      { title: 'Pop ("rail", 1): skip "bus", enqueue ("tram", 2)', line: 9,
        memory: [{ label: 'node', value: '"rail"' }, { label: 'seen', value: '{"bus","rail","tram"}', tag: 'updated' }, { label: 'queue[2]', value: '("tram", 2)', tag: 'changed' }],
        note: 'The back-edge to "bus" is ignored because "bus" is already in seen.' },
      { title: 'Pop ("tram", 2): match returns 2', line: 5,
        memory: [{ label: 'node', value: '"tram"' }, { label: 'hops', value: '2', tag: 'updated' }, { label: 'return', value: '2', tag: 'changed' }],
        note: 'First visit from FIFO queue equals the minimum hop count.' },
      { title: 'Query ferry: queue drains and returns -1', line: 10,
        memory: [{ label: 'front', value: '3' }, { label: 'len(queue)', value: '3' }, { label: 'return', value: '-1', tag: 'updated' }],
        note: '"ferry" has no incoming path from "bus", so the loop ends and returns -1.' }
    ]
  },
  experiment: {
    prompt: 'Contrast FIFO queue (BFS) against LIFO stack (DFS) on a graph with competing routes.',
    inputs: [
      { id: 'stack-vs-queue', label: 'LIFO stack returns 3 hops instead of shortest 2',
        code: `routes = {"hub": ["short", "long"], "short": ["end"], "long": ["bend"], "bend": ["end"], "end": []}
def find_hops(net, start, target, use_stack):
    pending, seen = [(start, 0)], {start}
    while pending:
        node, hops = pending.pop() if use_stack else pending.pop(0)
        if node == target:
            return hops
        for nbr in net[node]:
            if nbr not in seen:
                seen.add(nbr)
                pending.append((nbr, hops + 1))
    return -1

print("BFS queue:", find_hops(routes, "hub", "end", False))
print("DFS stack:", find_hops(routes, "hub", "end", True))`,
        observed: 'BFS queue: 2\nDFS stack: 3',
        explanation: 'pop() grabs the newer "long" branch off the end and follows it to "end" in 3 hops before visiting "short".' },
      { id: 'weighted-caveat', label: 'Hypothesis limit: BFS counts edges, not edge weights',
        code: `# Edge costs: hub->fast (cost 1), fast->mid (1), mid->end (1) [total 3]
# vs hub->toll (cost 10), toll->end (10) [total 20, only 2 edges!]
net = {"hub": ["fast", "toll"], "fast": ["mid"], "mid": ["end"], "toll": ["end"], "end": []}
queue, seen, front = [("hub", 0)], {"hub"}, 0
while front < len(queue):
    node, hops = queue[front]
    front += 1
    if node == "end":
        print("fewest edges:", hops)
        break
    for nbr in net[node]:
        if nbr not in seen:
            seen.add(nbr)
            queue.append((nbr, hops + 1))`,
        observed: 'fewest edges: 2',
        explanation: 'BFS always minimizes edge count (hops). When edges carry unequal weights or tolls, BFS can pick an expensive 2-edge route over a cheaper 3-edge route.' }
    ]
  },
  reflection: {
    question: 'What assumption about edge costs must hold for BFS to guarantee the cheapest route, and what happens if edges have unequal weights?',
    answer: 'Every edge must have the same unit cost (1 hop). If edges have unequal weights, a 2-edge path of cost 20 can beat a 3-edge path of cost 3 in BFS even though it is costlier.'
  }
})

const branch = { Start: ['Short', 'Long'], Short: ['Exit'], Long: ['Turn'], Turn: ['Exit', 'Start'], Exit: [], Island: [] }
const branchReordered = { ...branch, Start: ['Long', 'Short'] }
const routes = coding('py-graph-galleries', hopsId,
  'Write gallery_hops(network, start, target). network maps each room to the list of rooms reached by one outgoing door. All names are keys, and start and target exist. Every door costs one hop. Return the minimum hop count, including 0 for the same room, or -1 if unreachable. Use breadth-first search. Any traversal order within a layer is fine.',
  'gallery_hops(network, start, target)', bfs,
  [[[branch, 'Start', 'Exit'], 2, 'Short route competes with a longer cyclic route'],
    [[branchReordered, 'Start', 'Exit'], 2, 'Opposite neighbor order gives the same distance'],
    [[branch, 'Start', 'Start'], 0, 'Already at target'], [[branch, 'Start', 'Island'], -1, 'Isolated target'],
    [[branch, 'Exit', 'Start'], -1, 'Doors are directed'], [[{ A: ['B'], B: ['C'], C: [] }, 'A', 'C'], 2, 'Chain']],
  'Take all earlier layers first, and mark each discovery once.')
const layersBody = `queue = [(start, 0)]
seen = {start}
front = 0
counts = {}
while front < len(queue):
    node, hops = queue[front]
    front += 1
    counts[hops] = counts.get(hops, 0) + 1
    for neighbor in network[node]:
        if neighbor not in seen:
            seen.add(neighbor)
            queue.append((neighbor, hops + 1))
return [counts[i] for i in range(len(counts))]`
const layerGraph = { a: ['b', 'c'], b: ['d', 'a'], c: ['d', 'e'], d: [], e: [], z: [] }
const graphBank = [
  worked(graph, layers, 'Why does Deck join only once?', 'Hall discovers it and marks it when it joins. Ramp sees the mark and skips a duplicate entry.'),
  activity(graph, 'guided', 'List only the newly discovered neighbors', coding('py-graph-neighbor-guide', neighborId,
    'Finish new_neighbors(network, node, visited). Return the current node’s neighbors that are not already listed in visited, in neighbor-list order. The neighbor list has distinct names. All names are keys.',
    'new_neighbors(network, node, visited)', 'result = []\nfor neighbor in network[node]:\n    if neighbor not in visited:\n        result.append(neighbor)\nreturn result',
    [[[{ K: ['M', 'L', 'J'], M: [], L: [], J: [] }, 'K', ['L']], ['M', 'J'], 'Filter a known node in the middle'],
      [[{ A: ['A'], B: [] }, 'A', ['A']], [], 'Already seen'], [[{ A: [] }, 'A', []], [], 'No neighbors']],
    'Use the list for the current node and keep entries absent from visited.',
    'result = []\nfor neighbor in network[node]:\n    pass  # Keep only a neighbor that is new.\nreturn result'),
  ['Which dictionary entry describes outgoing links from the current node?']),
  activity(graph, 'independent', 'Find the fewest doors between gallery rooms', routes, ['Trace the waiting queue after discovering the two routes.']),
  activity(graph, 'delayed', 'Count distinct locations in each distance layer', coding('py-graph-layer-counts', layerId,
    'Write layer_counts(network, start). Return the count of reachable distinct nodes at each minimum distance as a list from distance 0 up. Include start at distance 0. Neighbors are outgoing, may repeat, and all names are keys.',
    'layer_counts(network, start)', layersBody,
    [[[layerGraph, 'a'], [1, 2, 2], 'Two parents share a child, with a back edge and an island'],
      [[{ A: ['B', 'B', 'A'], B: [] }, 'A'], [1, 1], 'Duplicate neighbor and self-loop'],
      [[{ S: [] }, 'S'], [1], 'Only start']], 'Enqueue each discovered node once and count the layer of each visit.')),
  activity(graph, 'delayed', 'Count stops within a hop budget', coding('py-graph-budget', hopsId,
    'Write within_budget(network, start, budget). Return the number of distinct locations within at most budget one-way hops, including start. budget is nonnegative. All names are keys.',
    'within_budget(network, start, budget)', layersBody.replace('counts = {}', 'count = 0')
      .replace('counts[hops] = counts.get(hops, 0) + 1', 'count += 1\n    if hops == budget:\n        continue')
      .replace('return [counts[i] for i in range(len(counts))]', 'return count'),
    [[[layerGraph, 'a', 0], 1, 'Zero hops still includes start'], [[layerGraph, 'a', 1], 3, 'Exactly one layer beyond start'],
      [[layerGraph, 'a', 9], 5, 'No connection to island'], [[{ A: ['B'], B: [] }, 'B', 1], 1, 'No reverse edge']],
    'Count a node at the budget edge but do not expand that layer.')),
  activity(graph, 'delayed', 'Find the hop count to the nearest pickup point', coding('py-graph-nearest', hopsId,
    'Write nearest_pickup(network, start, pickups). pickups lists zero or more target names. Return the minimum hops to any pickup, or -1 if no pickup is reachable. All names are keys. Each listed connection is one-way.',
    'nearest_pickup(network, start, pickups)', 'targets = set(pickups)\n' + bfs.replace('node == target', 'node in targets'),
    [[[branch, 'Start', ['Turn', 'Short']], 1, 'Nearest is not first in the pickup list'],
      [[branch, 'Start', ['Island', 'Exit']], 2, 'Ignore an unreachable pickup'],
      [[branch, 'Start', ['Start', 'Exit']], 0, 'Start is a pickup'],
      [[branch, 'Start', ['Island']], -1, 'Unreachable'], [[branch, 'Exit', []], -1, 'No pickup locations']],
    'Check membership in the targets when visiting each node in distance order.')),
  activity(graph, 'transfer', 'Map how many handoffs each volunteer needs', coding('py-graph-handoffs', layerId,
    'Write handoffs(network, start). network maps each volunteer to the people they can hand a note to. Return a dictionary of minimum handoffs from start to each reachable person, including start at zero. Omit people who cannot get the note. Every mentioned person has a key.',
    'handoffs(network, start)', `steps = {start: 0}
queue = [start]
front = 0
while front < len(queue):
    node = queue[front]
    front += 1
    for neighbor in network[node]:
        if neighbor not in steps:
            steps[neighbor] = steps[node] + 1
            queue.append(neighbor)
return steps`,
    [[[layerGraph, 'a'], {a: 0, b: 1, c: 1, d: 2, e: 2}, 'Two routes to d and a disconnected person'],
      [[{ Z: ['B', 'C'], B: ['C'], C: ['Z'] }, 'Z'], {Z: 0, B: 1, C: 1}, 'Prefer direct delivery'],
      [[{ Solo: [] }, 'Solo'], {Solo: 0}, 'Only the sender']], 'A distance dictionary can also tell you which people are already discovered.'))
]
const graphQuiz = [
  choice('q-py-graph-out', neighborId, 'P names Q and R, while Q names only R. Which is an outgoing neighbor of Q?', ['P', 'R', 'P and R'], 1, 'Read the list at Q. It contains only R.'),
  short('q-py-graph-layer', layerId, 'Start has two distinct neighbors. Both list the same new node C. How many times is C enqueued?', 1, 'The first discovery marks C before another parent can add it.'),
  short('q-py-graph-self', hopsId, 'How many hops are needed to get from Warehouse to Warehouse?', 0, 'The start is already the target.'),
  choice('q-py-graph-route', hopsId, 'A signal through B needs 3 total hops, and through C it needs 2. Which distance should BFS report?', ['2', '3', 'It depends on neighbor order'], 0, 'The queue processes all shorter layers first.'),
  coding('q-py-graph-relay', neighborId,
    'Write has_two_hop_route(network, start, target). Return True if exactly two directed edges can take you from start to target. Repeated nodes are allowed. A direct edge alone does not qualify. All names are keys.',
    'has_two_hop_route(network, start, target)', 'for relay in network[start]:\n    if target in network[relay]:\n        return True\nreturn False',
    [[[{ A: ['X', 'B'], X: [], B: ['X'] }, 'A', 'X'], true, 'Direct and two-hop route coexist'],
      [[{ A: ['X'], X: [] }, 'A', 'X'], false, 'Direct alone'], [[{ A: ['B'], B: ['A'] }, 'A', 'A'], true, 'Cycle can reach start in two hops'],
      [[{ A: [], B: ['A'] }, 'A', 'B'], false, 'Edges are directed']], 'Look up neighbors of each immediate neighbor of start.')
]

const structuresQuiz = [
  choice('q-cs-struct-stack', stackId, 'Which order fits returning plates from the accessible top of a pile?', ['First put down, first removed', 'Last put down, first removed', 'Alphabetical removal'], 1, 'The most recently added plate is at the top.'),
  choice('q-cs-struct-line', queueId, 'At a desk every arrival should be served in arrival order. Which rule fits?', ['FIFO', 'LIFO', 'Largest label first'], 0, 'Take the earliest arrival still waiting.'),
  short('q-cs-struct-front', indexId, 'The front index is 3. After two successful removals with no compaction, what is it?', 5, 'Increment it once for each removal.'),
  choice('q-cs-struct-stored', indexId, 'Which check shows that a front-index queue with a stored list is empty?', ['The full list has length 1', 'The first and last values match', 'The front equals the length'], 2, 'Every index before the front has already been consumed.'),
  choice('q-cs-struct-no-edge', neighborId, 'A maps to ["B"] and B maps to []. Which statement follows?', ['B reaches A in one hop', 'B has no outgoing link', 'B has no incoming link'], 1, 'B’s own list describes outgoing links.'),
  choice('q-cs-struct-queue', layerId, 'Why do you take the earliest waiting node when computing minimum hops?', ['It keeps the next visits ordered by distance layer', 'It sorts the node names alphabetically', 'It makes each node’s neighbor list shorter'], 0, 'All pending nodes at the current distance are visited before the next layer.'),
  short('q-cs-struct-miss', hopsId, 'The target is in the dictionary but the search exhausts its queue without reaching it. What does min_hops return?', -1, 'The reachable portion of the graph did not include the target.'),
  choice('q-cs-struct-mark', layerId, 'Two neighbors of the start both point to H. How do you avoid adding H twice?', ['Mark H as soon as it joins', 'Remove the start’s edges', 'Always take from the back of the queue'], 0, 'The second parent can see H has already joined.'),
  coding('q-cs-struct-alerts', layerId,
    'Write alert_hops(network, sources). Several dispatchers start at once. Use a FIFO queue seeded with each distinct source at distance 0. Return a dictionary of minimum hops from any source to every reachable location, including the sources. Omit unreachable locations. All names are keys. sources may be empty or repeat. Any traversal order within a distance layer is fine.',
    'alert_hops(network, sources)', `hops = {}
queue = []
for source in sources:
    if source not in hops:
        hops[source] = 0
        queue.append(source)
front = 0
while front < len(queue):
    node = queue[front]
    front += 1
    for neighbor in network[node]:
        if neighbor not in hops:
            hops[neighbor] = hops[node] + 1
            queue.append(neighbor)
return hops`, [
      [[{ W: ['M'], M: ['T'], E: ['T'], T: ['W'], U: [] }, ['W', 'E', 'W']], {W: 0, E: 0, M: 1, T: 1}, 'A later source has a shorter path and there is a cycle'],
      [[{ A: ['X'], B: ['X'], X: ['Y'], Y: [] }, ['A', 'B']], {A: 0, B: 0, X: 1, Y: 2}, 'Shared discovery and a second layer'],
      [[{ A: ['B'], B: [] }, ['A']], {A: 0, B: 1}, 'One source'], [[{ A: [] }, []], {}, 'No dispatchers']
    ], 'Put every source in the first layer. Expand the waiting queue before any deeper visit, and record distance when a node first joins.')
]
const chapters = [chapter(structures, [undo, service, cursor], queueBank, queueQuiz),
  chapter(graph, [map, layers, minimum], graphBank, graphQuiz)]
export const pythonStructures = {
  skills: [structures, graph], chapters, bank: [...queueBank, ...graphBank],
  unit: assessedUnit('python-structures-unit', 'Data structures and graph exploration', chapters, structuresQuiz)
}
