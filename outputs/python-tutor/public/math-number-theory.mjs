import { codingTask, mathBlock, mathCheck } from './math-linear.mjs'

// Number Theory and Cryptography, Part A: divisibility and the greatest common divisor.
// Plan and sources: research/roadmap-plan/number-theory-crypto.md. Every later part builds on these three blocks.
const skill = 'math-number-theory'
const divisibility = 'nt-divisibility', euclid = 'nt-gcd-euclid', bezout = 'nt-bezout'

export const courseNote = 'This course shows how the mathematics behind cryptography works. Its keys are small enough that you can see every step and break them. Real systems use far larger keys, padding schemes, carefully generated randomness, code that does not leak timing, and libraries reviewed by specialists. Never use code from this course to protect real data.'

const pairs = n => [
  'import math',
  '',
  'n = ' + n,
  'for d in range(1, math.isqrt(n) + 1):',
  '    if n % d == 0:',
  '        print(d, n // d)',
  'print("checked up to", math.isqrt(n))'
].join('\n')

const euclidRun = (a, b, update = '    a, b = b, a % b') => [
  'a, b = ' + a + ', ' + b,
  'while b:',
  '    print(a, b, a % b)',
  update,
  'print("gcd", a)'
].join('\n')

const extended = [
  'a, b = 252, 105',
  'old = (a, 1, 0)',
  'new = (b, 0, 1)',
  'while new[0]:',
  '    q = old[0] // new[0]',
  '    old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])',
  '    print(q, new, a * new[1] + b * new[2] == new[0])',
  'g, s, t = old',
  'print(g, s, t, a * s + b * t)',
  'print(a // g * b)'
].join('\n')

