import { codingTask, mathBlock, mathCheck } from './math-linear.mjs'
import { powerBlocks, powerReading } from './math-number-theory-powers.mjs'

// Number Theory and Cryptography. Part A: divisibility and the greatest common divisor. Part B: primes. Part C: arithmetic modulo m.
// Plan and sources: research/roadmap-plan/number-theory-crypto.md. Every later part builds on Part A.
const skill = 'math-number-theory'
const divisibility = 'nt-divisibility', euclid = 'nt-gcd-euclid', bezout = 'nt-bezout'
const primes = 'nt-primes', factorization = 'nt-factorization'
const residues = 'nt-residues', inverse = 'nt-inverse', crt = 'nt-crt'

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

const sieve = [
  'import math',
  '',
  'N = 100',
  'is_prime = [False, False] + [True] * (N - 1)',
  'for p in range(2, math.isqrt(N) + 1):',
  '    if is_prime[p]:',
  '        for m in range(p * p, N + 1, p):',
  '            is_prime[m] = False',
  'primes = [n for n in range(N + 1) if is_prime[n]]',
  'print(primes)',
  'print(len(primes), "primes up to", N)'
].join('\n')

const euclidNumbers = [
  'product = 1',
  'for p in [2, 3, 5, 7, 11, 13, 17]:',
  '    product *= p',
  '    n = product + 1',
  '    d = 2',
  '    while n % d:',
  '        d += 1',
  '    print(p, n, d)'
].join('\n')

const factorCode = (leftover = true) => [
  'def factor(n):',
  '    found = []',
  '    d = 2',
  '    while d * d <= n:',
  '        while n % d == 0:',
  '            found.append(d)',
  '            n //= d',
  '        d += 1',
  ...(leftover ? ['    if n > 1:', '        found.append(n)'] : []),
  '    return found',
  '',
  'print(factor(360))',
  'print(factor(30031))',
  'print(factor(97))',
  'print(factor(1001))'
].join('\n')

const shiftDef = [
  'def shift(text, k):',
  '    out = \'\'',
  '    for ch in text:',
  '        if \'A\' <= ch <= \'Z\':',
  '            out += chr((ord(ch) - ord(\'A\') + k) % 26 + ord(\'A\'))',
  '        else:',
  '            out += ch',
  '    return out',
  ''
]
const shiftRun = [...shiftDef,
  'secret = shift(\'MEET AT NOON\', 3)',
  'print(secret)',
  'print(shift(secret, -3))',
  'print(shift(shift(\'MEET AT NOON\', 3), 10) == shift(\'MEET AT NOON\', 13))'
].join('\n')

const inverseRun = [
  'import math',
  '',
  'm = 26',
  'units = [a for a in range(1, m) if math.gcd(a, m) == 1]',
  'print(len(units), units)',
  'print([(a, pow(a, -1, m)) for a in [3, 7, 11, 25]])',
  'try:',
  '    pow(13, -1, m)',
  'except ValueError as error:',
  '    print("13:", error)',
  'print(13 * 2 % m, 13 * 4 % m)'
].join('\n')

