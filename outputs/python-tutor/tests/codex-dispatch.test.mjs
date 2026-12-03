import assert from 'node:assert/strict'
import test from 'node:test'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  changedPaths,
  checkArgv,
  detectIssueNumber,
  inScope,
  ledgerHeader,
  ledgerRow,
  main,
  openLedger,
  parseArgs,
  parseTokens
} from '../../../tools/codex-dispatch.mjs'

test('dispatcher reads its options and refuses a run without the required ones', () => {
  const opts = parseArgs(['--repo', 'C:\\r', '--branch', 'claude/x', '--profile', 'build', '--brief', 'b.md', '--allow', 'a/', '--allow', 'b.mjs', '--check', 'node x.mjs', '--no-push'])
  assert.deepEqual(opts, { repo: 'C:\\r', branch: 'claude/x', profile: 'build', brief: 'b.md', allow: ['a/', 'b.mjs'], check: ['node x.mjs'], push: false, resume: false })
  const withRoot = parseArgs(['--repo', 'r', '--branch', 'b', '--profile', 'p', '--brief', 'f.md', '--issue', '70', '--root-check', 'node agent-forum/forum.mjs --check'])
  assert.deepEqual(withRoot.rootCheck, ['node agent-forum/forum.mjs --check'])
  assert.equal(withRoot.issue, '70')
  assert.throws(() => parseArgs(['--repo', 'r', '--branch', 'b', '--profile', 'p']), /--brief is required/)
  assert.throws(() => parseArgs(['--repo']), /missing value/)
})

test('dispatcher parses numeric tokens cleanly and detects issue numbers from args, filenames, or briefs', () => {
  assert.equal(parseTokens('tokens used\n70,123'), '70123')
  assert.equal(parseTokens('{"total_tokens": 4200}'), '4200')
  assert.equal(parseTokens('no usage'), 'not shown')
  assert.equal(detectIssueNumber('#70', 'b.md', ''), '70')
  assert.equal(detectIssueNumber('', 'brief-issue-71.md', ''), '71')
  assert.equal(detectIssueNumber('', 'task.md', 'Closes #44 in this PR'), '44')
  assert.equal(detectIssueNumber('', 'task.md', 'No issue reference'), '')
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
  assert.equal(ledgerHeader.split(',').length, 19)
  assert.equal(ledgerRow(['a', 3, '', null, 'x, y', 'say "hi"']), 'a,3,,,"x, y","say ""hi"""\n')
})

test('the ledger upgrades 11-col, 12-col, and empty files without losing older rows', () => {
  const dir = mkdtempSync(join(tmpdir(), 'codex-ledger-'))
  const fresh = join(dir, 'fresh.csv'), old11 = join(dir, 'old11.csv'), old12 = join(dir, 'old12.csv'), empty = join(dir, 'empty.csv'), other = join(dir, 'other.csv')
  openLedger(fresh)
  assert.equal(readFileSync(fresh, 'utf8'), ledgerHeader)

  const header11 = 'finished,branch,profile,model,tokens,codex_s,checks_s,total_s,result,files,shortstat\n'
  const header12 = 'finished,branch,profile,model,tokens,codex_s,checks_s,total_s,result,files,shortstat,effort\n'
  const row = 'x,claude/a,build,m,1,2,3,4,committed,1,s\n'
  writeFileSync(old11, header11 + row)
  openLedger(old11)
  openLedger(old11)
  assert.equal(readFileSync(old11, 'utf8'), ledgerHeader + row)

  writeFileSync(old12, header12 + row)
  openLedger(old12)
  assert.equal(readFileSync(old12, 'utf8'), ledgerHeader + row)

  writeFileSync(empty, '')
  openLedger(empty)
  assert.equal(readFileSync(empty, 'utf8'), ledgerHeader)

  writeFileSync(other, 'something else\n' + row)
  openLedger(other)
  assert.equal(readFileSync(other, 'utf8'), 'something else\n' + row)
})

test('dispatcher still logs to codex-runs.csv and writes a report when a git/worktree step throws', () => {
  const parent = mkdtempSync(join(tmpdir(), 'codex-err-'))
  const fakeRepo = join(parent, 'repo')
  const brief = join(parent, 'issue-99.md')
  writeFileSync(brief, 'Task for issue #99\n')
  const log = console.log
  console.log = () => {}
  let code
  try {
    code = main(['--repo', fakeRepo, '--branch', 'codex/test-err', '--profile', 'build', '--brief', brief, '--resume'])
  } finally {
    console.log = log
  }
  assert.equal(code, 1)
  const csv = readFileSync(join(parent, 'codex-runs.csv'), 'utf8')
  assert.match(csv, /codex\/test-err/)
  assert.match(csv, /,99,,dispatch-resume,1,worktree,,issue-99\.md\n$/)
  const report = readFileSync(join(parent, 'codex-report-test-err.md'), 'utf8')
  assert.match(report, /### Error \(worktree\)/)
})

