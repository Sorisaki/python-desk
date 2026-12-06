import assert from 'node:assert/strict'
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
import { deflateSync } from 'node:zlib'
import { extractSection } from '../../../library/tools/extract-section.mjs'
import { indexResources, parseDocumentHeadings } from '../../../library/tools/index-toc.mjs'
import { extractPdfText, PDF_FALLBACK_HINT } from '../../../library/tools/lib/pdf.mjs'
import { resolveVault } from '../../../library/tools/lib/vault.mjs'
import { createStoredZip } from '../../../library/tools/lib/zip.mjs'
import { queryLibrary } from '../../../library/tools/query-library.mjs'
import { verifyLibrary } from '../../../library/tools/verify-library.mjs'

function makeTempDir (t, prefix = 'pd-ret-test-') {
  const dir = mkdtempSync(join(tmpdir(), prefix))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

function buildMinimalPdf (pageText, outlineTitle = 'Chapter 1: Primes') {
  const streamBody = `BT /F1 12 Tf 72 720 Td (${pageText}) Tj ET`
  const compressed = deflateSync(Buffer.from(streamBody, 'latin1'))
  const parts = [
    '%PDF-1.4\n',
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R /Outlines 4 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Outlines /First 5 0 R /Last 5 0 R /Count 1 >>\nendobj\n',
    `5 0 obj\n<< /Title (${outlineTitle}) /Parent 4 0 R /Dest [3 0 R /Fit] >>\nendobj\n`,
    Buffer.concat([
      Buffer.from(`6 0 obj\n<< /Length ${compressed.length} /Filter /FlateDecode >>\nstream\n`, 'latin1'),
      compressed,
      Buffer.from('\nendstream\nendobj\n%%EOF\n', 'latin1')
    ])
  ]
  return Buffer.concat(parts.map((p) => (Buffer.isBuffer(p) ? p : Buffer.from(p, 'latin1'))))
}

function buildSyntheticEpub () {
  const containerXml = '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'
  const contentOpf = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<package xmlns="http://www.idpf.org/2007/opf" version="3.0">',
    '  <manifest>',
    '    <item id="nav" href="nav.xhtml" properties="nav" media-type="application/xhtml+xml"/>',
    '    <item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/>',
    '  </manifest>',
    '  <spine><itemref idref="ch1"/></spine>',
    '</package>'
  ].join('\n')
  const navXhtml = [
    '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops">',
    '<body><nav epub:type="toc"><ol><li><a href="ch1.xhtml">Modular Arithmetic</a></li></ol></nav></body>',
    '</html>'
  ].join('\n')
  const ch1Xhtml = [
    '<html xmlns="http://www.w3.org/1999/xhtml">',
    '<body><h1>Modular Arithmetic</h1><p>Remainders partition integers into congruence classes.</p></body>',
    '</html>'
  ].join('\n')

  return createStoredZip([
    { name: 'mimetype', data: 'application/epub+zip' },
    { name: 'META-INF/container.xml', data: containerXml },
    { name: 'OEBPS/content.opf', data: contentOpf },
    { name: 'OEBPS/nav.xhtml', data: navXhtml },
    { name: 'OEBPS/ch1.xhtml', data: ch1Xhtml }
  ])
}

