export const skills = [
  { id: 'expressions', title: 'Expressions & variables', requires: [], summary: 'Store values and combine them with arithmetic.' },
  { id: 'conditionals', title: 'Conditionals', requires: ['expressions'], summary: 'Choose what happens when a condition is true or false.' },
  { id: 'loops', title: 'Loops', requires: ['conditionals'], summary: 'Repeat steps and track what changes each time.' },
  { id: 'functions', title: 'Functions', requires: ['conditionals'], summary: 'Name a small computation and return its result.' },
  { id: 'lists', title: 'Lists', requires: ['loops', 'functions'], summary: 'Read, scan, and build collections of values.' },
  { id: 'debugging', title: 'Debugging', requires: ['lists'], summary: 'Use evidence to locate and repair a bug.' }
]

export const labels = {
  worked: 'Worked example', guided: 'Coached practice', independent: 'Independent check',
  delayed: 'Delayed check', transfer: 'Transfer check', refresher: 'Refresher', extra: 'Extra practice',
  lab: 'Guided lab', diagnostic: 'Python readiness diagnostic', application: 'Fresh math application'
}

export const checkTypes = new Set(['independent', 'delayed', 'transfer', 'diagnostic', 'application'])
export const errorNames = {
  arithmetic: 'Arithmetic result', grouping: 'Order of operations', 'off-by-one': 'Loop or index boundary',
  boundary: 'Boundary condition', 'empty-input': 'Empty input', accumulator: 'Running total',
  return: 'Return value', mutation: 'List order or contents', branch: 'Branch selection',
  trace: 'Value tracing', 'missing-function': 'Function name', SyntaxError: 'Python syntax',
  IndentationError: 'Indentation', NameError: 'Undefined name', TypeError: 'Value type',
  IndexError: 'Index out of range', ZeroDivisionError: 'Division by zero', PermissionError: 'Editor restriction',
  ImportError: 'Editor restriction'
}

export const solutionNotes = {
  'expressions-notebooks': 'Multiplication gives the price of all the notebooks. Adding the fee afterward charges it once.',
  'expressions-tickets': 'Five tickets at six dollars give 30. Subtract the group discount once to get 26.',
  'expressions-update': 'The first reassignment stores 11. The final assignment doubles that 11 and subtracts 3, leaving 19.',
  'expressions-water': 'Four people take 12 cups in total. Subtract 12 from the starting amount of 18.',
  'expressions-minutes': 'Multiply the hours by 60 to get 120 minutes, then add the 17 minutes already in the right unit.',
  'expressions-packages': 'The packets contain 36 labels. Both the 7 you used and the 5 you gave away come out of that total.',
  'expressions-download': 'The parentheses make Python add both clip lengths before applying the rate to all 22 seconds.',
  'conditionals-locker': 'The comparison includes equality, so a width of 40 takes the small branch and 41 takes the other branch.',
  'conditionals-garden': 'The water branch is limited to readings strictly below 30. A reading of 30 reaches the else branch.',
  'conditionals-train': 'Five fails the equality test for zero and passes the next comparison, so only soon prints.',
  'conditionals-battery': 'The charge branch includes the value 15 because the comparison allows equality.',
  'conditionals-oven': '180 is too high for the heat branch but satisfies the upper bound of the hold branch.',
  'conditionals-parcel': 'A true fragile flag makes the or expression true regardless of the weight.',
  'conditionals-studio': 'Room availability is required for either alternative. The room is unavailable, so the booking is declined.',
  'loops-boxes': 'The total begins at zero. The three passes add 2, 4, and 6, and the print after the loop displays 12.',
  'loops-pages': 'The stop of 6 lets the loop reach day 5. Each pass contributes the pages for one day to a shared total.',
  'loops-final-count': 'The loop adds 0, 2, and 4. Together with the initial value of 1, they make 7.',
  'loops-empty-shift': 'range(0) produces no values, so the loop never changes the initial 10.',
  'loops-odd-seats': 'A step of 2 from 3 visits 3, 5, 7, 9, and 11. Counting those iterations gives five seats.',
  'loops-repair-counter': 'Moving the initialization before the loop makes each pass add to the accumulated value.',
  'loops-sensor': 'The branch counts 4, 8, 16, and 20. Readings 12 and 24 fail the test for divisibility by 6.',
  'functions-boxes': 'Each call multiplies its own box count by 3. Return makes that value available for the caller to use.',
  'functions-inches': 'Feet need conversion by a factor of 12. Extra inches can then be added directly.',
  'functions-repair-return': 'Printing shows the reduced price. Returning supplies the reduced price to the caller as the function result.',
  'functions-trip': 'The fare applies to both legs. The fee is added once after the fare is doubled.',
  'functions-double': 'The inner call grow(4) returns 9. Using 9 as the argument to the outer call gives 19.',
  'functions-rental': 'An early return handles anything below the minimum. Remaining calls return the original number of hours.',
  'functions-quota': 'When the difference is negative, max picks zero. Positive differences are returned as the overage.',
  'lists-lengths': 'The list comprehension scans the source in order and copies each qualifying length into a fresh list.',
  'lists-endpoints': 'The empty case returns early. The indexes 0 and -1 are both valid for every remaining case, including one stop.',
  'lists-trace-append': 'The append calculates 2 + 4 using the old first item. The assignment then replaces only that first item.',
  'lists-odd': 'The filter keeps every entry with a nonzero remainder when divided by two, so duplicates and order survive.',
  'lists-total': 'The filter admits tips of 5 or more. sum returns zero when the filter yields no values.',
  'lists-replace-last': 'Index -2 replaces the middle item of the three-item list. Appending the new middle value puts another 8 at the end.',
  'lists-playlist': 'Each long track increments the count until the first short track triggers break. An empty list leaves the count at zero.',
  'debugging-balance': 'The total starts at zero once and accumulates every deposit. That also gives the empty list a defined result.',
  'debugging-last-book': 'Index -1 retrieves the last book from a nonempty list. The empty branch avoids indexing a missing item.',
  'debugging-first-error': 'The list has indexes 0 and 1. Looking up index 2 raises IndexError before Python reaches the division.',
  'debugging-quality': 'Greater-than-or-equal includes readings of exactly 50. Each qualifying reading contributes one to the count.',
  'debugging-visitor': 'The assignment defines visitors with an s. Reading visitor on the next line raises NameError.',
  'debugging-first-match': 'The membership operator searches the entire list. Its boolean result is false when the list is empty or contains no green.',
  'debugging-warehouse': 'Initialize once, check the stop marker first on each pass, and add only remaining weights strictly below 10.'
}

