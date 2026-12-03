// Run OpenAI's Codex plugin for Claude Code (openai/codex-plugin-cc) on the owner's PC with the right Codex and Node.
// The plugin's slash commands call a bare `node` and `codex`. The PC has no node on PATH and an old codex there, so a
// Claude session calls the plugin's companion script through this wrapper instead:
//
//   <repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs review --wait --base origin/main -C <worktree>
//   <repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs task --profile deep -C <worktree> --prompt-file brief.md
//   <repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs status -C <worktree>
//
// The first word is the companion command: setup, review, adversarial-review, task, status, result, cancel; or stop,
// which shuts down the plugin's shared Codex runtime for that folder (run it before removing the worktree).
// Codex only reads through this wrapper: `--write` is refused. Changes go through codex-dispatch.mjs.
// --profile  a Codex profile from ~/.codex/<profile>.config.toml. The plugin has no profiles, so this becomes --model and --effort.
// --plugin   the plugin folder (holds scripts/codex-companion.mjs). Defaults to the newest copy Claude Code installed.
// --codex    path to codex.exe. Defaults to the Codex app's bundled copy, as in codex-dispatch.mjs.
// Everything else goes to the companion unchanged. See COLLABORATION.md "Codex plugin" for when to use which command.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, delimiter, dirname, join, resolve } from 'node:path'
import { findCodex } from './codex-dispatch.mjs'

// Pull our own options out; the rest belongs to the companion.
export function splitArgs(argv) {
  const own = {}, rest = []
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, '')
    if (['profile', 'plugin', 'codex'].includes(key) && argv[i].startsWith('--')) {
      if (argv[i + 1] === undefined) throw new Error('missing value for ' + argv[i])
      own[key] = argv[++i]
    } else rest.push(argv[i])
  }
  if (!rest.length) throw new Error('name a companion command: setup, review, adversarial-review, task, status, result or cancel')
  return { own, rest }
}

// model and model_reasoning_effort from a two-line profile file, as companion flags. Reviews take a model but no effort.
export function profileFlags(toml, command = 'task') {
  const read = key => toml.match(new RegExp('^\\s*' + key + '\\s*=\\s*"([^"]+)"', 'm'))?.[1]
  const model = read('model'), effort = read('model_reasoning_effort')
  if (!model) throw new Error('profile has no model line')
  return ['--model', model, ...(effort && command === 'task' ? ['--effort', effort] : [])]
}

// The tokens the companion will parse. Like the companion, treat a lone argument as a whole command line.
const companionTokens = rest => rest.length === 2 ? rest[1].match(/"[^"]*"|\S+/g)?.map(t => t.replace(/^"|"$/g, '')) ?? [] : rest.slice(1)

// The folder the companion will use: its last -C / --cwd (spaced or with =), or the current folder.
export function targetCwd(rest, cwd) {
  let dir = cwd
  companionTokens(rest).forEach((t, i, all) => {
    const m = t.match(/^(?:-C|--cwd)(?:=(.*))?$/)
    if (m) dir = resolve(cwd, m[1] ?? all[i + 1] ?? '.')
  })
  return dir
}

// Through the plugin, Codex only reads: reviews, investigations, questions. Anything that changes files goes through
// codex-dispatch.mjs, which checks scope and runs the checks before it commits. So refuse write mode in any spelling
// the companion accepts, the review gate (it can loop Claude and Codex until a plan runs out), and commands we don't use.
export const commands = ['setup', 'review', 'adversarial-review', 'task', 'status', 'result', 'cancel', 'stop']
export function refusal(rest) {
  if (!commands.includes(rest[0])) return 'unknown or unused command "' + rest[0] + '"; use one of: ' + commands.join(', ')
  const tokens = companionTokens(rest)
  if (tokens.some(t => /^--?write\b/.test(t))) return 'Codex is read-only through the plugin; send changes through tools/codex-dispatch.mjs'
  if (tokens.some(t => /^--?enable-review-gate\b/.test(t))) return 'the review gate stays off for this repo (COLLABORATION.md, Codex plugin)'
  return ''
}

// Put these folders first on PATH, whatever the variable is called (Windows uses Path).
export function withPath(env, dirs) {
  const key = Object.keys(env).find(k => k.toUpperCase() === 'PATH') ?? 'PATH'
  const out = { ...env, [key]: [...dirs, env[key]].filter(Boolean).join(delimiter) }
  // The companion runs `codex app-server` through SHELL when it is set. Git Bash's sh would see a converted PATH;
  // cmd.exe sees ours as is.
  if (process.platform === 'win32') delete out.SHELL
  return out
}

// Newest installed plugin copy: Claude Code's cache first, then the marketplace checkout.
export function findPlugin(home = homedir()) {
  const cache = join(home, '.claude', 'plugins', 'cache', 'openai-codex', 'codex')
  const versions = existsSync(cache) ? readdirSync(cache).sort((a, b) => b.localeCompare(a, undefined, { numeric: true })) : []
  const candidates = [...versions.map(v => join(cache, v)), join(home, '.claude', 'plugins', 'marketplaces', 'openai-codex', 'plugins', 'codex')]
  const found = candidates.find(dir => existsSync(join(dir, 'scripts', 'codex-companion.mjs')))
  if (!found) throw new Error('Codex plugin not found. Install it: claude plugin marketplace add openai/codex-plugin-cc, then claude plugin install codex@openai-codex')
  return found
}

export function main(argv) {
  const { own, rest } = splitArgs(argv)
  const why = refusal(rest)
  if (why) throw new Error(why)
  const cwd = targetCwd(rest, process.cwd())
  if (own.profile) rest.splice(1, 0, ...profileFlags(readFileSync(join(homedir(), '.codex', own.profile + '.config.toml'), 'utf8'), rest[0]))
  const plugin = own.plugin ?? findPlugin()
  const codex = own.codex ?? findCodex()
  // A missing --codex would leave the old codex on PATH to answer instead.
  if (!existsSync(codex)) throw new Error('codex.exe not found at ' + codex)
  const env = withPath({ ...process.env, CLAUDE_PLUGIN_ROOT: plugin }, [dirname(process.execPath), dirname(codex)])
  // stop: end the shared Codex runtime the plugin keeps for this folder, so the worktree can be removed.
  const r = rest[0] === 'stop'
    ? spawnSync(process.execPath, [join(plugin, 'scripts', 'session-lifecycle-hook.mjs'), 'SessionEnd'],
      { input: JSON.stringify({ cwd, hook_event_name: 'SessionEnd' }), stdio: ['pipe', 'inherit', 'inherit'], env, windowsHide: true })
    : spawnSync(process.execPath, [join(plugin, 'scripts', 'codex-companion.mjs'), ...rest], { stdio: 'inherit', env, windowsHide: true })
  return r.status ?? 1
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (error) { console.error(error.message); process.exitCode = 2 }
}
