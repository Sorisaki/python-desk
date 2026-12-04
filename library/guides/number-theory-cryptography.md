# Number Theory & Mathematical Cryptography Grounding Guide

- **Domains:** `pure-math`, `cryptography`
- **Course links:** `math`, `python`
- **Strand plan:** [number-theory-crypto.md](../../research/roadmap-plan/number-theory-crypto.md)
- **Updated:** `2026-12-04`

## Scope & audience

Governs the planned **Number Theory and Cryptography** strand (`math-number-theory`), spanning divisibility, Euclidean and extended Euclidean algorithms, primes and unique factorisation, modular arithmetic in `Z/mZ`, multiplicative inverses, Chinese Remainder Theorem, binary exponentiation, Fermat/Euler theorems, Miller–Rabin primality testing, Diffie–Hellman key agreement, textbook vs. padded RSA, and constructive small-parameter attacks.

Target audience assumes prior Python Desk discrete foundations (`math-modular`, `math-loop-invariant`, `math-induction`, `math-recurrence`, `math-binary-representation`, `math-bitwise`, `math-product-rule`) without recursion or abstract ring-theory prerequisites.

## Catalog sources

| Catalog ID | Role in this strand | Access / redistribution | Focus sections |
| --- | --- | --- | --- |
| `shoup-ntb-2e` | Computational NT proofs, Euclid complexity, RSA & primality bounds | `open` / `quote-verbatim` | Ch. 1–4, Ch. 10–11 |
| `stein-ent` | Undergraduate NT progression, Python/Sage computations, CRT, primality | `open` / `read-only` | Ch. 1–3 |
| `rosulek-joy-of-crypto` | Security definitions, Kerckhoffs, CPA/oracle & reduction intuition | `open` / `remixable` | Ch. 0–2, Ch. 13 |
| `boneh-shoup-applied-crypto` | Applied DH/RSA attacks, padding (OAEP/PSS), timing & deployment caveats | `open` / `read-only` | Ch. 10–13 |
| `mit-18.781` | Classical number theory lecture structure & problem style | `open` / `remixable` | Lecture notes & PSets |
| `mit-6.042j` | Discrete proofs (well-ordering, contradiction, gcd, RSA) | `open` / `remixable` | Ch. 2, Ch. 9 |
| `book-of-proof` | Proof by contradiction & smallest-counterexample calibration | `open` / `quote-verbatim` | Ch. 6 (`math-proof-contradiction`) |
| `crisman-ntic` | Interactive numerical experiments, congruence, RSA, cycling attack | `personal-free` / `quote-verbatim` | Ch. 2, 4–6, 9–12 |
| `hoffstein-pipher-silverman-1e` | Concrete NT/crypto pacing: Euclid, fast power, CRT, RSA, MITM/oracle/common-modulus, Pollard `p - 1` | `restricted` / `read-only` | Sec. 1.2–1.5, 2.2–2.9, 3.1–3.6 |
| `hoffstein-pipher-silverman-2e` | Updated 2nd-edition monograph coverage (reference) | `restricted` / `read-only` | Bibliographic check |
| `silverman-friendly-nt-4e` | Explore-conjecture-prove learner tone and successive squaring examples | `restricted` / `read-only` | Ch. 1–18 (wishlist) |
| `katz-lindell-3e` | Formal modern cryptography security games & padding standards | `restricted` / `read-only` | Ch. 1–13 (wishlist) |
| `paar-pelzl-guneysu-2e` | Practical RSA/DH engineering and implementation pitfalls | `restricted` / `read-only` | Public-key chapters (wishlist) |
| `menezes-hac` | Algorithmic handbook formulas & parameter bounds | `personal-free` / `read-only` | Ch. 2, Ch. 4, Ch. 8 |
| `rsa-1977-memo` | Original RSA construction & historical context | `open` / `read-only` | Primary memo |
| `diffie-hellman-1976` | Original public-key & key-agreement paper | `open` / `read-only` | Primary paper |
| `boneh-1999-rsa-attacks` | Survey of RSA structural and implementation attacks | `open` / `read-only` | Common modulus, small `d`, padding |
| `heninger-2012-ps-and-qs` | Real-world shared-prime RSA failures (batch GCD lesson motivation) | `open` / `read-only` | Empirical weak-key survey |
| `nist-sp-800-57pt1r5` | Modern minimum key sizes (RSA >= 2048 bits) | `open` / `remixable` | Sec. 5.6 comparative strengths |
| `nist-ir-8547` | Post-quantum migration context for classical RSA/DH | `open` / `remixable` | Transition timelines |
| `rfc-8017` | PKCS #1 v2.2: RSASSA-PSS & RSAES-OAEP vs. legacy v1.5 | `open` / `remixable` | Sec. 4, Sec. 7–8 |
| `zazkis-campbell-1996-divisibility` | Divisibility misconceptions (product recomputation vs. factor structure) | `restricted` / `read-only` | Study findings (wishlist) |
| `zazkis-liljedahl-2004-primes` | Prime-vs-odd confusion and multiplicative structure representations | `open` / `read-only` | Preservice teacher study |
| `sinclair-2003-number-worlds` | Visual exploration of multiplicative structure in elementary NT | `open` / `read-only` | Visual representation cues |
| `luo-2024-demystifying-rsa` | Novice-calibrated step-by-step RSA pedagogy | `open` / `quote-verbatim` | Teaching sequence |
| `tao-2014-rsavisual` | Interactive RSA visualisation design choices | `open` / `read-only` | Visual cipher walkthrough |

