import { codingTask } from './math-linear.mjs'
import { powerDef } from './math-number-theory-powers.mjs'

// Number Theory and Cryptography, Part D book chapters and optional Practice.
const skill = 'math-number-theory'
const hps = section => ['Hoffstein, Pipher and Silverman, An Introduction to Mathematical Cryptography (2008) · ' + section + ' (section number to check against the local copy)', 'https://link.springer.com/book/10.1007/978-0-387-77993-5']
const shoup = section => ['Victor Shoup, A Computational Introduction to Number Theory and Algebra, 2nd ed. · ' + section, 'https://shoup.net/ntb/']
const phiDef = 'import math\n\ndef phi(m):\n    return sum(1 for a in range(1, m + 1) if math.gcd(a, m) == 1)\n'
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

const powerSolution = 'def power(a, n, m):\n    result = 1 % m\n    base = a % m\n    while n:\n        if n % 2 == 1:\n            result = result * base % m\n        base = base * base % m\n        n //= 2\n    return result'
const powerRecursive = 'def power(a, n, m):\n    if n == 0:\n        return 1 % m\n    half = power(a, n // 2, m)\n    out = half * half % m\n    return out * a % m if n % 2 else out'
const powerSquaresOnBits = 'def power(a, n, m):\n    result = 1 % m\n    base = a % m\n    while n:\n        if n % 2 == 1:\n            result = result * base % m\n            base = base * base % m\n        n //= 2\n    return result'

export const powerPractice = { ...codingTask('math-book-nt-power', skill, 'nt-fast-power', 'independent',
  'Raise a number to a power mod m',
  'Implement power(a, n, m) for whole numbers a and n ≥ 0 and a modulus m ≥ 2, returning a^n mod m. Use square-and-multiply: square the base once per pass and multiply it into the result for each set bit of n. Reduce mod m after every multiplication.',
  'def power(a, n, m):\n    pass',
  powerSolution,
  [
    ['power', [2, 10, 1000], 24, 'A small power', '2^10 = 1024 ≡ 24 (mod 1000).'],
    ['power', [3, 13, 1000], 323, 'Thirteen has four bits', '3^13 = 1594323 ≡ 323 (mod 1000).'],
    ['power', [7, 128, 13], 3, 'A power of two', 'Eight passes, one of them multiplying in a base.'],
    ['power', [10, 3, 7], 6, 'A base larger than the modulus', '10 ≡ 3 (mod 7), and 3³ = 27 ≡ 6.'],
    ['power', [2, 100, 101], 1, 'Fermat in action', 'For the prime 101, 2^100 ≡ 1 by Fermat’s theorem.'],
    ['power', [5, 0, 7], 1, 'Exponent zero', 'Any power to the 0 is 1, even mod 7.'],
    ['power', [12, 345, 1009], 336, 'A longer exponent', 'Checked with pow(12, 345, 1009).']
  ],
  ['Start with result = 1 % m and base = a % m.', 'Each pass: if the lowest bit of n is 1, multiply the result by the base. Then square the base and drop that bit with n //= 2.'],
  'Reducing mod m after each multiplication keeps every number below m², however large n is.'), optional: true }

export const phiPractice = { ...codingTask('math-book-nt-phi', skill, 'nt-fermat-euler', 'independent',
  'Count the units with φ(m)',
  'Implement totient(m) for a whole number m ≥ 1: the number of integers a from 1 to m with gcd(a, m) = 1. Count them directly, or compute the answer from the prime factors of m.',
  'def totient(m):\n    pass',
  'import math\n\ndef totient(m):\n    return sum(1 for a in range(1, m + 1) if math.gcd(a, m) == 1)',
  [
    ['totient', [1], 1, 'The number 1', 'gcd(1, 1) = 1, so 1 counts.'],
    ['totient', [2], 1, 'The prime 2', 'Only 1 is coprime to 2.'],
    ['totient', [12], 4, 'Two prime factors', 'The units mod 12 are 1, 5, 7 and 11.'],
    ['totient', [35], 24, 'Two distinct primes', 'φ(35) = (5 − 1)(7 − 1) = 24.'],
    ['totient', [36], 12, 'A square times a square', 'φ(36) = φ(4) · φ(9) = 2 × 6 = 12.'],
    ['totient', [97], 96, 'A prime', 'Every number from 1 to 96 is coprime to the prime 97.']
  ],
  ['A number a shares a factor with m exactly when gcd(a, m) > 1. Count the rest.', 'For a prime p, every number from 1 to p − 1 is a unit, so φ(p) = p − 1.'],
  'Using m − 1 for φ(m) is wrong as soon as m is not prime: φ(36) is 12, not 35.'), optional: true }