const blocks = [
  mathBlock(divisibility, 'Decide when one number divides another', [
    'For whole numbers a and b, a divides b when b = k × a for some whole number k. It is written a ∣ b with a vertical bar, and read “a divides b”. So 3 ∣ 12 because 12 = 4 × 3, and 5 ∤ 12. The bar makes a statement, true or false, and not a number: 12 ÷ 3 is the number 4, while 3 ∣ 12 is the claim that the division leaves nothing over. Notice the order. 3 ∣ 12 is true and 12 ∣ 3 is false. In Python, a ∣ b for a ≠ 0 is the test b % a == 0.',
    'The definition settles the odd cases without any extra rules. Every a divides 0, because 0 = 0 × a. But 0 divides only 0, because k × 0 is always 0. Signs do not matter: −3 ∣ 12, since 12 = (−4) × (−3). And 1 and n always divide n.',
    'The most useful fact in this course comes straight from the definition. If d ∣ a and d ∣ b, then d divides a·x + b·y for any whole numbers x and y. Write a = d·j and b = d·k. Then a·x + b·y = d·(j·x + k·y), a multiple of d. For example, any number that divides both 84 and 36 must also divide 84 − 2 × 36 = 12. The next lesson builds Euclid’s algorithm on exactly this step.',
    'The definition also lets you read divisibility from how a number is built, with no arithmetic. Is n = 3² × 5 × 7 divisible by 15? Regroup it as n = (3 × 5) × (3 × 7) = 15 × 21. That is the definition, with k = 21, so 15 ∣ n. Multiplying out to 315 and dividing would give the same answer the long way.',
    'Divisors come in pairs. If d ∣ n then n = d × (n / d), so n / d is a divisor too, and of the two, one is at most √n: if both were larger, their product would be larger than n. A search therefore only needs to try d from 1 up to √n, which Python gives as math.isqrt(n), the whole-number square root. Each hit gives two divisors, except when d × d = n, where the pair is one number twice. The program prints each pair for n = 36.'
  ], pairs(36), '1 36\n2 18\n3 12\n4 9\n6 6\nchecked up to 6',
  ['n = 3² × 5 × 7. Is n divisible by 15?', ['Yes, because n = 15 × (3 × 7)', 'No, because 15 is not one of the factors listed', 'You cannot tell without multiplying n out'], 0,
    'Regrouping gives n = (3 × 5) × (3 × 7) = 15 × 21. That is the definition of 15 ∣ n, with k = 21, and needs no multiplication.'],
  { predict: 'Before running, predict every pair the loop prints for 36. Which pair has the same number twice, and why does the loop stop at 6?',
    columns: ['d', '36 % d', 'd ∣ 36?', 'Partner 36 // d'],
    rows: [['1', '0', 'yes', '36'], ['2', '0', 'yes', '18'], ['3', '0', 'yes', '12'], ['4', '0', 'yes', '9'], ['5', '1', 'no', '—'], ['6', '0', 'yes', '6, the same number']],
    mistakes: { 1: 'A factorisation does not have to show 15 as one factor. 3 × 5 is inside it, and grouping those two factors shows 15 ∣ n.', 2: 'The definition only asks for some k with n = 15 × k. Regrouping the factors finds k = 3 × 7 without computing n.' },
    experiment: { prompt: 'Only n changes. Before running, predict how many pairs each n gives and where the loop stops.', inputs: [
      { id: 'thirty-five', label: 'n = 35 · not a square', code: pairs(35), observed: '1 35\n5 7\nchecked up to 5',
        explanation: 'math.isqrt(35) is 5, because 5 × 5 = 25 ≤ 35 < 36. The divisor 7 is above √35 and is found as the partner of 5. Four divisors, two pairs, and no repeated number.' },
      { id: 'thirty-seven', label: 'n = 37 · a prime', code: pairs(37), observed: '1 37\nchecked up to 6',
        explanation: 'No d from 2 to 6 divides 37, and any divisor above 6 would need a partner below 6. So 37 has only the divisors 1 and itself: it is prime. Part B builds on this test.' }
    ] },
    reflection: { question: 'The loop stops at √n. Could it miss a divisor larger than √n?', answer: 'No. A divisor d larger than √n has the partner n / d, which is smaller than √n, so the loop meets the partner and prints d beside it. Only the pair where both numbers equal √n needs care, and the loop prints it once, as 6 6 for 36.' } }),
  mathBlock(euclid, 'Find the greatest common divisor with Euclid’s algorithm', [
    'The common divisors of 84 and 36 are 1, 2, 3, 4, 6 and 12. The largest, 12, is their greatest common divisor, written gcd(84, 36). Listing divisors finds it for small numbers, but it needs about √n trials, and cryptography works with numbers hundreds of digits long. Euclid’s algorithm, written down around 300 BC, finds the gcd in a few dozen steps even then.',
    'It rests on one fact. Divide a by b ≥ 1 to get a = q × b + r with 0 ≤ r < b, so r is a % b. Any d that divides a and b also divides r = a − q × b, by the combination rule from the last lesson. Any d that divides b and r also divides a = q × b + r. So the pairs (a, b) and (b, r) have exactly the same common divisors, and gcd(a, b) = gcd(b, a % b). At the other end, gcd(a, 0) = a, because every number divides 0.',
    'The algorithm replaces (a, b) with (b, a % b) until b is 0, then answers a. The invariant is that the gcd of the pair never changes, so the last a is the gcd of the first pair. The loop must stop, because the new b is a remainder after dividing by the old b, so it is smaller and never negative. For 252 and 105: 252 = 2 × 105 + 42, 105 = 2 × 42 + 21, 42 = 2 × 21 + 0, so gcd(252, 105) = 21.',
    'In Python the step is a, b = b, a % b. The right-hand side is worked out first, using the old a and b, and then both names change together. Written as two lines, a = b and then b = a % b, the second line already sees the new a, so it computes b % b, which is always 0. The loop then stops after one pass with the wrong answer.',
    'How many steps can it take? Not more for larger numbers: gcd(10⁶, 10⁶ − 1) takes 2 steps. The slow pairs are consecutive Fibonacci numbers such as 89 and 55, where every quotient except the last is 1 and the remainders run down the Fibonacci sequence, 34, 21, 13, 8, … to 1, and the last division is 2 = 2 × 1 + 0. Lamé proved in 1844 that these are the worst case, so the number of steps is at most about five times the number of decimal digits of the smaller number.'
  ], euclidRun(252, 105) + '\n\ndef steps(a, b):\n    count = 0\n    while b:\n        a, b = b, a % b\n        count += 1\n    return count\n\nprint(steps(89, 55), steps(10 ** 6, 10 ** 6 - 1))',
  '252 105 42\n105 42 21\n42 21 0\ngcd 21\n9 2',
  ['Which pair makes Euclid’s algorithm take the most steps?', ['89 and 55', '1000 and 999', '1024 and 512'], 0,
    '89 and 55 are consecutive Fibonacci numbers, so every quotient except the last is 1 and the remainders shrink as slowly as possible: 9 steps, ending with 2 = 2 × 1 + 0. The other pairs take 2 and 1.'],
  { predict: 'Before running, predict each remainder for 252 and 105 and the gcd. Then predict which of the two step counts on the last line is larger.',
    columns: ['Pass', 'a', 'b', 'a % b', 'Next pair'],
    rows: [['1', '252', '105', '42', '(105, 42)'], ['2', '105', '42', '21', '(42, 21)'], ['3', '42', '21', '0', '(21, 0), so stop'], ['End', '21', '0', '—', 'gcd(252, 105) = 21']],
    mistakes: { 1: 'Larger numbers do not mean more steps. 1000 % 999 = 1, and 999 % 1 = 0 ends it in 2 steps.', 2: '512 divides 1024, so the first remainder is already 0: one step.' },
    experiment: { prompt: 'Only the first line or the update changes. Before running, predict what the loop prints.', inputs: [
      { id: 'two-lines', label: 'a = b, then b = a % b · two separate assignments', code: euclidRun(252, 105, '    a = b\n    b = a % b'), observed: '252 105 42\ngcd 105',
        explanation: 'After a = b both names hold 105, so b = a % b computes 105 % 105 = 0. The old 252 is lost and the loop stops at once with 105, which does not even divide 252. Simultaneous assignment keeps the old a until both new values are ready.' },
      { id: 'small-first', label: 'a, b = 105, 252 · smaller number first', code: euclidRun(105, 252), observed: '105 252 105\n252 105 42\n105 42 21\n42 21 0\ngcd 21',
        explanation: '105 % 252 is 105, so the first pass only swaps the two numbers. From then on the run is the same, so the order of the inputs costs at most one extra step.' }
    ] },
    reflection: { question: 'Why is the algorithm certain to stop, whatever the two starting numbers are?', answer: 'Each pass makes the new b a remainder after dividing by the old b, so it is smaller than the old b and at least 0. A sequence of whole numbers that keeps getting smaller without going below 0 cannot go on forever, so b reaches 0. The invariant then says the a left over is the gcd of the starting pair.' } }),
  mathBlock(bezout, 'Write the gcd as a combination with extended Euclid', [
    'Each remainder in Euclid’s algorithm is built from the two numbers before it: r = a − q × b. Follow that back to the start and every remainder, the gcd included, is a combination of the original two numbers. For 252 and 105, 21 = 252 × (−2) + 105 × 5. This is Bézout’s identity: for any whole numbers a and b, not both 0, there are whole numbers s and t with a·s + b·t = gcd(a, b).',
    'The extended algorithm keeps the combination as it goes. Each row holds a number r with its coefficients s and t, chosen so that r = a·s + b·t. The first two rows are (a, 1, 0) and (b, 0, 1), which are true because a = a·1 + b·0 and b = a·0 + b·1. Each new row is the older row minus q times the newer row, where q = old r // new r. Its r is the remainder, and since both rows satisfy the rule, so does their difference. When r reaches 0, the row before it holds the gcd with its s and t.',
    'The program prints each new row and checks the rule on it. The last row has r = 0 with s = 5 and t = −12: 252 × 5 + 105 × (−12) = 0. Adding that zero combination to the answer gives another answer, 252 × 3 + 105 × (−7) = 21, and you can add it again as often as you like. So s and t are never unique, and one of them is usually negative.',
    'Bézout explains what the gcd is. By the combination rule, every a·x + b·y is a multiple of gcd(a, b). Bézout says the gcd itself is one of them. So the combinations of a and b are exactly the multiples of their gcd, and the gcd is the smallest positive one. When gcd(a, m) = 1, some a·s + m·t equals 1, so a·s leaves remainder 1 when divided by m. That s will be the inverse of a modulo m in Part C, the step that makes RSA work.',
    'The least common multiple follows from the gcd: lcm(a, b) = a × b / gcd(a, b). Write it as a // g * b so the division is exact and done first. For 252 and 105 it is 12 × 105 = 1260, which is 5 × 252.'
  ], extended,
  '2 (42, 1, -2) True\n2 (21, -2, 5) True\n2 (0, 5, -12) True\n21 -2 5 21\n1260',
  ['252 × (−2) + 105 × 5 = 21. Which other pair (s, t) also gives 252·s + 105·t = 21?', ['(3, −7)', '(2, −5)', 'None: s and t are unique'], 0,
    '252 × 3 = 756 and 105 × 7 = 735, so the combination is 21. It is the first pair plus the zero combination (5, −12) from the last row.'],
  { predict: 'Before running, predict q and the new row on each pass. Which row is the answer, and what does the row with r = 0 tell you?',
    columns: ['q', 'r', 's', 't', '252s + 105t'],
    rows: [['start', '252', '1', '0', '252'], ['start', '105', '0', '1', '105'], ['2', '42', '1', '−2', '252 − 210 = 42'], ['2', '21', '−2', '5', '−504 + 525 = 21'], ['2', '0', '5', '−12', '1260 − 1260 = 0']],
    mistakes: { 1: '252 × 2 + 105 × (−5) = 504 − 525 = −21. Swapping the signs of both coefficients gives −21, not 21.', 2: 'Adding 5 to s and subtracting 12 from t adds 252 × 5 − 105 × 12 = 0, so there are infinitely many pairs.' },
    reflection: { question: 'Can 252x + 105y = 50 be solved in whole numbers? What about 252x + 105y = 63?', answer: 'Every combination of 252 and 105 is a multiple of 21, and 50 is not, so the first has no solution. 63 = 3 × 21, so tripling the Bézout pair gives one: 252 × (−6) + 105 × 15 = 63.' } })
]