const output = (want, label, category) => ({ want: String(want), label, category })
const given = (bindings, want, label, category) => ({ ...output(want, label, category), bindings })
const call = (fn, args, want, label, category) => ({ fn, args, want, label, category })
const print = (solution, want, label, category) => ({ solution, tests: [output(want, label, category)] })
const answer = (solution, accepted, category = 'trace') => ({
  solution, accepted: accepted.map(item => String(item).toLowerCase()), category
})
const worked = (code, why, reasoning, output) => ({ code, why, reasoning, output })
const make = (skill, slug, kind, difficulty, title, prompt, starter, hints, grading, example) => ({
  id: skill + '-' + slug, version: 1, variant: 'original', skill, kind, difficulty,
  title, prompt, starter, hints, ...grading, example
})

export const bank = [
  make('expressions', 'dinner', 'worked', 'intro', 'Price a dinner order',
    'Predict the printed total. Then read the code from top to bottom.', '', [], null,
    worked('meals = 3\nprice = 8\nfee = 2\ntotal = meals * price + fee\nprint(total)',
      'Why is the fee added after multiplying?',
      'Multiplication combines the count and price into 24. The fee is charged once, so adding 2 makes 26.', '26')),
  make('expressions', 'notebooks', 'guided', 'intro', 'Budget for notebooks',
    'You buy four notebooks at 3 dollars each and pay a 2 dollar fee once. Replace the blank in total and print the final cost. Use the variables already in the editor.',
    'notebooks = 4\nprice = 3\nfee = 2\ntotal = ...\nprint(total)',
    ['Work out the cost of the notebooks before adding the fee. Which two values determine that cost?',
      'Multiply the count by the price per notebook. Add the fee to that product.'],
    { solution: 'notebooks = 4\nprice = 3\nfee = 2\ntotal = notebooks * price + fee\nprint(total)',
      tests: [given({ notebooks: 4, price: 3, fee: 2 }, 14, 'Total cost', 'arithmetic'),
        given({ notebooks: 2, price: 5, fee: 3 }, 13, 'Different count, price, and fee', 'arithmetic')] }),
  make('expressions', 'tickets', 'independent', 'core', 'Price the museum tickets',
    'A group buys five tickets at 6 dollars each. The group gets one 4 dollar discount. Write code that computes and prints the amount paid.',
    '# Write your code here.\n',
    ['Work out the total before the discount.', 'Apply the discount once, after multiplying the number of tickets by the ticket price.'],
    print('tickets = 5\nprice = 6\ndiscount = 4\nprint(tickets * price - discount)', 26, 'Discounted total', 'arithmetic')),
  make('expressions', 'update', 'independent', 'core', 'Trace an updated balance',
    'Find the final number printed by this code. Type just the number in the answer box. To investigate, you can type Python in the editor and use Run.',
    '', ['Start with the first assignment and keep one current value for balance.', 'The right side uses the old balance before the assignment takes effect.'],
    { ...answer('19', [19]), source: 'balance = 7\nbalance = balance + 4\nbalance = 2 * balance - 3\nprint(balance)' }),
  make('expressions', 'water', 'delayed', 'core', 'Calculate water remaining',
    'A jug starts with 18 cups. Four people each take 3 cups. Write code that computes and prints the number of cups remaining.',
    '# Write your code here.\n', ['First calculate how many cups were taken in all.', 'Multiply the person count by cups per person, then subtract that amount from the starting cups.'],
    print('start = 18\npeople = 4\nper_person = 3\nprint(start - people * per_person)', 6, 'Remaining cups', 'arithmetic')),
  make('expressions', 'minutes', 'delayed', 'core', 'Convert a trip to minutes',
    'A trip takes 2 hours and 17 minutes. Write code that computes and prints the total duration in minutes.',
    '# Write your code here.\n', ['Get both parts of the duration into the same unit.', 'There are 60 minutes in an hour. Add the extra minutes after converting the hours.'],
    print('hours = 2\nminutes = 17\nprint(hours * 60 + minutes)', 137, 'Trip duration', 'arithmetic')),
  make('expressions', 'packages', 'delayed', 'core', 'Count the remaining labels',
    'Each of 3 packets contains 12 labels. After opening them, you use 7 labels and give away 5. Write code that computes and prints the number left.',
    '# Write your code here.\n', ['Find how many labels you started with.', 'Subtract both the used labels and the labels given away.'],
    print('packets = 3\nper_packet = 12\nused = 7\ngiven = 5\nprint(packets * per_packet - used - given)', 24, 'Remaining labels', 'arithmetic')),
  make('expressions', 'download', 'transfer', 'stretch', 'Estimate a download size',
    'An audio recording has two clips of 9 seconds and 13 seconds. Every second uses 4 KB. Find the total size and print it in KB as a single number.',
    '# Write your code here.\n', ['Find the combined duration before converting to kilobytes.', 'Use parentheses so both durations are added before the multiplication.'],
    print('first = 9\nsecond = 13\nkb_per_second = 4\nprint((first + second) * kb_per_second)', 88, 'Recording size', 'grouping')),
  make('conditionals', 'library', 'worked', 'intro', 'Apply the library grace period',
    'Trace the program for a book that is two days late.', '', [], null,
    worked('late = 2\nif late > 2:\n    print("fee")\nelse:\n    print("grace")',
      'Which branch runs at exactly two days, and why?',
      'The condition asks for strictly more than two days. Exactly two is false, so the else branch prints grace.', 'grace')),
  make('conditionals', 'locker', 'guided', 'intro', 'Choose a locker size',
    'Bags measuring at most 40 cm fit a small locker. Finish the condition and print small for the sample bag at the limit. Larger bags should print large.',
    'width = 40\nif width < 40:\n    print("small")\nelse:\n    print("large")',
    ['Decide which side includes a bag measuring exactly 40.', 'Use a less-than-or-equal comparison for the small locker branch.'],
    { solution: 'width = 40\nif width <= 40:\n    print("small")\nelse:\n    print("large")',
      tests: [given({ width: 40 }, 'small', 'Exactly at the locker limit', 'boundary'),
        given({ width: 32 }, 'small', 'Bag below the limit', 'branch'),
        given({ width: 41 }, 'large', 'Bag above the limit', 'branch')] }),
  make('conditionals', 'garden', 'independent', 'core', 'Decide whether to water',
    'A moisture reading below 30 calls for watering. For the reading 30, use a conditional to print water or wait.',
    'moisture = 30\n', ['Translate “below” into a comparison.', 'At equality, the below-threshold condition is false.'],
    { solution: 'moisture = 30\nif moisture < 30:\n    print("water")\nelse:\n    print("wait")',
      tests: [given({ moisture: 30 }, 'wait', 'At the moisture threshold', 'boundary'),
        given({ moisture: 21 }, 'water', 'Below the threshold', 'branch'),
        given({ moisture: 43 }, 'wait', 'Above the threshold', 'branch')] }),
  make('conditionals', 'train', 'independent', 'core', 'Predict the train message',
    'Type the one word the program prints.', '', ['Evaluate the conditions in order.', 'Once one branch succeeds, the remaining branches of the same chain are skipped.'],
    { ...answer('soon', ['soon'], 'branch'), source: 'minutes = 5\nif minutes == 0:\n    print("now")\nelif minutes <= 5:\n    print("soon")\nelse:\n    print("later")' }),
  make('conditionals', 'battery', 'delayed', 'core', 'Choose a battery alert',
    'Print charge when the battery is at or below 15 percent, otherwise print ready. Use the starter reading and an if statement.',
    'battery = 15\n', ['Which response includes the threshold itself?', 'An if condition can combine “less than” with “equal to” using <=.'],
    print('battery = 15\nif battery <= 15:\n    print("charge")\nelse:\n    print("ready")', 'charge', 'Battery is exactly 15 percent', 'boundary')),
  make('conditionals', 'oven', 'delayed', 'core', 'Read the oven display',
    'Type the one word printed by the program.', '', ['Evaluate the first comparison using the given temperature.', 'Compare the actual reading with both boundaries. Only one message prints.'],
    { ...answer('hold', ['hold'], 'branch'), source: 'temp = 180\nif temp < 175:\n    print("heat")\nelif temp <= 185:\n    print("hold")\nelse:\n    print("cool")' }),
  make('conditionals', 'parcel', 'delayed', 'core', 'Select parcel handling',
    'A parcel is marked special if it is fragile or weighs more than 20 kg. Otherwise it is standard. Use the starter values and print special or standard.',
    'fragile = True\nweight = 12\n', ['Ask if either condition is enough on its own.', 'Use or between the fragile flag and the weight comparison.'],
    print('fragile = True\nweight = 12\nif fragile or weight > 20:\n    print("special")\nelse:\n    print("standard")', 'special', 'Light but fragile parcel', 'branch')),
  make('conditionals', 'studio', 'transfer', 'stretch', 'Open a studio booking',
    'A recording studio accepts a booking if a room is free and either the caller is a member or the session is under 2 hours. Print book or decline using the starter values.',
    'room_free = False\nmember = True\nhours = 1\n',
    ['Identify the requirement that every accepted booking must meet.', 'Group the membership and hours alternatives, then combine that result with room availability.'],
    print('room_free = False\nmember = True\nhours = 1\nif room_free and (member or hours < 2):\n    print("book")\nelse:\n    print("decline")', 'decline', 'No open room', 'branch')),

  make('loops', 'steps', 'worked', 'intro', 'Track a walking total',
    'Trace the new total after each of three passes through the loop.', '', [], null,
    worked('total = 0\nfor block in range(1, 4):\n    total = total + block\nprint(total)',
      'Why is total set to zero before the loop begins?',
      'Each pass needs the total from the previous pass. The values become 1, then 3, then 6. A reset inside the loop would erase earlier additions.', '6')),
  make('loops', 'boxes', 'guided', 'intro', 'Count tiles in three boxes',
    'Boxes 1, 2, and 3 contain 2, 4, and 6 tiles respectively. Complete the loop body to add each box’s tiles, then print the total after the loop.',
    'total = 0\nfor box in range(1, 4):\n    ...\nprint(total)',
    ['Track what should happen to total on the first and second passes.', 'A box contains twice its box number. Add that amount to the running total.'],
    print('total = 0\nfor box in range(1, 4):\n    total += box * 2\nprint(total)', 12, 'Full total across three passes', 'accumulator')),
  make('loops', 'pages', 'independent', 'core', 'Add pages across days',
    'On days 1 through 5, you read three times the day number in pages. Use a loop to print the total pages read across all five days.',
    '# Write your code here.\n', ['Keep a total that survives between iterations.', 'Use range with a stop one past the last day. Add three times the current day each pass.'],
    print('pages = 0\nfor day in range(1, 6):\n    pages += 3 * day\nprint(pages)', 45, 'Total including day five', 'accumulator')),
  make('loops', 'final-count', 'independent', 'core', 'Trace the last counter value',
    'Enter the final number printed by the code.', '', ['Circle the inputs to the loop before tracing total.', 'The stop value is excluded. Add only the values that make the condition true.'],
    { ...answer('7', [7]), source: 'total = 1\nfor n in range(5):\n    if n % 2 == 0:\n        total = total + n\nprint(total)' }),
  make('loops', 'empty-shift', 'delayed', 'core', 'Trace an empty shift',
    'The starter code tracks the value of tips during a shift. Enter the one number that prints with these inputs.',
    '', ['List the values that range(shifts) produces here.', 'If there are zero iterations, the initial value survives.'],
    { ...answer('10', [10], 'empty-input'), source: 'shifts = 0\ntips = 10\nfor shift in range(shifts):\n    tips += 3\nprint(tips)' }),
  make('loops', 'odd-seats', 'delayed', 'core', 'Count odd-numbered seats',
    'Use a loop to count the odd-numbered seats 3 through 11, including both ends. Print just the final count.',
    '# Write your code here.\n', ['Decide which values should belong in the range.', 'You can use a step of 2 starting at 3, with a stop greater than 11.'],
    print('count = 0\nfor seat in range(3, 12, 2):\n    count += 1\nprint(count)', 5, 'Includes both endpoints', 'off-by-one')),
  make('loops', 'repair-counter', 'delayed', 'core', 'Repair a growing counter',
    'The intended output is a total of 2, 4, and 6, added together. Fix the program so total survives across iterations.',
    'for n in range(1, 4):\n    total = 0\n    total += 2 * n\nprint(total)',
    ['Trace the value of total at the start of each pass.', 'Initialize total on a line that executes once, before the loop.'],
    print('total = 0\nfor n in range(1, 4):\n    total += 2 * n\nprint(total)', 12, 'Preserves earlier additions', 'accumulator')),
  make('loops', 'sensor', 'transfer', 'stretch', 'Count calibration marks',
    'A sensor reports readings 1 through 24. Count how many readings are multiples of 4 but not multiples of 6, then print the count.',
    '# Write your code here.\n', ['Find the two tests an included reading must satisfy.', 'A remainder of zero means divisible. Increment a count only when both tests succeed.'],
    print('count = 0\nfor n in range(1, 25):\n    if n % 4 == 0 and n % 6 != 0:\n        count += 1\nprint(count)', 4, 'Includes only qualifying readings', 'branch')),

  make('functions', 'minutes', 'worked', 'intro', 'Return a duration',
    'Read the function and identify the value each call produces.', '', [], null,
    worked('def total_minutes(hours, minutes):\n    return hours * 60 + minutes\n\nresult = total_minutes(1, 25)\nprint(result)',
      'Why can the caller store 85 in result?',
      'Return sends the computed value back to the caller. The assignment saves that value, and then print displays it.', '85')),
  make('functions', 'boxes', 'guided', 'intro', 'Return a shipping cost',
    'Complete shipping(boxes). Each box costs 3 dollars to ship. Return the cost as a number.',
    'def shipping(boxes):\n    return ...\n\n# print(shipping(4))',
    ['Think of boxes as a different number every time the function is called.', 'Multiply boxes by 3 and return that product.'],
    { solution: 'def shipping(boxes):\n    return boxes * 3',
      tests: [call('shipping', [4], 12, 'Four boxes', 'return'), call('shipping', [0], 0, 'No boxes', 'empty-input'), call('shipping', [7], 21, 'Seven boxes', 'return')] }),
  make('functions', 'inches', 'independent', 'core', 'Write a length converter',
    'Write inches(feet, extra), returning the total number of inches. One foot is 12 inches. The extra argument is already in inches.',
    '# Write your function here.\n', ['Figure out which amount must change units.', 'Multiply only feet by 12 and return the sum with extra.'],
    { solution: 'def inches(feet, extra):\n    return 12 * feet + extra',
      tests: [call('inches', [2, 3], 27, 'Feet and extra inches', 'return'), call('inches', [0, 9], 9, 'Only extra inches', 'return'), call('inches', [5, 0], 60, 'Whole feet', 'return')] }),
  make('functions', 'repair-return', 'independent', 'core', 'Fix a coupon function',
    'The caller needs a number from coupon(price). Repair the function so it returns the price minus 2 dollars.',
    'def coupon(price):\n    print(price - 2)\n\n# print(coupon(9))',
    ['Trace what a caller gets back when the function only prints.', 'Use the keyword that hands a value back to the caller.'],
    { solution: 'def coupon(price):\n    return price - 2',
      tests: [call('coupon', [9], 7, 'Coupon on nine dollars', 'return'), call('coupon', [20], 18, 'Coupon on twenty dollars', 'return'), call('coupon', [2], 0, 'Coupon covers entire price', 'return')] }),
  make('functions', 'trip', 'delayed', 'core', 'Return a round-trip fare',
    'Write trip_fare(single, fee). The trip costs twice the one-way fare, with a single service fee added. Return the total.',
    '# Write your function here.\n', ['One argument applies twice and the other applies once.', 'Return the doubled fare plus the fee.'],
    { solution: 'def trip_fare(single, fee):\n    return single * 2 + fee',
      tests: [call('trip_fare', [6, 3], 15, 'Fare with a fee', 'return'), call('trip_fare', [7, 0], 14, 'No fee', 'return'), call('trip_fare', [0, 5], 5, 'Only the fee', 'return')] }),
  make('functions', 'double', 'delayed', 'core', 'Trace two calls',
    'Enter the final number printed by this program.', '', ['Evaluate each call on its own.', 'The inner call completes first. Feed its return value into the outer call.'],
    { ...answer('19', [19]), source: 'def grow(n):\n    return n * 2 + 1\n\nprint(grow(grow(4)))' }),
  make('functions', 'rental', 'delayed', 'core', 'Calculate billable hours',
    'Write billable(hours). Return 1 when hours is below 1 and otherwise return hours. Rentals are billed for at least one hour.',
    '# Write your function here.\n', ['Decide what value the caller should get in each case.', 'Return early for a value below one, then return the original number.'],
    { solution: 'def billable(hours):\n    if hours < 1:\n        return 1\n    return hours',
      tests: [call('billable', [0], 1, 'Zero recorded hours', 'boundary'), call('billable', [1], 1, 'Exactly one hour', 'boundary'), call('billable', [3], 3, 'More than an hour', 'return')] }),
  make('functions', 'quota', 'transfer', 'stretch', 'Calculate usage over a quota',
    'Write excess(used, included) for a data plan. Return the difference if usage exceeds the included amount. In all other cases return zero.',
    '# Write your function here.\n', ['Find a formula for how far usage is above the quota.', 'Once you have the difference, return zero when the difference is negative.'],
    { solution: 'def excess(used, included):\n    return max(0, used - included)',
      tests: [call('excess', [12, 8], 4, 'Above quota', 'return'), call('excess', [3, 8], 0, 'Below quota', 'boundary'), call('excess', [8, 8], 0, 'Exactly at quota', 'boundary')] }),

  make('lists', 'temps', 'worked', 'intro', 'Keep warm readings',
    'Read the loop and predict the order of readings in warm.', '', [], null,
    worked('readings = [18, 23, 16, 25]\nwarm = []\nfor reading in readings:\n    if reading >= 20:\n        warm.append(reading)\nprint(warm)',
      'Why can a new list start empty?',
      'The new list represents qualifying readings found so far. Before the loop there are none. Appending during the scan keeps 23, then 25, in the original order.', '[23, 25]')),
  make('lists', 'lengths', 'guided', 'intro', 'Keep long ribbons',
    'Complete long_ribbons(lengths). Return a new list containing ribbon lengths at least 8, in their original order.',
    'def long_ribbons(lengths):\n    kept = []\n    for length in lengths:\n        if length >= 8:\n            ...\n    return kept\n\n# print(long_ribbons([6, 8, 10]))',
    ['Decide how the current ribbon can become the last entry in kept.', 'Call append on kept only inside the qualifying branch.'],
    { solution: 'def long_ribbons(lengths):\n    kept = []\n    for length in lengths:\n        if length >= 8:\n            kept.append(length)\n    return kept',
      tests: [call('long_ribbons', [[6, 8, 10, 8]], [8, 10, 8], 'Mixed lengths, including the threshold', 'mutation'), call('long_ribbons', [[]], [], 'Empty ribbon list', 'empty-input'), call('long_ribbons', [[2, 7]], [], 'No qualifying lengths', 'mutation'),
        call('long_ribbons', [[8, 3, 8]], [8, 8], 'Qualifying ribbons separated by a rejected one', 'accumulator')] }),
  make('lists', 'endpoints', 'independent', 'core', 'Read the first and last stops',
    'Write endpoints(stops) returning a two-element list with the first and last stops. For one stop, return it twice. For no stops, return an empty list.',
    '# Write your function here.\n', ['Handle the empty list before looking up a position.', 'Index 0 gets the first item. Index -1 gets the last item.'],
    { solution: 'def endpoints(stops):\n    if not stops:\n        return []\n    return [stops[0], stops[-1]]',
      tests: [call('endpoints', [['A', 'B', 'C']], ['A', 'C'], 'Three stops', 'mutation'), call('endpoints', [['A']], ['A', 'A'], 'One stop', 'off-by-one'), call('endpoints', [[]], [], 'Empty list', 'empty-input')] }),
  make('lists', 'trace-append', 'independent', 'core', 'Trace a list update',
    'Enter the final printed list in brackets, for example [1, 2].', '', ['Start from the list after it is first assigned.', 'append adds one item at the end. Assigning to position 0 changes the first item.'],
    { ...answer('[7, 4, 6]', ['[7, 4, 6]', '[7,4,6]']), format: 'integer-list', source: 'scores = [2, 4]\nscores.append(scores[0] + scores[1])\nscores[0] = 7\nprint(scores)' }),
  make('lists', 'odd', 'delayed', 'core', 'Keep the odd counts',
    'Write odd_counts(counts). Return the odd integers in the same order, including any duplicates.',
    '# Write your function here.\n', ['Keep one result list and inspect each count.', 'Use the remainder when dividing by two to decide which counts to append.'],
    { solution: 'def odd_counts(counts):\n    return [count for count in counts if count % 2 != 0]',
      tests: [call('odd_counts', [[9, 0, 3, 9, 4]], [9, 3, 9], 'Order and duplicates', 'mutation'), call('odd_counts', [[]], [], 'No counts', 'empty-input'), call('odd_counts', [[2, -3]], [-3], 'Includes negative odd integers', 'branch')] }),
  make('lists', 'total', 'delayed', 'core', 'Total qualifying tips',
    'Write large_tips(tips), returning the sum of tips at least 5. A list with no qualifying tips returns zero.',
    '# Write your function here.\n', ['Decide what the total should be before seeing a tip.', 'Update the running sum only when a tip is at least 5.'],
    { solution: 'def large_tips(tips):\n    return sum(tip for tip in tips if tip >= 5)',
      tests: [call('large_tips', [[2, 5, 7]], 12, 'Includes the threshold', 'boundary'), call('large_tips', [[]], 0, 'Empty tip list', 'empty-input'), call('large_tips', [[2, 4]], 0, 'No qualifying tips', 'branch')] }),
  make('lists', 'replace-last', 'delayed', 'core', 'Trace a replacement',
    'Enter the final printed list in brackets.', '', ['Negative indexes count from the right.', 'Changing an item and appending an item affect different positions.'],
    { ...answer('[3, 8, 4, 8]', ['[3, 8, 4, 8]', '[3,8,4,8]']), format: 'integer-list',
      source: 'sizes = [3, 1, 4]\nsizes[-2] = 8\nsizes.append(sizes[1])\nprint(sizes)' }),
  make('lists', 'playlist', 'transfer', 'stretch', 'Measure consecutive long tracks',
    'Write long_opening(seconds). Count consecutive tracks of at least 180 seconds from the start of the playlist. Stop at the first shorter track. Return zero for an empty list.',
    '# Write your function here.\n', ['Ask what should happen when the first short track appears.', 'A break or early return ends the scan. Count only tracks reached before that point.'],
    { solution: 'def long_opening(seconds):\n    count = 0\n    for duration in seconds:\n        if duration < 180:\n            break\n        count += 1\n    return count',
      tests: [call('long_opening', [[180, 222, 145, 230]], 2, 'Stops at the first short track', 'branch'), call('long_opening', [[20, 240]], 0, 'First track is short', 'boundary'),
        call('long_opening', [[]], 0, 'Empty playlist', 'empty-input'), call('long_opening', [[180, 240]], 2, 'Every track qualifies', 'off-by-one')] }),

  make('debugging', 'average', 'worked', 'intro', 'Guard an average calculation',
    'Read the repair below. Compare behavior with and without the early return on an empty list.', '', [], null,
    worked('def average(values):\n    if not values:\n        return 0\n    return sum(values) / len(values)\n\nprint(average([]))',
      'Why does the empty check have to happen before the division?',
      'The divisor would be zero for an empty list. The early return handles that case before executing the division.', '0')),
  make('debugging', 'balance', 'guided', 'intro', 'Find an unexpected zero',
    'The function should add every deposit and return the total, including zero for an empty list. Use Run to inspect the sample, then repair the misplaced initialization.',
    'def deposits(amounts):\n    for amount in amounts:\n        total = 0\n        total += amount\n    return total\n\nprint(deposits([4, 6]))',
    ['Compare the first and last values of total across iterations.', 'Move the initial value to a line that runs once before any iteration.'],
    { solution: 'def deposits(amounts):\n    total = 0\n    for amount in amounts:\n        total += amount\n    return total',
      tests: [call('deposits', [[4, 6]], 10, 'Keeps both deposits', 'accumulator'), call('deposits', [[]], 0, 'Empty deposit list', 'empty-input'), call('deposits', [[1, 0, 10]], 11, 'Keeps three deposits', 'accumulator')] }),
  make('debugging', 'last-book', 'independent', 'core', 'Repair a shelf lookup',
    'Repair last_book(books) so it returns the last title or an empty string if the shelf has no books.',
    'def last_book(books):\n    return books[len(books)]\n\nprint(last_book(["Dune", "Emma"]))',
    ['Compare the length of a two-item list with its last valid index.', 'Check for an empty shelf before indexing. Negative one refers to the last item.'],
    { solution: 'def last_book(books):\n    return books[-1] if books else ""',
      tests: [call('last_book', [['Dune', 'Emma']], 'Emma', 'Two titles', 'off-by-one'), call('last_book', [['Emma']], 'Emma', 'Single title', 'off-by-one'),
        call('last_book', [[]], '', 'Empty shelf', 'empty-input')] }),
  make('debugging', 'first-error', 'independent', 'core', 'Identify the first exception',
    'Which Python exception occurs first? Enter its class name, such as TypeError.',
    '', ['Track the line where execution first tries an invalid operation.', 'A list with two items has indexes 0 and 1. What happens before the division line runs?'],
    { ...answer('IndexError', ['IndexError'], 'off-by-one'), source: 'prices = [4, 8]\nitem = prices[2]\nprint(item / 0)' }),
  make('debugging', 'quality', 'delayed', 'core', 'Include the threshold reading',
    'Repair accepted(readings), which should count readings of at least 50. The current version misses readings at the threshold.',
    'def accepted(readings):\n    total = 0\n    for reading in readings:\n        if reading > 50:\n            total += 1\n    return total',
    ['Find one value for which the actual and intended results differ.', 'Use the comparison that includes equality when checking the threshold.'],
    { solution: 'def accepted(readings):\n    return sum(1 for reading in readings if reading >= 50)',
      tests: [call('accepted', [[49, 50, 51]], 2, 'Reading exactly at threshold', 'boundary'), call('accepted', [[]], 0, 'No readings', 'empty-input'), call('accepted', [[1, 49]], 0, 'No qualifying readings', 'branch')] }),
  make('debugging', 'visitor', 'delayed', 'core', 'Diagnose an undefined name',
    'Which Python exception occurs first? Enter its class name.',
    '', ['Check the spelling of the names in the assignment and the print call.', 'One name is read before any value has been assigned to it.'],
    { ...answer('NameError', ['NameError'], 'trace'), source: 'visitors = 24\nprint(visitor + 1)' }),
  make('debugging', 'first-match', 'delayed', 'core', 'Move a return to the right place',
    'Repair has_green(colors). Return True if green appears anywhere and False otherwise.',
    'def has_green(colors):\n    for color in colors:\n        return color == "green"',
    ['Trace the function when green is second in the list.', 'Return True inside the loop when you find green. Return False only after the search finishes.'],
    { solution: 'def has_green(colors):\n    return "green" in colors',
      tests: [call('has_green', [['red', 'green']], true, 'Match after the first item', 'branch'), call('has_green', [['green', 'red']], true, 'Match first', 'return'),
        call('has_green', [['yellow']], false, 'No match', 'return'), call('has_green', [[]], false, 'Empty list', 'empty-input')] }),
  make('debugging', 'warehouse', 'transfer', 'stretch', 'Repair a shipment summary',
    'Repair small_total(weights). Return the sum of weights strictly below 10. Stop scanning when a weight is negative, which marks the end of valid readings. An empty list returns zero.',
    'def small_total(weights):\n    for weight in weights:\n        total = 0\n        if weight <= 10:\n            total += weight\n    return total',
    ['Create small cases for an empty list, the boundary 10, and a negative marker.', 'Initialize once, stop before counting a negative, then check the strict upper boundary.'],
    { solution: 'def small_total(weights):\n    total = 0\n    for weight in weights:\n        if weight < 0:\n            break\n        if weight < 10:\n            total += weight\n    return total',
      tests: [call('small_total', [[3, 8, 2]], 13, 'Keeps all valid additions', 'accumulator'), call('small_total', [[10, 5]], 5, 'Exactly ten is excluded', 'boundary'),
        call('small_total', [[4, -1, 2]], 4, 'Stops at negative marker', 'branch'), call('small_total', [[]], 0, 'Empty readings', 'empty-input')] }),
]

