# Domain Grounding Guide: <Domain or Strand Title>

- **Domains:** `<domain>`
- **Course links:** `<subject-id>`
- **Updated:** `<YYYY-MM-DD>`

## Scope & audience

Describe the Python Desk strand(s) or topic cluster covered here, assumed learner prerequisites, and where rigor boundaries sit (what is proved in-course vs. cited).

## Catalog sources

List exact IDs from [catalog.mjs](../catalog.mjs). Every ID in the first column is checked by `verify-library.mjs`.

| Catalog ID | Role in this strand | Access / redistribution | Local TOC focus |
| --- | --- | --- | --- |
| `<catalog-id>` | Primary theorem & notation reference | `open` / `remixable` | Chapters or topics |

## Canonical notation & conventions

- List standard mathematical/code symbols locked across lessons, figures, and graders.
- Name ambiguity traps (for example, overloaded terms such as `order`, `field`, `ring`, `kernel`, `oracle`) and specify the exact convention used here.
- Map mathematical operations to Python / C / C++ stdlib primitives where relevant.

## Core theorems, hypotheses & edge cases

State exact hypotheses (coprimality, primality, domain restrictions, boundary inputs `0`, `1`, negatives), short proof strategy notes, and concrete small counterexamples in original prose.

## Misconceptions & exercise calibration

- List empirically documented learner misconceptions with brief provenance citations.
- Document calibrated worked-example shapes, discriminator cases for autograders, and progressive difficulty steps.

## Hosted vs. local authoring checklist

- **Hosted-safe checks:** what can be verified from this guide, [catalog.mjs](../catalog.mjs), and Python/C++ runnable probes alone.
- **Local-vault verification:** which `index-toc.mjs` / `extract-section.mjs` sections a local agent should check when editing deep proofs, parameters, or security caveats.
