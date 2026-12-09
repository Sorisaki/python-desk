import { mathBlock } from './math-linear.mjs'

// Number Theory and Cryptography, Part D: powers modulo m, the Fermat and Euler theorems, and primality tests.
const power = 'nt-fast-power', fermatEuler = 'nt-fermat-euler', primality = 'nt-primality'

export const powerDef = `def power_mod(a, n, m):
    result = 1 % m
    base = a % m
    mults = 0
    while n:
        if n % 2 == 1:
            result = result * base % m
            mults += 1
        base = base * base % m
        mults += 1
        n //= 2
    return result, mults
`

const feCode = `import math

def phi(m):
    return sum(1 for a in range(1, m + 1) if math.gcd(a, m) == 1)

for m in [7, 10]:
    for a in range(2, m):
        if math.gcd(a, m) == 1:
            print(m, a, [pow(a, k, m) for k in range(1, 7)])
print(phi(35), (5 - 1) * (7 - 1), phi(36))
`

const phiCode = `import math

def phi(m):
    return sum(1 for a in range(1, m + 1) if math.gcd(a, m) == 1)
`

const pmDef = `def fermat_passes(n, a):
    return pow(a, n - 1, n) == 1

def miller_rabin(n, a):
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    x = pow(a, d, n)
    if x in (1, n - 1):
        return True
    for _ in range(s - 1):
        x = x * x % n
        if x == n - 1:
            return True
    return False
`

const basesCode = `BASES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]

def is_prime(n):
    if n < 2:
        return False
    for p in BASES:
        if n % p == 0:
            return n == p
    return all(miller_rabin(n, a) for a in BASES)
`

