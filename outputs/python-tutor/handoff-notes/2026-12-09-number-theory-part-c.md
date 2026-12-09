# Number Theory and Cryptography: Part C, arithmetic modulo m

- **Goal:** step 4 of [the number theory plan](../../../research/roadmap-plan/number-theory-crypto.md#build-order). It teaches ℤ/mℤ and the shift cipher, inverses and the affine cipher, and the Chinese Remainder Theorem (owner's request to build the lessons, 2026-12-04).
- **Blocks** in [math-number-theory.mjs](../public/math-number-theory.mjs). Each follows the post-#101 block shape: subgoals, two experiments, a checkpoint with feedback on every wrong choice, and a reflection.
  - `nt-residues` ("Calculate modulo m and break a shift cipher"): builds on Discrete `math-modular`. Covers the shift cipher as addition in ℤ/26ℤ and why two shifts make one shift.
  - `nt-inverse` ("Divide modulo m with an inverse"): an inverse exists exactly when gcd = 1, `pow(a, -1, m)` and its `ValueError`, zero divisors, solving a·x ≡ b, and the affine cipher's 312 keys.
  - `nt-crt` ("Rebuild a number from its remainders"): Sunzi's puzzle, uniqueness from unique factorisation, existence from inverses, and the shared-factor failure.
- **Book:** chapters `nt-residues` (`residue-system`, `shift-cipher`, `frequency`), `nt-inverse` (`units`, `linear-congruence`, `affine`) and `nt-crt` (`construct`, `shared-factors`, `split-work`). Optional practice: `math-book-nt-crack-shift`, `math-book-nt-inverse` and `math-book-nt-crt`.
- **Figures:** `shiftWheel` (slider "Key k"), `unitsTable` (slider "Modulus m", 2–16) and `crtGrid` (choice "Moduli" with 3 and 5, 4 and 6, 5 and 7; slider "x"). The models `shiftText`, `unitsMod`, `crtPairs` and `crtCells` are exported and tested.
- **Also:** lesson notes with `contrast` and `sources` (the post-#101 note shape), guides `python-letter-numbers`, `python-value-error` and `python-zip-total`, and readings. The notation follows [the number theory grounding guide](../../../library/guides/number-theory-cryptography.md): ℤ/mℤ, a mod m for the remainder, and a ≡ b (mod m) for the relation.
- **Sources:**
  - HPS (2008) §1.1, §1.3 and §2.8.
  - Shoup ch. 2.
  - Crisman NTIC: linear congruences and CRT.
  - Prose is our own. The section numbers are from published contents, and this was written in a hosted session, so they need checking against the local copies.
- **Counts:** Practice bank +3 (roadmap-locate 375), book example runs 69, and the all-course block count 165 in both `pedagogical-overhaul` and `study-figures`.
- **Resume with:** step 5, Part D (`nt-fast-power`, `nt-fermat-euler`, `nt-primality`). Part D can cite φ(m), introduced in the `units` part of the inverse chapter, and the CRT split in `split-work`.
