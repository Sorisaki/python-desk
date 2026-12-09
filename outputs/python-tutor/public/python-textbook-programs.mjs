export const programs = [
  {
    id: 'arguments-and-results', chapter: 'functions', blocks: ['functions-inputs', 'functions-return'],
    title: 'Separate arguments, return values, and side effects', terms: ['argument', 'parameter', 'return-value', 'contract'],
    reading: [
      'A package’s net weight is its gross weight minus the empty container. Write that rule once and name it. Each call supplies its own arguments. Python binds them to the parameter names in the function header, from left to right for positional arguments.',
      'The function’s return lets a caller reuse the calculation. Here a caller stores the net weight and adds it to another net weight. The function’s input and output contract tells the caller which values to send and what it can do with the result.'
    ],
    example: { code: `def net_weight(gross, container):
    return gross - container

first = net_weight(13, 4)
second = net_weight(11, 2)
print(first, second, first + second)`, output: '9 9 18',
      trace: ['The first call binds gross to 13 and container to 4, then returns 9.', 'The second call binds its own 11 and 2, also returning 9.', 'The caller reads both stored values and adds them.'] },
    boundary: 'Swap the arguments in the first call and it calculates 4 − 13. Replace return with print and the function can display 9 while the caller receives None.',
    use: 'Choose a returned value when other code needs to store it, test it, or use it in a calculation. Put display code at the point where a person needs to see it.',
    prediction: { question: 'Keep the first call unchanged but change the second container to 5. What prints?', answer: '9 6 15. The second call computes its own difference from 11 and 5.' },
    depth: { title: 'An interface lets callers ignore details', text: 'The caller can use the net-weight contract even if you rewrite its body. This separation is useful in larger programs because a call can stay the same while you improve or test the implementation.', sources: ['think-functions'] },
    takeaways: ['Arguments supply values to parameters at each call.', 'Returning a value and displaying it serve different callers.'],
    practice: ['functions-repair-return', 'functions-inches'], sources: ['python-functions', 'think-functions'], related: ['guards-and-contracts'],
    topics: [
      { id: 'print-return-or-mutate', title: 'Check what a call prints, returns, and changes', aliases: ['side effect', 'mutating an argument', 'print vs return'],
        paragraphs: [
          'A reading log starts with one entry, 6. Calling show_count prints displayed: 1 to the screen. Inspect the next line: the caller stored None, because the function ran off the end without returning a value. Calling count_entries supplies the 1 as a value you can pass on or test.',
          'Finally add_entry appends to the list shared by the caller and the function. The stored result is still None, but the caller now sees two entries. Define the interface before writing the body. If a helper should only calculate, test its return and check that the input remains as it was.'
        ],
        comparison: { code: `def show_count(entries):
    print("displayed:", len(entries))

def count_entries(entries):
    return len(entries)

def add_entry(entries):
    entries.append(12)

log = [6]
shown = show_count(log)
print("received:", shown, count_entries(log))
added = add_entry(log)
print("changed:", added, log)`, output: 'displayed: 1\nreceived: None 1\nchanged: None [6, 12]' }
      }
    ]
  },
  {
    id: 'guards-and-contracts', chapter: 'functions', blocks: ['functions-guard'],
    title: 'Give exceptional inputs a clear result', terms: ['guard', 'contract', 'return-value'],
    reading: [
      'A percent-full calculation needs a container with positive capacity. If the chosen container has zero capacity, there is no percentage to report. The example’s contract accepts nonnegative amounts and capacities and returns None for a zero capacity.',
      'Check the special case before the ordinary calculation. This early test is a guard. A return inside it ends the call immediately, so later lines never divide by zero. A valid empty container with positive capacity still returns a usable 0.0 percent.'
    ],
    example: { code: `def percent_full(amount, capacity):
    if capacity == 0:
        return None
    return 100 * amount / capacity

print(percent_full(6, 24))
print(percent_full(0, 24))
print(percent_full(0, 0))`, output: '25.0\n0.0\nNone',
      trace: ['Positive capacity bypasses the guard and produces a percentage.', 'Amount 0 is a normal numerator when capacity is 24.', 'Capacity 0 reaches return None before the division.'] },
    boundary: 'Check the divisor itself. A guard on amount would confuse a valid zero percentage with a missing result and would not protect every zero-capacity call.',
    use: 'Use guards to handle cases where ordinary assumptions fail. Choose a clear result and document it so the caller can distinguish failure to calculate from a legitimate zero.',
    prediction: { question: 'The caller asks percent_full(24, 24). Does the guard run and what is returned?', answer: 'The condition is false because capacity is 24. The result is 100.0.' },
    takeaways: ['Guard the input that would make the calculation invalid.', 'Say what each return value means in the contract.'],
    practice: ['functions-rental', 'functions-quota'], sources: ['python-functions'], related: ['arguments-and-results', 'test-for-a-bug'],
    topics: [
      { id: 'callers-can-distinguish-zero', title: 'Let callers distinguish zero from a missing result', aliases: ['None vs zero', 'early return'],
        paragraphs: [
          'Say a route calculator returns the number of stops between two known points, or None when a point is unknown. The same starting and ending point can legitimately give 0. At the call site, if not result would take the same path for 0 and None. Test result is None to distinguish those outcomes.',
          'When debugging an unexpected None, trace the exact path to see whether it hit an explicit guard or ran off the end. Write a normal case, the legitimate zero case, and one case that should trigger the guard. A single ordinary example only tests one path.'
        ] }
    ]
  },
  {
    id: 'positions-and-aliases', chapter: 'lists', blocks: ['lists-index', 'lists-shared-state'],
    title: 'Trace list positions and shared changes', terms: ['index', 'mutation', 'alias', 'shallow-copy'],
    reading: [
      'A list has items in order. Index 0 reads the first item, and index -1 reads the last item in a nonempty list. Assigning to an index changes the item stored there while the list keeps its identity.',
      'Two names can refer to one list. Assigning mirror = shelf creates another name for the same list, an alias. Later both names see a replacement of the first item. A copy creates a separate outer list, so replacing one of its positions does not replace that position in the original.'
    ],
    example: { code: `shelf = ["Pear", "Fig", "Plum"]
mirror = shelf
snapshot = shelf.copy()
mirror[0] = "Lime"
print(shelf[0], shelf[-1])
print(snapshot[0])`, output: 'Lime Plum\nPear',
      trace: ['shelf and mirror refer to the same ordered collection.', 'snapshot starts with the same items in a different outer list.', 'Assigning through mirror changes shelf[0]. The snapshot still starts with Pear.'] },
    boundary: 'An empty list has no first or last item. A shallow copy also shares any nested mutable objects inside the list. Changing an inner list can therefore show up through both outer lists.',
    use: 'Use index assignment for an intended update to a collection. Copy first when downstream code needs to preserve the old arrangement.',
    prediction: { question: 'Change mirror[0] = "Lime" to snapshot[0] = "Lime". What prints?', answer: 'Pear Plum, then Lime. The update now targets the separate outer list.' },
    depth: { title: 'An array gives positions a predictable address', text: 'Picture numbered compartments containing references to items. A position can be found directly from its number, and space can occasionally be reserved for more compartments. This is a simplified array-backed model for CPython lists, useful for reasoning about direct indexing and why middle insertions can move later references. It leaves out allocator details and growth rules.', sources: ['ods-arrays'] },
    takeaways: ['Check that a position exists before reading it.', 'A second name for a list still shares its mutations.'],
    practice: ['lists-endpoints', 'lists-trace-append'], sources: ['python-lists', 'helsinki-references'], related: ['collect-and-stop'],
    topics: [
      { id: 'rebind-mutate-or-copy', title: 'Distinguish rebinding from shallow and shared mutation', aliases: ['aliasing', 'nested lists', 'copy vs assignment'],
        paragraphs: [
          'A seat plan contains a list for each row. Start with two names for the plan and a shallow copy. Replace a row through the shared name and the original sees that new row. The copy still points to the previous row at that position because its outer slots are separate.',
          'Now append to a row that both plans still share. The inner row grows in both views. Finally rebind the shared name to an empty list. The old plan and copy stay put. If you will edit individual rows and require an untouched snapshot, copy each row as well as the outer list in this two-level structure.'
        ],
        comparison: { code: `plan = [["aisle"], ["window"]]
shared = plan
draft = plan.copy()
shared[0] = ["middle"]
print(plan[0], draft[0])
draft[1].append("reserved")
print(plan[1], draft[1])
shared = []
print(len(shared), len(plan), len(draft))`, output: "['middle'] ['aisle']\n['window', 'reserved'] ['window', 'reserved']\n0 2 2" },
        trace: { caption: 'Which object changed?', columns: ['Action', 'Object affected', 'Who sees it'], rows: [
          ['Replace row 0', 'Original outer list', 'plan and shared'], ['Append to row 1', 'Shared inner row', 'plan, shared, and draft'],
          ['Assign shared = []', 'The name shared', 'Only that name points elsewhere']
        ] }
      }
    ]
  },
  {
    id: 'collect-and-stop', chapter: 'lists', blocks: ['lists-build', 'lists-empty'],
    title: 'Collect matches and know when to stop', terms: ['filter', 'sentinel', 'iteration'],
    reading: [
      'Start with an empty output list when you want to keep only some visits. Each time a value passes the condition, append it. This gives each qualifying visit one place in the result and preserves its order, even when the same value occurs twice.',
      'A scan may contain a special value that means the data ends. Here None is a sentinel. It is a control signal rather than a reading. Test it before comparing the reading with a number and break to leave the loop. Merely skipping a small value lets later readings still qualify.'
    ],
    example: { code: `kept = []
for value in [6, 1, 6, None, 8]:
    if value is None:
        break
    if value >= 5:
        kept.append(value)
print(kept)`, output: '[6, 6]',
      trace: ['6 passes the cutoff and is appended.', '1 is skipped, then the second 6 is appended after the first.', 'None ends the loop. The value 8 is never visited.'] },
    boundary: 'If you skip the sentinel instead of breaking, later values still enter the scan. If you compare None with 5 before recognizing it, Python raises a type error.',
    use: 'Build a new list when the original input still matters. Use a stopping value only when the input format says later entries belong outside the scan.',
    prediction: { question: 'If None moves to the very first position, what is printed?', answer: 'An empty list. The first visit ends the loop before anything can be appended.' },
    takeaways: ['A rejected value and a stopping value do different jobs.', 'Appending during a scan retains the order of qualifying visits.'],
    practice: ['lists-lengths', 'lists-playlist'], sources: ['python-lists', 'python-for'], related: ['positions-and-aliases', 'running-state'],
    topics: [
      { id: 'read-source-write-result', title: 'Read from one list and build the result in another', aliases: ['skip items while removing', 'filter without mutation'],
        paragraphs: [
          'Imagine deleting short entries as you visit a list of readings. If two short entries stand next to each other, removing the first shifts the second into the position you just visited. The iterator continues forward, so the shifted entry can escape inspection.',
          'Keep the input stable and append qualifying entries to a new list. Each source position gets one decision, and a rejected value leaves the output as it was. Try two adjacent rejections and a later acceptance when debugging an in-place filter. If other callers share the original list and need to see the change, replace its contents only after the scan.'
        ] }
    ]
  },
  {
    id: 'read-the-first-error', chapter: 'debugging', blocks: ['debugging-errors'],
    title: 'Find the first operation that failed', terms: ['exception', 'index'],
    reading: [
      'Start with what Python reports. If an expression fails, look at the values reaching the operation. In this example the shelf contains three markers, so its valid nonnegative indexes are 0, 1, and 2. Index 3 fails before print receives an item.',
      'An exception is a signal that an operation could not continue normally. Python skips the rest of the interrupted part. The try and except below are only there to label the deliberate failure and let you see that the program continues after the handler.'
    ],
    example: { code: `markers = ["red", "blue", "white"]
position = 3
try:
    print(markers[position])
    print("marker read")
except IndexError:
    print("outside shelf:", position)
print("check finished")`, output: 'outside shelf: 3\ncheck finished',
      trace: ['Python evaluates the list access before calling print.', 'Index 3 is outside the list, so marker read is skipped.', 'The IndexError handler prints where the bad position was used. Then the unindented line runs.'] },
    boundary: 'The line where the error appears may not be the line that produced the bad position. Trace backward to where the position was calculated.',
    use: 'For an exception in your own program, reproduce it with a small input and explain the values on the failing line before editing the code.',
    prediction: { question: 'Change position to 2. Which lines print now?', answer: 'white, marker read, and check finished. The lookup succeeds and the exception handler is skipped.' },
    takeaways: ['Inspect the first failing operation and its operands.', 'A line after an exception in the same path may never run.'],
    practice: ['debugging-first-error', 'debugging-last-book'], sources: ['python-errors'], related: ['trace-and-reproduce'],
    topics: [
      { id: 'trace-a-value-back-to-its-source', title: 'Follow the operand back to its source', aliases: ['traceback', 'TypeError', 'ValueError', 'parse input'],
        paragraphs: [
          'A file field contains the text "12". Adding 3 to that text raises TypeError. The failed calculation reveals the types that reached it. Decide where the contract changes from external text to arithmetic. Parsing at that boundary lets later calculations work with a number.',
          'Now try a blank field. It cannot be parsed as an integer, so the deliberate handler reports it separately from the valid number. In a real program, check what the contract says a blank means before defaulting to zero. Catching every exception would hide programming errors along with bad data.'
        ],
        comparison: { code: `field = "12"
try:
    print(field + 3)
except TypeError:
    print("addition received text")

for field in ["12", "   "]:
    try:
        number = int(field)
    except ValueError:
        print("field has no integer")
    else:
        print("adjusted:", number + 3)`, output: 'addition received text\nadjusted: 15\nfield has no integer' }
      }
    ]
  },
  {
    id: 'trace-and-reproduce', chapter: 'debugging', blocks: ['debugging-trace', 'debugging-cases'],
    title: 'Find where the observed state diverges', terms: ['trace', 'test-case', 'accumulator'],
    reading: [
      'Suppose you need the total of measured steps that are strictly positive. The broken loop produces a number and raises no exception. Write down the intended total after each visit, then compare it with the program’s trace. Look for the first difference.',
      'The first accepted reading can make a replacement look like an addition because the total starts at zero. Put a rejected reading between two accepted ones. That sequence shows whether the loop carries the earlier state forward.'
    ],
    example: { code: `total = 0
for steps in [4, -2, 7]:
    if steps > 0:
        total = steps
    print(steps, total)`, output: '4 4\n-2 4\n7 7',
      trace: ['After the first visit, expected and observed are both 4.', 'The rejected -2 leaves 4 unchanged in both traces.', 'The next positive visit should give 11. Assignment replaces 4 with 7 instead.'] },
    boundary: 'One positive visit cannot expose this repair. After changing the update, rerun a sequence with two positives and also an empty or all-rejected input.',
    use: 'For a program that runs but produces a surprising result, place a small print near the first suspected state change. Remove the extra output after you have checked the repair.',
    prediction: { question: 'Change total = steps to total += steps. What prints on the final visit?', answer: '7 11. The update adds 7 to the 4 that survived the rejected visit.' },
    takeaways: ['Compare expected and observed state, rather than guessing from the last line.', 'Use a test case that distinguishes the old and repaired behavior.'],
    practice: ['debugging-balance', 'debugging-warehouse'], sources: ['python-errors', 'think-iteration'], related: ['read-the-first-error', 'test-for-a-bug'],
    topics: [
      { id: 'shrink-a-failing-input', title: 'Shrink a failing input without removing the clue', aliases: ['minimal reproduction', 'boundary debugging'],
        paragraphs: [
          'Suppose a counter should include bins holding exactly 5 screws. A long input gives one too few. Make a smaller input that still fails. With [4, 5, 6], write the expected count after each item: 0, 1, 2. A trace of 0, 0, 1 first differs at 5, which points to the test at the boundary.',
          'If [5] still fails it is enough to reproduce this comparison bug. A bug involving carried state may need at least two items. Delete a value and rerun before deciding whether it is irrelevant, then keep the smallest failing case and one already-working case to check the repair.'
        ] }
    ],
    depth: { title: 'A regression test keeps a repaired behavior visible', text: 'Once you can express the small input and its correct result, save the pair as a test. It presents the rule in a form that another edit can run. Keep the expectation based on the specification so a later change to the implementation cannot also redefine success.' }
  }
]

