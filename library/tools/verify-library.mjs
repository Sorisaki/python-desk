// Check that the scholarly library matches its catalog.
//
// Run from the builder root:
//   .\outputs\python-tutor\windows\node.exe library/tools/verify-library.mjs
//
// Checks, in order:
//  1. catalog shape: unique ids, licence fields, review status vocabulary
//  2. acquired resources: every recorded path exists, is readable, and is non-empty
//  3. provenance: a repository snapshot records the exact commit it came from
//  4. duplicates: identical files (by SHA-256) across different resources
//  5. reference-only records: no local paths recorded
// It never executes acquired code and never writes to the library.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, extname } from 'node:path'
import { resources } from '../catalog.mjs'

const args = process.argv.slice(2)
const schemaOnly = args.includes('--schema-only')
const onlyPresent = args.includes('--only-present')

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const sources = join(root, 'sources')
const errors = []
const fail = message => errors.push(message)
const reviews = new Set(['inspected', 'sampled', 'unreviewed', 'abstract only', 'not read'])

const ids = new Set()
for (const r of resources) {
  if (!r.id || ids.has(r.id)) fail('duplicate or missing id: ' + r.id)
  ids.add(r.id)
  if (!r.title || !r.creators?.length || !r.url) fail(r.id + ': incomplete citation')
  if (!reviews.has(r.review)) fail(r.id + ': unknown review status ' + r.review)
  if (!r.license?.id || !r.license?.url || !r.license?.evidence) fail(r.id + ': licence needs id, url, and evidence')
  if (!Array.isArray(r.paths)) fail(r.id + ': paths must be an array')
  if (r.acquired === false && r.paths.length) fail(r.id + ': reference-only record lists local paths')
  if (r.acquired !== false && !r.paths.length) fail(r.id + ': acquired record lists no paths')
  if (r.acquired !== false && !r.topics?.length) fail(r.id + ': no curriculum topics')
}

const walk = path => {
  const out = []
  const visit = p => {
    const stat = statSync(p)
    if (stat.isDirectory()) for (const name of readdirSync(p)) visit(join(p, name))
    else if (stat.isFile()) out.push({ path: p, bytes: stat.size })
  }
  visit(path)
  return out
}

const hashes = new Map()
const rows = []
let skippedMissing = 0
for (const r of resources) {
  if (r.acquired === false) { rows.push([r.id, 'reference only', 0, 0]); continue }
  if (schemaOnly) { rows.push([r.id, r.kind + ' (schema only)', 0, 0]); continue }
  if (onlyPresent && !existsSync(join(sources, r.id))) {
    skippedMissing++
    continue
  }
  let files = 0
  let bytes = 0
  for (const p of r.paths) {
    const full = join(sources, p)
    if (!existsSync(full)) { fail(r.id + ': missing ' + p); continue }
    const entries = walk(full)
    if (!entries.length) fail(r.id + ': empty path ' + p)
    for (const entry of entries) {
      files++
      bytes += entry.bytes
      // Zero-byte placeholder files (e.g. Sphinx build markers) carry no content.
      if (entry.bytes === 0) continue
      // Dotfiles are repository placeholders, not library content.
      if (/[\\/]\.[^\\/]+$/.test(entry.path)) continue
      if (extname(entry.path) === '.pdf') {
        const magic = readFileSync(entry.path).subarray(0, 5).toString('latin1')
        if (magic !== '%PDF-') fail(r.id + ': not a PDF ' + relative(sources, entry.path))
      }
      if (entry.bytes <= 8 * 1024 * 1024) {
        const hash = createHash('sha256').update(readFileSync(entry.path)).digest('hex')
        const prior = hashes.get(hash)
        if (prior && prior.resource !== r.id) fail(r.id + ': duplicate file with ' + prior.resource + ' (' + relative(sources, entry.path) + ')')
        else if (!prior) hashes.set(hash, { resource: r.id, path: relative(sources, entry.path) })
      }
    }
  }
  if (r.acquired?.commit) {
    const provenance = join(sources, r.id, 'PROVENANCE.txt')
    if (!existsSync(provenance)) fail(r.id + ': missing PROVENANCE.txt')
    else if (!readFileSync(provenance, 'utf8').includes(r.acquired.commit)) fail(r.id + ': PROVENANCE.txt does not record commit ' + r.acquired.commit)
  }
  rows.push([r.id, r.kind, files, bytes])
}

const acquired = resources.filter(r => r.acquired !== false)
const totalBytes = rows.reduce((sum, row) => sum + row[3], 0)
const width = Math.max(...rows.map(row => row[0].length))
for (const [id, kind, files, bytes] of rows.sort((a, b) => a[0].localeCompare(b[0]))) {
  console.log(id.padEnd(width) + '  ' + String(files).padStart(5) + ' files  ' + (bytes / 1024 / 1024).toFixed(1).padStart(7) + ' MB  ' + kind)
}
console.log('\n' + acquired.length + ' acquired, ' + (resources.length - acquired.length) + ' reference only, ' +
  (totalBytes / 1024 / 1024).toFixed(1) + ' MB in ' + hashes.size + ' distinct files' +
  (skippedMissing ? ' (' + skippedMissing + ' not present locally, skipped via --only-present)' : ''))

if (errors.length) {
  console.log('\nFAILED')
  for (const error of errors) console.log('  - ' + error)
  process.exit(1)
}
console.log('OK')
