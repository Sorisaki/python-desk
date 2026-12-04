// Generate committed library metadata (SOURCES-MANIFEST.md and PROVENANCE.md) from open local copies.
// Run from anywhere: node library/tools/write-manifest.mjs [--vault <dir>] [--out-dir <dir>] [--dry-run] [--prune-missing]
import { createHash } from 'node:crypto'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync
} from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resources as defaultResources } from '../catalog.mjs'
import { getPublicOpenResources } from './lib/registry.mjs'
import { resolveVault, safeResolveInside } from './lib/vault.mjs'

function parseOption (argv, name) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === name) {
      const next = argv[i + 1]
      if (!next || next.startsWith('--')) {
        throw new Error(`${name} requires a value`)
      }
      return next
    }
    if (typeof argv[i] === 'string' && argv[i].startsWith(`${name}=`)) {
      return argv[i].slice(name.length + 1)
    }
  }
  return null
}

function isExcludedFromManifest (relPath, resourceId) {
  const normalized = relPath.replace(/\\/g, '/')
  if (
    normalized === 'PROVENANCE.txt' ||
    normalized === `${resourceId}/PROVENANCE.txt` ||
    normalized.endsWith('/PROVENANCE.txt')
  ) {
    return true
  }
  return normalized.startsWith('derived/') || normalized.includes('/derived/')
}

function walkOpenFiles (openDir, relStart, resourceId) {
  const startAbs = safeResolveInside(openDir, relStart)
  const collected = []

  const visit = (absPath, relPath) => {
    const st = lstatSync(absPath)
    if (st.isSymbolicLink()) {
      throw new Error(`${resourceId}: symbolic link inside open vault is forbidden: ${relPath}`)
    }
    if (st.isFile()) {
      const norm = relPath.replace(/\\/g, '/')
      if (!isExcludedFromManifest(norm, resourceId)) {
        collected.push({ absPath, relPath: norm, size: st.size })
      }
      return
    }
    if (st.isDirectory()) {
      const entries = readdirSync(absPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
      for (const entry of entries) {
        const nextRel = `${relPath}/${entry.name}`.replace(/\\/g, '/')
        const nextAbs = join(absPath, entry.name)
        if (entry.isSymbolicLink()) {
          throw new Error(`${resourceId}: symbolic link inside open vault is forbidden: ${nextRel}`)
        }
        if (entry.isDirectory()) {
          visit(nextAbs, nextRel)
        } else if (entry.isFile()) {
          if (!isExcludedFromManifest(nextRel, resourceId)) {
            collected.push({ absPath: nextAbs, relPath: nextRel, size: lstatSync(nextAbs).size })
          }
        }
      }
    }
  }

  visit(startAbs, relStart.replace(/\\/g, '/'))
  return collected
}

function parseExistingManifest (text) {
  const map = new Map()
  if (typeof text !== 'string' || !text) return map
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\|\s*([a-z0-9][a-z0-9._-]*)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*`([0-9a-f]{64})`\s*\|$/i)
    if (m) {
      map.set(m[1], { id: m[1], files: Number(m[2]), bytes: Number(m[3]), sha256: m[4] })
    }
  }
  return map
}