const pair = (fn, args, want, label, next) => [fn, args, want, label, next]

const openingLab = codingTask('math-nt-divides-opening', skill, divisibility, 'lab', 'Decide whether a divides b',
  'a divides b when b = k × a for some whole number k. Implement divides(a, b) for whole numbers a and b, either of which may be negative or zero. Return True when a divides b and False otherwise. Remember that 0 = 0 × a for every a.',
  'def divides(a, b):\n    pass', 'def divides(a, b):\n    if a == 0:\n        return b == 0\n    return b % a == 0',
  [pair('divides', [3, 12], true, '3 divides 12', '12 = 4 × 3.'),
   pair('divides', [12, 3], false, 'Order matters', '12 ∣ 3 would need 3 = k × 12 for a whole number k.'),
   pair('divides', [5, 0], true, 'Every number divides 0', '0 = 0 × 5.'),
   pair('divides', [0, 7], false, 'Zero divides only zero', 'k × 0 is 0 for every k, so it is never 7. Test a == 0 before using %, which would raise ZeroDivisionError.'),
   pair('divides', [0, 0], true, 'Zero divides zero', '0 = 1 × 0 fits the definition.'),
   pair('divides', [-4, 12], true, 'A negative divisor', '12 = (−3) × (−4).'),
   pair('divides', [4, -10], false, 'A negative multiple that misses', '−10 is between −3 × 4 and −2 × 4.'),
   pair('divides', [1, 97], true, '1 divides everything', '97 = 97 × 1.')],
  ['Handle a == 0 first. The definition says 0 divides b only when b is 0.', 'For any other a, b % a == 0 says the division leaves nothing over, whatever the signs.'],
  'Testing b % a == 0 alone crashes when a is 0. Reading a ∣ b as b ∣ a reverses every answer except when the two numbers are equal.')

