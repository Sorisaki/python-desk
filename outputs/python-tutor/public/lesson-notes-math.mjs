// Maths lesson notes, keyed by block ID. See lesson-notes.mjs for the fields.
export const mathNotes = {
  // Linear Algebra
  'math-vector-arithmetic': {
    key: 'A vector is a **change**, not a place. Add vectors part by part, scale by multiplying every part, and take a dot product by multiplying matching parts and adding: (a₁, a₂)·(b₁, b₂) = a₁b₁ + a₂b₂.',
    terms: [['vector', 'an ordered pair (or list) of numbers describing a move'], ['scalar', 'a single number that scales a vector'], ['dot product', 'one number from two vectors; it is zero exactly when they are perpendicular (for nonzero vectors)']],
    pitfall: 'Treating the dot product as a vector. (2, 1)·(1, −2) is the single number 0, not (2, −2). Multiply matching parts, then **add** them.'
  },
  'math-matrix-rows': {
    key: 'An m × n matrix reads n input coordinates and produces m outputs. Each **row** dotted with the input gives one output coordinate.',
    terms: [['shape', 'rows × columns, written m × n'], ['column vector', 'the input coordinates stacked vertically']],
    pitfall: 'Reading the shape backwards. A 3 × 2 matrix has **3 rows** (3 outputs) and **2 columns** (2 inputs), so it accepts 2-coordinate vectors only.'
  },
  'math-compose-order': {
    key: '"Apply S, then H" is H(Sv) = (HS)v: the matrix applied **first** sits on the **right**. In general HS ≠ SH, so order matters.',
    terms: [['composition', 'doing one transformation after another'], ['matrix product AB', 'defined when A has as many columns as B has rows']],
    pitfall: 'Writing the product in reading order, SH, for "S then H". Matrices act on the vector to their right, so the first rule must be written closest to v.'
  },
  'math-determinant-area': {
    key: 'det [[a, b], [c, d]] = ad − bc is the factor by which the matrix scales **every** area; a negative sign means orientation flips, and 0 means the plane is flattened onto a line.',
    terms: [['determinant', 'the signed area scale factor of a square matrix'], ['orientation', 'whether a turn from e₁ to e₂ stays anticlockwise']],
    pitfall: 'Computing ad + bc or ab − cd. Multiply down the **main diagonal**, then subtract the product of the other diagonal: ad − bc.'
  },
  'math-inverse-undo': {
    key: 'A⁻¹ undoes A, so A⁻¹A = I. For a 2 × 2 matrix, swap a and d, negate b and c, and divide by det A, which must not be 0. To undo HS, undo H first: (HS)⁻¹ = S⁻¹H⁻¹.',
    terms: [['identity I', 'the matrix that changes nothing, [[1, 0], [0, 1]]'], ['singular', 'a matrix with determinant 0, which has no inverse']],
    pitfall: 'Writing (HS)⁻¹ = H⁻¹S⁻¹. The last rule applied must be undone first, like taking off shoes before socks, so the order reverses.'
  },
  'math-eigen-directions': {
    key: 'An **eigenvector** is a nonzero arrow whose direction the matrix keeps: Av = λv. The eigenvalues are the solutions of det(A − λI) = 0.',
    terms: [['eigenvalue λ', 'the stretch factor along an eigenvector'], ['characteristic equation', 'λ² − (a + d)λ + (ad − bc) = 0 for a 2 × 2 matrix'], ['power iteration', 'repeating A to line a vector up with the largest eigenvalue\'s direction']],
    pitfall: 'Counting the zero vector as an eigenvector. A0 = λ0 for every λ, so it says nothing; eigenvectors must be nonzero. Also check direction: if Av is a negative multiple of v, it is still an eigenvector, with a negative λ.'
  },
  'math-least-squares': {
    key: 'When Au = b has no solution, least squares picks the u that makes the residual r = b − Au **perpendicular to every column** of A. That gives the normal equations AᵀAu = Aᵀb.',
    terms: [['residual', 'how far each reading is from the fitted value'], ['projection', 'the closest point to b that A can reach, namely Au'], ['normal equations', 'AᵀAu = Aᵀb']],
    pitfall: 'Minimising the plain sum of residuals. Positive and negative misses cancel, so many bad lines have residual sum 0. Least squares minimises the sum of **squared** residuals.'
  },

  // Numerical Calculus
  'math-average-rate': {
    key: 'Average rate = change in output ÷ change in input = (s(b) − s(a)) / (b − a), the slope of the straight line joining the two points.',
    terms: [['average velocity', 'displacement divided by elapsed time'], ['function s(t)', 'a rule giving one output for each input']],
    pitfall: 'Subtracting in opposite orders, (s(b) − s(a)) / (a − b), which flips the sign. Use **later minus earlier** on top and bottom.'
  },
  'math-secant-refinement': {
    key: 'The slope at a single instant is the value the secant slopes **approach** as the interval shrinks. For s(t) = t² at t = 2, the secant slope is 4 + h, which approaches 4.',
    terms: [['secant', 'a line through two points of a graph'], ['limit', 'the value an expression approaches as h approaches 0']],
    pitfall: 'Setting h = 0 straight away. The quotient becomes 0/0, which has no value. Simplify first, then let h shrink.'
  },
  'math-signed-accumulation': {
    key: 'Displacement is the **signed** area under a velocity graph: area below the axis counts as negative. A trapezoid strip contributes width × average of its two heights.',
    terms: [['signed area', 'area above the axis counted positive, below counted negative'], ['trapezoid rule', 'join samples with straight segments and add the strip areas']],
    pitfall: 'Taking absolute values to "make the areas positive". That measures distance travelled, not displacement. Keep the signs unless the question asks for distance.'
  },
  'math-tangent-line': {
    key: 'Near a point, the tangent line predicts f(a + h) ≈ f(a) + f′(a)·h: start where you are, then add rate × step. The error shrinks like h², so halving the step quarters it.',
    terms: [['tangent line', 'the straight line through a point with the curve\'s slope there'], ['linear approximation', 'using the tangent line to estimate nearby values']],
    pitfall: 'Trusting the tangent line far from the point. The error grows like h², so a step ten times larger has an error a hundred times larger.'
  },
  'math-euler-steps': {
    key: 'Euler\'s method repeats short tangent-line steps: **y_next = y + h × rate(y)**, recomputing the rate at each new value.',
    terms: [['differential equation', 'a rule that gives the rate of change, such as dy/dt = y'], ['step size h', 'how far each Euler step moves in time']],
    pitfall: 'Reusing the starting rate for every step. The rate depends on the current value, so it must be recomputed after each step.'
  },
  'math-accumulation-rate': {
    key: '**Fundamental theorem of calculus:** a running total of a rate grows at exactly that rate. Adding up v gives position; the slope of the running total gives v back.',
    terms: [['accumulation function A(t)', 'the signed area from a fixed start up to t'], ['fundamental theorem', 'the rate of change of A(t) is the rate being accumulated']],
    pitfall: 'Thinking the slope of the total depends on the whole history. Only the newest thin strip changes the total, so its rate depends only on v at that moment.'
  },
  'math-newton-roots': {
    key: '**Bisection** keeps a bracket with a sign change and halves it each step: slow but certain. **Newton\'s method** jumps to where the tangent line hits zero, t − f(t)/f′(t): very fast near the root, but it can fail far away.',
    terms: [['root', 'an input where f is zero'], ['bracket', 'an interval whose ends give opposite signs'], ['Newton step', 't_next = t − f(t) / f′(t)']],
    pitfall: 'Using Newton\'s method where f′(t) is zero or tiny. The step divides by it and shoots far away. Keep a bisection bracket as a fallback.'
  },

  // Discrete Mathematics
  'math-logic-truth-tables': {
    key: 'A truth table lists **every** combination of inputs; n propositions need 2ⁿ rows. "p or q" is true when at least one is true, including both.',
    terms: [['proposition', 'a statement that is either true or false'], ['connective', 'an operator such as ¬ (not), ∧ (and), ∨ (or)']],
    pitfall: 'Reading "or" as "exactly one". In logic and in Python, p ∨ q is also true when both are true; "exactly one" is a different connective (exclusive or).'
  },
  'math-loop-invariant': {
    key: 'An invariant is a fact true **before** the first pass and **after** every pass. Combined with the reason the loop stopped, it proves what the loop computed.',
    terms: [['loop invariant', 'a statement about the variables that every pass preserves'], ['termination', 'a reason the loop must stop, such as a shrinking interval']],
    pitfall: 'Checking the invariant only at the end. You must show it holds initially and that one arbitrary pass keeps it; otherwise the final claim is unsupported.'
  },
  'math-state-machine': {
    key: 'A finite-state machine remembers **only its current state**. Each input symbol moves it by a fixed rule, and the input is accepted if it ends in an accepting state.',
    terms: [['state', 'everything the machine remembers'], ['transition', 'the rule (state, symbol) → next state'], ['accepting state', 'a state that means "yes" when the input ends there']],
    pitfall: 'Giving the machine a counter. A two-state parity checker never knows how many 1s it has seen, only whether the number is even or odd.'
  },
  'math-product-rule': {
    key: '**Product rule:** if an outcome is built in stages and stage i always offers kᵢ choices, there are k₁ × k₂ × … × kₙ outcomes.',
    pitfall: 'Adding the stage counts instead of multiplying them. Two shirts and three hats give 2 × 3 = 6 outfits, not 5: every shirt pairs with every hat. Add only when the outcome comes from **one** stage or **another**, not from both.'
  },
  'math-induction': {
    key: 'Prove P(1), then prove "if P(k) then P(k + 1)" for an arbitrary k. Together they establish P(n) for every n ≥ 1, like dominoes.',
    terms: [['base case', 'the first value, checked directly'], ['inductive hypothesis', 'the assumption that P(k) holds'], ['inductive step', 'showing P(k) implies P(k + 1)']],
    pitfall: 'Assuming what you want to prove. In the inductive step you may use P(k), but you must **derive** P(k + 1) from it; checking many examples is evidence, not proof.'
  },
  'math-combinations': {
    key: 'C(n, k) = n(n − 1)…(n − k + 1) / k!: count ordered choices, then divide by the k! orders of each group. Pascal\'s rule C(n, k) = C(n − 1, k − 1) + C(n − 1, k) builds every row from the one above.',
    terms: [['combination', 'a selection where order does not matter'], ['permutation', 'an arrangement where order does matter'], ['k!', 'k × (k − 1) × … × 1, the orderings of k items']],
    pitfall: 'Forgetting to divide by k!. Counting a team of 3 from 5 as 5 × 4 × 3 = 60 counts each team 6 times. Ask: does swapping two chosen items give a different outcome?'
  },
  'math-modular': {
    key: 'a mod m is the remainder r with 0 ≤ r < m. You may **reduce early**: (a + b) mod m and (a × b) mod m depend only on a mod m and b mod m.',
    terms: [['modulus', 'the number you divide by, m'], ['congruent', 'a ≡ b (mod m) when m divides a − b']],
    pitfall: 'Assuming every language agrees on negative remainders. Python\'s `-8 % 3` is 1 (the result takes the divisor\'s sign); in C++ the same expression gives −2 (the dividend\'s sign). Check which rule your language uses before reducing negative numbers.'
  },
  'math-recurrence': {
    key: 'A recurrence defines each term from earlier ones. **Unroll** it to guess a closed form, then **prove** the guess by induction.',
    terms: [['recurrence', 'a rule such as M(n) = 2M(n − 1) + 1'], ['closed form', 'a formula that computes a term directly, such as 2ⁿ − 1']],
    pitfall: 'Trusting a pattern after a few terms. A guess that fits 1, 3, 7, 15 still needs an inductive proof that it satisfies both the start value and the rule.'
  },
  'math-graphs': {
    key: 'A graph is vertices joined by edges. In an undirected graph the degrees add up to **twice** the number of edges (the handshake lemma). Breadth-first search finds fewest-edge distances.',
    terms: [['vertex', 'a node of the graph'], ['degree', 'the number of edges meeting a vertex'], ['adjacency list', 'each vertex mapped to its neighbours']],
    pitfall: 'Counting edges as the degree total. Each edge has two ends and is counted at both, so divide the degree total by 2.'
  },
  'math-topological-order': {
    key: 'A topological order lists tasks so that every edge u → v points forward. It exists **exactly when** the dependency graph has no directed cycle.',
    terms: [['partial order', 'a "comes before" relation that is irreflexive and transitive, with some pairs unordered'], ['directed cycle', 'a path of edges that returns to its start'], ['in-degree', 'how many prerequisites a task still waits on']],
    pitfall: 'Expecting a single correct order. Tasks with no rule between them can go either way, so there are often several valid orders, and none at all when there is a cycle.'
  },
  'math-binary-representation': {
    key: 'n bits hold 2ⁿ patterns, so fixed-width arithmetic is arithmetic **modulo 2ⁿ**. Two’s complement reads a pattern with leading bit 1 as its unsigned value minus 2ⁿ.',
    terms: [['bit', 'a binary digit, 0 or 1'], ['byte', '8 bits, holding 0 to 255 unsigned or −128 to 127 signed'], ['two’s complement', 'the signed reading in which −x is stored as the pattern of 2ⁿ − x'], ['overflow', 'a result outside the range, which keeps only its low n bits']],
    pitfall: 'Expecting the machine to stop or report an error at the top of the range. Fixed-width values wrap around silently, and Python hides this because its own integers never overflow.'
  },
  'math-bitwise': {
    key: 'Bitwise operators apply a truth table to **each bit position** on its own. A mask marks positions: `| mask` sets them, `& ~mask` clears them, `^ mask` flips them and `& mask` tests them. `<< k` and `>> k` multiply and divide by 2ᵏ.',
    terms: [['mask', 'a number chosen for where its 1s are'], ['flag', 'one bit that records a yes-or-no setting'], ['exclusive or', '^, which is 1 where two bits differ'], ['field', 'a run of neighbouring bits that holds a small number']],
    pitfall: 'Writing `x & mask == 0` in C. Python reads it as `(x & mask) == 0`, but in C `==` binds tighter than `&`, so it means `x & (mask == 0)`. Put the parentheses in yourself in both languages.'
  },
  'math-proof-contradiction': {
    key: 'To prove a statement by contradiction, **assume its negation** and derive something impossible. Valid steps cannot lead from a true assumption to a falsehood, so the negation was false. The smallest-counterexample form takes the least case where a claim fails and shows it cannot fail there.',
    terms: [['negation', 'the statement that is true exactly when the original is false'], ['contradiction', 'a statement together with its opposite, such as “p is even” and “p is odd”'], ['well-ordering principle', 'every non-empty set of positive whole numbers has a smallest member'], ['irrational', 'not equal to any fraction p/q of whole numbers']],
    pitfall: 'Writing the wrong negation. The negation of “every n has property P” is “**some** n lacks P”, not “no n has P”. A contradiction reached from the wrong assumption proves nothing about the original statement.'
  },
  'math-measurement-spread': {
    key: 'One timing is one draw from a spread. Summarise repeated runs with the **median** and the **interquartile range**, which one extreme run barely moves, and judge the size of a difference between two versions against their spreads. Whether a difference is real also depends on how many runs there are, which needs a test.',
    terms: [['median', 'the middle value of the sorted runs, or the average of the two middle values'], ['quartiles', 'Q1 and Q3, here the medians of the lower and upper halves of the sorted runs'], ['IQR', 'Q3 − Q1, the width of the middle half of the runs'], ['robust', 'barely changed by a few extreme values'], ['outlier fence', 'Q1 − 1.5 × IQR or Q3 + 1.5 × IQR; runs beyond it are flagged']],
    pitfall: 'Deleting the runs the rule flags and reporting what is left. A flag asks why a run was different; it does not say the run was wrong. Report how many runs were flagged, and keep them unless you find a cause that does not apply to real use.'
  },
  // Number Theory and Cryptography
  'nt-divisibility': {
    key: 'a ∣ b means b = k × a for some whole number k. It is a **statement**, not a number. A common divisor of a and b divides every combination a·x + b·y, and divisors pair up around √n.',
    terms: [['a ∣ b', 'a divides b: b is a whole-number multiple of a'], ['divisor pair', 'd and n / d, two divisors whose product is n'], ['math.isqrt(n)', 'the largest whole number whose square is at most n']],
    pitfall: 'Reading a ∣ b as the fraction a ÷ b. 3 ∣ 12 is true because 12 = 4 × 3; 12 ∣ 3 is false. The divisor goes on the left.'
  },
  'nt-gcd-euclid': {
    key: 'gcd(a, b) = gcd(b, a mod b), because both pairs have the same common divisors. Repeat until the second number is 0; the first is the gcd. Consecutive **Fibonacci numbers** are the slowest case.',
    terms: [['gcd(a, b)', 'the greatest common divisor of a and b'], ['coprime', 'having gcd 1'], ['simultaneous assignment', 'a, b = b, a % b, which works out the right side before changing either name']],
    pitfall: 'Writing the update as two lines, a = b and then b = a % b. The second line sees the new a, so b becomes 0 at once and the loop returns the wrong number.'
  },
  'nt-bezout': {
    key: 'Extended Euclid keeps rows (r, s, t) with r = a·s + b·t, and ends with **gcd(a, b) = a·s + b·t**. The combinations of a and b are exactly the multiples of their gcd, and lcm(a, b) = a·b / gcd(a, b).',
    terms: [['Bézout’s identity', 'gcd(a, b) = a·s + b·t for some whole numbers s and t'], ['Bézout coefficients', 'the s and t in that identity'], ['lcm(a, b)', 'the least common multiple of a and b']],
    pitfall: 'Reading the answer from the last row. That row has r = 0; the gcd and its coefficients are in the row just before it.'
  },
  'nt-primes': {
    key: 'A prime has exactly two positive divisors, so **1 is not prime**. Trial division up to √n decides primality. Euclid’s proof: the product of any list of primes, plus 1, has a prime factor missing from the list. The sieve crosses out multiples from p × p and stops once p × p > N.',
    terms: [['prime', 'a whole number p ≥ 2 whose only positive divisors are 1 and p'], ['composite', 'a whole number n ≥ 2 that is a product a × b of two smaller ones'], ['sieve of Eratosthenes', 'crossing out the multiples of each prime in turn, leaving only primes']],
    pitfall: 'Thinking Euclid’s product plus 1 must itself be prime. 2 × 3 × 5 × 7 × 11 × 13 + 1 = 30031 = 59 × 509: the proof only needs a prime factor that is not on the list.'
  },
  'nt-factorization': {
    key: '**Euclid’s lemma**: if a prime p divides a × b, it divides a or b. It makes the factorisation of every n ≥ 2 into primes **unique** apart from order. gcd takes the smaller exponent of each prime, lcm the larger.',
    terms: [['Euclid’s lemma', 'p prime and p ∣ a × b imply p ∣ a or p ∣ b'], ['unique factorisation', 'every n ≥ 2 is a product of primes in exactly one way, apart from order'], ['prime number theorem', 'about x / ln x primes are at most x']],
    pitfall: 'Forgetting the last prime in trial division. When the loop stops because d × d > n, any n left above 1 is a prime factor and must be added.'
  }
}