export const millerRabinPractice = { ...codingTask('math-book-nt-miller-rabin', skill, 'nt-primality', 'independent',
  'Test whether a number is prime',
  'Implement is_prime(n) for a whole number n ≥ 0 that is exact for every n below 3.317 × 10²⁴. Use the first 13 primes as Miller–Rabin bases, after checking small divisors. Return True when n is prime and False otherwise.',
  'def is_prime(n):\n    pass',
  'def is_prime(n):\n    if n < 2:\n        return False\n    for p in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]:\n        if n % p == 0:\n            return n == p\n    d, s = n - 1, 0\n    while d % 2 == 0:\n        d //= 2\n        s += 1\n    for a in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41]:\n        x = pow(a, d, n)\n        if x in (1, n - 1):\n            continue\n        for _ in range(s - 1):\n            x = x * x % n\n            if x == n - 1:\n                break\n        else:\n            return False\n    return True',
  [
    ['is_prime', [0], false, 'Zero is not prime', 'Primes are at least 2.'],
    ['is_prime', [2], true, 'The even prime', 'Trial division by 2 returns True only for 2 itself.'],
    ['is_prime', [91], false, '91 = 7 × 13', 'Base 2 already exposes it.'],
    ['is_prime', [561], false, 'A Carmichael number', 'The Fermat test passes, but Miller–Rabin rejects it.'],
    ['is_prime', [97], true, 'A prime', 'Every base passes.'],
    ['is_prime', [3215031751], false, 'Fools bases 2, 3, 5 and 7', 'Four bases are not enough; the 13 primes catch it.'],
    ['is_prime', [1000000007], true, 'A ten-digit prime', 'The 13-base test is exact below 3.317 × 10²⁴.']
  ],
  ['Handle n < 2 and small divisors first, so that the squarings never see n = 2 or a multiple of 2.', 'Split n − 1 = 2^s · d with d odd, then test each base with pow(a, d, n) and its squarings.'],
  'A Fermat test with base 2 alone calls 561 prime; a Miller–Rabin check with the fixed bases rejects it.'), optional: true }

const powerChapter = {
  id: 'nt-fast-power', title: 'Raise a number to a large power mod m', lesson: 'nt-fast-power',
  intro: 'Compute a^n mod m in about 2 log₂ n multiplications, count the steps, and see why reducing after each step matters.',
  before: 'Read Calculate modulo m and break a shift cipher.',
  parts: [
    {
      id: 'square-and-multiply', title: 'Square, then multiply by the bits of n',
      prose: [
        'Write n in binary, n = b_k 2^k + … + b_1 · 2 + b_0. Then a^n is the product of a^(2^i) over the bits b_i that are 1. The factors a, a², a⁴, … come from repeated squaring, so one squaring per bit supplies every factor the product needs.',
        'Reducing mod m after each multiplication keeps the numbers below m². Python’s pow(a, n, m) does the same job in one call. The program below writes the method out so that you can count its steps.'
      ],
      example: { code: powerDef + 'print(power_mod(5, 13, 1000), pow(5, 13, 1000))', observed: '(125, 7) 125', label: 'Compare the hand version with pow' },
      questions: [['Compute 2¹³ mod 13 with the method. The bits of 13 are 1101, so which powers of 2 are multiplied in?', 'The bases after each squaring are 2, 4, 3 and 9. Bits 1, 3 and 4 are 1, so multiply in 2, 3 and 9: 2 × 3 × 9 = 54 ≡ 2 (mod 13).']],
      source: shoup('Chapter 3, repeated squaring')
    },
    {
      id: 'count-steps', title: 'Count the multiplications',
      prose: [
        'Suppose n has k + 1 binary digits. The loop squares once per digit, so there are k + 1 squarings, and one multiplication for each digit that is 1. The total is at most 2(k + 1), which is about 2 log₂ n. The naive method uses n − 1 multiplications, which for n = 10⁹ is a billion.'
      ],
      table: { caption: 'Multiplications for a^n: naive against square-and-multiply, for n with the given binary digits', columns: ['n', 'Binary digits', 'Naive n − 1', 'Square-and-multiply'],
        rows: [['8', '4', '7', '5'], ['64', '7', '63', '8'], ['1024', '11', '1023', '12'], ['1048576', '21', '1048575', '22']] },
      questions: [['How many multiplications does the method use for a^1000, and how does that compare with the naive 999?', '1000 is 1111101000 in binary: 10 digits, six of them 1. That gives 10 squarings and 6 multiplications, 16 in all, against 999.']],
      source: shoup('Chapter 3, repeated squaring')
    }
  ],
  practice: powerPractice.id
}