const lab = codingTask('math-nt-square-cuts-lab', skill, euclid, 'lab', 'Cut squares off a rectangle',
  'A rectangle is a units wide and b units tall, with a ≥ 1 and b ≥ 1. Cut off the largest square that fits, whose side is the shorter side, and keep the rectangle that is left. Repeat until nothing is left. Implement squares(a, b): return the list of square side lengths in the order they are cut.',
  'def squares(a, b):\n    pass', 'def squares(a, b):\n    cuts = []\n    while a and b:\n        if a < b:\n            a, b = b, a\n        cuts.append(b)\n        a = a - b\n    return cuts',
  [pair('squares', [21, 8], [8, 8, 5, 3, 2, 1, 1], 'A 21 × 8 rectangle', '21 − 8 − 8 leaves 5 × 8. Then the shorter side is 5, and so on down to two 1 × 1 squares.'),
   pair('squares', [6, 4], [4, 2, 2], 'Two numbers with gcd 2', 'After the 4 × 4 square, a 2 × 4 strip is left, which is two 2 × 2 squares.'),
   pair('squares', [5, 5], [5], 'Already a square', 'One cut uses up the whole rectangle.'),
   pair('squares', [3, 12], [3, 3, 3, 3], 'Taller than it is wide', 'The shorter side is 3, so swap before cutting.'),
   pair('squares', [13, 8], [8, 5, 3, 2, 1, 1], 'Fibonacci sides', 'Each cut takes one square until the last 2 × 1 strip, which splits into two 1 × 1 squares: the slowest way to finish.'),
   pair('squares', [1, 7], [1, 1, 1, 1, 1, 1, 1], 'A thin strip', 'Seven 1 × 1 squares.')],
  ['Keep the longer side in a: swap with a, b = b, a when a < b.', 'Each cut adds b to the list and takes b away from a. Stop when either side is 0.'],
  'The last square’s side is gcd(a, b): it measures both sides exactly. Cutting q equal squares in a row is the division a // b, and what is left over is a % b, so Euclid’s algorithm is this picture with the repeated cuts done in one step.')