function makeFixtureCatalog () {
  return [
    {
      id: 'sample-texts',
      title: 'Sample Multi-Format Open Resource',
      creators: ['Test Author'],
      year: 2025,
      kind: 'multi-format',
      url: 'https://example.org/sample-texts',
      acquired: { from: 'https://example.org/sample-texts', at: '2026-12-01' },
      license: { id: 'MIT', name: 'MIT', url: 'https://example.org/lic', evidence: 'LICENSE' },
      paths: ['sample-texts'],
      topics: ['number-theory', 'algorithms'],
      use: 'Multi-format indexing and section slicing test fixture.',
      limits: 'Synthetic fixture.',
      review: 'inspected',
      domain: 'pure-math',
      level: 'undergrad',
      access: 'open',
      redistribution: 'remixable',
      courseLinks: ['math']
    },
    {
      id: 'crypto-monograph',
      title: 'Mathematical Cryptography Monograph',
      creators: ['Crypto Author'],
      year: 2024,
      kind: 'textbook',
      url: 'https://example.org/crypto-monograph',
      acquired: false,
      license: { id: 'publisher', name: 'Commercial', url: 'https://example.org/pub', evidence: 'Copyright' },
      paths: [],
      topics: ['cryptography', 'number-theory'],
      use: 'RSA oracle and Diffie-Hellman key exchange security.',
      limits: 'Commercial book.',
      review: 'sampled',
      domain: 'cryptography',
      secondaryDomains: ['pure-math'],
      level: 'undergrad',
      access: 'restricted',
      redistribution: 'read-only',
      courseLinks: ['math', 'python']
    },
    {
      id: 'physics-fields',
      title: 'Classical Electromagnetism and Vector Fields',
      creators: ['Physics Author'],
      year: 2023,
      kind: 'textbook',
      url: 'https://example.org/physics-fields',
      acquired: false,
      license: { id: 'CC-BY-4.0', name: 'CC BY 4.0', url: 'https://example.org/cc', evidence: 'Header' },
      paths: [],
      topics: ['physics'],
      use: 'Electric field, magnetic field, and Maxwell equations.',
      limits: 'Test fixture.',
      review: 'sampled',
      domain: 'physics',
      level: 'undergrad',
      access: 'open',
      redistribution: 'remixable',
      courseLinks: ['physics']
    },
    {
      id: 'systems-kernel',
      title: 'Operating System Kernel Architecture',
      creators: ['Systems Author'],
      year: 2024,
      kind: 'textbook',
      url: 'https://example.org/systems-kernel',
      acquired: { from: 'https://example.org/systems-kernel', at: '2026-12-01' },
      license: { id: 'MIT', name: 'MIT', url: 'https://example.org/lic', evidence: 'LICENSE' },
      paths: ['systems-kernel'],
      topics: ['operating-systems', 'kernel'],
      use: 'Page tables, traps, and system calls inside the OS kernel.',
      limits: 'Test fixture.',
      review: 'sampled',
      domain: 'systems',
      level: 'undergrad',
      access: 'open',
      redistribution: 'remixable',
      courseLinks: ['c']
    }
  ]
}

test('parseDocumentHeadings handles Markdown, notebooks, RST, AsciiDoc, LaTeX theorems, PreTeXt/CNXML, HTML, and TXT', () => {
  const md = [
    '---',
    'title: Ignore me',
    '---',
    '# Top Heading',
    '```python',
    '# Not a heading inside fenced code',
    '```',
    'Setext Section',
    '--------------',
    'Prose here.'
  ].join('\n')
  const mdOut = parseDocumentHeadings('doc.md', md)
  assert.deepEqual(mdOut.map((h) => h.title), ['Top Heading', 'Setext Section'])

  const nb = JSON.stringify({
    cells: [
      { cell_type: 'markdown', source: ['# Notebook Intro\n', 'Some prose'] },
      { cell_type: 'code', source: ['# code comment ignored'] },
      { cell_type: 'markdown', source: ['## Trace Example\n'] }
    ]
  })
  const nbOut = parseDocumentHeadings('nb.ipynb', nb)
  assert.equal(nbOut.length, 2)
  assert.equal(nbOut[0].cell, 0)
  assert.equal(nbOut[1].cell, 2)

  const rst = 'Title Here\n==========\n\nSub Section\n-----------\n'
  assert.deepEqual(parseDocumentHeadings('doc.rst', rst).map((h) => [h.level, h.title]), [
    [1, 'Title Here'],
    [2, 'Sub Section']
  ])

  const adoc = '= Top Ascii\n----\n== Not Inside Listing\n----\n== Real Child\n'
  assert.deepEqual(parseDocumentHeadings('doc.adoc', adoc).map((h) => h.title), ['Top Ascii', 'Real Child'])

  const tex = [
    '\\section{Congruences}',
    '\\begin{theorem}[Fermat Little]\\label{thm:flt}',
    'If $p$ is prime and $p \\nmid a$, then $a^{p-1} \\equiv 1 \\pmod p$.',
    '\\end{theorem}'
  ].join('\n')
  const texOut = parseDocumentHeadings('ch1.tex', tex)
  assert.equal(texOut.length, 2)
  assert.equal(texOut[0].title, 'Congruences')
  assert.equal(texOut[1].kind, 'theorem')
  assert.equal(texOut[1].env, 'theorem')
  assert.equal(texOut[1].anchor, 'thm:flt')

  const ptx = '<section xml:id="sec-gcd"><title>Euclidean Algorithm</title><theorem xml:id="thm-bezout"><title>Bezout</title></theorem></section>'
  assert.deepEqual(parseDocumentHeadings('book.ptx', ptx).map((h) => [h.kind, h.title, h.anchor]), [
    ['heading', 'Euclidean Algorithm', 'sec-gcd'],
    ['theorem', 'Bezout', 'thm-bezout']
  ])

  const html = '<html><head><style>h1{}</style></head><body>\n<h2 id="intro">Units &amp; Zero Divisors</h2></body></html>'
  const htmlOut = parseDocumentHeadings('page.html', html)
  assert.equal(htmlOut[0].title, 'Units & Zero Divisors')
  assert.equal(htmlOut[0].anchor, 'intro')
  assert.equal(htmlOut[0].line, 2)

  const txt = '1. Introduction\nBody text\n2.1RSA Keys\n2.2 Padding Oracle\n'
  const txtOut = parseDocumentHeadings('rfc.txt', txt)
  assert.deepEqual(txtOut.map((h) => h.title), ['1. Introduction', '2.2 Padding Oracle'])
})

