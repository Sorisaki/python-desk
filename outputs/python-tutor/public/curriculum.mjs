import { skills } from './bank.mjs'
import { makeCourse } from './course.mjs'
export { contentKey, lessonLink, quizLink } from './course.mjs'

const version = 1
const tagged = (id, fields) => ({ id, version, ...fields })
const jq = (id, objective, kind, prompt, explanation, extra) => tagged(id, { objective, kind, prompt, explanation, ...extra })
const choice = (id, objective, prompt, options, correct, explanation, extra = {}) =>
  jq(id, objective, 'choice', prompt, explanation, { options, correct, ...extra })
const predict = (id, objective, prompt, snippet, output, explanation, mistakes = {}) =>
  jq(id, objective, 'short', prompt, explanation, { snippet, solution: String(output), accepted: [String(output).toLowerCase()], observed: String(output), mistakes })
const explain = (id, objective, prompt, explanation) =>
  jq(id, objective, 'explain', prompt, explanation, {})
const coding = (id, objective, prompt, starter, tests, solution, explanation) =>
  jq(id, objective, 'code', prompt, explanation, { starter, tests, solution })
const printed = (want, label, bindings) => ({ want: String(want), label, category: 'output', bindings })
const called = (fn, args, want, label) => ({ fn, args, want, label, category: 'return' })
const block = (id, objective, prose, code, output, checkpoint) =>
  tagged(id, { objective, prose, example: { code, output }, checkpoint })
const chapter = (id, practice, blocks, items) => tagged(id, {
  title: skills.find(skill => skill.id === id).title, practice, blocks,
  quiz: tagged(id + '-quiz', { items, title: skills.find(skill => skill.id === id).title + ' quiz', chapter: id })
})
const unit = (id, title, members, items) => tagged(id, {
  title, members, quiz: items ? tagged(id + '-quiz', { title: title + ' quiz', items, unit: id }) : null
})

