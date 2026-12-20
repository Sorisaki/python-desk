# Library grounding guides

Grounding guides distill compact, domain-scoped synthesis from the scholarly library so both hosted agents (GitHub `main` only) and local agents (with a local vault) author accurate, non-derivative lessons without re-scanning entire textbooks on every task.

## Contract and public-repo rules

- **Original synthesis only:** state notation conventions, theorem hypotheses, counterexamples, exercise structure, and known learner misconceptions in Python Desk's own words.
- **No copied passages or local paths:** never paste excerpts from restricted, personal-free, or NoDerivatives sources, and never mention local PDF filenames, machine directories, or personal home paths.
- **Citable catalog IDs:** list source records under a `## Catalog sources` table whose first column names exact resource IDs from [catalog.mjs](../catalog.mjs) (verified automatically by `node library/tools/verify-library.mjs --schema-only`).
- **Domain metadata header:** begin each domain guide with `- **Domains:** ...` and `- **Course links:** ...` so `query-library.mjs --domain <domain>` matches the right guide cleanly.

## Files here

- [TEMPLATE.md](TEMPLATE.md) — starting structure for a new domain or strand guide.
- [python-cs-core.md](python-cs-core.md) — Python, algorithms, stdlib Pyodide constraints, and cross-cutting CS pedagogy & assessment guide.
- [cpp-systems.md](cpp-systems.md) — C++20 language/resource semantics, STL algorithms, and Core Guidelines guide.
- [c-memory-systems.md](c-memory-systems.md) — C17 memory model, pointer/lifetime rules, and planned Systems stages (`shell` through `distributed`).
- [mathematics-foundations.md](mathematics-foundations.md) — Linear Algebra, Numerical Calculus, Discrete Mathematics, and skewed measurement spread guide.
- [physics-mechanics-waves-em.md](physics-mechanics-waves-em.md) — Algebra-based Mechanics, Oscillations & Waves, and Electromagnetism guide.
- [number-theory-cryptography.md](number-theory-cryptography.md) — domain guide supporting [number-theory-crypto.md](../../research/roadmap-plan/number-theory-crypto.md).

## Hosted vs. local use

For Maths and Physics, [required lesson readings](../README.md#required-lesson-readings) supersede the discovery steps below.

- **Hosted agents** read `library/guides/*.md`, [FINDINGS.md](../FINDINGS.md), and [catalog.mjs](../catalog.mjs) via `node library/tools/query-library.mjs --domain <domain>`.
- **Local agents** read the matching guide first, then use `index-toc.mjs` and `extract-section.mjs` to inspect exact definitions, theorem hypotheses, or worked-problem structure in the local vault before writing original lesson prose (see [library/README.md](../README.md#agent-grounding-and-originality-rules)).