export const programsChapters = [
  { id: 'functions', summary: 'Follow arguments into a call, then distinguish returned values, visible output, and changes to shared inputs.',
    synthesis: 'Write down what goes into the call, what comes back, and what changes. Use a guard only for the exceptional case and test the path that produces a legitimate zero.',
    transfer: { question: 'A helper should return the next appointment without removing it. It prints the appointment and then removes it from the schedule. What two observations expose the mismatch?',
      answer: 'Store the call’s result and compare it with the expected appointment: printing alone gives None. Compare the schedule before and after: removal changed the input. Both observations check independent parts of the contract.' },
    related: ['positions-and-aliases', 'compose-small-functions']
  },
  { id: 'lists', summary: 'See which references share a list, then build a sequence with the right order and stopping rule.',
    synthesis: 'Decide which object a change should reach. During a scan, decide which values contribute, which to skip, and which end the scan. Test order and repeat visits explicitly.',
    transfer: { question: 'Two versions of a playlist collection share the same inner lists of tracks. You copied the outer list and want to add a bonus track to the first playlist in the copy only. Which part still needs copying?',
      answer: 'Copy that inner list and store the copy at its existing position in the new outer list, then append. The original and the new outer slots now point to separate first playlists. Rebinding a local name for the row would not change either outer slot.' },
    related: ['arguments-and-results', 'filter-project-group']
  },
  { id: 'debugging', summary: 'Locate an operation that failed, then reduce a wrong result to a trace you can explain.',
    synthesis: 'Start from an observed failure, trace to the first mismatch, and choose test inputs that keep the clue visible. Compare the repaired behavior with the intended rule.',
    transfer: { question: 'A shelf counter should include labels of length at least 4. It produces the right result for two long labels but returns zero for ["gate"]. Where should you trace first?',
      answer: 'Trace the condition with the length 4. If it rejects gate, the comparison is suspect before the counter update even runs. Check a three-letter label and a five-letter label as neighbors to protect the intended boundary.' },
    related: ['thresholds-and-branches', 'test-for-a-bug']
  }
]
