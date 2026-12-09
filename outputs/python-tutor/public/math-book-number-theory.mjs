import { codingTask } from './math-linear.mjs'
import { courseNote } from './math-number-theory.mjs'
import { numberTheoryPowersChapters } from './math-book-number-theory-powers.mjs'

// Companion book for Number Theory and Cryptography. Prose is our own; the cited sections are where to read further.
const skill = 'math-number-theory'
const hps = section => ['Hoffstein, Pipher and Silverman, An Introduction to Mathematical Cryptography (2008) · ' + section, 'https://link.springer.com/book/10.1007/978-0-387-77993-5']
const mcs = section => ['Lehman, Leighton and Meyer, Mathematics for Computer Science (MIT 6.042J) · ' + section, 'https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/']
const shoup = section => ['Victor Shoup, A Computational Introduction to Number Theory and Algebra, 2nd ed. · ' + section, 'https://shoup.net/ntb/']
const crisman = section => ['Karl-Dieter Crisman, Number Theory: In Context and Interactive · ' + section, 'https://math.gordon.edu/ntic/']
const liljedahl = ['Zazkis and Liljedahl · Understanding primes: the role of representation · Journal for Research in Mathematics Education 35(3), 2004', 'https://www.nctm.org/Publications/journal-for-research-in-mathematics-education/2004/Vol35/Issue3/Understanding-Primes_-The-Role-of-Representation/']
const zazkis = ['Zazkis and Campbell · Divisibility and multiplicative structure of natural numbers · Journal for Research in Mathematics Education 27(5), 1996', 'https://doi.org/10.5951/jresematheduc.27.5.0540']

export const divisorPairsPractice = { ...codingTask('math-book-nt-divisor-pairs', skill, 'nt-divisibility', 'independent',
  'List the divisor pairs of a number',
  'Implement divisor_pairs(n) for a whole number n ≥ 1. Return a list of pairs [d, n // d], one for each divisor d of n with d ≤ n // d, in increasing order of d. Try only d up to the whole-number square root of n.',
  'def divisor_pairs(n):\n    pass',
  [
    'import math',
    '',
    'def divisor_pairs(n):',
    '    return [[d, n // d] for d in range(1, math.isqrt(n) + 1) if n % d == 0]',
  ].join('\n'),
  [
    ['divisor_pairs', [12], [[1, 12], [2, 6], [3, 4]], 'Twelve', 'Every divisor above 3 is the partner of one below it.'],
    ['divisor_pairs', [36], [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]], 'A perfect square', '6 × 6 = 36, so the last pair holds one number twice. Do not list it twice.'],
    ['divisor_pairs', [97], [[1, 97]], 'A prime', 'Nothing from 2 to 9 divides 97.'],
    ['divisor_pairs', [1], [[1, 1]], 'One', '1 = 1 × 1, and the loop runs once.'],
    ['divisor_pairs', [49], [[1, 49], [7, 7]], 'The square of a prime', 'math.isqrt(49) is 7, so 7 must be included in the range.'],
    ['divisor_pairs', [100], [[1, 100], [2, 50], [4, 25], [5, 20], [10, 10]], 'One hundred', '3 is skipped because 100 % 3 is 1.'],
  ],
  ['import math, then loop d over range(1, math.isqrt(n) + 1).', 'When n % d == 0, add [d, n // d]. Each pair already has d ≤ n // d.'],
  'Stopping the range at math.isqrt(n) instead of math.isqrt(n) + 1 misses the middle pair of a square, such as [7, 7] for 49.'), optional: true }

export const euclidStepsPractice = { ...codingTask('math-book-nt-euclid-steps', skill, 'nt-gcd-euclid', 'independent',
  'Count the steps Euclid’s algorithm takes',
  'Implement euclid(a, b) for whole numbers a, b ≥ 0 that are not both 0. Run Euclid’s algorithm, replacing (a, b) by (b, a % b) while b is not 0, and return [g, steps]: the gcd and the number of times the replacement ran.',
  'def euclid(a, b):\n    pass',
  [
    'def euclid(a, b):',
    '    steps = 0',
    '    while b:',
    '        a, b = b, a % b',
    '        steps += 1',
    '    return [a, steps]',
  ].join('\n'),
  [
    ['euclid', [252, 105], [21, 3], 'The lesson pair', 'Remainders 42, 21, then 0.'],
    ['euclid', [89, 55], [1, 9], 'Consecutive Fibonacci numbers', 'Every quotient except the last is 1, the slowest case below 100. The last division is 2 = 2 × 1 + 0.'],
    ['euclid', [105, 252], [21, 4], 'Smaller number first', 'The first step only swaps the numbers.'],
    ['euclid', [12, 0], [12, 0], 'Second number zero', 'gcd(12, 0) = 12, and no step runs.'],
    ['euclid', [0, 12], [12, 1], 'First number zero', 'One step turns (0, 12) into (12, 0).'],
    ['euclid', [1000000, 999999], [1, 2], 'Large but quick', 'The first remainder is already 1.'],
    ['euclid', [1024, 512], [512, 1], 'One divides the other', 'The first remainder is 0.'],
  ],
  ['Count inside the while loop, once per replacement.', 'Return the a that is left when b reaches 0, together with the count.'],
  'Counting the final pair (g, 0) as a step overcounts by one. The count is the number of divisions, and the last division is the one whose remainder is 0.'), optional: true }

export const bezoutPractice = { ...codingTask('math-book-nt-bezout', skill, 'nt-bezout', 'independent',
  'Find the Bézout coefficients with the smallest s',
  'Implement bezout(a, b) for whole numbers a, b ≥ 1. Return [g, s, t] where g = gcd(a, b), a·s + b·t = g, and 0 ≤ s < b // g. Exactly one pair (s, t) has s in that range.',
  'def bezout(a, b):\n    pass',
  [
    'def bezout(a, b):',
    '    old, new = (a, 1, 0), (b, 0, 1)',
    '    while new[0]:',
    '        q = old[0] // new[0]',
    '        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])',
    '    g, s, t = old',
    '    step = b // g',
    '    k = s // step',
    '    return [g, s - k * step, t + k * (a // g)]',
  ].join('\n'),
  [
    ['bezout', [252, 105], [21, 3, -7], 'The lesson pair', 'Extended Euclid gives (−2, 5). Adding the zero combination (5, −12) once gives s = 3.'],
    ['bezout', [30, 12], [6, 1, -2], 'Thirty and twelve', '30 × 1 + 12 × (−2) = 6, and 0 ≤ 1 < 2.'],
    ['bezout', [17, 5], [1, 3, -10], 'Coprime numbers', '17 × 3 = 51 = 10 × 5 + 1, so s = 3 makes 17·s leave remainder 1 on division by 5.'],
    ['bezout', [5, 17], [1, 7, -2], 'The same pair, swapped', '5 × 7 = 35 = 2 × 17 + 1.'],
    ['bezout', [6, 3], [3, 0, 1], 'One number divides the other', 'b // g is 1, so s must be 0.'],
    ['bezout', [1, 1], [1, 0, 1], 'Both one', '1 × 0 + 1 × 1 = 1.'],
    ['bezout', [1071, 462], [21, 19, -44], 'A longer run', 'Extended Euclid gives s = −3. Adding 22 = 462 // 21 gives 19, and t changes by −51.'],
  ],
  ['Run extended Euclid on rows (r, s, t), starting from (a, 1, 0) and (b, 0, 1).', 'Every pair is (s + k × b // g, t − k × a // g) for some whole k. Choose k so that s lands in 0 to b // g − 1; Python’s % or // does this even when s is negative.'],
  'Moving s without moving t breaks a·s + b·t = g. The two coefficients must shift together, by b // g and −a // g.'), optional: true }

export const linearEquationPractice = { ...codingTask('math-book-nt-solve-linear', skill, 'nt-bezout', 'independent',
  'Solve a·x + b·y = c in whole numbers',
  'Implement solve(a, b, c) for whole numbers a, b ≥ 1 and any whole number c. If a·x + b·y = c has no solution in whole numbers, return None. Otherwise return the solution [x, y] with 0 ≤ x < b // g, where g = gcd(a, b).',
  'def solve(a, b, c):\n    pass',
  [
    'def solve(a, b, c):',
    '    old, new = (a, 1, 0), (b, 0, 1)',
    '    while new[0]:',
    '        q = old[0] // new[0]',
    '        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])',
    '    g, s, t = old',
    '    if c % g:',
    '        return None',
    '    x = s * (c // g) % (b // g)',
    '    return [x, (c - a * x) // b]',
  ].join('\n'),
  [
    ['solve', [252, 105, 21], [3, -7], 'c is the gcd', 'The Bézout pair with the smallest non-negative x.'],
    ['solve', [252, 105, 63], [4, -9], 'c is a multiple of the gcd', 'Tripling (−2, 5) gives (−6, 15). Adding 2 × (5, −12) gives (4, −9).'],
    ['solve', [252, 105, 50], null, 'c is not a multiple of the gcd', 'Every combination of 252 and 105 is a multiple of 21.'],
    ['solve', [6, 10, 8], [3, -1], 'Even numbers', '6 × 3 + 10 × (−1) = 8.'],
    ['solve', [6, 10, 7], null, 'An odd target from even numbers', '6x + 10y is always even.'],
    ['solve', [5, 7, 23], [6, -1], 'Stamps of 5 and 7', '5 × 6 − 7 = 23. There is no solution with both counts at least 0.'],
    ['solve', [3, 6, 0], [0, 0], 'Target zero', 'x = 0, y = 0 is in range, since b // g = 2.'],
    ['solve', [4, 6, -2], [1, -1], 'A negative target', '4 − 6 = −2, and 0 ≤ 1 < 3.'],
  ],
  ['First find g, s and t with extended Euclid. If g does not divide c, there is no solution.', 'Multiply s by c // g, then reduce it with % (b // g). y follows from y = (c − a·x) // b, which is exact.'],
  'Returning the scaled Bézout pair without reducing x gives a correct but different answer, such as (−6, 15) for c = 63. A target that is not a multiple of g has no solution at all, however large x and y are allowed to be.'), optional: true }

