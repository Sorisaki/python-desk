// Advanced Python CS lesson notes for the 18 blocks in python-algorithms,
// python-structures, and python-streams. Keyed by block ID for Wave 3 merge into
// lesson-notes-python.mjs. See lesson-notes.mjs for the supported fields.
export const pythonNotesAdv = {
  // Search
  'py-search-scan': {
    more: [
      'A linear scan visits elements left to right in their original arrival order, so it requires **no pre-sorting** and always lands on the earliest matching index.',
      'Before testing index `k`, the scan invariant guarantees that positions `0` through `k - 1` have already been ruled out; returning `position` on the first match is therefore exact, while an empty list `[]` skips the loop and hits the post-loop `-1` fallback.'
    ],
    key: 'A linear scan checks items in order and returns at the first match. "Not found" is returned only **after** the loop, once every item has been ruled out.',
    terms: [
      ['linear scan', 'inspecting items one at a time from the start'],
      ['`enumerate`', 'yields each index together with its item in arrival order'],
      ['scan invariant', 'before inspecting index `k`, every earlier index `0..k-1` has failed the test']
    ],
    pitfall: 'Returning "not found" from an `else` inside the loop. The scan then stops after the first non-matching item. Let the loop finish before reporting a miss.',
    contrast: {
      bad: 'for pos, code in enumerate(codes):\n    if code == target:\n        return pos\n    else:\n        return -1',
      fixed: 'for pos, code in enumerate(codes):\n    if code == target:\n        return pos\nreturn -1',
      why: 'One matching element proves existence inside the loop, whereas proving absence requires checking every position first—so `return -1` belongs **after** the loop.'
    },
    sources: ['`python-3.14-docs` (`enumerate`)', '`pythonds3` (Sequential Search)', '`lister-2004-reading-tracing`']
  },
  'py-search-half': {
    more: [
      'Under half-open bounds `[lo, hi)`, `lo` starts at `0` and `hi` starts at `len(values)`. Every step preserves two proved regions: `[0, lo)` holds elements strictly below target, and `[hi, n)` holds elements already ruled out on the right (or qualifying in lower-bound search).',
      'Because `lo < hi` implies `lo <= mid < hi` for `mid = (lo + hi) // 2`, setting `lo = mid + 1` or `hi = mid` strictly reduces `hi - lo` every iteration. On duplicate values, lower-bound search sets `hi = mid` even on equality so an earlier qualifying index in `[lo, mid)` is never discarded.'
    ],
    key: 'Binary search keeps a half-open interval `[lo, hi)` that must contain the target if it exists. Each probe of the middle discards it and one whole side, so the interval shrinks until the target is found or `lo == hi`.',
    terms: [
      ['sorted input', 'required: the rule "everything left of a small value is smaller" only holds in sorted order'],
      ['invariant', 'a fact that stays true before, during, and after every loop step'],
      ['half-open `[lo, hi)`', 'includes `lo` and excludes `hi`; empty when `lo == hi` and length `hi - lo`']
    ],
    pitfall: 'Setting `lo = mid` instead of `mid + 1`. The midpoint is never removed, and when `hi = lo + 1` the loop repeats forever. Each update must exclude the probed index.',
    contrast: {
      bad: 'if values[mid] < target:\n    lo = mid\nelse:\n    hi = mid - 1',
      fixed: 'if values[mid] < target:\n    lo = mid + 1\nelse:\n    hi = mid',
      why: '`lo = mid` stalls forever when `hi == lo + 1`, and `hi = mid - 1` drops uninspected candidate `mid - 1` under half-open `[lo, hi)` bounds.'
    },
    sources: ['`open-data-structures` (Binary Search)', '`erickson-algorithms` (Loop Invariants)', '`pythonds3` (Binary Search)']
  },
  'py-search-cost': {
    more: [
      'Counting candidate probes isolates algorithmic scaling from machine noise and clock jitter. On a miss, linear scan visits all `n` slots, whereas binary narrowing cuts `[lo, hi)` at least in half per step—reaching `1,024` items in at most `11` probes instead of `1,024`.',
      'Always weigh the **sorted precondition** against the workload: sorting an unsorted list touches every element at least once, so a single lookup on unsorted arrival data is cheaper with one linear scan than sorting plus binary search.'
    ],
    key: 'A scan miss costs one probe per item, so doubling the list doubles the work (**linear**). Binary search halves the candidates each probe, so doubling the list adds about one probe (**logarithmic**).',
    terms: [
      ['probe', 'inspecting one candidate position'],
      ['linear growth', 'work scales directly with `n`: doubling `n` doubles worst-case probes'],
      ['logarithmic growth', 'work grows by a constant step (`+1` probe) each time `n` doubles']
    ],
    pitfall: 'Sorting a list just to run one binary search. Sorting already looks at every item, so for a single lookup in unsorted data a scan is cheaper.',
    contrast: {
      bad: 'ordered = sorted(arrivals)\nreturn binary_search(ordered, target)',
      fixed: 'for pos, item in enumerate(arrivals):\n    if item == target:\n        return pos\nreturn -1',
      why: 'For a **single** lookup on unsorted arrivals, sorting reads every item and alters original positions; scan once directly and reserve binary search for pre-sorted or repeatedly queried data.'
    },
    sources: ['`open-data-structures` (Asymptotic Cost)', '`opendsa` (Search Analysis)', '`erickson-algorithms`']
  },

  // Insertion sort
  'py-sort-prefix': {
    more: [
      'Before pass `i`, the slice `values[0:i]` already holds the first `i` elements in nondecreasing order. Saving `saved = values[i]` frees slot `i` so strictly larger prefix neighbors can slide right without overwriting `saved`.',
      'In `while j > 0 and values[j - 1] > saved:`, putting `j > 0` on the left relies on short-circuit evaluation: at `j == 0`, Python stops before reading `values[-1]`, which would wrap around to the back of the list.'
    ],
    key: 'Insertion sort grows a sorted prefix. Each pass **saves** the next item, shifts larger prefix items one place right, and drops the saved item into the gap.',
    terms: [
      ['sorted prefix', 'the front part `values[0:i]` of the list that is already in order'],
      ['shift', 'copying an item one slot to the right'],
      ['short-circuit `and`', 'testing `j > 0` first so Python never evaluates `values[-1]` at the left boundary']
    ],
    pitfall: 'Shifting before saving the item. The first shift overwrites it and the value is lost. Store `saved = items[i]` before the inner loop starts.',
    contrast: {
      bad: 'j = i\nwhile j > 0 and items[j - 1] > items[i]:\n    items[j] = items[j - 1]\n    j -= 1',
      fixed: 'saved = items[i]\nj = i\nwhile j > 0 and items[j - 1] > saved:\n    items[j] = items[j - 1]\n    j -= 1\nitems[j] = saved',
      why: 'Shifting `items[i - 1]` into `items[i]` overwrites the value at `items[i]`; saving it into `saved` first preserves it across all shifts.'
    },
    sources: ['`open-data-structures` (Insertion Sort)', '`pythonds3` (Insertion Sort)', '`opendsa` (Insertion Sort)']
  },
  'py-sort-ties': {
    more: [
      'Strict comparison (`>`) stops the inner loop as soon as `j` meets an equal key, keeping earlier arrivals ahead of later ones. For production code, Python’s built-in `sorted(rows, key=...)` provides Timsort, which is guaranteed stable.',
      'When a specification asks for a deterministic secondary order instead of arrival order, pass a tuple key such as `(row[0], row[1])`. Always test stability with equal keys whose secondary fields arrive in **reverse** order so an accidental full-tuple sort cannot pass by luck.'
    ],
    key: 'A **stable** sort keeps equal keys in arrival order. In insertion sort that means shifting only items **strictly greater** than the saved key. A named tie-break instead adds a second field to the key.',
    terms: [
      ['stable', 'equal keys keep their original relative order'],
      ['tie-break', 'a second rule used only when the first comparison is equal'],
      ['tuple key', 'a key function returning `(primary, secondary)` to break primary ties explicitly']
    ],
    pitfall: 'Using `>=` in the shift test. Equal items then jump over each other and arrival order is lost.',
    contrast: {
      bad: 'while j > 0 and jobs[j - 1][0] >= saved[0]:\n    jobs[j] = jobs[j - 1]\n    j -= 1',
      fixed: 'while j > 0 and jobs[j - 1][0] > saved[0]:\n    jobs[j] = jobs[j - 1]\n    j -= 1',
      why: 'Using `>=` slides equal-priority records past the newcomer, reversing their arrival order; strict `>` halts at equal keys.'
    },
    sources: ['`python-3.14-docs` (Sorting HOWTO)', '`open-data-structures` (Sorting)', '`bijlsma-2021-student-testing`']
  },
  'py-sort-work': {
    more: [
      'Separate **key comparisons** from **element shifts**: an already-sorted list of length `n` performs `0` shifts yet still makes `n - 1` comparisons to confirm each item belongs at the end of the prefix.',
      'On strictly reversed input, pass `i` shifts all `i` earlier elements, totaling `n(n - 1)/2` shifts—quadratically slower as `n` grows. On nearly sorted data or short runs, low overhead and sequential access make insertion sort competitive enough that Timsort uses it for small runs.'
    ],
    key: 'Sorted input needs **no shifts**; reversed input of length n needs `1 + 2 + … + (n - 1) = n(n - 1)/2` shifts. That worst case grows **quadratically**: double the length, roughly four times the work.',
    terms: [
      ['quadratic growth', 'work proportional to `n²`, so doubling `n` quadruples worst-case shifts'],
      ['inversion', 'an out-of-order pair where a larger element precedes a smaller one']
    ],
    pitfall: 'Concluding insertion sort is always slow. On nearly sorted data each item moves only a little, and it can beat more complex sorts on small or almost-ordered lists.',
    contrast: {
      bad: 'while j > 0 and items[j - 1] > saved:\n    items[j] = items[j - 1]\n    j -= 1\n    shifts += 1\nitems[j] = saved\nshifts += 1',
      fixed: 'while j > 0 and items[j - 1] > saved:\n    items[j] = items[j - 1]\n    j -= 1\n    shifts += 1\nitems[j] = saved',
      why: 'Counting the final placement `items[j] = saved` reports `n - 1` shifts even on already-sorted input; only right-shifts of larger neighbors count.'
    },
    sources: ['`open-data-structures` (Insertion Sort)', '`erickson-algorithms` (Sorting)', '`python-3.14-docs` (Sorting)']
  },

  // Stacks and queues
  'py-structure-undo': {
    more: [
      'Pairing `append(x)` and `pop()` at the right end of a Python list implements a LIFO stack in constant time per operation without shifting earlier elements parked near index `0`.',
      'Because `pop()` on an empty list raises `IndexError` instead of returning `None`, guard every removal with `if stamps:` or `while stamps:` and verify interleaved push/pop sequences past emptiness.'
    ],
    key: 'A **stack** is last in, first out. Add with `append` and remove with `pop()` from the same end, so the newest action is always undone first.',
    terms: [
      ['stack', 'a collection where the last item added is the first removed (LIFO)'],
      ['top', 'the end where items are added and removed']
    ],
    pitfall: 'Calling `pop()` on an empty list, which raises `IndexError`. Loop with `while stamps:` or check before popping.',
    contrast: {
      bad: 'if event is None:\n    undone.append(stamps.pop())',
      fixed: 'if event is None and stamps:\n    undone.append(stamps.pop())',
      why: 'An idle undo on an empty stack raises `IndexError` unless emptiness is checked before calling `pop()`.'
    },
    sources: ['`pythonds3` (Linear Structures — Stack)', '`open-data-structures` (ArrayStack)', '`python-3.14-docs` (Lists as Stacks)']
  },
  'py-structure-serve': {
    more: [
      'A queue separates **service order** (FIFO: earliest arrival leaves first) from the underlying list storage. Calling `append()` at the back and `pop(0)` at index `0` maintains fairness while costing linear element shifts on each removal.',
      'Notice that a list of length `1` cannot distinguish `pop(0)` from `pop()`: always test with at least **two** items in line before the first removal so FIFO and LIFO diverge immediately.'
    ],
    key: 'A **queue** is first in, first out: new arrivals join the back and the front is served next. With a list, that is `append` to join and `pop(0)` to serve.',
    terms: [
      ['queue', 'a collection where the earliest item added is the first removed (FIFO)'],
      ['shift cost', 'deleting index `0` slides every remaining waiting element one slot left']
    ],
    pitfall: 'Using `pop()` without an index for a queue. That removes the newest arrival, which is stack behaviour, and the first person waits forever.',
    contrast: {
      bad: 'if line:\n    served.append(line.pop())',
      fixed: 'if line:\n    served.append(line.pop(0))',
      why: '`pop()` removes from the newest back end (LIFO stack), starving the oldest arrival at index `0`; FIFO must remove from the front.'
    },
    sources: ['`pythonds3` (Linear Structures — Queue)', '`open-data-structures` (ArrayQueue)', '`python-3.14-docs` (Lists as Queues)']
  },
  'py-structure-index': {
    more: [
      'Keeping an integer cursor `front` turns every dequeue into reading `line[front]` and setting `front += 1`—zero element shifts and constant time per arrival or service using plain lists.',
      'The waiting suffix is `line[front:]`, while `line[:front]` retains served history. Never increment `front` when `front == len(line)` (an idle request would skip the next arrival), and compact periodically (`line = line[front:]; front = 0`) or use `collections.deque` in long-running services.'
    ],
    key: 'Instead of deleting the front item, keep a `front` index. The waiting queue is `line[front:]`; serving means reading `line[front]` and adding 1. The queue is empty when `front == len(line)`.',
    terms: [
      ['front cursor', 'integer index pointing to the oldest unserved element in the backing list'],
      ['queue emptiness', '`front == len(line)` (`front < len(line)` is `False`) even when `bool(line)` is `True`']
    ],
    pitfall: 'Testing `if line:` for "anyone waiting". The list still holds served entries, so it is non-empty even when nobody waits. Compare `front` with `len(line)`.',
    contrast: {
      bad: 'if line:\n    served.append(line[front])\n    front += 1',
      fixed: 'if front < len(line):\n    served.append(line[front])\n    front += 1',
      why: 'Because served items remain in `line[:front]`, `bool(line)` stays `True` forever after the first arrival and causes `IndexError` once `front == len(line)`.'
    },
    sources: ['`open-data-structures` (ArrayQueue)', '`fincher-2020-notional-machines`', '`python-3.14-docs` (Sequence Types)']
  },

  // Graphs
  'py-graph-neighbors': {
    more: [
      'An adjacency dictionary maps each node key to its list of one-hop **outgoing** neighbors (`paths[node]`). Even a sink node with zero outgoing edges keeps an explicit empty list `[]` so `paths[node]` never raises `KeyError`.',
      'Because cycles (`office -> store -> office`) are normal in graphs, pair adjacency lookups with a `seen` set (`node in seen`, `seen.add(node)`) so traversal visits nodes without infinite loops.'
    ],
    key: 'A graph stored as a dictionary maps each node to the list of nodes one hop away. An edge from A to B does **not** imply an edge from B to A.',
    terms: [
      ['node', 'one location or item in the graph'],
      ['edge', 'a one-hop connection from one node to another'],
      ['adjacency list', 'the list of a node’s outgoing neighbours'],
      ['set', 'an unordered collection with fast membership tests and no repeats']
    ],
    pitfall: 'Assuming connections run both ways. If only `paths["shed"]` names `"stairs"`, you can go from shed to stairs but not back.',
    contrast: {
      bad: 'paths = {"shed": ["stairs"]}\nprint(paths["stairs"])',
      fixed: 'paths = {"shed": ["stairs"], "stairs": []}\nprint(paths.get("stairs", []))',
      why: 'Every node in a directed graph needs its own key (using `[]` for sinks) or `.get(node, [])`, because an incoming edge does not create a reverse edge or key.'
    },
    sources: ['`pythonds3` (Graphs — Adjacency List)', '`open-data-structures` (Graphs)', '`mit-6.042j` (Directed Graphs)']
  },
  'py-graph-layers': {
    more: [
      'Breadth-first search (BFS) pops nodes in FIFO order so distance `0` completes before distance `1`, distance `1` before distance `2`, and so on regardless of neighbor order within a layer.',
      'Adding `neighbor` to `seen` **at enqueue time** ensures each reachable vertex enters the queue at most once. Deferring `seen.add(node)` until dequeue lets multiple parents in a diamond layer enqueue the same child repeatedly, growing the queue exponentially on chained diamonds.'
    ],
    key: 'Breadth-first search takes nodes from a FIFO queue and appends unseen neighbours at one more hop. Mark a node as seen **when it joins the queue**, so it is never added twice.',
    terms: [
      ['breadth-first search (BFS)', 'exploring all nodes at distance 0, then 1, then 2, and so on'],
      ['layer', 'all nodes at the same number of hops from the start'],
      ['mark on enqueue', 'recording a node in `seen` immediately when appending it to the queue']
    ],
    pitfall: 'Marking nodes as seen only when they are taken from the queue. A node with two parents in one layer is then queued twice, and on dense graphs the queue can grow far larger than the graph.',
    contrast: {
      bad: 'node, hops = queue[front]; front += 1\nseen.add(node)\nfor nbr in net[node]:\n    if nbr not in seen:\n        queue.append((nbr, hops + 1))',
      fixed: 'node, hops = queue[front]; front += 1\nfor nbr in net[node]:\n    if nbr not in seen:\n        seen.add(nbr)\n        queue.append((nbr, hops + 1))',
      why: 'Marking only on dequeue leaves `nbr` unmarked while other layer-`k` nodes run, allowing shared children in diamond graphs to be enqueued multiple times.'
    },
    sources: ['`open-data-structures` (Breadth-First Search)', '`erickson-algorithms` (BFS)', '`mit-6.042j` (Graph Traversal)']
  },
  'py-graph-hops': {
    more: [
      'Because FIFO order visits layers in nondecreasing distance, the first time `node == target` is dequeued, its `hops` count is mathematically minimal—including `0` when `start == target`—and an exhausted queue returns `-1` for unreachable targets.',
      'Remember the unit-cost hypothesis: BFS minimizes **edge count** (`1` hop per edge). When edges carry unequal weights or tolls, an unweighted BFS can return a 2-edge expensive path over a 3-edge cheaper path.'
    ],
    key: 'With every edge counting one hop, the **first** time BFS takes the target from the queue its hop count is the minimum. If the queue empties first, there is no route.',
    terms: [
      ['minimum hops', 'fewest unit-cost edges separating `start` and `target`'],
      ['unit-cost assumption', 'every edge contributes distance `1`, making FIFO layer order optimal']
    ],
    pitfall: 'Using a stack (`pop()`) instead of a queue. The search then dives down one branch and can reach the target first by a longer route, giving a wrong distance.',
    contrast: {
      bad: 'while pending:\n    node, hops = pending.pop()\n    if node == target:\n        return hops',
      fixed: 'while front < len(queue):\n    node, hops = queue[front]\n    front += 1\n    if node == target:\n        return hops',
      why: 'LIFO `pop()` explores depth-first and can hit `target` via a longer detour before checking earlier 1-hop neighbors in the frontier.'
    },
    sources: ['`open-data-structures` (BFS Shortest Paths)', '`erickson-algorithms` (Shortest Paths)', '`pythonds3` (BFS)']
  },

  // Streams
  'py-stream-exhaustion': {
    more: [
      'A list is a **replayable iterable**: every `for` loop asks it for a fresh cursor starting before index `0`. A generator `(row for row in rows)` is already an **iterator** whose single forward cursor cannot rewind.',
      'Assigning `mirror = scan` creates a second name for the exact same cursor object rather than copying remaining items, so exhausting one exhausts the other while leaving the source list unchanged.'
    ],
    key: 'A list can be looped over again and again. An **iterator** (such as a generator) is a one-way cursor: once it has handed out every item, a second loop over it gets nothing.',
    terms: [
      ['iterable', 'anything a `for` loop can go over, such as a list'],
      ['iterator', 'an object that hands out items one at a time and remembers its place'],
      ['generator', 'an iterator written as `(expr for x in items)` or with `yield`']
    ],
    pitfall: 'Using a generator for a preview and then for the real report. The report silently comes out empty. Keep the list, or create a fresh generator for each pass.',
    contrast: {
      bad: 'scan = (x for x in readings)\nreturn [len(list(scan)), sum(scan)]',
      fixed: 'scan = (x for x in readings)\ncount = total = 0\nfor x in scan:\n    count += 1\n    total += x\nreturn [count, total]',
      why: '`list(scan)` drains the generator before `sum(scan)` starts, forcing `sum(scan)` to see an empty iterator and return `0`; accumulate both in one pass.'
    },
    sources: ['`python-3.14-docs` (Iterator Types)', '`sicp-2e` (Streams)', '`think-python-3e` (Iterators)']
  },
  'py-stream-resume': {
    more: [
      'A `for` loop retrieves the next element from the iterator **before** running its body, so testing `if row == "BEGIN": break` still consumes `"BEGIN"`. A second loop on the same iterator resumes directly with the next unread element.',
      'Make stream consumption explicit in helper contracts: if a helper scans for a marker, callers cannot reread that marker from the same iterator afterward—and if the marker is absent, the helper consumes the entire stream.'
    ],
    key: 'An item handed to a loop is consumed, even if the loop then `break`s on it. A later loop over the same iterator starts with the **next** item.',
    terms: [
      ['early stop (`break`)', 'leaves the loop after the current item has already crossed the cursor'],
      ['stream ownership', 'stating in a helper contract whether it advances or consumes the caller’s iterator']
    ],
    pitfall: 'Passing an iterator to a helper and expecting it back untouched. The helper’s reads advance the caller’s iterator too. State in the helper’s contract whether it consumes the stream.',
    contrast: {
      bad: 'scan = (row for row in rows)\nfor row in scan:\n    if row == "DONE":\n        break\nreturn list(rows)',
      fixed: 'scan = (row for row in rows)\nfor row in scan:\n    if row == "DONE":\n        break\nreturn list(scan)',
      why: '`list(rows)` starts a fresh pass over the original list and replays the header; `list(scan)` collects only the unread tail after `"DONE"`.'
    },
    sources: ['`python-3.14-docs` (Iterators & `for`)', '`fincher-2020-notional-machines`', '`sicp-2e` (Streams)']
  },
  'py-stream-file-boundary': {
    more: [
      'Text streams deliver one decoded string per physical line; a blank line still yields `"\\n"` or whitespace, whereas end-of-file yields no item at all. Even a final line missing a trailing newline yields normally.',
      'Attach physical line numbers (`enumerate(lines, 1)`) **before** skipping blank lines (`not line.strip()`), and note that visible `"0\\n"` is nonblank. Designing functions to accept any iterable of strings lets tests pass fixture lists directly while desktop callers pass `with open(..., encoding="utf-8") as lines:`.'
    ],
    key: 'A blank line is a real item (usually `"\\n"`); the end of input is the absence of items. Test blank lines with `not line.strip()` and let the loop end on its own at the end of input.',
    terms: [
      ['text stream', 'a file opened in text mode, yielding one line string at a time'],
      ['`with open(...)`', 'opens a file and closes it automatically when the block ends'],
      ['physical line number', '1-based source position assigned prior to skipping blank lines']
    ],
    pitfall: 'Treating the first blank line as the end of the file. Data after it is silently skipped. Skip blank lines with `continue` instead of `break`.',
    contrast: {
      bad: 'for number, line in enumerate(lines, 1):\n    if not line.strip():\n        break\n    process(number, line)',
      fixed: 'for number, line in enumerate(lines, 1):\n    if not line.strip():\n        continue\n    process(number, line)',
      why: '`break` stops at the first blank line and drops every subsequent record, whereas `continue` skips only that blank line while keeping `enumerate` positions accurate.'
    },
    sources: ['`python-3.14-docs` (Text I/O)', '`openstax-python` (Files)', '`think-python-3e` (Reading Files)']
  },
  'py-stream-parse': {
    more: [
      'Separating tokenization (`line.split()`), shape checking (`len(fields) == 2`), and conversion (`int(amount)`) makes every failure mode clear. `split()` with no argument collapses arbitrary runs of whitespace and turns blank lines into `[]`.',
      'State the format contract explicitly: one whitespace-free label plus one integer string accepted by `int()` (including signs and digit underscores). Never slice `fields[:2]`, which silently accepts trailing garbage tokens.'
    ],
    key: 'A parser turns one line of text into a typed record. Split it, check the **field count** before unpacking, then convert the number with `int()`.',
    terms: [
      ['parser', 'code that turns raw text into validated structured values'],
      ['unpacking', '`label, amount = fields` binds each element of an exact-length sequence']
    ],
    pitfall: 'Unpacking before checking the length. `label, amount = line.split()` raises `ValueError` on a line with one or three fields. Check `len(fields) == 2` first.',
    contrast: {
      bad: 'fields = line.split()[:2]\nlabel, raw = fields',
      fixed: 'fields = line.split()\nif len(fields) != 2:\n    return None\nlabel, raw = fields',
      why: 'Slicing `[:2]` hides extra tokens on `"Mesa 3 extra"` and crashes on `"Mesa"`, whereas `len(fields) != 2` rejects wrong shapes cleanly.'
    },
    sources: ['`python-3.14-docs` (`str.split` & `int`)', '`cs50p` (Exceptions & Parsing)', '`xie-2019-theory-of-instruction`']
  },
  'py-stream-recover': {
    more: [
      'Wrap only the single expected failure (`int(value)`) in `try ... except ValueError` and return an explicit sentinel `None`. That lets the calling loop keep processing valid lines before and after a malformed entry.',
      'Test `if reading is None:` (never `if amount:`) so a valid zero reading `["oak", 0]` is kept, and avoid broad `except:` clauses that silently turn programming errors like `KeyError` into fake bad-data counts.'
    ],
    key: 'Wrap only the operation you expect to fail, here `int(value)`, in `try`/`except ValueError`, and return a clear marker such as `None`. A valid zero is a success, not a failure.',
    terms: [
      ['`try`/`except`', 'run a narrow operation and handle a named exception if it is raised'],
      ['`ValueError`', 'raised when a value has the right type (`str`) but unusable content, such as `int("?")`']
    ],
    pitfall: 'Writing a bare `except:` around the whole loop. It also hides real bugs such as a misspelled name. Catch the specific exception, at the one operation that can raise it.',
    contrast: {
      bad: 'try:\n    values = [int(x) for x in fields]\nexcept ValueError:\n    values = []',
      fixed: 'values = []\nfor x in fields:\n    try:\n        values.append(int(x))\n    except ValueError:\n        continue',
      why: 'Putting `try` around the whole batch throws away every valid number when one entry fails; putting `try` inside the loop drops only the malformed item.'
    },
    sources: ['`python-3.14-docs` (Errors & Exceptions)', '`think-python-3e` (Exceptions)', '`xie-2019-theory-of-instruction`']
  },
  'py-stream-report': {
    more: [
      'On a one-pass stream, maintain the loop invariant after physical line `k`: `totals` holds signed sums for every valid record in `1..k` and `bad` lists every malformed nonblank line number in `1..k`. Doing both in one loop avoids exhausting a generator before diagnostics run.',
      'Keep case-sensitive labels distinct, preserve zero-valued keys (both `"bay 0"` and cancelling `"oak 3"` / `"oak -3"`), and store only running summaries rather than buffering every raw line.'
    ],
    key: 'On a one-shot stream, do every job **in the same pass**: number the line, skip blanks, record malformed lines, and update totals for valid ones.',
    terms: [
      ['prefix invariant', 'after line `k`, running totals and bad-line numbers account for lines `1..k`'],
      ['single-pass streaming', 'performing parsing, diagnostics, and aggregation in one loop without replaying the input']
    ],
    pitfall: 'Counting line numbers only for non-blank lines. Diagnostics should name the physical line a person sees in the file, so number every line with `enumerate(lines, 1)` before skipping.',
    contrast: {
      bad: 'nonblank = (x for x in lines if x.strip())\nfor num, line in enumerate(nonblank, 1):\n    check(num, line)',
      fixed: 'for num, line in enumerate(lines, 1):\n    if not line.strip():\n        continue\n    check(num, line)',
      why: 'Filtering blanks before `enumerate` shifts every later line’s number down; numbering first and skipping blanks via `continue` preserves physical positions.'
    },
    sources: ['`python-3.14-docs` (`enumerate` & Streams)', '`sicp-2e` (Stream Processing)', '`bijlsma-2021-student-testing`']
  }
}
