// Python lesson notes, keyed by block ID. See lesson-notes.mjs for the fields.
export const pythonNotes = {
  // Expressions & variables
  'expressions-values': {
    more: ['A useful picture is a label tied to a value rather than a box that holds it. `total = base + extra` does not link `total` to the other two names. Python works out `8 + 3` once, gets 11, and ties the label `total` to that 11. Changing `base` on a later line leaves `total` at 11.'],
    key: 'Python evaluates the whole right side first, then binds the name on the left to the result. A name always reads the value it was **most recently** bound to.',
    terms: [['variable', 'a name bound to a value'], ['expression', 'code that Python evaluates to one value, such as `base + extra`'], ['assignment', '`name = expression`: evaluate, then bind']],
    pitfall: 'Reading `=` as "is equal to" and expecting names to stay linked. After `a = 3`, `b = a`, `a = 5`, the name `b` still reads 3. To compare two values, use `==`.'
  },
  'expressions-order': {
    more: ['Python follows the same precedence as arithmetic: `**` first, then `*`, `/`, `//` and `%`, then `+` and `-`. Operators of equal precedence are evaluated left to right, so `10 - 4 - 3` is `(10 - 4) - 3`, which is 3. The one exception is `**`, which groups from the right: `2 ** 3 ** 2` is `2 ** (3 ** 2)`, which is 512. When a reader might have to stop and recall the rule, parentheses make the intent obvious at no cost.'],
    key: 'Multiplication and division happen before addition and subtraction. Parentheses force the part inside to be evaluated first, so write them whenever the real-world quantity is "combine these, then scale".',
    terms: [['precedence', 'which operator Python applies first when an expression mixes several']],
    pitfall: 'Writing `small + large * sets` for "sets of small and large". Python computes `large * sets` first and gives 14, not 20. Ask what one unit contains, then wrap that sum in parentheses.'
  },
  'expressions-update': {
    more: ['`points = points + 3` would be false as an algebra equation, and that is the clue it is not one. It is an instruction in two steps: read the current value of `points`, then rebind `points` to the new result. Python also offers a shorthand, `points += 3`, which does the same thing.'],
    key: 'An update reads the **old** value on the right, computes, then replaces it. Trace updates with a table that gets one new row per assignment.',
    pitfall: 'Forgetting that each update sees the result of the previous one. In the example, the doubling acts on 8 (after the `+ 3`), not on the starting 5. Work line by line and never skip a row of the table.'
  },

  // Conditionals
  'conditionals-boundary': {
    more: ['Most bugs in conditions live at the exact boundary. Before writing the comparison, ask what should happen when the value is **exactly** the limit, then pick the operator that sends that value the right way. "At most 12" includes 12, so it is `<= 12`. "Over 12" excludes it, so it is `> 12`.'],
    key: 'A comparison produces `True` or `False`. Choose `<`/`>` when the limit itself is excluded and `<=`/`>=` when it is included, and test the exact limit to check.',
    terms: [['boolean', 'one of the two values `True` and `False`'], ['boundary', 'the value exactly at a limit, where `<` and `<=` disagree']],
    pitfall: 'Testing only values far from the limit. A rule written with `<` instead of `<=` passes for 5 and 20 and still fails at 12. Always try the limit itself.'
  },
  'conditionals-branches': {
    more: ['An `if`/`elif`/`else` chain is a sorting machine with one exit. As soon as one test is true, its branch runs and Python jumps past the rest of the chain, even if later tests would also be true. That is why order matters: put the narrowest or highest range first so it gets a chance before a broader test swallows it.'],
    key: 'Python checks the tests from top to bottom and runs **only the first** branch whose test is true. `else` catches every value that no test matched.',
    pitfall: 'Putting a broad test such as `wait >= 15` above a narrower one such as `wait >= 30`. A wait of 35 matches the first test and the "long" branch can never run. Order ranges from most to least restrictive.'
  },
  'conditionals-logic': {
    more: ['Python evaluates `not` first, then `and`, then `or`. So `a or b and c` means `a or (b and c)`. Parentheses remove the guesswork and document which requirements belong together. Python also stops early: in `x and y`, if `x` is false, `y` is never evaluated.'],
    key: '`and` needs both sides true, `or` needs at least one (both is fine), and `not` flips a boolean. Use parentheses to group the alternatives that satisfy one requirement.',
    terms: [['and', 'true only when both sides are true'], ['or', 'true when either or both sides are true'], ['not', 'reverses `True` and `False`']],
    pitfall: 'Leaving out the parentheses in `signed and (verified or approved)`. Without them, Python reads `(signed and verified) or approved`, so an unsigned but approved form gets through.'
  },

  // Loops
  'loops-range': {
    more: ['The exclusive stop is deliberate: `range(0, n)` produces exactly `n` values, and `range(a, b)` produces `b - a` values when the step is 1. That makes lengths easy to reason about and lets ranges join without overlap: `range(0, 5)` and `range(5, 10)` together cover 0 to 9 once each.'],
    key: '`range(start, stop, step)` starts at `start`, moves by `step`, and **stops before** `stop`. The loop body runs once for each value produced.',
    terms: [['iteration', 'one pass through the loop body'], ['exclusive stop', 'the end value is never produced']],
    pitfall: 'Expecting the stop value to appear. `range(2, 8, 2)` gives 2, 4, 6, not 8. Write the values out by hand until the next one would reach or pass `stop`.'
  },
  'loops-total': {
    more: ['Every accumulator follows the same three-part pattern: **initialize** once before the loop, **update** inside the loop from the previous value, and **use** the result after the loop. The starting value is whatever the answer should be if the loop never runs: 0 for a sum, 1 for a product, an empty list for a collection.'],
    key: 'A running total is initialized **once, before** the loop, updated from its previous value on every pass, and read after the loop ends.',
    terms: [['accumulator', 'a variable that collects a result across iterations'], ['`+=`', 'shorthand for "add to the current value and rebind"']],
    pitfall: 'Putting `total = 0` inside the loop. Each pass then erases what came before, and the final value is just the last contribution. Initialization belongs above the loop.'
  },
  'loops-filter': {
    more: ['Two questions shape a filtering loop. Which values should be visited? That is the `for` and its range. Which visited values should count? That is the `if` inside. Keeping them separate lets you change one rule without touching the other, and it makes the trace easy: write each value, whether the test passed, and the counter after that pass.'],
    key: 'The loop decides what to visit; the `if` inside decides which visits change the count or total. `n % 2 == 0` is the standard test for an even number.',
    terms: [['`%` (remainder)', '`a % b` is what is left after dividing `a` by `b`, so `7 % 2` is 1']],
    pitfall: 'Adding the value when you meant to count it, or the other way round. A count goes up by 1 (`count += 1`); a total goes up by the amount (`total += n`). Read the question for "how many" versus "how much".'
  },

  // Functions
  'functions-inputs': {
    more: ['Each call is a fresh, separate run of the body. The parameters exist only during that call, holding that call\'s arguments. Calling `count_items(3, 4)` and then `count_items(2, 5)` gives two independent runs; nothing from the first is left over in the second.'],
    key: 'Parameters are the names in `def`; arguments are the values in the call. Python pairs them **left to right** and runs the body with those bindings, once per call.',
    terms: [['parameter', 'a name listed in `def` that receives a value when the function is called'], ['argument', 'a value supplied in a call'], ['call', 'running a function, written `name(arguments)`']],
    pitfall: 'Swapping the argument order. `count_items(4, 3)` binds `packs` to 4. The product happens to be the same here, but for subtraction or division the order changes the answer. Match arguments to parameters by position.'
  },
  'functions-return': {
    more: ['Think of `return` as handing a value back across the counter, and `print` as writing on a whiteboard that only a person can read. Code that called the function can keep, add or pass on a returned value. It can do nothing with printed text. A function with no `return` still hands back something: the special value `None`.'],
    key: '`return` gives a value **back to the caller**, which can store or compute with it. `print` only displays text. A function that ends without `return` gives back `None`.',
    terms: [['return value', 'the value a call evaluates to'], ['`None`', 'Python\'s value meaning "nothing was returned"']],
    pitfall: 'Using `print` inside a helper and then trying to use its result. The number appears on screen, but the call evaluates to `None`, so `add_fee(subtotal)` fails with a `TypeError` when it tries `None + 2`.'
  },
  'functions-guard': {
    more: ['Writing special cases first is called a **guard clause**. Each guard handles one unusual input and returns straight away, so the code under it can assume the input is ordinary. Before you finish, list every path through the function and say what each one returns; if any path reaches the end with no `return`, the caller gets `None`.'],
    key: '`return` ends the call immediately. Handle edge cases first with early returns, then let the normal case fall through to the final `return`.',
    terms: [['guard clause', 'an early `if ...: return ...` that handles a special case']],
    pitfall: 'Writing `if minutes < 0: return 0` and forgetting the final `return minutes`. Ordinary inputs then return `None`. Check that every path ends in a `return`.'
  },

  // Lists
  'lists-index': {
    more: ['An index counts how many steps from the start, which is why the first item is at 0. Negative indexes count from the end: `-1` is the last item and `-2` the one before it. Any index from `0` to `len(items) - 1`, or from `-len(items)` to `-1`, is valid; anything else raises `IndexError`.'],
    key: 'Index 0 is the first item and `-1` is the last. `items[i] = x` **replaces** an item; `items.append(x)` **adds** one at the end and makes the list longer.',
    terms: [['index', 'a position in a list, counted from 0'], ['`len`', 'the number of items in a list']],
    pitfall: 'Using `len(items)` as an index. A list of length 3 has indexes 0, 1 and 2, so `items[3]` raises `IndexError`. The last item is `items[len(items) - 1]`, or simply `items[-1]`.'
  },
  'lists-shared-state': {
    key: 'Assignment never copies a list: two names can lead to **one** list. Changing that list through either name is visible through both, but assigning a new list to one name only moves that name.',
    terms: [['alias', 'a second name for the same object'], ['mutation', 'changing an object in place, such as `view[0] = 6` or `append`'], ['rebinding', 'pointing a name at a different object, such as `view = [2]`'], ['shallow copy', '`copy()` makes a new outer list whose positions refer to the same items']],
    pitfall: 'Building a grid with `[[]] * 3` or `[[0] * 3] * 3`. Every row is the same inner list, so changing one row changes them all. Make each row separately, for example `[[0] * 3 for _ in range(3)]`.'
  },
  'lists-build': {
    more: ['This is the accumulator pattern again, with a list as the accumulator. The empty list is the right answer if nothing qualifies, and each `append` adds exactly one item at the end, so the result keeps the order in which matches were found and keeps repeated matches.'],
    key: 'Start with an empty result list **before** the loop, `append` each item that passes the test, and return the list after the loop. Order and repeats are preserved.',
    pitfall: 'Writing `kept = []` inside the loop, which throws away earlier matches on every pass. A related slip is `return kept` indented inside the loop, which stops after the first item. Both belong outside the loop body.'
  },
  'lists-empty': {
    more: ['An empty list is **falsy**: in an `if`, it behaves like `False`, and a non-empty list behaves like `True`. So `if not items:` reads naturally as "if there are no items". `break` is the other tool here: it leaves the nearest loop at once, and the code after the loop sees whatever had been collected before the stop.'],
    key: 'Check `if not items:` before reading `items[0]`. `break` ends the loop immediately, and code after the loop sees only what was gathered before the stop.',
    terms: [['falsy', 'treated as `False` in an `if`: `0`, `""`, `[]`, `{}` and `None`'], ['`break`', 'leaves the innermost loop at once']],
    pitfall: 'Reading `values[0]` without checking for an empty list. It works in every test with data and raises `IndexError` on the first empty input. Guard first, then read.'
  },

  // Debugging
  'debugging-errors': {
    more: ['Read a traceback from the **bottom up**. The last line names the error type and a short message; the line just above it shows the code that failed and its line number. Start there, write down the values that reached that line, and ask which one is not what the line needs.'],
    key: 'Execution stops at the **first** uncaught error. Its type tells you what kind of problem it is: `NameError` (unknown name), `IndexError` (missing position), `TypeError` (wrong kind of value).',
    terms: [['exception', 'an error raised while a program runs'], ['traceback', 'Python\'s report of where the error happened']],
    pitfall: 'Fixing a line further down that "looks wrong" before the first reported error. Later lines never ran, so they tell you nothing yet. Fix the first error, then run again.'
  },
  'debugging-trace': {
    more: ['This is the most reliable debugging method when there is no error message: write the **expected** value after each step, then the **actual** value, and find the first row where they differ. The bug is in the code that ran just before that row. It works for any program, because it does not depend on guessing.'],
    key: 'A wrong answer with no error is found by tracing: compare expected and actual values step by step, and look at the code just before the **first** difference.',
    pitfall: 'Changing code at random until the output looks right. You may hide the bug for one input and keep it for others. Find the first differing value, explain why it differs, then fix that line.'
  },
  'debugging-cases': {
    more: ['A good set of checks after a repair has three kinds of input: the **failing case** that showed the bug, an **ordinary case** that already worked, and an **edge case** such as an empty list or a value exactly at a limit. If all three behave, you have evidence the repair fixed the bug without breaking what was right.'],
    key: 'Reproduce a bug with the smallest input that shows it, make one targeted repair, then rerun the failing case, an ordinary case and an edge case.',
    pitfall: 'Putting `return False` inside the loop as an `else`. The function then gives up after the first item and misses a later match. A "not found" answer belongs after the loop has looked at everything.'
  },

  // Text and dictionaries
  'text-normalize': {
    more: ['Input from people is messy: stray spaces, different capitals. **Normalizing** means turning every version of the same label into one standard form as soon as it enters the program, so the rest of the code can compare with plain `==`. `strip()` and `casefold()` both return **new** strings; the original is unchanged.'],
    key: 'Clean text once, where it enters the program: `strip()` removes outer whitespace and `casefold()` makes case irrelevant. Interior spaces stay unless you remove them on purpose.',
    terms: [['normalize', 'convert equivalent inputs to one standard form'], ['`casefold()`', 'a stronger `lower()` meant for case-insensitive comparison']],
    pitfall: 'Calling `label.strip()` on its own line and expecting `label` to change. Strings never change in place, so keep the result: `label = label.strip()`.'
  },
  'text-dict': {
    more: ['A dictionary is a lookup table: each **key** leads to one **value**, and keys are unique. `counts[key]` raises `KeyError` if the key is missing, which is useful when a missing key means a bug. `counts.get(key, 0)` is for when a missing key has a sensible meaning, such as "seen zero times".'],
    key: '`d[key]` reads a key that must exist; `d.get(key, default)` returns the default when the key is missing. Use `get` when "not there yet" is a normal situation.',
    terms: [['dictionary', 'a collection of key-value pairs with unique keys'], ['`KeyError`', 'the error from reading a missing key with square brackets']],
    pitfall: 'Writing `counts[key] += 1` for a key that is not in the dictionary yet. It raises `KeyError` the first time. Use `counts[key] = counts.get(key, 0) + 1`.'
  },
  'text-count': {
    key: 'Counting by key is three steps per item: **normalize** it into a key, **skip** it if it should not count, then set `counts[key] = counts.get(key, 0) + 1`. Create the dictionary once, before the loop.',
    pitfall: 'Counting raw labels. `"A "` and `"a"` become two separate keys, and a blank line becomes a key `""`. Normalize first and skip empty keys with `if key:`.'
  },

  // Records
  'py-record-project': {
    key: 'A record is a dictionary of named fields, and a list of records keeps arrival order. To **project**, loop over the rows, test a field, and append the field you want to a new list.',
    terms: [['record', 'a dictionary describing one item, such as `{"label": "Oak", "count": 2}`'], ['projection', 'building one output value from each matching row']],
    pitfall: 'Appending the whole row when the task asks for one field, or assuming labels are unique. Two Oak rows produce two `"Oak"` entries; that is correct for a projection.'
  },
  'py-record-group': {
    key: 'To **group**, keep one dictionary for the whole scan and add each row into the entry for its key: `totals[key] = totals.get(key, 0) + amount`. One row in, one entry updated.',
    terms: [['grouping', 'combining all rows that share a key into one result']],
    pitfall: 'Writing `totals[key] = row["units"]`. Each row then overwrites the previous total and North ends at 3 instead of 5. Add to the existing value instead of replacing it.'
  },
  'py-record-order': {
    key: '`sorted(rows, key=...)` returns a new list ordered by the key. A **tuple** key compares field by field, so `(-score, name)` means highest score first, then A to Z on ties.',
    terms: [['key function', 'a function that turns each row into the value to compare'], ['`lambda`', 'a one-expression function written inline'], ['stable sort', 'rows with equal keys keep their original order']],
    pitfall: 'Writing `-row["name"]` to reverse names. Strings cannot be negated, so Python raises `TypeError`. Negate only numbers; if a text field must go Z to A, sort in two passes or use `reverse=True` with care.'
  },

  // Testable functions
  'py-test-rule': {
    key: 'A testable helper takes everything it needs as parameters and **returns** its answer. The caller decides whether to print it. `max(0, x)` clamps a negative result to zero.',
    pitfall: 'Printing inside the helper or reading a global variable. A test can no longer just call it and compare the result. Pass inputs in and return the output.'
  },
  'py-test-boundary': {
    key: 'Pick tests that would **fail for a plausible bug**: one below, one exactly at, and one above each threshold, plus empty input when it is allowed. Only the exact-boundary case tells `>=` from `>`.',
    terms: [['test case', 'an input together with its expected result'], ['`assert`', 'raises `AssertionError` if its condition is false']],
    pitfall: 'Testing only ordinary values. `weight > minimum` and `weight >= minimum` agree on 4 and 6; only 5 separates them. Ask "what wrong version could pass these tests?"'
  },
  'py-test-compose': {
    key: 'Test each helper on its own, then add an **integration test** that checks what the first helper hands to the second, including an empty handoff.',
    terms: [['contract', 'what a function promises about its inputs and its return value'], ['integration test', 'a test that runs several helpers together']],
    pitfall: 'Testing `average` only with non-empty lists. When every value is filtered out, it receives `[]` and divides by zero unless it checks first. Feed it the empty result on purpose.'
  },

  // Repeated pairs and combined totals
  'py-combine-trace': {
    key: 'Nested loops visit **every pair**. With 2 orders and 3 refunds for one customer, each order is added 3 times and each refund 2 times, so summing inside the inner loop counts money more than once.',
    pitfall: 'Trusting a nested-loop total because the code looks reasonable. Count how many times each record is visited: if it is more than once, the total is inflated.'
  },
  'py-combine-witness': {
    key: 'A **witness** is a small input that makes a hidden bug visible. To expose a repeated total, use at least two records on **both** sides for the same key.',
    terms: [['witness', 'an input that proves a program wrong by giving a wrong result']],
    pitfall: 'Removing duplicate amounts to "fix" the repetition. Two 400-cent orders are two real orders; deduplicating loses money. Fix the counting, not the data.'
  },
  'py-combine-aggregate': {
    key: 'Aggregate each collection **separately**, one pass each, into a dictionary keyed by customer. Then combine the two finished totals. Each record is counted exactly once.',
    pitfall: 'Combining the two collections in one nested loop before totalling. That reintroduces the repeated pairs. Total first, combine second.'
  },
  'py-combine-union': {
    key: 'Loop over the **union** of keys, `a.keys() | b.keys()`, so a customer that appears on only one side is still reported, with `get(customer, 0)` supplying the missing side.',
    terms: [['union', 'every key that appears in either collection, each once']],
    pitfall: 'Looping over only the order totals. A refund-only customer then vanishes from the report even though money moved. Ask which side could be missing, and include both.'
  },
  'py-combine-verify': {
    key: 'Verify with inputs that break plausible bugs: repeated equal amounts, an empty side, a key on only one side, and the same records in reverse order. A correct summary does not depend on row order.',
    pitfall: 'Checking only that the function runs without an error. Assert the exact expected dictionary, then compare the result for reversed input against the original.'
  },

  // Search
  'py-search-scan': {
    key: 'A linear scan checks items in order and returns at the first match. "Not found" is returned only **after** the loop, once every item has been ruled out.',
    terms: [['linear scan', 'inspecting items one at a time from the start'], ['`enumerate`', 'gives each item together with its position']],
    pitfall: 'Returning "not found" from an `else` inside the loop. The scan then stops after the first non-matching item. Let the loop finish before reporting a miss.'
  },
  'py-search-half': {
    key: 'Binary search keeps a half-open interval `[lo, hi)` that must contain the target if it exists. Each probe of the middle discards it and one whole side, so the interval shrinks until the target is found or `lo == hi`.',
    terms: [['sorted input', 'required: the rule "everything left of a small value is smaller" only holds in sorted order'], ['invariant', 'a fact that stays true after every loop step']],
    pitfall: 'Setting `lo = mid` instead of `mid + 1`. The midpoint is never removed, and when `hi = lo + 1` the loop repeats forever. Each update must exclude the probed index.'
  },
  'py-search-cost': {
    key: 'A scan miss costs one probe per item, so doubling the list doubles the work (**linear**). Binary search halves the candidates each probe, so doubling the list adds about one probe (**logarithmic**).',
    terms: [['probe', 'inspecting one candidate position'], ['logarithmic growth', 'work grows by a constant step each time the input doubles']],
    pitfall: 'Sorting a list just to run one binary search. Sorting already looks at every item, so for a single lookup in unsorted data a scan is cheaper.'
  },

  // Insertion sort
  'py-sort-prefix': {
    key: 'Insertion sort grows a sorted prefix. Each pass **saves** the next item, shifts larger prefix items one place right, and drops the saved item into the gap.',
    terms: [['sorted prefix', 'the front part of the list that is already in order'], ['shift', 'copying an item one slot to the right']],
    pitfall: 'Shifting before saving the item. The first shift overwrites it and the value is lost. Store `saved = items[i]` before the inner loop starts.'
  },
  'py-sort-ties': {
    key: 'A **stable** sort keeps equal keys in arrival order. In insertion sort that means shifting only items **strictly greater** than the saved key. A named tie-break instead adds a second field to the key.',
    terms: [['stable', 'equal keys keep their original relative order'], ['tie-break', 'a second rule used only when the first comparison is equal']],
    pitfall: 'Using `>=` in the shift test. Equal items then jump over each other and arrival order is lost.'
  },
  'py-sort-work': {
    key: 'Sorted input needs **no shifts**; reversed input of length n needs `1 + 2 + … + (n - 1) = n(n - 1)/2` shifts. That worst case grows **quadratically**: double the length, roughly four times the work.',
    terms: [['quadratic growth', 'work proportional to n², so doubling n quadruples it']],
    pitfall: 'Concluding insertion sort is always slow. On nearly sorted data each item moves only a little, and it can beat more complex sorts on small or almost-ordered lists.'
  },

  // Stacks and queues
  'py-structure-undo': {
    key: 'A **stack** is last in, first out. Add with `append` and remove with `pop()` from the same end, so the newest action is always undone first.',
    terms: [['stack', 'a collection where the last item added is the first removed (LIFO)'], ['top', 'the end where items are added and removed']],
    pitfall: 'Calling `pop()` on an empty list, which raises `IndexError`. Loop with `while stamps:` or check before popping.'
  },
  'py-structure-serve': {
    key: 'A **queue** is first in, first out: new arrivals join the back and the front is served next. With a list, that is `append` to join and `pop(0)` to serve.',
    terms: [['queue', 'a collection where the earliest item added is the first removed (FIFO)']],
    pitfall: 'Using `pop()` without an index for a queue. That removes the newest arrival, which is stack behaviour, and the first person waits forever.'
  },
  'py-structure-index': {
    key: 'Instead of deleting the front item, keep a `front` index. The waiting queue is `line[front:]`; serving means reading `line[front]` and adding 1. The queue is empty when `front == len(line)`.',
    pitfall: 'Testing `if line:` for "anyone waiting". The list still holds served entries, so it is non-empty even when nobody waits. Compare `front` with `len(line)`.'
  },

  // Graphs
  'py-graph-neighbors': {
    key: 'A graph stored as a dictionary maps each node to the list of nodes one hop away. An edge from A to B does **not** imply an edge from B to A.',
    terms: [['node', 'one location or item in the graph'], ['edge', 'a one-hop connection from one node to another'], ['adjacency list', 'the list of a node\'s outgoing neighbours'], ['set', 'an unordered collection with fast membership tests and no repeats']],
    pitfall: 'Assuming connections run both ways. If only `paths["shed"]` names `"stairs"`, you can go from shed to stairs but not back.'
  },
  'py-graph-layers': {
    key: 'Breadth-first search takes nodes from a FIFO queue and appends unseen neighbours at one more hop. Mark a node as seen **when it joins the queue**, so it is never added twice.',
    terms: [['breadth-first search (BFS)', 'exploring all nodes at distance 0, then 1, then 2, and so on'], ['layer', 'all nodes at the same number of hops from the start']],
    pitfall: 'Marking nodes as seen only when they are taken from the queue. A node with two parents in one layer is then queued twice, and on dense graphs the queue can grow far larger than the graph.'
  },
  'py-graph-hops': {
    key: 'With every edge counting one hop, the **first** time BFS takes the target from the queue its hop count is the minimum. If the queue empties first, there is no route.',
    pitfall: 'Using a stack (`pop()`) instead of a queue. The search then dives down one branch and can reach the target first by a longer route, giving a wrong distance.'
  },

  // Streams
  'py-stream-exhaustion': {
    key: 'A list can be looped over again and again. An **iterator** (such as a generator) is a one-way cursor: once it has handed out every item, a second loop over it gets nothing.',
    terms: [['iterable', 'anything a `for` loop can go over, such as a list'], ['iterator', 'an object that hands out items one at a time and remembers its place'], ['generator', 'an iterator written as `(expr for x in items)` or with `yield`']],
    pitfall: 'Using a generator for a preview and then for the real report. The report silently comes out empty. Keep the list, or create a fresh generator for each pass.'
  },
  'py-stream-resume': {
    key: 'An item handed to a loop is consumed, even if the loop then `break`s on it. A later loop over the same iterator starts with the **next** item.',
    pitfall: 'Passing an iterator to a helper and expecting it back untouched. The helper\'s reads advance the caller\'s iterator too. State in the helper\'s contract whether it consumes the stream.'
  },
  'py-stream-file-boundary': {
    key: 'A blank line is a real item (usually `"\\n"`); the end of input is the absence of items. Test blank lines with `not line.strip()` and let the loop end on its own at the end of input.',
    terms: [['text stream', 'a file opened in text mode, yielding one line string at a time'], ['`with open(...)`', 'opens a file and closes it automatically when the block ends']],
    pitfall: 'Treating the first blank line as the end of the file. Data after it is silently skipped. Skip blank lines with `continue` instead of `break`.'
  },
  'py-stream-parse': {
    key: 'A parser turns one line of text into a typed record. Split it, check the **field count** before unpacking, then convert the number with `int()`.',
    terms: [['parser', 'code that converts text into structured values'], ['unpacking', '`label, amount = fields` binds each item to a name']],
    pitfall: 'Unpacking before checking the length. `label, amount = line.split()` raises `ValueError` on a line with one or three fields. Check `len(fields) == 2` first.'
  },
  'py-stream-recover': {
    key: 'Wrap only the operation you expect to fail, here `int(value)`, in `try`/`except ValueError`, and return a clear marker such as `None`. A valid zero is a success, not a failure.',
    terms: [['`try`/`except`', 'run code and handle a named exception if it is raised'], ['`ValueError`', 'raised when a value has the right type but an unusable content, such as `int("?")`']],
    pitfall: 'Writing a bare `except:` around the whole loop. It also hides real bugs such as a misspelled name. Catch the specific exception, at the one operation that can raise it.'
  },
  'py-stream-report': {
    key: 'On a one-shot stream, do every job **in the same pass**: number the line, skip blanks, record malformed lines, and update totals for valid ones.',
    pitfall: 'Counting line numbers only for non-blank lines. Diagnostics should name the physical line a person sees in the file, so number every line with `enumerate(lines, 1)` before skipping.'
  }
}
