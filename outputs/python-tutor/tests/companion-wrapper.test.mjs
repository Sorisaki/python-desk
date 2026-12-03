import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'
import test from 'node:test'
import { companionArgs, findPlugin, parseArgs, parseProfile, profileFlags, withPath } from '../../../tools/codex-plugin.mjs'

test('plugin wrapper accepts only its closed set of commands and options', () => {
  assert.deepEqual(parseArgs(['ask', '--dir', 'wt', '--profile', 'deep', '--prompt', 'why does it fail', '--resume', '--issue', '70']),
    { command: 'ask', dir: 'wt', profile: 'deep', prompt: 'why does it fail', resume: true, issue: '70' })
  for (const argv of [['task', '--write'], ['transfer'], ['setup', '--enable-review-gate'], ['setup', '--issue', '1'], ['ask', '--dir', 'wt', '--write', '--prompt', 'x'],
    ['ask', '--dir', 'wt', '-C', 'x', '--prompt', 'x'], ['review', '--cwd=x'], ['review', '--focus', 'x'], ['constructor'], []])
    assert.throws(() => parseArgs(argv), /does not take|must be one of/, argv.join(' '))
  assert.throws(() => parseArgs(['ask', '--dir', 'wt']), /exactly one/)
  assert.throws(() => parseArgs(['ask', '--brief', 'b.md', '--prompt', 'x']), /exactly one/)
  assert.throws(() => parseArgs(['challenge', '--dir', 'wt']), /needs --focus/)
  assert.throws(() => parseArgs(['review', '--base']), /missing value/)
})

test('plugin wrapper builds read-only companion arguments with free text after --', () => {
  const p = ['--model', 'gpt-6.2-sol']
  assert.deepEqual(companionArgs({ command: 'review', dir: 'W', issue: '70' }, p), ['review', '--wait', '--base', 'origin/main', '--cwd', 'W', '--model', 'gpt-6.2-sol'])
  assert.deepEqual(companionArgs({ command: 'challenge', dir: 'W', base: 'origin/x', focus: '--write everything', issue: '70' }),
    ['adversarial-review', '--wait', '--base', 'origin/x', '--cwd', 'W', '--', '--write everything'])
  assert.deepEqual(companionArgs({ command: 'ask', dir: 'W', prompt: '--write -C C:\\main', issue: '70' }), ['task', '--cwd', 'W', '--fresh', '--', '--write -C C:\\main'])
  assert.deepEqual(companionArgs({ command: 'ask', dir: 'W', brief: 'B', resume: true }), ['task', '--cwd', 'W', '--resume-last', '--prompt-file', 'B'])
  assert.deepEqual(companionArgs({ command: 'result', dir: 'W', job: 'task-1' }), ['result', '--cwd', 'W', '--', 'task-1'])
  for (const command of ['setup', 'status', 'result', 'review', 'challenge', 'ask']) {
    const args = companionArgs({ command, dir: 'W', focus: '--write', prompt: '--write', issue: '70' }), end = args.indexOf('--')
    assert.ok(!args.slice(0, end < 0 ? undefined : end).some(a => /write|review-gate|issue/.test(a)), command)
  }
})

test('plugin wrapper turns a Codex profile file into model and effort flags', () => {
  assert.deepEqual(parseProfile('model = "gpt-6.2-sol"\nmodel_reasoning_effort = "high"\n'), { model: 'gpt-6.2-sol', effort: 'high' })
  assert.deepEqual(profileFlags('model = "gpt-6.2-sol"\nmodel_reasoning_effort = "medium"\n', 'ask'), ['--model', 'gpt-6.2-sol', '--effort', 'medium'])
  assert.deepEqual(profileFlags('model = "gpt-6.2-sol"\nmodel_reasoning_effort = "high"', 'review'), ['--model', 'gpt-6.2-sol'])
  assert.throws(() => profileFlags('model_reasoning_effort = "low"', 'ask'), /no model/)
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