export const taskKey = task => [task.id, task.version, task.variant].join('@')
export function tasksFor(skill, kind, items = bank) {
  const current = new Map()
  for (const item of items) {
    if (item.skill !== skill || (kind && item.kind !== kind)) continue
    const identity = item.id + '@' + item.variant
    if (!current.has(identity) || current.get(identity).version < item.version) current.set(identity, item)
  }
  return [...current.values()]
}
export function findTask(key, items = bank) {
  const task = items.find(item => taskKey(item) === key)
  if (task) return task
  if (key?.endsWith('@refresher')) {
    const source = items.find(item => item.kind === 'delayed' && taskKey({ ...item, variant: 'refresher' }) === key)
    if (source) return asRefresher(source)
  }
}
const asRefresher = source => ({ ...source, kind: 'refresher', variant: 'refresher', title: 'Refresher · ' + source.title })
export function getRefresher(skill, items = bank) {
  const source = tasksFor(skill, 'delayed', items)[0]
  if (source) return asRefresher(source)
}

const isDecimal = text => /^[+-]?(\d+\.?\d*|\.\d+)$/.test(text)
// Whether a typed answer to a `format: 'number'` question is a number at all, with no unit or working.
export const isNumberAnswer = value => isDecimal(normalizeAnswer(value, 'number'))

// The form a typed answer is compared in: case, spacing and leading zeros do not matter.
export function normalizeAnswer(value, format) {
  const normalized = value.trim().toLowerCase().replace(/\s+/g, ' ')
  if (format === 'integer-list' && /^\[\s*[+-]?\d+(\s*,\s*[+-]?\d+)*\s*,?\s*\]$/.test(normalized)) {
    return JSON.stringify(normalized.match(/[+-]?\d+/g).map(Number))
  }
  if (format === 'number') {
    const plain = normalized.replace(/^[−–]\s*/, '-')
    return isDecimal(plain) ? String(Number(plain)) : normalized
  }
  return /^[+-]?\d+$/.test(normalized) ? String(Number(normalized)) : normalized
}

export function gradeAnswer(task, value) {
  const normalized = normalizeAnswer(value, task.format)
  const ok = task.accepted.includes(normalized)
  // A known wrong answer can name the misconception that produces it (Physics problem sets).
  const misconception = !ok && task.misconceptions?.[normalized]
  return {
    results: [{
      ok,
      label: 'Structured answer',
      category: task.category,
      ...(misconception ? { misconception } : {})
    }]
  }
}