const application = codingTask('math-nt-aspect-ratio', skill, euclid, 'application', 'Reduce a screen size to its aspect ratio',
  'A screen is width × height pixels, both at least 1. Its aspect ratio is the pair of smallest whole numbers in the same proportion, such as 16:9 for 1920 × 1080. Implement aspect(width, height): return [w, h]. Find the gcd with Euclid’s algorithm.',
  'def aspect(width, height):\n    pass', 'def aspect(width, height):\n    a, b = width, height\n    while b:\n        a, b = b, a % b\n    return [width // a, height // a]',
  [pair('aspect', [1920, 1080], [16, 9], 'Full HD', 'gcd(1920, 1080) = 120.'),
   pair('aspect', [1280, 1024], [5, 4], 'An older monitor', 'gcd(1280, 1024) = 256.'),
   pair('aspect', [2560, 1080], [64, 27], 'Ultrawide', 'gcd(2560, 1080) = 40. Marketing rounds 64:27 to 21:9, which is not the same ratio.'),
   pair('aspect', [1080, 1920], [9, 16], 'A phone held upright', 'Keep width first: dividing both by 120 gives 9 by 16.'),
   pair('aspect', [800, 800], [1, 1], 'A square', 'gcd(800, 800) = 800.'),
   pair('aspect', [1366, 768], [683, 384], 'A common laptop panel', 'gcd(1366, 768) is only 2, so this panel is not exactly 16:9.'),
   pair('aspect', [7, 1], [7, 1], 'One pixel tall', 'gcd(7, 1) = 1, so nothing reduces.')],
  ['Run Euclid on copies of the two sizes so the originals are still there to divide.', 'Divide each size by the gcd with //, which is exact because the gcd divides both.'],
  'Dividing by any common divisor gives a smaller pair in the same proportion, but only the greatest one gives the smallest pair: 1920 × 1080 divided by 40 is 48 × 27, still reducible.')

