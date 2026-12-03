// One-command Codex run on the owner's PC: worktree, codex exec, scope check, acceptance checks, commit, push, report.
// Lets a Claude Remote Control session start Codex with a single command instead of driving each step.
//
//   <repo>\outputs\python-tutor\windows\node.exe tools\codex-dispatch.mjs --repo C:\pd-snapshot\pythondesk ^
//     --branch claude/topic --profile build --brief brief.md [--issue 70] ^
//     --allow outputs/python-tutor/public/math-figures.mjs --allow outputs/python-tutor/public/math-model.mjs ^
//     --check "node tools/check-content.mjs" --root-check "node agent-forum/forum.mjs --check"
//
// --branch      branch to work on. Uses origin/<branch> if it exists, otherwise starts it from origin/main.
// --profile     Codex profile from ~/.codex/<profile>.config.toml (see CODEX-ON-PC.md).
// --brief       the task text. The standard footer (no GitHub writes, no commits) is appended.
// --issue       optional GitHub issue number for the ledger (auto-detected from brief if omitted).
// --allow       a path or a prefix ending in / that Codex may change. Repeatable. Anything else stops the run before commit.
// --check       a command run from outputs/python-tutor after Codex finishes. "node" means the bundled windows\node.exe,
//               and a * in an argument expands within its folder. Repeatable. All must pass before commit.
// --root-check  like --check, but run from the worktree root (for example `node agent-forum/forum.mjs --check`).
// --codex       path to codex.exe. Defaults to the newest Codex app install under WindowsApps.
// --no-push     commit but don't push.
// --resume      reuse the worktree an earlier run kept (stopped on scope or checks): skip Codex, redo scope, checks, commit.
// The report is printed as Markdown and saved next to the worktree as codex-report-<topic>.md.
// Codex's model, tokens and time are kept in codex-run-<topic>.json so --resume can still report them, and every run
// (including git/push/worktree errors) adds a row to codex-runs.csv next to the repo: the record used for routing audits.
import { spawnSync } from 'node:child_process'
import { appendFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

const footer = '\n\nNo GitHub writes. Don\'t commit. Don\'t change the tests. Report in your final message only: what you changed, ' +
  'what you ran with its result, and anything you were unsure about.'

export function parseArgs(argv) {
  const opts = { allow: [], check: [], push: true, resume: false }
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, '')
    if (key === 'no-push') { opts.push = false; continue }
    if (key === 'resume') { opts.resume = true; continue }
    const value = argv[++i]
    if (value === undefined) throw new Error('missing value for --' + key)
    if (key === 'allow' || key === 'check') opts[key].push(value)
    else if (key === 'root-check') (opts.rootCheck ??= []).push(value)
    else opts[key] = value
  }
  for (const need of ['repo', 'branch', 'profile', 'brief']) if (!opts[need]) throw new Error('--' + need + ' is required')
  return opts
}

// A changed path is in scope when it equals an allowed path or starts with an allowed prefix ending in /.
export const inScope = (path, allow) => allow.some(a => a.endsWith('/') ? path.startsWith(a) : path === a)

// Paths from `git status --porcelain=v1 -z --untracked-files=all`, including both sides of a rename.
export function changedPaths(porcelainZ) {
  const out = [], parts = porcelainZ.split('\0').filter(Boolean)
  for (let i = 0; i < parts.length; i++) {
    const status = parts[i].slice(0, 2)
    out.push(parts[i].slice(3))
    if (status.includes('R') || status.includes('C')) out.push(parts[++i])
  }
  return out
}