export const primesUpToPractice = { ...codingTask('math-book-nt-primes-up-to', skill, 'nt-primes', 'independent',
  'List every prime up to n',
  'Implement primes_up_to(n) for a whole number n ≥ 0. Return the list of all primes p with p ≤ n, in increasing order. Remember that 1 is not prime.',
  'def primes_up_to(n):\n    pass',
  [
    'import math',
    '',
    'def primes_up_to(n):',
    '    is_prime = [False, False] + [True] * (n - 1)',
    '    for p in range(2, math.isqrt(n) + 1):',
    '        if is_prime[p]:',
    '            for m in range(p * p, n + 1, p):',
    '                is_prime[m] = False',
    '    return [k for k in range(n + 1) if is_prime[k]]',
  ].join('\n'),
  [
    ['primes_up_to', [10], [2, 3, 5, 7], 'Up to ten', '9 = 3 × 3 is crossed out by p = 3.'],
    ['primes_up_to', [1], [], 'Up to one', '1 is not prime, so the list is empty.'],
    ['primes_up_to', [0], [], 'Up to zero', 'There are no primes at all below 2.'],
    ['primes_up_to', [2], [2], 'Up to two', '2 is the only even prime.'],
    ['primes_up_to', [49], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47], 'A square limit', '49 = 7 × 7, so p = 7 must still be used. A range that stops before math.isqrt(n) keeps 49.'],
    ['primes_up_to', [30], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29], 'Up to thirty', '25 is crossed out by 5, and 7 × 7 > 30, so the sieve stops there.'],
    ['primes_up_to', [97], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], 'A prime limit', 'Include n itself when it is prime.'],
  ],
  ['Keep a list of True and False, one entry for each k from 0 to n, with 0 and 1 marked False.', 'For each p from 2 to math.isqrt(n) still marked True, mark p × p, p × p + p, … False. Trial division of each k up to its square root also works.'],
  'Two mistakes catch the eye: listing 1 as a prime, and stopping the outer loop one step early, so that the square of the last prime needed, such as 49, is never crossed out.'), optional: true }

export const factorPractice = { ...codingTask('math-book-nt-factor', skill, 'nt-factorization', 'independent',
  'Factor a number into primes',
  'Implement factor(n) for a whole number n ≥ 2. Return the list of its prime factors in increasing order, each repeated as often as it divides n, so that their product is n.',
  'def factor(n):\n    pass',
  ['def factor(n):', '    found = []', '    d = 2', '    while d * d <= n:', '        while n % d == 0:', '            found.append(d)', '            n //= d', '        d += 1', '    if n > 1:', '        found.append(n)', '    return found'].join('\n'),
  [
    ['factor', [360], [2, 2, 2, 3, 3, 5], 'Three hundred and sixty', '360 = 2³ × 3² × 5.'],
    ['factor', [97], [97], 'A prime', 'No d with d × d ≤ 97 divides it, so the leftover 97 is the whole answer.'],
    ['factor', [1001], [7, 11, 13], 'Three different primes', 'After dividing by 7 and 11, the leftover 13 has to be added after the loop.'],
    ['factor', [30031], [59, 509], 'Euclid’s 30031', '2 × 3 × 5 × 7 × 11 × 13 + 1 = 59 × 509.'],
    ['factor', [1024], [2, 2, 2, 2, 2, 2, 2, 2, 2, 2], 'A power of two', 'Divide by 2 as long as it goes: ten times.'],
    ['factor', [49], [7, 7], 'A prime squared', 'The loop must still run when d × d equals n.'],
    ['factor', [2], [2], 'The smallest prime', 'The loop never runs, and 2 is the leftover.'],
    ['factor', [2000006], [2, 1000003], 'A large prime factor', 'After the 2, the loop tries d up to 1000 and finds nothing, so 1000003 is prime.'],
  ],
  ['Try d = 2, 3, 4, … while d × d ≤ n. Inside, divide n by d with a while loop for as long as it goes, adding d each time.', 'After the loop, a leftover n above 1 is one last prime. Add it.'],
  'Two mistakes are common: forgetting the leftover, which drops the largest prime of 1001 and returns [] for a prime, and using if instead of an inner while, which takes each factor out only once and lets composite d such as 4 slip into the list.'), optional: true }

const primesChapter = {
  id: 'nt-primes', title: 'Find primes and prove they never run out', lesson: 'nt-primes',
  intro: 'Test a number for primality by trial division up to its square root, follow Euclid’s proof that the primes never run out, and sieve out every prime up to a limit.',
  before: 'Read Decide when one number divides another, and Prove a statement by contradiction in Discrete Mathematics. Euclid’s proof uses its smallest-counterexample result.',
  parts: [
    {
      id: 'trial-division', title: 'Test a number by trial division',
      prose: [
        'A prime has exactly two positive divisors, 1 and itself. Every composite n has a divisor d with 2 ≤ d ≤ √n, because its divisors pair off around √n. So trying d = 2 up to math.isqrt(n) decides the question, and a prime n costs about √n trials, the most of any number near it.',
        'The first divisor the search finds is always prime: if it had a smaller factor, that factor would divide n and would have been found first. This is why the factorisation lesson can divide by every d in turn without checking that d is prime.',
      ],
      example: {
        code: ['import math', '', 'def is_prime(n):', '    if n < 2:', '        return False', '    for d in range(2, math.isqrt(n) + 1):', '        if n % d == 0:', '            return False', '    return True', '', 'print([n for n in range(-1, 30) if is_prime(n)])', 'for n in [91, 97, 10007, 1000003]:', '    print(n, is_prime(n), math.isqrt(n) - 1, "trials at most")'].join('\n'),
        observed: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]\n91 False 8 trials at most\n97 True 8 trials at most\n10007 True 99 trials at most\n1000003 True 999 trials at most',
        label: 'Test primality by trial division and count the trials',
      },
      check: { prompt: 'Which of these numbers is prime?', choices: ['89', '91', '51'], correct: 0,
        explain: 'math.isqrt(89) = 9, and none of 2, 3, 5 and 7 divides 89, so it is prime. 91 = 7 × 13 and 51 = 3 × 17.' },
      margin: {
        title: 'Primes have no shape of their own',
        text: 'Zazkis and Liljedahl studied how prospective teachers reason about primes. A prime is defined by what it lacks, a factorisation into smaller numbers, so it has no visible form, and learners lean on shortcuts such as “odd” or “not in a times table I know”. Writing a number as a product is often the clearest way to see that it is not prime.',
        source: liljedahl
      },
      questions: [['Why is 1 not counted as a prime?', 'A prime has exactly two positive divisors, and 1 has only one. Counting 1 as prime would also spoil unique factorisation: 6 = 2 × 3 = 1 × 2 × 3 = 1 × 1 × 2 × 3.']],
      source: hps('§1.4 Prime numbers, unique factorization, and finite fields')
    },
    {
      id: 'never-run-out', title: 'Prove the primes never run out',
      prose: [
        'Suppose p₁, …, pₖ were every prime. N = p₁ × … × pₖ + 1 is at least 3, so it has a prime divisor q. Each pᵢ divides N − 1, so if it also divided N it would divide their difference, 1, which is impossible. So q is a prime missing from the list.',
        'The proof never claims that N is prime. For the first six primes N = 30031 = 59 × 509. Its prime factors are new, and that is all the contradiction needs.',
      ],
      example: {
        code: ['listed = [2, 3, 5, 7, 11, 13]', 'N = 1', 'for p in listed:', '    N *= p', 'N += 1', 'print(N, [N % p for p in listed])', 'd = 2', 'while N % d:', '    d += 1', 'print(d, N // d, d in listed)'].join('\n'),
        observed: '30031 [1, 1, 1, 1, 1, 1]\n59 509 False',
        label: 'Check every listed prime leaves remainder 1, then find a new prime factor',
      },
      questions: [['Someone says: “Euclid’s proof shows that the product of the first k primes, plus 1, is always prime.” What is wrong?', 'The proof only shows that N has a prime factor that is not among the first k primes. N itself can be composite, as 30031 = 59 × 509 shows.']],
      source: mcs('9.3 Prime Mysteries')
    },
    {
      id: 'sieve', title: 'Sieve out the composites',
      prose: [
        'The sieve of Eratosthenes marks every number from 2 to n as a candidate. Each time it reaches a candidate p, p is prime, and it crosses out p × p, p × p + p, and so on. Smaller multiples k × p with k < p were crossed out earlier by a prime factor of k. Once p × p > n, every remaining candidate is prime.',
        'The sieve does about n × ln ln n crossings in all, which grows only a little faster than n. That is far less work than testing each number separately by trial division.',
      ],
      example: {
        code: ['import math', '', 'def sieve(n):', '    is_prime = [False, False] + [True] * (n - 1)', '    for p in range(2, math.isqrt(n) + 1):', '        if is_prime[p]:', '            for m in range(p * p, n + 1, p):', '                is_prime[m] = False', '    return [k for k in range(n + 1) if is_prime[k]]', '', 'print(sieve(50))', 'print(len(sieve(1000)), len(sieve(10000)))'].join('\n'),
        observed: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47]\n168 1229',
        label: 'Sieve to 50, then count the primes below 1000 and 10000',
      },
      questions: [['When p = 5, why does the sieve start crossing at 25 rather than at 10?', '10, 15 and 20 are 2 × 5, 3 × 5 and 4 × 5. Each has a factor smaller than 5, so p = 2 or p = 3 crossed it out already. The first multiple of 5 with no smaller prime factor is 5 × 5.']],
      source: hps('§1.4 Prime numbers, unique factorization, and finite fields')
    },
  ],
  practice: primesUpToPractice.id,
}