const diagnostic = codingTask('math-nt-python-pair-update', skill, euclid, 'diagnostic', 'Python readiness · update two names at once',
  'Start with a, b = 0, 1. Each step replaces the pair by (b, a + b), so it goes 0, 1 → 1, 1 → 1, 2 → 2, 3 → …. Implement pair_after(steps): return [a, b] after that many steps. steps is 0 or more.',
  'def pair_after(steps):\n    pass', 'def pair_after(steps):\n    a, b = 0, 1\n    for _ in range(steps):\n        a, b = b, a + b\n    return [a, b]',
  [pair('pair_after', [0], [0, 1], 'No steps', 'The pair is still 0, 1.'),
   pair('pair_after', [1], [1, 1], 'One step', 'b becomes 0 + 1 using the old a.'),
   pair('pair_after', [2], [1, 2], 'Two steps', 'From 1, 1 the new pair is 1, 1 + 1.'),
   pair('pair_after', [5], [5, 8], 'Five steps', '0, 1 → 1, 1 → 1, 2 → 2, 3 → 3, 5 → 5, 8.'),
   pair('pair_after', [10], [55, 89], 'Ten steps', 'The Fibonacci pair that makes Euclid slow.')],
  ['Use one line, a, b = b, a + b, so both new values are worked out from the old pair.', 'Repeat it steps times with a for loop over range(steps).'],
  'Two separate lines, a = b then b = a + b, add the new a to itself, so the pair after one step is 1, 2 instead of 1, 1.')

const diagnostic2 = codingTask('math-nt-python-halvings', skill, euclid, 'diagnostic', 'Python readiness · repeat while a value is not zero',
  'Implement halvings(n) for a whole number n ≥ 0. Return how many times n //= 2 must run before n becomes 0.',
  'def halvings(n):\n    pass', 'def halvings(n):\n    count = 0\n    while n:\n        n //= 2\n        count += 1\n    return count',
  [pair('halvings', [0], 0, 'Already zero', 'The loop body never runs.'),
   pair('halvings', [1], 1, 'One halving', '1 // 2 is 0.'),
   pair('halvings', [7], 3, 'Seven', '7 → 3 → 1 → 0.'),
   pair('halvings', [8], 4, 'A power of two', '8 → 4 → 2 → 1 → 0.'),
   pair('halvings', [1000], 10, 'A thousand', '1000 has 10 binary digits, and each halving removes one.')],
  ['Test the value in the while condition, so a value of 0 runs no passes.', 'Count inside the loop, after each n //= 2.'],
  'Stopping at n == 1 instead of 0 undercounts by one. The count is the number of binary digits of n, the same idea as the halving search.')

const check = mathCheck('math-nt-euclid-run', 'Math readiness · run Euclid on a pair', skill, euclid,
  'Euclid’s algorithm replaces (a, b) by (b, a mod b) until b is 0. Start from (144, 60). What is gcd(144, 60), and which pairs does the algorithm pass through?',
  ['12, through (60, 24) and (24, 12)', '24, through (60, 24)', '6, through (60, 24) and (24, 6)'], 0,
  '144 = 2 × 60 + 24, 60 = 2 × 24 + 12 and 24 = 2 × 12 + 0. The pairs are (60, 24), (24, 12) and (12, 0), so the gcd is 12.')
const check2 = mathCheck('math-nt-euclid-lost-value', 'Math readiness · spot a lost value', skill, euclid,
  'A loop meant to compute gcd(a, b) runs a = b and then b = a % b on two separate lines, while b is not 0. What does it return for a = 84, b = 36?',
  ['36, because b % b is always 0', '12, the same as Euclid', 'Nothing: it never stops'], 0,
  'After a = b both names hold 36, so b becomes 36 % 36 = 0 and the loop ends at once with 36. The old 84 was lost before the remainder was taken.')

