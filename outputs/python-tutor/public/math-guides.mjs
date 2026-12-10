import { physicsGuides, physicsStarts } from './math-physics-parts.mjs'

export const mathGuides = {
  linear: {
    'python-coordinates': {
      heading: 'Read a coordinate pair in Python',
      label: 'Learn to read move[0] and move[1]',
      lesson: 'lists-index',
      objective: 'math-vector-arithmetic',
      goal: 'Connect a move on the grid with the values Python reads from a list.',
      prose: [
        'A move is written as [horizontal, vertical]. Python counts list positions from zero, so move[0] reads the horizontal value and move[1] reads the vertical value.',
        'In def vertical_component(move), move receives the list passed in. The return line sends just its vertical component to print. In Scale a grid move, the same two lookups supply the coordinates before each is multiplied.'
      ],
      example: { code: 'def vertical_component(move):\n    return move[1]\n\nprint(vertical_component([5, -3]))', observed: '-3' },
      prompt: 'Predict the number printed. Which list position does the function read?',
      answer: 'The input is [5, −3]. Position 1 holds −3, so the function returns −3. Changing only the horizontal component leaves this result alone.',
      trace: { columns: ['Position', 'Expression', 'Entry in [5, −3]'],
        rows: [['Horizontal, index 0', 'move[0]', '5'], ['Vertical, index 1', 'move[1]', '−3']] },
      practice: 'math-linear-scale-opening'
    },
    'python-matrix': {
      heading: 'Read a matrix one row and column at a time',
      label: 'Learn to read a row and column in Python',
      lesson: 'py-combine-trace',
      objective: 'math-matrix-rows',
      goal: 'Read matrix[r][c] as two separate lookups and see how each row produces an output.',
      prose: [
        'The lesson stores [[2, 1], [0, −1]] as a list of two rows. With r = 1, matrix[r] selects [0, −1]. With c = 1, the second lookup selects −1 inside that row.',
        'The compact example uses sum to accumulate the products for one row. In this version, the inner loop updates total explicitly, and the outer loop appends that total once per row. The numbers and function match the matrix lesson.'
      ],
      example: { code: 'def transform(matrix, vector):\n    result = []\n    for r in range(2):\n        total = 0\n        for c in range(2):\n            total += matrix[r][c] * vector[c]\n        result.append(total)\n    return result\n\nprint(transform([[2, 1], [0, -1]], [4, 3]))', observed: '[11, -3]' },
      prompt: 'Find matrix[1][1]. Predict its contribution when vector[1] is 3.',
      answer: 'The selected value is −1, so the product is −3. The other term in that row is 0 × 4. That makes the second output −3.',
      trace: { columns: ['Matrix row', 'Column 0', 'Column 1'],
        rows: [['Row 0', '2', '1'], ['Row 1, selected', '0', '−1, selected entry']], selected: [1, 2] },
      practice: 'math-linear-row-lab'
    }
  },
  calculus: {
    'python-readings': {
      heading: 'Read the time and position in a pair',
      label: 'Learn to read time and position in Python',
      lesson: 'lists-index',
      objective: 'math-average-rate',
      goal: 'Keep the two list positions and their units straight before calculating a rate.',
      prose: [
        'One reading stores [time, position]. Index 0 is time in seconds. Index 1 is position in metres. In last[1] − first[1], both entries use index 1 so the program subtracts metres from metres.',
        'The tiny function below returns only the change in position. In the guided exercise you will also subtract the two times, then use that duration to turn a change in metres into a rate.'
      ],
      example: { code: 'def position_change(first, last):\n    return last[1] - first[1]\n\nprint(position_change([2, 8], [5, 2]))', observed: '-6' },
      prompt: 'Predict the value, sign, and units returned by position_change.',
      answer: 'The two positions are 8 m and 2 m. The change is −6 m. This function returns that signed change before any division.',
      trace: { columns: ['Reading', 'Time at index 0', 'Position at index 1'],
        rows: [['first', '2 s', '8 m'], ['last', '5 s', '2 m']] },
      practice: 'math-calc-average-opening'
    },
    'python-intervals': {
      heading: 'Pair neighboring readings and keep a running total',
      label: 'Learn how Python pairs readings and adds changes',
      lesson: 'loops-total',
      objective: 'math-signed-accumulation',
      goal: 'Find one interval’s width from its two timestamps and see what a running total stores.',
      prose: [
        'Each reading is [time in seconds, velocity in metres per second]. For i = 1, readings[i − 1] is the first reading and readings[i] is the second. The next visit shares that second reading and pairs it with the third.',
        'Index 0 gives each timestamp. Subtract the earlier time from the later one to get the width in seconds. This example holds the earlier velocity constant for its interval. Its running total measures signed displacement in metres.'
      ],
      example: { code: 'readings = [[1, 4], [3, -1], [6, 2]]\ntotal_m = 0\nfor i in range(1, len(readings)):\n    earlier = readings[i - 1]\n    later = readings[i]\n    width_s = later[0] - earlier[0]\n    total_m += width_s * earlier[1]\n    print(width_s, total_m)', observed: '2 8\n3 5' },
      prompt: 'Predict the width and running total on the second visit. What happens to the total when the earlier velocity is negative?',
      answer: 'The second width is 6 − 3 = 3 s, and the starting velocity is −1 m/s. This visit adds −3 m to the previous 8 m, leaving 5 m.',
      trace: { columns: ['Neighboring readings', 'Width', 'Signed change', 'Total'],
        rows: [['[1, 4] and [3, −1]', '2 s', '+8 m', '8 m'], ['[3, −1] and [6, 2]', '3 s', '−3 m', '5 m']] },
      practice: 'math-calc-rectangle-lab'
    }
  },
  discrete: {
    'python-conditions': {
      heading: 'Evaluate a condition in Python',
      label: 'See how Python evaluates and, or, and not',
      lesson: 'conditionals-logic',
      objective: 'math-logic-truth-tables',
      goal: 'Connect one row of a truth table with the value Python computes for a condition.',
      prose: [
        'Python’s True and False are the two truth values. The words and, or, and not combine them as a truth table does, and parentheses group a condition the way they group arithmetic.',
        'The function below returns the value of one compound condition. Each call with a pair of arguments evaluates one row of its table. The exercise Evaluate an if–then promise asks for a different condition built from the same three words.'
      ],
      example: { code: 'def neither(p, q):\n    return not (p or q)\n\nprint(neither(False, False), neither(True, False))', observed: 'True False' },
      prompt: 'Predict both printed values. Which rows of the truth table do the two calls evaluate?',
      answer: 'With both false, p or q is false, and not makes it True. With p true, p or q is true, and not makes it False. Each call evaluates one row of the table for not (p or q).',
      trace: { columns: ['Call', 'p or q', 'not (p or q)'],
        rows: [['neither(False, False)', 'False', 'True'], ['neither(True, False)', 'True', 'False']] },
      practice: 'math-discrete-implies-opening'
    },
    'python-search-window': {
      heading: 'Check every item in a slice',
      label: 'See how Python checks an invariant with all()',
      lesson: 'py-search-half',
      objective: 'math-loop-invariant',
      goal: 'Use slices and all() to test a statement about every item before lo or from hi onward.',
      prose: [
        'items[:lo] is the slice of positions before lo, and items[hi:] is the slice from hi to the end. Either slice can be empty.',
        'all() returns True when every value it receives is true. Given nothing, it returns True, matching the vacuous truth of a statement about an empty region. That lets a program check a search invariant at any moment, including before the first pass.'
      ],
      example: { code: 'items = [3, 8, 12, 15, 21, 30, 42]\nlo, hi = 4, 5\nprint(items[:lo], all(x < 21 for x in items[:lo]))\nprint(items[hi:], all(x >= 21 for x in items[hi:]))\nprint(all(x < 21 for x in items[:0]))', observed: '[3, 8, 12, 15] True\n[30, 42] True\nTrue' },
      prompt: 'Predict the three lines. Which slice is empty in the last line, and why is the result still True?',
      answer: 'Positions 0–3 hold 3, 8, 12 and 15, all smaller than 21. Positions 5 and 6 hold 30 and 42, both at least 21. items[:0] is empty, so no item can break the condition and all() returns True.',
      trace: { columns: ['Expression', 'Slice', 'Result'],
        rows: [['items[:lo]', '[3, 8, 12, 15]', 'all < 21: True'], ['items[hi:]', '[30, 42]', 'all ≥ 21: True'], ['items[:0]', '[]', 'True, vacuously']] },
      practice: 'math-book-discrete-window'
    },
    'python-sorted-middle': {
      heading: 'Sort a list and read its middle',
      label: 'Learn to sort a list and take its halves in Python',
      lesson: 'lists-index',
      objective: 'math-measurement-spread',
      goal: 'Sort a copy of the runs, find the middle position with //, and cut the sorted list into a lower and an upper half.',
      prose: [
        'sorted(runs) returns a new list holding the same values in increasing order and leaves runs as it was. len(s) // 2 is the position of the middle item when the length is odd, and of the second of the two middle items when it is even, because positions start at 0.',
        'A slice copies part of a list: s[:k] holds the first k items and s[len(s) - k:] the last k. With k = len(s) // 2, the two slices are the lower and upper halves, and for an odd length the middle item is in neither of them.'
      ],
      example: { code: 'runs = [12, 30, 11, 13, 12]\ns = sorted(runs)\nhalf = len(s) // 2\nprint(runs, s)\nprint(half, s[half])\nprint(s[:half], s[len(s) - half:])', observed: '[12, 30, 11, 13, 12] [11, 12, 12, 13, 30]\n2 12\n[11, 12] [13, 30]' },
      prompt: 'Predict all three lines. Which position holds the middle value, and which halves leave it out?',
      answer: 'sorted puts the runs in order without changing runs. There are 5 runs, so half = 5 // 2 = 2 and s[2] = 12 is the middle. The halves are the first two and the last two runs; the middle 12 is in neither.',
      trace: { columns: ['Expression', 'Value'],
        rows: [['sorted(runs)', '[11, 12, 12, 13, 30]'], ['len(s) // 2', '2'], ['s[2]', '12'], ['s[:2]', '[11, 12]'], ['s[5 - 2:]', '[13, 30]']] },
      practice: 'math-book-discrete-flag-runs'
    },
    'python-transitions': {
      heading: 'Follow a table of next states in Python',
      label: 'Learn to look up a next state in Python',
      lesson: 'text-dict',
      objective: 'math-state-machine',
      goal: 'Read step[state][symbol] as two lookups and carry the state through a loop.',
      prose: [
        'step["even"] selects the inner dictionary for the even state. step["even"]["1"] then selects the next state for the symbol 1. The first pair of brackets picks a row of the table and the second picks a column.',
        'The loop replaces state on every symbol, so each lookup uses the state the previous lookup produced. Printing state inside the loop shows the whole path.'
      ],
      example: { code: 'step = {"even": {"0": "even", "1": "odd"}, "odd": {"0": "odd", "1": "even"}}\nstate = "even"\nfor symbol in "110":\n    state = step[state][symbol]\n    print(symbol, state)', observed: '1 odd\n1 even\n0 even' },
      prompt: 'Predict the state after each symbol. Which row of the table does the second 1 use?',
      answer: 'The first 1 moves even to odd. The second 1 is looked up in the odd row, the current state, and moves back to even. The 0 leaves even alone.',
      trace: { columns: ['Symbol', 'Lookup', 'New state'],
        rows: [['1', 'step["even"]["1"]', 'odd'], ['1', 'step["odd"]["1"]', 'even'], ['0', 'step["even"]["0"]', 'even']], selected: [1, 1] },
      practice: 'math-discrete-keypad-lab'
    }
  },
  'number-theory': {
    'python-remainder-test': {
      heading: 'Test for a zero remainder',
      label: 'See how Python tests whether one number divides another',
      lesson: 'loops-filter',
      objective: 'nt-divisibility',
      goal: 'Read b % a == 0 as “a divides b”, and see why 0 needs its own test.',
      prose: [
        'b % a is the remainder when b is divided by a. It is 0 exactly when a divides b, so b % a == 0 is a divisibility test, the same test the even-number filter uses with a = 2.',
        'Python cannot divide by 0, so b % 0 raises ZeroDivisionError. The definition of divides still answers that case: 0 divides b only when b is 0. Test a == 0 first.'
      ],
      example: { code: 'for a, b in [(3, 12), (5, 12), (4, 0)]:\n    print(a, b, b % a, b % a == 0)', observed: '3 12 0 True\n5 12 2 False\n4 0 0 True' },
      prompt: 'Predict the remainder and the test on each line. Why is the last line True?',
      answer: '12 = 4 × 3 leaves 0, and 12 = 2 × 5 + 2 leaves 2. 0 = 0 × 4 leaves 0, so 4 divides 0. Every nonzero number divides 0.',
      trace: { columns: ['a', 'b', 'b % a', 'a divides b'],
        rows: [['3', '12', '0', 'True'], ['5', '12', '2', 'False'], ['4', '0', '0', 'True']] },
      practice: 'math-nt-divides-opening'
    },
    'python-pair-update': {
      heading: 'Replace a pair in one step',
      label: 'See how Python updates two names at once',
      lesson: 'py-search-half',
      objective: 'nt-gcd-euclid',
      goal: 'Read a, b = b, a % b as one step that uses the old pair, and repeat it while b is not 0.',
      prose: [
        'The halving search set two names at once with lo, hi = 0, len(items). The same form can use the names on both sides. Python works out b and a % b from the current values first, then assigns both.',
        'while b: keeps going while b is not 0. Each pass makes b smaller, so the loop ends.'
      ],
      example: { code: 'a, b = 84, 36\nwhile b:\n    a, b = b, a % b\n    print(a, b)', observed: '36 12\n12 0' },
      prompt: 'Predict both lines. Which value of a does the second pass use to compute a % b?',
      answer: 'The first pass gives (36, 84 % 36) = (36, 12). The second uses a = 36 and b = 12, giving (12, 0), and the loop stops with the gcd 12 in a.',
      trace: { columns: ['Pass', 'Old a, b', 'New a, b'],
        rows: [['1', '84, 36', '36, 12'], ['2', '36, 12', '12, 0']] },
      practice: 'math-nt-square-cuts-lab'
    },
    'python-row-update': {
      heading: 'Combine two rows of three numbers',
      label: 'See how Python builds the next row of extended Euclid',
      lesson: 'py-search-half',
      objective: 'nt-bezout',
      goal: 'Keep two rows as tuples, build the next row from both, and shift the pair along in one assignment.',
      prose: [
        'A tuple such as (42, 1, -2) keeps three numbers together, and old[0] reads its first entry. The next row subtracts q times the newer row from the older one, entry by entry.',
        'old, new = new, (…) moves the newer row into old and the fresh row into new in one step, so neither row is lost.'
      ],
      example: { code: 'old, new = (30, 1, 0), (12, 0, 1)\nq = old[0] // new[0]\nold, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])\nprint(q, old, new)', observed: '2 (12, 0, 1) (6, 1, -2)' },
      prompt: 'Predict q and both rows. Check that the new row keeps 30·s + 12·t = r.',
      answer: 'q = 30 // 12 = 2. The new row is (30 − 24, 1 − 0, 0 − 2) = (6, 1, −2), and 30 × 1 + 12 × (−2) = 6. The old row is now (12, 0, 1).',
      trace: { columns: ['Entry', 'Older', 'Newer', 'Older − 2 × newer'],
        rows: [['r', '30', '12', '6'], ['s', '1', '0', '1'], ['t', '0', '1', '−2']] },
      practice: 'math-book-nt-bezout'
    },
    'python-mark-list': {
      heading: 'Mark entries in a list of True and False',
      label: 'See how Python crosses out the multiples of a number',
      lesson: 'loops-filter',
      objective: 'nt-primes',
      goal: 'Keep one True or False per number, set the multiples of p to False with a stepped range, and read the survivors back with a filter.',
      prose: [
        'A list such as [True] * 11 holds one flag for each number from 0 to 10, and flags[k] is the flag for k. range(start, stop, step) counts in steps, so range(9, 11, 3) gives only 9 and range(4, 11, 2) gives 4, 6, 8 and 10.',
        'Setting flags[m] = False inside a loop over a stepped range crosses out every multiple at once. A list comprehension with a condition then keeps the numbers still marked True, just like the even-number filter.'
      ],
      example: { code: 'flags = [True] * 11\nfor m in range(4, 11, 2):\n    flags[m] = False\nprint([k for k in range(2, 11) if flags[k]])', observed: '[2, 3, 5, 7, 9]' },
      prompt: 'Predict the list. Which number is left that is not prime, and which step of the sieve would remove it?',
      answer: 'The loop crosses out 4, 6, 8 and 10, leaving 2, 3, 5, 7 and 9. 9 = 3 × 3 is not prime; the sieve’s next step, for p = 3, starts at 3 × 3 = 9 and removes it.',
      trace: { columns: ['m', 'flags[m] after'],
        rows: [['4', 'False'], ['6', 'False'], ['8', 'False'], ['10', 'False']] },
      practice: 'math-book-nt-primes-up-to'
    },
    'python-divide-out': {
      heading: 'Divide out a factor as often as it goes',
      label: 'See how a while loop removes every copy of a factor',
      lesson: 'py-search-half',
      objective: 'nt-factorization',
      goal: 'Use while n % d == 0 to divide n by d repeatedly, recording d each time, and see why if would stop after one copy.',
      prose: [
        'n //= d replaces n by the whole-number quotient. While n % d == 0 is true, d still divides what is left, so the loop keeps going until every copy of d is gone.',
        'An if runs its body at most once. With if, 360 would lose only one factor 2 and keep the other two, so a later d such as 4 would divide it and slip into the list.'
      ],
      example: { code: 'n, found = 360, []\nwhile n % 2 == 0:\n    found.append(2)\n    n //= 2\nprint(found, n)', observed: '[2, 2, 2] 45' },
      prompt: 'Predict the list and the n left over. How many passes does the loop make, and why does it stop?',
      answer: '360 → 180 → 90 → 45, so three passes add three 2s. 45 % 2 is 1, so the condition is false and the loop stops with n = 45.',
      trace: { columns: ['Pass', 'n before', 'n % 2', 'n after'],
        rows: [['1', '360', '0', '180'], ['2', '180', '0', '90'], ['3', '90', '0', '45'], ['check', '45', '1', 'stop']] },
      practice: 'math-book-nt-factor'
    },
    'python-letter-numbers': {
      heading: 'Turn letters into numbers and back',
      label: 'See how ord and chr move between letters and 0 to 25',
      lesson: 'text-normalize',
      objective: 'nt-residues',
      goal: 'Use ord(ch) − 65 to number a capital letter from 0 to 25, and chr(n + 65) to turn a number back into a letter.',
      prose: [
        'Every character has a code number. ord(\'A\') is 65, ord(\'B\') is 66 and so on up to ord(\'Z\') = 90, so ord(ch) − 65 numbers the capitals from 0 to 25. chr does the opposite: chr(65) is \'A\'.',
        'Doing arithmetic on the number and reducing it with % 26 keeps it between 0 and 25, so chr(n % 26 + 65) is always a capital letter, even after adding a key that runs past Z.'
      ],
      example: { code: 'for ch in \'AYZ\':\n    x = ord(ch) - 65\n    print(ch, x, (x + 3) % 26, chr((x + 3) % 26 + 65))', observed: 'A 0 3 D\nY 24 1 B\nZ 25 2 C' },
      prompt: 'Predict each line. Why does Y become B rather than a symbol after Z?',
      answer: 'Y is 24, and 24 + 3 = 27 ≡ 1 (mod 26), which is B. Without % 26, chr(27 + 65) would be chr(92), a backslash, not a letter.',
      trace: { columns: ['ch', 'ord(ch) − 65', '+ 3, mod 26', 'Letter'],
        rows: [['A', '0', '3', 'D'], ['Y', '24', '1', 'B'], ['Z', '25', '2', 'C']] },
      practice: 'math-book-nt-crack-shift'
    },
    'python-value-error': {
      heading: 'Catch the error when an inverse does not exist',
      label: 'See how try and except handle pow(a, -1, m)',
      lesson: 'debugging-errors',
      objective: 'nt-inverse',
      goal: 'Call pow(a, -1, m) inside try, and use except ValueError to handle a number that has no inverse.',
      prose: [
        'pow(a, -1, m) returns the inverse of a modulo m when gcd(a, m) = 1. When there is none, Python raises ValueError instead of returning a wrong number.',
        'A try block runs code that might fail. If it raises ValueError, Python jumps to the matching except block and carries on from there, so one bad value does not stop the program.'
      ],
      example: { code: 'for a in [7, 13]:\n    try:\n        print(a, pow(a, -1, 26))\n    except ValueError:\n        print(a, \'has no inverse mod 26\')', observed: '7 15\n13 has no inverse mod 26' },
      prompt: 'Predict both lines. Which line inside try never finishes for a = 13?',
      answer: 'For 7, pow returns 15, since 7 × 15 = 105 ≡ 1. For 13, pow raises ValueError before print can run, so Python runs the except block instead.',
      trace: { columns: ['a', 'gcd(a, 26)', 'pow(a, -1, 26)', 'Printed'],
        rows: [['7', '1', '15', '7 15'], ['13', '13', 'raises ValueError', '13 has no inverse mod 26']] },
      practice: 'math-book-nt-inverse'
    },
    'python-zip-total': {
      heading: 'Walk two lists together and add up',
      label: 'See how zip pairs each remainder with its modulus',
      lesson: 'loops-total',
      objective: 'nt-crt',
      goal: 'Use for r, m in zip(remainders, moduli) to take matching entries in step, and keep a running total.',
      prose: [
        'zip(a, b) pairs the first entry of a with the first of b, the second with the second, and so on. for r, m in zip(...) unpacks each pair into two names.',
        'A running total starts at 0 and grows on each pass with +=. In the Chinese Remainder construction each pass adds one remainder times its piece.'
      ],
      example: { code: 'remainders = [2, 3, 2]\npieces = [70, 21, 15]\nx = 0\nfor r, piece in zip(remainders, pieces):\n    x += r * piece\nprint(x, x % 105)', observed: '233 23' },
      prompt: 'Predict x after each pass, then the final line.',
      answer: 'x goes 0 → 140 → 203 → 233. Then 233 % 105 = 23, which leaves remainders 2, 3 and 2.',
      trace: { columns: ['Pass', 'r', 'piece', 'x after'],
        rows: [['1', '2', '70', '140'], ['2', '3', '21', '203'], ['3', '2', '15', '233']] },
      practice: 'math-book-nt-crt'
    },
    'python-square-bits': {
      heading: 'Test each bit of n inside a loop',
      label: 'See how % 2 reads the lowest bit and // 2 drops it',
      lesson: 'conditionals-logic',
      objective: 'nt-fast-power',
      goal: 'Use n % 2 to read the lowest bit of n, and n //= 2 to move on to the next bit, inside a while loop.',
      prose: [
        'n % 2 is 1 exactly when n is odd, so it reads the lowest binary digit. n //= 2 removes that digit, because floor division by 2 moves the binary expansion one place down.',
        'A while loop repeats until n is 0, which takes one pass for each binary digit of n. An if inside the loop decides whether to multiply on that pass.'
      ],
      example: { code: 'n = 13\nwhile n:\n    print(n, n % 2)\n    n //= 2', observed: '13 1\n6 0\n3 1\n1 1' },
      prompt: 'Predict each line. Why does the loop stop after the pass that prints 1 1?',
      answer: 'n becomes 1 // 2 = 0 after that pass, and while 0 is false, so the loop stops. The four passes are the four binary digits of 13, which is 1101.',
      trace: { columns: ['Pass', 'n before', 'n % 2', 'n after //= 2'],
        rows: [['1', '13', '1', '6'], ['2', '6', '0', '3'], ['3', '3', '1', '1'], ['4', '1', '1', '0']] },
      practice: 'math-book-nt-power'
    },
    'python-cycle-units': {
      heading: 'Loop over the units and print their powers',
      label: 'See how an if inside a for loop picks the units',
      lesson: 'loops-filter',
      objective: 'nt-fermat-euler',
      goal: 'Use for and if with math.gcd to pick out the units mod m, then print the powers of each unit mod m.',
      prose: [
        'math.gcd(a, m) == 1 is the test for a unit: a has an inverse mod m exactly when it shares no factor with m. The if keeps only those a, and the for loop visits each candidate in turn.',
        'Inside the loop, a list comprehension computes the first few powers with pow(a, k, m). Each line printed shows one unit’s cycle.'
      ],
      example: { code: 'import math\n\nfor a in range(2, 7):\n    if math.gcd(a, 7) == 1:\n        print(a, [pow(a, k, 7) for k in range(1, 4)])', observed: '2 [2, 4, 1]\n3 [3, 2, 6]\n4 [4, 2, 1]\n5 [5, 4, 6]\n6 [6, 1, 6]' },
      prompt: 'Predict each line. Which values in range(2, 7) would the if skip if the modulus were 6 instead of 7?',
      answer: 'With modulus 6, the if skips 2, 3 and 4, which share a factor with 6, and keeps only 5. With modulus 7 nothing is skipped, because 7 is prime.',
      trace: { columns: ['a', 'gcd(a, 7)', 'Kept by the if?', 'Powers a¹ to a³ mod 7'],
        rows: [['2', '1', 'yes', '2, 4, 1'], ['3', '1', 'yes', '3, 2, 6'], ['4', '1', 'yes', '4, 2, 1'], ['5', '1', 'yes', '5, 4, 6'], ['6', '1', 'yes', '6, 1, 6']] },
      practice: 'math-book-nt-phi'
    },
    'python-witness-loop': {
      heading: 'Stop a loop at the first witness',
      label: 'See how break ends a search loop early',
      lesson: 'py-search-half',
      objective: 'nt-primality',
      goal: 'Use a for loop over the bases, and stop as soon as one base shows the number is composite.',
      prose: [
        'A primality test over several bases needs only one failure to decide that n is composite. A break inside the loop leaves it at once, so the remaining bases are never tried.',
        'Each base runs the same check. If it passes, the loop moves on to the next base.'
      ],
      example: { code: 'def fermat_passes(n, a):\n    return pow(a, n - 1, n) == 1\n\nfor a in [2, 3, 5, 7]:\n    if not fermat_passes(91, a):\n        print("91 fails at base", a)\n        break', observed: '91 fails at base 2' },
      prompt: 'Predict the output. How many bases does the loop try for 91?',
      answer: 'One. Base 2 already fails, so break leaves the loop before base 3 is tried. A composite that only fails for a late base would make the loop run longer.',
      trace: { columns: ['a', 'fermat_passes(91, a)', 'Action'],
        rows: [['2', 'False', 'print, then break'], ['3', 'not reached', 'the loop has ended']] },
      practice: 'math-book-nt-miller-rabin'
    }
  }
}

