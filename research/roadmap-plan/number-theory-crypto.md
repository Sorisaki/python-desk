# Number Theory, building to basic cryptography

Status: **plan, 2026-12-04** (issue #92). This page plans the course and names its sources. It builds no lessons. Build it in the staged PRs listed under [Build order](#build-order), after the lessons another thread is writing now have merged.

## What the course is for

A learner who finishes it can explain, run and break the two public-key ideas that started modern cryptography: Diffie–Hellman key agreement and RSA. They get there from divisibility, through gcd, modular arithmetic, primes and powers. Every idea runs as Python in the lesson, so a claim such as "Euclid's algorithm takes few steps" or "this key falls to trial division" is something the learner checks, not something they are told.

The course says plainly what it is not. Each Part E block and the strand introduction carry this note, worded once and reused:

> This course shows how the mathematics behind cryptography works. Its keys are small enough that you can see every step and break them. Real systems use far larger keys, padding schemes, carefully generated randomness, code that does not leak timing, and libraries reviewed by specialists. Never use code from this course to protect real data.

The final block then lists what real systems add, citing standards rather than opinion (see [Honest limits](#honest-limits-what-the-course-must-say)).

## Where it lives in the app

**Recommendation: a fourth Maths strand, `math-number-theory`, titled "Number Theory and Cryptography".** It follows the Discrete strand's pattern: `mathBlock(...)` lessons, a companion book chapter per block, a figure on every block, and Practice tasks graded in Pyodide. This reuses the Maths quality bar (prose, example with observed output, checkpoint that explains each wrong option, predict prompt, trace table, reflection, note, figure, reading, Practice) and every authoring check that already holds Maths to it. A separate track, as C has, would need its own route, bar and tests for no teaching gain, because the runtime is the same Python.

This is the owner's call. The alternative is a separate track like C, which would give it its own star on the roadmap.

## Prerequisites

### Already taught

| The course needs | Live block that teaches it |
| --- | --- |
| Remainders, `//` and `%`, congruence, reducing early, `pow(a, n, m)` | `math-modular` (Discrete). Its book chapter already warns that a factor can be cancelled only when it shares no factor with the modulus, which is the doorway to inverses. |
| A loop invariant, stated and checked each pass | `math-loop-invariant`. Euclid's invariant gcd(a, b) = gcd(b, a mod b) is taught the same way. |
| Proof by induction | `math-induction` |
| A recurrence and its closed form | `math-recurrence`. Lamé's bound uses the Fibonacci recurrence. |
| Binary place value, bit length | `math-binary-representation`. Square-and-multiply reads the exponent's bits. |
| `n & 1`, `n >> 1` | `math-bitwise` |
| Counting with the product rule | `math-product-rule`. Key-space sizes, and the Miller–Rabin bound stated as a fraction of bases. |
| How halving work grows (about log₂ n) | `py-search-half`, `py-search-cost`, and the Discrete book's growth chapter |
| Functions that return values, loops, lists, dictionaries | `functions-return`, `loops-range`, `loops-total`, `lists-build`, `text-dict`, `text-count` (frequency counts for breaking a shift cipher) |
| A `while` loop whose condition is retested each pass | Introduced in `py-search-half` |

### Gaps, and where each is filled

| Gap | Fill it with | Why there |
| --- | --- | --- |
| Proof by contradiction and the smallest-counterexample (well-ordering) argument | New Discrete block **`math-proof-contradiction`**, built before Part B | It is a general proof method that later Discrete and Linear lessons will also need. The infinitude of primes, the irrationality of √2 and the existence of a prime factor all use it. The library already holds the right sources: *Book of Proof* ch. 6 and MIT 6.042J. |
| Simultaneous assignment `a, b = b, a % b` | Taught in place in `nt-gcd-euclid` | It is a one-line idea, and Euclid is the first place it matters. The lesson contrasts it with two separate assignments that lose a value, linking `swap-without-losing-a-value`. |
| `ord`, `chr`, `str.encode`, `int.from_bytes`, `int.to_bytes` | Taught in place: `ord`/`chr` in `nt-residues` (shift cipher), bytes ↔ integers in `nt-rsa-build` | Each is needed exactly once, by the block that uses it |
| A cipher must be one-to-one so it can be undone | Taught in place in `nt-residues` and `nt-inverse`, linking `math-inverse-undo` (Linear) | The course's idea of "undo" is an inverse modulo m, which is its own lesson |
| Probability of repeated independent trials | Not needed as a topic. The Miller–Rabin bound is stated as "at most a quarter of bases fool the test", so k rounds is a product-rule count, and its proof is cited, not taught | Keeps the course inside what Discrete teaches |
| Recursion | Not needed. Extended Euclid is taught iteratively with a trace table; a recursive version appears only as an aside | Python has no recursion block yet |

Add the course to `public/roadmap-prerequisites.mjs` when its first block is built, with these needs and `math-proof-contradiction` in `plannedBlocks`, so `node tools/prerequisite-coverage.mjs` holds the order.

## The course

Fifteen blocks in five parts, plus the Discrete gap block. Each row names the misconception its checkpoint targets and an interactive figure. IDs are proposals until each block's PR.

### Part A: Divisibility and the greatest common divisor

| Block | Teaches | Runnable core | Checkpoint targets | Figure |
| --- | --- | --- | --- | --- |
| `nt-divisibility` | a ∣ b means b = k·a; every number divides 0; if d divides a and b it divides every ax + by; divisors come in pairs around √n | List divisors by pairs up to `math.isqrt(n)`; test `b % a == 0` | Reading a ∣ b as a ÷ b; computing a product to test divisibility when its factorisation already answers (Zazkis & Campbell 1996) | Divisor pairs as rectangles of area n |
| `nt-gcd-euclid` | gcd; Euclid's algorithm; the invariant gcd(a, b) = gcd(b, a mod b) and why it ends; Lamé's bound: consecutive Fibonacci numbers are the worst case | `while b: a, b = b, a % b`, checked against `math.gcd`; count steps for 89, 55 (9 steps) and for large random pairs | Assuming more steps for larger numbers rather than for Fibonacci-like pairs; losing a value with two separate assignments | Euclid as cutting squares off a rectangle |
| `nt-bezout` | Extended Euclid; Bézout's identity as + bt = gcd(a, b); lcm from gcd | Iterative extended Euclid with a q, r, s, t trace table; assert `a*s + b*t == g` | Believing s and t are unique or must be positive | The trace table filling row by row, with the identity checked on each row |

### Part B: Primes

Requires `math-proof-contradiction`.

| Block | Teaches | Runnable core | Checkpoint targets | Figure |
| --- | --- | --- | --- | --- |
| `nt-primes` | Primes and composites (1 is neither); trial division to √n and why √n is enough; Euclid's proof that primes never run out; the sieve of Eratosthenes | Sieve to 100; time trial division as n grows | Thinking 2·3·5·7·11·13 + 1 must be prime. It is 30031 = 59 × 509: the proof needs only a new prime factor. Equating prime with odd (Zazkis & Liljedahl 2004) | Sieve grid crossing out multiples |
| `nt-factorization` | Euclid's lemma (via Bézout); unique factorisation; gcd and lcm from exponents; primes thin out like n / ln n, yet a random 1024-bit number is prime about once in 710 tries | Factor by trial division; count primes below 10ᵏ and compare with 10ᵏ / ln 10ᵏ | Assuming a factorisation could differ in another order of search | Factor tree that always ends at the same multiset |

### Part C: Arithmetic modulo m

| Block | Teaches | Runnable core | Checkpoint targets | Figure |
| --- | --- | --- | --- | --- |
| `nt-residues` | ℤ/mℤ as a number system; addition and multiplication tables; the shift (Caesar) cipher as adding k mod 26; `ord` and `chr`; breaking it by trying all 26 keys and by letter frequency | Encrypt, decrypt, brute-force and frequency-rank a shift cipher | Thinking more keys means more security when the key space is 26 | Clock wheel of residues; letter-frequency bars |
| `nt-inverse` | a has an inverse mod m exactly when gcd(a, m) = 1; finding it with extended Euclid; `pow(a, -1, m)` and its `ValueError`; zero divisors; solving ax ≡ b; the affine cipher and its 12 × 26 = 312 keys | Build the inverse table mod 26; encrypt and break an affine cipher | Dividing by a mod m as an ordinary fraction; trying to invert 13 mod 26 | Multiplication table mod m with units highlighted |
| `nt-crt` | The Chinese Remainder Theorem, constructed with inverses; one number from its remainders | Solve x ≡ 2 (mod 3), x ≡ 3 (mod 5), x ≡ 2 (mod 7) | Assuming CRT works for moduli that share a factor | Grid of (x mod 3, x mod 5) showing each pair hit once |

### Part D: Powers

| Block | Teaches | Runnable core | Checkpoint targets | Figure |
| --- | --- | --- | --- | --- |
| `nt-fast-power` | Square-and-multiply, reading the exponent's bits; about 2 log₂ n multiplications against n; why reducing each step keeps numbers small | Hand-written `power_mod` equal to `pow(a, n, m)`, with a multiplication count | Thinking a ** n % m and pow(a, n, m) cost the same | Exponent bits driving square and multiply steps |
| `nt-fermat-euler` | The order of a; powers repeat in cycles; Fermat's little theorem, proved by multiplying all units; Euler's φ and theorem; φ(pq) = (p − 1)(q − 1) | Print power cycles mod 7 and mod 10; compute φ by counting and by formula | Applying aᵖ⁻¹ ≡ 1 when p divides a, or when the modulus is not prime | Power cycle on a residue wheel (reuse the modular step figure kit) |
| `nt-primality` | The Fermat test; Carmichael numbers (561 = 3 × 11 × 17 passes for every coprime base); Miller–Rabin as the repair, its bound stated and cited; making a large probable prime | Fermat test on 561; a deterministic Miller–Rabin for n < 3.3 × 10²⁴ with fixed bases | Treating "passed the test" as proof of primality | Bases that witness or fool, coloured |

### Part E: Public-key cryptography

Each block opens with the course note above.

| Block | Teaches | Runnable core | Checkpoint targets | Figure |
| --- | --- | --- | --- | --- |
| `nt-diffie-hellman` | Generators mod p; the discrete logarithm as the slow direction; Diffie–Hellman with toy p; what the eavesdropper sees; breaking small p by search and by baby-step giant-step (√p work); why p − 1 needs a large prime factor (Pohlig–Hellman, stated); an active attacker in the middle defeats unauthenticated DH | Alice, Bob and Eve in code; time the log search as p grows | Thinking DH also proves who is on the other end | Powers of g scattering across residues |
| `nt-rsa-build` | Key generation (p, q, n, φ, e, d = e⁻¹ mod φ); encrypting and decrypting; why it works (Euler, with CRT for the m sharing a factor case); bytes to an integer below n; signing as the reverse direction | The classic p = 61, q = 53, e = 17 key: n = 3233, d = 2753, and 65 decrypts to 65 | Thinking φ(n) can be found from n without factoring it; encoding a message that is not smaller than n | The round trip m → c → m on a residue wheel |
| `nt-rsa-break` | Breaking textbook RSA: factor a small n; Fermat factoring when p and q are close; shared primes across keys found with one gcd (the 2012 survey of real devices); guessing small or predictable messages because textbook RSA is deterministic; φ(n) gives away p and q (p + q = n − φ(n) + 1, then a quadratic); one message sent under two exponents of the same modulus, undone with Bézout; re-encrypting until the message reappears when e has small order mod φ(n); cube roots when m³ < n; Håstad's broadcast attack with CRT; multiplying ciphertexts (malleability) | Each attack against a toy key the learner built | Believing a big modulus alone makes textbook RSA safe | Attack map: what each attack needs and what it recovers |

**Strand project:** build a key pair, exchange messages with a scripted partner, then break three weak keys planted in a list (close primes, a shared prime, an unpadded small message).

## Teaching approach

- **Structure before computation.** Zazkis & Campbell (1996) and Zazkis & Liljedahl (2004) found that learners, including future teachers, test divisibility and primality by computing instead of reading a factorisation. Checkpoints in Parts A and B reward the structural answer: "Is 3² · 5 · 7 divisible by 15?" without multiplying.
- **Explore, then prove.** Sinclair, Zazkis & Liljedahl (2003) report that a visual, experimental environment gave learners access to divisibility and primes. Each block runs a small experiment first (counting steps, listing cycles, timing a search), then states and proves what the experiment showed.
- **Build, then break.** Parts C and E pair every cipher with an attack the learner runs. Breaking a toy key shows why real parameters are large, which is a claim the learner can test rather than accept.
- **A worked toy example end to end.** Luo et al. (2024) and the RSAvisual evaluation (Tao et al. 2014) both teach RSA through one small worked example traced step by step. Both are small classroom studies, so treat them as design precedent, not strong evidence.
- **Graded tasks stay deterministic.** Practice uses fixed primes and seeded generators, never `secrets`, so grading is repeatable. `secrets.randbits` appears only in demonstrations of how real keys are made.

## Honest limits the course must say

The last part of `nt-rsa-break` lists what a real system adds, each with its source:

| Claim | Source |
| --- | --- |
| RSA needs randomised padding (OAEP for encryption, PSS for signatures). Textbook RSA is not secure. | RFC 8017 (PKCS #1 v2.2); Boneh 1999 |
| A 2048-bit RSA modulus gives about 112 bits of security, and 3072 bits about 128. Confirm against Table 2 in §5.6.1.1 before quoting. | NIST SP 800-57 Part 1 Rev. 5 (2020) |
| RSA and finite-field and elliptic-curve Diffie–Hellman are being replaced by post-quantum standards. NIST plans to deprecate the 112-bit versions after 2030 and disallow them after 2035. Confirm the exact table rows before quoting. | NIST IR 8547 (October 2026) |
| Real keys need a cryptographic random source. Python's `random` is not one; `secrets` is. | Python 3.14 docs (`secrets`, `random`), already in the library |
| Weak randomness produced real shared-prime keys on the internet. | Heninger et al. 2012 |
| Use a vetted library, never your own implementation. | Boneh & Shoup, ch. on RSA; Rosulek ch. 13 |

## Sources

Records are in [`library/catalog.mjs`](../../library/catalog.mjs) under the `number-theory` and `cryptography` topics. Local copies restore with `node library/tools/sync-library.mjs --id <id>`. Nothing under `library/sources/` is committed. Licences were read from the document or the publisher's page on 2026-12-04.

| Use it for | Record | Terms |
| --- | --- | --- |
| Main reference at the strand's level, with attacks: Parts C to E | `hoffstein-pipher-silverman-1e` (owner's copy, 2026-12-04) | All rights reserved; read and cite section and page only. `INDEX.md` maps each section to a block |
| Main computational text: Euclid, inverses, CRT, fast powers, primality, discrete log, RSA | `shoup-ntb-2e` | Free electronic copy; listed as CC BY-NC-ND. Quote, do not adapt |
| Number theory with cryptography as the goal; closest in level to this course | `stein-ent` | Free PDF by Springer's permission; no open licence. Read and cite |
| Interactive number theory with runnable Sage cells, including RSA and DH chapters | `crisman-ntic` (owner's print, 2026-12-04) | CC BY-ND 4.0. Quote verbatim. `INDEX.md` maps each section to a block |
| Cryptography for undergraduates with a "build and break" voice; RSA, CRT and DH chapters | `rosulek-joy-of-crypto` | 2021 draft PDF under CC BY-NC-SA 4.0 (adaptable); the newer MIT Press web edition is CC BY-NC-ND |
| Authority on security claims and what real systems add | `boneh-shoup-applied-crypto` | Free download v0.6; no licence stated. Read and cite |
| A full university number theory course with lecture notes (RSA and primality in lecture 6) | `mit-18.781` | CC BY-NC-SA 4.0 |
| Primary sources | `rsa-1977-memo`, `diffie-hellman-1976`, `boneh-1999-rsa-attacks`, `heninger-2012-ps-and-qs` | Author or institutional copies; read and cite |
| Standards behind the honest limits | `nist-sp-800-57pt1r5`, `nist-ir-8547`, `rfc-8017` | NIST works are not subject to US copyright; RFC under IETF Trust terms |
| Pedagogy evidence | `zazkis-liljedahl-2004-primes`, `sinclair-2003-number-worlds`, `luo-2024-demystifying-rsa`, `tao-2014-rsavisual` | Repository or author copies; read and cite. Luo et al. is CC BY-NC-ND 4.0 |
| Already held and relevant | `levin-discrete-math` (number theory section), `mit-6.042j` (number theory chapter with RSA), `book-of-proof` (contradiction, ch. 6), `python-3.14-docs` (`pow`, `math`, `secrets`) | As recorded |

Not added: the *Handbook of Applied Cryptography* allows only a single personal copy per chapter, so it is a reference link only; MIT 6.875 (2005) on OCW holds problem sets without lecture notes; Judson's *Abstract Algebra* covers the same RSA material more briefly than the texts above.

Paid books worth buying for this course are in [OWNER-WISHLIST.md](../../library/OWNER-WISHLIST.md#number-theory-and-cryptography).

## Build order

One part per PR, each with its own handoff note, after the content thread's open lesson PRs merge.

| Step | What | Depends on |
| --- | --- | --- |
| 1 ✓ | Register the strand: route, strand shell, `roadmap-prerequisites` entry, the course note; Part A (3 blocks) | `math-modular`, `math-loop-invariant` |
| 2 ✓ | Discrete `math-proof-contradiction` | `math-induction` |
| 3 ✓ | Part B (2 blocks) | Steps 1 and 2 |
| 4 ✓ | Part C (3 blocks) | Part A |
| 5 ✓ | Part D (3 blocks) | Part C, `math-binary-representation` |
| 6 | Part E (3 blocks) and the strand project | Part D |

Step 1 shipped on 2026-12-04 as the `number-theory` Maths strand; see the [handoff note](../../outputs/python-tutor/handoff-notes/2026-12-04-number-theory-part-a.md), which also records why the course is not listed in `roadmap-prerequisites.mjs`. Step 2 shipped the same day as Discrete block 14; see [its handoff note](../../outputs/python-tutor/handoff-notes/2026-12-04-proof-contradiction.md). Step 3 shipped Part B the same day; see [its handoff note](../../outputs/python-tutor/handoff-notes/2026-12-04-number-theory-part-b.md). Step 4 shipped Part C on 2026-12-09; see [its handoff note](../../outputs/python-tutor/handoff-notes/2026-12-09-number-theory-part-c.md). Step 5 shipped Part D on 2026-12-09; see [its handoff note](../../outputs/python-tutor/handoff-notes/2026-12-09-number-theory-part-d.md).

Codex routing: lesson writing and teaching decisions stay with Claude (see [routing](../../COLLABORATION.md#routing-work-between-claude-codex-and-antigravity)). Once step 1 sets the pattern, the figures for later parts and the independent test models in `tests/math-book.test.mjs` are good Codex work on the owner's PC: each has an existing pattern to copy and a test that checks it.