function parseExistingProvenance (text) {
  const map = new Map()
  if (typeof text !== 'string' || !text) return map
  const normalized = text.replace(/\r\n/g, '\n')
  for (const match of normalized.matchAll(/### ([a-z0-9][a-z0-9._-]*)\n\n```text\n([\s\S]*?)\n```/g)) {
    const id = match[1].trim()
    map.set(id, `### ${id}\n\n\`\`\`text\n${match[2].trim()}\n\`\`\`\n`)
  }
  return map
}

function synthesizeProvenanceBlock (r) {
  const acq = r.acquired || {}
  const lines = []
  if (acq.commit) {
    lines.push(`repository: ${acq.from}`)
    lines.push(`commit: ${acq.commit}`)
    if (acq.ref) lines.push(`ref: ${acq.ref}`)
  } else {
    lines.push(`source: ${acq.from}`)
  }
  if (acq.at) lines.push(`acquired: ${acq.at}`)
  if (Array.isArray(acq.include) && acq.include.length) {
    lines.push(`included: ${acq.include.join(', ')}`)
  }
  if (Array.isArray(acq.zipKeep) && acq.zipKeep.length) {
    lines.push(`zip-keep: ${acq.zipKeep.join(', ')}`)
  }
  if (Array.isArray(acq.prune) && acq.prune.length) {
    lines.push(`pruned: ${acq.prune.join(', ')}`)
  }
  if (Array.isArray(acq.pruneExtensions) && acq.pruneExtensions.length) {
    lines.push(`pruned-extensions: ${acq.pruneExtensions.join(', ')}`)
  }
  lines.push('note: synthesized from library/catalog.mjs (local PROVENANCE.txt absent)')
  return `### ${r.id}\n\n\`\`\`text\n${lines.join('\n')}\n\`\`\`\n`
}

export function generateManifestAndProvenance (options = {}) {
  const argv = options.argv ?? []
  const pruneMissing = options.pruneMissing ?? argv.includes('--prune-missing')
  const vault = options.vault ?? resolveVault({
    argv,
    env: options.env,
    repoRoot: options.repoRoot,
    vaultDir: options.vaultDir
  })

  const sourceCatalog = options.catalogResources ?? defaultResources
  const openResources = getPublicOpenResources(sourceCatalog)
  const openIds = new Set(openResources.map((r) => r.id))

  const existingManifest = parseExistingManifest(options.existingManifestText ?? '')
  const existingProvenance = parseExistingProvenance(options.existingProvenanceText ?? '')

  // Guard against any accidental non-open rows in prior inputs.
  for (const key of [...existingManifest.keys()]) {
    if (!openIds.has(key)) existingManifest.delete(key)
  }
  for (const key of [...existingProvenance.keys()]) {
    if (!openIds.has(key)) existingProvenance.delete(key)
  }

  const rows = []
  const provenanceBlocks = []
  const preservedIds = []
  const computedIds = []
  const skippedAbsentIds = []

  for (const r of openResources) {
    if (r.isPrivateOnly || r.access !== 'open') {
      throw new Error(`Refusing non-open resource in public manifest generation: ${r.id}`)
    }
    if (r.acquired === false) continue

    const presentLocally = r.paths.length > 0 && r.paths.every((p) => {
      const resolvedPath = safeResolveInside(vault.openDir, p)
      return existsSync(resolvedPath)
    })

    if (!presentLocally) {
      if (!pruneMissing && existingManifest.has(r.id)) {
        rows.push(existingManifest.get(r.id))
        if (existingProvenance.has(r.id)) {
          provenanceBlocks.push(existingProvenance.get(r.id))
        }
        preservedIds.push(r.id)
      } else {
        skippedAbsentIds.push(r.id)
      }
      continue
    }

    const fileMap = new Map()
    for (const p of r.paths) {
      for (const entry of walkOpenFiles(vault.openDir, p, r.id)) {
        if (!fileMap.has(entry.relPath)) {
          fileMap.set(entry.relPath, entry)
        }
      }
    }

    const hashed = []
    let bytes = 0
    for (const entry of fileMap.values()) {
      const digest = createHash('sha256').update(readFileSync(entry.absPath)).digest('hex')
      hashed.push([entry.relPath, digest])
      bytes += entry.size
    }

    hashed.sort((a, b) => a[0].localeCompare(b[0]))
    const tree = createHash('sha256')
    for (const [relPath, digest] of hashed) {
      tree.update(`${relPath}\0${digest}\n`)
    }

    rows.push({
      id: r.id,
      files: hashed.length,
      bytes,
      sha256: tree.digest('hex')
    })
    computedIds.push(r.id)

    const provAbs = safeResolveInside(vault.openDir, `${r.id}/PROVENANCE.txt`)
    if (existsSync(provAbs)) {
      const normalizedProv = readFileSync(provAbs, 'utf8').replace(/\r\n/g, '\n').trim()
      provenanceBlocks.push(`### ${r.id}\n\n\`\`\`text\n${normalizedProv}\n\`\`\`\n`)
    } else if (existingProvenance.has(r.id)) {
      provenanceBlocks.push(existingProvenance.get(r.id))
    } else {
      provenanceBlocks.push(synthesizeProvenanceBlock(r))
    }
  }

  const totalFiles = rows.reduce((sum, row) => sum + row.files, 0)
  const totalBytes = rows.reduce((sum, row) => sum + row.bytes, 0)

  const manifestText = [
    '# Library source manifest',
    '',
    'Generated from the local acquired copies under `library/sources/` (not tracked).',
    'Regenerate from a verified local copy with `node library/tools/write-manifest.mjs`.',
    '`tree_sha256` is the SHA-256 of the sorted `relative-path\\0file-sha256\\n` stream,',
    'so it changes whenever a tracked resource file changes.',
    '',
    '| Resource | Files | Bytes | Tree SHA-256 |',
    '| --- | ---: | ---: | --- |',
    ...rows.map((row) => `| ${row.id} | ${row.files} | ${row.bytes} | \`${row.sha256}\` |`),
    '',
    `Total: ${totalFiles} files, ${totalBytes} bytes across ${rows.length} acquired resources.`,
    ''
  ].join('\n')

  const provenanceText = [
    '# Library source provenance',
    '',
    'Copied from the `PROVENANCE.txt` file of each acquired resource. The local',
    'material itself is under `library/sources/` and is not tracked; see',
    '`library/README.md`. Each record names the upstream repository or archive, the',
    'exact commit where one exists, the acquisition date, and any pruning.',
    '',
    ...provenanceBlocks
  ].join('\n')

  return {
    manifestText,
    provenanceText,
    rows,
    provenanceCount: provenanceBlocks.length,
    preservedIds,
    computedIds,
    skippedAbsentIds,
    vault
  }
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isCli) {
  const argv = process.argv.slice(2)
  const dryRun = argv.includes('--dry-run')
  const pruneMissing = argv.includes('--prune-missing')
  const outDirArg = parseOption(argv, '--out-dir')

  const vault = resolveVault({ argv })
  const libraryDir = join(vault.repoRoot, 'library')
  const outDir = outDirArg ? resolve(outDirArg) : libraryDir

  const readBaseDir = (fileName) => {
    const outFile = join(outDir, fileName)
    if (existsSync(outFile)) return readFileSync(outFile, 'utf8')
    const repoFile = join(libraryDir, fileName)
    if (existsSync(repoFile)) return readFileSync(repoFile, 'utf8')
    return ''
  }

  const result = generateManifestAndProvenance({
    argv,
    vault,
    pruneMissing,
    existingManifestText: readBaseDir('SOURCES-MANIFEST.md'),
    existingProvenanceText: readBaseDir('PROVENANCE.md')
  })

  if (!dryRun) {
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, 'SOURCES-MANIFEST.md'), result.manifestText, 'utf8')
    writeFileSync(join(outDir, 'PROVENANCE.md'), result.provenanceText, 'utf8')
  }

  const prefix = dryRun ? '[dry-run] ' : ''
  console.log(
    `${prefix}${dryRun ? 'Would write' : 'Wrote'} SOURCES-MANIFEST.md and PROVENANCE.md in ${outDir}: ` +
    `${result.rows.length} rows (${result.computedIds.length} computed from disk, ` +
    `${result.preservedIds.length} absent preserved, ${result.skippedAbsentIds.length} absent skipped).`
  )
}
