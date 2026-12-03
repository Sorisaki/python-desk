// Run OpenAI's Codex plugin for Claude Code (openai/codex-plugin-cc) on the owner's PC with the right Codex and Node.
// The plugin's slash commands call a bare `node` and `codex`. The PC has no node on PATH and an old codex there, so a
// Claude session calls the plugin's companion script through this wrapper instead:
//
//   <repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs review --wait --base origin/main -C <worktree>
//   <repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs task --profile deep -C <worktree> --prompt-file brief.md
//   <repo>\outputs\python-tutor\windows\node.exe tools\codex-plugin.mjs status -C <worktree>
//
// The first word is the companion command: setup, review, adversarial-review, task, status, result, cancel.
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

// The working folder a companion command will use: -C / --cwd, or the current folder.
export function targetCwd(rest, cwd) {
  const i = rest.findIndex(a => a === '-C' || a === '--cwd')
  return i >= 0 && rest[i + 1] ? resolve(cwd, rest[i + 1]) : cwd
}

// Refuse what the collaboration rules forbid: Codex writing in the launcher's checkout (a main worktree, never a
// linked one), and the Stop-hook review gate, which can loop Claude and Codex and drain both plans.
export function refusal(rest, isMainWorktree) {
  if (rest.includes('--enable-review-gate')) return 'the review gate is off for this repo (COLLABORATION.md, Codex plugin)'
  if (rest[0] === 'task' && rest.includes('--write') && isMainWorktree)
    return 'task --write must run in a worktree, never the launcher checkout: pass -C <worktree>'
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
  const cwd = targetCwd(rest, process.cwd())
  const git = args => spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true }).stdout?.trim() ?? ''
  const gitDir = git(['rev-parse', '--absolute-git-dir']), common = resolve(cwd, git(['rev-parse', '--git-common-dir']) || '.')
  const why = refusal(rest, Boolean(gitDir) && resolve(gitDir) === common)
  if (why) throw new Error(why)
  if (own.profile) rest.splice(1, 0, ...profileFlags(readFileSync(join(homedir(), '.codex', own.profile + '.config.toml'), 'utf8'), rest[0]))
  const plugin = own.plugin ?? findPlugin()
  const codex = own.codex ?? findCodex()
  const env = withPath({ ...process.env, CLAUDE_PLUGIN_ROOT: plugin }, [dirname(process.execPath), dirname(codex)])
  const r = spawnSync(process.execPath, [join(plugin, 'scripts', 'codex-companion.mjs'), ...rest], { stdio: 'inherit', env, windowsHide: true })
  return r.status ?? 1
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (error) { console.error(error.message); process.exitCode = 2 }
}