const fermatChapter = {
  id: 'nt-fermat-euler', title: 'Find power cycles and apply Fermat and Euler', lesson: 'nt-fermat-euler',
  intro: 'Follow the powers of a unit around its cycle, prove Fermat’s little theorem by multiplying the units together, and count units with Euler’s φ.',
  before: 'Read Divide modulo m with an inverse, which introduced the units, and Rebuild a number from its remainders for φ(pq).',
  parts: [
    {
      id: 'power-cycles', title: 'Follow the powers of a unit around a cycle',
      prose: [
        'Keep multiplying a by itself mod m. Only m residues exist, so the powers eventually repeat. For a unit a, the powers return to 1, and the least k with a^k ≡ 1 is the order of a. Every power of a unit is again a unit, so the cycle never leaves the units.'
      ],
      example: { code: 'for a in [2, 3, 4]:\n    print(a, [pow(a, k, 7) for k in range(1, 7)])', observed: '2 [2, 4, 1, 2, 4, 1]\n3 [3, 2, 6, 4, 5, 1]\n4 [4, 2, 1, 4, 2, 1]', label: 'Print the powers of three units mod 7' },
      table: { caption: 'Orders of some units', columns: ['m', 'a', 'Order', 'Powers repeat after'],
        rows: [['7', '2', '3', 'k = 3'], ['7', '3', '6', 'k = 6'], ['7', '6', '2', 'k = 2'], ['10', '3', '4', 'k = 4'], ['10', '9', '2', 'k = 2']] },
      questions: [['Why is the order of 3 mod 7 exactly 6?', 'The powers 3, 2, 6, 4 and 5 are all different and none is 1, so the order is at least 6. The sixth power is 1, so the order is exactly 6.']],
      source: hps('Euler’s theorem and the order of a unit')
    },
    {
      id: 'fermat-proof', title: 'Prove Fermat’s little theorem by multiplying the units',
      prose: [
        'Let p be prime and let P be the product of all the units 1, 2, …, p − 1. Multiply each unit by a, where p does not divide a. Multiplying by a permutes the units, so the products a·1, a·2, …, a·(p − 1) are the same numbers in another order, and their product is also P. That product is a^(p−1) · P. Since P is a unit, cancelling it gives a^(p−1) ≡ 1 (mod p).'
      ],
      example: { code: 'for p in [5, 7, 11]:\n    print(p, all(pow(a, p - 1, p) == 1 for a in range(1, p)))', observed: '5 True\n7 True\n11 True', label: 'Check Fermat for every unit of three primes' },
      questions: [['Why does the same argument fail for m = 6?', 'The units mod 6 are only 1 and 5, so the list is not 1 to 5, and the count is φ(6) = 2 rather than 5. Euler’s theorem replaces p − 1 by φ(m).']],
      source: shoup('Chapter 2, Fermat’s little theorem')
    },
    {
      id: 'euler-phi', title: 'Count the units with φ(m)',
      prose: [
        'φ(m) counts the numbers from 1 to m that are coprime to m. For a prime, φ(p) = p − 1. For p², only the multiples of p are left out, so φ(p²) = p² − p. For distinct primes, φ(pq) = (p − 1)(q − 1), because by the Chinese Remainder Theorem a number mod pq is a pair of residues mod p and mod q, and it is a unit exactly when both parts are nonzero.'
      ],
      example: { code: phiDef + 'for m in [35, 36, 25]:\n    print(m, phi(m))', observed: '35 24\n36 12\n25 20', label: 'Count the units of three moduli' },
      questions: [['Compute φ(60) from its prime factors.', '60 = 2² × 3 × 5, so φ(60) = φ(4) · φ(3) · φ(5) = 2 × 2 × 4 = 16.']],
      source: hps('Euler’s phi function')
    }
  ],
  practice: phiPractice.id
}

