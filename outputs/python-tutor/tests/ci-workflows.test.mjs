import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  DEDICATED_SHARDS,
  SHARD_NAMES,
  discoverTestFiles,
  partitionTestFiles,
  resolveShard
} from '../../../.github/scripts/test-shards.mjs'
import {
  ZIP_ENTRY_FILES,
  decideRelease,
  evaluatePackagedDiff,
  isPackagedAppFile,
  main as releaseGateMain,
  nextPatchTag,
  pickLatestReleaseTag
} from '../../../.github/scripts/release-gate.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const checksYml = readFileSync(path.join(repoRoot, '.github', 'workflows', 'checks.yml'), 'utf8')
const releaseYml = readFileSync(path.join(repoRoot, '.github', 'workflows', 'release.yml'), 'utf8')

test('test-shards covers every test file in outputs/python-tutor/tests exactly once', () => {
  const discovered = discoverTestFiles()
  assert.ok(discovered.length >= 40, `Expected at least 40 test files, got ${discovered.length}`)

  const shards = partitionTestFiles(discovered)
  assert.deepEqual(Object.keys(shards), SHARD_NAMES)

  const seen = new Set()
  for (const name of SHARD_NAMES) {
    assert.ok(shards[name].length > 0, `Shard ${name} must be non-empty`)
    for (const file of shards[name]) {
      assert.equal(seen.has(file), false, `Duplicate test file across shards: ${file}`)
      seen.add(file)
    }
  }
  assert.deepEqual([...seen].sort(), discovered)
  assert.deepEqual(resolveShard('cpp-core'), [...DEDICATED_SHARDS['cpp-core']])
})

test('test-shards keeps all port-binding tests serial in core and auto-assigns new test files', () => {
  const discovered = discoverTestFiles()
  const shards = partitionTestFiles([...discovered, 'tests/future-feature.test.mjs'])

  for (const portTest of ['tests/http.test.mjs', 'tests/startup.test.mjs', 'tests/desk-update.test.mjs']) {
    assert.ok(shards.core.includes(portTest), `${portTest} must stay in the serial core shard`)
  }
  assert.ok(shards.core.includes('tests/future-feature.test.mjs'))

  assert.throws(() => partitionTestFiles(['tests/content.test.mjs']), /missing test file/)
  assert.throws(() => resolveShard('nonexistent'), /Unknown shard/)
})

test('checks.yml matrix matches SHARD_NAMES and preserves the required App test suite check name', () => {
  const matrixMatch = checksYml.match(/^\s*shard:\s*\[([^\]]+)\]/m)
  assert.ok(matrixMatch, 'checks.yml must declare matrix.shard')
  const matrixShards = matrixMatch[1].split(',').map(s => s.trim())
  assert.deepEqual(matrixShards, SHARD_NAMES)

  assert.match(checksYml, /^\s*tests:\s*\n\s*name:\s*App test suite\b/m)
  assert.match(checksYml, /^\s*needs:\s*\[test-shards\]/m)
  assert.match(checksYml, /if:\s*\$\{\{\s*always\(\)\s*&&\s*!cancelled\(\)\s*\}\}/)
})

test('release-gate classifies packaged app files vs docs, tests and maintainer files', () => {
  for (const packaged of [
    'outputs/python-tutor/start.mjs',
    'outputs/python-tutor/Start Python Desk.cmd',
    'outputs/python-tutor/README.md',
    'outputs/python-tutor/public/app.mjs',
    'outputs/python-tutor/public/style.css',
    'outputs/python-tutor/runtime/harness.mjs',
    'outputs/python-tutor/runtime/cpp/engine.mjs',
    'outputs/python-tutor/windows/node.exe',
    'outputs/python-tutor/launcher/PythonDesk.cs',
    'outputs/python-tutor/launcher/python-desk.ico',
    'outputs/python-tutor/tools/desk-update.mjs',
    'outputs/python-tutor/tools/update.mjs'
  ]) {
    assert.equal(isPackagedAppFile(packaged), true, `Expected packaged: ${packaged}`)
  }

  for (const nonPackaged of [
    'AGENTS.md',
    'COLLABORATION.md',
    'agent-forum/threads/2026-12-03-three-agent-coordination.md',
    '.github/workflows/checks.yml',
    '.github/workflows/release.yml',
    '.github/scripts/responder-gate.mjs',
    'browser-tests/smoke.spec.mjs',
    'outputs/design-review/walnut-desk/today-light-1280.jpg',
    'outputs/python-tutor/AGENTS.md',
    'outputs/python-tutor/HANDOFF.md',
    'outputs/python-tutor/HANDOFF-HISTORY.md',
    'outputs/python-tutor/handoff-notes/2026-12-03-codex-plugin.md',
    'outputs/python-tutor/tests/responder-gate.test.mjs',
    'outputs/python-tutor/tools/check-content.mjs',
    'outputs/python-tutor/tools/lesson-audit.mjs',
    'outputs/python-tutor/.python-desk-port',
    'outputs/python-tutor-copy/public/app.mjs',
    'research/roadmap-plan/packets/STATUS.md',
    'tools/codex-plugin.mjs'
  ]) {
    assert.equal(isPackagedAppFile(nonPackaged), false, `Expected non-packaged: ${nonPackaged}`)
  }

  assert.deepEqual(ZIP_ENTRY_FILES, ['Start Python Desk.cmd', 'tools/update.mjs', 'README.md'])
})