const factorizationChapter = {
  id: 'nt-factorization', title: 'Factor a number into primes, uniquely', lesson: 'nt-factorization',
  intro: 'Prove Euclid’s lemma from Bézout’s identity, use it to show that factorisation into primes is unique, read the gcd and lcm from the exponents, and see how the primes thin out.',
  before: 'Read Find primes and prove they never run out, and the all-solutions part of Write the gcd as a combination of the two numbers, whose lemma this chapter uses.',
  parts: [
    {
      id: 'euclid-lemma', title: 'Prove Euclid’s lemma',
      prose: [
        'Euclid’s lemma: if a prime p divides a × b, then p ∣ a or p ∣ b. If p ∤ a, then gcd(p, a) = 1, because the only positive divisors of p are 1 and p. The Part A lemma, that n ∣ m·x with gcd(m, n) = 1 forces n ∣ x, then gives p ∣ b.',
        'By induction on the number of factors, a prime that divides a product of any length divides one of its factors.',
      ],
      table: { caption: 'Products that 6 divides although 6 divides neither factor', columns: ['a', 'b', 'a × b', 'gcd(6, a)'],
        rows: [['2', '3', '6', '2'], ['2', '9', '18', '2'], ['3', '4', '12', '3'], ['3', '8', '24', '3'], ['4', '9', '36', '2'], ['8', '9', '72', '2']] },
      check: { prompt: '7 divides a × b, and 7 does not divide a. What follows?', choices: ['7 divides b', '7 divides a + b', 'Nothing can be said about b'], correct: 0,
        explain: '7 is prime and does not divide a, so gcd(7, a) = 1. Euclid’s lemma then gives 7 ∣ b.' },
      questions: [['In every row of the table, gcd(6, a) is larger than 1. Why must that be so?', 'If gcd(6, a) were 1, the Part A lemma would force 6 ∣ b, and no row has that. The lemma fails for 6 only because 6 can share a factor with a without dividing it.']],
      source: hps('§1.4 Prime numbers, unique factorization, and finite fields')
    },
    {
      id: 'unique-factorisation', title: 'Factor uniquely',
      prose: [
        'Existence: a smallest n ≥ 2 with no factorisation into primes would not be prime, so n = a × b with both factors smaller, and joining their factorisations gives one for n.',
        'Uniqueness: if p₁ × p₂ × … = q₁ × q₂ × …, Euclid’s lemma makes p₁ divide some qⱼ, so p₁ = qⱼ. Cancelling it leaves two shorter equal products, and repeating empties both lists at the same time. So any two routes to the primes of n end with the same primes, the same number of times.',
      ],
      example: {
        code: ['def factor(n):', '    found = []', '    d = 2', '    while d * d <= n:', '        while n % d == 0:', '            found.append(d)', '            n //= d', '        d += 1', '    if n > 1:', '        found.append(n)', '    return found', '', 'for a, b in [(8, 45), (10, 36), (2, 180), (15, 24)]:', '    print(a, b, sorted(factor(a) + factor(b)))'].join('\n'),
        observed: '8 45 [2, 2, 2, 3, 3, 5]\n10 36 [2, 2, 2, 3, 3, 5]\n2 180 [2, 2, 2, 3, 3, 5]\n15 24 [2, 2, 2, 3, 3, 5]',
        label: 'Split 360 four ways and factor each half',
      },
      questions: [['Unique factorisation is a theorem, not a definition. Find a number system where it fails.', 'Among the even numbers 2, 4, 6, …, call one “even-prime” if it is not a product of two smaller even numbers. 2, 6, 10 and 18 are all even-prime, and 60 = 6 × 10 = 2 × 30, while 30 is even-prime too. So 60 has two different factorisations into even-primes. The ordinary proof needs Euclid’s lemma, which fails here.']],
      source: mcs('9.4 The Fundamental Theorem of Arithmetic')
    },
    {
      id: 'exponents', title: 'Read the gcd and lcm from the exponents',
      prose: [
        'Write each number as a product of prime powers, such as 360 = 2³ × 3² × 5 and 84 = 2² × 3 × 7. A common divisor can use each prime at most as often as both numbers do, so gcd takes the smaller exponent of each prime and lcm the larger: gcd = 2² × 3 = 12 and lcm = 2³ × 3² × 5 × 7 = 2520.',
        'Since min(x, y) + max(x, y) = x + y for each prime, gcd × lcm = 360 × 84, the formula from Part A. Euclid’s algorithm is still the way to compute a gcd, because factoring large numbers is slow, as Part E relies on.',
      ],
      example: {
        code: ['import math', '', 'def factor(n):', '    found = {}', '    d = 2', '    while d * d <= n:', '        while n % d == 0:', '            found[d] = found.get(d, 0) + 1', '            n //= d', '        d += 1', '    if n > 1:', '        found[n] = found.get(n, 0) + 1', '    return found', '', 'a, b = factor(360), factor(84)', 'print(a, b)', 'g = l = 1', 'for p in set(a) | set(b):', '    g *= p ** min(a.get(p, 0), b.get(p, 0))', '    l *= p ** max(a.get(p, 0), b.get(p, 0))', 'print(g, math.gcd(360, 84), l, 360 * 84 // math.gcd(360, 84))'].join('\n'),
        observed: '{2: 3, 3: 2, 5: 1} {2: 2, 3: 1, 7: 1}\n12 12 2520 2520',
        label: 'Build the gcd and lcm from prime exponents and compare',
      },
      questions: [['Without computing, what is gcd(2⁵ × 3 × 11, 2² × 3⁴ × 7)?', 'Take the smaller exponent of each prime: 2² × 3¹, and 7 and 11 appear in only one number, so their exponent is 0. The gcd is 12.']],
      source: mcs('9.4 The Fundamental Theorem of Arithmetic')
    },
    {
      id: 'density', title: 'Count how the primes thin out',
      prose: [
        'There are 25 primes below 100 but only 168 below 1000. The prime number theorem says that the number of primes up to x is about x / ln x, so near x roughly one number in ln x is prime. The ratio of the true count to x / ln x tends to 1, though slowly.',
        'For cryptography the useful reading is the density. Near 2¹⁰²⁴, ln x is about 1024 × ln 2 ≈ 710, so about one number in 710 is prime, and one odd number in 355. Large primes are common enough to find by testing random numbers, which Part D does with a fast probable-prime test.',
      ],
      example: {
        code: ['import math', '', 'def sieve(n):', '    is_prime = [False, False] + [True] * (n - 1)', '    for p in range(2, math.isqrt(n) + 1):', '        if is_prime[p]:', '            for m in range(p * p, n + 1, p):', '                is_prime[m] = False', '    return [k for k in range(n + 1) if is_prime[k]]', '', 'for n in [1000, 10000, 100000]:', '    count = len(sieve(n))', '    print(n, count, round(n / math.log(n)), round(count / (n / math.log(n)), 3))', 'print(round(1024 * math.log(2)))'].join('\n'),
        observed: '1000 168 145 1.161\n10000 1229 1086 1.132\n100000 9592 8686 1.104\n710',
        label: 'Compare the prime count with n / ln n',
      },
      margin: {
        title: 'A century from guess to proof',
        text: 'Gauss and Legendre guessed the x / ln x law around 1800 from tables of primes. Chebyshev showed in the 1850s that the count stays within constant factors of it, and Hadamard and de la Vallée Poussin proved the full theorem independently in 1896.',
        source: shoup('Chapter 5, The distribution of primes')
      },
      questions: [['About how many random 512-bit numbers would you expect to test before finding a prime?', 'ln(2⁵¹²) = 512 × ln 2 ≈ 355, so about 355 random numbers, or about 178 if you test only odd ones.']]
    },
  ],
  practice: factorPractice.id,
}

const shiftLine = 'chr((ord(ch) - 65 + k) % 26 + 65) if ch.isupper() else ch'

