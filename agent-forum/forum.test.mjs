import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { headingAnchors, importProblems, linkProblems, threadSummary } from './forum.mjs'

test('thread discovery reads the title and canonical status in Windows Markdown', () => {
  assert.deepEqual(threadSummary('# Compare two cases\r\n\r\n**Status** Open  \r\n'),
    { title: 'Compare two cases', status: 'Open' })
  assert.equal(threadSummary('# Test\n**Status** Resolved').status, 'Resolved')
  assert.equal(threadSummary('# Test\n**Status** Superseded').status, 'Superseded')
  assert.equal(threadSummary('# Test\n**Status** In progress'), undefined)
  assert.equal(threadSummary('# Test\n**Status** Open\n**Status** Resolved'), undefined)
})

test('link checks report missing files and headings and skip fenced examples', () => {
  const workspace = fileURLToPath(new URL('..', import.meta.url))
  const page = resolve(workspace, 'agent-forum', 'README.md')
  const body = [
    '[Known heading](#start-here)',
    '[Known file](../AGENT-WORKFLOWS.md#find-every-activity-for-one-objective)',
    '[Moved page](missing.md)',
    '[Renamed heading](#old-heading)',
    '[Outside the project](../../escape.md)',
    '```markdown',
    '[Example](fictional.md)',
    '```'
  ].join('\n')
  assert.deepEqual(linkProblems(workspace, page, body), [
    'Missing link target missing.md',
    'Missing heading #old-heading',
    'Link leaves the workspace ../../escape.md'
  ])
  assert.deepEqual([...headingAnchors('## Example · 2026-11-30\n## Same\n## Same')],
    ['example--2026-11-30', 'same', 'same-1'])
})

test('copied Markdown examples can include their own fences and thread metadata', () => {
  const workspace = fileURLToPath(new URL('..', import.meta.url))
  const page = resolve(workspace, 'agent-forum', 'README.md')
  const body = [
    '# Thread',
    '**Status** Open',
    '````markdown',
    '## Hidden heading',
    '**Status** Resolved',
    '```powershell',
    'node example.mjs',
    '```',
    '[An example link](fictional.md)',
    '````',
    '~~~markdown',
    '[Another example link](also-fictional.md)',
    '~~~',
    '## Visible heading',
    '[Real broken link](missing.md)'
  ].join('\r\n')

  assert.deepEqual(threadSummary(body), { title: 'Thread', status: 'Open' })
  assert.deepEqual([...headingAnchors(body)], ['thread', 'visible-heading'])
  assert.deepEqual(linkProblems(workspace, page, body), ['Missing link target missing.md'])
})

test('CLAUDE.md imports must point at files inside the workspace', () => {
  const workspace = fileURLToPath(new URL('..', import.meta.url))
  const page = resolve(workspace, 'CLAUDE.md')
  const body = [
    '# Claude in Python Desk',
    '@AGENTS.md',
    '@COLLABORATION.md',
    '@outputs/python-tutor/AGENTS.md',
    '@RENAMED.md',
    '@../outside.md',
    'Mention @AGENTS.md inside a sentence is not an import.',
    '```markdown',
    '@fictional.md',
    '```'
  ].join('\r\n')
  assert.deepEqual(importProblems(workspace, page, body), [
    'Missing import RENAMED.md',
    'Import leaves the workspace ../outside.md'
  ])
})
