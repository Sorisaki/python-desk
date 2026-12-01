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
  'Use a stack when the most recent unfinished item has to come off first. Append to the end and remove from the same end with pop(). This is last-in-first-out, or LIFO.',
  'The list contains exactly the actions you can still undo, oldest at the left. Each successful undo reduces its size by one. A new action takes the top spot. Guard an empty list before popping it.'
], `stamps = ["border", "date", "initials"]
while stamps:
    print("undo", stamps.pop())
print("no actions remain")`, 'undo initials\nundo date\nundo border\nno actions remain',
choice('cp-py-structure-undo', stackId, 'You add crop, then caption. Which action should the first undo remove?', ['crop', 'caption', 'both'], 1,
  'Caption was added last, so it is the first thing removed from the stack.'),
'Predict all three printed actions. Which action would go first if a fourth were added at the end?')

const service = lesson(queueId, 'Serve waiting arrivals in first-in-first-out order', [
  'The first person still waiting should be served next, even when a new person arrives. A queue adds at the back and takes from the front. That behavior is first-in-first-out, or FIFO.',
  'A list with pop(0) can show the rule clearly on a short line. Unlike a stack’s pop(), it removes index zero. Guard against an empty queue. The caller should get the same service order with other storage implementations.'
], `line = ["Yu", "Isabel"]
print("served", line.pop(0))
line.append("Mara")
print("served", line.pop(0))
print("waiting", line)`, "served Yu\nserved Isabel\nwaiting ['Mara']",
choice('cp-py-structure-serve', queueId, 'Lee and Vic are waiting in that order. Which name goes first after Bo joins at the back?', ['Bo', 'Vic', 'Lee'], 2,
  'Lee is still the earliest waiting arrival.'),
'Predict who is next after Mara arrives. Which arrival would pop() remove at that point?')

const cursor = lesson(indexId, 'Advance a front index to consume without moving the list', [
  'Keep arrivals in a list and use a front index for the next waiting entry. The waiting queue is the suffix from front to the end. Take the item at front and increment the index. An arrival appends to the list. If front equals the length there is nobody waiting even when the list still has entries.',
  'Deleting index zero shifts the remaining entries one slot left on each removal. A front index avoids those shifts but keeps old entries stored. For a long-running queue you would reclaim the consumed prefix occasionally or use a dedicated queue. Here the runner supports this list-based implementation without imports.'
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
{ columns: ['Front before service', 'Served', 'Still waiting'], rows: [
  ['0', 'lead', 'inspect and pack'], ['1', 'inspect', 'pack'], ['2', 'pack', 'none']
] })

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
  'Use one dictionary key per location. Its list names the locations reachable in one hop. An empty list means there is no outgoing connection. The list at A naming B does not create a return connection from B unless B also names A.',
  'Look up only the current node’s list to find the next places you can inspect. In this chapter every referenced node is a dictionary key. A set keeps discovered nodes: membership tests whether a node is in the set and add records it once.'
], `paths = {"gate": ["office", "lot"], "office": ["store"], "lot": [], "store": ["office"]}
for place in ["gate", "lot"]:
    print(place, paths[place])
seen = {"gate"}
seen.add("office")
print("gate" in seen, "lot" in seen)`, "gate ['office', 'lot']\nlot []\nTrue False",
choice('cp-py-graph-neighbors', neighborId, 'If paths["shed"] is ["stairs"] and paths["stairs"] is [], which hop is allowed?', [
  'stairs to shed only', 'shed to stairs only', 'both ways'
], 1, 'Check the neighbor list for the starting point of the hop.'),
'Predict which destinations gate and lot can reach in one hop. How would adding an outgoing link from lot change the answer?')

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
  'Start by enqueuing the starting node at zero hops and marking it seen. Each visit takes the oldest waiting node. Append each newly discovered neighbor at one extra hop. Mark it when it joins the queue to avoid adding it twice through two parents.',
  'Every queued node already has a route of its recorded length. FIFO keeps hop counts in nondecreasing order, so a shorter route could not arrive later. Each node joins once. In a finite graph the queue eventually empties if no early result stops it.'
], bfsTrace, 'Dock 0\nHall 1\nRamp 1\nDeck 2',
coding('cp-py-graph-layers', layerId,
  'Repair discover(neighbor_lists, start). Each sublist comes from a different parent in the current layer. Return the newly discovered names in first-seen order. start is already seen. Stop any name from joining twice.',
  'discover(neighbor_lists, start)', 'seen = {start}\nwaiting = []\nfor neighbors in neighbor_lists:\n    for name in neighbors:\n        if name not in seen:\n            seen.add(name)\n            waiting.append(name)\nreturn waiting',
  [[[[['deck'], ['dock', 'deck', 'stairs']], 'dock'], ['deck', 'stairs'], 'Shared child and a return edge'],
    [[[['path', 'path']], 'start'], ['path'], 'Duplicate neighbor'], [[[], 'start'], [], 'No parents']],
  'Mark a node at the same time as appending it so a second parent cannot queue it again.',
  'seen = {start}\nwaiting = []\nfor neighbors in neighbor_lists:\n    for name in neighbors:\n        if name not in seen:\n            # Record the discovery here.\n            waiting.append(name)\nreturn waiting'),
'Predict which layer Deck joins. What would change in the trace if Dock listed Ramp first?',
{ columns: ['Visited node', 'Hops', 'Waiting after scan'], rows: [
  ['Dock', '0', 'Hall, Ramp'], ['Hall', '1', 'Ramp, Deck'], ['Ramp', '1', 'Deck, already marked'], ['Deck', '2', 'empty']
] })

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
  'When each edge counts as one hop, the first time breadth-first search reaches the target gives the minimum. Different neighbor orders can visit a layer in different orders and still agree on the hop count.',
  'Try start equal to target, which needs zero hops. Test a disconnected target and include a return edge to the start. Marking that start before exploration prevents the return edge from creating another queue entry. If the queue empties without the target, return -1.'
], 'def min_hops(network, start, target):\n' + bfs.split('\n').map(line => '    ' + line).join('\n') + `

transport = {"bus": ["rail"], "rail": ["bus", "tram"], "tram": [], "ferry": []}
for target in ["tram", "bus", "ferry"]:
    print(min_hops(transport, "bus", target))`, '2\n0\n-1',
short('cp-py-graph-hops', hopsId, 'A connects to B and C. B connects to D. C connects to D and E. How many hops is the shortest route from A to E?', 2, 'A → C → E uses two edges.'),
'Predict all three answers. Which answer would change if bus had a direct edge to tram?')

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
