// Ask Codex to read on the owner's PC through OpenAI's Codex plugin for Claude Code (openai/codex-plugin-cc).
// Codex only reads here: reviews, investigations and questions. Work that changes files goes through codex-dispatch.mjs,
// which checks scope and runs the checks before it commits, so there is one write path to trust.
//
//   N = <repo>\outputs\python-tutor\windows\node.exe
//   N tools\codex-plugin.mjs review    --dir <worktree> [--base origin/main] [--profile review]
//   N tools\codex-plugin.mjs challenge --dir <worktree> [--base origin/main] [--profile review] --focus "question the retry design"
//   N tools\codex-plugin.mjs ask       --dir <worktree> [--profile deep] (--brief brief.md | --prompt "...") [--resume]
//   N tools\codex-plugin.mjs status|result|stop --dir <worktree>      (result takes --job <id>; stop before removing the worktree)
//   N tools\codex-plugin.mjs setup
//
// The wrapper builds the plugin's arguments itself from this closed set and passes nothing through, so there is no
// write mode, review gate or session transfer to guard. It runs the plugin with the repo's bundled node.exe and the
// Codex app's codex.exe first on PATH (the PC has no node there and an old codex), maps --profile to the plugin's
// --model/--effort, and adds a row per review, challenge or ask to codex-runs.csv next to the repo, as the dispatcher does.
import { spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, delimiter, dirname, join, resolve } from 'node:path'
import { findCodex, detectIssueNumber, ledgerRow, openLedger } from './codex-dispatch.mjs'

// Option name → takes a value. Each command accepts only its own options.
const options = { dir: true, base: true, profile: true, focus: true, brief: true, prompt: true, job: true, issue: true, resume: false }
const allowed = {
  setup: [], status: ['dir'], result: ['dir', 'job'], stop: ['dir'],
  review: ['dir', 'base', 'profile', 'issue'], challenge: ['dir', 'base', 'profile', 'focus', 'issue'],
  ask: ['dir', 'profile', 'brief', 'prompt', 'resume', 'issue']
}

export function parseArgs(argv) {
  const [command, ...rest] = argv
  if (!Object.hasOwn(allowed, command ?? '')) throw new Error('command must be one of: ' + Object.keys(allowed).join(', '))
  const opts = { command }
  for (let i = 0; i < rest.length; i++) {
    const key = rest[i].startsWith('--') ? rest[i].slice(2) : ''
    if (!allowed[command].includes(key)) throw new Error(command + ' does not take ' + rest[i])
    if (!options[key]) { opts[key] = true; continue }
    if (rest[i + 1] === undefined) throw new Error('missing value for --' + key)
    opts[key] = rest[++i]
  }
  if (command === 'ask' && !opts.brief === !opts.prompt) throw new Error('ask needs exactly one of --brief or --prompt')
  if (command === 'challenge' && !opts.focus) throw new Error('challenge needs --focus')
  return opts
}

// model and model_reasoning_effort from a two-line profile file. Reviews take a model but no effort.
export function parseProfile(toml) {
  const read = key => toml.match(new RegExp('^\\s*' + key + '\\s*=\\s*"([^"]+)"', 'm'))?.[1] ?? ''
  const model = read('model'), effort = read('model_reasoning_effort')
  if (!model) throw new Error('profile has no model line')
  return { model, effort }
}

export function profileFlags(toml, command) {
  const { model, effort } = parseProfile(toml)
  return ['--model', model, ...(effort && command === 'ask' ? ['--effort', effort] : [])]
}

// The companion's arguments. Free text goes after `--`, so the companion never reads it as an option.
export function companionArgs(opts, profile = []) {
  const dir = ['--cwd', opts.dir], base = ['--base', opts.base ?? 'origin/main']
  switch (opts.command) {
    case 'setup': return ['setup', '--json']
    case 'status': return ['status', '--all', ...dir]
    case 'result': return ['result', ...dir, ...(opts.job ? ['--', opts.job] : [])]
    case 'review': return ['review', '--wait', ...base, ...dir, ...profile]
    case 'challenge': return ['adversarial-review', '--wait', ...base, ...dir, ...profile, '--', opts.focus]
    case 'ask': return ['task', ...dir, ...profile, opts.resume ? '--resume-last' : '--fresh',
      ...(opts.brief ? ['--prompt-file', opts.brief] : ['--', opts.prompt])]
  }
  throw new Error('no companion command for ' + opts.command)
}