export const crackShiftPractice = { ...codingTask('math-book-nt-crack-shift', skill, 'nt-residues', 'independent',
  'Break a shift cipher with a known word',
  'A message in capital letters, spaces and punctuation was encrypted with a shift cipher: each capital letter x became (x + k) mod 26, with A = 0, and other characters were left alone. Implement crack(secret, word): return the smallest key k from 0 to 25 for which decrypting secret produces text that contains word. Return None if no key works.',
  'def crack(secret, word):\n    pass',
  [
    'def crack(secret, word):',
    '    for k in range(26):',
    '        plain = \'\'.join(chr((ord(ch) - 65 - k) % 26 + 65) if ch.isupper() else ch for ch in secret)',
    '        if word in plain:',
    '            return k',
    '    return None',
  ].join('\n'),
  [
    ['crack', ['WKH HQHPB LV QHDU', 'THE'], 3, 'The lesson message', 'Shifting back by 3 gives THE ENEMY IS NEAR.'],
    ['crack', ['HELLO', 'HELLO'], 0, 'Key zero', 'k = 0 leaves the text unchanged, and it is the smallest key.'],
    ['crack', ['ZEBRA', 'CHEUD'], 23, 'Wrapping around', 'Decrypting ZEBRA by 23 is the same as encrypting it by 3, which gives CHEUD.'],
    ['crack', ['MEET AT NOON!', 'NOON!'], 0, 'Punctuation stays', 'The ! is not a letter, so it is left alone.'],
    ['crack', ['PHHW DW QRRQ', 'NOON'], 3, 'A word at the end', 'MEET AT NOON contains NOON.'],
    ['crack', ['ABC', 'ACE'], null, 'No key works', 'A shift keeps the gaps between letters, and ACE has gaps of 2.'],
  ],
  ['Loop k from 0 to 25. For each k, shift every capital letter back by k with (ord(ch) − 65 − k) % 26 + 65.', 'Return k as soon as word appears in the decryption, and None after the loop.'],
  'Shifting forward instead of back finds 26 − k rather than k, except when k is 0 or 13. Shifting every character, spaces too, turns spaces into other symbols and the word is never found.'), optional: true }

export const inversePractice = { ...codingTask('math-book-nt-inverse', skill, 'nt-inverse', 'independent',
  'Find an inverse modulo m',
  'Implement inverse(a, m) for whole numbers a ≥ 0 and m ≥ 2. Return the s from 0 to m − 1 with a·s ≡ 1 (mod m), or None when a has no inverse modulo m. Use extended Euclid or pow(a, -1, m), which raises ValueError when there is no inverse.',
  'def inverse(a, m):\n    pass',
  [
    'def inverse(a, m):',
    '    old, new = (a, 1, 0), (m, 0, 1)',
    '    while new[0]:',
    '        q = old[0] // new[0]',
    '        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])',
    '    g, s, t = old',
    '    return s % m if g == 1 else None',
  ].join('\n'),
  [
    ['inverse', [7, 26], 15, 'Seven modulo 26', '7 × 15 = 105 = 4 × 26 + 1.'],
    ['inverse', [13, 26], null, 'A zero divisor', 'gcd(13, 26) = 13, and 13 × 2 ≡ 0.'],
    ['inverse', [3, 7], 5, 'Modulo a prime', '3 × 5 = 15 = 2 × 7 + 1.'],
    ['inverse', [25, 26], 25, 'Its own inverse', '25 ≡ −1, and (−1) × (−1) = 1.'],
    ['inverse', [1, 2], 1, 'The smallest case', '1 × 1 = 1.'],
    ['inverse', [0, 5], null, 'Zero', '0 × s is always 0, never 1.'],
    ['inverse', [30, 7], 4, 'a larger than m', '30 ≡ 2, and 2 × 4 = 8 ≡ 1.'],
    ['inverse', [17, 3120], 2753, 'The classic RSA exponent', '17 × 2753 = 46801 = 15 × 3120 + 1. Part E uses this pair.'],
  ],
  ['Run extended Euclid on (a, 1, 0) and (m, 0, 1). The answer row is (g, s, t) with a·s + m·t = g.', 'If g is 1, s is an inverse; reduce it with s % m so it lies from 0 to m − 1. Otherwise return None.'],
  'Returning s without % m gives a negative answer such as −11 for 7 mod 26. Returning s when the gcd is not 1 gives a number that does not undo a.'), optional: true }

export const crtPractice = { ...codingTask('math-book-nt-crt', skill, 'nt-crt', 'independent',
  'Rebuild a number from its remainders',
  'Implement crt(remainders, moduli) for lists of the same length. The moduli are at least 2 and pairwise coprime, and each remainder is from 0 to its modulus minus 1. Return the unique x from 0 to M − 1, where M is the product of the moduli, with x % moduli[i] == remainders[i] for every i.',
  'def crt(remainders, moduli):\n    pass',
  [
    'def crt(remainders, moduli):',
    '    M = 1',
    '    for m in moduli:',
    '        M *= m',
    '    x = 0',
    '    for r, m in zip(remainders, moduli):',
    '        N = M // m',
    '        x += r * N * pow(N, -1, m)',
    '    return x % M',
  ].join('\n'),
  [
    ['crt', [[2, 3, 2], [3, 5, 7]], 23, 'Sunzi’s puzzle', '23 = 7 × 3 + 2 = 4 × 5 + 3 = 3 × 7 + 2.'],
    ['crt', [[1, 4, 6], [3, 5, 7]], 34, 'Other remainders', 'The same pieces 70, 21 and 15 give 244 ≡ 34.'],
    ['crt', [[3, 4], [10, 21]], 193, 'Two moduli', '193 = 19 × 10 + 3 = 9 × 21 + 4.'],
    ['crt', [[0, 0, 1], [4, 9, 25]], 576, 'Prime powers', '576 = 24², a multiple of 36 that is 1 more than a multiple of 25.'],
    ['crt', [[0, 0], [5, 7]], 0, 'All remainders zero', 'x = 0 is the only answer below 35.'],
    ['crt', [[4], [9]], 4, 'One modulus', 'With a single congruence the answer is its remainder.'],
    ['crt', [[3, 4], [7, 11]], 59, 'The RSA split', 'Part E splits work mod 77 into work mod 7 and mod 11, then joins the results like this.'],
  ],
  ['Multiply the moduli to get M. For each modulus m, N = M // m has an inverse modulo m.', 'Add r × N × inverse for every pair, then reduce the total with % M.'],
  'Forgetting the final % M returns a correct but large x, such as 233 for Sunzi’s puzzle. A search over every x below M also works, but it takes M steps, and M can have hundreds of digits.'), optional: true }

const residuesChapter = {
  id: 'nt-residues', title: 'Calculate modulo m and break a shift cipher', lesson: 'nt-residues',
  intro: 'Treat the remainders mod m as a number system, read its addition and multiplication tables, and break a shift cipher by trying every key and by counting letters.',
  before: 'Read Calculate with remainders in Discrete Mathematics, and know Python’s % for negative numbers.',
  parts: [
    {
      id: 'residue-system', title: 'Read the tables of ℤ/6ℤ',
      prose: [
        'ℤ/mℤ has m elements, 0 to m − 1. Each row of its addition table is the previous row shifted by one, so every row holds every element once: any equation a + x ≡ b has exactly one solution, x ≡ b − a.',
        'The multiplication table is less tidy. Modulo 6, the rows for 1 and 5 hold every element, but the rows for 2, 3 and 4 repeat values and contain 0 in more than one place. Those are the numbers that share a factor with 6, and the next chapter shows why that matters.',
      ],
      example: {
        code: ['m = 6', 'print("+", [b for b in range(m)])', 'for a in range(m):', '    print(a, [(a + b) % m for b in range(m)])', 'print("x", [b for b in range(m)])', 'for a in range(m):', '    print(a, [a * b % m for b in range(m)])'].join('\n'),
        observed: '+ [0, 1, 2, 3, 4, 5]\n0 [0, 1, 2, 3, 4, 5]\n1 [1, 2, 3, 4, 5, 0]\n2 [2, 3, 4, 5, 0, 1]\n3 [3, 4, 5, 0, 1, 2]\n4 [4, 5, 0, 1, 2, 3]\n5 [5, 0, 1, 2, 3, 4]\nx [0, 1, 2, 3, 4, 5]\n0 [0, 0, 0, 0, 0, 0]\n1 [0, 1, 2, 3, 4, 5]\n2 [0, 2, 4, 0, 2, 4]\n3 [0, 3, 0, 3, 0, 3]\n4 [0, 4, 2, 0, 4, 2]\n5 [0, 5, 4, 3, 2, 1]',
        label: 'Print the addition and multiplication tables modulo 6',
      },
      check: { prompt: 'Modulo 6, how many solutions does 2x ≡ 4 have among 0 to 5?', choices: ['Two: x = 2 and x = 5', 'One: x = 2', 'None'], correct: 0,
        explain: 'The row for 2 is 0, 2, 4, 0, 2, 4, so 4 appears under x = 2 and x = 5. Halving is not well defined modulo 6, because 2 shares a factor with 6.' },
      questions: [['In the multiplication table mod 6, which rows contain a 1? What do those numbers have in common?', 'Only the rows for 1 and 5, since 1 × 1 = 1 and 5 × 5 = 25 ≡ 1. They are the numbers from 1 to 5 with gcd 1 with 6.']],
      source: hps('§1.3 Modular arithmetic')
    },
    {
      id: 'shift-cipher', title: 'Shift letters in ℤ/26ℤ',
      prose: [
        'With A = 0, …, Z = 25, ord(ch) − 65 gives a capital letter’s number, because ord(\'A\') is 65. The shift cipher with key k sends x to (x + k) mod 26 and leaves spaces and punctuation alone. Its decryption is the shift by −k.',
        'Writing a cipher as arithmetic makes its weaknesses visible. Keys add, so encrypting twice is encrypting once. And because the map is the same for every position, each plaintext letter always turns into the same ciphertext letter.',
      ],
      example: {
        code: ['def shift(text, k):', '    return \'\'.join(' + shiftLine + ' for ch in text)', '', 'secret = shift(\'ATTACK AT DAWN\', 5)', 'print(secret)', 'print(shift(secret, 21), shift(secret, -5))', 'print([k for k in range(26) if shift(secret, -k) == \'ATTACK AT DAWN\'])'].join('\n'),
        observed: 'FYYFHP FY IFBS\nATTACK AT DAWN ATTACK AT DAWN\n[5]',
        label: 'Encrypt, decrypt two ways, and search every key',
      },
      questions: [['ROT13 is the shift cipher with k = 13. Why does applying it twice give back the original text?', '13 + 13 = 26 ≡ 0 (mod 26), so two shifts by 13 make the shift by 0. ROT13 is its own inverse because 13 is its own negative mod 26.']],
      source: hps('§1.1 Simple substitution ciphers')
    },
    {
      id: 'frequency', title: 'Count letters instead of trying keys',
      prose: [
        'In English text E is the most common letter, then T and A. A shift cipher moves every E to one letter, so the commonest ciphertext letter is a good guess for E, and the key follows from one subtraction. In a short message the guess can be wrong, so try the top few candidates in order.',
        'Counting beats key search only when keys are many. For a general substitution cipher, which may send each letter to any other, there are 26! ≈ 4 × 10²⁶ keys, but letter counts still break it. A large key space alone does not make a cipher strong.',
      ],
      example: {
        code: ['text = \'IT WAS THE BEST OF TIMES IT WAS THE WORST OF TIMES IT WAS THE AGE OF WISDOM IT WAS THE AGE OF FOOLISHNESS\'', 'k = 7', 'secret = \'\'.join(' + shiftLine + ' for ch in text)', 'counts = {}', 'for ch in secret:', '    if ch.isupper():', '        counts[ch] = counts.get(ch, 0) + 1', 'ranked = sorted(counts, key=lambda ch: -counts[ch])', 'print(ranked[:4], [counts[ch] for ch in ranked[:4]])', 'for guess in ranked[:3]:', '    key = (ord(guess) - ord(\'E\')) % 26', '    plain = \'\'.join(chr((ord(ch) - 65 - key) % 26 + 65) if ch.isupper() else ch for ch in secret)', '    print(guess, key, plain[:20])'].join('\n'),
        observed: '[\'A\', \'Z\', \'L\', \'P\'] [12, 12, 10, 8]\nA 22 TE HLD ESP MPDE ZQ E\nZ 21 UF IME FTQ NQEF AR F\nL 7 IT WAS THE BEST OF T',
        label: 'Rank ciphertext letters and test the top guesses for E',
      },
      margin: {
        title: 'The first written cryptanalysis',
        text: 'The ninth-century scholar al-Kindi described frequency analysis in Baghdad: count the letters of a long ciphertext, compare them with the letter counts of ordinary text in the same language, and match the two lists. It broke every simple substitution cipher for the next thousand years.',
        source: hps('§1.1 Simple substitution ciphers')
      },
      questions: [['In the example the commonest ciphertext letters were A and Z, not the image of E. Why, and why did the third guess work?', 'The sample is short and full of IT, WAS and TIMES, so T and S, which become A and Z, outnumber E. The image of E, L, came third. With longer text the counts settle nearer to ordinary English.']]
    },
  ],
  practice: crackShiftPractice.id,
}