const primalityChapter = {
  id: 'nt-primality', title: 'Test whether a large number is prime', lesson: 'nt-primality',
  intro: 'Use Fermat’s theorem as a test, see why Carmichael numbers defeat it, and use Miller–Rabin with fixed bases to get a test you can rely on below a known bound.',
  before: 'Read Raise a number to a large power mod m, and Find primes and prove they never run out.',
  parts: [
    {
      id: 'fermat-test', title: 'Use Fermat’s theorem as a test',
      prose: [
        'If a^(n−1) is not 1 mod n for some base a that n does not divide, then n is composite, because a prime would give 1. The test is fast, since square-and-multiply does each check in about log₂ n multiplications. Passing it proves much less: 341 = 11 × 31 passes for base 2.'
      ],
      example: { code: pmDef + 'print(fermat_passes(91, 2), fermat_passes(97, 2), fermat_passes(341, 2))', observed: 'False True True', label: 'Run the Fermat check on three numbers' },
      check: { prompt: 'Which composite number passes the Fermat test for base 2?', choices: ['341 = 11 × 31', '91 = 7 × 13', '97'], correct: 0,
        explain: '91 fails base 2, and 97 is prime. 341 passes base 2 although it is 11 × 31.' },
      questions: [['Show that 561 passes the Fermat test for base 2, using only that 561 = 3 × 11 × 17 and that 560 is a multiple of 2, 8 and 10.', 'Mod 3: 2² ≡ 1, so 2^560 = (2²)^280 ≡ 1. Mod 11: 2^10 ≡ 1, and 560 = 56 × 10, so 2^560 ≡ 1. Mod 17: 2^8 ≡ 1, and 560 = 70 × 8, so 2^560 ≡ 1. By the Chinese Remainder Theorem, 2^560 ≡ 1 (mod 561).']],
      source: shoup('Chapter 10, primality testing')
    },
    {
      id: 'miller-rabin', title: 'Repair the test with Miller–Rabin',
      prose: [
        'Write n − 1 = 2^s · d with d odd. A base a is a witness that n is composite when a^d is not 1 and none of the squarings a^(2^r · d), for r below s, equals −1. A prime has no witnesses, because its only square roots of 1 are 1 and −1. Every odd composite has at least three quarters of its bases as witnesses.',
        'Below 3.317 × 10²⁴ the first 13 primes as bases give a deterministic test (Sorenson and Webster, 2015, cited from the bound in the number theory guide). Above it the test is probabilistic: with k random bases, a composite passes with probability at most 4⁻ᵏ.'
      ],
      example: { code: pmDef + 'print(miller_rabin(561, 2), miller_rabin(341, 2))', observed: 'False False', label: 'Base 2 witnesses both composites' },
      questions: [['Which base shows that 341 is composite, although base 2 passes the Fermat test for it?', 'Base 2 itself. The Miller–Rabin sequence for 341 with base 2 never reaches −1 before it reaches 1, so 2 is a witness. Passing Fermat was not enough.']],
      source: shoup('Chapter 10, primality testing')
    }
  ],
  practice: millerRabinPractice.id
}

export const numberTheoryPowersChapters = [powerChapter, fermatChapter, primalityChapter]