## Canonical notation & conventions

- **Divisibility:** Write $a \mid b$ strictly for integer division with remainder $0$ ($\exists k \in \mathbb{Z},\ b = k a$). Never conflate $a \mid b$ with $a / b$ or $a \div b$. Remember $a \mid 0$ holds for every nonzero integer $a$, while $0 \mid 0$ follows the convention $0 = k \cdot 0$ cleanly avoided in elementary exercises by taking positive moduli $m \ge 2$.
- **Remainder vs. congruence:** Python's `%` returns a canonical representative in $\{0, 1, \dots, m - 1\}$ whenever $m > 0$ (even for negative dividends: `(-1) % 5 == 4`). Reserve $a \bmod m$ for the canonical remainder operator (or explicitly note equivalence classes) and $a \equiv b \pmod m$ for the equivalence relation $m \mid (a - b)$.
- **Quotient ring and units (scoped meaning of "order", "field", "oracle"):**
  - Denote the residue ring as $\mathbb{Z}/m\mathbb{Z}$ and its multiplicative unit group $\{a \in \mathbb{Z}/m\mathbb{Z} : \gcd(a, m) = 1\}$ as $(\mathbb{Z}/m\mathbb{Z})^\times$, of size $\varphi(m)$.
  - **Field (`\mathbb{F}_p`):** Here a prime-modulus residue field has $p$ prime so every nonzero element has a multiplicative inverse; do not confuse with an electromagnetic/gravitational vector field in `physics`.
  - **Order ($\operatorname{ord}_m(a)$):** The smallest integer $k \ge 1$ such that $a^k \equiv 1 \pmod m$ when $\gcd(a, m) = 1$ (versus group size $|\mathbb{Z}/m\mathbb{Z}| = m$, asymptotic $O(\cdot)$, or sorting order).
  - **Oracle:** In cryptographic attack lessons (for example, multiplicative/decryption oracle), an interactive query interface to a black-box function, not a database product.
- **Python 3.14 built-ins vs. pedagogical implementations:**
  - Use integer floor division `//` and remainder `%`, never `/` float division (which loses precision above $2^{53}$).
  - Use `math.isqrt(n)` for exact integer $\lfloor \sqrt{n} \rfloor$ in trial division and divisor-pair bounds.
  - Show iterative Euclid (`while b: a, b = b, a % b`) and extended Euclid (`old_r, r`, `old_s, s`, `old_t, t`), then cross-check against `math.gcd(a, b)`, `math.lcm(a, b)`, `pow(a, e, m)`, and `pow(a, -1, m)` (which raises `ValueError` when $\gcd(a, m) \neq 1$).
  - Warn learners that `pow(a, e) % m` materialises huge intermediates and differs drastically in cost from `pow(a, e, m)`.
  - Note clearly when cross-referencing SageMath-based texts (`crisman-ntic`) that Sage writes `^` for exponentiation whereas Python uses `**` (`^` in Python is bitwise XOR).

## Core theorems, hypotheses & edge cases

