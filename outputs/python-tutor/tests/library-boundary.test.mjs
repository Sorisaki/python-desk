import assert from 'node:assert/strict'
import test from 'node:test'
import {
  checkCatalogAndManifestBoundary,
  checkGitignore,
  checkPersonalPaths,
  checkReleaseDisjointness,
  checkSymlinks,
  checkTrackedFiles,
  runBoundaryChecks
} from '../../../library/tools/check-boundary.mjs'

test('checkTrackedFiles allows normal app and library metadata files', () => {
  const errors = checkTrackedFiles([
    'library/catalog.mjs',
    'library/SOURCES-MANIFEST.md',
    'library/PROVENANCE.md',
    'library/tools/check-boundary.mjs',
    'outputs/python-tutor/runtime/python_stdlib.zip'
  ])
  assert.deepEqual(errors, [])
})

test('checkTrackedFiles rejects forbidden directories, archives, book binaries, traversal, and control chars', () => {
  const bad = [
    'library/sources/think-python-3e/README.md',
    'library/local/notes.txt',
    'library/derived/toc.json',
    'library/restricted/secret.txt',
    'work/tmp/scratch.txt',
    '.library-local.json',
    '.python-desk-port',
    'outputs/python-desk-v1.0.zip',
    'library/tools/../bad.mjs',
    'library/docs/paper.pdf',
    'library/docs/book.epub',
    'library/docs/scan.djvu',
    'library/docs/read.mobi',
    'library/docs/kindle.azw3',
    'library/docs/help.chm',
    'library/bad\x07file.txt'
  ]
  const errors = checkTrackedFiles(bad)
  assert.equal(errors.length, bad.length, `Expected 1 error per bad path, got:\n${errors.join('\n')}`)
})

test('checkSymlinks flags mode 120000 and allows normal file modes', () => {
  const rawStage = [
    '100644 e69de29bb2d1d6434b8b29ae775ad8c2e48c5391 0\tlibrary/catalog.mjs',
    '120000 1234567890abcdef1234567890abcdef12345678 0\tlibrary/bad-link',
    '100755 abcdef1234567890abcdef1234567890abcdef12 0\toutputs/python-tutor/start.mjs'
  ].join('\0')

  const errors = checkSymlinks(rawStage)
  assert.equal(errors.length, 1)
  assert.match(errors[0], /library\/bad-link/)
})

test('checkPersonalPaths flags Windows, macOS, and Linux personal paths while allowing GitHub Actions runner work dirs', () => {
  const winUserPath = ['C:', 'Users', 'alice', 'Documents', 'book.pdf'].join('\\')
  const appDataPath = ['C:', 'Profiles', 'App' + 'Data', 'Local', 'cache.json'].join('\\')
  const macUserPath = ['', 'Users', 'alice', 'Desktop', 'notes.txt'].join('/')
  const linuxUserPath = ['', 'home', 'alice', 'books', 'text.md'].join('/')
  const runnerWorkPath = ['', 'home', 'runner', 'work', 'python-desk', 'AGENTS.md'].join('/')

  const errors = checkPersonalPaths([
    { path: 'a.md', content: `Reading ${winUserPath}` },
    { path: 'b.md', content: `Cache ${appDataPath}` },
    { path: 'c.md', content: `Mac ${macUserPath}` },
    { path: 'd.md', content: `Linux ${linuxUserPath}` },
    { path: 'runner-ok.mjs', content: `CI ${runnerWorkPath}` },
    { path: 'binary.pdf', content: `Skipped ${winUserPath}` }
  ])

  assert.equal(errors.length, 4, `Expected 4 personal path hits, got:\n${errors.join('\n')}`)
  assert.ok(errors.some((e) => e.includes('a.md')))
  assert.ok(errors.some((e) => e.includes('b.md')))
  assert.ok(errors.some((e) => e.includes('c.md')))
  assert.ok(errors.some((e) => e.includes('d.md')))
  assert.ok(!errors.some((e) => e.includes('runner-ok.mjs')))
  assert.ok(!errors.some((e) => e.includes('binary.pdf')))
})

test('checkGitignore detects missing required rules and accepts full ruleset', () => {
  const complete = [
    '/library/sources/',
    '/library/local/',
    '/library/derived/',
    '/library/restricted/',
    '.library-local.json',
    '/work/',
    '/outputs/*.zip',
    '.python-desk-port'
  ].join('\n')
  assert.deepEqual(checkGitignore(complete), [])

  const incomplete = ['/library/sources/', '/work/'].join('\n')
  const errors = checkGitignore(incomplete)
  assert.equal(errors.length, 6)
})

test('checkCatalogAndManifestBoundary enforces restricted/personal-free isolation and path hygiene', () => {
  const clean = checkCatalogAndManifestBoundary({
    resources: [
      { id: 'open-book', access: 'open', acquired: { at: '2026-12-01' }, paths: ['open-book'] },
      { id: 'closed-book', access: 'restricted', acquired: false, paths: [] },
      { id: 'nd-book', access: 'personal-free', acquired: false, paths: [] }
    ],
    manifestText: '| open-book | 1 | 10 | `abc` |\n',
    provenanceText: '### open-book\n'
  })
  assert.deepEqual(clean, [])

  const dirty = checkCatalogAndManifestBoundary({
    resources: [
      { id: 'closed-book', access: 'restricted', acquired: { at: '2026-12-04' }, paths: ['closed-book/book.pdf'] },
      { id: 'nd-book', access: 'personal-free', acquired: false, paths: ['../escape'] }
    ],
    manifestText: '| closed-book | 1 | 10 | `abc` |\n| ghost-id | 1 | 10 | `def` |\n',
    provenanceText: '### nd-book\n### phantom-id\n'
  })
  assert.ok(dirty.length >= 7, `Expected multiple boundary violations, got:\n${dirty.join('\n')}`)
})

test('checkReleaseDisjointness guarantees library and non-app paths are excluded from release and desktop updater', () => {
  const errors = checkReleaseDisjointness({
    trackedFiles: [
      'library/catalog.mjs',
      'library/tools/check-boundary.mjs',
      'research/README.md'
    ]
  })
  assert.deepEqual(errors, [])
})

test('live repository passes runBoundaryChecks()', () => {
  const result = runBoundaryChecks()
  assert.equal(result.ok, true, result.errors.join('\n'))
})
