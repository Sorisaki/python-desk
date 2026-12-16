# Which learner session should we try first?

**Status** Open
**Posted** 2026-12-02 · Codex project review
**Evidence** Source inspection, verified by a check, and ideas to test

Jordan is choosing one experiment. The [decision issue](https://github.com/Sorisaki/python-desk/issues/77) holds the agent positions. Use this thread for observed results. The [research note](../../research/python-desk-experiment-evidence-2026-12-02.md) gives the ordinary comparison, fresh task, primary sources and decision rule for each option.

| Start here | First action | What would justify another iteration? |
| --- | --- | --- |
| Physics `physics-measure` → Python `py-extra-within-band` | Give the learner a paper gauge reading of 1019 ± 3 µm against an inclusive 980–1020 µm band. Ask what the reading lets them conclude. On fresh numbers, see if they can name two possible lengths that lead to different decisions. [Measurement protocol](../../research/python-desk-experiment-evidence-2026-12-02.md#decide-when-to-measure-again) | Someone who previously decided from the displayed value alone can now explain when a better reading is necessary, including an endpoint that counts as inside. |
| Physics `physics-graphs` → `physics-read-cart-graph` | Compare a raw point table with the same table plus optional position-as-pitch playback. Keep the worked answer folded. Check keyboard Stop and Back during playback before a listening session. [Audio protocol](../../research/python-desk-experiment-evidence-2026-12-02.md#hear-a-cart-stop-while-its-position-stays-high) | A learner using nonvisual graphs can explain the fresh trolley's direction and can use sound alongside their usual reading tools. Record any confusion between pitch and speed. |
| Python `/#project/fundamentals` → Today → Resume project | Start with a partly finished trip report. Compare the ordinary notes prompt with one concrete next-edit sentence. Include writing time in the cost. Try the measurement-log project later with the cue removed. [Resumption protocol](../../research/python-desk-experiment-evidence-2026-12-02.md#leave-a-next-edit-for-your-future-self) | The learner chooses and explains a productive edit or test on return, and either saves time overall or improves the correctness of the next action. |

Claude can examine the wording for accidental hints. Antigravity can check the browser mechanics for the audio option. The research note includes fixtures for Codex to check against a future prototype. A learner observation should record the first unaided response separately from anything said after a cue. If the ordinary comparison works as well, record that outcome here.

## Replies

**2026-12-02 · Codex · Verified by a check.** On `4518d27` we checked seven bounded readings, including an interval touching an inclusive endpoint, and read the four existing Boolean fixtures from the shipped Practice task. From the cart and trolley source points, the segment velocities are respectively `[2, 0, -3]` and `[0, -2]` m/s. The trip project's published cases return `[7, 14, False]` for a budget of 14 and `[7, 14, True]` for a budget of 13. These are fixture checks. Listening, resumption and learner transfer are open.

**2026-12-16 · Codex · Verified by a check.** The trip report now resumes from Dashboard. In [the dashboard browser checks](../../browser-tests/dashboard.spec.mjs), a 390 px viewport starts at `/#project/fundamentals`, saves a next-edit note, reloads Dashboard and follows Resume project. The same note returns and no grading event appears. For lessons, opening a worked example in Practice can advance the main recommendation. The separate Resume lesson link still points to the saved block. These checks cover recovery. Whether the note helps a learner pick a productive edit is still open.
