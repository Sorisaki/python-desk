// Maths misconceptions: wrong beliefs the Maths checkpoints (and the probes
// below) can reveal, across Linear Algebra, Numerical Calculus, Discrete
// Mathematics and Number Theory. Same shape as misconceptions-c.mjs.
//
// Maths has one checkpoint per lesson block, so most beliefs lean on probes for
// their third chance. Every number in a probe is checked by
// tests/diagnose-math.test.mjs.
//
// Papers not yet held (carlson-2002-covariation,
// zazkis-campbell-1996-divisibility, batanero-1997-combinatorial,
// bajracharya-2023-integral-signs, hardy-woodgold-2009-prime-simplicity) are
// cited from their catalog summaries; the wording of each belief still needs
// checking against the papers. Qian and Lehman 2017 (checked in full) reports
// that learners expect program values to have no size limit, as in maths.

export const mathMisconceptions = {
  'math.matrix-order-free': {
    belief: 'The order of the factors in a matrix product does not matter, as with ordinary numbers.',
    appeal: 'Multiplication of numbers is commutative, and a product of two matrices is still called a product.',
    breaker: 'Double x, then add y to x: (2, 1) becomes (4, 1), then (5, 1). In the other order it becomes (3, 1), then (6, 1). Different order, different point, so HS ≠ SH.',
    model: 'A matrix product is a composition of rules. For column vectors the rule next to v acts first, so "S then H" is HS, and its inverse undoes them in reverse: S⁻¹H⁻¹.',
    sources: ['interactive-linear-algebra', 'strang-linear-algebra-6e'], basis: 'reference', kind: 'belief',
    confront: 'math-compose-order', prereq: ['math-matrix-rows']
  },
  'math.change-is-rate': {
    belief: 'The change in a quantity over an interval is its rate, without dividing by how long the interval took.',
    appeal: 'Both answer "how much did it go up?", and when the interval is one unit long they are the same number.',
    breaker: 'A tank total goes from 40 L to 43 L in half a minute. The change is 3 L, but the rate is 3 ÷ 0.5 = 6 L/min: at that pace a full minute would add 6 L.',
    model: 'A rate compares two changes: change in amount ÷ change in time. To get a change back from a rate, multiply by the elapsed time.',
    sources: ['carlson-2002-covariation', 'active-calculus-single'], basis: 'research', kind: 'belief',
    confront: 'math-average-rate', prereq: []
  },
  'math.signs-as-magnitudes': {
    belief: 'Displacements, velocities and accumulated amounts are sizes, so their signs can be dropped or added as if positive.',
    appeal: 'Distance, area and speed are never negative in everyday use, and the picture of an area under a graph looks like a positive size.',
    breaker: 'A cart moves at −2 m/s rising steadily to +4 m/s over 3 s. Its mean velocity is +1 m/s, so it ends 3 m forward, not 9 m: the backward part cancels some of the forward part.',
    model: 'Velocity, displacement and net change are signed. Below the axis contributes negatively, and later minus earlier gives the sign of a change.',
    sources: ['bajracharya-2023-integral-signs', 'active-calculus-single'], basis: 'research', kind: 'belief',
    confront: 'math-signed-accumulation', prereq: ['math-average-rate']
  },
  'math.order-matters-in-choice': {
    belief: 'Choosing a group of k items is counted like arranging them, so each group is counted once for every order.',
    appeal: 'Picking items one after another is how a choice is made by hand, and the product rule counts that sequence.',
    breaker: 'Ham-then-olives and olives-then-ham are the same pizza. Choosing 2 of 6 toppings in order gives 30 sequences, and each pizza appears twice, so there are 15 pizzas.',
    model: 'When order does not matter, count the ordered selections and divide by k!, the number of orders of each group: C(n, k) = n! ÷ (k! (n − k)!).',
    sources: ['batanero-1997-combinatorial', 'levin-discrete-math'], basis: 'research', kind: 'belief',
    confront: 'math-combinations', prereq: ['math-product-rule']
  },
  'math.fixed-width-grows': {
    belief: 'A fixed-width register or variable grows to hold a result that needs more bits.',
    appeal: 'Python integers grow without limit, and on paper a sum is simply written with another digit.',
    breaker: 'In 8 bits, 250 + 10 = 260 needs a ninth bit worth 256. There is nowhere to keep it, so the counter holds 260 − 256 = 4.',
    model: 'n bits hold only 0 to 2ⁿ − 1. Bits carried or shifted past the top are dropped, so fixed-width arithmetic is arithmetic modulo 2ⁿ.',
    sources: ['qian-lehman-2017-misconceptions', 'dive-into-systems', 'mit-6.004'], basis: 'research', kind: 'belief',
    confront: 'math-binary-representation', prereq: ['math-modular']
  },
  'math.divisible-only-if-listed': {
    belief: 'A factored number is divisible only by the factors written in it, not by products of them.',
    appeal: 'The factorisation is a list, and a number that is not on the list looks as if it has no part in it.',
    breaker: 'n = 3² × 5 × 7 can be regrouped as (3 × 5) × (3 × 7) = 15 × 21, so 15 divides n even though 15 is never written.',
    model: 'd divides n exactly when every prime power in d also appears in n. Then n = d × k, and k is made of the primes that are left over.',
    sources: ['zazkis-campbell-1996-divisibility', 'stein-ent'], basis: 'research', kind: 'belief',
    confront: 'nt-divisibility', prereq: []
  },
  'math.euclid-number-is-prime': {
    belief: 'In Euclid\'s argument, the number p₁p₂⋯pₖ + 1 is itself a new prime.',
    appeal: 'For the first few lists it is prime (3, 7, 31, 211, 2311), and "a new prime" is what the argument is after.',
    breaker: '2 × 3 × 5 × 7 × 11 × 13 + 1 = 30031 = 59 × 509. It is composite, yet both of its prime factors are new, which is all the argument needs.',
    model: 'N = p₁⋯pₖ + 1 leaves remainder 1 on division by every listed prime, so its prime factors, whatever they are, are missing from the list. N itself may be prime or composite.',
    sources: ['hardy-woodgold-2009-prime-simplicity', 'stein-ent'], basis: 'research', kind: 'belief',
    confront: 'nt-primes', prereq: ['math-proof-contradiction']
  },
  'math.nonzero-means-invertible': {
    belief: 'Anything that is not zero can be undone: every nonzero matrix, and every nonzero remainder, has an inverse.',
    appeal: 'With ordinary numbers only 0 has no reciprocal, so "nonzero" feels like the only condition.',
    breaker: '[[2, 4], [1, 2]] has no zero entries, but it flattens the plane onto a line (determinant 0), so no matrix can undo it. Likewise 13 × 2 ≡ 0 (mod 26), so 13 has no inverse mod 26.',
    model: 'A matrix is invertible exactly when its determinant is not 0. A remainder a has an inverse mod m exactly when gcd(a, m) = 1.',
    sources: ['interactive-linear-algebra', 'stein-ent', 'tall-vinner-1981-concept-image'], basis: 'reference', kind: 'belief',
    confront: 'nt-inverse', prereq: ['math-determinant-area', 'nt-gcd-euclid']
  }
}