test('index-toc.mjs writes derived TOC JSON across formats, handles EPUB and PDF, and respects cache fingerprint', (t) => {
  const root = makeTempDir(t, 'pd-idx-')
  const vaultRoot = join(root, 'vault')
  const openDir = join(vaultRoot, 'open', 'sample-texts')
  const restrictedDir = join(vaultRoot, 'restricted', 'crypto-monograph')
  mkdirSync(openDir, { recursive: true })
  mkdirSync(restrictedDir, { recursive: true })

  writeFileSync(join(openDir, 'notes.md'), '# Primes\nPrime numbers.\n## Sieve\nCross out multiples.\n')
  writeFileSync(join(openDir, 'theorems.tex'), '\\section{Euclid}\n\\begin{theorem}[Infinitude]\\label{thm:inf}\nProof.\n\\end{theorem}\n')
  writeFileSync(join(openDir, 'nb.ipynb'), JSON.stringify({
    cells: [
      { cell_type: 'markdown', source: ['# Power Mod\n', 'Binary powering.'] },
      { cell_type: 'code', source: ['print(pow(2, 10, 11))'] },
      { cell_type: 'markdown', source: ['# Next Topic\n'] }
    ]
  }))
  writeFileSync(join(openDir, 'book.epub'), buildSyntheticEpub())
  writeFileSync(join(restrictedDir, 'book.pdf'), buildMinimalPdf('Hello primes'))

  writeFileSync(join(vaultRoot, '.library-local.json'), JSON.stringify({
    version: 1,
    localCopies: {
      'crypto-monograph': { zone: 'restricted', paths: ['crypto-monograph/book.pdf'] }
    }
  }))

  const vault = resolveVault({ vaultDir: vaultRoot })
  const catalog = makeFixtureCatalog()
  const pdfTools = { mutool: false, pdftotext: false, pdfinfo: false }

  // Dry-run writes nothing
  const dry = indexResources({ vault, catalogResources: catalog, ids: ['sample-texts'], dryRun: true, pdfTools })
  assert.equal(dry.results[0].status, 'dry-run')
  assert.equal(existsSync(dry.results[0].outPath), false)

  // Apply writes TOCs under derived/toc/<id>.json
  const res = indexResources({ vault, catalogResources: catalog, ids: ['sample-texts', 'crypto-monograph'], pdfTools })
  assert.equal(res.results[0].status, 'indexed')
  assert.equal(res.results[1].status, 'indexed')

  const openToc = JSON.parse(readFileSync(res.results[0].outPath, 'utf8'))
  assert.ok(openToc.entries.some((e) => e.title === 'Primes'))
  assert.ok(openToc.entries.some((e) => e.kind === 'theorem' && e.anchor === 'thm:inf'))
  assert.ok(openToc.entries.some((e) => e.kind === 'epub-nav' && e.title === 'Modular Arithmetic'))

  const pdfToc = JSON.parse(readFileSync(res.results[1].outPath, 'utf8'))
  assert.equal(pdfToc.pdfFiles[0].pageCount, 1)
  assert.equal(pdfToc.entries[0].title, 'Chapter 1: Primes')
  assert.equal(pdfToc.entries[0].page, 1)
  assert.equal(pdfToc.hints[0], PDF_FALLBACK_HINT)

  // Second run hits cache unless --force
  const cached = indexResources({ vault, catalogResources: catalog, ids: ['sample-texts'], pdfTools })
  assert.equal(cached.results[0].status, 'cached')

  const forced = indexResources({ vault, catalogResources: catalog, ids: ['sample-texts'], force: true, pdfTools })
  assert.equal(forced.results[0].status, 'indexed')

  const domainScoped = indexResources({ vault, catalogResources: catalog, domain: 'pure-math,cryptography', dryRun: true, pdfTools })
  assert.deepEqual(domainScoped.results.map((r) => r.id).sort(), ['crypto-monograph', 'sample-texts'])

  assert.throws(() => indexResources({ vault, catalogResources: catalog, domain: 'nonexistent-domain', dryRun: true }), /Invalid --domain/)
})

