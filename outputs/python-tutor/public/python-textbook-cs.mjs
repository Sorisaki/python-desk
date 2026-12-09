export const csSections = [
  {
    id: 'scan-or-use-order', chapter: 'python-search', blocks: ['py-search-scan', 'py-search-cost'],
    title: 'Scan an unordered list and count its probes', terms: ['linear-search', 'probe'],
    reading: [
      'A scan visits one item at a time. Before you inspect index 2, indexes 0 and 1 have already been ruled out. That record of past work is why you can return “absent” when the loop runs out of items.',
      'Look at a found item early in the list and a miss on that same list. Count candidate visits rather than watching a clock. Both inputs have the same length but require different amounts of work.'
    ],
    example: { code: `channels = ["fax", "radio", "desk", "satellite"]
for wanted in ["radio", "pager"]:
    probes = 0
    for name in channels:
        probes += 1
        if name == wanted:
            break
    print(wanted, probes)`, output: 'radio 2\npager 4',
      trace: ['Radio is at index 1. Fax and radio are both inspected.', 'Pager is absent and the loop inspects all four names.'] },
    boundary: 'An empty list gives zero probes. To test for a premature miss, put the match after an item that differs.',
    use: 'Scan an unordered delivery log when you only need a single lookup or need the first match in arrival order.',
    prediction: { question: 'What changes if radio is last?', answer: 'Radio takes four probes, the same as the miss. The arrival order changes the cost of hits.' },
    takeaways: ['A probe counts one candidate visit.', 'A scan miss grows one probe per added item.'],
    practice: ['py-search-shelf-guide', 'py-search-dispatch'], sources: ['cs50-search', 'primm'], related: ['shrink-a-search-interval', 'running-state'],
    topics: [{ id: 'count-one-probe-per-item', title: 'Compare work on a hit and a miss', aliases: ['comparison count', 'linear growth'], paragraphs: [
      'A miss in a list of sixteen items checks sixteen candidates. Double the list and a miss checks thirty-two. This proportional growth is called linear. A first-item hit still takes one probe in either list.',
      'Probe counts measure inspected items. If a program checks equality and then order at a probe, that can be two individual comparisons. State which operation you are counting before comparing numbers.'
    ] }]
  },
  {
    id: 'shrink-a-search-interval', chapter: 'python-search', blocks: ['py-search-half'],
    title: 'Shrink a sorted candidate interval with binary search', terms: ['binary-search', 'candidate-interval', 'precondition'],
    reading: [
      'Keep indexes in the interval [lo, hi). Include lo and exclude hi. With lo = 1 and hi = 4, the possible indexes are 1, 2, and 3. When the bounds meet there is nowhere left to look.',
      'Read the midpoint. Sorted order means that a value greater than the target rules out that value and all values to its right. Set hi to the midpoint. When the midpoint is too small, set lo to the position after it.'
    ],
    example: { code: `slots = [3, 11, 19, 26, 34]
wanted = 3
lo, hi = 0, len(slots)
while lo < hi:
    mid = (lo + hi) // 2
    print(lo, hi, mid)
    if slots[mid] == wanted:
        print("found:", mid)
        break
    if slots[mid] < wanted:
        lo = mid + 1
    else:
        hi = mid`, output: '0 5 2\n0 2 1\n0 1 0\nfound: 0',
      trace: ['The first midpoint is index 2, so hi becomes 2.', 'Index 1 is also too large. hi becomes 1 and index 0 survives.', 'Index 0 matches, including the first position.'] },
    boundary: 'Using hi = mid - 1 with an exclusive hi also drops index mid - 1. That index might still hold the target. On the other side, keeping lo at mid can repeat a one-item interval forever.',
    use: 'Use binary search when you can use the existing sort order and have fast access to a position.',
    prediction: { question: 'If wanted becomes 11, how many lines show a midpoint?', answer: 'Two. Index 2 is too large, and index 1 matches on the next probe.' },
    depth: { title: 'Why doubling adds at most one worst-case probe', text: 'For this midpoint rule the longest remaining interval has at most half as many indexes, rounded down. Doubling n adds one more halving step, so it adds at most one worst-case probe. Repeated halving gets from n candidates to zero in a number of probes that grows logarithmically. Sorting the input just to run one search adds separate work.', sources: ['cs50-search'] },
    takeaways: ['An existing target remains inside the candidate interval.', 'Every miss update removes at least the midpoint.'],
    practice: ['py-search-badge', 'py-search-threshold'], sources: ['cs50-search'], related: ['scan-or-use-order', 'guards-and-contracts'],
    topics: [{ id: 'protect-the-neighbor-of-midpoint', title: 'Test the neighbor of a discarded midpoint', aliases: ['off by one', 'binary search boundaries'], paragraphs: [
      'In the variation the wanted value is immediately to the left of the first midpoint. Run both versions and compare the intervals. Decreasing the exclusive bound by one discards that neighbor even though it was never inspected.',
      'This failure needs a target that stays in the allowed half but sits at its edge. Add a miss and an empty list as separate tests, since those must finish without returning a match.'
    ], comparison: { code: `def locate(values, wanted, drop_neighbor):
    lo, hi = 0, len(values)
    while lo < hi:
        mid = (lo + hi) // 2
        if values[mid] == wanted:
            return mid
        if values[mid] < wanted:
            lo = mid + 1
        elif drop_neighbor:
            hi = mid - 1
        else:
            hi = mid
    return -1

for wrong in [False, True]:
    print(locate([6, 17, 24, 40], 17, wrong))`, output: '1\n-1' },
    trace: { caption: 'First update after reading 24', columns: ['Update', 'Remaining indexes', 'Can find 17?'], rows: [
      ['hi = mid', '0 and 1', 'Yes'], ['hi = mid - 1', '0', 'No']
    ] } }]
  },
  {
    id: 'grow-a-sorted-prefix', chapter: 'python-insertion-sort', blocks: ['py-sort-prefix', 'py-sort-work'],
    title: 'Grow a sorted prefix and count the shifts', terms: ['insertion-sort', 'sorted-prefix'],
    reading: [
      'Imagine reading badge numbers from a tray. Numbers you already processed make a sorted prefix. Remove the next number mentally and save it. Slide larger neighbors one slot right until the opening is at the front or follows a number small enough to stay.',
      'The shift copies a value into the opening and creates a new opening one position earlier. After restoring the saved value, the prefix contains all processed numbers once per original occurrence, in order. Because the opening moves left and the prefix’s right edge moves right, both loops finish.'
    ],
    example: { code: `badges = [1, 6, 10, 4]
pos = 3
held = badges[pos]
while pos > 0 and badges[pos - 1] > held:
    badges[pos] = badges[pos - 1]
    pos -= 1
    print("opening:", pos)
badges[pos] = held
print(badges)`, output: 'opening: 2\nopening: 1\n[1, 4, 6, 10]',
      trace: ['Save 4 before overwriting its position.', 'Move 10 right, then move 6 right, exposing position 1.', 'The 1 can stay to the left of 4. Place the held badge there.'] },
    boundary: 'Writing the held item before shifting loses the opening. At pos = 0, pos - 1 is -1, and Python silently reads the last item rather than failing. Guard pos > 0 first.',
    use: 'Use this hand-built algorithm to study how local changes can maintain a sorted region. Python’s sorted is the default for ordinary record sorting.',
    prediction: { question: 'If the held badge is 12, which larger numbers shift?', answer: 'None. 12 already belongs after 10.' },
    depth: { title: 'What grows quadratically in reverse order?', text: 'For n distinct reversed values, the shift count is 1 + 2 + … + (n − 1), or n(n − 1)/2. This is a statement about shifts in that worst case. Ordered data needs zero shifts but still makes one key comparison per new item.' },
    takeaways: ['Save the next item before shifting.', 'Name the operation and input case before describing its growth.'],
    practice: ['py-sort-readings-guide', 'py-sort-shift-count'], sources: ['cs2023-areas'], related: ['stable-order-or-tie-break', 'sort-policies'],
    topics: [{ id: 'count-moves-with-duplicates', title: 'Count shifts separately from placements', aliases: ['quadratic growth', 'inversion'], paragraphs: [
      'On already sorted data a check can find that the preceding item may stay. A shift counter should stay at zero even though the algorithm runs its outer loop. Strictly reversed data forces a shift for every earlier item.',
      'Equal items give a useful extra check. A strict comparison should leave them alone. Compare the reversed sample and the tied sample below to see how many larger predecessors each value passes.'
    ], comparison: { code: `for original in [[1, 3, 4, 6], [6, 4, 3, 1], [6, 1, 6, 1]]:
    items = original.copy()
    shifts = 0
    for i in range(1, len(items)):
        value = items[i]
        j = i
        while j > 0 and items[j - 1] > value:
            items[j] = items[j - 1]
            shifts += 1
            j -= 1
        items[j] = value
    print(original, shifts)`, output: '[1, 3, 4, 6] 0\n[6, 4, 3, 1] 6\n[6, 1, 6, 1] 3' },
    trace: { caption: 'Shifts for each inserted value', columns: ['Input case', 'Second item', 'Third item', 'Fourth item'], rows: [
      ['Ordered', '0', '0', '0'], ['Reversed', '1', '2', '3'], ['Repeated values', '1', '0', '2']
    ] } }]
  },
  {
    id: 'stable-order-or-tie-break', chapter: 'python-insertion-sort', blocks: ['py-sort-ties'],
    title: 'Preserve equal-key arrival order or name a tie-break', terms: ['stable-sort', 'sort-key'],
    reading: [
      'An ordering key states which parts of each record matter to the comparison. If two reservations share a day key, preserving their arrival order is stability. In insertion sort the strict greater-than test refuses to shift an equal predecessor.',
      'When the schedule calls for the smaller locker number first on a tied day, include both day and locker in the key. Arrival order will then survive only when the two complete keys compare equal.'
    ],
    example: { code: `reservations = [(5, 31, "Kai"), (2, 18, "Em"), (5, 4, "Jo")]
for key in [lambda row: row[0], lambda row: (row[0], row[1])]:
    print([row[2] for row in sorted(reservations, key=key)])`, output: "['Em', 'Kai', 'Jo']\n['Em', 'Jo', 'Kai']",
      trace: ['Em comes first by day either way.', 'Kai and Jo share a day. Only the full tuple places Jo first because locker 4 is smaller.'] },
    boundary: 'Sorting the full row accidentally adds the remaining fields as tie-breaks. A test with two equal days and reverse locker order exposes this.',
    use: 'Use the built-in stable sort with a named key for practical tasks. Use one field when the specification preserves arrival order, and a tuple when it names further comparisons.',
    prediction: { question: 'If Kai and Jo both have locker 31, what order survives under both keys?', answer: 'Kai before Jo. The two rows are tied on their full keys and the sort is stable.' },
    takeaways: ['Stability applies to rows whose full keys compare equal.', 'A named tie-break should be a named part of the key.'],
    practice: ['py-sort-print-jobs', 'py-sort-pickups'], sources: ['python-sort'], related: ['grow-a-sorted-prefix', 'sort-policies'],
    topics: [{ id: 'make-tie-tests-distinguish-policies', title: 'Build a test that separates the two tie policies', aliases: ['stable ordering', 'tie break'], paragraphs: [
      'Choose two equal-priority jobs whose arrival order runs opposite to their label order. A priority-only stable sort preserves arrival, and an explicit name key reverses it in this test. If the labels naturally arrive in alphabetical order, both versions can pass by coincidence.',
      'Add a job with a different priority. It should land in the right place regardless of its label. That extra case shows that any secondary key acts only after the first key ties.'
    ] }]
  },
  {
    id: 'choose-removal-order', chapter: 'python-stack-queue', blocks: ['py-structure-undo', 'py-structure-serve'],
    title: 'Choose which waiting item to remove', terms: ['lifo', 'fifo'],
    reading: [
      'Push three actions onto an undo history. The most recent action is the one you need to undo first. Appending and popping at the same end gives last-in-first-out, the rule of a stack.',
      'When customers are waiting, the first customer still waiting should be the next served. Appending at one end and removing from the other gives first-in-first-out, the rule of a queue. State that rule at the caller boundary before choosing how to store the waiting items.'
    ],
    example: { code: `labels = ["seal", "clip", "fold"]
undo_log = labels.copy()
service_line = labels.copy()
print(undo_log.pop(), undo_log)
print(service_line.pop(0), service_line)`, output: "fold ['seal', 'clip']\nseal ['clip', 'fold']",
      trace: ['Both copies start in the same order.', 'Stack removal takes the rightmost label. Queue removal takes the first waiting label.'] },
    boundary: 'With only one item, the two policies behave the same. Put two items in before the first removal to catch a wrong-end implementation.',
    use: 'Choose a stack for undo and a queue for arrival-order service. The order is observable even if the caller never sees the storage.',
    prediction: { question: 'Which labels leave next if you repeat both pop calls?', answer: 'clip leaves both structures. Earlier removals left different waiting lists.' },
    takeaways: ['Stack and queue specify removal order.', 'Guard a removal when no item remains.'],
    practice: ['py-stack-stamps-guide', 'py-queue-desk'], sources: ['python-lists'], related: ['track-the-queue-front', 'collect-and-stop'],
    topics: [{ id: 'test-a-new-arrival-after-service', title: 'Trace new arrivals after a removal', paragraphs: [
      'Suppose two applications A then B are waiting. Serve A, then add C. B remains the oldest waiting application and still goes first. In a corresponding undo stack the first removal would instead be B, then C would become the next removal.',
      'An empty service call should have a documented result. It can mean “nothing to serve,” leaving later arrivals available. Try an empty call followed by an arrival and another call to catch a front index that advances when no item was taken.'
    ] }]
  },
  {
    id: 'track-the-queue-front', chapter: 'python-stack-queue', blocks: ['py-structure-index'],
    title: 'Track a queue with a front index', terms: ['front-index', 'fifo'],
    reading: [
      'Deleting the first entry of a Python list slides the remaining references left. To keep the same FIFO behavior, leave the entries in place and advance a front index. The next item is at the index, and the waiting line is the suffix from there onward.',
      'An index equal to the length means there are no waiting items. New arrivals go at the old length and are now reachable from that same index. The caller can get the same order with pop(0) or with a front index.'
    ],
    example: { code: `arrivals = ["coat", "boots"]
front = 0
print(arrivals[front])
front += 1
arrivals.append("gloves")
while front < len(arrivals):
    print(arrivals[front])
    front += 1
print("waiting:", arrivals[front:])`, output: 'coat\nboots\ngloves\nwaiting: []',
      trace: ['Coat leaves and boots becomes the first waiting item.', 'Gloves goes behind boots. Read the two waiting items in their arrival order.', 'The index is 3 and the waiting suffix is empty.'] },
    boundary: 'Checking whether the whole stored list is empty can lead to reading past the end. Compare the index to the length.',
    use: 'A front index offers an import-free queue for a short program such as graph exploration. In a long-lived queue plan to reclaim consumed space.',
    prediction: { question: 'If another item is appended after the final print, do you have to move front backward?', answer: 'No. It already points to the position the new item will occupy.' },
    depth: { title: 'Trade less copying for retained entries', text: 'A front index avoids shifting waiting references on removal. Its backing list retains consumed entries until you remove that prefix or discard the list. Occasional compaction trades one larger copy for fewer copies during service.', sources: ['ods-arrays'] },
    takeaways: ['Only entries at or beyond front are waiting.', 'A different implementation can provide the same FIFO contract.'],
    practice: ['py-queue-desk', 'py-queue-waiting'], sources: ['python-lists'], related: ['choose-removal-order', 'bfs-queue-and-layers'],
    topics: [{ id: 'compare-queue-storage-work', title: 'Compare service order and storage work', paragraphs: [
      'Take the same three repairs from two queues. One removes index zero, the other advances a front index. Their service lists agree even though the underlying lists end at different lengths.',
      'Before each pop(0), count the remaining entries that must move left. The sequence is 2, 1, and 0. Advancing the index avoids those moves but still leaves three stored entries when service finishes.'
    ], comparison: { code: `orders = ["watch", "radio", "lamp"]
moving = orders.copy()
moves = 0
while moving:
    moves += len(moving) - 1
    print("remove:", moving.pop(0))
front = 0
while front < len(orders):
    print("index:", orders[front])
    front += 1
print(moves, len(moving), len(orders))`, output: 'remove: watch\nremove: radio\nremove: lamp\nindex: watch\nindex: radio\nindex: lamp\n3 0 3' },
    trace: { caption: 'What stays stored after each service', columns: ['Served', 'pop(0) length', 'Stored with index', 'Front'], rows: [
      ['watch', '2', '3', '1'], ['radio', '1', '3', '2'], ['lamp', '0', '3', '3']
    ] } }]
  },
  {
    id: 'bfs-queue-and-layers', chapter: 'python-graph-hops', blocks: ['py-graph-neighbors', 'py-graph-layers'],
    title: 'Look up neighbors and discover nodes in layers', terms: ['adjacency-list', 'breadth-first-search', 'visited-set'],
    reading: [
      'Map each node to the nodes it can reach in one step. To explore a kiosk, check the list at that kiosk. The list describes outgoing links only. A return link is a separate entry, and an empty list is a usable node with no outgoing links.',
      'Put the start in the queue before exploring. FIFO means the queue visits the whole distance-one layer before the distance-two layer. As each neighbor joins, mark it seen. The mark means that an earlier route has already queued that node. The first queueing is the shortest route, because the queue grows in layer order.'
    ],
    example: { code: `links = {"loft": ["yard", "shop"], "yard": ["loft", "lift"],
         "shop": ["lift"], "lift": []}
queue = [("loft", 0)]
seen = {"loft"}
front = 0
while front < len(queue):
    node, distance = queue[front]
    front += 1
    print(distance, node)
    for neighbor in links[node]:
        if neighbor not in seen:
            seen.add(neighbor)
            queue.append((neighbor, distance + 1))`, output: '0 loft\n1 yard\n1 shop\n2 lift',
      trace: ['Loft discovers yard and shop at distance one.', 'Yard sees loft already marked and discovers lift at distance two.', 'Shop also links to lift, but lift was marked on enqueue so it stays a single discovery.'] },
    boundary: 'Marking at removal allows several parents to queue the same child before it is visited. A shared child exposes that duplicate work. A cycle exposes a missing discovered check.',
    use: 'Use layered discovery to map reachability or minimum hops in a graph where every connection counts equally.',
    prediction: { question: 'Reverse the loft’s neighbor list. Which results change?', answer: 'Shop prints before yard. Both remain in layer one, and lift remains in layer two.' },
    takeaways: ['Find neighbors by the current node’s key.', 'Mark on enqueue so each node enters once.'],
    practice: ['py-graph-neighbor-guide', 'py-graph-layer-counts'], sources: ['runestone-bfs'], related: ['minimum-hop-contract', 'track-the-queue-front'],
    topics: [{ id: 'follow-shared-child-and-back-edge', title: 'Check a shared child and a return edge', paragraphs: [
      'Draw the two routes loft → yard → lift and loft → shop → lift. When yard is removed, lift enters the queue behind shop. Mark lift at that moment. On visiting shop next, membership in seen prevents adding lift again.',
      'The edge yard → loft is also examined. The start was marked at distance zero, so the edge leaves the queue unchanged. Every successful enqueue adds a previously absent node to the set, which is why a finite graph cannot keep growing the queue forever.'
    ] }]
  },
  {
    id: 'minimum-hop-contract', chapter: 'python-graph-hops', blocks: ['py-graph-hops'],
    title: 'Verify minimum hop counts and unreachable targets', terms: ['breadth-first-search', 'hop'],
    reading: [
      'A graph can contain several routes to the same place. First-in-first-out ensures that a node at distance d is removed only after all nodes at smaller distances. Each discovery is one step from the current layer. Therefore the first target found has a minimum number of hops.',
      'A stack can finish one long branch before touching a short branch. A result found that way might be a route but it can overstate the minimum. Check the algorithm against a graph with competing paths, then reverse the start’s neighbor order.'
    ],
    example: { code: `routes = {"hub": ["side", "road"], "side": ["end"],
          "road": ["bend"], "bend": ["end"], "end": []}
for style in ["queue", "stack"]:
    pending = [("hub", 0)]
    seen = {"hub"}
    while pending:
        if style == "queue":
            node, hops = pending.pop(0)
        else:
            node, hops = pending.pop()
        if node == "end":
            print(style, hops)
            break
        for neighbor in routes[node]:
            if neighbor not in seen:
                seen.add(neighbor)
                pending.append((neighbor, hops + 1))`, output: 'queue 2\nstack 3',
      trace: ['Both methods initially discover side and road.', 'The queue takes side first and reaches end at distance two.', 'The stack takes road first and follows bend to end at distance three.'] },
    boundary: 'The minimum from a node to itself is zero. A target can be a valid key yet unreachable. An exhausted queue should return the contract’s missing result.',
    use: 'Use BFS to minimize the number of transfers, steps, or links. If edges have different costs, minimizing hops can give a different answer from minimizing cost.',
    prediction: { question: 'If the hub lists road before side, does the queue still return two?', answer: 'Yes. It still processes both first-layer nodes before the next layer and reaches end through side at distance two.' },
    depth: { title: 'Count visited nodes and inspected neighbor entries', text: 'Every reachable node enters once. Processing it scans that node’s outgoing neighbor entries once, including any duplicate entries in the representation. Count those two kinds of work rather than timing a tiny demonstration.', sources: ['runestone-bfs'] },
    takeaways: ['The first target layer gives minimum hops for equal-cost links.', 'Neighbor order can change the trace while leaving the answer the same.'],
    practice: ['py-graph-galleries', 'py-graph-nearest'], sources: ['runestone-bfs'], related: ['bfs-queue-and-layers', 'track-the-queue-front'],
    topics: [{ id: 'test-zero-hop-and-isolated-nodes', title: 'Exercise zero hops, cycles, and disconnected targets', paragraphs: [
      'Test the start itself before the first expansion. The result is zero because no edge is used. A distinct target that still appears as a key may never be discovered. This route search returns -1 only after the queue empties.',
      'In the variation, a loop links yard back to door. Marking the starting node makes that link harmless. The same mechanism still lets a new target join by its shortest route.'
    ], comparison: { code: `def steps(network, start, goal):
    pending = [(start, 0)]
    seen = {start}
    front = 0
    while front < len(pending):
        node, distance = pending[front]
        front += 1
        if node == goal:
            return distance
        for other in network[node]:
            if other not in seen:
                seen.add(other)
                pending.append((other, distance + 1))
    return -1

doors = {"door": ["yard"], "yard": ["door", "hall"], "hall": [], "roof": []}
for goal in ["door", "hall", "roof"]:
    print(goal, steps(doors, "door", goal))`, output: 'door 0\nhall 2\nroof -1' },
    trace: { caption: 'Why each target gets its result', columns: ['Goal', 'Result', 'Evidence'], rows: [
      ['door', '0', 'Matches start'], ['hall', '2', 'Discovered from yard'], ['roof', '-1', 'Never discovered before exhaustion']
    ] } }]
  }
]