export const powerBlocks = [
  mathBlock(power, 'Raise a number to a large power mod m', [
    'Computing a^n mod m by multiplying a by itself n − 1 times is hopeless when n has hundreds of digits. Square-and-multiply needs at most about 2 log₂ n multiplications. Write n in binary. Each pass squares the running base once, and multiplies it into the result when the lowest bit of n is 1.',
    'Reduce mod m after every multiplication. Each intermediate number is then below m², so its size depends on m, not on the exponent. Python’s built-in pow(a, n, m) does this in one call, and the program below writes the method out so you can count its steps.',
    'Why does it work? After k passes the base equals a^(2^k) mod m, because each pass squares the one before. The exponent is the sum of the powers of 2 for its set bits, so the product of the bases for those bits is a^n.'
  ], powerDef + 'print(power_mod(7, 128, 13), pow(7, 128, 13))\n',
  '(3, 9) 3',
  ['How many multiplications does the method use for 3¹⁰ mod 10⁹, and how many does the naive method use?', ['6 with the method, because 10 = 1010 in binary has four bits and two of them are 1; the naive method uses 9', '10, one for each power of 3; the naive method uses 9', '4, the number of binary digits of 10; the naive method uses 10'], 0,
    '10 has four binary digits, so there are four squarings, plus one multiplication for each 1 bit, which is two. That makes 6. The naive method multiplies 3 by itself nine times.'],
  { predict: 'Before running, predict the value and the multiplication count for 7¹²⁸ mod 13. Then trace 2⁵ mod 13 pass by pass in the table.',
    columns: ['Pass', 'n before the pass', 'n % 2', 'result after the pass', 'base after squaring'],
    rows: [['1', '5', '1', '2', '4'], ['2', '2', '0', '2', '3'], ['3', '1', '1', '6', '9']],
    subgoals: [
      { lines: [1, 4], label: 'Start the result at 1 and the base at a mod m', note: 'Writing 1 % m instead of 1 keeps the answer right when m is 1.' },
      { lines: [5, 11], label: 'Read n one bit at a time, from the lowest bit up', note: 'n % 2 reads the lowest bit, and n //= 2 drops it.' },
      { lines: [12, 12], label: 'Return the result and the count of multiplications', note: 'The count checks the 2 log₂ n bound. The answer is the first value.' }
    ],
    mistakes: { 1: 'Squaring the base only on passes where the bit is 1. The base must be squared on every pass, because each pass moves to the next power of 2.', 2: 'Reducing only at the end. The numbers would grow to the size of a^n, which for n = 10⁹ is far too large to store.' },
    experiment: { prompt: 'Each program checks or measures the method. Before running, predict what it prints.', inputs: [
      { id: 'agree-with-pow', label: 'Check the hand version against pow on many inputs', code: powerDef + 'print(all(power_mod(a, n, 1009)[0] == pow(a, n, 1009) for a in range(2, 30) for n in range(0, 200)))\n', observed: 'True',
        explanation: 'Every pair is checked, including n = 0, where the loop never runs and the result is 1 % m. pow is the reference the hand version must match.' },
      { id: 'size-of-intermediates', label: 'Compare the size of 3¹⁰⁰⁰ with the reduced answer', code: powerDef + 'print(len(str(3 ** 1000)), "digits")\nprint(power_mod(3, 1000, 10 ** 9)[0])\n', observed: '478 digits\n855220001',
        explanation: 'The exact power 3¹⁰⁰⁰ has 478 digits, and the naive method would build numbers that long. Reduced mod 10⁹, every number stays under 10¹⁸, and the answer has only 9 digits.' }
    ] },
    reflection: { question: 'Why does reducing after every step keep the work small even when n has a thousand digits?', answer: 'The number of passes is the number of binary digits of n, about log₂ n. Each multiplication involves two numbers below m, so the product is below m². The exponent changes how many passes run, not how large the numbers get.' } }),
  mathBlock(fermatEuler, 'Find power cycles and apply Fermat and Euler', [
    'The powers of a mod m repeat. Keep multiplying by a and reducing; there are only m residues, so the sequence must eventually return to a value it has seen. For a unit a it returns to 1, and the least k with a^k ≡ 1 is the order of a. Mod 10 the units 3, 7 and 9 have orders 4, 4 and 2.',
    'Fermat’s little theorem says a^(p−1) ≡ 1 (mod p) for a prime p and any a not divisible by p. The proof: the units mod p are 1 to p − 1, and multiplying each by a permutes them, because a unit can be undone by its inverse. So the product of all units equals a^(p−1) times that same product. Each unit has an inverse, so cancelling the product leaves a^(p−1) ≡ 1.',
    'Euler’s theorem repeats the argument with the units mod m, of which there are φ(m). So a^φ(m) ≡ 1 (mod m) whenever gcd(a, m) = 1. For distinct primes, φ(pq) = (p − 1)(q − 1), and φ(p²) = p² − p, because only the multiples of p are left out.'
  ], feCode,
  '7 2 [2, 4, 1, 2, 4, 1]\n7 3 [3, 2, 6, 4, 5, 1]\n7 4 [4, 2, 1, 4, 2, 1]\n7 5 [5, 4, 6, 2, 3, 1]\n7 6 [6, 1, 6, 1, 6, 1]\n10 3 [3, 9, 7, 1, 3, 9]\n10 7 [7, 9, 3, 1, 7, 9]\n10 9 [9, 1, 9, 1, 9, 1]\n24 24 12',
  ['What is 5¹⁰⁰ mod 7? Use Fermat’s theorem rather than computing the power.', ['2, since 100 ≡ 4 (mod 6) and 5⁴ = 625 ≡ 2 (mod 7)', '1, since Fermat gives a^100 ≡ 1', '5, since 5 is a unit mod 7'], 0,
    'Fermat gives a⁶ ≡ 1 (mod 7), so only the exponent mod 6 matters. 100 = 16 × 6 + 4, and 5⁴ = 625 = 89 × 7 + 2. Answering 1 forgets that 100 is not a multiple of 6.'],
  { predict: 'Before running, predict the order of 3 mod 10, and the value of φ(35). Count the cycle by hand first.',
    columns: ['a', 'Powers a¹ to a⁶ mod 10', 'Order mod 10', 'First return to 1'],
    rows: [['3', '3, 9, 7, 1, 3, 9', '4', 'the 4th power'], ['7', '7, 9, 3, 1, 7, 9', '4', 'the 4th power'], ['9', '9, 1, 9, 1, 9, 1', '2', 'the 2nd power']],
    subgoals: [
      { lines: [1, 4], label: 'Define φ by counting the numbers coprime to m', note: 'φ(m) counts the a from 1 to m with gcd(a, m) = 1.' },
      { lines: [6, 9], label: 'Print the powers of each unit mod 7 and mod 10', note: 'Each unit’s powers repeat. The order is where they first return to 1.' },
      { lines: [10, 10], label: 'Check φ(35) against the product formula', note: 'φ(35) = (5 − 1)(7 − 1) = 24, and φ(36) = 12 needs the full count.' }
    ],
    mistakes: { 1: 'Taking the order from the first repeated value rather than the first return to 1. For 3 mod 10 the value 3 comes back at the 5th power, but the order is 4, the first power equal to 1.', 2: 'Using m − 1 for φ(m). Only 24 numbers from 1 to 34 share no factor with 35, and φ(36) = 12, not 35.' },
    experiment: { prompt: 'Each program tests a theorem or its limits. Before running, predict what it prints.', inputs: [
      { id: 'fermat-with-a-multiple', label: 'Raise each a to the 6th power mod 7, and a multiple of 7 as well', code: 'print([pow(a, 6, 7) for a in range(1, 7)], pow(14, 6, 7))\n', observed: '[1, 1, 1, 1, 1, 1] 0',
        explanation: '14 is a multiple of 7, so it has no inverse and the theorem does not apply: 14⁶ ≡ 0. Fermat needs p not to divide a.' },
      { id: 'euler-with-shared-factor', label: 'Test Euler’s theorem for units and for a number that shares a factor with 12', code: phiCode + 'for a in [5, 7, 11, 2]:\n    print(a, pow(a, phi(12), 12))\n', observed: '5 1\n7 1\n11 1\n2 4',
        explanation: 'For the units 5, 7 and 11 the power is 1, as Euler says. For 2, which shares the factor 2 with 12, the power is 4, not 1. The theorem needs gcd(a, m) = 1.' }
    ] },
    reflection: { question: 'Why is multiplying all the units by a a rearrangement of the units?', answer: 'If a is a unit, the map x ↦ a·x sends units to units, and multiplying by a’s inverse undoes it. So different units land on different units, and the list of products is the same list in another order. The product of the list does not change, and cancelling it gives the theorem.' } }),
  mathBlock(primality, 'Test whether a large number is prime', [
    'Fermat’s theorem gives a test. If a^(n−1) is not 1 mod n for some base a not divisible by n, then n is composite. Square-and-multiply makes each check fast. But passing the test proves little: 341 = 11 × 31 passes for base 2, and it is composite.',
    'Some composite numbers pass for every base coprime to them. 561 = 3 × 11 × 17 is the smallest Carmichael number: a^560 ≡ 1 (mod 561) for every a with gcd(a, 561) = 1. More Fermat bases cannot repair the test, so a different test is needed.',
    'Miller–Rabin repairs it. Write n − 1 = 2^s · d with d odd. Compute a^d, then square it up to s times. If n is prime, the sequence either starts at 1 or reaches −1 before it reaches 1. A base for which neither happens is a witness that n is composite. For odd composite n, at least three quarters of the bases are witnesses.',
    'Using the first 13 primes as bases makes the test deterministic for every n below 3.317 × 10²⁴ (Sorenson and Webster, 2015). Above that bound the test is probabilistic: k random bases make the chance of a wrong answer at most 4⁻ᵏ.'
  ], pmDef + '\nprint(fermat_passes(561, 2), fermat_passes(561, 5), miller_rabin(561, 2))\nprint(fermat_passes(97, 2), miller_rabin(97, 2))\n',
  'True True False\nTrue True',
  ['Why does passing the Fermat test for base 2 not prove that a number is prime?', ['Some composite numbers pass for base 2, such as 341 = 11 × 31', 'pow is inaccurate for large numbers', 'Fermat’s theorem holds only for primes below 100'], 0,
    '341 = 11 × 31 gives 2³⁴⁰ ≡ 1 (mod 341), so it passes base 2 although it is composite. A pass proves nothing by itself, but a failure does prove compositeness.'],
  { predict: 'Before running, predict which bases fool the Fermat test for 561, and which pass Miller–Rabin.',
    columns: ['n', 'Base 2 Fermat', 'Base 2 Miller–Rabin', 'Verdict'],
    rows: [['91 = 7 × 13', 'fails', 'fails', 'composite'], ['341 = 11 × 31', 'passes', 'fails', 'composite, caught by Miller–Rabin'], ['561 = 3 × 11 × 17', 'passes', 'fails', 'composite, caught by Miller–Rabin'], ['97', 'passes', 'passes', 'prime']],
    subgoals: [
      { lines: [1, 2], label: 'Define the Fermat check', note: 'pow(a, n − 1, n) computes a^(n−1) mod n without huge numbers.' },
      { lines: [4, 16], label: 'Split n − 1 = 2^s · d and look for a witness', note: 'A failed check is a proof. A passed check is only a failure to witness.' },
      { lines: [18, 19], label: 'Run both tests on 561 and 97', note: 'Base 2 fools the Fermat test on 561 but not Miller–Rabin.' }
    ],
    mistakes: { 1: 'Reading a pass as a proof. A pass only says this base did not expose n. 341 passes base 2 and is composite.', 2: 'Skipping the split n − 1 = 2^s · d. Miller–Rabin checks the squarings of a^d in order, so the test is weaker without them.' },
    experiment: { prompt: 'Each program compares the two tests or checks a set of bases. Before running, predict what it prints.', inputs: [
      { id: 'fermat-fooled-by-561', label: 'List the bases that fool each test for 561', code: pmDef + '\nprint([a for a in range(2, 20) if fermat_passes(561, a)])\nprint([a for a in range(2, 20) if miller_rabin(561, a)])\n', observed: '[2, 4, 5, 7, 8, 10, 13, 14, 16, 19]\n[]',
        explanation: 'Fermat accepts the ten bases coprime to 561, while Miller–Rabin accepts none of them. An empty list means every base in this range is a witness that 561 is composite.' },
      { id: 'bases-needed', label: 'Find primes with the fixed list of 13 bases', code: pmDef + '\n' + basesCode + '\nprint([n for n in range(2, 30) if is_prime(n)])\nprint(all(miller_rabin(3215031751, a) for a in [2, 3, 5, 7]), is_prime(3215031751))\n', observed: '[2, 3, 5, 7, 11, 13, 17, 19, 23, 29]\nTrue False',
        explanation: '3215031751 fools Miller–Rabin for the bases 2, 3, 5 and 7, so four bases are not enough. Using all 13 primes as bases catches it.' }
    ] },
    reflection: { question: 'Why does a failed Miller–Rabin check prove a number composite, but a passed check does not prove it prime?', answer: 'A failed check exhibits a witness: a base for which the required pattern of squarings breaks down, which cannot happen for a prime. A passed check only says this base is not a witness. Every odd composite has at least three quarters of its bases as witnesses, so a random base usually catches it, but a proof needs the fixed list of bases below the bound, or a probability for larger n.' } })
]