export const mathNavigation = {
  linear: {
    applicationName: 'the display-grid application',
    applicationGoal: 'Combine two coordinate transforms into one rule that applies them in the correct order.',
    explanationLabel: 'See why matrix order matters',
    checkLabel: 'Check matrix order',
    diagnosticLabel: 'Check row and column indexing',
    readinessGuide: 'python-matrix',
    starts: [
      ['Start with signed numbers and simple arithmetic. The lesson introduces vectors and list positions. No Python experience required.', 'python-coordinates'],
      ['Know how to multiply matching coordinates and add the products. This lesson uses that dot product once per row.', 'python-matrix'],
      ['Know how a matrix turns one input vector into an output. Here the output of the first rule becomes the input of the second.', 'python-matrix'],
      ['Know that the columns of a matrix are where the unit arrows land. This lesson reads area and orientation from those two columns.', 'python-matrix'],
      ['Be able to compute a determinant and a matrix–vector product. Here you reverse a rule and use it to solve a system.', 'python-matrix'],
      ['Be able to solve a 2 × 2 system and say when det = 0 blocks it. Here the same idea solves any number of equations, one row operation at a time.', 'python-matrix'],
      ['Be able to set a determinant to zero and apply a matrix to a vector. Here you find the arrows a matrix only stretches and repeat the rule in a loop.', 'python-matrix'],
      ['Be able to take a dot product and solve a 2 × 2 system with an inverse. Here a few sums over the readings give the best-fit line.', 'python-matrix']
    ]
  },
  calculus: {
    applicationName: 'the survey cart application',
    applicationGoal: 'Estimate signed displacement from a survey cart’s unevenly spaced velocity readings.',
    explanationLabel: 'See how interval widths give displacement',
    checkLabel: 'Check interval width and sign',
    diagnosticLabel: 'Check running totals in Python',
    readinessGuide: 'python-intervals',
    starts: [
      ['Start with subtraction and division. The lesson introduces units, the position graph, and average velocity. No Python experience required.', 'python-readings'],
      ['Be able to divide a position change by elapsed time. Here you will shrink the interval and compare the resulting rates.', 'python-readings'],
      ['Read time in seconds and signed velocity in metres per second. This lesson gets a displacement in metres from each neighboring pair.', 'python-intervals'],
      ['Know the velocity of the s = t² cart at 2 s from the secant lesson. Here that rate predicts nearby positions.', 'python-readings'],
      ['Be able to make a tangent-line prediction and keep a running total. Here a loop repeats the prediction step after step.', 'python-intervals'],
      ['Be able to add trapezoid strips into a running total. Here you divide the next strip by its width and get the rate back.', 'python-intervals'],
      ['Know the tangent-line prediction and the halving search window. Here both find the time when a model reaches a target.', 'python-readings']
    ]
  },
  discrete: {
    applicationName: 'the door-controller application',
    applicationGoal: 'Decide whether a door controller’s event log is accepted, including logs that reach a missing transition.',
    explanationLabel: 'See how a machine accepts or rejects input',
    checkLabel: 'Check a state-machine trace',
    diagnosticLabel: 'Check nested dictionary lookups',
    readinessGuide: 'python-transitions',
    starts: [
      ['Start with statements that are true or false. The lesson introduces truth tables and Python’s and, or, and not. No Python experience required.', 'python-conditions'],
      ['Be able to evaluate a compound condition. An invariant is a condition on a loop’s variables that stays true after every pass.', 'python-search-window'],
      ['Know how a loop updates a variable from its previous value. Here each update looks up the next state in a table.', 'python-transitions'],
      ['Be able to list the rows of a truth table. Here you count rows, codes and orderings without listing them.', 'python-conditions'],
      ['Know how an invariant is kept by every pass of a loop. Induction uses the same argument to prove a statement for every n.', 'python-search-window'],
      ['Be able to count with the product rule. Here you count groups where order does not matter.', 'python-conditions'],
      ['Be able to divide whole numbers. Here you keep only the remainder and see Python’s // and % agree with it.', 'python-transitions'],
      ['Be able to write an induction proof. Here a rule defines each term and induction proves a formula for it.', 'python-search-window'],
      ['Know how a loop carries state through a dictionary. Here a queue and a dictionary of distances explore a graph.', 'python-transitions'],
      ['Be able to run breadth-first search with a queue. Here a queue of tasks with nothing left to wait for builds an order.', 'python-transitions'],
      ['Be able to find a remainder with % and count patterns with the product rule. Here a fixed number of bits makes every sum a remainder modulo 2ⁿ.', 'python-transitions'],
      ['Be able to write numbers in binary and fill in a truth table. Here the truth table runs on every bit of a number at once.', 'python-conditions'],
      ['Be able to sort a list and read the item in its middle. Here the middle of sorted timings, and of each half, summarises noisy measurements.', 'python-sorted-middle'],
      ['Know how an induction proof starts from a base case and that a ∣ b means b is a multiple of a. Here you prove a statement by showing its opposite leads to something impossible.', 'python-conditions']
    ]
  },
  'number-theory': {
    applicationName: 'the aspect-ratio application',
    applicationGoal: 'Reduce a screen size to its aspect ratio with Euclid’s algorithm.',
    explanationLabel: 'See why Euclid keeps the same gcd',
    checkLabel: 'Check a run of Euclid’s algorithm',
    diagnosticLabel: 'Check pair updates and while loops',
    readinessGuide: 'python-pair-update',
    starts: [
      ['Be able to divide whole numbers with a remainder, as in Calculate with remainders. The lesson introduces a ∣ b and Python’s % test.', 'python-remainder-test'],
      ['Know that a common divisor of a and b divides a − q·b, and know a loop invariant. Here that step becomes Euclid’s algorithm.', 'python-pair-update'],
      ['Be able to run Euclid’s algorithm by hand. Here each remainder carries two coefficients that rebuild it from the starting pair.', 'python-row-update'],
      ['Know that divisors pair up around √n, and the smallest-counterexample proof that every n ≥ 2 has a prime divisor. Here they become a primality test and Euclid’s proof.', 'python-mark-list'],
      ['Know the lemma from Bézout’s identity: n ∣ m·x with gcd(m, n) = 1 forces n ∣ x. Here it proves that factorisation into primes is unique.', 'python-divide-out'],
      ['Know congruence modulo m and Python’s % for negative numbers from Calculate with remainders. Here the remainders become a number system and a cipher.', 'python-letter-numbers'],
      ['Be able to run extended Euclid and work in ℤ/mℤ. Here a Bézout coefficient becomes an inverse, the way to divide modulo m.', 'python-value-error'],
      ['Be able to find an inverse modulo m and know unique factorisation. Here one inverse per modulus rebuilds a number from its remainders.', 'python-zip-total'],
      ['Be able to test whether a number is odd and halve it in a loop. Here the binary digits of the exponent drive each square and multiply.', 'python-square-bits'],
      ['Be able to filter a range with an if and a gcd. Here the units mod m are the numbers that pass, and their powers are printed.', 'python-cycle-units'],
      ['Know how break leaves a loop early. Here one failed base settles the question, so the remaining bases are never tried.', 'python-witness-loop']
    ]
  }
}

