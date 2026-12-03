import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { changedPaths, checkArgv, inScope, ledgerHeader, ledgerRow, openLedger, parseArgs } from '../../../tools/codex-dispatch.mjs'

test('dispatcher reads its options and refuses a run without the required ones', () => {
  const opts = parseArgs(['--repo', 'C:\\r', '--branch', 'claude/x', '--profile', 'build', '--brief', 'b.md', '--allow', 'a/', '--allow', 'b.mjs', '--check', 'node x.mjs', '--no-push'])
  assert.deepEqual(opts, { repo: 'C:\\r', branch: 'claude/x', profile: 'build', brief: 'b.md', allow: ['a/', 'b.mjs'], check: ['node x.mjs'], push: false, resume: false })
  assert.throws(() => parseArgs(['--repo', 'r', '--branch', 'b', '--profile', 'p']), /--brief is required/)
  assert.throws(() => parseArgs(['--repo']), /missing value/)
})

test('dispatcher scope check covers renames, untracked files and prefixes', () => {
  const paths = changedPaths(' M public/a.mjs\0?? public/new/b.mjs\0R  public/c.mjs\0tests/old.mjs\0')
  assert.deepEqual(paths, ['public/a.mjs', 'public/new/b.mjs', 'public/c.mjs', 'tests/old.mjs'])
  const allow = ['public/a.mjs', 'public/new/', 'public/c.mjs']
  assert.deepEqual(paths.filter(p => !inScope(p, allow)), ['tests/old.mjs'])
  assert.equal(inScope('public/a.mjs.bak', allow), false)
})

test('dispatcher checks use the bundled node and expand a test glob', () => {
  const app = fileURLToPath(new URL('..', import.meta.url))
  const argv = checkArgv('node --test --test-concurrency=1 tests/codex-*.test.mjs "tools/check-content.mjs"', app, 'NODE')
  assert.deepEqual(argv, ['NODE', '--test', '--test-concurrency=1', 'tests/codex-dispatch.test.mjs', 'tools/check-content.mjs'])
})

test('dispatcher ledger rows quote fields that hold commas, quotes or newlines', () => {
  assert.equal(ledgerHeader.split(',').length, 12)
  assert.equal(ledgerRow(['a', 3, '', null, 'x, y', 'say "hi"']), 'a,3,,,"x, y","say ""hi"""\n')
})

test('the ledger gains an effort column without losing older rows', () => {
  const dir = mkdtempSync(join(tmpdir(), 'codex-ledger-'))
  const fresh = join(dir, 'fresh.csv'), old = join(dir, 'old.csv'), other = join(dir, 'other.csv')
  openLedger(fresh)
  assert.equal(readFileSync(fresh, 'utf8'), ledgerHeader)
  const oldHeader = ledgerHeader.replace(/,effort\n$/, '\n'), row = 'x,claude/a,build,m,1,2,3,4,committed,1,s\n'
  writeFileSync(old, oldHeader + row)
  openLedger(old)
  openLedger(old)
  assert.equal(readFileSync(old, 'utf8'), ledgerHeader + row)
  writeFileSync(other, 'something else\n' + row)
  openLedger(other)
  assert.equal(readFileSync(other, 'utf8'), 'something else\n' + row)
})
