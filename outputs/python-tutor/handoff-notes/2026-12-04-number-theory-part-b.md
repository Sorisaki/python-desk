# Number Theory and Cryptography: Part B, primes

- **Goal:** step 3 of [the number theory plan](../../../research/roadmap-plan/number-theory-crypto.md#build-order): primes, Euclid's proof that they never run out, Euclid's lemma and unique factorisation (owner's request to build the lessons, 2026-12-04).
- **In place:** blocks `nt-primes` ("Find primes and prove they never run out") and `nt-factorization` ("Factor a number into primes, uniquely") in [math-number-theory.mjs](../public/math-number-theory.mjs).
  - `nt-primes`: why 1 is not prime, trial division to √n, Euclid's proof (it cites the smallest-counterexample result from Discrete `math-proof-contradiction`), the 30031 = 59 × 509 checkpoint, and the sieve of Eratosthenes. Experiments: Euclid numbers up to 17, and odd numbers that are not prime.
  - `nt-factorization`: existence, Euclid's lemma from the Part A Bézout lemma, uniqueness, and trial-division factoring. Experiments: deleting the leftover step, and Euclid's lemma failing for 6.
- **Book:** chapters `nt-primes` (parts `trial-division`, `never-run-out`, `sieve`) and `nt-factorization` (parts `euclid-lemma`, `unique-factorisation`, `exponents`, `density`). They are appended after the supplement `nt-linear-equations`, which stays next to its Bézout chapter. Optional practice: `math-book-nt-primes-up-to` and `math-book-nt-factor`.
- **Figures:** `sieve` (1 to 100, slider "Primes used" 0–4) and `factorTree` (360, slider "First split" 1–11, one value for each split into two factors). The models `sieveState`, `splitPairs`, `factorTree` and `treeLeaves` are exported and tested.
- **Also:** lesson notes, guides `python-mark-list` and `python-divide-out`, and readings.
- **Sources:**
  - HPS (2008) §1.4.
  - MIT 6.042J §9.3–9.4.
  - Shoup ch. 5 for the prime number theorem.
  - Zazkis & Liljedahl (2004) for the margin on how learners reason about primes.
  - Prose is our own. Section numbers come from published contents, not the owner's local copies.
- **Counts:** Practice bank +2 (roadmap-locate 372), book example runs 60.
- **Resume with:** step 4, Part C (`nt-residues`, `nt-inverse`, `nt-crt`).