const crtRun = [
  'moduli = [3, 5, 7]',
  'remainders = [2, 3, 2]',
  'M = 3 * 5 * 7',
  'x = 0',
  'for r, m in zip(remainders, moduli):',
  '    N = M // m',
  '    inverse = pow(N, -1, m)',
  '    print(m, N, inverse, N * inverse % m)',
  '    x += r * N * inverse',
  'print(x, x % M)'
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
    subgoals: [
      { lines: [1, 3], label: 'Import math and pick n = 36', note: 'math.isqrt(36) = 6 gives the exact integer square root.' },
      { lines: [4, 6], label: 'Test divisors d up to √n and print each (d, n // d) pair', note: 'Every divisor above √n appears automatically as the partner.' },
      { lines: [7, 7], label: 'Print loop bound check', note: 'Confirms no divisor above 6 was skipped.' }
    ],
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
    subgoals: [
      { lines: [1, 5], label: 'Run Euclid with simultaneous update a, b = b, a % b', note: 'Invariant gcd(a, b) stays 21 while b shrinks strictly to 0.' },
      { lines: [7, 12], label: 'Count division passes until b reaches 0', note: 'Measures step count independently of digit size.' },
      { lines: [14, 14], label: 'Contrast slow Fibonacci pair (89, 55) vs huge adjacent pair', note: '(10⁶, 10⁶ − 1) finishes in just 2 steps.' }
    ],
    walkthrough: {
      id: 'walk-nt-gcd-euclid',
      title: 'Step through Euclid’s simultaneous pair update on (252, 105)',
      purpose: 'Track how gcd(a, b) stays invariant as remainders drop toward zero—and why tuple assignment prevents losing a.',
      code: [
        'a, b = 252, 105',
        'while b:',
        '    r = a % b',
        '    a, b = b, r',
        'print("gcd", a)'
      ],
      steps: [
        { title: 'Initialize (a, b) = (252, 105)', line: 1,
          memory: [{ label: 'a', value: '252' }, { label: 'b', value: '105' }, { label: 'gcd(a, b)', value: '21' }],
          note: 'Both numbers share common divisors with every pair we produce next.',
          predict: 'What is 252 % 105, and what pair enters pass 2?' },
        { title: 'Pass 1: 252 = 2×105 + 42 → (105, 42)', line: 4,
          memory: [{ label: 'r = a % b', value: '42', tag: 'updated' }, { label: 'a', value: '105', tag: 'updated' }, { label: 'b', value: '42', tag: 'updated' }],
          note: 'Both b and r were computed from (252, 105) before updating either name.',
          predict: 'Next, 105 % 42 gives what remainder?' },
        { title: 'Pass 2: 105 = 2×42 + 21 → (42, 21)', line: 4,
          memory: [{ label: 'r = a % b', value: '21', tag: 'updated' }, { label: 'a', value: '42', tag: 'updated' }, { label: 'b', value: '21', tag: 'updated' }],
          note: 'b dropped from 105 to 42 to 21; gcd(42, 21) is still 21.' },
        { title: 'Pass 3: 42 = 2×21 + 0 → (21, 0), loop stops', line: 5,
          memory: [{ label: 'r = a % b', value: '0', tag: 'updated' }, { label: 'a', value: '21', tag: 'updated' }, { label: 'b', value: '0', tag: 'updated' }],
          note: 'b == 0 ends the loop; gcd(21, 0) = 21 is returned from a.' }
      ]
    },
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
    subgoals: [
      { lines: [1, 3], label: 'Seed invariant rows old = (a, 1, 0) and new = (b, 0, 1)', note: 'Both trivially satisfy r = a·s + b·t.' },
      { lines: [4, 7], label: 'Subtract q × new row from old row and verify r = a·s + b·t', note: 'Quotient q = old[0] // new[0] updates all three tuple slots together.' },
      { lines: [8, 10], label: 'Read gcd and (s, t) from old once new[0] == 0, then find lcm', note: 'Divide a by g before multiplying by b so arithmetic stays exact.' }
    ],
    walkthrough: {
      id: 'walk-nt-bezout',
      title: 'Step through extended Euclid keeping r = 252s + 105t',
      purpose: 'Follow how old and new shift simultaneously until new reaches r = 0, leaving gcd and (s, t) in old.',
      code: [
        'old, new = (252, 1, 0), (105, 0, 1)',
        'while new[0]:',
        '    q = old[0] // new[0]',
        '    old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])',
        'g, s, t = old'
      ],
      steps: [
        { title: 'Seed starting rows (252, 1, 0) and (105, 0, 1)', line: 1,
          memory: [{ label: 'old', value: '(252, 1, 0)' }, { label: 'new', value: '(105, 0, 1)' }],
          note: 'Invariant holds: 252(1) + 105(0) = 252 and 252(0) + 105(1) = 105.',
          predict: 'With q = 252 // 105 = 2, what triple replaces new?' },
        { title: 'Pass 1: q = 2 yields (42, 1, −2)', line: 4,
          memory: [{ label: 'q', value: '2', tag: 'updated' }, { label: 'old', value: '(105, 0, 1)', tag: 'updated' }, { label: 'new', value: '(42, 1, -2)', tag: 'updated' }],
          note: '252(1) + 105(−2) = 42. Notice s and t already alternate sign.',
          predict: 'Next q = 105 // 42 = 2. What triple does old − 2 × new produce?' },
        { title: 'Pass 2: q = 2 yields (21, −2, 5)', line: 4,
          memory: [{ label: 'q', value: '2' }, { label: 'old', value: '(42, 1, -2)', tag: 'updated' }, { label: 'new', value: '(21, -2, 5)', tag: 'updated' }],
          note: '252(−2) + 105(5) = 21. Loop continues because new[0] = 21 ≠ 0.' },
        { title: 'Pass 3: new hits (0, 5, −12), so old holds answer (21, −2, 5)', line: 5,
          memory: [{ label: 'old (g, s, t)', value: '(21, -2, 5)', tag: 'updated' }, { label: 'new (zero row)', value: '(0, 5, -12)', tag: 'updated' }],
          note: 'Loop exits because new[0] == 0. Adding (5, −12) to (−2, 5) produces (3, −7), another valid pair.' }
      ]
    },
    mistakes: { 1: '252 × 2 + 105 × (−5) = 504 − 525 = −21. Swapping the signs of both coefficients gives −21, not 21.', 2: 'Adding 5 to s and subtracting 12 from t adds 252 × 5 − 105 × 12 = 0, so there are infinitely many pairs.' },
    experiment: { prompt: 'Test which right-hand sides have integer solutions and verify that Bézout pairs are never unique or necessarily positive.', inputs: [
      { id: 'multiple-vs-nonmultiple', label: '252x + 105y = 50 vs 63 · gcd(252, 105) = 21 decides solvability', code: 'import math\na, b = 252, 105\ng = math.gcd(a, b)\nfor c in [50, 63]:\n    solvable = (c % g == 0)\n    print(c, "solvable?", solvable)\nif 63 % g == 0:\n    s, t = -2 * (63 // g), 5 * (63 // g)\n    print("solution for 63:", s, t, a * s + b * t)\n    print("shifted by zero row:", s + 5, t - 12, a * (s + 5) + b * (t - 12))', observed: '50 solvable? False\n63 solvable? True\nsolution for 63: -6 15 63\nshifted by zero row: -1 3 63', explanation: 'Every integer combination 252x + 105y is divisible by gcd = 21, so 50 has zero solutions while 63 = 3 × 21 has infinitely many.' },
      { id: 'zero-and-coprime-pair', label: 'Edge inputs (0, 12) and coprime (17, 5) · negative coefficients', code: 'def ext_gcd(a, b):\n    old, new = (a, 1, 0), (b, 0, 1)\n    while new[0]:\n        q = old[0] // new[0]\n        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])\n    return old, new\n\nfor a, b in [(0, 12), (17, 5)]:\n    ans, zero = ext_gcd(a, b)\n    print(a, b, "->", ans, "plus zero:", (ans[0], ans[1] + zero[1], ans[2] + zero[2]))', observed: '0 12 -> (12, 0, 1) plus zero: (12, 1, 1)\n17 5 -> (1, -2, 7) plus zero: (1, 3, -10)', explanation: 'With a = 0 the loop swaps once to give gcd 12 cleanly; for (17, 5) both (−2, 7) and (3, −10) satisfy 17s + 5t = 1 with opposite signs.' }
    ] },
    reflection: { question: 'Can 252x + 105y = 50 be solved in whole numbers? What about 252x + 105y = 63?', answer: 'Every combination of 252 and 105 is a multiple of 21, and 50 is not, so the first has no solution. 63 = 3 × 21, so tripling the Bézout pair gives one: 252 × (−6) + 105 × 15 = 63.' } }),
  mathBlock(primes, 'Find primes and prove they never run out', [
    'A prime is a whole number p ≥ 2 whose only positive divisors are 1 and p. A whole number n ≥ 2 that is not prime is composite: it can be written n = a × b with 1 < a, b < n. The number 1 is neither. It has only one positive divisor, and counting it as prime would wreck the next lesson’s theorem, since 6 = 2 × 3 = 1 × 2 × 3 would be two different factorisations.',
    'To test whether n is prime, try dividing it by d = 2, 3, … up to math.isqrt(n). This is enough by the divisor pairs of Part A: if n = a × b with both factors larger than √n, their product would be larger than n. So a composite n always has a divisor from 2 to √n, and if none of those divides n, it is prime. The smallest divisor larger than 1 that the search finds is always prime, because any factor of it would be a smaller divisor of n.',
    'Euclid proved, around 300 BC, that the primes never run out. Suppose they did, and p₁, p₂, …, pₖ were all of them. Let N = p₁ × p₂ × … × pₖ + 1. Every n ≥ 2 has a prime divisor (you proved this by smallest counterexample in Prove a statement by contradiction in Discrete Mathematics), so some prime q divides N. But every pᵢ leaves remainder 1 when it divides N. So q is not on the list, which contradicts the assumption that the list held every prime.',
    'Read carefully what the proof shows. N need not be prime. It only has a prime factor missing from the list. 2 × 3 × 5 × 7 × 11 × 13 + 1 = 30031 = 59 × 509: neither 59 nor 509 is on the list, exactly as the proof promises, but 30031 is composite.',
    'To find every prime up to N, the sieve of Eratosthenes avoids testing each number separately. Write down 2 to N. The first number not crossed out is prime; cross out its multiples, then move to the next number not crossed out. Crossing can start at p × p, because a smaller multiple k × p with k < p has the smaller factor k and was crossed out already. And the sieve can stop once p × p > N, because every composite up to N has a prime factor at most √N. The program sieves to 100.'
  ], sieve,
  '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]\n25 primes up to 100',
  ['2 × 3 × 5 × 7 × 11 × 13 + 1 = 30031. What does Euclid’s argument guarantee about 30031?', ['Every prime factor of it is larger than 13', 'It is prime', 'It is divisible by one of 2, 3, 5, 7, 11 or 13'], 0,
    'Each of 2, 3, 5, 7, 11 and 13 leaves remainder 1 when it divides 30031, so none of them is a factor. The argument says only that its prime factors are new ones. In fact 30031 = 59 × 509.'],
  { predict: 'Before running, predict which values of p actually cross anything out, where each one starts, and why the loop never needs p = 11.',
    columns: ['p', 'Still unmarked?', 'First number crossed', 'What happens'],
    rows: [['2', 'yes', '4', 'crosses 4, 6, 8, …, 100'], ['3', 'yes', '9', 'crosses 9, 12, 15, …, 99; 6 was already gone'], ['4', 'no', '—', 'skipped: crossed out as a multiple of 2'],
      ['5', 'yes', '25', 'crosses 25, 30, 35, …, 100'], ['6', 'no', '—', 'skipped'], ['7', 'yes', '49', 'crosses 49, 56, 63, …, 98'], ['8 to 10', 'no', '—', 'skipped'], ['end', '—', '—', 'the range stops at math.isqrt(100) = 10, since 11 × 11 > 100']],
    subgoals: [
      { lines: [1, 4], label: 'Mark 0 and 1 False and assume 2..N are prime', note: '1 is a unit, never prime.' },
      { lines: [5, 8], label: 'For each unmarked p ≤ √N, cross out multiples from p²', note: 'Multiples k × p with k < p were already crossed out.' },
      { lines: [9, 11], label: 'Collect remaining True entries and count primes', note: 'Leaves the 25 primes up to 100.' }
    ],
    mistakes: { 1: 'Euclid’s N can be composite. The proof needs only a prime factor of N that is missing from the list, and 30031 = 59 × 509 has two.', 2: 'Every listed prime leaves remainder 1 when it divides N, so none of them divides it. That is the heart of the proof.' },
    experiment: { prompt: 'Each program tests a belief about primes. Before running, predict what it prints.', inputs: [
      { id: 'euclid-numbers', label: 'Multiply the first primes and add 1', code: euclidNumbers, observed: '2 3 3\n3 7 7\n5 31 31\n7 211 211\n11 2311 2311\n13 30031 59\n17 510511 19',
        explanation: 'Each line shows the last prime used, N and the smallest divisor of N above 1. Up to 11, N is itself prime. From 13 on it is not: 30031 = 59 × 509 and 510511 = 19 × 97 × 277. In every case the smallest divisor is a prime that was not multiplied in, which is all the proof claims.' },
      { id: 'odd-composites', label: 'Odd numbers below 100 that are not prime', code: 'print([n for n in range(3, 100, 2) if any(n % d == 0 for d in range(3, n))])', observed: '[9, 15, 21, 25, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95, 99]',
        explanation: 'Being odd only rules out the factor 2. 25 of the 49 odd numbers from 3 to 99 are composite, among them 91 = 7 × 13 and 51 = 3 × 17, which are often mistaken for primes.' }
    ] },
    reflection: { question: 'Why can the sieve stop crossing out once p × p is larger than N?', answer: 'A composite number n ≤ N has a prime factor at most √n ≤ √N. That prime was handled earlier, so n was crossed out as one of its multiples. Every number still unmarked when p × p > N is therefore prime.' } }),
  mathBlock(factorization, 'Factor a number into primes, uniquely', [
    'Every whole number n ≥ 2 is a product of primes. If n is prime, it is a product of one prime. Otherwise n = a × b with both factors smaller, and each of them splits further, until only primes are left. A smallest-counterexample argument makes this a proof: a smallest n with no prime factorisation would be composite, and its two smaller factors would have factorisations that join to make one for n.',
    'The deeper fact is that the factorisation is unique: apart from the order of the factors, there is only one. Its key step is Euclid’s lemma. If a prime p divides a product a × b, then p divides a or p divides b. Here is the proof. Suppose p ∤ a. The only positive divisors of p are 1 and p, so gcd(p, a) = 1. The lemma from Write the gcd as a combination in Part A then says that p ∣ a × b forces p ∣ b.',
    'The lemma needs p to be prime. 6 divides 4 × 9 = 36, but 6 divides neither 4 nor 9: the 2 in 6 comes from the 4 and the 3 from the 9. For a prime there is nothing to split.',
    'Uniqueness follows. Suppose p₁ × p₂ × … = q₁ × q₂ × … are two factorisations of the same number. p₁ divides the right side, so by Euclid’s lemma, applied again and again, it divides one of the q’s, and since that q is prime, p₁ equals it. Cancel the pair and repeat. Each step removes one prime from both sides, so the two lists hold exactly the same primes, the same number of times. Whichever way you first split 360, as 8 × 45 or as 10 × 36, the primes at the end are 2, 2, 2, 3, 3, 5.',
    'Trial division finds the factorisation. Divide out d = 2 as often as it goes, then d = 3, and so on. Each d that divides is prime, because its own factors were divided out earlier. Stop when d × d > n: whatever is left above 1 has no factor up to its square root, so it is one last prime and belongs in the list.'
  ], factorCode(),
  '[2, 2, 2, 3, 3, 5]\n[59, 509]\n[97]\n[7, 11, 13]',
  ['One learner factors 360 by starting from 8 × 45, another by starting from 10 × 36. What do their final lists of primes look like?', ['The same primes, 2, 2, 2, 3, 3, 5, possibly written in another order', 'Different, because they split 360 differently at the start', 'The same only if both always divide by the smallest prime first'], 0,
    '8 × 45 = 2 × 2 × 2 × 3 × 3 × 5 and 10 × 36 = 2 × 5 × 2 × 2 × 3 × 3. Unique factorisation says every route ends with the same primes, each the same number of times.'],
  { predict: 'Before running, predict the list for 360 and for 1001. For which numbers does the line found.append(n) after the loop add something?',
    columns: ['d', 'n before', 'Divisions by d', 'n after', 'found so far'],
    rows: [['2', '360', '3', '45', '2, 2, 2'], ['3', '45', '2', '5', '2, 2, 2, 3, 3'], ['4', '5', 'none: 4 × 4 > 5, so the loop stops', '5', '2, 2, 2, 3, 3'], ['after the loop', '5', '5 > 1, so it is a prime', '5', '2, 2, 2, 3, 3, 5']],
    subgoals: [
      { lines: [1, 8], label: 'Divide out every copy of d while d² ≤ n', note: 'Inner while strips all powers of d so composite multiples never divide.' },
      { lines: [9, 11], label: 'Append leftover prime factor n > 1', note: 'Handles prime inputs like 97 and the largest prime factor like 509.' },
      { lines: [13, 16], label: 'Factor composite, Euclid, prime, and 7×11×13 numbers', note: 'Check leftover factor handling across all four.' }
    ],
    mistakes: { 1: 'Splitting differently only changes the route. 8 × 45 and 10 × 36 both end at 2³ × 3² × 5, which is the uniqueness theorem.', 2: 'The order of division does not matter. Any route of splitting into smaller factors ends at the same primes.' },
    experiment: { prompt: 'Each program changes one thing. Before running, predict which answers change.', inputs: [
      { id: 'no-leftover', label: 'Delete the two lines after the loop', code: factorCode(false), observed: '[2, 2, 2, 3, 3]\n[59]\n[]\n[7, 11]',
        explanation: 'The loop stops as soon as d × d > n, so the last prime is often still in n. 360 loses its 5, 30031 loses 509, the prime 97 comes back empty, and 1001 loses 13. Whatever is left above 1 after the loop is a prime and must be added.' },
      { id: 'lemma-for-six', label: 'Test Euclid’s lemma for 6 and for 7', code: 'for n in [6, 7]:\n    misses = [(a, b) for a in range(1, 10) for b in range(a, 10) if a * b % n == 0 and a % n and b % n]\n    print(n, misses)', observed: '6 [(2, 3), (2, 9), (3, 4), (3, 8), (4, 9), (8, 9)]\n7 []',
        explanation: 'Each pair is a product that 6 divides although 6 divides neither factor. Each time, one factor supplies the 2 and the other the 3. For the prime 7 there is no such pair, just as Euclid’s lemma says.' }
    ] },
    reflection: { question: 'Where does the proof of Euclid’s lemma use the fact that p is prime?', answer: 'It needs gcd(p, a) = 1 whenever p ∤ a. For a prime, the only positive divisors are 1 and p, and p is ruled out, so the gcd is 1. For 6 and 4 the gcd is 2, so the Part A lemma does not apply, and indeed 6 ∣ 4 × 9 while 6 divides neither factor.' } })