test('release-gate skips docs-only diffs like #59 and #64 and publishes packaged app diffs', () => {
  // Mirrors PR #59 (v0.1.10) and PR #64 (v0.1.11) from #65 audit evidence.
  const pr59 = evaluatePackagedDiff([
    'COLLABORATION.md',
    'outputs/python-tutor/handoff-notes/2026-12-03-codex-plugin.md',
    'outputs/python-tutor/tests/companion-wrapper.test.mjs',
    'tools/codex-dispatch.mjs',
    'tools/codex-plugin.mjs'
  ])
  assert.equal(pr59.decision, 'skip')
  assert.deepEqual(pr59.packaged, [])

  const pr64 = evaluatePackagedDiff([
    '.github/scripts/responder-gate.mjs',
    '.github/workflows/claude-responder.yml',
    '.github/workflows/gemini-responder.yml',
    'outputs/python-tutor/handoff-notes/2026-12-03-live-agent-responders.md',
    'outputs/python-tutor/tests/responder-gate.test.mjs'
  ])
  assert.equal(pr64.decision, 'skip')

  const empty = evaluatePackagedDiff([])
  assert.equal(empty.decision, 'skip')

  const appChange = evaluatePackagedDiff([
    'COLLABORATION.md',
    'outputs/python-tutor/handoff-notes/2026-12-03-journey.md',
    'outputs/python-tutor/public/app.mjs',
    'outputs/python-tutor/start.mjs'
  ])
  assert.equal(appChange.decision, 'publish')
  assert.deepEqual(appChange.packaged, [
    'outputs/python-tutor/public/app.mjs',
    'outputs/python-tutor/start.mjs'
  ])
})