export const powerReading = {
  [power]: { heading: 'Raise a number to a large power mod m', prose: ['Write n in binary. Square the running base once per binary digit, and multiply it into the result when the digit is 1. About 2 log₂ n multiplications replace n − 1, and reducing mod m after each step keeps every number below m².', 'The count is what matters for security. Real keys use exponents with about a thousand bits, so the naive method would never finish, while the square-and-multiply method takes about a thousand squarings.'], prompt: 'Compute 2¹³ mod 13 by hand using the bits 1101 of 13. How many multiplications does the method use?', answer: 'The bases are 2, 4, 3 and 9 for bits 1, 0, 1, 1: 2^1, 2^4 and 2^8 are multiplied in, giving 2 × 3 × 9 = 54 ≡ 2 (mod 13). That is 4 squarings and 3 multiplications, 7 in all, against 12 for the naive method.', source: ['Victor Shoup, A Computational Introduction to Number Theory and Algebra, 2nd ed. · Chapter 3, repeated squaring', 'https://shoup.net/ntb/'] },
  [fermatEuler]: { heading: 'Find power cycles and apply Fermat and Euler', prose: ['The powers of a unit a mod m return to 1, and the least such power is the order of a. Fermat’s little theorem follows from multiplying all the units mod p together and cancelling, and Euler’s theorem repeats the argument with φ(m) units.', 'φ(m) counts the numbers coprime to m. It is multiplicative over the prime-power factors of m, which is how the Chinese Remainder Theorem from Part C gives φ(pq) = (p − 1)(q − 1).'], prompt: 'Compute φ(60) from its prime factors, then check the count of numbers from 1 to 60 coprime to 60.', answer: '60 = 2² × 3 × 5, so φ(60) = φ(4) · φ(3) · φ(5) = 2 × 2 × 4 = 16. Counting the numbers from 1 to 60 coprime to 60 gives 16 as well: the 16 numbers left after removing all multiples of 2, 3 and 5.', source: ['Hoffstein, Pipher and Silverman, An Introduction to Mathematical Cryptography (2008) · Euler’s phi function (section number to check against the local copy)', 'https://link.springer.com/book/10.1007/978-0-387-77993-5'] },
  [primality]: { heading: 'Test whether a large number is prime', prose: ['The Fermat test rejects a composite n as soon as one base fails, but it passes some composites, and Carmichael numbers pass every coprime base. Miller–Rabin adds the square-root check: a base that exposes a non-trivial square root of 1, or a failed sequence, proves n composite.', 'The result is a test with a proof below a known bound and a probability above it. Primality tests like this one are the standard way to generate the large primes RSA needs.'], prompt: 'Show that 561 passes the Fermat test for base 2, using only that 561 = 3 × 11 × 17 and that 560 is a multiple of 2, 8 and 10.', answer: 'Mod 3: 2² ≡ 1, and 560 is even, so 2^560 = (2²)^280 ≡ 1. Mod 11: 2^10 ≡ 1, and 560 = 56 × 10, so 2^560 ≡ 1. Mod 17: 2^8 ≡ 1, and 560 = 70 × 8, so 2^560 ≡ 1. The Chinese Remainder Theorem then gives 2^560 ≡ 1 (mod 561).', source: ['Victor Shoup, A Computational Introduction to Number Theory and Algebra, 2nd ed. · Chapter 10, primality testing', 'https://shoup.net/ntb/'] }
}
