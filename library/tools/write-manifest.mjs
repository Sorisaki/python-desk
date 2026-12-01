// Generate committed library metadata from the local-only acquired sources.
// Run from anywhere: node library/tools/write-manifest.mjs (or windows/node.exe).
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resources } from '../catalog.mjs'

const library = join(dirname(fileURLToPath(import.meta.url)), '..')
const sources = join(library, 'sources')

const walk = dir => {
  const out = []
  const visit = p => {
    const stat = statSync(p)
    if (stat.isDirectory()) for (const name of readdirSync(p).sort()) visit(join(p, name))
    else if (stat.isFile()) out.push(p)
  }
  visit(dir)
  return out
}

const rows = []
const provenance = []
for (const r of resources) {
  if (r.acquired === false) continue
  const files = []
  let bytes = 0
  for (const p of r.paths) {
    const full = join(sources, p)
    if (!existsSync(full)) continue
    for (const file of walk(full)) {
      const rel = relative(sources, file).split('\\').join('/')
      const hash = createHash('sha256').update(readFileSync(file)).digest('hex')
      files.push([rel, hash])
      bytes += statSync(file).size
    }
  }
  files.sort((a, b) => a[0].localeCompare(b[0]))
  const tree = createHash('sha256')
  for (const [rel, hash] of files) tree.update(rel + '\0' + hash + '\n')
  rows.push([r.id, files.length, bytes, tree.digest('hex')].join('\t'))

  const prov = join(sources, r.id, 'PROVENANCE.txt')
  if (existsSync(prov)) {
    provenance.push('### ' + r.id + '\n\n```text\n' + readFileSync(prov, 'utf8').trim() + '\n```\n')
  }
}

const header = [
  '# Library source manifest',
  '',
  'Generated from the local acquired copies under `library/sources/` (not tracked).',
  'Regenerate from a verified local copy with `node library/tools/write-manifest.mjs`.',
  '`tree_sha256` is the SHA-256 of the sorted `relative-path\\0file-sha256\\n` stream,',
  'so it changes whenever a tracked resource file changes.',
  '',
  '| Resource | Files | Bytes | Tree SHA-256 |',
  '| --- | ---: | ---: | --- |',
  ...rows.map(row => {
    const [id, count, bytes, hash] = row.split('\t')
    return `| ${id} | ${count} | ${bytes} | \`${hash}\` |`
  }),
  '',
  `Total: ${rows.reduce((sum, row) => sum + Number(row.split('\t')[1]), 0)} files, ` +
    `${rows.reduce((sum, row) => sum + Number(row.split('\t')[2]), 0)} bytes across ${rows.length} acquired resources.`,
  ''
].join('\n')

const provDoc = [
  '# Library source provenance',
  '',
  'Copied from the `PROVENANCE.txt` file of each acquired resource. The local',
  'material itself is under `library/sources/` and is not tracked; see',
  '`library/README.md`. Each record names the upstream repository or archive, the',
  'exact commit where one exists, the acquisition date, and any pruning.',
  '',
  ...provenance
].join('\n')

writeFileSync(join(library, 'SOURCES-MANIFEST.md'), header)
writeFileSync(join(library, 'PROVENANCE.md'), provDoc)
console.log('wrote library/SOURCES-MANIFEST.md and library/PROVENANCE.md')