test('decideRelease handles workflow_run skip/publish, out-of-order runs, tags, and dry runs', () => {
  const tags = [
    { name: 'v0.1.9', sha: 'aaa009' },
    { name: 'v0.1.10', sha: 'aaa010' },
    { name: 'notes-snapshot', sha: 'bbb999' }
  ]
  assert.deepEqual(pickLatestReleaseTag(tags), { name: 'v0.1.10', sha: 'aaa010' })
  assert.equal(nextPatchTag('v0.1.10'), 'v0.1.11')
  assert.equal(nextPatchTag(''), 'v0.1.0')

  // Docs-only merge to main: skip both build and publish.
  const skipped = decideRelease({
    event: 'workflow_run',
    headSha: 'ccc111',
    runSha: 'ccc111',
    tags,
    isAhead: () => true,
    changedFilesBetween: () => ['AGENTS.md', 'outputs/python-tutor/handoff-notes/x.md']
  })
  assert.equal(skipped.decision, 'skip')
  assert.equal(skipped.tag, '')
  assert.equal(skipped.shouldBuild, false)

  // Packaged app change on main: build and publish next patch tag.
  const published = decideRelease({
    event: 'workflow_run',
    headSha: 'ccc222',
    runSha: 'ccc222',
    tags,
    isAhead: () => true,
    changedFilesBetween: () => ['outputs/python-tutor/public/app.mjs', 'COLLABORATION.md']
  })
  assert.equal(published.decision, 'publish')
  assert.equal(published.tag, 'v0.1.11')
  assert.equal(published.shouldBuild, true)

  // Non-semver tag on the same sha does NOT block a real release.
  const nonSemver = decideRelease({
    event: 'workflow_run',
    headSha: 'bbb999',
    runSha: 'bbb999',
    tags,
    isAhead: () => true,
    changedFilesBetween: () => ['outputs/python-tutor/Start Python Desk.cmd']
  })
  assert.equal(nonSemver.decision, 'publish')
  assert.equal(nonSemver.tag, 'v0.1.11')

  // Already released commit: skip.
  const already = decideRelease({
    event: 'workflow_run',
    headSha: 'aaa010',
    runSha: 'aaa010',
    tags
  })
  assert.equal(already.decision, 'skip')
  assert.equal(already.shouldBuild, false)

  // Out-of-order older Checks run: skip.
  const behind = decideRelease({
    event: 'workflow_run',
    headSha: 'old001',
    runSha: 'old001',
    tags,
    isAhead: () => false
  })
  assert.equal(behind.decision, 'skip')
  assert.equal(behind.shouldBuild, false)

  // First release with no prior tags: publish v0.1.0.
  const first = decideRelease({
    event: 'workflow_run',
    headSha: 'first1',
    runSha: 'first1',
    tags: []
  })
  assert.equal(first.decision, 'publish')
  assert.equal(first.tag, 'v0.1.0')
  assert.equal(first.shouldBuild, true)

  // Explicit tag push: always build and publish that tag.
  const pushTag = decideRelease({
    event: 'push',
    headSha: 'tagsha',
    refName: 'v1.0.0',
    refType: 'tag',
    tags
  })
  assert.equal(pushTag.decision, 'publish')
  assert.equal(pushTag.tag, 'v1.0.0')
  assert.equal(pushTag.shouldBuild, true)

  // Branch push to main (merged PR): publishes next patch tag when packaged files changed.
  const pushMainApp = decideRelease({
    event: 'push',
    headSha: 'ddd111',
    refName: 'main',
    refType: 'branch',
    tags,
    isAhead: () => true,
    changedFilesBetween: () => ['outputs/python-tutor/public/app.mjs']
  })
  assert.equal(pushMainApp.decision, 'publish')
  assert.equal(pushMainApp.tag, 'v0.1.11')
  assert.equal(pushMainApp.shouldBuild, true)

  // Branch push to main with docs-only changes: skips release.
  const pushMainDocs = decideRelease({
    event: 'push',
    headSha: 'ddd222',
    refName: 'main',
    refType: 'branch',
    tags,
    isAhead: () => true,
    changedFilesBetween: () => ['COLLABORATION.md', 'outputs/python-tutor/handoff-notes/x.md']
  })
  assert.equal(pushMainDocs.decision, 'skip')
  assert.equal(pushMainDocs.tag, '')
  assert.equal(pushMainDocs.shouldBuild, false)

  // Branch push to main already released: skips.
  const pushMainAlready = decideRelease({
    event: 'push',
    headSha: 'aaa010',
    refName: 'main',
    refType: 'branch',
    tags
  })
  assert.equal(pushMainAlready.decision, 'skip')
  assert.equal(pushMainAlready.shouldBuild, false)

  // Pull request: build-only smoke test with dry-run gate decision logged.
  const prDrySkip = decideRelease({
    event: 'pull_request',
    headSha: 'prsha1',
    tags,
    changedFilesBetween: () => ['.github/workflows/release.yml']
  })
  assert.equal(prDrySkip.decision, 'build-only')
  assert.equal(prDrySkip.tag, '')
  assert.equal(prDrySkip.shouldBuild, true)
  assert.equal(prDrySkip.dryRunDecision, 'skip')

  const prDryPublish = decideRelease({
    event: 'pull_request',
    headSha: 'prsha2',
    tags,
    changedFilesBetween: () => ['outputs/python-tutor/launcher/PythonDesk.cs']
  })
  assert.equal(prDryPublish.decision, 'build-only')
  assert.equal(prDryPublish.shouldBuild, true)
  assert.equal(prDryPublish.dryRunDecision, 'publish')
})

test('release-gate CLI handles NUL-separated paths with spaces and release.yml wires the gate', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'release-gate-'))
  const file = path.join(dir, 'files.z')
  writeFileSync(file, 'COLLABORATION.md\0outputs/python-tutor/Start Python Desk.cmd\0')
  assert.equal(releaseGateMain(['--check-files-nul', file]), 0)

  assert.match(releaseYml, /node \.github\/scripts\/release-gate\.mjs --github-action/)
  assert.match(releaseYml, /if:\s*needs\.version\.outputs\.should_build == 'true'/)
  assert.match(releaseYml, /branches:\s*\[main\]/)
  assert.match(releaseYml, /REF_TYPE:\s*\$\{\{\s*github\.ref_type\s*\}\}/)
  assert.match(releaseYml, /if \(\$env:GITHUB_REF_TYPE -eq 'tag'\)/)
})