export const mathTags = {
  // Factors commute
  'math-compose-order-checkpoint@1': { 0: 'math.matrix-order-free' },
  'math-linear-order-check-item@1': { 1: 'math.matrix-order-free' },
  // A change is a rate
  'math-average-rate-checkpoint@1': { 2: 'math.change-is-rate', 0: 'math.signs-as-magnitudes' },
  'math-accumulation-rate-checkpoint@1': { 1: 'math.change-is-rate' },
  // Signs dropped
  'math-signed-accumulation-checkpoint@1': { 1: 'math.signs-as-magnitudes' },
  // Choices counted in order
  'math-combinations-checkpoint@1': { 1: 'math.order-matters-in-choice' },
  // Registers grow
  'math-binary-representation-checkpoint@1': { 1: 'math.fixed-width-grows' },
  // Only listed factors divide
  'nt-divisibility-checkpoint@1': { 1: 'math.divisible-only-if-listed' },
  // Euclid's number is prime
  'nt-primes-checkpoint@1': { 1: 'math.euclid-number-is-prime' },
  // Nonzero means invertible
  'nt-inverse-checkpoint@1': { 1: 'math.nonzero-means-invertible' }
}

const probe = (id, objective, misconception, prompt, options, correct, tagged, explanation, mistakes) => ({
  id, version: 1, kind: 'choice', probe: true, objective, prompt, snippet: null, options, correct, explanation, mistakes,
  misconceptions: { [tagged]: misconception }
})

