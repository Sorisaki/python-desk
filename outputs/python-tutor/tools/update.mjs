// Brings this checkout up to date with GitHub main before Python Desk starts.
// GitHub is the source of truth; a local copy only follows it. The update is
// skipped (and the copy on disk starts as it is) when it could lose work or
// cannot be done safely: no Git, a ZIP copy, another branch, local edits,
// local commits that are not on GitHub, or no network.
//
// Exit codes: 0 = up to date or skipped, 10 = a fast-forward is ready and the
// caller must apply it (see --apply). Windows launchers apply it themselves
// after this Node process exits, so Git can replace windows/node.exe and the
// launcher script while neither is in use.
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const apply = process.argv.includes('--apply')
const READY = 10

export function git(args, { cwd = here, timeout = 30000 } = {}) {
  return new Promise(resolve => execFile('git', args, {
    cwd, timeout, windowsHide: true,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' }
  }, (error, stdout, stderr) => resolve({ ok: !error, out: String(stdout).trim(), err: String(stderr).trim(), missing: error?.code === 'ENOENT' })))
}

export async function checkForUpdate({ cwd = here, branch = 'main', remote = 'origin' } = {}) {
  const top = await git(['rev-parse', '--show-toplevel'], { cwd })
  if (top.missing) return { action: 'skip', reason: 'Git is not installed, so this copy starts without checking GitHub for updates.' }
  if (!top.ok) return { action: 'skip', reason: 'This copy is not a Git checkout, so it starts without checking GitHub for updates.' }
  const head = await git(['symbolic-ref', '--quiet', '--short', 'HEAD'], { cwd })
  if (head.out !== branch) {
    return { action: 'skip', reason: `This checkout is on ${head.out || 'a detached commit'}, not ${branch}, so it was not updated.` }
  }
  const dirty = await git(['status', '--porcelain', '--untracked-files=no'], { cwd })
  if (!dirty.ok) return { action: 'skip', reason: 'Git could not read this checkout, so it was not updated.' }
  if (dirty.out) {
    const count = dirty.out.split('\n').length
    return { action: 'skip', reason: `${count} tracked file${count === 1 ? ' has' : 's have'} local edits, so this copy was not updated. Commit them to GitHub or discard them to resume updates.` }
  }
  const fetched = await git(['-c', 'http.lowSpeedLimit=1000', '-c', 'http.lowSpeedTime=20', 'fetch', '--quiet', remote, branch], { cwd })
  if (!fetched.ok) return { action: 'skip', reason: 'GitHub could not be reached, so the copy on this computer starts as it is.' }
  const local = (await git(['rev-parse', 'HEAD'], { cwd })).out
  const target = (await git(['rev-parse', 'FETCH_HEAD'], { cwd })).out
  if (!local || !target) return { action: 'skip', reason: 'Git could not compare this copy with GitHub, so it was not updated.' }
  if (local === target) return { action: 'current', from: local, to: target }
  const behind = await git(['merge-base', '--is-ancestor', local, target], { cwd })
  if (!behind.ok) {
    return { action: 'skip', reason: `This copy has commits that are not on GitHub ${branch}, so it was not updated. Push them or reset ${branch} to GitHub.` }
  }
  const count = Number((await git(['rev-list', '--count', local + '..' + target], { cwd })).out) || 0
  return { action: 'update', from: local, to: target, count }
}

export async function applyUpdate(target, { cwd = here } = {}) {
  return (await git(['merge', '--ff-only', '--quiet', target], { cwd })).ok
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const result = await checkForUpdate()
  if (result.action === 'skip') console.log(result.reason)
  else if (result.action === 'current') console.log('Python Desk matches GitHub main (' + result.to.slice(0, 7) + ').')
  else {
    const summary = `${result.count} new change${result.count === 1 ? '' : 's'} on GitHub (${result.from.slice(0, 7)} -> ${result.to.slice(0, 7)})`
    if (!apply) {
      console.log('Updating Python Desk: ' + summary + '.')
      process.exitCode = READY
    } else if (await applyUpdate(result.to)) {
      console.log('Updated Python Desk: ' + summary + '.')
    } else {
      console.log('The update could not be applied, so the copy on this computer starts as it is.')
    }
  }
}