,
  mathBlock(residues, 'Calculate modulo m and break a shift cipher', [
    'Calculate with remainders in Discrete Mathematics showed that a ≡ b (mod m) exactly when m ∣ a − b, and that sums and products may be reduced at any step. This lesson treats the remainders 0, 1, …, m − 1 as a number system of their own, written ℤ/mℤ. Add or multiply two of them, then reduce mod m, and the answer is again one of them. Every whole number belongs to exactly one remainder, so −1 and 25 are the same element of ℤ/26ℤ.',
    'Most familiar rules survive. Addition and multiplication are commutative and associative, 0 and 1 behave as usual, and every a has a negative, m − a, because a + (m − a) ≡ 0. Subtraction is therefore always possible. Division is the exception, and the next lesson is about it.',
    'A shift cipher, often called the Caesar cipher, is addition in ℤ/26ℤ. Number the letters A = 0, B = 1, …, Z = 25. Python’s ord gives a character’s code, and ord(ch) − ord(\'A\') turns A to Z into 0 to 25. To encrypt with key k, replace each letter x by (x + k) mod 26; chr turns the number back into a letter. To decrypt, add −k, the negative of k, which is the same as adding 26 − k.',
    'The cipher has only 26 keys, and one of them, k = 0, changes nothing. An attacker simply tries them all. Encrypting twice does not help: shifting by 3 and then by 10 is a single shift by 13, so the combined key is still one of the 26. A second weakness needs no key search at all. A shift moves every E to the same letter, so the most common letter in a long English ciphertext is probably E in disguise.',
    'The program encrypts and decrypts a message and checks that two shifts make one. Notice the % 26 that wraps Z back to A, and that Python’s % keeps the result between 0 and 25 even when k is negative.'
  ], shiftRun,
  'PHHW DW QRRQ\nMEET AT NOON\nTrue',
  ['A message is encrypted with a shift by 3 and then the result with a shift by 10. How many different keys would an attacker need to try?', ['26, because the two shifts add up to one shift by 13', '26 × 26 = 676, one for each pair of keys', '52, the two key spaces together'], 0,
    'Shifting by 3 and then by 10 sends x to x + 13 mod 26, a single shift. Every pair of keys gives one of the same 26 shifts, so trying 26 keys is still enough.'],
  { predict: 'Before running, predict the encrypted message, letter by letter for MEET. Then predict whether the last line prints True.',
    columns: ['Letter', 'x = ord − ord(\'A\')', 'x + 3', '(x + 3) mod 26', 'Cipher letter'],
    rows: [['M', '12', '15', '15', 'P'], ['E', '4', '7', '7', 'H'], ['E', '4', '7', '7', 'H'], ['T', '19', '22', '22', 'W'], ['Z (wrap-around)', '25', '28', '2', 'C']],
    subgoals: [
      { lines: [1, 8], label: 'Shift each capital letter by k in ℤ/26ℤ and keep every other character', note: '% 26 wraps Z back to A, and works for negative k too.' },
      { lines: [10, 12], label: 'Encrypt with k = 3 and decrypt with k = −3', note: 'Decrypting adds the negative of the key.' },
      { lines: [13, 13], label: 'Check that two shifts make one', note: 'Keys add mod 26, so composing shifts adds no security.' }
    ],
    mistakes: { 1: 'Each pair of keys (a, b) acts as the single shift a + b mod 26. Many pairs give the same shift, so there are still only 26 different ciphers.', 2: 'The second shift does not open a new key space. It adds to the first, and the sum is reduced mod 26.' },
    experiment: { prompt: 'Each program attacks or tests the cipher. Before running, predict what it prints.', inputs: [
      { id: 'try-every-key', label: 'Try all 26 keys on a ciphertext', code: [...shiftDef, 'secret = \'WKH HQHPB LV QHDU\'', 'for k in range(26):', '    guess = shift(secret, -k)', '    if \'THE\' in guess:', '        print(k, guess)'].join('\n'), observed: '3 THE ENEMY IS NEAR',
        explanation: 'Only one of the 26 trial decryptions contains an English word, so the key is found at once. A computer would try 26 keys in well under a millisecond.' },
      { id: 'negative-key', label: 'Decrypt by adding 23 instead of −3', code: [...shiftDef, 'secret = shift(\'ZEBRA\', 3)', 'print(secret, shift(secret, 23), shift(secret, -3))'].join('\n'), observed: 'CHEUD ZEBRA ZEBRA',
        explanation: '−3 and 23 are the same element of ℤ/26ℤ, because they differ by 26. Note how Z wraps to C on the way in and back to Z on the way out.' }
    ] },
    reflection: { question: 'Why does Python’s % make decryption with a negative key work, when the same formula in C++ could fail?', answer: 'Python’s % with a positive modulus always returns a value from 0 to m − 1, so (x − 3) % 26 for x = 1 gives 24, the letter Y. C++ rounds the quotient toward zero and would give −2, which is not a letter. In C++ you would add 26 before taking the remainder.' } }),
  mathBlock(inverse, 'Divide modulo m with an inverse', [
    'Dividing by a mod m means multiplying by a number that undoes a: an inverse of a, a whole number s with a·s ≡ 1 (mod m). Modulo 26, 7 × 15 = 105 = 4 × 26 + 1, so 15 is the inverse of 7, and dividing by 7 means multiplying by 15. Writing it as the fraction 1/7 makes no sense in ℤ/26ℤ; only the number 15 does.',
    'Not every a has an inverse. If a·s ≡ 1 (mod m), then a·s + m·t = 1 for some whole t, so gcd(a, m) divides 1. Conversely, if gcd(a, m) = 1, Bézout gives a·s + m·t = 1, and that s is an inverse. So a has an inverse mod m exactly when gcd(a, m) = 1, and extended Euclid from Part A finds it. The numbers with inverses are called units. Modulo a prime p, every a from 1 to p − 1 is a unit.',
    'When gcd(a, m) > 1, a can multiply a nonzero number to give 0: 13 × 2 = 26 ≡ 0 (mod 26). Such an a is a zero divisor, and it cannot have an inverse, because multiplying 13 × 2 ≡ 0 by an inverse of 13 would give 2 ≡ 0. Python’s pow(a, -1, m) computes an inverse with extended Euclid and raises ValueError when there is none.',
    'An inverse solves equations. To solve a·x ≡ b (mod m) with gcd(a, m) = 1, multiply both sides by the inverse s: x ≡ s·b. For 7x ≡ 3 (mod 26), x ≡ 15 × 3 = 45 ≡ 19, and indeed 7 × 19 = 133 = 5 × 26 + 3.',
    'The affine cipher encrypts a letter x as a·x + b mod 26 and decrypts with x = s·(y − b), where s is the inverse of a. The key a must be a unit, or two letters would collide: with a = 13, every even letter goes to b and every odd letter to 13 + b. There are 12 units mod 26 and 26 choices of b, so 12 × 26 = 312 keys, still few enough to try them all.'
  ], inverseRun,
  '12 [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25]\n[(3, 9), (7, 15), (11, 19), (25, 25)]\n13: base is not invertible for the given modulus\n0 0',
  ['Which of these numbers has an inverse modulo 26?', ['7', '13', '4'], 0,
    'gcd(7, 26) = 1, so 7 is a unit, with inverse 15: 7 × 15 = 105 ≡ 1. 13 and 4 share the factor 13 or 2 with 26, so they are zero divisors: 13 × 2 ≡ 0 and 4 × 13 ≡ 0.'],
  { predict: 'Before running, predict how many numbers from 1 to 25 have gcd 1 with 26, and the inverse of 25. What will pow(13, -1, 26) do?',
    columns: ['a', 'gcd(a, 26)', 'Inverse s', 'a × s', 'mod 26'],
    rows: [['3', '1', '9', '27', '1'], ['7', '1', '15', '105', '1'], ['11', '1', '19', '209', '1'], ['25', '1', '25', '625', '1'], ['13', '13', 'none', '13 × 2 = 26', '0, a zero divisor']],
    subgoals: [
      { lines: [1, 5], label: 'List the units modulo 26', note: 'The units are the a with gcd(a, 26) = 1: the odd numbers except 13.' },
      { lines: [6, 6], label: 'Ask Python for four inverses', note: 'pow(a, -1, m) runs extended Euclid for you.' },
      { lines: [7, 11], label: 'See 13 fail, and see why', note: '13 × 2 and 13 × 4 are both 0 mod 26.' }
    ],
    mistakes: { 1: '13 divides 26, so gcd(13, 26) = 13 and 13 × 2 ≡ 0. A number that multiplies something nonzero to 0 cannot be undone.', 2: 'gcd(4, 26) = 2. Every multiple 4s is even, and an even number is never 1 more than a multiple of 26.' },
    experiment: { prompt: 'Each program changes one thing. Before running, predict what it prints.', inputs: [
      { id: 'inverse-by-euclid', label: 'Find the inverse of 7 with extended Euclid', code: 'def inverse(a, m):\n    old, new = (a, 1, 0), (m, 0, 1)\n    while new[0]:\n        q = old[0] // new[0]\n        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])\n    g, s, t = old\n    return s % m if g == 1 else None\n\nprint(inverse(7, 26), inverse(13, 26), inverse(15, 26))\nprint(7 * inverse(7, 26) % 26)', observed: '15 None 7\n1',
        explanation: 'Extended Euclid gives 7 × (−11) + 26 × 3 = 1, and −11 % 26 = 15. For 13 the gcd is 13, not 1, so there is no inverse. Inverses come in pairs: 15 is the inverse of 7 and 7 is the inverse of 15.' },
      { id: 'affine-collision', label: 'Encrypt with a = 13, which is not a unit', code: 'def affine(text, a, b):\n    return \'\'.join(chr((a * (ord(ch) - 65) + b) % 26 + 65) for ch in text)\n\nprint(affine(\'ABCDEF\', 5, 8))\nprint(affine(\'ABCDEF\', 13, 8))', observed: 'INSXCH\nIVIVIV',
        explanation: 'With a = 5, a unit, the six letters go to six different letters. With a = 13 every even letter goes to I and every odd letter to V, so the ciphertext cannot be decrypted. That is why a must have gcd 1 with 26.' }
    ] },
    reflection: { question: 'Modulo a prime p, why does every a from 1 to p − 1 have an inverse?', answer: 'The only positive divisors of p are 1 and p, and p does not divide a, so gcd(a, p) = 1. Bézout then gives a·s + p·t = 1, and s is the inverse. This is why cryptography often works modulo a prime: every nonzero number can be divided by.' } }),
  mathBlock(crt, 'Rebuild a number from its remainders', [
    'Some number leaves remainder 2 when divided by 3, remainder 3 when divided by 5 and remainder 2 when divided by 7. Which is it? Sunzi posed this puzzle in China around the fifth century, and the answer, 23, comes from what is now called the Chinese Remainder Theorem: if the moduli m₁, …, mₖ are pairwise coprime, then for any remainders there is exactly one x from 0 to M − 1, where M = m₁ × … × mₖ, with x ≡ rᵢ (mod mᵢ) for every i.',
    'There is at most one such x below M. If x and y both work, every mᵢ divides x − y. Since the moduli share no factors, their product M divides x − y too, by unique factorisation from Part B. Two numbers from 0 to M − 1 can only differ by a multiple of M if they are equal.',
    'There is at least one, and inverses build it. For each modulus mᵢ, let Nᵢ = M / mᵢ, the product of the other moduli. Nᵢ is coprime to mᵢ, so it has an inverse sᵢ mod mᵢ. Then eᵢ = Nᵢ·sᵢ leaves remainder 1 mod mᵢ and remainder 0 mod every other modulus, because the other moduli divide Nᵢ. So x = r₁e₁ + … + rₖeₖ has the right remainder for every modulus at once. Reduce it mod M to land in range.',
    'The coprime condition matters. x ≡ 1 (mod 4) makes x odd, while x ≡ 2 (mod 6) makes x even, so no x satisfies both. When the moduli share a factor, let d = gcd(m₁, m₂): a solution exists exactly when r₁ ≡ r₂ (mod d), and then it is unique modulo the lcm, not the product. Agreeing on a smaller common factor is not enough: x ≡ 0 (mod 4) and x ≡ 2 (mod 8) agree mod 2 but not mod 4, and have no solution.',
    'Seen another way, the theorem says that the remainder pairs (x mod 3, x mod 5) for x = 0 to 14 are all 15 possible pairs, each exactly once. Part E uses it to split RSA arithmetic mod n = p·q into separate work mod p and mod q, and Håstad’s attack uses it against RSA itself.'
  ], crtRun,
  '3 35 2 1\n5 21 1 1\n7 15 1 1\n233 23',
  ['Which system of congruences has no solution at all?', ['x ≡ 1 (mod 4) and x ≡ 2 (mod 6)', 'x ≡ 1 (mod 4) and x ≡ 3 (mod 6)', 'x ≡ 2 (mod 3) and x ≡ 3 (mod 5)'], 0,
    'x ≡ 1 (mod 4) makes x odd, and x ≡ 2 (mod 6) makes it even. The moduli 4 and 6 share the factor 2, so the theorem does not apply, and here the remainders disagree mod 2.'],
  { predict: 'Before running, predict N for each modulus and the inverse of N. Then check that the final x leaves remainders 2, 3 and 2.',
    columns: ['m', 'N = 105 / m', 'Inverse of N mod m', 'e = N × inverse', 'e mod 3, 5, 7'],
    rows: [['3', '35', '2', '70', '1, 0, 0'], ['5', '21', '1', '21', '0, 1, 0'], ['7', '15', '1', '15', '0, 0, 1'], ['sum', '—', '—', '2 × 70 + 3 × 21 + 2 × 15 = 233', '233 mod 105 = 23']],
    subgoals: [
      { lines: [1, 4], label: 'Set the moduli, the remainders and M = 105', note: '3, 5 and 7 are pairwise coprime.' },
      { lines: [5, 9], label: 'Build each piece from N = M / m and its inverse mod m', note: 'N × inverse is 1 mod m and 0 mod the others.' },
      { lines: [10, 10], label: 'Add the pieces and reduce mod M', note: 'x = 233 reduces to 23, the unique answer below 105.' }
    ],
    mistakes: { 1: 'x ≡ 1 (mod 4) and x ≡ 3 (mod 6) are both odd conditions, so they agree mod 2, and x = 9 satisfies both.', 2: '3 and 5 are coprime, so the theorem promises a solution: x = 8.' },
    experiment: { prompt: 'Each program tests the theorem. Before running, predict what it prints.', inputs: [
      { id: 'search-pairs', label: 'Search for x with two remainders', code: 'def solve(r1, m1, r2, m2):\n    for x in range(m1 * m2):\n        if x % m1 == r1 and x % m2 == r2:\n            return x\n    return None\n\nprint(solve(2, 3, 3, 5), solve(8, 15, 2, 7))\nprint(solve(1, 4, 3, 6), solve(1, 4, 2, 6))', observed: '8 23\n9 None',
        explanation: '8 solves the first two congruences, and solving 8 mod 15 together with 2 mod 7 gives 23 again. With 4 and 6, the pair (1, 3) has a solution because both remainders are odd, while (1, 2) has none.' },
      { id: 'every-pair-once', label: 'Count the remainder pairs for 0 to 14 and for 0 to 11', code: 'print(len({(x % 3, x % 5) for x in range(15)}))\nprint(len({(x % 4, x % 6) for x in range(24)}))', observed: '15\n12',
        explanation: 'For 3 and 5 all 15 pairs appear. For 4 and 6 only 12 of the 24 pairs ever appear, however far x goes, because the pattern repeats after lcm(4, 6) = 12. The other 12 pairs disagree about parity.' }
    ] },
    reflection: { question: 'Why does the construction need N = M / m to have an inverse modulo m?', answer: 'The piece for modulus m must be 1 mod m and 0 mod the other moduli. Any multiple of N is 0 mod the others, and multiplying N by its inverse mod m makes it 1 mod m. The inverse exists because N is a product of moduli coprime to m, so gcd(N, m) = 1.' } }),
  ...powerBlocks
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
    ...powerReading,
    [divisibility]: { heading: 'Decide when one number divides another', prose: ['a ∣ b is a statement: there is a whole number k with b = k × a. Read it as “a goes into b with nothing over”, never as a fraction. The definition decides every special case by itself: everything divides 0, 0 divides only 0, and signs do not matter.', 'Two tools from the definition carry the whole course. A common divisor of a and b divides every combination a·x + b·y. And divisors pair up around √n, so a search can stop at math.isqrt(n).'], prompt: 'Without multiplying, show that 20 and 35 both divide 2³ × 5 × 7 by writing the number as 20 × k and as 35 × k. Then list the divisor pairs of 28.', answer: 'Group 2² × 5 = 20 and keep 2 × 7: the number is 20 × 14. Group 5 × 7 = 35 and keep 2³: it is 35 × 8. Both fit the definition. The divisor pairs of 28 are 1 × 28, 2 × 14 and 4 × 7, found by trying d up to math.isqrt(28) = 5.' },
    [euclid]: { heading: 'Find the gcd with Euclid’s algorithm', prose: ['Euclid’s algorithm never factors anything. It replaces (a, b) by (b, a % b), which keeps the same common divisors, until the second number is 0. Then the first number is the gcd.', 'Its cost depends on the shape of the pair, not its size. Consecutive Fibonacci numbers are the slowest case, and even they need only about five steps per decimal digit, which is why the same loop works on numbers with hundreds of digits.'], prompt: 'Run Euclid on 1071 and 462 by hand. How many divisions does it take, and what is the gcd?', answer: '1071 = 2 × 462 + 147, 462 = 3 × 147 + 21, 147 = 7 × 21 + 0. Three divisions, and gcd(1071, 462) = 21.' },
    [bezout]: { heading: 'Write the gcd as a combination of the two numbers', prose: ['Extended Euclid carries two coefficients beside each remainder so that every row says r = a·s + b·t. The row just before the 0 row gives gcd(a, b) = a·s + b·t.', 'The pair is never unique: adding the zero combination from the last row gives another. What is unique is the set of all combinations a·x + b·y, which is exactly the multiples of gcd(a, b).'], prompt: 'Use extended Euclid to find s and t with 30·s + 12·t = 6. Then give a second pair.', answer: 'Rows: (30, 1, 0), (12, 0, 1), then q = 2 gives (6, 1, −2), then q = 2 gives (0, −2, 5). So 30 × 1 + 12 × (−2) = 6. Adding the zero row (−2, 5) gives (−1, 3): 30 × (−1) + 12 × 3 = 6.' },
    [primes]: { heading: 'Find primes and prove they never run out', prose: ['A prime has exactly two positive divisors, 1 and itself, so 1 is not prime. Trial division up to √n decides whether n is prime, because a composite number always has a factor no larger than its square root.', 'Euclid’s proof assumes a complete list of primes, multiplies them and adds 1. The result has a prime factor, and no listed prime divides it, so the list was not complete. The sieve of Eratosthenes finds every prime up to N by crossing out multiples of each prime from p × p, and stops once p × p > N.'], prompt: 'Use the sieve to list the primes up to 30. Which values of p cross anything out, and why does the sieve stop before p = 7?', answer: 'p = 2 crosses 4, 6, …, 30; p = 3 crosses 9, 15, 21 and 27, the multiples of 3 still left; p = 5 crosses 25. 7 × 7 = 49 > 30, so nothing remains to cross. The primes are 2, 3, 5, 7, 11, 13, 17, 19, 23 and 29.', source: ['Hoffstein, Pipher and Silverman, An Introduction to Mathematical Cryptography (2008) · §1.4 Prime numbers, unique factorization, and finite fields', 'https://link.springer.com/book/10.1007/978-0-387-77993-5'] },
    [factorization]: { heading: 'Factor a number into primes, uniquely', prose: ['Euclid’s lemma, if a prime divides a × b then it divides a or b, follows from Bézout. It fails for composite numbers: 6 ∣ 4 × 9 but divides neither factor.', 'Applying the lemma one prime at a time shows that every whole number above 1 has exactly one factorisation into primes, apart from order. Trial division finds it, and the part left over above 1 after the loop is one last prime.'], prompt: 'Factor 1260 by trial division. Then write 1260 in a second way as a product of two numbers and factor both of them. Compare the primes.', answer: '1260 = 2 × 2 × 3 × 3 × 5 × 7. From 1260 = 28 × 45: 28 = 2 × 2 × 7 and 45 = 3 × 3 × 5, the same six primes, as unique factorisation promises.', source: ['Lehman, Leighton and Meyer, Mathematics for Computer Science (MIT 6.042J) · 9.4 The Fundamental Theorem of Arithmetic', 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/'] },
    [residues]: { heading: 'Calculate modulo m and break a shift cipher', prose: ['The remainders 0 to m − 1, with addition and multiplication followed by reduction, form the number system ℤ/mℤ. Every element has a negative, so subtraction always works. Division is the subject of the next chapter.', 'A shift cipher adds a key k in ℤ/26ℤ to each letter. Its 26 keys fall to a search, and composing two shifts only gives another shift. Letter frequencies also give it away, because each plaintext letter always maps to the same ciphertext letter.'], prompt: 'Decrypt the shift-cipher message KHOOR by trying keys. Which key works, and what single shift undoes encrypting with key 5 and then key 24?', answer: 'Shifting back by 3 gives HELLO, so the key is 3. Keys 5 and 24 add to 29 ≡ 3 (mod 26), so the pair acts as one shift by 3, undone by a shift of 23.', source: ['Hoffstein, Pipher and Silverman, An Introduction to Mathematical Cryptography (2008) · §1.1 Simple substitution ciphers', 'https://link.springer.com/book/10.1007/978-0-387-77993-5'] },
    [inverse]: { heading: 'Divide modulo m with an inverse', prose: ['a has an inverse mod m, a number s with a·s ≡ 1, exactly when gcd(a, m) = 1. Extended Euclid finds it, and Python’s pow(a, -1, m) raises ValueError when there is none.', 'A number that shares a factor with m is a zero divisor: it multiplies some nonzero number to 0. An affine cipher y = a·x + b only works when a is a unit, which leaves 12 × 26 = 312 keys.'], prompt: 'Solve 5x ≡ 3 (mod 26). Then explain why 4x ≡ 3 (mod 26) has no solution.', answer: '5 × 21 = 105 ≡ 1, so the inverse of 5 is 21 and x ≡ 21 × 3 = 63 ≡ 11. Check: 5 × 11 = 55 = 2 × 26 + 3. For 4x ≡ 3, 4x − 3 would have to be a multiple of 26, but 4x is even and 4x − 3 is odd, so it never is.', source: ['Hoffstein, Pipher and Silverman, An Introduction to Mathematical Cryptography (2008) · §1.3 Modular arithmetic', 'https://link.springer.com/book/10.1007/978-0-387-77993-5'] },
    [crt]: { heading: 'Rebuild a number from its remainders', prose: ['For pairwise coprime moduli, any choice of remainders belongs to exactly one x from 0 to M − 1, where M is the product of the moduli. Uniqueness comes from unique factorisation, and existence from inverses.', 'Each modulus m contributes the piece N·s, where N = M / m and s is the inverse of N mod m. That piece is 1 mod m and 0 mod the others, so adding r times each piece hits every remainder at once.'], prompt: 'Find x with x ≡ 1 (mod 3), x ≡ 4 (mod 5) and x ≡ 6 (mod 7).', answer: 'The pieces are 70, 21 and 15, as for Sunzi’s puzzle. x = 1 × 70 + 4 × 21 + 6 × 15 = 244, and 244 mod 105 = 34. Check: 34 = 11 × 3 + 1 = 6 × 5 + 4 = 4 × 7 + 6.', source: ['Hoffstein, Pipher and Silverman, An Introduction to Mathematical Cryptography (2008) · §2.8 The Chinese remainder theorem', 'https://link.springer.com/book/10.1007/978-0-387-77993-5'] }
  }
}