export const chapters = [
  chapter('expressions', 'expressions-notebooks', [
    block('expressions-values', 'Predict how Python evaluates expressions with names', [
      'A variable is a name bound to a value. Python evaluates the right side of an assignment, then binds that result to the name on the left. Use a name in a later line to read its current value.',
      'Read this program in order. First Python stores 8 in base and 3 in extra. It then adds those values, stores 11 in total, and prints 11.'
    ], 'base = 8\nextra = 3\ntotal = base + extra\nprint(total)', '11',
    predict('cp-expr-bind', 'expressions-values', 'Predict the one number printed.', 'bikes = 4\nspares = 2\nprint(bikes + spares)', 6,
      'Python reads the two values through their names and adds them before print receives the result.', { 42: 'Both names hold integers. Integer addition combines their values.' })),
    block('expressions-order', 'Group calculations to apply operations in the intended order', [
      'Python does multiplication before addition. Parentheses tell Python to evaluate the part inside first. Use them when the real-world calculation needs a different order.',
      'In this example, each set contains an item from each pile. Combine the two pile counts for one set, then multiply the combined count by the number of sets.'
    ], 'small = 2\nlarge = 3\nsets = 4\nprint((small + large) * sets)', '20',
    explain('cp-expr-group', 'expressions-order', 'In your own words, explain why (small + large) needs parentheses. What would Python multiply first without them?',
      'With parentheses, Python adds 2 and 3 and multiplies 5 by 4. Without them, Python multiplies 3 by 4 first and only then adds 2, giving 14.')),
    block('expressions-update', 'Trace updates that use a variable’s previous value', [
      'An assignment such as points = points + 3 first reads the old value of points. Once the addition is done, the assignment replaces that old value with the result.',
      'Keep a short table as you read. Write a new row whenever a line assigns to the name. The program below prints the value from your last row.'
    ], 'points = 5\npoints = points + 3\npoints = points * 2\nprint(points)', '16',
    coding('cp-expr-update', 'expressions-update', 'Fill in the missing line so Python subtracts sent from the current balance and prints what remains.',
      'balance = 18\nsent = 5\n# Update balance here.\nprint(balance)',
      [printed(13, 'Sample balance'), printed(6, 'Different starting values', { balance: 10, sent: 4 })],
      'balance = 18\nsent = 5\nbalance = balance - sent\nprint(balance)',
      'Read the current balance, subtract sent, then store the result back in balance. Try tracing the value before and after the assignment.'))
  ], [
    predict('q-expr-seats', 'expressions-values', 'Predict the one number printed.', 'row = 6\nextra = row * 2\nprint(extra + row)', 18,
      'The multiplication stores 12 in extra. Print adds that value to row, which still holds 6.'),
    choice('q-expr-mix', 'expressions-order', 'A mix starts with 4 parts blue and 2 parts white. You need three identical batches. Which expression computes the total parts?',
      ['4 + 2 * 3', '(4 + 2) * 3', '4 * (2 + 3)'], 1,
      'Combine the quantities for one batch first. The multiplier applies to that whole sum.',
      { mistakes: { 0: 'That expression triples only the white portion.', 2: 'The 3 describes the number of whole batches.' } }),
    predict('q-expr-battery', 'expressions-update', 'Predict the final number printed.',
      'charge = 9\nreading = charge\ncharge = charge - 2\nprint(reading + charge)', 16,
      'reading keeps 9. The reassignment changes charge to 7, so the two names now contribute different values.',
      { 14: 'Updating charge does not update reading. It still holds 9.' }),
    choice('q-expr-update-order', 'expressions-update', 'A program reaches stock = stock - 3 with stock holding 10. Which sequence describes the assignment?',
      ['Store 3, then subtract it from 10.', 'Calculate 10 - 3, then bind stock to 7.', 'Bind stock to 7 before evaluating the right side.'], 1,
      'Python reads the old stock and computes the whole right side before assigning the result.'),
    coding('q-expr-conserve', 'expressions-values', 'A reading starts at loaded. Add gained and subtract drained. Use all three names in a calculation and print the resulting number.',
      'loaded = 12\ngained = 5\ndrained = 4\n# Write your calculation.\n',
      [printed(13, 'Sample reading'), printed(5, 'Different readings', { loaded: 4, gained: 8, drained: 7 }),
        printed(0, 'Reading reaches zero', { loaded: 2, gained: 0, drained: 2 })],
      'loaded = 12\ngained = 5\ndrained = 4\nprint(loaded + gained - drained)',
      'Read the three stored values. Gain increases the reading, while drain decreases it.')
  ]),
  chapter('conditionals', 'conditionals-locker', [
    block('conditionals-boundary', 'Choose a comparison that handles the exact boundary', [
      'A comparison evaluates to True or False. Use < and > for strict limits, <= and >= to include the limit, and == to ask whether two values are equal. A single = assigns a value.',
      'The indented lines under if run when its comparison is true. The else branch is for everything left over. At exactly 12, the example prints reserve.'
    ], 'stock = 12\nif stock <= 12:\n    print("reserve")\nelse:\n    print("available")', 'reserve',
    predict('cp-cond-boundary', 'conditionals-boundary', 'Type the word printed by this program.',
      'load = 9\nif load > 9:\n    print("heavy")\nelse:\n    print("normal")', 'normal',
      'Greater than is strict. A value equal to the limit reaches else.', { heavy: 'A load of 9 is equal to 9. The > comparison excludes equality.' })),
    block('conditionals-branches', 'Trace which branch runs in an if/elif/else chain', [
      'Python tries the tests of an if/elif/else chain from top to bottom. It runs the first matching branch and skips the rest of the chain.',
      'A broad condition placed first can catch values meant for a narrower one. Look at the ranges in the example and identify which one is tested first.'
    ], 'wait = 21\nif wait >= 30:\n    print("long")\nelif wait >= 15:\n    print("medium")\nelse:\n    print("short")', 'medium',
    explain('cp-cond-order', 'conditionals-branches', 'Why does the >= 30 test come before >= 15? Explain what would happen to a wait of 35 if the tests were swapped.',
      'A wait of 35 satisfies both tests. With >= 15 first, Python would print medium and skip the long branch. The narrower range goes first.')),
    block('conditionals-logic', 'Combine conditions with and, or, and not', [
      'Use and when both requirements must hold. Use or when either one is enough, including when both are true. Use not to reverse a boolean value.',
      'Use parentheses to show which choices belong together. In the example, the access rule requires the room to be open as well as at least one way to authenticate.'
    ], 'open_room = True\nhas_card = False\nwith_host = True\nif open_room and (has_card or with_host):\n    print("enter")\nelse:\n    print("wait")', 'enter',
    coding('cp-cond-logic', 'conditionals-logic', 'Complete the rule. Print send if the form is signed and either verified or approved by a manager. Print hold otherwise.',
      'signed = True\nverified = False\nmanager = True\n# Add an if/else here.\n',
      [printed('send', 'Signed and approved'),
        printed('hold', 'Unsigned and approved', { signed: false, verified: true, manager: true }),
        printed('hold', 'Signed without either approval', { signed: true, verified: false, manager: false })],
      'signed = True\nverified = False\nmanager = True\nif signed and (verified or manager):\n    print("send")\nelse:\n    print("hold")',
      'Signing is mandatory, so it goes outside the parentheses. The two ways to approve are alternatives.'))
  ], [
    choice('q-cond-meter', 'conditionals-boundary', 'A meter raises an alert strictly below 0. Which test includes a negative reading and excludes 0?',
      ['reading <= 0', 'reading == 0', 'reading < 0'], 2,
      'A strict less-than comparison excludes a reading of exactly zero.',
      { mistakes: { 0: 'The <= operator includes 0, so it would raise an extra alert.' } }),
    predict('q-cond-roster', 'conditionals-branches', 'Type the one word printed.',
      'people = 12\nif people >= 10:\n    print("group")\nelif people >= 12:\n    print("full")\nelse:\n    print("small")', 'group',
      'The >= 10 branch matches first. Python skips the later branch even though its comparison would also be true.',
      { full: 'The chain stops at the first true comparison.' }),
    choice('q-cond-backup', 'conditionals-logic', 'A backup can run if the device is plugged in and the battery is not low. Which expression describes that rule?',
      ['plugged_in and not low', 'plugged_in or not low', 'not plugged_in and low'], 0,
      'Plugged in is mandatory, and not low reverses the battery warning.'),
    coding('q-cond-rehearsal', 'conditionals-branches', 'Use seats to print one room label. Print full at 20 seats or more, busy at 10 through 19, and quiet below 10.',
      'seats = 20\n# Write the room label logic.\n',
      [printed('full', 'Lower edge of full'), printed('busy', 'Lower edge of busy', { seats: 10 }),
        printed('quiet', 'Below busy', { seats: 9 }), printed('full', 'Above full', { seats: 28 })],
      'seats = 20\nif seats >= 20:\n    print("full")\nelif seats >= 10:\n    print("busy")\nelse:\n    print("quiet")',
      'Check full before the broader busy comparison. The else handles everything below 10.'),
    choice('q-cond-open', 'conditionals-logic', 'A kiosk opens when a worker is present and either the weekday flag or an event flag is true. What must always be true when it opens?',
      ['Both flags.', 'The worker is present.', 'The weekday flag.'], 1,
      'Worker presence is required in every allowed case. Either flag can satisfy the other part.')
  ]),
  chapter('loops', 'loops-boxes', [
    block('loops-range', 'Trace the values visited by range', [
      'A for loop runs its indented body once for every value it receives. With range(start, stop, step), Python begins at start and moves by step. It excludes stop. The default step is one. A negative step counts downward.',
      'This program prints a value on every pass. Read the first argument, step forward by two, and stop before the exclusive end.'
    ], 'for shelf in range(2, 8, 2):\n    print(shelf)', '2\n4\n6',
    predict('cp-loop-stop', 'loops-range', 'Type the final number printed. Start by tracing the values that n takes.',
      'last = 0\nfor n in range(3, 12, 3):\n    last = n\nprint(last)', 9,
      'The loop visits 3, 6, and 9. The stop value 12 is excluded, and print runs once after the loop.',
      { 12: 'The range never visits its stop value.' })),
    block('loops-total', 'Trace a running total across loop iterations', [
      'A running total holds what you have collected so far. Initialize it once before the loop. During the loop, read the previous total, combine it with the current value, and store the new total.',
      'The three visits here contribute 3, 6, and 9. Trace total after each pass. An empty range makes zero passes, so the starting value survives.'
    ], 'total = 0\nfor crate in range(1, 4):\n    total += 3 * crate\nprint(total)', '18',
    explain('cp-loop-total', 'loops-total', 'Why is total = 0 outside the loop? Explain what the final printed value would be if you moved it just above total += 3 * crate inside the loop.',
      'Initialization outside the loop preserves earlier additions. Inside the loop it would reset every time, leaving only the last contribution, 9.')),
    block('loops-filter', 'Update a count or total only on qualifying iterations', [
      'A loop chooses what values to visit. A nested if chooses what happens for each value. A count increases by one for each match, while a total adds the amount you want to measure.',
      'The % operator gives the remainder after division. A remainder of zero when dividing by two identifies an even number. Here only even values contribute to the count.'
    ], 'count = 0\nfor n in range(1, 7):\n    if n % 2 == 0:\n        count += 1\nprint(count)', '3',
    coding('cp-loop-filter', 'loops-filter', 'Finish this loop so it counts even numbers from start through, but excluding, stop. Print just the count.',
      'start = 1\nstop = 8\ncount = 0\nfor n in range(start, stop):\n    # Count the matching values.\n    pass\nprint(count)',
      [printed(3, 'Mixed even and odd values'), printed(0, 'Empty range', { start: 8, stop: 4 }),
        printed(1, 'First value qualifies', { start: 2, stop: 3 })],
      'start = 1\nstop = 8\ncount = 0\nfor n in range(start, stop):\n    if n % 2 == 0:\n        count += 1\nprint(count)',
      'Test each current number for a zero remainder. Only a match should increase count.'))
  ], [
    predict('q-loops-cursor', 'loops-range', 'Predict the final number.',
      'where = 0\nfor step in range(7, 1, -2):\n    where = step\nprint(where)', 3,
      'The loop visits 7, 5, and 3. It stops before 1.'),
    predict('q-loops-deductions', 'loops-total', 'Predict the final number.',
      'left = 15\nfor fee in range(2, 5):\n    left -= fee\nprint(left)', 6,
      'Subtract 2, then 3, then 4 from the running value. The loop does not visit 5.'),
    choice('q-loops-empty', 'loops-total', 'A program prints total after a loop. The loop may have zero iterations. Where should total receive its starting value?',
      ['In the first iteration.', 'Once before the loop.', 'Once after the loop, just before printing.'], 1,
      'Initializing before the loop gives the empty case a value and preserves the additions when the loop does run.'),
    coding('q-loops-inspection', 'loops-filter', 'In the range from first to just before end, add the labels divisible by 3. Print their sum, or 0 if none qualify.',
      'first = 2\nend = 10\n# Write your loop.\n',
      [printed(18, 'Three qualifying labels'), printed(0, 'No visits', { first: 4, end: 4 }),
        printed(3, 'One qualifying label', { first: 3, end: 4 }), printed(0, 'Exclusive upper bound', { first: 4, end: 6 })],
      'first = 2\nend = 10\ntotal = 0\nfor label in range(first, end):\n    if label % 3 == 0:\n        total += label\nprint(total)',
      'Start with a zero total and add the label itself when its remainder is zero. Counting matches would answer a different question.'),
    choice('q-loops-interval', 'loops-range', 'Which range visits exactly 1, 4, and 7?',
      ['range(1, 7, 3)', 'range(1, 9, 3)', 'range(0, 9, 3)'], 1,
      'Start at 1, step by 3, and choose a stop beyond 7 but no higher than the next value, 10.')
  ]),
  chapter('functions', 'functions-boxes', [
    block('functions-inputs', 'Trace how arguments bind to parameters', [
      'A function gives a small operation a name. The names in def are parameters. A call supplies arguments, which Python binds to those parameters for this one execution.',
      'Read the call by pairing values left to right. Here packs takes 3 and per_pack takes 4. Python runs the indented body when the call happens.'
    ], 'def count_items(packs, per_pack):\n    return packs * per_pack\n\nprint(count_items(3, 4))', '12',
    predict('cp-fn-bind', 'functions-inputs', 'Type the one number printed.',
      'def remaining(start, used):\n    return start - used\n\nprint(remaining(11, 3))', 8,
      'The first argument, 11, binds to start. The second, 3, binds to used. Subtraction keeps that order.')),
    block('functions-return', 'Distinguish a returned value from printed output', [
      'Return sends a value to the place that called the function. The caller can store that value, calculate with it, or pass it to another call.',
      'Print displays text. A function that reaches its end without returning a value gives the caller None. In this code, the inner call must return a number before the outer call can use it.'
    ], 'def add_fee(amount):\n    return amount + 2\n\nsubtotal = add_fee(7)\nprint(add_fee(subtotal))', '11',
    explain('cp-fn-return', 'functions-return', 'Explain why replacing return with print would break the second call even though numbers would appear on screen.',
      'Printing displays 9 during the first call but returns None to subtotal. The next call would attempt to add 2 to None. Return gives the caller the actual value.')),
    block('functions-guard', 'Return the right value on normal and edge-case paths', [
      'A return ends the current call immediately. Handle exceptional cases early, then write the normal return underneath. Think about the value the caller gets on each possible path.',
      'Trace this function for a negative number, zero, and a positive number. The guard handles negatives; every other input reaches the second return.'
    ], 'def billable(minutes):\n    if minutes < 0:\n        return 0\n    return minutes\n\nprint(billable(-2))', '0',
    coding('cp-fn-guard', 'functions-guard', 'Finish remaining(total, used). Return the difference, with a minimum of zero if used is greater than total.',
      'def remaining(total, used):\n    # Return the remaining amount.\n    pass',
      [called('remaining', [8, 3], 5, 'Positive remainder'), called('remaining', [8, 8], 0, 'Exactly used up'),
        called('remaining', [5, 8], 0, 'Used more than available')],
      'def remaining(total, used):\n    if used > total:\n        return 0\n    return total - used',
      'Return zero for an overuse case, then return the difference for every remaining case.'))
  ], [
    predict('q-fn-difference', 'functions-inputs', 'Predict the number printed.',
      'def change(old, new):\n    return new - old\n\nold = 3\nnew = 8\nprint(change(new, old))', -5,
      'The call sends 8 first and 3 second, even though the caller names them new and old. The function subtracts 8 from 3.'),
    choice('q-fn-store', 'functions-return', 'A caller needs to add two results from fee(8). The current function only prints its calculation. Which change lets the caller add the results?',
      ['Change the text printed by the function.', 'Return the computed number from each call.', 'Print the number twice.'], 1,
      'An expression in the caller uses the value returned by the call. Printed text goes to the output area.'),
    predict('q-fn-early', 'functions-guard', 'Predict the one number printed.',
      'def adjust(n):\n    if n < 3:\n        return 10\n    return n + 1\n\nprint(adjust(2))', 10,
      'The first return ends this call, so n + 1 in the final line is bypassed.'),
    coding('q-fn-pass', 'functions-guard', 'Write reading_credit(pages, cap). Return pages when it is within the cap and the cap when pages exceeds it.',
      'def reading_credit(pages, cap):\n    pass',
      [called('reading_credit', [5, 9], 5, 'Below cap'), called('reading_credit', [9, 9], 9, 'At cap'),
        called('reading_credit', [15, 9], 9, 'Above cap'), called('reading_credit', [8, 0], 0, 'Zero cap')],
      'def reading_credit(pages, cap):\n    if pages > cap:\n        return cap\n    return pages',
      'The return value must be the smaller of the two arguments, including when they are equal.'),
    predict('q-fn-compose', 'functions-return', 'Predict the number printed by the two calls.',
      'def twice(n):\n    return n * 2\n\nprint(twice(twice(3) + 1))', 14,
      'The inner call returns 6. Add 1 before passing 7 to the outer call, which returns 14.')
  ]),
  chapter('lists', 'lists-lengths', [
    block('lists-index', 'Read and update list items by position', [
      'A list stores items in order. Index 0 is the first item and index -1 is the last. len reports how many items are present. For a list of length three, its nonnegative indexes are 0, 1, and 2.',
      'An assignment to an index replaces that item. Calling append adds a new item at the end. Follow the positions through one replacement and one append.'
    ], 'ports = [8, 5, 3]\nports[1] = 9\nports.append(2)\nprint(ports)', '[8, 9, 3, 2]',
    predict('cp-lists-index', 'lists-index', 'Type the number printed.',
      'readings = [6, 4, 9]\nreadings[-1] = readings[0]\nprint(readings[1] + readings[-1])', 10,
      'The assignment stores the first item, 6, in the last position. Position 1 still holds 4.')),
    block('lists-shared-state', 'Trace a shared list through mutation, copying, and rebinding', [
      'In view = original, Python binds view to the same list as original. The two names are aliases. Assigning to view[0] or calling view.append changes that one list. Assigning a new list to view changes where that name leads. The original name still leads to its previous list.',
      'Use copy() to create separate outer positions. Each new position initially refers to the same item as its old position. If an item is itself a list, changing that inner list is visible through both outer lists. Repeating [[]] with * 2 also reuses one inner list. To keep independent editable rows of numbers or strings, create a separate list for each row.',
      'For each line in the example, record the list each name refers to. Then mark which list, if any, changes. Predict both printed lines before running.'
    ], 'schedule = [4, 8]\nview = schedule\ndraft = schedule.copy()\nview[0] = 6\nview = [2]\nprint(schedule, view)\nprint(draft)', '[6, 8] [2]\n[4, 8]',
    predict('cp-lists-shared-state', 'lists-shared-state', 'Type the three numbers printed, separated by spaces.',
      'labels = [3, 5]\nsaved = labels\nsaved.append(7)\nbefore = len(labels)\nlabels = [9]\nprint(before, len(labels), len(saved))', '3 1 3',
      'Appending adds a third item to the shared list. The last assignment moves labels to a new list. saved still names the list with three items.',
      { '2 1 3': 'Which object did append edit before any name was rebound?',
        '3 1 1': 'Which name is on the left of the final assignment? Follow saved back to the list it still names.',
        '3 3 3': 'The last assignment creates a one-item list. Which name now refers to it?' })),
    block('lists-build', 'Build a result list in original order using a loop', [
      'A for loop over a list receives the items themselves. Start with a separate result list and append each qualifying item as you encounter it.',
      'This pattern preserves order and repeated matches. Try tracing the result after each input. With an empty input, the loop makes no visits and returns the empty result.'
    ], 'def keep_odd(counts):\n    kept = []\n    for count in counts:\n        if count % 2 != 0:\n            kept.append(count)\n    return kept\n\nprint(keep_odd([5, 2, 5, 3]))', '[5, 5, 3]',
    explain('cp-lists-keep', 'lists-build', 'Explain why kept = [] belongs before the loop. What would happen to earlier matches if the list were rebuilt on every visit?',
      'The result is meant to collect all matches. Creating a new empty list inside the loop discards earlier matches each time. Appending to one list retains duplicates and order.')),
    block('lists-empty', 'Handle an empty list or end a scan at the first stopping item', [
      'Check for an empty list before accessing a position. In an if, an empty list is false, so if not items handles that case. A for loop over an empty list already skips its body.',
      'Break ends the loop as soon as a stopping item is found. The code after the loop then uses what the scan collected up to that point.'
    ], 'def before_zero(values):\n    count = 0\n    for value in values:\n        if value == 0:\n            break\n        count += 1\n    return count\n\nprint(before_zero([4, 2, 0, 9]))', '2',
    coding('cp-lists-empty', 'lists-empty', 'Complete first_or_zero(values). Return the first item when the list has one and 0 when it is empty.',
      'def first_or_zero(values):\n    # Handle empty lists, then read the first value.\n    pass',
      [called('first_or_zero', [[8, 6]], 8, 'Several items'), called('first_or_zero', [[]], 0, 'Empty list'),
        called('first_or_zero', [[-2]], -2, 'Single item')],
      'def first_or_zero(values):\n    if not values:\n        return 0\n    return values[0]',
      'Return from the empty branch before asking for index 0. Every nonempty list has a first item.'))
  ], [
    predict('q-lists-corner', 'lists-index', 'Type the single number printed.',
      'corners = [9, 1, 7]\ncorners.append(corners[1])\nprint(corners[-1] + len(corners))', 5,
      'Index 1 is the second item, 1. After appending it, the last item is 1 and the length is 4.'),
    choice('q-lists-repeats', 'lists-build', 'A list contains [7, 3, 7, 9]. You append each value at least 7 to a fresh list. What is the result?',
      ['[7, 9]', '[9, 7, 7]', '[7, 7, 9]'], 2,
      'Appending every match keeps both copies of 7 and keeps the visit order.'),
    predict('q-lists-scan', 'lists-empty', 'Type the number printed.',
      'count = 0\nfor reading in [5, 6, -1, 8]:\n    count += 1\n    if reading < 0:\n        break\nprint(count)', 3,
      'The increment happens before the stop test, so the count includes the negative reading. Break prevents the visit to 8.'),
    coding('q-lists-transform', 'lists-build', 'Write adjusted(values). Return a fresh list containing twice each positive number, in order. Leave out zero and negatives.',
      'def adjusted(values):\n    pass',
      [called('adjusted', [[3, 0, -1, 2, 3]], [6, 4, 6], 'Filter, double, and preserve order'),
        called('adjusted', [[]], [], 'Empty input'), called('adjusted', [[-1, 0]], [], 'No positive values')],
      'def adjusted(values):\n    result = []\n    for value in values:\n        if value > 0:\n            result.append(value * 2)\n    return result',
      'Check whether each original number qualifies, then append its transformed value.'),
    choice('q-lists-empty', 'lists-empty', 'Which check should run before reading values[-1] when the list might be empty?',
      ['len(values) == 0', 'values[0] == 0', 'values[-1] == 0'], 0,
      'A length check works even for an empty list. Either index access would already require an item.')
  ]),
  chapter('debugging', 'debugging-balance', [
    block('debugging-errors', 'Identify the first failing operation and its exception', [
      'When Python raises an exception, execution stops at the first uncaught error. An error category describes what happened. NameError often means a missing or misspelled name, IndexError means a position does not exist, and TypeError means an operation got the wrong kind of value.',
      'A useful first step is to inspect the failing line and find the values reaching it. This example deliberately looks beyond the last item. Run it and read the reported line and error.'
    ], 'labels = ["a", "b"]\nprint(labels[2])', 'IndexError',
    choice('cp-debug-error', 'debugging-errors', 'Which error happens first?',
      ['IndexError', 'NameError', 'ZeroDivisionError'], 1,
      'fees is undefined. Python stops at that lookup before it could divide by zero.',
      { snippet: 'fee = 8\nprint(fees / 0)', observedError: 'NameError', mistakes: { 2: 'The left side of the division fails first.' } })),
    block('debugging-trace', 'Find the first value that differs from the intended trace', [
      'A program can run and still produce a wrong result. Write down the expected values after each line, then compare them with the actual values on a small failing case.',
      'Here the intent is to add 2, 3, and 4. The answer should be 9. The code prints 4. Trace it until the actual total first loses a number you expected it to keep.'
    ], 'for value in range(2, 5):\n    total = 0\n    total += value\nprint(total)', '4',
    explain('cp-debug-trace', 'debugging-trace', 'Which line first erases a value the program should keep? Identify the iteration where that first matters, and explain a small repair.',
      'At the start of the second iteration, total = 0 erases the 2 already counted. Move that initialization before the loop so it happens once.')),
    block('debugging-cases', 'Test a repair on an ordinary input and the boundary that exposed the bug', [
      'Reproduce a bug with the smallest input that shows it. Make one targeted repair, then rerun the failing case and at least one ordinary case to see whether the existing behavior still works.',
      'An empty input, a value exactly at a threshold, and a match after the first item expose different mistakes. This corrected search returns False only once it finishes looking.'
    ], 'def has_zero(values):\n    for value in values:\n        if value == 0:\n            return True\n    return False\n\nprint(has_zero([8, 0]))', 'True',
    coding('cp-debug-return', 'debugging-cases', 'Repair has_negative(values) so it returns True if any item is negative and False otherwise. Check a late match and an empty input.',
      'def has_negative(values):\n    for value in values:\n        return value < 0',
      [called('has_negative', [[4, -1]], true, 'A match after the first item'), called('has_negative', [[]], false, 'Empty list'),
        called('has_negative', [[0, 4]], false, 'No negative items'), called('has_negative', [[-2, 3]], true, 'A match first')],
      'def has_negative(values):\n    for value in values:\n        if value < 0:\n            return True\n    return False',
      'Keep looking while items fail the test. Only a match justifies an early return.'))
  ], [
    choice('q-debug-first', 'debugging-errors', 'Which exception happens first?',
      ['NameError', 'TypeError', 'IndexError'], 0,
      'Python tries to read extra before calling append. That name was never assigned. The later list lookup does not run.',
      { snippet: 'totals = [7]\ntotals.append(extra)\nprint(totals[3])', observedError: 'NameError' }),
    choice('q-debug-trace', 'debugging-trace', 'The intended total is 9. Which line first makes the actual total differ from the intended running sum?',
      ['Line 1, total = 0', 'Line 2, the for loop', 'Line 3, total = n'], 2,
      'On the first visit, replacement happens to give the right total. On the second, the code replaces the first contribution instead of adding the next.',
      { snippet: 'total = 0\nfor n in range(2, 5):\n    total = n\nprint(total)', observed: '4' }),
    choice('q-debug-guard', 'debugging-cases', 'A function should include weights up to and including 10, but uses weight < 10. Which single input distinguishes the current behavior from the intended behavior?',
      ['9', '10', '11'], 1,
      'Both comparisons accept 9 and reject 11. The weight 10 separates < from <=.'),
    coding('q-debug-mutate', 'debugging-cases', 'Repair upper_counts(values) so it returns how many readings are at least 5. The starter returns too soon.',
      'def upper_counts(values):\n    count = 0\n    for value in values:\n        if value >= 5:\n            count += 1\n        return count',
      [called('upper_counts', [[1, 5, 6]], 2, 'Matches after the first item'), called('upper_counts', [[]], 0, 'No readings'),
        called('upper_counts', [[5]], 1, 'Includes the threshold'), called('upper_counts', [[4, 3]], 0, 'No qualifying readings')],
      'def upper_counts(values):\n    count = 0\n    for value in values:\n        if value >= 5:\n            count += 1\n    return count',
      'Dedent return so the full scan finishes before giving the caller the count. That also gives the empty list a result.'),
    choice('q-debug-observe', 'debugging-errors', 'Which error happens when Python evaluates this program?',
      ['NameError', 'TypeError', 'IndexError'], 1,
      'The values exist, but the + operation here receives text and an integer. Convert or supply a number before adding.',
      { snippet: 'count = "3"\nprint(count + 2)', observedError: 'TypeError' })
  ])
]

