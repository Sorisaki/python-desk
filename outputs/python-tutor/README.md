# Python Desk

Python Desk is an offline study app for Python, C++, Linear Algebra, Numerical Calculus, Discrete Mathematics, and Physics. It combines runnable examples, visual investigations, practice, and progress saved in your browser.

## Start on Windows

**Install once with PythonDesk.exe.** Download `PythonDesk.exe` from the [latest release](https://github.com/Sorisaki/python-desk/releases/latest) and run it. Windows may say it protected your PC because the file is not code-signed: choose **More info → Run anyway** this once. It installs itself in `%LOCALAPPDATA%\PythonDesk`, adds **Python Desk** to the Start menu and desktop, and opens the app. From then on, keep using that same shortcut or executable. A new release is published automatically right after every PR merge to `main` that changes app files. Python Desk checks for updates on every launch, whenever you re-launch the shortcut while it is already running, and automatically in the background every 90 seconds (using zero-quota conditional checks), downloading only changed files and verifying each against GitHub. When an update lands while you are studying, the local server restarts seamlessly at [http://127.0.0.1:4317](http://127.0.0.1:4317) (so saved progress carries over) and the browser shows a **Reload** banner; if the launcher itself changed, it rebuilds and restarts itself automatically. Offline, it opens the copy you already have. Right-click the tray icon for **Open Python Desk**, **Check for Updates Now**, **Open Update Log**, and **Quit Python Desk**. Its log is `%LOCALAPPDATA%\PythonDesk\launcher.log`.

**From a Git checkout or ZIP, use the script.**

1. In the app folder, double-click **Start Python Desk.cmd**. In a Git checkout it first brings a clean `main` up to date with GitHub and replaces any older Python Desk still running. A ZIP copy, local edits, another branch, or no network skip the update with a one-line reason. If you received a ZIP, extract the entire archive first. Keep the launcher window open during study.
2. Select the course name in the top bar to switch subjects. Choose **Python Desk** to return to the dashboard for that subject.
3. For a first Python session, select **Start lesson** on the dashboard to open **Expressions & variables**. Run the worked example, answer the checkpoint, and then open **Roadmap** to see what comes next.

The usual address is [http://127.0.0.1:4317](http://127.0.0.1:4317). Use the address printed by the launcher if the browser does not open. If a different Python Desk build is running there, the launcher stops it and takes over the same address, so the browser keeps its saved data. `start.mjs --stop` stops the running copy without starting a new one. If an unrelated service occupies the port, Python Desk remembers a free app port in `.python-desk-port`. A busy runner port can move independently. Set `TUTOR_PORT` if this launch needs a specific base port.

On another platform, run `node tools/update.mjs --apply && node start.mjs` from the app folder with Node.js 22 or later and open the printed address in a current Chrome or Edge browser.

## Find your way around

| Area | What you can do |
| --- | --- |
| **Dashboard** | Start the next activity or resume a saved lesson, project, draft or quiz. **Quick access** opens lessons, Practice, Review and Progress. The links underneath include exams and subject tools. |
| **Course book** | Read and run examples across Python’s 17 chapters and 51 main lesson blocks. Use **Read deeper** inside a lesson and **Search the book** for the index, glossary, and sources. The index also opens at `/textbook`. |
| **Learn** and **Textbook** | Study C and C++ and read alongside the examples in Learn. Maths includes Linear Algebra, Numerical Calculus, Discrete Mathematics, Number Theory and Mathematics for physics. Each strand pairs lessons with a textbook. Physics covers mechanics, waves and electromagnetism. |
| **Roadmap** | Open a unit or chapter to see its lessons, checkpoints and quizzes. **Course map**, **Index** and **Lesson tree** give you other ways to find a topic. **Recent activity** shows your latest results. |
| **Review** | Check how many lessons are due on the dashboard. Open **Review** for a recall question and feedback. |
| **Practice** | Choose **Run sample** for ordinary output and **Submit check** for a grade. When feedback offers **Edit and rerun this case**, compare your revision with one case before submitting again. |
| **Results and evidence** | Select **Progress** on the dashboard. Expand **Skill breakdown and requirements** to see what each skill needs. Local data settings include JSON export and a confirmed reset. |

The course menu lists checkpoints tried in each course. Press the arrow keys to move between courses or Escape to close the menu. On smaller screens, use the three-line menu button for study links. Use Tab and Shift+Tab to move, Enter to activate controls, and Alt+Enter in the Practice or Python project editor to run. **Go to output** in Practice moves keyboard focus to the result. Use the sun or moon icon to select **System**, **Light** or **Dark**.

## Build and explore

- **Mathematics for physics.** Open **Mathematics for physics → Textbook → Mixed practice** for a set on calculus, linear algebra, vector fields or all 19 topics. Miss a question or ask for help and the method comes back with fresh numbers. At the end, follow the links to chapters to revisit. These quick checks are ungraded and last only while you stay on the page.
- **Vector fields.** Start with **Build a double integral from rings**. In the cylinder and loop labs, try **Pure spin** at radius 2. Compare how much crosses the wall with how much circulates around the rim. Enter the coefficient of π when asked. Each chapter ends with a link to a graded Python task. **Applied exercises for physics** combines methods in longer problems.

- **Python projects.** Each of the eight units has a project workspace with a starter function, three public cases, one editable custom input, and saved notes. Start with **Course book → Python fundamentals → Build a trip estimate → Open project workspace**. After you edit a completed run’s code or input, the result is labeled **Output from before your latest edit** until you rerun or restore the original values. Unit 5 also offers **Plan a repair dispatch**, where you can write tests for rule priority and what a caller sees after changing a returned queue.
- **Text streams.** Open **Course book → Text streams and reliable reports** after practicing loops, lists, and tests for small functions. Follow an iterator after a loop stops early, then build the greenhouse delivery report. Examples and project cases use text supplied in the editor. The reading shows how the same report function can take lines from a file in desktop Python.
- **Attendance capstone.** Find **Event registration report** in **Course book → Records and small functions**. Its optional maintenance follow-up opens seven elapsed days after your first independent build grade, including a miss. This timing is separate from core reviews.
- **Math applications.** Python and Maths open the same catalog. Guided labs and prerequisite explanations are available immediately. A fresh application requires a correct first result on an eligible Maths form plus an eligible independent Python pass or readiness diagnostic. **Roadmap → Cross-course applications** links to the checks and applications.
- **Visual field studies.** Try **Balance the pulls** or **Read a timing gate** from the relevant course contents. Change the setup, predict the result, and run the matching code. Follow a linked lesson and return to the same setup in that tab. In Physics, try **Torque and static equilibrium → Predict a turn before balancing the beam** to compare signed torques.

## Evidence, reviews, and saved data

- **Independent Practice** records the first valid grade on a fresh, unexposed check. In-app help and the switch to coached practice affect eligibility. Subsequent grades on the same item count as retries. Delayed and transfer checks keep their activity labels.
- **Learn and quizzes** record checkpoint activity, drafts, and first quiz results separately from Practice. Correct quiz answers earn one point each. Results link missed objectives to their lessons. Quiz retakes, self-reviewed explanations, project runs, and textbook examples stay outside independent Practice evidence.
- **Reviews** use default gaps of 1, 3, and 7 elapsed days. A delayed miss keeps the current step and halves its normal gap. A labeled refresher becomes available when the bank runs out of fresh items. Python and C++ have delayed item banks. Physics and the Maths pilots use their own course activities.
- **Recommendations** use a 30-day evidence window by default. One independent miss since the latest pass prompts a recheck. Two distinct misses can prompt focused practice. A period comparison needs at least five comparable independent observations in each 30-day period.
- **Saved work** belongs to the browser profile and loopback address. **Dashboard → Progress → Review settings and local data → Export JSON** (or **Mathematics local data** for Maths) saves a readable record. Confirmed reset clears the selected storage scope. All Maths strands share a scope, and their export includes a readiness snapshot. Python export owns the full Python history and project drafts. The app offers local storage and JSON export, with no built-in import or sync.

## Builder checks

Windows includes Node.js 24.22.3. The bundled Python runner uses Pyodide 314.0.8 with CPython 3.14.2. The C++ runner uses Clang/LLD and WASI for single-file C++20. Both use isolated workers on a separate loopback origin with execution and output limits. Lessons, curated hints, and grading work without an account or API key. The [C++ runtime notices](runtime/cpp/THIRD-PARTY.md) record the bundled compiler and runtime credits.

From the app folder in PowerShell:

```powershell
.\windows\node.exe tools/check-content.mjs
.\windows\node.exe --test tests/projects.test.mjs tests/roadmap.test.mjs
.\windows\node.exe --test --test-concurrency=1 tests/*.test.mjs
```

Use `node` in place of `.\windows\node.exe` when using your own Node installation. The full suite includes actual compiler and runner checks. See the [maintenance guide](AGENTS.md) for focused commands by area and the [handoff](HANDOFF.md) for verified learner paths.

### Build a Windows ZIP

From the workspace folder containing `outputs`:

```powershell
tar.exe -a -cf outputs/python-desk.zip --exclude=.python-desk-port -C outputs python-tutor
```

Extract the resulting ZIP into a fresh folder and start that copy. For the release smoke test, allow loopback, block external requests, and open the courses and a runnable lesson. Record the artifact and checks in the handoff.

### Download a release

To get a ready-to-run copy without building it, open the repository's **Releases** page on GitHub and download `python-desk.zip` from the newest release. Each release is built from a tagged commit on `main`, started from a fresh folder and checked on loopback before it is published. A `python-desk.zip.sha256` file beside it holds the checksum; compare it in PowerShell with `Get-FileHash python-desk.zip -Algorithm SHA256`. Extract the whole archive, then follow [Start on Windows](#start-on-windows).

To publish a release, push a tag such as `v1.0.0` that points at a commit on `main`. The **Windows release ZIP** workflow builds and smoke-tests the ZIP, then attaches it and its checksum to a release named after the tag. Running the workflow by hand, or a pull request that changes it, builds and tests the ZIP as a workflow artifact without publishing anything.
