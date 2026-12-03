import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import test from 'node:test'
import { findPlugin, profileFlags, refusal, splitArgs, targetCwd, withPath } from '../../../tools/codex-plugin.mjs'

test('plugin wrapper keeps its own options and passes the rest to the companion', () => {
  const { own, rest } = splitArgs(['task', '--profile', 'deep', '-C', 'wt', '--write', 'find the leak'])
  assert.deepEqual(own, { profile: 'deep' })
  assert.deepEqual(rest, ['task', '-C', 'wt', '--write', 'find the leak'])
  assert.throws(() => splitArgs([]), /companion command/)
  assert.throws(() => splitArgs(['task', '--profile']), /missing value/)
  const here = process.cwd()
  assert.equal(targetCwd(rest, here), join(here, 'wt'))
  assert.equal(targetCwd(['status'], here), here)
  assert.equal(targetCwd(['task', '-C wt --write'], here), join(here, 'wt'))
})

test('plugin wrapper turns a Codex profile file into model and effort flags', () => {
  assert.deepEqual(profileFlags('model = "gpt-6.2-sol"\nmodel_reasoning_effort = "medium"\n'), ['--model', 'gpt-6.2-sol', '--effort', 'medium'])
  assert.deepEqual(profileFlags('model = "gpt-6.2-sol"\nmodel_reasoning_effort = "high"', 'review'), ['--model', 'gpt-6.2-sol'])
  assert.deepEqual(profileFlags('# chore\nmodel="gpt-6-luna"'), ['--model', 'gpt-6-luna'])
  assert.throws(() => profileFlags('model_reasoning_effort = "low"'), /no model/)
})

test('plugin wrapper refuses the review gate and Codex writes in the launcher checkout', () => {
  assert.match(refusal(['setup', '--enable-review-gate'], false), /review gate/)
  assert.match(refusal(['task', '--write', 'fix it'], true), /worktree/)
  assert.equal(refusal(['task', '--write', 'fix it'], false), '')
  assert.equal(refusal(['task', 'why does this fail'], true), '')
  assert.equal(refusal(['review', '--base', 'origin/main'], true), '')
  assert.match(refusal(['task', '--write', 'x'], null), /could not confirm/)
  assert.match(refusal(['task', '--cwd=wt', '--write', 'x'], false), /without =/)
  assert.match(refusal(['task', '--write=true', 'x'], true), /without =/)
  assert.match(refusal(['setup', '--enable-review-gate=true'], false), /without =/)
  assert.match(refusal(['task', '-C', 'wt', '--cwd', '.', '--write', 'x'], false), /once/)
  assert.match(refusal(['task', '--write fix it'], true), /launcher checkout/)
})

test('plugin wrapper puts bundled node and codex first on PATH, keeping the variable name', () => {
  const env = withPath({ Path: 'C:\\old' }, ['C:\\node', 'C:\\codex'])
  assert.equal(env.Path, ['C:\\node', 'C:\\codex', 'C:\\old'].join(delimiter))
  assert.equal(env.PATH, undefined)
  assert.equal(withPath({}, ['a']).PATH, 'a')
})

test('plugin wrapper finds the newest cached plugin copy', () => {
  const home = mkdtempSync(join(tmpdir(), 'codex-plugin-'))
  assert.throws(() => findPlugin(home), /claude plugin install/)
  for (const v of ['1.0.6', '1.0.10']) {
    mkdirSync(join(home, '.claude/plugins/cache/openai-codex/codex', v, 'scripts'), { recursive: true })
    writeFileSync(join(home, '.claude/plugins/cache/openai-codex/codex', v, 'scripts/codex-companion.mjs'), '')
  }
  assert.equal(findPlugin(home), join(home, '.claude/plugins/cache/openai-codex/codex/1.0.10'))
})