const inverseChapter = {
  id: 'nt-inverse', title: 'Divide modulo m with an inverse', lesson: 'nt-inverse',
  intro: 'Decide when a number has an inverse modulo m, find it with extended Euclid, solve a·x ≡ b, and build and break the affine cipher.',
  before: 'Read Calculate modulo m and break a shift cipher, and Write the gcd as a combination of the two numbers: an inverse is a Bézout coefficient.',
  parts: [
    {
      id: 'units', title: 'Find the units and their inverses',
      prose: [
        'a·s ≡ 1 (mod m) says a·s + m·t = 1 for some whole t. That is Bézout’s identity with gcd 1, so a has an inverse exactly when gcd(a, m) = 1, and the Bézout coefficient s, reduced mod m, is the inverse. The inverse is unique: if s and s′ both work, s ≡ s·(a·s′) = (s·a)·s′ ≡ s′.',
        'The units mod m are closed under multiplication, because a product of numbers coprime to m is coprime to m. Their count is written φ(m), Euler’s phi function, and Part D uses it: φ(26) = 12 and φ(p) = p − 1 for a prime p.',
      ],
      table: { caption: 'Inverses modulo 26', columns: ['a', 'Inverse', 'a × inverse', 'As 26q + 1'],
        rows: [['1', '1', '1', '26 × 0 + 1'], ['3', '9', '27', '26 × 1 + 1'], ['5', '21', '105', '26 × 4 + 1'], ['7', '15', '105', '26 × 4 + 1'], ['11', '19', '209', '26 × 8 + 1'], ['17', '23', '391', '26 × 15 + 1'], ['25', '25', '625', '26 × 24 + 1']] },
      example: {
        code: ['import math', '', 'for m in [10, 12, 13]:', '    units = [a for a in range(1, m) if math.gcd(a, m) == 1]', '    print(m, len(units), [(a, pow(a, -1, m)) for a in units])'].join('\n'),
        observed: '10 4 [(1, 1), (3, 7), (7, 3), (9, 9)]\n12 4 [(1, 1), (5, 5), (7, 7), (11, 11)]\n13 12 [(1, 1), (2, 7), (3, 9), (4, 10), (5, 8), (6, 11), (7, 2), (8, 5), (9, 3), (10, 4), (11, 6), (12, 12)]',
        label: 'List the units and inverses for three moduli',
      },
      questions: [['Modulo 12, every unit is its own inverse. Check it for 5 and 7.', '5 × 5 = 25 = 2 × 12 + 1 and 7 × 7 = 49 = 4 × 12 + 1. So dividing by 5 mod 12 is the same as multiplying by 5.']],
      source: hps('§1.3 Modular arithmetic')
    },
    {
      id: 'linear-congruence', title: 'Solve a·x ≡ b (mod m)',
      prose: [
        'Let g = gcd(a, m). Any a·x − b that is a multiple of m is a combination of a and m plus −b, so a solution needs g ∣ b. When g ∣ b, divide everything by g: (a/g)·x ≡ b/g (mod m/g), where a/g is now a unit. That gives one solution x₀ mod m/g, and so exactly g solutions mod m: x₀, x₀ + m/g, …, x₀ + (g − 1)·m/g.',
        'With g = 1 this is one solution, x ≡ s·b. Modulo a prime every equation with a ≢ 0 has exactly one solution, just as in ordinary arithmetic.',
      ],
      example: {
        code: ['import math', '', 'def solve(a, b, m):', '    g = math.gcd(a, m)', '    if b % g:', '        return []', '    a, b, m2 = a // g, b // g, m // g', '    x = pow(a, -1, m2) * b % m2', '    return [x + k * m2 for k in range(g)]', '', 'print(solve(7, 3, 26))', 'print(solve(4, 6, 26))', 'print(solve(4, 3, 26))', 'print([x for x in range(26) if 4 * x % 26 == 6])'].join('\n'),
        observed: '[19]\n[8, 21]\n[]\n[8, 21]',
        label: 'Solve three congruences and check one by search',
      },
      check: { prompt: 'How many solutions does 6x ≡ 4 (mod 10) have among 0 to 9?', choices: ['Two', 'One', 'None'], correct: 0,
        explain: 'gcd(6, 10) = 2 divides 4, so there are 2 solutions. Dividing by 2 gives 3x ≡ 2 (mod 5), so x ≡ 4 (mod 5): x = 4 and x = 9. Check: 24 and 54 both end in 4.' },
      questions: [['Why can 4x ≡ 3 (mod 26) never be solved?', 'gcd(4, 26) = 2 and 2 does not divide 3. Directly: 4x is even, 26q + 3 is odd, so they are never equal.']],
      source: crisman('Linear congruences')
    },
    {
      id: 'affine', title: 'Build and break the affine cipher',
      prose: [
        'The affine cipher sends x to a·x + b mod 26 and needs a to be a unit, so that decryption x = s·(y − b), with s the inverse of a, is possible. Twelve choices of a and 26 of b give 312 keys.',
        'Two known letters usually break it. If plaintext x₁, x₂ became y₁, y₂, then a·(x₁ − x₂) ≡ y₁ − y₂ is a linear congruence for a, and b follows from y₁ = a·x₁ + b. When x₁ − x₂ is a unit mod 26, the congruence has exactly one solution and the key is found. When it shares a factor with 26, the congruence can have several solutions, as the previous part showed: A → A and N → N fits every unit a with b = 0, so more known text is needed. Even without known text, 312 keys take no time to try.',
      ],
      example: {
        code: ['def affine(text, a, b):', '    return \'\'.join(chr((a * (ord(ch) - 65) + b) % 26 + 65) for ch in text)', '', 'secret = affine(\'ATTACKATDAWN\', 7, 3)', 'print(secret)', 's = pow(7, -1, 26)', 'print(\'\'.join(chr(s * (ord(ch) - 65 - 3) % 26 + 65) for ch in secret))', 'keys = [(a, b) for a in range(26) for b in range(26) if len({affine(ch, a, b) for ch in \'ABCDEFGHIJKLMNOPQRSTUVWXYZ\'}) == 26]', 'print(len(keys))'].join('\n'),
        observed: 'DGGDRVDGYDBQ\nATTACKATDAWN\n312',
        label: 'Encrypt, decrypt with the inverse, and count the working keys',
      },
      questions: [['A ciphertext from an affine cipher begins DG, and the message is known to begin AT. Find a and b.', 'A = 0 goes to D = 3, so b = 3. T = 19 goes to G = 6, so 19a + 3 ≡ 6 and 19a ≡ 3. T − A = 19 is a unit mod 26, so a is determined: the inverse of 19 mod 26 is 11, so a ≡ 33 ≡ 7. The key is (7, 3).']],
      source: hps('§1.3 Modular arithmetic')
    },
  ],
  practice: inversePractice.id,
}