test('extract-section.mjs extracts sections across Markdown/LaTeX/ipynb/EPUB/PDF with provenance header and safety checks', (t) => {
  const root = makeTempDir(t, 'pd-ext-')
  const vaultRoot = join(root, 'vault')
  const openDir = join(vaultRoot, 'open', 'sample-texts')
  const restrictedDir = join(vaultRoot, 'restricted', 'crypto-monograph')
  const outside = makeTempDir(t, 'pd-ext-outside-')
  mkdirSync(openDir, { recursive: true })
  mkdirSync(restrictedDir, { recursive: true })

  writeFileSync(join(openDir, 'notes.md'), '# Primes\nIntro line.\n## Sieve\nLine A\nLine B\n## End\nAfter.\n')
  writeFileSync(join(openDir, 'theorems.tex'), '\\section{Euclid}\n\\begin{theorem}[Infinitude]\\label{thm:inf}\nInfinitely many primes.\n\\end{theorem}\nMore text.\n')
  writeFileSync(join(openDir, 'nb.ipynb'), JSON.stringify({
    cells: [
      { cell_type: 'markdown', source: ['# Power Mod\n', 'Fast exponentiation.'] },
      { cell_type: 'code', source: ['pow(2, 5, 7)'] },
      { cell_type: 'markdown', source: ['# Next Chapter\n', 'Other content.'] }
    ]
  }))
  writeFileSync(join(openDir, 'book.epub'), buildSyntheticEpub())
  writeFileSync(join(restrictedDir, 'book.pdf'), buildMinimalPdf('Hello primes'))
  writeFileSync(join(outside, 'secret.txt'), 'forbidden')
  symlinkSync(outside, join(openDir, 'sym-out'))

  writeFileSync(join(vaultRoot, '.library-local.json'), JSON.stringify({
    version: 1,
    localCopies: {
      'crypto-monograph': { zone: 'restricted', paths: ['crypto-monograph/book.pdf'] }
    }
  }))

  const vault = resolveVault({ vaultDir: vaultRoot })
  const catalog = makeFixtureCatalog()
  const pdfTools = { mutool: false, pdftotext: false, pdfinfo: false }

  const mdSec = extractSection({ vault, catalogResources: catalog, id: 'sample-texts', section: 'Sieve' })
  assert.match(mdSec.formatted, /Redistribution: remixable/)
  assert.ok(mdSec.text.includes('Line A') && !mdSec.text.includes('After.'))

  const texSec = extractSection({ vault, catalogResources: catalog, id: 'sample-texts', section: 'Infinitude', file: 'sample-texts/theorems.tex' })
  assert.ok(texSec.text.includes('Infinitely many primes') && !texSec.text.includes('More text'))

  const nbSec = extractSection({ vault, catalogResources: catalog, id: 'sample-texts', section: 'Power Mod', file: 'sample-texts/nb.ipynb' })
  assert.ok(nbSec.text.includes('pow(2, 5, 7)') && !nbSec.text.includes('Other content'))

  const epubSec = extractSection({ vault, catalogResources: catalog, id: 'sample-texts', file: 'sample-texts/book.epub#OEBPS/ch1.xhtml' })
  assert.ok(epubSec.text.includes('Remainders partition integers'))

  const lineSec = extractSection({ vault, catalogResources: catalog, id: 'sample-texts', file: 'sample-texts/notes.md', lines: '1-2', maxChars: 120, cache: true })
  assert.equal(lineSec.range, 'lines 1-2')
  assert.ok(existsSync(lineSec.cachePath))

  const pdfSec = extractSection({ vault, catalogResources: catalog, id: 'crypto-monograph', pdfTools })
  assert.match(pdfSec.formatted, /Redistribution: read-only/)
  assert.match(pdfSec.formatted, /never paste passages/i)
  assert.equal(pdfSec.range, 'full PDF stream slice')
  assert.equal(pdfSec.hint, PDF_FALLBACK_HINT)
  assert.ok(pdfSec.text.includes('Hello primes'))

  const unRangedDirect = extractPdfText(join(restrictedDir, 'book.pdf'), { tools: pdfTools })
  assert.equal(unRangedDirect.pageRange, null)
  assert.equal(unRangedDirect.hint, PDF_FALLBACK_HINT)

  assert.throws(
    () => extractSection({ vault, catalogResources: catalog, id: 'crypto-monograph', pages: '1', pdfTools }),
    /pdftotext.*mutool|mutool.*pdftotext/i
  )
  assert.throws(
    () => extractPdfText(join(restrictedDir, 'book.pdf'), { startPage: 2, endPage: 4, tools: pdfTools }),
    /pdftotext.*mutool|mutool.*pdftotext/i
  )

  assert.throws(() => extractSection({ vault, catalogResources: catalog, id: 'sample-texts', file: '../escape.txt' }), /traversal/)
  assert.throws(() => extractSection({ vault, catalogResources: catalog, id: 'sample-texts', file: 'sample-texts/sym-out/secret.txt' }), /Symlink/)
})