export const units = [
  unit('fundamentals', 'Python fundamentals', ['expressions', 'conditionals', 'loops'], [
    predict('u1-read-names', 'expressions-values', 'The report shows booked seats and guests coming alone. Predict the number printed.',
      'pairs = 3\nalone = 5\nseats = pairs * 2\nprint(seats + alone)', 11,
      'The multiplication converts three pairs to six seats. Adding the five solo guests produces 11.'),
    choice('u1-grouping', 'expressions-order', 'A shipping bill has a one-time deposit plus a label fee and a box fee for each box. Which expression represents the whole bill?',
      ['(deposit + label_fee + box_fee) * boxes', 'deposit + label_fee + box_fee * boxes',
        'deposit + (label_fee + box_fee) * boxes'], 2,
      'The two per-box fees multiply together as a group. The one-time deposit is added separately.'),
    predict('u1-update', 'expressions-update', 'Predict the one number printed. Read the assignments in order.',
      'credit = 10\nreceived = 3\ncredit = credit + received\nreceived = credit - 4\nprint(received)', 9,
      'The first update raises credit to 13. The next line uses that new value to compute received.'),
    choice('u1-border', 'conditionals-boundary', 'A grant is available for a project with cost no higher than 100. Which condition detects a project that exceeds the limit?',
      ['cost >= 100', 'cost > 100', 'cost < 100'], 1,
      '100 still qualifies, so only a cost strictly greater than 100 exceeds the limit.',
      { mistakes: { 0: 'Including equality would reject a project that costs exactly 100.' } }),
    predict('u1-branch', 'conditionals-branches', 'Type the one word printed.',
      'score = 0\nif score < 0:\n    print("review")\nelif score == 0:\n    print("hold")\nelse:\n    print("file")', 'hold',
      'Zero is not negative. The equality test succeeds and Python skips else.'),
    choice('u1-logic', 'conditionals-logic', 'Cancel a session if the room is closed, or if it is both outdoors and raining. Which expression matches the rule?',
      ['closed or (outdoors and raining)', '(closed or outdoors) and raining', 'closed and (outdoors or raining)'], 0,
      'A closed room is sufficient by itself. Rain and an outdoor session form a second way to cancel.'),
    predict('u1-range', 'loops-range', 'Predict the final number printed.',
      'last = 99\nfor slot in range(2, 11, 4):\n    last = slot\nprint(last)', 10,
      'The loop visits 2, 6, and 10. The next value, 14, would be past the exclusive stop.'),
    predict('u1-total', 'loops-total', 'Predict the final number printed.',
      'budget = 3\nfor job in range(1, 4):\n    budget = budget + 2 * job\nprint(budget)', 15,
      'The running value starts at 3. The visits add 2, 4, and 6, in that order.'),
    coding('u1-print-room', 'loops-filter', 'A print room prepares decks numbered from start to just before end. Each even deck needs 4 minutes. Each odd deck needs 1 minute. Compute and print the total minutes.',
      'start = 2\nend = 6\n# Write your estimate here.\n',
      [printed(10, 'Mixed deck numbers'), printed(1, 'Only an odd deck', { start: 3, end: 4 }),
        printed(4, 'Only an even deck', { start: 8, end: 9 }), printed(0, 'No decks', { start: 4, end: 4 })],
      'start = 2\nend = 6\ntotal = 0\nfor deck in range(start, end):\n    if deck % 2 == 0:\n        total += 4\n    else:\n        total += 1\nprint(total)',
      'Visit each deck once. Use parity to decide which amount to add, and print the total after the loop.')
  ]),
  unit('programs', 'Building and debugging programs', ['functions', 'lists', 'debugging'], [
    choice('u2-prereq-border', 'conditionals-boundary', 'A cutoff function rejects ages below 18. Which input tests whether it accidentally rejects the minimum eligible age?',
      ['17', '18', '19'], 1,
      'Age 18 distinguishes a strict comparison from one that incorrectly includes the boundary.'),
    predict('u2-bind', 'functions-inputs', 'Predict the number printed.',
      'def settle(owed, paid):\n    return paid - owed\n\npaid = 9\nowed = 6\nprint(settle(paid, owed))', -3,
      'Arguments bind by position. Inside the function, owed receives 9 and paid receives 6, regardless of their names in the caller.'),
    choice('u2-result', 'functions-return', 'Which helper can be called inside an expression such as 2 * fee(8)?',
      ['A helper whose only action is print the computed fee.', 'A helper that returns the computed fee as a number.', 'A helper that sets a local name and then ends.'], 1,
      'Multiplication needs a numeric value from the call. Returning the fee supplies it.'),
    predict('u2-short-circuit', 'functions-guard', 'Predict the number printed. The first condition guards an operation that needs a nonzero divisor.',
      'def share(amount, people):\n    if people == 0:\n        return -1\n    return amount / people\n\nprint(share(9, 0))', -1,
      'The first return exits immediately for zero people. Division is never evaluated in that call.'),
    predict('u2-position', 'lists-index', 'Predict the one number printed.',
      'notes = [2, 5, 8]\nnotes[0] = notes[-1]\nnotes.append(1)\nprint(notes[0] + notes[-1])', 9,
      'The assignment stores the old last item, 8, in the first position. After append, the new last item is 1.'),
    coding('u2-make-queue', 'lists-build', 'Write wait_slots(minutes). For every positive wait, add one to its value and append it to a new result list. Keep order and duplicates. Return the result.',
      'def wait_slots(minutes):\n    pass',
      [called('wait_slots', [[2, 0, 5, -1, 2]], [3, 6, 3], 'Transforms ordered matching waits'),
        called('wait_slots', [[]], [], 'Empty queue'), called('wait_slots', [[0, -4]], [], 'No positive waits')],
      'def wait_slots(minutes):\n    result = []\n    for wait in minutes:\n        if wait > 0:\n            result.append(wait + 1)\n    return result',
      'Test the original wait before transforming it. Appending a transformed value once per match preserves order and duplicates.'),
    choice('u2-first-stop', 'lists-empty', 'A scan stops at the first reading equal to 0. Which readings become available to the body before the stop test succeeds in [8, 3, 0, 5]?',
      ['8 and 3 only', '8, 3, and 0', '8, 3, 0, and 5'], 1,
      'The loop must reach 0 to test it. Break then prevents any visit to 5.'),
    choice('u2-debug-type', 'debugging-errors', 'Which exception is raised first by this code?',
      ['TypeError', 'IndexError', 'NameError'], 0,
      'The index value is text, so Python rejects the type while evaluating the list lookup.',
      { snippet: 'codes = [4, 8]\nindex = "0"\nprint(codes[index])', observedError: 'TypeError' }),
    coding('u2-debug-feed', 'debugging-cases', 'Repair total_before_stop(values). Return the sum of positive readings before the first zero. Skip negative readings. Return zero for an empty list.',
      'def total_before_stop(values):\n    total = 0\n    for value in values:\n        if value >= 0:\n            total += value\n    return total',
      [called('total_before_stop', [[5, -2, 4, 0, 8]], 9, 'Stops before readings after zero'),
        called('total_before_stop', [[0, 7]], 0, 'Marker in the first position'),
        called('total_before_stop', [[3, -4, 6]], 9, 'No stop marker'),
        called('total_before_stop', [[]], 0, 'Empty input')],
      'def total_before_stop(values):\n    total = 0\n    for value in values:\n        if value == 0:\n            break\n        if value > 0:\n            total += value\n    return total',
      'Check for the marker before collecting a value. The existing code adds 0 harmlessly but then continues beyond the intended stop.')
  ])
]

export const pythonCourse = makeCourse(chapters, units)
export const { quizzes, findChapter, findQuiz, objectiveFor, unitFor } = pythonCourse

