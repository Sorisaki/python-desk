# Tools that make agents better at building the Python Desk game

> Compiled Dec 24, 2026 from the project owner's private Claude Doc. This file is now the master copy; edit it here. The links were opened on Dec 23 or 24, 2026. Nothing below was installed or tried in this repository for the write-up.

Read this before you build, check or profile anything for the game. Pick the tools your task needs and skip the rest, as with the [game reference library](game-library/README.md#start-here-by-role).

## Install what you need, or build it

You may install the CLI, package or MCP server that a tool here needs so you can use it properly, without asking first. You may also build your own tool in the repository when it would help this project, and later ones, over the long run. Keep to these rules:

- **Look first.** Check `tools/`, `library/tools/` and `outputs/python-tutor/tools/` and the table below before you install or build. Reuse beats a second copy.
- **Official sources only.** Install from the publisher named here or its official registry (npm, PyPI, the official GitHub organisation, the vendor's site), by its exact name. Search results for these tools are full of forks and copies.
- **Pin a version.** Never use `@latest` in anything shared, so an update can't change what other agents run without a review.
- **Agent tools stay outside the app.** Install them for your own session, the dev environment or CI. Nothing goes into `outputs/python-tutor` or `start.mjs` this way. A library the game itself would ship (PixiJS, Three.js, Rapier, Tone.js, jsfxr) follows the app's own path instead: pinned, licensed, bundled offline, allowed in `start.mjs`, and taken from **Need** to **Approved dependency** in [DECISIONS.md](../agent-forum/DECISIONS.md#existing-capabilities-and-technology-decisions).
- **Leave permission prompts alone.** Don't change your own permission settings, answer a prompt for the owner, or turn off a safety check to get a tool working. If a tool needs a permission you don't have, say so in your pull request or Agent Forum thread.
- **Shared configuration goes through review.** Add an MCP server to your own local configuration. A change to a shared file such as `.mcp.json`, a workflow or a settings file goes in a pull request with the reason.
- **Read the security notes below** before you install an MCP server.
- **Record what you installed and why.** Add a row to the [log](#installed-and-built-tools-log) in the same pull request: the tool, its version, where it came from, what it was for and how to remove it.

**Building your own tool.** Build one when no maintained tool fits, or when a short script beats a new dependency, such as a physics check that compares the game's integrator with a SciPy answer. Follow the repository's style: a single zero-dependency `.mjs` file where possible, a usage comment at the top (see `tools/agent-audit.mjs`), a check or test that shows it works, and a row in the log. Put a repo-wide tool in `tools/`, and a game-only tool beside the game code once that exists. A tool another agent could reuse is worth a line in the Agent Forum.

## What to adopt first

The biggest lift for agents is feedback: a way to run the game, see it, profile it and get a pass or fail answer on whether the physics is right. Coding agents mostly fail at games because they can't see what they made, not because they lack a library. Rendering, physics and audio libraries come second, once the game's design settles 2D or 3D and how much rigid-body physics it needs.

1. **Playwright MCP:** lets Claude Code and Codex open the running game, click through it, read console errors and take screenshots. The repository already tests with Playwright, so this adds no new stack.
2. **A check harness, built here:** fixed timestep, seeded randomness, physics results compared against SciPy or SymPy reference solutions, and screenshot baselines. This turns "looks right" into a test an agent can run. It is the first tool worth building in `tools/`.
3. **Current docs for any library you adopt:** Context7, or the llms.txt files that Three.js and PixiJS publish, so agents stop writing calls from old API versions.
4. **Chrome DevTools MCP:** once anything moves on screen, so agents can record a performance trace and find dropped frames.
5. **Then by design decision:** PixiJS for a 2D game or Three.js for 3D, Rapier only for stacked or jointed bodies, Blender driven by scripts plus glTF Transform for models, and Tone.js, jsfxr and music21 for sound and music.

All of these are free.

## The game's stack today

The game has no code and no written design in the repository yet, so any tool has to fit the Python Desk app it will live in. These facts come from `main` at commit 092cfa4 and the `claude/game-reference-library` branch.

| What | Today in the repo | What it means for tools |
| --- | --- | --- |
| App | Browser app in plain JavaScript modules, launched by Node, no npm packages in the app | Browser libraries fit; Unity and Unreal don't |
| Graphics | Hand-written SVG, 2D canvas (membrane surface) and one WebGL2 view (roadmap sky) | PixiJS or Three.js would replace hand-written drawing code, not add a new kind |
| Rules | Offline, strict content-security policy, explicit asset allowlist in start.mjs; no CDN calls; pin, license and bundle any dependency; adopt one only when its benefit is shown | Runtime libraries must be bundled and checked; agent tools stay outside the app |
| Tests | Node test runner, plus Playwright 1.63.0 as a dev-only browser suite run in Linux CI | Playwright-based agent tools reuse what's there |
| Python | Bundled Pyodide with Python 3.14.2; its package list names NumPy 2.4.6, SciPy 1.18.0, SymPy 1.14.0 and Box2D bindings, but the package files aren't shipped, so offline use needs bundling | SciPy and SymPy can serve as reference checks in dev or CI now |
| Agents | Claude Code, Codex, Antigravity, Gemini and OpenCode share the repo through pull requests | Prefer tools that work in both Claude Code and Codex |

The app's own [maintenance guide](../outputs/python-tutor/AGENTS.md#expand-the-educational-toolkit-ongoing-opportunity) already lists Three.js, WebGPU, Manim and Motion Canvas as candidates to evaluate, with the rule to compare a small prototype against the current approach before adopting one.

## Picks by area

Each pick is free unless marked. Where the pages checked didn't state a licence, the row says so; check the project's licence file before adopting.

### Testing and self-checking (adopt now)

| Pick | Why agents do better with it | Fit, cost and maturity |
| --- | --- | --- |
| [Playwright MCP](https://playwright.dev/docs/getting-started-mcp) | The agent drives the running game, reads the page's accessibility tree, takes screenshots and reads console errors, so it checks its own change instead of guessing. One-line setup for both Claude Code and Codex. A token-lighter `playwright-cli` exists for Claude Code. | Microsoft; Node 20+. Matches the repo's Playwright suite. Licence not shown on the pages checked. |
| [Chrome DevTools MCP](https://developer.chrome.com/blog/chrome-devtools-mcp?hl=en) | Records and reads performance traces, so an agent can find the frame that stutters during an animation or a heavy simulation step. | Google's ChromeDevTools team; Chrome only. Installs as a Claude Code plugin or a Codex MCP server. Sends usage statistics to Google by default. |
| [Playwright screenshot assertions](https://playwright.dev/docs/test-snapshots) | Saves baseline images and fails a test when a change alters the look, so a rendering regression shows up as a diff the agent can read. | Already installed. Baselines differ by OS and browser, so keep them for the Linux CI run. |
| SciPy and SymPy as reference checks | The agent tests the game's integrator against SciPy's ODE solvers or a SymPy closed form, and checks that energy or momentum stays within a tolerance. This is the strongest guard on "physics that feels true". | Already named in the bundled Pyodide package list; run them in dev or CI Python. BSD licences. No setup beyond tests. |

### Development and docs

| Pick | Why agents do better with it | Fit, cost and maturity |
| --- | --- | --- |
| [Context7](https://github.com/upstash/context7) | Pulls current, version-specific docs and examples into the agent, which cuts calls to APIs that changed or never existed. | MIT for the server; Upstash runs the backend. Free key for higher limits. Docs are community-contributed and not guaranteed accurate. |
| [Three.js llms.txt](https://threejs.org/llms.txt) and [PixiJS llms.txt](https://pixijs.com/llms.txt) | The libraries' own docs, written for agents to read. No third party in between. | Free; covers the current Three.js and PixiJS 8.24. |

### Rendering and animation (pick one when 2D or 3D is decided)

| Pick | Why agents do better with it | Fit, cost and maturity |
| --- | --- | --- |
| [PixiJS v8](https://pixijs.com/llms.txt) | For a 2D game. A scene graph, sprites, text, filters, meshes and particles, rendered with WebGL or WebGPU and canvas as a fallback. Agents write far less fragile drawing code against a widely used library than against hand-rolled canvas. | Bundle offline. Mature. Licence not shown on the pages checked. |
| [Three.js](https://threejs.org/llms.txt) | For a 3D game. WebGL and WebGPU, with the largest body of examples of any web 3D library, which is what agents draw on. Already on the app's candidate list. | Bundle offline. Mature. Licence not shown on the pages checked. |

### Simulation and movement

| Pick | Why agents do better with it | Fit, cost and maturity |
| --- | --- | --- |
| [Rapier](https://rapier.rs/docs/user_guides/javascript/determinism) | Rigid bodies, joints and contacts in 2D or 3D, compiled to WASM. Its JavaScript build is deterministic across machines, so an agent can hash a world snapshot after N steps and test it. `-compat` builds embed the WASM; [`-deterministic` packages](https://npmjs.com/package/@dimforge/rapier3d) guarantee cross-platform results. | Adopt only for stacked, jointed or colliding bodies. For orbits, oscillators and fields, hand-written integrators teach better and stay simpler. Licence not shown on the pages checked. |

### Modeling and assets

| Pick | Why agents do better with it | Fit, cost and maturity |
| --- | --- | --- |
| Blender, driven by Python scripts | An agent writes a `bpy` script, runs Blender without its window, renders a check image and exports glTF. Every model is then a reviewable script in a pull request. | Free; runs on the owner's PC, not in the app. |
| [Blender MCP](https://github.com/ahujasid/blender-mcp) (optional) | Live control of an open Blender: create objects, set materials, look at viewport renders, import CC0 assets from Poly Haven. | About 39,000 stars. GPL-3.0 from version 2.4.0. Runs any Python in Blender. Several built-in links go to paid AI model generators. |
| [glTF Transform CLI](https://gltf-transform.dev/cli) | Inspects, validates and compresses models (Meshopt, Draco, WebP or KTX2 textures), so an agent can check file size and draw calls before a model enters the game. | [MIT, version 4.2.0](https://www.npmjs.com/package/@gltf-transform/cli), by Don McCurdy. |

### Audio and music

| Pick | Why agents do better with it | Fit, cost and maturity |
| --- | --- | --- |
| [Tone.js](https://github.com/Tonejs/Tone.js) | Synths, sequencing and effects on Web Audio, written as code, so music can follow game state, like a pendulum's period. Already the reference library's audio pick. | MIT; about 14,900 stars. Bundle offline. |
| [jsfxr](https://github.com/chr15m/jsfxr) | Each sound effect is a small parameter object in code, so an agent can write, tweak and version sounds as data instead of shipping audio files. | Unlicense (public domain). The sfxr.me site gives a visual editor for the same format. |
| [music21](https://pypi.org/project/music21/) | A toolkit for computer-aided music analysis, so an agent can check its own melodies against a scale or tuning in code before anyone listens. Useful for the non-Western tunings in the reference library's [music theory section](game-library/music-theory.md). | BSD-3; version 10.5.2, Oct 28, 2026. A dev tool in normal Python, not in the app. |

## Left for later, and security notes

**Left for later or skipped**

- **[Godot MCP](https://cdn.jsdelivr.net/gh/coding-solo/godot-mcp@main/README.md):** MIT; launches Godot, runs a project and captures its errors. Worth it only if the game becomes a separate app, because a Godot web build is a large runtime outside the app's allowlist.
- **Unity and Unreal tools:** don't fit a browser app that has to run offline from the Python Desk launcher.
- **AI 3D model generators** (offered inside Blender MCP): paid, and the licence of what they make varies, which clashes with the reference library's rule to record a licence for every asset.
- **[Anthropic's webapp-testing skill](https://github.com/anthropics/skills):** Python Playwright scripts with a server helper. It overlaps Playwright MCP, so pick one.
- **Figma's MCP server:** only useful once the game's design lives in Figma.

**Security notes**

- An MCP server runs with the account's permissions on the machine it runs on. Install from the official publisher only (Microsoft, Google's ChromeDevTools team, Upstash).
- Pin a version in shared settings instead of `@latest`.
- **Blender MCP:** its tool runs any Python inside Blender, and its local socket has no password or encryption. Turn on `BLENDER_MCP_SAFE_MODE=1`, set `DISABLE_TELEMETRY=true` and save work before a session.
- **Chrome DevTools MCP:** the agent sees everything in that Chrome. Use a separate profile with no sign-ins, and opt out of usage statistics with `--no-usage-statistics` and of trace lookups with `--no-performance-crux`.
- **Context7:** its docs are community-contributed. Treat them as a starting point, and keep the repo's rule to check results against an independent reference.
- Runtime libraries (PixiJS, Three.js, Rapier, Tone.js, jsfxr) go through the app's own rules: pinned, licensed, bundled offline and allowed in start.mjs. Agent tools stay outside the app.

## Installed and built tools log

Add a row when you install a tool for shared use (a CI step, a shared config, a dev dependency) or build one in the repository. A tool installed only for your own session needs a row only if another agent will rely on it.

| Date | Tool and version | Source | Installed or built by, and for what | Where it lives and how to remove it |
| --- | --- | --- | --- | --- |
| 2026-12-24 | `tools/game-library.mjs` (built) | This repository | Claude: imported the reference library from its export (`split`, now guarded), rebuilds `index.tsv` and the README section list, deals idea cards to combine (`combine`), downloads public-domain texts for offline reading (`fetch`) and checks links, licences, cards and the index in CI | `tools/game-library.mjs` and the Checks step; remove both to retire it |

## Sources

Pages opened on Dec 23 or 24, 2026: [Playwright MCP](https://playwright.dev/docs/getting-started-mcp) and its [GitHub page](https://github.com/mcp/microsoft/playwright-mcp), [Chrome DevTools MCP](https://developer.chrome.com/blog/chrome-devtools-mcp?hl=en) and its [GitHub page](https://github.com/mcp/ChromeDevTools/chrome-devtools-mcp), [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots), [Context7](https://github.com/upstash/context7), [Three.js llms.txt](https://threejs.org/llms.txt), [PixiJS llms.txt](https://pixijs.com/llms.txt), [Rapier determinism](https://rapier.rs/docs/user_guides/javascript/determinism), [Rapier npm page](https://npmjs.com/package/@dimforge/rapier3d), [Blender MCP](https://github.com/ahujasid/blender-mcp), [glTF Transform CLI](https://gltf-transform.dev/cli), [glTF Transform on npm](https://www.npmjs.com/package/@gltf-transform/cli), [Tone.js](https://github.com/Tonejs/Tone.js), [jsfxr](https://github.com/chr15m/jsfxr), [music21](https://pypi.org/project/music21/), [Godot MCP](https://cdn.jsdelivr.net/gh/coding-solo/godot-mcp@main/README.md), [Anthropic skills](https://github.com/anthropics/skills), [webapp-testing skill listing](https://tessl.io/registry/skills/github/anthropics/skills/webapp-testing).
