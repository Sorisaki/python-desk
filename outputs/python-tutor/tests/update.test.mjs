import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, realpath, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { applyUpdate, checkForUpdate, git } from '../tools/update.mjs'

const identity = ['-c', 'user.name=Python Desk test', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false']

async function sh(cwd, ...args) {
  const result = await git([...identity, ...args], { cwd })
  assert.ok(result.ok, args.join(' ') + ': ' + result.err)
  return result.out
}

async function commit(cwd, file, text) {
  await writeFile(path.join(cwd, file), text)
  await sh(cwd, 'add', file)
  await sh(cwd, 'commit', '--quiet', '-m', 'Change ' + file)
}

// A bare "GitHub" repository, a publisher clone that pushes to it, and the learner's clone.
async function setup(t) {
  const root = await mkdtemp(path.join(await realpath(tmpdir()), 'python-desk-update-test-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const remote = path.join(root, 'remote.git')
  const publisher = path.join(root, 'publisher')
  const learner = path.join(root, 'learner')
  await sh(root, 'init', '--quiet', '--bare', '--initial-branch=main', remote)
  await sh(root, 'clone', '--quiet', remote, publisher)
  await sh(publisher, 'checkout', '--quiet', '-b', 'main')
  await commit(publisher, 'lesson.txt', 'one\n')
  await sh(publisher, 'push', '--quiet', 'origin', 'main')
  await sh(root, 'clone', '--quiet', remote, learner)
  return { root, remote, publisher, learner }
}

test('a clean checkout behind GitHub main fast-forwards, then reports current', async t => {
  const { publisher, learner } = await setup(t)
  assert.equal((await checkForUpdate({ cwd: learner })).action, 'current')
  await commit(publisher, 'lesson.txt', 'two\n')
  await commit(publisher, 'figure.txt', 'new\n')
  await sh(publisher, 'push', '--quiet', 'origin', 'main')
  const pending = await checkForUpdate({ cwd: learner })
  assert.equal(pending.action, 'update')
  assert.equal(pending.count, 2)
  assert.ok(await applyUpdate(pending.to, { cwd: learner }))
  assert.equal(await sh(learner, 'rev-parse', 'HEAD'), await sh(publisher, 'rev-parse', 'HEAD'))
  assert.equal((await checkForUpdate({ cwd: learner })).action, 'current')
})

test('updates are skipped when they could lose work or cannot reach GitHub', async t => {
  const { root, remote, publisher, learner } = await setup(t)
  await commit(publisher, 'lesson.txt', 'two\n')
  await sh(publisher, 'push', '--quiet', 'origin', 'main')

  await writeFile(path.join(learner, 'lesson.txt'), 'my edit\n')
  const dirty = await checkForUpdate({ cwd: learner })
  assert.equal(dirty.action, 'skip')
  assert.match(dirty.reason, /1 tracked file has local edits/)
  await sh(learner, 'checkout', '--quiet', '--', 'lesson.txt')

  await writeFile(path.join(learner, 'notes.txt'), 'untracked scratch\n')
  assert.equal((await checkForUpdate({ cwd: learner })).action, 'update')

  await sh(learner, 'checkout', '--quiet', '-b', 'experiment')
  assert.match((await checkForUpdate({ cwd: learner })).reason, /on experiment, not main/)
  await sh(learner, 'checkout', '--quiet', 'main')

  await commit(learner, 'local.txt', 'unpushed\n')
  assert.match((await checkForUpdate({ cwd: learner })).reason, /commits that are not on GitHub main/)
  await sh(learner, 'reset', '--quiet', '--hard', 'HEAD~1')

  await sh(learner, 'remote', 'set-url', 'origin', path.join(root, 'missing.git'))
  assert.match((await checkForUpdate({ cwd: learner })).reason, /GitHub could not be reached/)
  await sh(learner, 'remote', 'set-url', 'origin', remote)

  const plain = path.join(root, 'zip-copy')
  await sh(root, 'init', '--quiet', plain)
  await rm(path.join(plain, '.git'), { recursive: true })
  assert.match((await checkForUpdate({ cwd: plain })).reason, /not a Git checkout/)
})