1. **Division algorithm & Bézout's identity:** For integers $a, b$ not both zero, $\gcd(a, b)$ is the smallest positive integer expressible as $a s + b t$ with $s, t \in \mathbb{Z}$. Coefficients $(s, t)$ are **not unique** and **need not be positive**.
2. **Euclid's lemma (requires Bézout):** If $p$ is prime (or more generally $\gcd(p, a) = 1$) and $p \mid ab$, then $p \mid a$ or $p \mid b$. Without coprimality this fails immediately (e.g., $6 \mid 4 \cdot 3$ yet $6 \nmid 4$ and $6 \nmid 3$).
3. **Primes vs. $1$:** $1$ is a unit, neither prime nor composite. In Euclid's infinitude proof, given a finite prime list $p_1, \dots, p_k$, $N = p_1 \cdots p_k + 1$ need **not** itself be prime — only any prime factor $q \mid N$ is missing from the list (canonical counterexample: $2 \cdot 3 \cdot 5 \cdot 7 \cdot 11 \cdot 13 + 1 = 30031 = 59 \times 509$).
4. **Chinese Remainder Theorem (CRT):** A system $x \equiv r_i \pmod{m_i}$ has a unique solution modulo $M = \prod m_i$ when moduli are **pairwise coprime**. If $\gcd(m_i, m_j) > 1$, solutions exist only when $r_i \equiv r_j \pmod{\gcd(m_i, m_j)}$ (counterexample: $x \equiv 1 \pmod 2, x \equiv 2 \pmod 4$ is inconsistent).
5. **Fermat's Little Theorem vs. Euler's Theorem:**
   - Fermat: $a^{p-1} \equiv 1 \pmod p$ holds **only if** $p$ is prime and $p \nmid a$ ($a^p \equiv a \pmod p$ holds for all $a$).
   - Euler: $a^{\varphi(m)} \equiv 1 \pmod m$ holds **only if** $\gcd(a, m) = 1$. If $n = pq$ with distinct primes $p \neq q$, $\varphi(pq) = (p - 1)(q - 1)$, whereas for $n = p^2$, $\varphi(p^2) = p(p - 1)$ (critical when explaining why repeated primes break $\varphi$ counting).
6. **Carmichael numbers & Miller–Rabin:**
   - $561 = 3 \times 11 \times 17$ is the smallest Carmichael number: composite, yet $a^{560} \equiv 1 \pmod{561}$ for every base $a$ coprime to $561$. Fermat's test therefore cannot be patched just by testing more coprime bases.
   - Miller–Rabin requires $n > 2$ odd; when $n$ is an odd composite, at most $1/4$ of bases in $\{1, \dots, n-1\}$ are strong liars (at least $3/4$ expose compositeness). Passing $k$ rounds gives statistical confidence, not deductive proof, unless using verified deterministic base sets for bounded ranges (e.g., all $n < 3.317 \times 10^{24}$ via the first 13 primes).
7. **RSA & Diffie–Hellman cryptographic hypotheses and limits:**
   - Every Part E lesson carries the non-negotiable pedagogical disclaimer: small-key toy RSA/DH runs in lessons strictly to demonstrate algebra and attacks, **never** to protect real data.
   - Textbook RSA ($c = m^e \bmod n$) is deterministic and multiplicatively homomorphic ($E(m_1) E(m_2) \equiv E(m_1 m_2) \pmod n$), enabling chosen-ciphertext blinding / oracle attacks and failing when $m^e < n$ ($e$-th root attack), when moduli share a factor (batch GCD), or when two users share $n$ with coprime $e_1, e_2$ (common-modulus Bézout attack). Real deployments require $\ge 2048$-bit keys (`nist-sp-800-57pt1r5`), randomised padding (OAEP/PSS per `rfc-8017`), constant-time modular arithmetic, and post-quantum transition awareness (`nist-ir-8547`).

## Misconceptions & exercise calibration

- **Divisibility from factored form (`zazkis-campbell-1996-divisibility`):** Learners often multiply out products unnecessarily or assume a number is divisible only by explicit factors visible in an unsimplified expression. Design checkpoints asking divisibility questions on factored integers without allowing big multiplication.
- **Primality & parity (`zazkis-liljedahl-2004-primes`):** Learners conflate oddness with primality or confuse $1$ being prime. Use explicit odd composites ($9, 15, 21, 561$) and even prime ($2$) discriminators.
- **Modular division as ordinary fractions:** Learners try to compute $a / b \bmod m$ using float division or attempt to invert non-units such as $13 \bmod 26$. Require testing $\gcd(b, m) = 1$ first.
- **Worst-case Euclid (`nt-gcd-euclid`):** Consecutive Fibonacci numbers $(F_{k+1}, F_k)$, not sheer bit magnitude with unbalanced steps, maximise step count.

## Hosted vs. local authoring checklist

- **Hosted-safe checks:** Verify all mathematical formulas, Python 3.14 snippets (`pow(a, e, m)`, `pow(a, -1, m)`, `math.gcd`, `math.isqrt`), and counterfactual examples directly in Python; cite exact resource IDs and limits from [catalog.mjs](../catalog.mjs) without fabricating page/section numbers.
- **Local-vault verification:** On machines with local copies, run `node library/tools/index-toc.mjs --domain pure-math,cryptography` then inspect specific sections via `node library/tools/extract-section.mjs --id <id> --section "<topic>"` or `--pages <start-end>`. When consulting restricted (`hoffstein-pipher-silverman-1e`) or `NoDerivatives` (`crisman-ntic`, `shoup-ntb-2e`, `luo-2024-demystifying-rsa`) sources, lock hypotheses/counterexamples and author strictly original explanations and exercises.