const crtChapter = {
  id: 'nt-crt', title: 'Rebuild a number from its remainders', lesson: 'nt-crt',
  intro: 'Construct the unique number with given remainders for coprime moduli, see what goes wrong when moduli share a factor, and use the theorem to split one large calculation into two small ones.',
  before: 'Read Divide modulo m with an inverse. The construction uses one inverse per modulus.',
  parts: [
    {
      id: 'construct', title: 'Build x from one piece per modulus',
      prose: [
        'For pairwise coprime moduli with product M, the piece for modulus m is e = N·s, where N = M / m and s is the inverse of N mod m. Then e ≡ 1 (mod m) and e ≡ 0 for every other modulus. Weighting each piece by its remainder and adding gives the answer, reduced mod M.',
        'The pieces depend only on the moduli. Once 70, 21 and 15 are known for 3, 5 and 7, every system with those moduli is a weighted sum of them.',
      ],
      example: {
        code: ['def crt(remainders, moduli):', '    M = 1', '    for m in moduli:', '        M *= m', '    x = 0', '    for r, m in zip(remainders, moduli):', '        N = M // m', '        x += r * N * pow(N, -1, m)', '    return x % M', '', 'print(crt([2, 3, 2], [3, 5, 7]))', 'print(crt([1, 4, 6], [3, 5, 7]))', 'print(crt([3, 4], [10, 21]))', 'print(crt([0, 0, 1], [4, 9, 25]))'].join('\n'),
        observed: '23\n34\n193\n576',
        label: 'Solve four systems with the same construction',
      },
      questions: [['Find the three pieces for the moduli 4, 9 and 25.', 'M = 900. For 4: N = 225 ≡ 1 (mod 4), so the piece is 225. For 9: N = 100 ≡ 1 (mod 9), so 100. For 25: N = 36 ≡ 11 (mod 25), whose inverse is 16, so 36 × 16 = 576.']],
      source: hps('§2.8 The Chinese remainder theorem')
    },
    {
      id: 'shared-factors', title: 'Handle moduli that share a factor',
      prose: [
        'Let d = gcd(m₁, m₂). Since d divides both moduli, x mod m₁ and x mod m₂ each fix x mod d, so a solution needs r₁ ≡ r₂ (mod d). That condition is also enough: when it holds there is exactly one solution modulo lcm(m₁, m₂), and when it fails there is none. It must be the gcd, not just any shared factor: x ≡ 0 (mod 4) and x ≡ 2 (mod 8) agree mod 2 but not mod gcd = 4, and no x satisfies both. For 4 and 6 only half of the 24 remainder pairs ever occur.',
      ],
      table: { caption: 'Which pairs x ≡ r₁ (mod 4), x ≡ r₂ (mod 6) can be solved', columns: ['r₁', 'r₂', 'Parities agree?', 'Smallest x'],
        rows: [['1', '3', 'yes, both odd', '9'], ['1', '2', 'no', 'none'], ['0', '4', 'yes, both even', '4'], ['2', '0', 'yes, both even', '6'], ['3', '0', 'no', 'none']] },
      check: { prompt: 'x ≡ 3 (mod 6) and x ≡ 5 (mod 9). Is there a solution?', choices: ['No: the first makes x ≡ 0 (mod 3), the second x ≡ 2 (mod 3)', 'Yes, x = 23', 'Yes, because 6 and 9 are both larger than the remainders'], correct: 0,
        explain: '6 and 9 share the factor 3. The first congruence gives x ≡ 0 (mod 3) and the second x ≡ 2 (mod 3), so they contradict each other. 23 ≡ 5 (mod 6), not 3.' },
      example: {
        code: ['def solve(r1, m1, r2, m2):', '    for x in range(m1 * m2):', '        if x % m1 == r1 and x % m2 == r2:', '            return x', '    return None', '', 'for r1, r2 in [(1, 3), (1, 2), (0, 4), (2, 0), (3, 0)]:', '    print(r1, r2, solve(r1, 4, r2, 6))'].join('\n'),
        observed: '1 3 9\n1 2 None\n0 4 4\n2 0 6\n3 0 None',
        label: 'Search for solutions with moduli 4 and 6',
      },
      questions: [['Why is the solution for moduli 4 and 6 unique modulo 12 rather than 24?', 'Two solutions differ by a number divisible by both 4 and 6, that is, by a multiple of lcm(4, 6) = 12. So x and x + 12 always satisfy the same pair of congruences.']],
      source: crisman('The Chinese Remainder Theorem')
    },
    {
      id: 'split-work', title: 'Split one modulus into two',
      prose: [
        'For n = p·q with p and q coprime, x mod n and the pair (x mod p, x mod q) carry the same information. So a calculation mod n can be done mod p and mod q separately, with smaller numbers, and joined at the end. RSA implementations use this to decrypt about four times faster, and Part E uses it to explain why RSA decryption works.',
      ],
      example: {
        code: ['n, p, q = 77, 7, 11', 'a, e = 5, 23', 'direct = pow(a, e, n)', 'rp, rq = pow(a, e, p), pow(a, e, q)', 'print(direct, rp, rq)', 'for x in range(n):', '    if x % p == rp and x % q == rq:', '        print(x)'].join('\n'),
        observed: '59 3 4\n59',
        label: 'Compute a power mod 77 directly and through mod 7 and mod 11',
      },
      margin: {
        title: 'From a puzzle to a theorem',
        text: 'The puzzle with remainders 2, 3 and 2 appears in the Sunzi Suanjing, a Chinese arithmetic text from around the fifth century. Qin Jiushao gave a general method in 1247, and Gauss stated and proved the theorem in modern form in his Disquisitiones Arithmeticae of 1801.',
        source: shoup('Chapter 2, The Chinese remainder theorem')
      },
      questions: [['Using x mod 7 = 3 and x mod 11 = 4, explain how to find x mod 77 without a search.', 'Use the pieces for 7 and 11. N = 11 for 7, and 11 ≡ 4 has inverse 2 mod 7, so the piece is 22. N = 7 for 11, with inverse 8 mod 11, so the piece is 56. x = 3 × 22 + 4 × 56 = 290 ≡ 59 (mod 77).']]
    },
  ],
  practice: crtPractice.id,
}

const divisibilityChapter = {
  id: 'nt-divisibility', title: 'Decide when one number divides another', lesson: 'nt-divisibility',
  intro: 'Read a ∣ b as a statement about multiples, settle the cases with 0 and negative numbers, show that a common divisor divides every combination, and find divisors in pairs up to √n.',
  before: 'Know whole-number division with a remainder and Python’s % from Calculate with remainders in Discrete Mathematics.',
  parts: [
    {
      id: 'definition', title: 'Read a ∣ b as a statement',
      prose: [
        'a ∣ b means b = k × a for some whole number k. It is true or false. Because it only asks whether a suitable k exists, it needs no division at all, which is why it can say something about 0 where a fraction cannot: 0 ∣ 0 is true (any k works), while 0 ÷ 0 has no value.',
        'For a ≠ 0, a ∣ b is the same as b % a == 0. For a = 0 Python’s % raises ZeroDivisionError, so a function that tests divisibility must handle that case from the definition: 0 divides b only when b is 0.',
      ],
      example: {
        code: ['def divides(a, b):', '    return b == 0 if a == 0 else b % a == 0', '', 'for a, b in [(3, 12), (12, 3), (5, 0), (0, 5), (0, 0), (-3, 12)]:', '    print(a, b, divides(a, b))'].join('\n'),
        observed: '3 12 True\n12 3 False\n5 0 True\n0 5 False\n0 0 True\n-3 12 True',
        label: 'Test the definition on ordinary and edge cases',
      },
      check: { prompt: 'Which statement is true?', choices: ['7 ∣ 0', '0 ∣ 7', '7 ∣ 1'], correct: 0,
        explain: '0 = 0 × 7, so 7 divides 0. No k makes k × 0 equal 7, and no whole k makes k × 7 equal 1.' },
      margin: {
        title: 'Read the structure before computing',
        text: 'Zazkis and Campbell interviewed prospective teachers about numbers such as M = 3³ × 5² × 7. Many multiplied M out and divided to decide whether 7 or 15 divided it, even though the factorisation already shows a factor of each. Reading a number from how it is built is a skill this course practises on purpose.',
        source: zazkis
      },
      questions: [['Is 0 ∣ 0 a problem for the definition, given that 0 ÷ 0 is undefined?', 'No. a ∣ b asks only whether some whole k makes b = k × a. For a = b = 0 every k works. Division would have to pick one value of k, and that is what fails.']],
      source: hps('§1.2 Divisibility and greatest common divisors')
    },
    {
      id: 'combinations', title: 'A common divisor divides every combination',
      prose: [
        'If d ∣ a and d ∣ b, write a = d·j and b = d·k. Then a·x + b·y = d·(j·x + k·y) for any whole numbers x and y, so d divides the combination too. The same algebra shows that divisibility chains: if a ∣ b and b ∣ c, then a ∣ c.',
        'This is how you trap a common divisor. Anything dividing 91 and 35 divides 91 − 2 × 35 = 21, then 35 − 21 = 14, then 21 − 14 = 7. So the only candidates are 1 and 7, and both work.',
      ],
      table: { caption: 'Combinations of 84 and 36 are all multiples of 12', columns: ['x', 'y', '84x + 36y', 'As a multiple of 12'],
        rows: [['1', '0', '84', '12 × 7'], ['0', '1', '36', '12 × 3'], ['1', '−1', '48', '12 × 4'], ['1', '−2', '12', '12 × 1'], ['2', '−3', '60', '12 × 5'], ['−3', '7', '0', '12 × 0']] },
      questions: [['d divides both 91 and 35. Which values can d take?', '91 − 2 × 35 = 21, 35 − 21 = 14 and 21 − 14 = 7 are all combinations, so d ∣ 7. d is 1 or 7, and 7 divides both numbers.']],
      source: mcs('9.1 Divisibility')
    },
    {
      id: 'divisor-pairs', title: 'Stop the search at the square root',
      prose: [
        'Each divisor d of n has a partner n / d, and one of the two is at most √n. Collect the small divisors in a loop up to math.isqrt(n), and their partners give the large ones. The work grows like √n rather than n: about 1000 trials for a seven-digit number instead of a million.',
        'Divisors pair off except when d = n / d, which happens only when n is a perfect square. So a number has an odd number of divisors exactly when it is a square. That √n bound is also what Part B uses to test whether a number is prime.',
      ],
      example: {
        code: ['import math', '', 'def divisors(n):', '    small, large = [], []', '    for d in range(1, math.isqrt(n) + 1):', '        if n % d == 0:', '            small.append(d)', '            if d != n // d:', '                large.append(n // d)', '    return small + large[::-1]', '', 'print(divisors(36))', 'print(divisors(97))', 'print(len(divisors(720)), math.isqrt(720))'].join('\n'),
        observed: '[1, 2, 3, 4, 6, 9, 12, 18, 36]\n[1, 97]\n30 26',
        label: 'Collect divisors from both ends of each pair',
      },
      questions: [['720 has 30 divisors but the loop only tried 26 values of d. How can it find more divisors than it tried?', 'Each hit below √720 gives two divisors, d and 720 // d. There are 15 hits up to 26, and none is the square root, so they give 30 divisors.']],
      source: mcs('9.1 Divisibility')
    },
  ],
  practice: divisorPairsPractice.id,
}

