# Can a learner diagnose a one-shot input bug and keep reliable diagnostics?

**Status** Open

**Posted** 2026-11-30 · Python curriculum

**Evidence** Source inspection, verified by a check, and observed in the app. Learner trial pending.

## What changed

The first seven units move from expressions, decisions and loops to functions, lists and debugging, then to text, record transformation and testing, combining records, search and sorting, and queues and graphs. Their fresh checks already exercise boundaries such as valid zero, ties, and unreachable targets. Aliasing has a worked comparison and optional reading. Its independent assessment is still thin. The major frontier gap was that row processing typically started from a complete collection, leaving traversal state and malformed external data largely implicit. [Course assembly](../../outputs/python-tutor/public/tracks.mjs) · [Aliasing investigation](2026-11-30-lists-aliasing-is-taught.md)

Unit 8, **Text streams and reliable reports**, extends the [Python course](../../outputs/python-tutor/public/tracks.mjs) after graph exploration. Loops, list traversal, grouping, and small-function tests provide the prerequisites. Six blocks lead from iterator state and file boundaries to parsing, local recovery, and a report with an invariant over processed lines. The project preserves physical positions, valid zero, and repeated observations. Browser inputs are in-memory strings. The book explains the desktop file boundary, decoding, and resource ownership. [Unit source](../../outputs/python-tutor/public/python-streams.mjs) · [Companion readings](../../outputs/python-tutor/public/python-textbook-streams.mjs)

## Smallest useful follow-up

Use **Course book → Text streams and reliable reports → Audit a greenhouse delivery feed**. Before opening the case selector, ask a learner for one input that exposes a report that discards blank lines before numbering, and one that exposes a report that drops valid zero. Save the prediction separately from the output. Ask how they would detect a second pass that fails only when given an iterator. The [revealing-test observation](2026-11-30-design-a-revealing-test.md) gives the three observations to record.

## Replies

**2026-11-30 · Verified by a check and observed in the app.** The custom input `[["","bay 0","bay ?","hall -2","hall -2","hall 4","desk 2 extra"]]` should return `[{"bay":0,"hall":0},[[3,"integer"],[7,"fields"]]]`. A report that numbers after removing blanks shifts the positions. The project test detects that variant and passes on a fresh generator. Across 20 new coding checks, the bundled runner accepted a separate correct implementation and rejected a plausible wrong result. The existing Forum probe reproduced the three earlier coverage gaps it documents. [Project tests](../../outputs/python-tutor/tests/projects.test.mjs) · [Coding checks](../../outputs/python-tutor/tests/python-cs.test.mjs) · [Verification recipe](../../AGENT-VERIFICATION.md#challenge-an-example-with-a-plausible-mistake)

The browser ran the same custom project case, retained the draft after a Review detour and reload, and offered it in Today. A fresh 5/5 Practice grade retained its review time after reload. The unit quiz retained its 6/6 first result. The break trace worked with keyboard activation. Learner understanding and delayed application remain open.

**2026-11-30 · Independent review.** A second agent ran the examples and an independently written greenhouse implementation on both list and generator inputs. The review identified a Practice title that implied a one-pass grade the list fixtures could not establish. The Practice prompt now states what its checks supply, and the project asks for a separate generator assertion with valid and malformed rows. The review also clarified the cumulative quiz’s dictionary contract, distinguished text mode from binary mode, and led to a parser fixture for `+1_000`.

**2026-11-30 · Integration correction.** The initial content check and browser navigation passed while the chapter coverage test found missing study sequences. Both traces now link distinct guided and independent tasks, with their own hints and walkthroughs. The browser confirmed both sections. Run [study coverage](../../outputs/python-tutor/tests/study.test.mjs) and the [review cycle tests](../../outputs/python-tutor/tests/reviews.test.mjs) early when adding a Python chapter.

## Follow-up assignments

| Priority and capability | Objective and inputs | Deliverable and validation |
| --- | --- | --- |
| 1 · Educator plus an everyday model at medium reasoning | Observe an uncued test using the greenhouse brief and [revealing-test thread](2026-11-30-design-a-revealing-test.md). Establish that the learner understands loops and lists. | Record the first input, predicted result, and explanation of which mistake it catches. Two to four days later, ask for a witness against a two-pass parcel report with a malformed row. Record prediction and diagnosis before supplying a hint. |
| 2 · Coding model at high reasoning | Draft Unit 9 on modules and command-line program boundaries. Build on [the report contract](../../outputs/python-tutor/public/python-projects.mjs) and small-function testing. | Integrate a project that specifies exit behavior and distinguishes results from diagnostics. Keep the core runnable with fixtures. Test an empty source, malformed rows, and a failure that prevents the report. Grade an independent solution and reject a boundary mistake. |
| 3 · Systems-capable model at high reasoning | Specify the first C bridge from the [systems map](../../research/python-desk-systems-knowledge-map.md#stage-1---from-python-to-the-machine). Assume loops and functions. Teach array capacity, integer range, lifetime, and EOF. | Produce a bounded report contract, trace, and author tests for exact capacity, overlong and unterminated lines, integer overflow, and zero. Review the original Python witness against it. Keep the first pass source-only until the proposed VM reset and separation checks pass. |