mathGuides['physics-maths'] = physicsGuides
mathNavigation['physics-maths'] = {
  applicationName: 'the time-to-terminal-speed application',
  applicationGoal: 'Solve a drag equation for the time to reach a fraction of terminal speed, without stepping it numerically.',
  explanationLabel: 'See how the lessons set up the mathematics',
  checkLabel: 'Check a relaxation equation',
  diagnosticLabel: 'Check math.exp and a stepping loop',
  readinessGuide: 'python-euler-loop',
  starts: physicsStarts
}

const indexing = ['lists-index', 'Read how Python counts list positions']
const dictionaries = ['text-dict', 'Read how Python looks up a dictionary entry']
const accumulation = ['loops-total', 'Read how a loop keeps a running total']

const intervalUpdate = [
  'start_s, start_v = readings[i - 1]',
  'end_s, end_v = readings[i]',
  'width_s = end_s - start_s',
  'change_m = width_s * (start_v + end_v) / 2',
  'total_m += change_m',
]

const sampledVelocity = {
  code: [
    'readings = [[0, -2], [1, 0], [4, 2]]',
    'total_m = 0',
    'for i in range(1, len(readings)):',
    ...intervalUpdate.map(line => '    ' + line),
    '    print(width_s, change_m, total_m)',
  ].join('\n'),
  observed: '1 -1.0 -1.0\n3 3.0 2.0',
  caption: 'Each output line shows width (s), signed contribution (m), then running total (m).'
}