export const numberTheory = {
  id: 'number-theory', title: 'Number Theory and Cryptography', skill, courseNote,
  summary: 'Build from divisibility and Euclid’s algorithm to the public-key ideas behind Diffie–Hellman and RSA, and break small keys in Python.',
  blocks, openingLab, lab, application, diagnostics: [diagnostic, diagnostic2], checks: [check, check2],
  mathObjective: euclid, pythonObjectives: ['loops-filter', 'py-search-half'],
  pythonEvidence: [{ key: 'py-search-badge@1@original', objective: 'py-search-half' }],
  mathNeeds: 'Run Euclid’s algorithm on a pair by hand and spot an update that loses a value.',
  pythonNeeds: 'Update two names together and repeat a step while a value is not zero.',
  pythonBridge: {
    heading: 'Update two names at once and loop until a value is zero',
    prose: ['a, b = b, a % b works out everything on the right first, using the values a and b have now, and only then gives both names their new values. Two separate lines would change a before the remainder is taken.',
      'while b: repeats its body as long as b is not 0, because Python treats 0 as false and any other whole number as true. The loop must change b on every pass, or it never stops.'],
    example: { code: 'a, b = 30, 12\nwhile b:\n    a, b = b, a % b\n    print(a, b)\nx, y = 30, 12\nx = y\ny = x % y\nprint(x, y)', observed: '12 6\n6 0\n12 0' },
    prompt: 'Predict all three lines. Why does the last line show 12 0 instead of 12 6?',
    answer: 'The loop gives (12, 6), then (6, 0), and stops because b is 0. In the separate version, x = y makes x 12 first, so y = x % y is 12 % 12 = 0. The remainder was taken from the new x, and the old 30 is gone.'
  },
  reading: {
    [divisibility]: { heading: 'Decide when one number divides another', prose: ['a ∣ b is a statement: there is a whole number k with b = k × a. Read it as “a goes into b with nothing over”, never as a fraction. The definition decides every special case by itself: everything divides 0, 0 divides only 0, and signs do not matter.', 'Two tools from the definition carry the whole course. A common divisor of a and b divides every combination a·x + b·y. And divisors pair up around √n, so a search can stop at math.isqrt(n).'], prompt: 'Without multiplying, show that 20 and 35 both divide 2³ × 5 × 7 by writing the number as 20 × k and as 35 × k. Then list the divisor pairs of 28.', answer: 'Group 2² × 5 = 20 and keep 2 × 7: the number is 20 × 14. Group 5 × 7 = 35 and keep 2³: it is 35 × 8. Both fit the definition. The divisor pairs of 28 are 1 × 28, 2 × 14 and 4 × 7, found by trying d up to math.isqrt(28) = 5.' },
    [euclid]: { heading: 'Find the gcd with Euclid’s algorithm', prose: ['Euclid’s algorithm never factors anything. It replaces (a, b) by (b, a % b), which keeps the same common divisors, until the second number is 0. Then the first number is the gcd.', 'Its cost depends on the shape of the pair, not its size. Consecutive Fibonacci numbers are the slowest case, and even they need only about five steps per decimal digit, which is why the same loop works on numbers with hundreds of digits.'], prompt: 'Run Euclid on 1071 and 462 by hand. How many divisions does it take, and what is the gcd?', answer: '1071 = 2 × 462 + 147, 462 = 3 × 147 + 21, 147 = 7 × 21 + 0. Three divisions, and gcd(1071, 462) = 21.' },
    [bezout]: { heading: 'Write the gcd as a combination of the two numbers', prose: ['Extended Euclid carries two coefficients beside each remainder so that every row says r = a·s + b·t. The row just before the 0 row gives gcd(a, b) = a·s + b·t.', 'The pair is never unique: adding the zero combination from the last row gives another. What is unique is the set of all combinations a·x + b·y, which is exactly the multiples of gcd(a, b).'], prompt: 'Use extended Euclid to find s and t with 30·s + 12·t = 6. Then give a second pair.', answer: 'Rows: (30, 1, 0), (12, 0, 1), then q = 2 gives (6, 1, −2), then q = 2 gives (0, −2, 5). So 30 × 1 + 12 × (−2) = 6. Adding the zero row (−2, 5) gives (−1, 3): 30 × (−1) + 12 × 3 = 6.' }
  }
}