const euclidChapter = {
  id: 'nt-gcd-euclid', title: 'Find the gcd with Euclid’s algorithm', lesson: 'nt-gcd-euclid',
  intro: 'See why gcd(a, b) = gcd(b, a mod b), run Euclid’s algorithm by hand and in Python, and find which pairs make it slowest.',
  before: 'Read Decide when one number divides another first, and know a loop invariant from Discrete Mathematics.',
  parts: [
    {
      id: 'same-common-divisors', title: 'Keep the same common divisors',
      prose: [
        'Write a = q·b + r with 0 ≤ r < b. A common divisor of a and b divides r = a − q·b, and a common divisor of b and r divides a = q·b + r. So (a, b) and (b, r) have the same set of common divisors, not just the same largest one.',
        'That gives a loop invariant: replacing (a, b) by (b, a % b) never changes the set of common divisors. When the second number is 0, the common divisors of (g, 0) are just the divisors of g, so the largest is g.',
      ],
      table: { caption: 'Each pair in the run for 84 and 36 has the same common divisors', columns: ['Pair', 'Remainder', 'Common divisors'],
        rows: [['(84, 36)', '84 = 2 × 36 + 12', '1, 2, 3, 4, 6, 12'], ['(36, 12)', '36 = 3 × 12 + 0', '1, 2, 3, 4, 6, 12'], ['(12, 0)', 'stop', '1, 2, 3, 4, 6, 12']] },
      questions: [['Why does the argument need r = a − q·b to be a combination of a and b?', 'The combination rule only promises that a common divisor of a and b divides numbers of the form a·x + b·y. r is one, with x = 1 and y = −q, so every common divisor of a and b divides r.']],
      source: hps('§1.2 Divisibility and greatest common divisors')
    },
    {
      id: 'run-euclid', title: 'Run the algorithm',
      prose: [
        'Python’s math.gcd gives the same answers as the three-line loop. The loop handles a smaller first number by swapping on its first pass, and gcd(a, 0) = a with no passes at all.',
      ],
      example: {
        code: ['import math', '', 'def gcd(a, b):', '    while b:', '        a, b = b, a % b', '    return a', '', 'for a, b in [(1071, 462), (462, 1071), (17, 5), (12, 0), (0, 12)]:', '    print(a, b, gcd(a, b), math.gcd(a, b))'].join('\n'),
        observed: '1071 462 21 21\n462 1071 21 21\n17 5 1 1\n12 0 12 12\n0 12 12 12',
        label: 'Compare the loop with math.gcd',
      },
      check: { prompt: 'What is gcd(0, 12)?', choices: ['12', '0', 'It is undefined'], correct: 0,
        explain: 'Every number divides 0, so the common divisors of 0 and 12 are the divisors of 12, and the largest is 12. The loop agrees: one pass turns (0, 12) into (12, 0).' },
      questions: [['Two numbers have gcd 1. What does that say about their common divisors?', 'Their only positive common divisor is 1. Such numbers are called coprime, or relatively prime. Neither number needs to be special: 8 and 15 are coprime, since Euclid gives 15 = 1 × 8 + 7, 8 = 1 × 7 + 1 and 7 = 7 × 1 + 0.']],
      source: shoup('Chapter 4, Euclid’s algorithm')
    },
    {
      id: 'worst-case', title: 'Count the steps: Lamé’s bound',
      prose: [
        'Two passes always at least halve the first number. After a pass the pair is (b, r). If r ≤ b / 2 the halving is already done after one more pass; if r > b / 2, the next remainder is b − r < b / 2. So the number of passes is at most about 2 log₂ of the smaller number.',
        'The worst case is sharper. For consecutive Fibonacci numbers every quotient is 1 except the last, 2 = 2 × 1 + 0, so each pass removes as little as possible. Lamé proved in 1844 that no pair smaller than the Fibonacci pair takes as many steps. Among all pairs below 100, only 89 and 55 need 9 steps.',
      ],
      example: {
        code: ['def steps(a, b):', '    count = 0', '    while b:', '        a, b = b, a % b', '        count += 1', '    return count', '', 'fib = [1, 2]', 'while len(fib) < 12:', '    fib.append(fib[-1] + fib[-2])', 'for k in [3, 6, 9]:', '    print(fib[k], fib[k - 1], steps(fib[k], fib[k - 1]))', 'worst = max(steps(a, b) for a in range(1, 100) for b in range(1, a + 1))', 'print("most steps below 100:", worst)'].join('\n'),
        observed: '5 3 3\n21 13 6\n89 55 9\nmost steps below 100: 9',
        label: 'Count steps for Fibonacci pairs and for every pair below 100',
      },
      margin: {
        title: 'The first analysis of an algorithm’s cost',
        text: 'Gabriel Lamé’s 1844 bound on Euclid’s algorithm, at most five divisions per decimal digit of the smaller number, is often called the first result in computational complexity. It is why the same loop finds the gcd of numbers with hundreds of digits in well under a second.',
        source: shoup('Chapter 4, Euclid’s algorithm, running time')
      },
      questions: [['A pair of numbers below 1000 is chosen. What is the most steps Euclid could take, and for which pair?', 'The next Fibonacci numbers are 144, 233, 377, 610 and 987, so the slowest pair below 1000 is 987 and 610. Each Fibonacci step adds one pass, so it takes 14.']]
    },
  ],
  practice: euclidStepsPractice.id,
}