export const csChapters = [
  { id: 'python-search', summary: 'Start by counting scan visits, then use ordered data to discard a candidate interval.',
    synthesis: 'Check the sort contract before narrowing. Write the meaning of both bounds and prove each update shrinks the interval. Test the positions next to a discarded midpoint.',
    transfer: { question: 'A building directory is sorted by room number, but you need to find a room by its current occupant. Can you halve this directory based on occupant names?',
      answer: 'The room-number order tells you nothing about occupant order. Scan the directory for a one-off lookup, or build a separate directory ordered by occupant when repeated lookups warrant that setup.' },
    related: ['running-state', 'guards-and-contracts']
  },
  { id: 'python-insertion-sort', summary: 'Grow a sorted prefix, preserve ties deliberately, and measure shifts on contrasting inputs.',
    synthesis: 'Trace where the opening moves, then verify the final order and every duplicate. Decide what ties mean before choosing a key or running the built-in stable sort.',
    transfer: { question: 'A waitlist should be ordered by initial appointment day, keeping arrivals in order within each day. A developer sorts complete (day, name) pairs. What test reveals the issue?',
      answer: 'Use two same-day names in reverse alphabetical arrival order, such as Tia then Abe. The rows should remain Tia then Abe. The full tuple silently adds a name tie-break.' },
    related: ['sort-policies', 'shrink-a-search-interval'] },
  { id: 'python-stack-queue', summary: 'Use an undo history and service line to trace which item leaves and how it is stored.',
    synthesis: 'Pick the removal rule based on the caller’s need. Then choose a representation that maintains it, including what an empty operation does.',
    transfer: { question: 'A printer accepts jobs in arrival order. After finishing the last job, its stored list still has five entries and front equals 5. The next arrival appends to the list. Which slot should be served?',
      answer: 'Index 5. It is the next waiting job, and the five earlier entries were already served. The service rule is FIFO even though the list contains history.' },
    related: ['positions-and-aliases', 'bfs-queue-and-layers'] },
  { id: 'python-graph-hops', summary: 'Start with outgoing neighbor lookup. Then trace the pending queue and verify minimum hops.',
    synthesis: 'Keep the frontier in layer order and mark each node when it joins. Check zero hops, a cycle, two routes with different lengths, and a valid but unreachable target.',
    transfer: { question: 'Two dispatch offices send a report simultaneously through one-hop relay links. How can one queue find the minimum hops from either office to every relay?',
      answer: 'Mark and enqueue both offices at distance zero before expanding either. The shared queue processes all distance-one nodes before distance two, so each relay is first found through one of its shortest routes.' },
    related: ['track-the-queue-front', 'dictionary-counts'] }
]
