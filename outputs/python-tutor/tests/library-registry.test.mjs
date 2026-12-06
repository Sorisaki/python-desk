import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { initLocalOverlay } from '../../../library/tools/init-local-overlay.mjs'
import { getPublicOpenResources, loadLocalOverlay, loadRegistry } from '../../../library/tools/lib/registry.mjs'
import { detectGitWorktreeMainRoot, parseVaultArg, resolveVault, safeResolveInside } from '../../../library/tools/lib/vault.mjs'
import { migrateVault } from '../../../library/tools/migrate-vault.mjs'
import { verifyLibrary } from '../../../library/tools/verify-library.mjs'
import { generateManifestAndProvenance } from '../../../library/tools/write-manifest.mjs'

function makeTempDir (t, prefix = 'pd-lib-test-') {
  const dir = mkdtempSync(join(tmpdir(), prefix))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

function makeSampleCatalog () {
  return [
    {
      id: 'open-present',
      title: 'Open Present Resource',
      creators: ['Author One'],
      year: 2025,
      kind: 'book',
      url: 'https://example.org/open-present',
      acquired: { from: 'https://example.org/open-present', at: '2026-12-01' },
      license: { id: 'MIT', name: 'MIT License', url: 'https://example.org/lic', evidence: 'LICENSE file' },
      paths: ['open-present'],
      topics: ['algorithms'],
      use: 'Testing manifest generation.',
      limits: 'Test fixture.',
      review: 'sampled',
      domain: 'algorithms',
      level: 'undergrad',
      access: 'open',
      redistribution: 'remixable'
    },
    {
      id: 'open-absent-existing',
      title: 'Open Absent Existing Resource',
      creators: ['Author Two'],
      year: 2025,
      kind: 'book',
      url: 'https://example.org/open-absent-existing',
      acquired: { from: 'https://example.org/open-absent-existing', at: '2026-12-01' },
      license: { id: 'CC-BY-4.0', name: 'CC BY 4.0', url: 'https://example.org/cc', evidence: 'Header' },
      paths: ['open-absent-existing'],
      topics: ['maths'],
      use: 'Testing partial disk preservation.',
      limits: 'Test fixture.',
      review: 'sampled',
      domain: 'pure-math',
      level: 'undergrad',
      access: 'open',
      redistribution: 'remixable'
    },
    {
      id: 'open-absent-unfetched',
      title: 'Open Unfetched Resource',
      creators: ['Author Three'],
      year: 2026,
      kind: 'paper',
      url: 'https://example.org/open-absent-unfetched',
      acquired: { from: 'https://example.org/open-absent-unfetched.pdf', at: '2026-12-04' },
      license: { id: 'CC-BY-4.0', name: 'CC BY 4.0', url: 'https://example.org/cc', evidence: 'Header' },
      paths: ['open-absent-unfetched/paper.pdf'],
      topics: ['cryptography'],
      use: 'Testing skipping unfetched new open entries.',
      limits: 'Test fixture.',
      review: 'not read',
      domain: 'cryptography',
      level: 'research',
      access: 'open',
      redistribution: 'remixable'
    },
    {
      id: 'restricted-book',
      title: 'Restricted Commercial Book',
      creators: ['Publisher Author'],
      year: 2020,
      kind: 'textbook (commercial; bibliographic record)',
      url: 'https://example.org/restricted',
      acquired: false,
      license: { id: 'publisher', name: 'Commercial publisher', url: 'https://example.org/pub', evidence: 'Copyright page' },
      paths: [],
      topics: ['cryptography'],
      use: 'Testing strict non-open isolation.',
      limits: 'Commercial.',
      review: 'sampled',
      domain: 'cryptography',
      level: 'undergrad',
      access: 'restricted',
      redistribution: 'read-only'
    },
    {
      id: 'personal-book',
      title: 'Personal Free Book',
      creators: ['Personal Author'],
      year: 2024,
      kind: 'interactive textbook',
      url: 'https://example.org/personal',
      acquired: false,
      license: { id: 'CC-BY-ND-4.0', name: 'CC BY-ND 4.0', url: 'https://example.org/ccnd', evidence: 'Front matter' },
      paths: [],
      topics: ['number-theory'],
      use: 'Testing personal-free handling.',
      limits: 'Personal browser copy.',
      review: 'sampled',
      domain: 'pure-math',
      level: 'undergrad',
      access: 'personal-free',
      redistribution: 'quote-verbatim'
    }
  ]
}

test('resolveVault enforces priority: --vault > PYTHON_DESK_LIBRARY_DIR > Git worktree > repo default', (t) => {
  const root = makeTempDir(t, 'pd-vault-prio-')
  const mainRepo = join(root, 'main-repo')
  const worktreeRepo = join(root, 'wt-repo')
  const envVault = join(root, 'env-vault')
  const cliVault = join(root, 'cli-vault')

  mkdirSync(join(mainRepo, '.git', 'worktrees', 'wt-repo'), { recursive: true })
  mkdirSync(join(mainRepo, 'library', 'sources'), { recursive: true })
  mkdirSync(worktreeRepo, { recursive: true })
  mkdirSync(join(envVault, 'open'), { recursive: true })
  mkdirSync(cliVault, { recursive: true })

  writeFileSync(join(worktreeRepo, '.git'), `gitdir: ${join(mainRepo, '.git', 'worktrees', 'wt-repo')}\n`)
  writeFileSync(join(mainRepo, '.git', 'worktrees', 'wt-repo', 'commondir'), '../..\n')

  assert.equal(detectGitWorktreeMainRoot(worktreeRepo), mainRepo)
  assert.equal(detectGitWorktreeMainRoot(mainRepo), null)

  // 1. CLI --vault beats everything
  const vCli = resolveVault({
    repoRoot: worktreeRepo,
    argv: ['--vault', cliVault],
    env: { PYTHON_DESK_LIBRARY_DIR: envVault }
  })
  assert.equal(vCli.source, 'cli')
  assert.equal(vCli.vaultRoot, cliVault)
  assert.equal(vCli.layout, 'flat-legacy')

  // 2. PYTHON_DESK_LIBRARY_DIR beats worktree & repo default, and detects zoned layout
  const vEnv = resolveVault({
    repoRoot: worktreeRepo,
    argv: [],
    env: { PYTHON_DESK_LIBRARY_DIR: envVault }
  })
  assert.equal(vEnv.source, 'env')
  assert.equal(vEnv.vaultRoot, envVault)
  assert.equal(vEnv.layout, 'zoned')
  assert.equal(vEnv.openDir, join(envVault, 'open'))
  assert.equal(vEnv.restrictedDir, join(envVault, 'restricted'))
  assert.equal(vEnv.derivedDir, join(envVault, 'derived'))

  // 3. Worktree falls back to main repo library/sources when worktree has no local sources
  const vWt = resolveVault({ repoRoot: worktreeRepo, argv: [], env: {} })
  assert.equal(vWt.source, 'worktree')
  assert.equal(vWt.vaultRoot, join(mainRepo, 'library', 'sources'))
  assert.equal(vWt.layout, 'flat-legacy')
  assert.equal(vWt.restrictedDir, join(mainRepo, 'library', 'restricted'))

  // 4. Regular main repo uses repo default
  const vMain = resolveVault({ repoRoot: mainRepo, argv: [], env: {} })
  assert.equal(vMain.source, 'repo')
  assert.equal(vMain.vaultRoot, join(mainRepo, 'library', 'sources'))

  assert.equal(parseVaultArg(['--vault=/tmp/abc']), '/tmp/abc')
  assert.throws(() => parseVaultArg(['--vault']), /requires a directory/)
})

test('safeResolveInside blocks traversal, absolute paths, control bytes, and symlinks', (t) => {
  const root = makeTempDir(t, 'pd-safe-path-')
  const outside = makeTempDir(t, 'pd-outside-')
  mkdirSync(join(root, 'sub'), { recursive: true })
  writeFileSync(join(root, 'sub', 'ok.txt'), 'ok')
  writeFileSync(join(outside, 'secret.txt'), 'secret')

  assert.equal(safeResolveInside(root, 'sub/ok.txt'), join(root, 'sub', 'ok.txt'))
  assert.throws(() => safeResolveInside(root, '../escape.txt'), /traversal/)
  assert.throws(() => safeResolveInside(root, 'sub/../../escape.txt'), /traversal/)
  assert.throws(() => safeResolveInside(root, ['', 'tmp', 'abs'].join('/')), /must be relative/)
  assert.throws(() => safeResolveInside(root, ['C:', 'Temp', 'abs'].join('\\')), /must be relative/)
  assert.throws(() => safeResolveInside(root, 'bad\x00file.txt'), /control characters|NUL/)

  const linkPath = join(root, 'sub', 'bad-link')
  symlinkSync(outside, linkPath)
  assert.throws(() => safeResolveInside(root, 'sub/bad-link/secret.txt'), /Symlink/)
  assert.throws(() => safeResolveInside(root, 'sub/bad-link'), /Symlink/)
})

test('registry.mjs separates open resources, tolerates missing overlay, and validates overlays', (t) => {
  const root = makeTempDir(t, 'pd-reg-')
  const vaultRoot = join(root, 'vault')
  mkdirSync(join(vaultRoot, 'open'), { recursive: true })
  mkdirSync(join(vaultRoot, 'restricted', 'restricted-book'), { recursive: true })
  writeFileSync(join(vaultRoot, 'restricted', 'restricted-book', 'book.pdf'), '%PDF-1.4\n')

  const vault = resolveVault({ vaultDir: vaultRoot })
  const catalog = makeSampleCatalog()

  const openOnly = getPublicOpenResources(catalog)
  assert.deepEqual(openOnly.map((r) => r.id), ['open-present', 'open-absent-existing', 'open-absent-unfetched'])

  // Missing overlay is safe
  const absent = loadLocalOverlay(vault)
  assert.equal(absent.exists, false)
  assert.deepEqual(absent.localCopies, {})
  assert.deepEqual(absent.privateResources, [])

  // Valid overlay merges localCopies and privateResources
  writeFileSync(vault.overlayFile, JSON.stringify({
    version: 1,
    localCopies: {
      'restricted-book': {
        zone: 'restricted',
        paths: ['restricted-book/book.pdf']
      }
    },
    privateResources: [
      {
        id: 'private-notes',
        title: 'Private Study Notes',
        domain: 'cryptography',
        level: 'advanced',
        access: 'restricted',
        redistribution: 'read-only',
        zone: 'restricted',
        paths: ['restricted-book/book.pdf']
      }
    ]
  }))

  const reg = loadRegistry({ vault, catalogResources: catalog })
  assert.equal(reg.openResources.length, 3)
  assert.equal(reg.byId.get('restricted-book').zone, 'restricted')
  assert.deepEqual(reg.byId.get('restricted-book').resolvedPaths, [join(vaultRoot, 'restricted', 'restricted-book', 'book.pdf')])
  assert.equal(reg.byId.get('private-notes').isPrivateOnly, true)

  // Validation error cases
  writeFileSync(vault.overlayFile, JSON.stringify({ version: 2, localCopies: {} }))
  assert.throws(() => loadLocalOverlay(vault), /version/)

  writeFileSync(vault.overlayFile, JSON.stringify({
    version: 1,
    localCopies: { 'does-not-exist': { zone: 'restricted', paths: ['x.pdf'] } }
  }))
  assert.throws(() => loadRegistry({ vault, catalogResources: catalog }), /unknown catalog ID/)

  writeFileSync(vault.overlayFile, JSON.stringify({
    version: 1,
    privateResources: [{ id: 'open-present', title: 'Collision', access: 'restricted', paths: [] }]
  }))
  assert.throws(() => loadRegistry({ vault, catalogResources: catalog }), /collides with public/)

  writeFileSync(vault.overlayFile, JSON.stringify({
    version: 1,
    privateResources: [{ id: 'bad-open', title: 'Bad', access: 'open', paths: [] }]
  }))
  assert.throws(() => loadLocalOverlay(vault), /restricted.*personal-free/)

  writeFileSync(vault.overlayFile, JSON.stringify({
    version: 1,
    localCopies: { 'restricted-book': { zone: 'restricted', paths: ['../escape.pdf'] } }
  }))
  assert.throws(() => loadLocalOverlay(vault), /traversal/)
})

test('write-manifest.mjs preserves absent entries by default, ignores PROVENANCE.txt, excludes restricted folders, and synthesizes provenance', (t) => {
  const root = makeTempDir(t, 'pd-manifest-')
  const vaultRoot = join(root, 'vault')
  mkdirSync(join(vaultRoot, 'open', 'open-present'), { recursive: true })
  // Deliberately plant a directory matching a restricted ID inside openDir to test hard exclusion.
  mkdirSync(join(vaultRoot, 'open', 'restricted-book'), { recursive: true })
  writeFileSync(join(vaultRoot, 'open', 'open-present', 'chapter1.md'), '# Hello\n')
  writeFileSync(join(vaultRoot, 'open', 'open-present', 'PROVENANCE.txt'), 'source: https://example.org\nacquired: 2026-12-01\n')
  writeFileSync(join(vaultRoot, 'open', 'restricted-book', 'secret.pdf'), '%PDF-1.4\n')

  const vault = resolveVault({ vaultDir: vaultRoot })
  const catalog = makeSampleCatalog()

  const priorManifest = [
    '# Library source manifest',
    '',
    '| Resource | Files | Bytes | Tree SHA-256 |',
    '| --- | ---: | ---: | --- |',
    '| open-present | 999 | 999 | `0000000000000000000000000000000000000000000000000000000000000000` |',
    '| open-absent-existing | 12 | 4096 | `1111111111111111111111111111111111111111111111111111111111111111` |',
    '| restricted-book | 1 | 100 | `2222222222222222222222222222222222222222222222222222222222222222` |',
    ''
  ].join('\n')

  const priorProv = [
    '# Library source provenance',
    '',
    '### open-absent-existing',
    '',
    '```text',
    'source: https://example.org/open-absent-existing',
    'acquired: 2026-12-01',
    '```',
    '',
    '### restricted-book',
    '',
    '```text',
    'should be stripped',
    '```',
    ''
  ].join('\n')

  const first = generateManifestAndProvenance({
    vault,
    catalogResources: catalog,
    existingManifestText: priorManifest,
    existingProvenanceText: priorProv
  })

  // Preserved absent existing row without --merge; skipped unfetched row; excluded restricted-book.
  assert.deepEqual(first.computedIds, ['open-present'])
  assert.deepEqual(first.preservedIds, ['open-absent-existing'])
  assert.deepEqual(first.skippedAbsentIds, ['open-absent-unfetched'])
  assert.equal(first.rows.length, 2)
  assert.equal(first.rows[0].files, 1) // excludes PROVENANCE.txt!
  assert.equal(first.rows[1].sha256, '1111111111111111111111111111111111111111111111111111111111111111')
  assert.ok(!first.manifestText.includes('restricted-book'))
  assert.ok(!first.manifestText.includes('open-absent-unfetched'))
  assert.ok(!first.provenanceText.includes('restricted-book'))
  assert.ok(first.provenanceText.includes('### open-absent-existing'))

  // Changing PROVENANCE.txt content + CRLF leaves count, bytes, and tree_sha256 identical.
  writeFileSync(
    join(vaultRoot, 'open', 'open-present', 'PROVENANCE.txt'),
    'source: https://example.org\r\nacquired: 2026-12-02\r\nextra: crlf-change\r\n'
  )
  const second = generateManifestAndProvenance({
    vault,
    catalogResources: catalog,
    existingManifestText: priorManifest,
    existingProvenanceText: priorProv
  })
  assert.equal(second.rows[0].sha256, first.rows[0].sha256)
  assert.equal(second.rows[0].files, first.rows[0].files)
  assert.equal(second.rows[0].bytes, first.rows[0].bytes)

  // Missing PROVENANCE.txt synthesizes provenance block from catalog.mjs
  rmSync(join(vaultRoot, 'open', 'open-present', 'PROVENANCE.txt'))
  const third = generateManifestAndProvenance({
    vault,
    catalogResources: catalog,
    existingManifestText: '',
    existingProvenanceText: ''
  })
  assert.ok(third.provenanceText.includes('### open-present'))
  assert.ok(third.provenanceText.includes('synthesized from library/catalog.mjs'))
})

test('init-local-overlay.mjs defaults to dry-run and --apply writes valid overlay passing verifyLibrary', (t) => {
  const root = makeTempDir(t, 'pd-overlay-init-')
  const vaultRoot = join(root, 'vault')
  mkdirSync(join(vaultRoot, 'open', 'personal-book'), { recursive: true })
  mkdirSync(join(vaultRoot, 'restricted', 'restricted-book'), { recursive: true })

  writeFileSync(join(vaultRoot, 'restricted', 'restricted-book', 'book.pdf'), '%PDF-1.4\n%%restricted')
  writeFileSync(join(vaultRoot, 'open', 'personal-book', 'notes.pdf'), '%PDF-1.4\n%%personal')

  const vault = resolveVault({ vaultDir: vaultRoot })
  const catalog = makeSampleCatalog()

  // Default dry-run performs zero writes
  const dry = initLocalOverlay({ vault, catalogResources: catalog })
  assert.equal(dry.dryRun, true)
  assert.equal(dry.wrote, false)
  assert.equal(existsSync(vault.overlayFile), false)
  assert.deepEqual(dry.discoveredIds.sort(), ['personal-book', 'restricted-book'])

  // --apply hashes files without moving them and writes version 1 overlay
  const applied = initLocalOverlay({ vault, catalogResources: catalog, apply: true })
  assert.equal(applied.dryRun, false)
  assert.equal(applied.wrote, true)
  assert.equal(existsSync(vault.overlayFile), true)

  const diskOverlay = JSON.parse(readFileSync(vault.overlayFile, 'utf8'))
  assert.equal(diskOverlay.version, 1)
  assert.equal(diskOverlay.localCopies['restricted-book'].zone, 'restricted')
  assert.equal(diskOverlay.localCopies['restricted-book'].files.length, 1)
  assert.equal(diskOverlay.localCopies['personal-book'].zone, 'open')

  // verifyLibrary with checkLocal confirms overlay hashes and PDF headers
  const verification = verifyLibrary({
    vault,
    catalogResources: catalog,
    onlyPresent: true,
    checkLocal: true
  })
  assert.equal(verification.ok, true, verification.errors.join('\n'))
  assert.equal(verification.stats.localChecked, 2)
})

test('migrate-vault.mjs defaults to dry-run and --apply copies with SHA-256 parity without deleting originals', (t) => {
  const root = makeTempDir(t, 'pd-migrate-')
  const fakeRepo = join(root, 'repo')
  const sourcesDir = join(fakeRepo, 'library', 'sources')
  const siblingRestricted = join(fakeRepo, 'library', 'restricted')
  const destRoot = join(root, 'external-vault')

  mkdirSync(join(sourcesDir, 'open-present'), { recursive: true })
  mkdirSync(join(sourcesDir, 'personal-book'), { recursive: true })
  mkdirSync(join(siblingRestricted, 'restricted-book'), { recursive: true })

  const openPayload = '# Migrated Open Content\n'
  const personalPayload = '%PDF-1.4\n%%personal-migrated'
  const restrictedPayload = '%PDF-1.4\n%%restricted-migrated'
  writeFileSync(join(sourcesDir, 'open-present', 'readme.md'), openPayload)
  writeFileSync(join(sourcesDir, 'personal-book', 'notes.pdf'), personalPayload)
  writeFileSync(join(siblingRestricted, 'restricted-book', 'book.pdf'), restrictedPayload)

  const sourceVault = resolveVault({ repoRoot: fakeRepo, argv: [], env: {} })
  assert.equal(sourceVault.layout, 'flat-legacy')
  const catalog = makeSampleCatalog()

  // Seed legacy overlay where personal-book had zone: 'open' inside flat library/sources
  writeFileSync(sourceVault.overlayFile, JSON.stringify({
    version: 1,
    localCopies: {
      'personal-book': { zone: 'open', paths: ['personal-book/notes.pdf'] },
      'restricted-book': { zone: 'restricted', paths: ['restricted-book/book.pdf'] }
    },
    privateResources: []
  }))

  // 1. Default dry-run performs zero writes and leaves destRoot uncreated
  const dry = migrateVault({ sourceVault, toDir: destRoot, catalogResources: catalog })
  assert.equal(dry.dryRun, true)
  assert.equal(dry.applied, false)
  assert.equal(existsSync(destRoot), false)
  assert.equal(dry.stats.openFiles, 1)
  assert.equal(dry.stats.restrictedFiles, 2)

  // 2. --apply copies to zoned {open,restricted,derived} with exact SHA-256 parity and preserves originals
  const applied = migrateVault({ sourceVault, toDir: destRoot, apply: true, catalogResources: catalog })
  assert.equal(applied.dryRun, false)
  assert.equal(applied.applied, true)
  assert.equal(applied.stats.copiedFiles, 3)
  assert.equal(applied.stats.verifiedFiles, 3)
  assert.equal(applied.overlayWritten, true)

  const sha = (buf) => createHash('sha256').update(buf).digest('hex')
  const dstOpen = join(destRoot, 'open', 'open-present', 'readme.md')
  const dstPersonal = join(destRoot, 'restricted', 'personal-book', 'notes.pdf')
  const dstRestricted = join(destRoot, 'restricted', 'restricted-book', 'book.pdf')
  assert.equal(sha(readFileSync(dstOpen)), sha(readFileSync(join(sourcesDir, 'open-present', 'readme.md'))))
  assert.equal(sha(readFileSync(dstPersonal)), sha(readFileSync(join(sourcesDir, 'personal-book', 'notes.pdf'))))
  assert.equal(sha(readFileSync(dstRestricted)), sha(readFileSync(join(siblingRestricted, 'restricted-book', 'book.pdf'))))

  // Originals remain untouched
  assert.equal(readFileSync(join(sourcesDir, 'open-present', 'readme.md'), 'utf8'), openPayload)
  assert.equal(readFileSync(join(sourcesDir, 'personal-book', 'notes.pdf'), 'utf8'), personalPayload)
  assert.equal(readFileSync(join(siblingRestricted, 'restricted-book', 'book.pdf'), 'utf8'), restrictedPayload)

  // Migrated vault resolves as zoned and passes verifyLibrary --check-local
  const destVault = resolveVault({ vaultDir: destRoot })
  assert.equal(destVault.layout, 'zoned')
  const migratedOverlay = JSON.parse(readFileSync(destVault.overlayFile, 'utf8'))
  assert.equal(migratedOverlay.localCopies['personal-book'].zone, 'restricted')
  assert.equal(migratedOverlay.localCopies['personal-book'].zoneDir, undefined)
  const verified = verifyLibrary({
    vault: destVault,
    catalogResources: catalog,
    onlyPresent: true,
    checkLocal: true
  })
  assert.equal(verified.ok, true, verified.errors.join('\n'))
  assert.equal(verified.stats.localChecked, 2)

  // 3. Re-running --apply is idempotent (skips identical files without re-copying)
  const rerun = migrateVault({ sourceVault, toDir: destRoot, apply: true, catalogResources: catalog })
  assert.equal(rerun.stats.copiedFiles, 0)
  assert.equal(rerun.stats.skippedIdenticalFiles, 3)

  // 4. Modified destination conflicts unless --force is passed
  writeFileSync(dstOpen, '# Tampered copy\n')
  assert.throws(() => migrateVault({ sourceVault, toDir: destRoot, apply: true, catalogResources: catalog }), /differs/)
  const forced = migrateVault({ sourceVault, toDir: destRoot, apply: true, force: true, catalogResources: catalog })
  assert.equal(forced.stats.copiedFiles, 1)
  assert.equal(readFileSync(dstOpen, 'utf8'), openPayload)

  // 5. Rejects destination inside repo/source vault and rejects symlinks
  assert.throws(() => migrateVault({ sourceVault, toDir: join(fakeRepo, 'nested-vault'), catalogResources: catalog }), /outside source vault/)
  const outside = makeTempDir(t, 'pd-migrate-sym-')
  writeFileSync(join(outside, 'leak.txt'), 'leak')
  symlinkSync(outside, join(sourcesDir, 'open-present', 'bad-link'))
  assert.throws(() => migrateVault({ sourceVault, toDir: join(root, 'dest-sym'), catalogResources: catalog }), /symlink/)
})

test('migrate-vault.mjs routes custom overlay paths on segment boundaries and merges destination overlays cleanly', (t) => {
  const root = makeTempDir(t, 'pd-migrate-codex-')
  const fakeRepo = join(root, 'repo')
  const sourcesDir = join(fakeRepo, 'library', 'sources')
  const destRoot = join(root, 'external-vault')

  mkdirSync(join(sourcesDir, 'MyBooks'), { recursive: true })
  mkdirSync(join(sourcesDir, 'MyBooks2'), { recursive: true })
  mkdirSync(join(sourcesDir, 'PrivateNotes'), { recursive: true })
  mkdirSync(join(sourcesDir, 'open-present'), { recursive: true })

  writeFileSync(join(sourcesDir, 'open-present', 'readme.md'), '# Open README\n')
  writeFileSync(join(sourcesDir, 'MyBooks', 'crypto.pdf'), '%PDF-1.4\n%%custom-restricted')
  // Prefix-trap siblings: must stay in open/ because of segment-boundary matching
  writeFileSync(join(sourcesDir, 'MyBooks', 'crypto.pdf.txt'), 'unrelated text file')
  writeFileSync(join(sourcesDir, 'MyBooks2', 'open.md'), '# Sibling open dir\n')
  writeFileSync(join(sourcesDir, 'PrivateNotes', 'sheet.md'), '# Private formula sheet\n')

  const sourceVault = resolveVault({ repoRoot: fakeRepo, argv: [], env: {} })
  const catalog = makeSampleCatalog()

  writeFileSync(sourceVault.overlayFile, JSON.stringify({
    version: 1,
    localCopies: {
      'restricted-book': { zone: 'open', paths: ['MyBooks/crypto.pdf'] }
    },
    privateResources: [
      {
        id: 'custom-priv',
        title: 'Custom Private Notes',
        domain: 'cryptography',
        level: 'undergrad',
        access: 'restricted',
        redistribution: 'read-only',
        zone: 'open',
        paths: ['PrivateNotes/sheet.md']
      }
    ]
  }))

  // 1. Custom non-ID paths from localCopies and privateResources route to restricted/ while siblings stay in open/
  const first = migrateVault({ sourceVault, toDir: destRoot, apply: true, catalogResources: catalog })
  assert.equal(first.stats.restrictedFiles, 2)
  assert.equal(first.stats.openFiles, 3)
  assert.equal(existsSync(join(destRoot, 'restricted', 'MyBooks', 'crypto.pdf')), true)
  assert.equal(existsSync(join(destRoot, 'restricted', 'PrivateNotes', 'sheet.md')), true)
  assert.equal(existsSync(join(destRoot, 'open', 'MyBooks', 'crypto.pdf.txt')), true)
  assert.equal(existsSync(join(destRoot, 'open', 'MyBooks2', 'open.md')), true)

  const destVault = resolveVault({ vaultDir: destRoot })
  const destOverlay = JSON.parse(readFileSync(destVault.overlayFile, 'utf8'))
  assert.equal(destOverlay.localCopies['restricted-book'].zone, 'restricted')
  assert.equal(destOverlay.privateResources[0].zone, 'restricted')
  assert.equal(verifyLibrary({ vault: destVault, catalogResources: catalog, onlyPresent: true, checkLocal: true }).ok, true)

  // 2. Destination-only overlay entries are preserved across re-migration
  mkdirSync(join(destRoot, 'restricted', 'dest-only'), { recursive: true })
  writeFileSync(join(destRoot, 'restricted', 'dest-only', 'extra.pdf'), '%PDF-1.4\n%%dest-only')
  destOverlay.privateResources.push({
    id: 'dest-only-book',
    title: 'Destination Only Book',
    domain: 'cryptography',
    level: 'advanced',
    access: 'restricted',
    redistribution: 'read-only',
    zone: 'restricted',
    paths: ['dest-only/extra.pdf']
  })
  writeFileSync(destVault.overlayFile, JSON.stringify(destOverlay, null, 2))

  migrateVault({ sourceVault, toDir: destRoot, apply: true, catalogResources: catalog })
  const afterMerge = JSON.parse(readFileSync(destVault.overlayFile, 'utf8'))
  assert.ok(afterMerge.privateResources.some((p) => p.id === 'dest-only-book'))
  assert.ok(afterMerge.privateResources.some((p) => p.id === 'custom-priv'))

  // 3. Conflicting metadata aborts in BOTH --dry-run and --apply before copying new source files unless --force
  writeFileSync(join(sourcesDir, 'open-present', 'new-file.md'), '# Should not copy on conflict\n')
  const conflicted = JSON.parse(readFileSync(destVault.overlayFile, 'utf8'))
  conflicted.privateResources.find((p) => p.id === 'custom-priv').title = 'Conflicting Title'
  writeFileSync(destVault.overlayFile, JSON.stringify(conflicted, null, 2))

  assert.throws(() => migrateVault({ sourceVault, toDir: destRoot, catalogResources: catalog }), /overlay conflict/)
  assert.throws(() => migrateVault({ sourceVault, toDir: destRoot, apply: true, catalogResources: catalog }), /overlay conflict/)
  assert.equal(existsSync(join(destRoot, 'open', 'open-present', 'new-file.md')), false)

  // --force overwrites only the conflicting entry while still keeping destination-only entries
  const forced = migrateVault({ sourceVault, toDir: destRoot, apply: true, force: true, catalogResources: catalog })
  assert.equal(forced.overlayConflicts.length, 1)
  assert.equal(existsSync(join(destRoot, 'open', 'open-present', 'new-file.md')), true)
  const afterForce = JSON.parse(readFileSync(destVault.overlayFile, 'utf8'))
  assert.equal(afterForce.privateResources.find((p) => p.id === 'custom-priv').title, 'Custom Private Notes')
  assert.ok(afterForce.privateResources.some((p) => p.id === 'dest-only-book'))
})