// Put these folders first on PATH, whatever the variable is called (Windows uses Path).
export function withPath(env, dirs) {
  const key = Object.keys(env).find(k => k.toUpperCase() === 'PATH') ?? 'PATH'
  const out = { ...env, [key]: [...dirs, env[key]].filter(Boolean).join(delimiter) }
  // The companion runs `codex app-server` through SHELL when it is set; cmd.exe sees our PATH as is.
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
  const opts = parseArgs(argv), started = Date.now()
  opts.dir = resolve(opts.dir ?? '.')
  if (opts.brief) opts.brief = resolve(opts.brief)
  const profileToml = opts.profile ? readFileSync(join(homedir(), '.codex', opts.profile + '.config.toml'), 'utf8') : ''
  const profileMeta = profileToml ? parseProfile(profileToml) : { model: 'default', effort: '' }
  const profile = profileToml ? profileFlags(profileToml, opts.command) : []
  const plugin = findPlugin(), codex = findCodex()
  const env = withPath({ ...process.env, CLAUDE_PLUGIN_ROOT: plugin }, [dirname(process.execPath), dirname(codex)])
  // Without a session id the plugin's SessionEnd hook stops the runtime but keeps finished jobs for result and --resume.
  delete env.CODEX_COMPANION_SESSION_ID
  const r = opts.command === 'stop'
    ? spawnSync(process.execPath, [join(plugin, 'scripts', 'session-lifecycle-hook.mjs'), 'SessionEnd'],
      { input: JSON.stringify({ cwd: opts.dir, hook_event_name: 'SessionEnd' }), stdio: ['pipe', 'inherit', 'inherit'], env, windowsHide: true })
    : spawnSync(process.execPath, [join(plugin, 'scripts', 'codex-companion.mjs'), ...companionArgs(opts, profile)], { stdio: 'inherit', env, windowsHide: true })
  const status = r.status ?? 1
  if (['review', 'challenge', 'ask'].includes(opts.command)) {
    const git = (...args) => spawnSync('git', args, { cwd: opts.dir, encoding: 'utf8', windowsHide: true }).stdout?.trim() ?? ''
    const common = git('rev-parse', '--path-format=absolute', '--git-common-dir')
    if (common) {
      const ledger = join(dirname(dirname(common)), 'codex-runs.csv'), seconds = Math.round((Date.now() - started) / 1000)
      // Reviews pass no effort, so the model's own default applies; record the profile's nominal effort for audit visibility.
      const effort = profile.includes('--effort')
        ? profile[profile.indexOf('--effort') + 1]
        : (profileMeta.effort ? 'default (profile:' + profileMeta.effort + ')' : 'default')
      const briefText = opts.brief && existsSync(opts.brief) ? readFileSync(opts.brief, 'utf8') : ''
      const issue = detectIssueNumber(opts.issue, opts.brief ?? '', briefText || opts.focus || opts.prompt || '')
      const commitSha = git('rev-parse', '--short', 'HEAD')
      const commandName = 'plugin-' + opts.command + (opts.resume ? '-resume' : '')
      const promptRef = opts.brief
        ? basename(opts.brief)
        : String(opts.focus ?? opts.prompt ?? '').replace(/\s+/g, ' ').trim().slice(0, 60)
      openLedger(ledger)
      appendFileSync(ledger, ledgerRow([
        new Date().toISOString(), git('rev-parse', '--abbrev-ref', 'HEAD'), opts.profile ?? 'default',
        profileMeta.model, 'not shown', seconds, '', seconds, 'plugin ' + opts.command + ', exit ' + status,
        '', '', effort, issue, commitSha, commandName, status, status === 0 ? '' : 'plugin', '', promptRef
      ]))
    }
  }
  return status
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (error) { console.error(error.message); process.exitCode = 2 }
}