export const mathProbes = [
  probe('probe-math-undo-product', 'math-inverse-undo', 'math.matrix-order-free',
    'M = HR applies a rotation R first and then a shear H to column vectors. Which matrix undoes M?',
    ['R⁻¹H⁻¹', 'H⁻¹R⁻¹', 'RH'], 0, 1,
    'To undo "R, then H", first undo H, then undo R. Undoing H first means H⁻¹ sits next to the vector: R⁻¹H⁻¹. Check: R⁻¹H⁻¹HR = R⁻¹R = I.',
    { 1: 'H⁻¹R⁻¹HR does not collapse: R⁻¹ meets H, not R. The undo steps must come in reverse order.', 2: 'RH applies the same two rules again in the other order. It does not undo anything.' }),

  probe('probe-math-rate-from-total', 'math-secant-refinement', 'math.change-is-rate',
    'A running total of rainfall reads 12 mm at 2 h and 18 mm at 5 h. What is the average rainfall rate between those times?',
    ['2 mm/h', '6 mm/h', '30 mm/h'], 0, 1,
    'The total changed by 18 − 12 = 6 mm over 5 − 2 = 3 h, so the rate is 6 ÷ 3 = 2 mm/h.',
    { 1: '6 mm is the change in the total. A rate divides it by the 3 hours that passed.', 2: '30 adds the two readings. A rate comes from how much the total changed, not from its size.' }),

  probe('probe-math-net-change', 'math-accumulation-rate', 'math.signs-as-magnitudes',
    'Water flows into a tank at +4 L/min for 3 minutes, then drains at −2 L/min for 2 minutes. What is the net change in the tank?',
    ['+8 L', '+16 L', '+2 L'], 0, 1,
    'Each phase adds rate × time with its sign: +4 × 3 = +12 L, then −2 × 2 = −4 L. Net change +8 L.',
    { 1: '16 adds 12 and 4 as sizes. The draining 4 L leaves the tank, so it subtracts.', 2: '+2 subtracts the two rates and forgets how long each one lasted.' }),

  probe('probe-math-complete-graph', 'math-graphs', 'math.order-matters-in-choice',
    'Five computers are each wired directly to every other one, with one cable per pair. How many cables are there?',
    ['10', '20', '25'], 0, 1,
    'Each cable joins an unordered pair: C(5, 2) = 5 × 4 ÷ 2 = 10. The handshake lemma agrees: five vertices of degree 4 give 20 ends, so 10 edges.',
    { 1: '20 counts each cable once from each end, as if A–B and B–A were different cables.', 2: '25 = 5 × 5 also pairs each computer with itself.' }),
  probe('probe-math-committee', 'math-combinations', 'math.order-matters-in-choice',
    'A club of 7 people picks a committee of 3, where all members have the same role. How many committees are possible?',
    ['35', '210', '343'], 0, 1,
    'Picking in order gives 7 × 6 × 5 = 210 sequences. Each committee appears in 3! = 6 orders, so 210 ÷ 6 = 35.',
    { 1: '210 counts the same three people once per order they could be picked in. A committee has no order.', 2: '343 = 7³ lets one person fill several seats and also counts order.' }),

  probe('probe-math-byte-sum', 'math-bitwise', 'math.fixed-width-grows',
    'Two 8-bit unsigned values, 200 and 100, are added and the sum is stored in 8 bits. What is stored?',
    ['44', '300', '255'], 0, 1,
    '300 needs a ninth bit, worth 256. That bit is dropped, leaving 300 − 256 = 44.',
    { 1: '300 does not fit in 8 bits, whose largest value is 255. The register does not grow.', 2: 'Unsigned binary addition does not stop at the top value; the extra bit is simply lost, so it wraps.' }),
  probe('probe-math-shift-out', 'math-bitwise', 'math.fixed-width-grows',
    'An 8-bit register holds 1000 0001. What does it hold after a left shift by one place?',
    ['0000 0010', '1 0000 0010', '1000 0010'], 0, 1,
    'Every bit moves one place left and a 0 enters on the right. The top 1 moves past bit 7 and is lost.',
    { 1: 'That is nine bits. The register keeps only eight, so the bit pushed off the top is gone.', 2: 'A shift moves every bit, including the top one; it does not hold the leading 1 in place.' }),

  probe('probe-math-factored-63', 'nt-divisibility', 'math.divisible-only-if-listed',
    'n = 3² × 5 × 7. Is n divisible by 63?',
    ['Yes, because n = 63 × 5', 'No, because 63 does not appear among the factors', 'No, because 63 is larger than every factor shown'], 0, 1,
    '63 = 3² × 7, and both 3² and 7 are inside n. Grouping them gives n = (3² × 7) × 5 = 63 × 5.',
    { 1: 'A divisor need not be written as one factor. Its prime powers only need to be inside n.', 2: 'Size is no obstacle: n = 315 is larger than 63. What matters is whether 3² and 7 are both in n.' }),
  probe('probe-math-factored-14', 'nt-factorization', 'math.divisible-only-if-listed',
    'm = 2³ × 3 × 7. Does 14 divide m?',
    ['Yes: 14 = 2 × 7, and both are in m', 'No: 14 is not listed in the factorisation', 'Only after computing m = 168 and dividing'], 0, 1,
    'm = (2 × 7) × (2² × 3) = 14 × 12. Reading the primes is enough; no multiplication is needed.',
    { 1: 'The factorisation lists primes, never composite divisors. 14 is built from the 2 and the 7 that are there.', 2: 'Dividing 168 by 14 works, but the prime factors already answer the question without computing m.' }),

  probe('probe-math-euclid-17', 'nt-primes', 'math.euclid-number-is-prime',
    'N = 2 × 3 × 5 × 7 × 11 × 13 × 17 + 1 = 510511. What does Euclid\'s argument guarantee about N?',
    ['Every prime factor of N is larger than 17', 'N is prime', 'N is divisible by 17'], 0, 1,
    'Each listed prime leaves remainder 1, so none divides N, and every prime factor of N is new. In fact N = 19 × 97 × 277.',
    { 1: 'N = 19 × 97 × 277 is composite. The argument only promises that its prime factors are missing from the list.', 2: '17 leaves remainder 1 when it divides N, like every listed prime.' }),
  probe('probe-math-euclid-composite', 'nt-factorization', 'math.euclid-number-is-prime',
    '2 × 3 × 5 × 7 + 1 = 211 is prime, but 2 × 3 × 5 × 7 × 11 × 13 + 1 = 30031 = 59 × 509 is not. What does that do to Euclid\'s argument?',
    ['Nothing: it only needs a prime factor of N that is not on the list', 'It breaks the argument for six primes', 'The argument works only when N happens to be prime'], 0, 2,
    'The argument never claims N is prime. 59 and 509 are both missing from the list 2 to 13, which is exactly what it needs.',
    { 1: 'Six primes still produce new primes, 59 and 509, so the conclusion holds.', 2: 'N can be composite. By unique factorisation it has some prime factor, and no listed prime divides it.' }),

  probe('probe-math-singular-no-zeros', 'math-inverse-undo', 'math.nonzero-means-invertible',
    'Does the matrix [[2, 4], [1, 2]] have an inverse?',
    ['No: its determinant is 2 × 2 − 4 × 1 = 0', 'Yes: none of its entries is zero', 'Yes: only the zero matrix has no inverse'], 0, 1,
    'The second column is twice the first, so the rule flattens the plane onto a line. Points that land together cannot be separated again, and det = 0 says so.',
    { 1: 'Nonzero entries do not prevent collapse. (2, −1) and (0, 0) both land on (0, 0).', 2: 'Many nonzero matrices squash the plane. The test is the determinant, not whether the matrix is zero.' }),
  probe('probe-math-unit-mod-9', 'nt-inverse', 'math.nonzero-means-invertible',
    'Does 6 have an inverse modulo 9?',
    ['No, because gcd(6, 9) = 3', 'Yes, because 6 is not 0 mod 9', 'Yes, it is 1/6'], 0, 1,
    'Every multiple of 6 is a multiple of 3, so 6s mod 9 is always 0, 3 or 6, never 1.',
    { 1: 'Not being 0 is not enough modulo 9. 6 × 3 ≡ 0, so multiplying by 6 loses information and cannot be undone.', 2: 'A modular inverse must be a whole number from 0 to 8. 1/6 is not a remainder.' })
]