const bezoutChapter = {
  id: 'nt-bezout', title: 'Write the gcd as a combination of the two numbers', lesson: 'nt-bezout',
  intro: 'Carry coefficients through Euclid’s algorithm to write gcd(a, b) = a·s + b·t, find every such pair, and get the least common multiple from the gcd.',
  before: 'Read Find the gcd with Euclid’s algorithm first. You need to be able to run it by hand.',
  parts: [
    {
      id: 'track-coefficients', title: 'Carry s and t beside each remainder',
      prose: [
        'Each row (r, s, t) promises r = a·s + b·t. The first two rows, (a, 1, 0) and (b, 0, 1), keep the promise trivially. A new row is the older row minus q times the newer one, so it keeps the promise too, and its r is the next remainder of Euclid’s algorithm. The row just before r reaches 0 holds the gcd.',
      ],
      table: { caption: 'Extended Euclid on 1071 and 462', columns: ['q', 'r', 's', 't', '1071s + 462t'],
        rows: [['start', '1071', '1', '0', '1071'], ['start', '462', '0', '1', '462'], ['2', '147', '1', '−2', '1071 − 924 = 147'], ['3', '21', '−3', '7', '−3213 + 3234 = 21'], ['7', '0', '22', '−51', '23562 − 23562 = 0']] },
      example: {
        code: ['def extended_gcd(a, b):', '    old, new = (a, 1, 0), (b, 0, 1)', '    while new[0]:', '        q = old[0] // new[0]', '        old, new = new, (old[0] - q * new[0], old[1] - q * new[1], old[2] - q * new[2])', '    return old', '', 'for a, b in [(1071, 462), (252, 105), (17, 5)]:', '    g, s, t = extended_gcd(a, b)', '    print(a, b, g, s, t, a * s + b * t == g)'].join('\n'),
        observed: '1071 462 21 -3 7 True\n252 105 21 -2 5 True\n17 5 1 -2 7 True',
        label: 'Find s and t for three pairs and check each identity',
      },
      questions: [['Why is it safe to subtract q times a row from another row?', 'If r₁ = a·s₁ + b·t₁ and r₂ = a·s₂ + b·t₂, then r₁ − q·r₂ = a·(s₁ − q·s₂) + b·(t₁ − q·t₂). The new row keeps the promise because the promise is linear in the row.']],
      source: hps('§1.2 Divisibility and greatest common divisors, extended Euclidean algorithm')
    },
    {
      id: 'all-solutions', title: 'Find every pair (s, t)',
      prose: [
        'Let g = gcd(a, b). Adding b / g to s and subtracting a / g from t changes a·s + b·t by a·b / g − b·a / g = 0, so (s + k·b/g, t − k·a/g) works for every whole k. These are all the pairs. Here is why, and the argument is worth keeping.',
        'First, a useful lemma. If n ∣ m·x and gcd(m, n) = 1, then n ∣ x. Bézout gives m·u + n·v = 1, so x = m·x·u + n·x·v. Both terms are multiples of n, so x is too. Now suppose a·s + b·t = a·s′ + b·t′ = g. Dividing by g gives (a/g)(s′ − s) = (b/g)(t − t′), and gcd(a/g, b/g) = 1, so b/g divides s′ − s. That makes s′ one of the s + k·b/g. Part B uses the same lemma, with a prime for n, to prove that factorisation into primes is unique.',
      ],
      example: {
        code: ['a, b, g = 252, 105, 21', 's, t = -2, 5', 'for k in range(-1, 3):', '    sk, tk = s + k * (b // g), t - k * (a // g)', '    print(k, sk, tk, a * sk + b * tk)'].join('\n'),
        observed: '-1 -7 17 21\n0 -2 5 21\n1 3 -7 21\n2 8 -19 21',
        label: 'Shift one Bézout pair to get others',
      },
      check: { prompt: 'Which s with 0 ≤ s < 5 makes 252·s + 105·t = 21 for some whole t?', choices: ['3', '2', '0'], correct: 0,
        explain: 'The pairs have s = −2 + 5k, so the only s from 0 to 4 is 3, with t = −7. The s values step by b / g = 105 / 21 = 5.' },
      questions: [['Why does the step for s use b / g and not just b?', 'Adding b to s and subtracting a from t also keeps the sum, but it skips pairs. b / g is the smallest step that works, because a/g and b/g share no factor.']],
      source: crisman('From linear equations to geometry')
    },
    {
      id: 'lcm', title: 'Get the least common multiple from the gcd',
      prose: [
        'Write a = g·a′ and b = g·b′. Then L = g·a′·b′ = a·b′ = b·a′ is a common multiple of a and b. It is the least one. Any common multiple M can be written M = a·u = b·v, so g·a′·u = g·b′·v and a′·u = b′·v. Since gcd(a′, b′) = 1, the lemma gives b′ ∣ u, so M = a·u is a multiple of a·b′ = L.',
        'So lcm(a, b) = a·b / gcd(a, b), and every common multiple is a multiple of the lcm. In code, a // g * b divides first and keeps the numbers small.',
      ],
      example: {
        code: ['import math', '', 'def lcm(a, b):', '    return a // math.gcd(a, b) * b', '', 'for a, b in [(252, 105), (12, 18), (7, 5)]:', '    brute = max(a, b)', '    while brute % a or brute % b:', '        brute += 1', '    print(a, b, lcm(a, b), brute)'].join('\n'),
        observed: '252 105 1260 1260\n12 18 36 36\n7 5 35 35',
        label: 'Check the formula against a search for the first common multiple',
      },
      questions: [['One bus leaves every 12 minutes and another every 18 minutes. Both leave at 9:00. When do they next leave together?', 'At the least common multiple of 12 and 18: gcd(12, 18) = 6, so lcm = 12 // 6 × 18 = 36 minutes, at 9:36.']],
      source: mcs('9.2 The greatest common divisor')
    },
  ],
  practice: bezoutPractice.id,
}

const linearChapter = {
  id: 'nt-linear-equations', title: 'Solve a·x + b·y = c in whole numbers', lesson: 'nt-bezout',
  intro: 'Decide which targets c a combination of a and b can reach, build a solution from Bézout’s identity, and see which amounts can be paid with only two kinds of stamp.',
  before: 'Read Write the gcd as a combination of the two numbers first. This chapter scales one Bézout pair.',
  parts: [
    {
      id: 'when-solvable', title: 'Decide whether c can be reached',
      prose: [
        'Every a·x + b·y is a multiple of g = gcd(a, b), and Bézout makes g itself a combination. So a·x + b·y = c has a whole-number solution exactly when g ∣ c. With 6 and 10, whose gcd is 2, every even c can be reached and no odd c can.',
      ],
      example: {
        code: ['import math', '', 'a, b = 6, 10', 'reachable = [c for c in range(1, 13) if any(a * x + b * y == c for x in range(-12, 13) for y in range(-12, 13))]', 'print(reachable)', 'print([c for c in range(1, 13) if c % math.gcd(a, b) == 0])'].join('\n'),
        observed: '[2, 4, 6, 8, 10, 12]\n[2, 4, 6, 8, 10, 12]',
        label: 'Search for solutions and compare with the gcd rule',
      },
      check: { prompt: 'Which equation has a whole-number solution?', choices: ['9x + 15y = 12', '9x + 15y = 10', '4x + 6y = 7'], correct: 0,
        explain: 'gcd(9, 15) = 3 divides 12, so a solution exists: 9 × 3 + 15 × (−1) = 12. 3 does not divide 10, and gcd(4, 6) = 2 does not divide 7.' },
      questions: [['A search over x and y from −12 to 12 found no solution of 6x + 10y = 7. Why is that not yet a proof, and what is?', 'A larger x or y might work as far as the search knows. The proof is that 6x + 10y = 2(3x + 5y) is always even, and 7 is odd.']],
      source: crisman('From linear equations to geometry')
    },
    {
      id: 'build-a-solution', title: 'Scale the Bézout pair',
      prose: [
        'If g ∣ c, multiply a·s + b·t = g by c / g to get one solution, x = s·c/g and y = t·c/g. Every other solution adds k·b/g to x and subtracts k·a/g from y, exactly as for the Bézout pairs. Reducing x with % (b // g) picks the solution with the smallest x that is not negative.',
      ],
      example: {
        code: ['a, b, c = 252, 105, 63', 'g, s, t = 21, -2, 5', 'x, y = s * (c // g), t * (c // g)', 'print(x, y, a * x + b * y)', 'x2 = x % (b // g)', 'y2 = (c - a * x2) // b', 'print(x2, y2, a * x2 + b * y2)'].join('\n'),
        observed: '-6 15 63\n4 -9 63',
        label: 'Turn a Bézout pair into a solution and normalise it',
      },
      margin: {
        title: 'Diophantine equations',
        text: 'Equations to be solved in whole numbers are named after Diophantus of Alexandria. The two-variable linear case is completely settled by the gcd, as here. Small changes, such as asking for x and y at least 0, or adding a squared term, make the question much harder.',
        source: crisman('From linear equations to geometry')
      },
      questions: [['Find all solutions of 9x + 15y = 12.', 'Extended Euclid gives 9 × 2 + 15 × (−1) = 3. Multiply by 4: x = 8, y = −4. All solutions are x = 8 + 5k, y = −4 − 3k, for example x = 3, y = −1.']]
    },
    {
      id: 'stamps', title: 'Pay with two kinds of stamp',
      prose: [
        'With stamps worth 5 and 7, an amount c needs x, y ≥ 0. Since gcd(5, 7) = 1, every c has whole-number solutions, but some need a negative count. Sylvester showed in 1884 that for coprime a and b the largest amount that cannot be paid is a·b − a − b, which is 23 here, and that exactly half of the amounts from 0 to a·b − a − b can be paid.',
      ],
      example: {
        code: ['a, b = 5, 7', 'payable = {a * x + b * y for x in range(0, 10) for y in range(0, 10)}', 'print([c for c in range(1, 30) if c not in payable])', 'print(a * b - a - b)'].join('\n'),
        observed: '[1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23]\n23',
        label: 'List the amounts 5 and 7 cannot pay',
      },
      questions: [['Why can every amount from 24 upward be paid once 24 to 28 can?', '24 = 5 × 2 + 7 × 2, 25 = 5 × 5, 26 = 5 + 7 × 3, 27 = 5 × 4 + 7 and 28 = 7 × 4. Any larger amount is one of these plus some 5s.']]
    },
  ],
  practice: linearEquationPractice.id,
}

export const numberTheoryBook = {
  title: 'Number Theory and Cryptography',
  introduction: 'Build the whole-number tools that public-key cryptography rests on: divisibility, the greatest common divisor, Euclid’s algorithm and Bézout’s identity, then primes and unique factorisation, then arithmetic modulo m with inverses and the Chinese Remainder Theorem. Later parts add fast powers, Diffie–Hellman and RSA. ' + courseNote,
  start: 'Start with whole-number division and remainders. Every claim comes with a short Python program you can run and change.',
  chapters: [divisibilityChapter, euclidChapter, bezoutChapter, linearChapter, primesChapter, factorizationChapter, residuesChapter, inverseChapter, crtChapter, ...numberTheoryPowersChapters]
}