export const mathCodeNotes = {
  'math-vector-arithmetic': {
    cue: ['a[0] and a[1]', 'Read the horizontal and vertical parts of a, in that order.'],
    label: 'See how Python reads the second coordinate',
    explanation: 'For a = [3, −2], a[0] reads 3 and a[1] reads −2. Python starts counting positions at zero. The scaling line multiplies each component separately and puts the results back in the same order.',
    python: indexing
  },
  'math-linear-scale-opening': {
    cue: ['[horizontal, vertical]', 'move[0] reads the first component. move[1] reads the second.'],
    label: 'See how Python reads the second coordinate',
    prompt: 'Predict both results for move = [0, 3] and factor = 2. What should the new vertical component be? What will it be if both lines read move[0]?',
    run: {
      label: 'Run coordinate comparison',
      code: [
        'move = [0, 3]',
        'factor = 2',
        'print("Read index 0 twice:", [move[0] * factor, move[0] * factor])',
        'print("Read both positions:", [move[0] * factor, move[1] * factor])',
      ].join('\n'),
      observed: 'Read index 0 twice: [0, 0]\nRead both positions: [0, 6]',
      caption: 'This example runs separately from your editor.',
      explanation: 'Both horizontal products are zero. The first version reads that same zero for the vertical product. Index 1 holds 3, so reading it gives 3 × 2 = 6 in the vertical slot.'
    },
    python: indexing
  },
  'math-matrix-rows': {
    cue: ['matrix[r][c] * vector[c]', 'Read weight c from row r, then multiply it by coordinate c of the input.'],
    highlight: 'matrix[r][c] * vector[c]',
    label: 'Trace an entry into the output',
    prompt: 'Find matrix[1][1] in the table. Which input does it multiply, and which output slot receives the product?',
    trace: mathGuides.linear['python-matrix'].trace,
    explanation: 'matrix[1] selects the second row [0, −1]. matrix[1][1] picks −1 in that row, and vector[1] supplies 3. Its product is −3. The same row also contributes 0 × 4, so the returned list has −3 at index 1. Row 0 produces the entry at index 0 separately.',
    loop: {
      ...mathGuides.linear['python-matrix'].example,
      label: 'Run the plain loop',
      caption: 'The inner loop adds the same products that sum reads for each row. The outer loop appends each row’s total in the order that the outer list expression builds its entries.'
    },
    python: indexing,
    reading: ['math-compose-order', 'See why transformation order matters']
  },
  'math-linear-row-lab': {
    cue: ['row = rule[0]', 'This picks one row. row[0] and row[1] then read its two weights.'],
    label: 'See how one row produces one coordinate',
    explanation: 'In the sample, rule[0] is [2, 3] and the move is [4, 1]. The first coordinate combines this row’s two products, 2 × 4 and 3 × 1. That gives 11. To trace the other coordinate, start with the other row and keep the same move.',
    python: indexing
  },
  'math-compose-order': {
    cue: ['transform(h, transform(s, v))', 'The inner call scales v. Its result becomes the move passed to the outer shear.'],
    label: 'Compare the two orders',
    prompt: 'Start at (1, 3). Predict the intermediate move and the final move for each order. When does doubling x also double the contribution from y?',
    explanation: 'Scale first to get (2, 3), then add 3 to x to get (5, 3). Shear first to get (4, 3), then double that x to get (8, 3). Only the second order doubles the already-added 3.',
    reading: ['math-compose-order', 'See why transformation order matters']
  },
  'math-signed-accumulation': {
    cue: ['trap_m += width_s * (start + end) / 2', 'In the refinement example, this multiplies the average of two signed velocities by the interval width and adds the result to the running displacement.'],
    highlight: 'trap_m += width_s * (start + end) / 2',
    label: 'Step through unequal intervals',
    prompt: 'Use the three samples from the lesson, at 0 s, 1 s, and 4 s. Predict the sign of each interval’s contribution and the final displacement. Which interval has more influence?',
    run: { ...sampledVelocity, label: 'Run the sampled-velocity example' },
    excerpt: intervalUpdate.join('\n'),
    steps: [
      {
        pair: 'readings[0] and readings[1]',
        rows: [['Timestamps', '0 s → 1 s'], ['Width', '1 − 0 = 1 s'], ['Endpoint velocities', '−2 m/s and 0 m/s'], ['Signed contribution', '1 × (−2 + 0) / 2 = −1 m'], ['Running total', '0 + (−1) = −1 m']]
      },
      {
        pair: 'readings[1] and readings[2]',
        rows: [['Timestamps', '1 s → 4 s'], ['Width', '4 − 1 = 3 s'], ['Endpoint velocities', '0 m/s and +2 m/s'], ['Signed contribution', '3 × (0 + 2) / 2 = +3 m'], ['Running total', '−1 + 3 = +2 m']]
      },
    ],
    explanation: 'Here the timestamps are stored in the rows, so width_s is computed again for every pair. In the refinement example above, the intervals within one run have the same width. Both examples use the same trapezoid update.',
    python: accumulation,
    reading: ['math-signed-accumulation', 'See why a trapezoid fits straight-line velocity']
  },
  'math-calc-rectangle-lab': {
    cue: ['total_m += value * step_s', 'Add this interval’s signed displacement to the total in metres.'],
    label: 'Trace a signed contribution into the total',
    prompt: 'For the sample [2, −4, 6], with 0.5 seconds between readings, mark the two intervals and predict when the total first becomes negative.',
    trace: {
      columns: ['Interval from the first reading', 'Left velocity', 'Change', 'Total'],
      rows: [['0 s → 0.5 s', '+2 m/s', '+1 m', '1 m'], ['0.5 s → 1 s', '−4 m/s', '−2 m', '−1 m']]
    },
    explanation: 'This lab holds the left velocity constant for each interval. The final reading of 6 m/s ends the second interval. There is no later endpoint to pair with it. A trapezoid instead uses both endpoint velocities to approximate the motion between readings.',
    python: accumulation,
    reading: ['math-signed-accumulation', 'See why a trapezoid fits straight-line velocity']
  },
  'math-state-machine': {
    cue: ['state = step[state][symbol]', 'Pick the row for the current state, then the entry for this symbol, and replace state with it.'],
    highlight: 'state = step[state][symbol]',
    label: 'Trace one lookup into the next',
    prompt: 'For the input 1011, write the state before each symbol. Which row of step does the third symbol use?',
    trace: {
      columns: ['Symbol', 'Row used', 'Entry', 'New state'],
      rows: [['1', 'step["even"]', '"1"', 'odd'], ['0', 'step["odd"]', '"0"', 'odd'], ['1', 'step["odd"]', '"1"', 'even'], ['1', 'step["even"]', '"1"', 'odd']]
    },
    explanation: 'The right-hand side is evaluated first, using the old state. The assignment then replaces state, so the next symbol is looked up in the new row. The third symbol reads the odd row because the 0 before it left the machine in odd.',
    python: dictionaries,
    reading: ['math-state-machine', 'See what a state must remember']
  },
  'math-discrete-keypad-lab': {
    cue: ['visited.append(step[start][key])', 'This looks up every key in the start row. The lock’s next row depends on the state the last key produced.'],
    label: 'See why each key needs the current state',
    prompt: 'Predict both lists for keys A, B from idle: one that looks up every key in the idle row, and one that carries the state forward.',
    run: {
      label: 'Run the two lookups',
      code: [
        'step = {"idle": {"A": "armed", "B": "idle"}, "armed": {"A": "armed", "B": "open"}, "open": {"A": "open", "B": "open"}}',
        'print("Start row every time:", [step["idle"][key] for key in ["A", "B"]])',
        'state = "idle"',
        'path = []',
        'for key in ["A", "B"]:',
        '    state = step[state][key]',
        '    path.append(state)',
        'print("Carry the state:", path)',
      ].join('\n'),
      observed: "Start row every time: ['armed', 'idle']\nCarry the state: ['armed', 'open']",
      caption: 'This example runs separately from your editor.',
      explanation: 'Both versions agree on the first key. For B, the idle row says idle, but the lock is already armed, and the armed row says open. Only the carried state reaches open.'
    },
    python: dictionaries,
    reading: ['math-state-machine', 'See what a state must remember']
  }
}