test('query-library.mjs prevents cross-domain collisions, uses cached TOCs & guides, and runs cleanly in hosted mode', (t) => {
  const root = makeTempDir(t, 'pd-qry-')
  const vaultRoot = join(root, 'vault')
  const openDir = join(vaultRoot, 'open', 'systems-kernel')
  const restrictedDir = join(vaultRoot, 'restricted', 'crypto-monograph')
  mkdirSync(openDir, { recursive: true })
  mkdirSync(restrictedDir, { recursive: true })

  writeFileSync(join(openDir, 'trap.md'), '# System Call Trap Handler\nSwitching from user to kernel mode.\n')
  writeFileSync(join(restrictedDir, 'book.pdf'), buildMinimalPdf('Oracle attack details'))
  writeFileSync(join(vaultRoot, '.library-local.json'), JSON.stringify({
    version: 1,
    localCopies: {
      'crypto-monograph': { zone: 'restricted', paths: ['crypto-monograph/book.pdf'] }
    }
  }))

  const vault = resolveVault({ vaultDir: vaultRoot })
  const catalog = makeFixtureCatalog()
  indexResources({ vault, catalogResources: catalog, ids: ['systems-kernel'], pdfTools: { mutool: false, pdftotext: false, pdfinfo: false } })

  // Scoped domain isolation: 'field' in physics must NOT pull cryptography or math
  const phys = queryLibrary({ vault, catalogResources: catalog, domain: 'physics', query: 'field' })
  assert.deepEqual(phys.hits.map((h) => h.id), ['physics-fields'])

  // 'oracle' in cryptography finds local restricted book via overlay without touching physics/systems
  const cryp = queryLibrary({ vault, catalogResources: catalog, domain: 'cryptography', query: 'oracle' })
  assert.equal(cryp.hits[0].id, 'crypto-monograph')
  assert.equal(cryp.hits[0].localAvailable, true)
  assert.equal(cryp.hits[0].zone, 'restricted')
  assert.ok(cryp.guideHits.some((g) => g.id === 'number-theory-cryptography'))

  // TOC + --deep grep on systems
  const sys = queryLibrary({ vault, catalogResources: catalog, domain: 'systems', query: 'Trap Handler', deep: true })
  assert.equal(sys.hits[0].id, 'systems-kernel')
  assert.ok(sys.hits[0].tocMatches.some((m) => m.title.includes('Trap Handler')))
  assert.ok(sys.hits[0].deepSnippets.some((s) => s.line === 1))

  // Hosted mode (absent vault directory) returns metadata + guide hits cleanly with zero errors
  const missingVault = resolveVault({ vaultDir: join(root, 'does-not-exist') })
  const hosted = queryLibrary({ vault: missingVault, catalogResources: catalog, domain: 'cryptography', query: 'oracle' })
  assert.equal(hosted.mode, 'hosted')
  assert.equal(hosted.hits[0].id, 'crypto-monograph')
  assert.equal(hosted.hits[0].localAvailable, false)
})

test('verify-library.mjs validates guide Catalog sources tables under --schema-only', (t) => {
  const liveRes = verifyLibrary({ schemaOnly: true })
  assert.equal(liveRes.ok, true, liveRes.errors.join('\n'))
  assert.ok(liveRes.stats.guidesChecked >= 1)

  const tempGuides = makeTempDir(t, 'pd-bad-guide-')
  writeFileSync(join(tempGuides, 'broken-guide.md'), [
    '# Broken Guide',
    '',
    '## Catalog sources',
    '',
    '| Catalog ID | Role | Access | Focus |',
    '| --- | --- | --- | --- |',
    '| `definitely-missing-book` | Core | open | Ch. 1 |'
  ].join('\n'))

  const badRes = verifyLibrary({ schemaOnly: true, guidesDir: tempGuides })
  assert.equal(badRes.ok, false)
  assert.ok(badRes.errors.some((e) => e.includes('definitely-missing-book')))
})