// Split a check command on spaces, honouring double quotes, and expand a * inside one folder.
export function checkArgv(command, cwd, node) {
  const words = command.match(/"[^"]*"|\S+/g).map(w => w.replace(/^"|"$/g, ''))
  if (words[0] === 'node') words[0] = node
  return words.flatMap(word => {
    if (!word.includes('*')) return [word]
    const folder = dirname(word), pattern = new RegExp('^' + basename(word).split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$')
    return readdirSync(join(cwd, folder)).filter(f => pattern.test(f)).sort().map(f => folder + '/' + f)
  })
}

export function parseTokens(output) {
  const raw = String(output ?? '').match(/tokens used:?\s*\n?\s*([\d,]+)/i)?.[1]
    ?? String(output ?? '').match(/total_tokens["']?\s*[:=]\s*([\d,]+)/i)?.[1]
  return raw ? raw.replace(/,/g, '') : 'not shown'
}

export function detectIssueNumber(explicitIssue, briefPath = '', briefText = '') {
  const direct = String(explicitIssue ?? '').replace(/^#/, '').trim()
  if (/^\d+$/.test(direct)) return direct
  const fromPath = basename(String(briefPath ?? '')).match(/(?:^|[^\d])issue[-_#]?(\d+)(?:[^\d]|$)/i)?.[1]
  if (fromPath) return fromPath
  const fromText = String(briefText ?? '').slice(0, 600).match(/\b(?:issue|closes|refs)\s+#(\d+)\b/i)?.[1]
  return fromText ?? ''
}

// Listing WindowsApps needs rights a normal user lacks (EPERM), so ask PowerShell where the Codex app lives.
export function findCodex() {
  const root = 'C:\\Program Files\\WindowsApps'
  let apps = []
  try { apps = readdirSync(root).filter(d => d.startsWith('OpenAI.Codex_')).sort().reverse().map(d => join(root, d)) } catch {}
  if (!apps.length) {
    const ps = spawnSync('powershell', ['-NoProfile', '-Command', '(Get-AppxPackage -Name OpenAI.Codex).InstallLocation'], { encoding: 'utf8', windowsHide: true })
    apps = (ps.stdout ?? '').split(/\r?\n/).map(s => s.trim()).filter(Boolean)
  }
  for (const app of apps) {
    const exe = join(app, 'app', 'resources', 'codex.exe')
    if (existsSync(exe)) return exe
  }
  throw new Error('codex.exe not found; pass --codex')
}

function run(cmd, args, options = {}) {
  const started = Date.now()
  const result = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true, ...options })
  return { ...result, seconds: Math.round((Date.now() - started) / 1000), out: (result.stdout ?? '') + (result.stderr ?? '') }
}

function git(cwd, ...args) {
  const r = run('git', args, { cwd })
  if (r.status !== 0) throw new Error('git ' + args.join(' ') + ' failed:\n' + r.out)
  return r.stdout.trim()
}

// One CSV row per run. Quotes a field that holds a comma, quote or newline.
// New audit columns are appended at the end so older rows (11- or 12-col) keep lining up;
// openLedger upgrades any prefix header in place without rewriting existing rows.
export const ledgerHeader = 'finished,branch,profile,model,tokens,codex_s,checks_s,total_s,result,files,shortstat,effort,issue,commit,command,exit_code,failure_stage,job_id,prompt_ref\n'
export function openLedger(path) {
  if (!existsSync(path)) return writeFileSync(path, ledgerHeader)
  const text = readFileSync(path, 'utf8')
  if (!text.trim()) return writeFileSync(path, ledgerHeader)
  const nl = text.indexOf('\n')
  const first = nl >= 0 ? text.slice(0, nl + 1) : text
  if (first !== ledgerHeader && ledgerHeader.startsWith(first.trimEnd() + ',')) {
    writeFileSync(path, ledgerHeader + (nl >= 0 ? text.slice(nl + 1) : ''))
  }
}
export const ledgerRow = fields => fields.map(f => {
  const s = String(f ?? '')
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}).join(',') + '\n'

// The stash stack is shared by every worktree and session, so handle our own entry by its SHA, never by position.
function stashOwn(tree, tag) {
  git(tree, 'stash', 'push', '--include-untracked', '-m', tag)
  const line = git(tree, 'stash', 'list', '--format=%H %gs').split('\n').find(l => l.endsWith(': ' + tag))
  if (!line) throw new Error('stash entry "' + tag + '" not found')
  return line.split(' ')[0]
}
function dropOwn(tree, sha) {
  const ref = git(tree, 'stash', 'list', '--format=%H %gd').split('\n').find(l => l.startsWith(sha + ' '))?.split(' ')[1]
  if (ref) git(tree, 'stash', 'drop', ref)
}

const remoteTip = (repo, branch) => run('git', ['rev-parse', '--verify', '--quiet', 'origin/' + branch], { cwd: repo }).stdout?.trim() || ''

const tail = (text, lines) => text.trimEnd().split('\n').slice(-lines).join('\n')

export function main(argv) {
  const opts = parseArgs(argv), started = Date.now()
  const topic = opts.branch.replace(/^[^/]+\//, '').replace(/[^\w.-]/g, '-')
  const tree = join(dirname(opts.repo), 'pythondesk-' + topic)
  const node = join(opts.repo, 'outputs', 'python-tutor', 'windows', 'node.exe')
  let model = 'not shown', effort = 'not shown', tokens = 'not shown', codexSeconds = '', checkSeconds = 0, changed = [], shortstat = '', commitSha = ''
  let stage = 'worktree'
  const briefText = existsSync(opts.brief) ? readFileSync(opts.brief, 'utf8') : ''
  const issue = detectIssueNumber(opts.issue, opts.brief, briefText)
  const commandName = opts.resume ? 'dispatch-resume' : 'dispatch'
  const promptRef = basename(opts.brief)
  const meta = join(dirname(opts.repo), 'codex-run-' + topic + '.json')
  const last = join(dirname(opts.repo), 'codex-last-' + topic + '.md')
  const stdoutLog = join(dirname(opts.repo), 'codex-stdout-' + topic + '.log')
  const ledger = join(dirname(opts.repo), 'codex-runs.csv')
  const report = ['## Codex dispatch: ' + opts.branch, '']
  const finish = (ok, reason, failureStage = '', exitCode = ok ? 0 : 1) => {
    const cleanReason = String(reason ?? '').replace(/\s+/g, ' ').trim().slice(0, 200)
    openLedger(ledger)
    appendFileSync(ledger, ledgerRow([
      new Date().toISOString(), opts.branch, opts.profile, model, tokens, codexSeconds, checkSeconds,
      Math.round((Date.now() - started) / 1000),
      (opts.resume ? 'resumed, ' : '') + (ok ? 'committed' : 'stopped') + (cleanReason ? ', ' + cleanReason : ''),
      changed.length, shortstat, effort, issue, commitSha, commandName, exitCode, failureStage, '', promptRef
    ]))
    report.push('', '**Result:** ' + (ok ? 'committed' : 'stopped') + (cleanReason ? ', ' + cleanReason : '') + ' · total ' + Math.round((Date.now() - started) / 1000) + ' s')
    const text = report.join('\n')
    writeFileSync(join(dirname(opts.repo), 'codex-report-' + topic + '.md'), text)
    console.log(text)
    return ok ? 0 : (exitCode || 1)
  }

  try {
    let base
    if (opts.resume) {
      if (!existsSync(tree)) throw new Error('--resume: no kept worktree at ' + tree)
      // Bring the kept worktree up to the branch tip, in case it moved while the run was stopped.
      git(opts.repo, 'fetch', 'origin')
      // A branch that a stopped run created has no remote tip yet; then keep the local HEAD as it is.
      const tip = remoteTip(opts.repo, opts.branch)
      if (tip && git(tree, 'rev-parse', 'HEAD') !== tip) {
        // Check before stashing, so a branch that can't fast-forward leaves the kept edits where they are.
        if (run('git', ['merge-base', '--is-ancestor', 'HEAD', tip], { cwd: tree }).status !== 0)
          throw new Error('--resume: ' + opts.branch + ' has diverged from origin; the kept edits are untouched in ' + tree)
        const own = stashOwn(tree, 'codex-dispatch ' + topic + ' ' + started)
        git(tree, 'merge', '--ff-only', 'origin/' + opts.branch)
        git(tree, 'stash', 'apply', own)
        dropOwn(tree, own)
      }
      base = git(tree, 'rev-parse', 'HEAD')
      if (existsSync(meta)) ({ model, effort = 'not shown', tokens, codexSeconds } = JSON.parse(readFileSync(meta, 'utf8')))
      report.push('- Resumed the kept worktree at `' + base.slice(0, 7) + '`; Codex not rerun', '- Profile: `' + opts.profile + '`',
        '- Codex (earlier run): ' + (codexSeconds === '' ? 'time not recorded' : codexSeconds + ' s') + ', model ' + model + ', effort ' + effort + ', tokens ' + tokens)
      if (existsSync(last)) report.push('', '### Codex final message', '', readFileSync(last, 'utf8').trim())
    } else {
      // 1. Worktree on the branch. Remove a stale one from an interrupted run first.
      git(opts.repo, 'fetch', 'origin')
      git(opts.repo, 'worktree', 'prune')
      // Never discard work: a kept worktree with changes must be finished with --resume or cleared by hand.
      if (existsSync(tree)) {
        if (run('git', ['status', '--porcelain'], { cwd: tree }).stdout.trim())
          throw new Error('worktree ' + tree + ' has uncommitted changes; finish it with --resume or clear it by hand')
        git(opts.repo, 'worktree', 'remove', tree)
      }
      const tip = remoteTip(opts.repo, opts.branch)
      const local = run('git', ['rev-parse', '--verify', '--quiet', 'refs/heads/' + opts.branch], { cwd: opts.repo }).status === 0
      const remote = Boolean(tip)
      if (local) {
        // Reuse the local branch (it may hold an unpushed commit) and only fast-forward it; never reset it.
        git(opts.repo, 'worktree', 'add', tree, opts.branch)
        if (tip) git(tree, 'merge', '--ff-only', tip)
      } else {
        git(opts.repo, 'worktree', 'add', '-b', opts.branch, tree, remote ? 'origin/' + opts.branch : 'origin/main')
      }
      base = git(tree, 'rev-parse', 'HEAD')
      report.push('- Base: `' + base.slice(0, 7) + '`' + (remote ? '' : ' (new branch from main)'), '- Profile: `' + opts.profile + '`')

      // 2. Codex.
      stage = 'codex'
      const codex = opts.codex ?? findCodex()
      const brief = readFileSync(opts.brief, 'utf8') + footer
      const cx = run(codex, ['exec', '-p', opts.profile, '--sandbox', 'workspace-write', '-C', tree, '-o', last, '-'], { input: brief, timeout: 3 * 60 * 60 * 1000 })
      model = cx.out.match(/^model:\s*(.+)$/m)?.[1]?.trim() ?? 'not shown'
      effort = cx.out.match(/^reasoning effort:\s*(.+)$/m)?.[1]?.trim() ?? 'not shown'
      tokens = parseTokens(cx.out)
      codexSeconds = cx.seconds
      writeFileSync(meta, JSON.stringify({ model, effort, tokens, codexSeconds }))
      if (cx.status !== 0 || model === 'not shown' || tokens === 'not shown') {
        writeFileSync(stdoutLog, cx.out)
      }
      report.push('- Codex: exit ' + cx.status + ', ' + cx.seconds + ' s, model ' + model + ', effort ' + effort + ', tokens ' + tokens)
      report.push('', '### Codex final message', '', existsSync(last) ? readFileSync(last, 'utf8').trim() : tail(cx.out, 40))
      if (cx.status !== 0) return finish(false, 'codex exited ' + cx.status, 'codex', cx.status ?? 1)
    }

    // 3. Scope.
    stage = 'scope'
    // Read the raw output: git() trims, which would eat the leading space of " M path".
    changed = changedPaths(run('git', ['status', '--porcelain=v1', '-z', '--untracked-files=all'], { cwd: tree }).stdout)
    const outside = changed.filter(p => !inScope(p, opts.allow))
    report.push('', '### Changed files', '', ...changed.map(p => '- `' + p + '`' + (inScope(p, opts.allow) ? '' : ' **outside scope**')))
    if (!changed.length) return finish(false, 'Codex changed nothing', 'empty', 1)
    if (outside.length) return finish(false, 'files outside scope; worktree kept at ' + tree, 'scope', 1)

    // 4. Checks, outside the sandbox.
    stage = 'checks'
    const app = join(tree, 'outputs', 'python-tutor')
    const checks = [
      ...opts.check.map(command => ({ command, cwd: app, label: '' })),
      ...(opts.rootCheck ?? []).map(command => ({ command, cwd: tree, label: ' (root)' }))
    ]
    report.push('', '### Checks', '')
    let passed = true
    for (const { command, cwd, label } of checks) {
      const [cmd, ...args] = checkArgv(command, cwd, node)
      const r = run(cmd, args, { cwd })
      checkSeconds += r.seconds
      const summary = r.out.match(/^# (pass|fail) \d+$/gm)?.join(', ') ?? tail(r.out, 1)
      report.push('- `' + command + '`' + label + ': ' + (r.status === 0 ? 'passed' : 'FAILED') + ' (' + r.seconds + ' s) ' + summary)
      if (r.status !== 0) { passed = false; report.push('', '```', tail(r.out, 30), '```') }
    }
    if (!passed) return finish(false, 'checks failed; worktree kept at ' + tree, 'checks', 1)

    // 5. Commit and push without force.
    stage = 'commit'
    git(tree, 'add', '--', ...changed)
    const allCheckLabels = [...opts.check, ...(opts.rootCheck ?? [])]
    git(tree, 'commit', '-m', 'Codex (' + opts.profile + ', ' + model + ', ' + effort + '): ' + promptRef + '\n\nRun by tools/codex-dispatch.mjs. Checks: ' + allCheckLabels.join('; '))
    const sha = git(tree, 'rev-parse', 'HEAD')
    commitSha = sha.slice(0, 7)
    shortstat = git(tree, 'diff', '--shortstat', base, sha)
    report.push('', '### Commit', '', '`' + commitSha + '` ' + shortstat)
    if (opts.push) {
      stage = 'push'
      git(tree, 'push', 'origin', 'HEAD:refs/heads/' + opts.branch)
    }
    stage = 'cleanup'
    git(opts.repo, 'worktree', 'remove', tree)
    return finish(true, opts.push ? 'pushed' : 'not pushed', '', 0)
  } catch (error) {
    report.push('', '### Error (' + stage + ')', '', '```', String(error?.message ?? error), '```')
    return finish(false, stage + ' error: ' + String(error?.message ?? error).split(/\r?\n/)[0], stage, 1)
  }
}

if (process.argv[1] && import.meta.url.endsWith(basename(process.argv[1]))) {
  try { process.exitCode = main(process.argv.slice(2)) } catch (error) { console.error(error.message); process.exitCode = 2 }
}

