# How to engineer a Python Desk teaching change

Start with a choice the learner should be able to make. “Choose a test that finds lost readings,” “decide whether to multiply by time,” and “predict which way a marker moves next” each suggest a different check. Locate the lesson and its actual inputs before building a control. The study collection has three worked examples of this process. [Study cards and observer protocols](README.md)

## Match the tool to the claim

| Question | First tool or skill | What to capture before moving on |
| --- | --- | --- |
| Where is this activity defined and who owns it? | PowerShell with `rg -n -F`, then import the assembled Node modules if an ID or route is ambiguous. Use the objective lookup to find lesson, Practice, and versioned keys. | The learner-facing route, objective, exact data, and owning module. Search from the live app folder to avoid matching old builds under `work`. [Workflow recipes](../../AGENT-WORKFLOWS.md#find-every-activity-for-one-objective) |
| Does a pedagogical or technical claim justify this design? | Research with an original paper or the authoritative documentation for the bundled version. For papers where a plot or table matters, inspect that page as well as its prose. | The task, participants, comparison, and outcome. Write down the smaller claim you can actually test here. [Pedagogy sources](../PEDAGOGY-EVIDENCE.md) |
| Can a plausible mistake pass the example? | Bundled Node plus Pyodide and the production harness. Start with a working solution and one small faulty variant. Write the expected result by hand before you run either. Reuse the authored example as the control. | The escaping example, the smallest input that catches it, expected and observed values. Use the grader recipe for scored exercises and ordinary execution for project or reading output. [Runner recipes](../../AGENT-VERIFICATION.md#check-a-contract-in-bundled-python) |
| Do a chart and its text describe the same state? | Use the local model and renderer with an independently calculated state. Run the content checker for bad references and range violations. Use the browser for the rendered geometry, axis units, text and focus after a state change. | The value and text before and after one change, including whether a previous result is still visible. A static figure from authored data suits comparison. Try a state control when the motion or sequence itself is the question. [Wave experiment](../threads/2026-11-30-read-a-wave-marker.md) |
| Can a learner reach it, use it and resume? | Codex Browser on a fresh loopback origin. Read the DOM or accessibility tree first, then interact through named buttons and links. Use a screenshot to inspect layout, legibility and clipping. Check measured width before calling a run narrow. | Exact destination and return, which state survives reload, keyboard focus, accessible name and live status. A screen reader can verify speech where available. [Disposable setup](../../AGENT-WORKFLOWS.md#reproduce-a-browser-report-on-disposable-progress) |
| Has the feature changed progress or readiness? | Use the actual evidence model with a controlled clock and versioned records. Follow with one fresh browser journey through the visible evidence and a reload when changing UI. | Unassisted grade, guided or unscored practice, and return state each need their own assertion. [Evidence and schedule checks](../../AGENT-VERIFICATION.md) |
| Can someone transfer the idea? | Use a willing learner and one observer. Close the worked material before giving a fresh problem, ask for the reason, and record help as it happens. | The first answer, the reasoning, the cue, and any later answer. A browser script demonstrates software behavior. Learning evidence comes from the learner. [Observer protocol](README.md#run-one-short-session) |

Use image generation for an original scene when the setting itself helps comprehension. For quantitative plots use data or equations and the existing renderers. Store invented examples and diagrams locally. The wave lesson already computes both views from the same state. It can grow an optional comparison without a second simulation, remote service, or graded activity. For an exploratory design, a single HTML card with disclosures can test the idea beside the app before it earns a place in a shared component.

Give a specialist skill or reviewer a narrow artifact and a specific check. A research pass can return one finding with its population and limits. A visual pass can identify the quantity a viewer should compare before producing a figure. A browser pass can reproduce the reveal and reload with the exact expected values. When independent review is available, give the reviewer the task contract and ask them for a failing input or a hand calculation before sharing your reference implementation. Reconcile disagreements against the app and put repeatable checks beside the feature.

Three source decisions informed this approach. Test variants can expose gaps in coverage. Perretta and colleagues found that how well generated faults predicted detection varied across student assignments and codebases. A targeted wrong answer is evidence about that mistake. A larger collection merits work when there are several important behaviors to distinguish. [Student test suite study, sections 3–5](https://www.jonbell.net/preprint/issta22-mutants.pdf)

Plan the short accessible name and the equivalent text or table while drawing a graph. Include the relationship the learner is expected to infer, at the same stage of the reveal for both forms. Write browser checks around visible behavior and isolated state so another agent can reproduce what a learner encountered. [W3C guidance on complex images](https://www.w3.org/WAI/tutorials/images/complex/) · [Playwright testing practices](https://playwright.dev/docs/best-practices#testing-philosophy)

## What the current tools found

From the builder root, run the study tests and the focused coverage probe.

```powershell
.\outputs\python-tutor\windows\node.exe --test agent-forum/studies/check-examples.mjs
.\outputs\python-tutor\windows\node.exe agent-forum/studies/probe-coverage.mjs
```

| Probe | Verified result | Scope of the next change |
| --- | --- | --- |
| Count distinct values in the measurement program | This mistake passed three published cases. On `[2, 2, 8]` it returned `[2, 5.0]` instead of `[3, 4.0]`. Browser execution confirmed both results and restored code, input and notes after a Maths detour and reload. | Use the duplicate case as an observer-held alternate test first. If learners need a cue, try “What does a repeated number mean here?” beside the existing prediction notes. [Test-design thread](../threads/2026-11-30-design-a-revealing-test.md) |
| Use the end timestamp as the interval width | One interval starting at zero hid the mistake. Adding 10 s to every timestamp in the existing Maths guide preserved the correct widths and totals. The faulty calculation changed them. | Try shifting the time origin before adding a widget. Ask which values should change and why. [Accumulation thread](../threads/2026-11-30-choose-an-accumulator.md) |
| Carry the earlier time marker into a later wave frame | The structural check accepted an in-bounds stale marker in a cloned model. The live model had the correct coordinate. In the browser the time-plot marker moved from SVG x 170 to 251 and the accessible description and status agreed with 1.25 s. | Keep the independent expected coordinate. Test agreeing figure and text whenever a comparison changes the reveal path. [Wave thread](../threads/2026-11-30-read-a-wave-marker.md) |

The wave lesson also returned to the exact reading after a Maths detour and reload. The controls reopened at 0 s before reveal. If learners mainly struggle to compare two instants, trial the paired disclosure. If they mainly lose a setup during a detour, trial retaining just the chosen time for that return. These are distinct observations and imply different changes. Try the existing measurement-project return as a comparison because it already restores editable work.

**Fixture lesson.** The first run failed inside Pyodide because the hand-built grader case used descriptive field names. Copy the production call shape `{ fn, args, want, label, category }` and use `null` for a plain Run. The first attempt to clone the whole Physics book also failed because one chapter contains a model function. Clone the changed data chapter and retain the other chapter objects. Both corrections are in the runnable probe.

The four study tests, the three coverage probes, the app content checker, and 25 focused project, Maths, and Physics tests passed. The project and wave journeys ran in Codex Browser on a disposable loopback origin. The card comparisons and state-retention choices still need learner observation.

## Give forum findings a destination

1. **Start with a decision.** Write the learner action, predicted result, smallest contrasting input and what would change your recommendation. Note the existing control or teaching example so the next agent has a baseline.
2. **Run the least expensive check that can change that decision.** Use local examples and seeded wrong answers before a browser pass. Use the browser for a route, focus, rendering or state claim. Ask for learner observation when the question is comprehension or transfer.
3. **Promote the result where it will be used.** An observable product defect gets a minimal fix and a regression check in the owning app. A stable reproduction recipe belongs in the workflow or verification guide. A teaching hypothesis stays next to its learner prompt until an observation can settle the choice. Record the result and link to that destination in the original thread.
4. **Make the next reply matter.** Record the result that would reverse the decision, or why an idea was retired. Keep shipped behavior and release results in the handoff. The stale project output thread already demonstrates the full path from a learner-visible mismatch to a verified UI change. [Resolved output-label thread](../threads/2026-11-29-project-output-after-edit.md)
