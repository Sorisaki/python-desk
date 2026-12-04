// Non-destructive copy-and-SHA256-verify helper to migrate a flat-legacy library vault
// (library/sources + sibling restricted/ + overlay) into a zoned external vault {open,restricted,derived}.
// Defaults to --dry-run (zero writes). Never deletes or mutates originals in the source vault.
// Usage: node library/tools/migrate-vault.mjs --to <destDir> [--from <srcVaultDir>] [--apply] [--force] [--include-derived] [--json]
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resources as defaultResources } from '../catalog.mjs'
import { loadLocalOverlay } from './lib/registry.mjs'
import { resolveVault, safeResolveInside } from './lib/vault.mjs'

function parseOption (argv, name) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === name) {
      const next = argv[i + 1]
      if (!next || next.startsWith('--')) {
        throw new Error(`${name} requires a directory path argument`)
      }
      return next
    }
    if (typeof argv[i] === 'string' && argv[i].startsWith(`${name}=`)) {
      const val = argv[i].slice(name.length + 1)
      if (!val) throw new Error(`${name}= requires a non-empty value`)
      return val
    }
  }
  return null
}

function isSameOrInside (candidate, forbiddenParent) {
  if (!forbiddenParent) return false
  const a = existsSync(candidate) ? realpathSync(resolve(candidate)) : resolve(candidate)
  const b = existsSync(forbiddenParent) ? realpathSync(resolve(forbiddenParent)) : resolve(forbiddenParent)
  const rel = relative(b, a)
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
}

function sha256File (filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex')
}

function collectZoneFiles (srcZoneDir, topName, relPrefix, outList) {
  const startAbs = safeResolveInside(srcZoneDir, topName)
  const visit = (absPath, relPath) => {
    const st = lstatSync(absPath)
    if (st.isSymbolicLink()) {
      throw new Error(`Refusing to follow symlink during migration: ${relPath}`)
    }
    if (st.isFile()) {
      const norm = relPath.replace(/\\/g, '/')
      outList.push({
        srcAbs: absPath,
        rel: norm,
        topName,
        bytes: st.size
      })
      return
    }
    if (st.isDirectory()) {
      const entries = readdirSync(absPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
      for (const entry of entries) {
        if (entry.isSymbolicLink()) {
          throw new Error(`Refusing to follow symlink during migration: ${relPath}/${entry.name}`)
        }
        const nextRel = `${relPath}/${entry.name}`.replace(/\\/g, '/')
        const nextAbs = join(absPath, entry.name)
        if (entry.isDirectory()) {
          visit(nextAbs, nextRel)
        } else if (entry.isFile()) {
          outList.push({
            srcAbs: nextAbs,
            rel: nextRel,
            topName,
            bytes: statSync(nextAbs).size
          })
        }
      }
    }
  }

  visit(startAbs, relPrefix.replace(/\\/g, '/'))
}

export function migrateVault (options = {}) {
  const argv = options.argv ?? []
  const apply = options.apply ?? argv.includes('--apply')
  const dryRun = options.dryRun ?? !apply
  const force = options.force ?? argv.includes('--force')
  const includeDerived = options.includeDerived ?? argv.includes('--include-derived')

  const toArg = options.toDir ?? parseOption(argv, '--to')
  if (!toArg) {
    throw new Error('--to <destDir> is required')
  }
  const destRoot = resolve(toArg)

  if (existsSync(destRoot)) {
    const dstStat = lstatSync(destRoot)
    if (dstStat.isSymbolicLink()) {
      throw new Error(`Destination vault root must not be a symlink: ${destRoot}`)
    }
    if (!dstStat.isDirectory()) {
      throw new Error(`Destination vault path exists and is not a directory: ${destRoot}`)
    }
  }

  const fromArg = options.fromDir ?? parseOption(argv, '--from')
  const sourceVault = options.sourceVault ?? resolveVault({
    argv: [],
    env: options.env,
    repoRoot: options.repoRoot,
    vaultDir: fromArg
  })

  for (const forbidden of [
    sourceVault.vaultRoot,
    sourceVault.openDir,
    sourceVault.restrictedDir,
    sourceVault.repoRoot
  ]) {
    if (isSameOrInside(destRoot, forbidden)) {
      throw new Error(`Destination vault ${destRoot} must be outside source vault and repository (${forbidden})`)
    }
  }

  if (!existsSync(sourceVault.openDir)) {
    throw new Error(`Source open directory does not exist: ${sourceVault.openDir}`)
  }

  const catalogResources = options.catalogResources ?? defaultResources
  const byId = new Map(catalogResources.map((r) => [r.id, r]))
  const nonOpenIds = new Set(
    catalogResources
      .filter((r) => r.access === 'restricted' || r.access === 'personal-free')
      .map((r) => r.id)
  )

  const existingOverlay = loadLocalOverlay(sourceVault, { overlayFile: options.overlayFile })

  const openItems = []
  const restrictedItems = []
  const derivedItems = []
  const routedNonOpenTopNames = new Set()

  // 1. Walk sourceVault.openDir top-level entries, separating any legacy-placed non-open items.
  const openEntries = readdirSync(sourceVault.openDir, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && e.name !== 'derived')
    .sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of openEntries) {
    if (entry.isSymbolicLink()) {
      throw new Error(`Refusing to follow symlink inside source openDir: ${entry.name}`)
    }
    const stem = extname(entry.name) ? basename(entry.name, extname(entry.name)) : entry.name
    const matchedId = byId.has(entry.name) ? entry.name : (entry.isFile() && byId.has(stem) ? stem : null)
    const overlayCopy = matchedId ? existingOverlay.localCopies[matchedId] : null
    const moveToRestricted = Boolean(
      (matchedId && nonOpenIds.has(matchedId)) ||
      (overlayCopy && overlayCopy.zone === 'restricted') ||
      (entry.name === 'restricted' && resolve(join(sourceVault.openDir, entry.name)) === resolve(sourceVault.restrictedDir))
    )

    if (entry.name === 'restricted' && resolve(join(sourceVault.openDir, entry.name)) === resolve(sourceVault.restrictedDir)) {
      continue
    }

    if (moveToRestricted) {
      collectZoneFiles(sourceVault.openDir, entry.name, entry.name, restrictedItems)
      if (matchedId) routedNonOpenTopNames.add(matchedId)
    } else {
      collectZoneFiles(sourceVault.openDir, entry.name, entry.name, openItems)
    }
  }

  // 2. Walk sourceVault.restrictedDir when distinct from openDir.
  if (existsSync(sourceVault.restrictedDir) && resolve(sourceVault.restrictedDir) !== resolve(sourceVault.openDir)) {
    const rStat = lstatSync(sourceVault.restrictedDir)
    if (rStat.isSymbolicLink()) {
      throw new Error(`Refusing to follow symlink restrictedDir: ${sourceVault.restrictedDir}`)
    }
    if (rStat.isDirectory()) {
      const restrictedEntries = readdirSync(sourceVault.restrictedDir, { withFileTypes: true })
        .filter((e) => !e.name.startsWith('.'))
        .sort((a, b) => a.name.localeCompare(b.name))
      for (const entry of restrictedEntries) {
        if (entry.isSymbolicLink()) {
          throw new Error(`Refusing to follow symlink inside source restrictedDir: ${entry.name}`)
        }
        const stem = extname(entry.name) ? basename(entry.name, extname(entry.name)) : entry.name
        const matchedId = byId.has(entry.name) ? entry.name : (entry.isFile() && byId.has(stem) ? stem : null)
        if (matchedId) routedNonOpenTopNames.add(matchedId)
        collectZoneFiles(sourceVault.restrictedDir, entry.name, entry.name, restrictedItems)
      }
    }
  }

  // 3. Optionally migrate cached derived/ artifacts.
  if (includeDerived && existsSync(sourceVault.derivedDir)) {
    const dStat = lstatSync(sourceVault.derivedDir)
    if (dStat.isSymbolicLink()) {
      throw new Error(`Refusing to follow symlink derivedDir: ${sourceVault.derivedDir}`)
    }
    if (dStat.isDirectory()) {
      const derivedEntries = readdirSync(sourceVault.derivedDir, { withFileTypes: true })
        .filter((e) => !e.name.startsWith('.'))
        .sort((a, b) => a.name.localeCompare(b.name))
      for (const entry of derivedEntries) {
        if (entry.isSymbolicLink()) {
          throw new Error(`Refusing to follow symlink inside derivedDir: ${entry.name}`)
        }
        collectZoneFiles(sourceVault.derivedDir, entry.name, entry.name, derivedItems)
      }
    }
  }

  const destVault = {
    repoRoot: sourceVault.repoRoot,
    vaultRoot: destRoot,
    source: 'cli',
    layout: 'zoned',
    openDir: join(destRoot, 'open'),
    restrictedDir: join(destRoot, 'restricted'),
    derivedDir: join(destRoot, 'derived'),
    overlayFile: join(destRoot, '.library-local.json')
  }

  const allPlanned = [
    ...openItems.map((item) => ({ ...item, zone: 'open', zoneRoot: destVault.openDir })),
    ...restrictedItems.map((item) => ({ ...item, zone: 'restricted', zoneRoot: destVault.restrictedDir })),
    ...derivedItems.map((item) => ({ ...item, zone: 'derived', zoneRoot: destVault.derivedDir }))
  ]

  let copiedFiles = 0
  let skippedIdenticalFiles = 0
  let verifiedFiles = 0
  let totalBytes = 0

  if (!dryRun) {
    mkdirSync(destVault.openDir, { recursive: true })
    mkdirSync(destVault.restrictedDir, { recursive: true })
    mkdirSync(destVault.derivedDir, { recursive: true })
  }

  const restrictedFilesMeta = []
  for (const item of allPlanned) {
    const srcSha256 = sha256File(item.srcAbs)
    totalBytes += item.bytes
    item.sha256 = srcSha256

    if (item.zone === 'restricted') {
      restrictedFilesMeta.push({
        path: item.rel,
        topName: item.topName,
        bytes: item.bytes,
        sha256: srcSha256
      })
    }

    if (dryRun) continue

    const dstAbs = safeResolveInside(item.zoneRoot, item.rel)
    if (existsSync(dstAbs)) {
      const st = lstatSync(dstAbs)
      if (st.isSymbolicLink() || !st.isFile()) {
        throw new Error(`Destination path is not a regular file: ${item.zone}/${item.rel}`)
      }
      const existingSha = sha256File(dstAbs)
      if (existingSha === srcSha256) {
        skippedIdenticalFiles++
        verifiedFiles++
        continue
      }
      if (!force) {
        throw new Error(`Destination file differs from source (${item.zone}/${item.rel}); pass --force to overwrite`)
      }
    }

    mkdirSync(dirname(dstAbs), { recursive: true })
    copyFileSync(item.srcAbs, dstAbs)
    const dstSha256 = sha256File(dstAbs)
    if (dstSha256 !== srcSha256) {
      throw new Error(`SHA-256 verification failed after copying ${item.zone}/${item.rel}: expected ${srcSha256}, got ${dstSha256}`)
    }
    copiedFiles++
    verifiedFiles++
  }

  // Migrate or synthesize .library-local.json in destination vault when needed.
  const nextLocalCopies = {}
  for (const [id, rawCopy] of Object.entries(existingOverlay.localCopies)) {
    const { zoneDir: _zd, resolvedPaths: _rp, ...copy } = rawCopy
    const updatedZone = (copy.zone === 'open' && nonOpenIds.has(id)) ? 'restricted' : copy.zone
    const matchingFiles = updatedZone === 'restricted'
      ? restrictedFilesMeta
          .filter((f) => copy.paths.some((p) => f.path === p || f.path.startsWith(p.replace(/\/?$/, '/'))))
          .map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 }))
      : (copy.files ? [...copy.files] : undefined)

    nextLocalCopies[id] = {
      ...copy,
      zone: updatedZone,
      ...(matchingFiles && matchingFiles.length ? { files: matchingFiles } : {})
    }
  }

  for (const id of [...routedNonOpenTopNames].sort()) {
    if (nextLocalCopies[id]) continue
    const filesForId = restrictedFilesMeta.filter((f) => {
      const stem = extname(f.topName) ? basename(f.topName, extname(f.topName)) : f.topName
      return f.topName === id || stem === id
    })
    if (!filesForId.length) continue
    const topSet = [...new Set(filesForId.map((f) => f.topName))]
    nextLocalCopies[id] = {
      zone: 'restricted',
      paths: topSet,
      files: filesForId.map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 })),
      scannedAt: new Date().toISOString().slice(0, 10)
    }
  }

  const nextPrivateResources = existingOverlay.privateResources.map((priv) => {
    const clean = { ...priv }
    delete clean.zoneDir
    delete clean.resolvedPaths
    delete clean.isPrivateOnly
    return clean
  })

  const shouldWriteOverlay = existingOverlay.exists || Object.keys(nextLocalCopies).length > 0 || nextPrivateResources.length > 0
  const nextOverlay = {
    version: 1,
    localCopies: nextLocalCopies,
    privateResources: nextPrivateResources
  }

  let overlayWritten = false
  if (!dryRun && shouldWriteOverlay) {
    writeFileSync(destVault.overlayFile, JSON.stringify(nextOverlay, null, 2) + '\n', 'utf8')
    loadLocalOverlay(destVault)
    overlayWritten = true
  }

  return {
    dryRun,
    applied: !dryRun,
    sourceVault,
    destVault,
    stats: {
      openFiles: openItems.length,
      restrictedFiles: restrictedItems.length,
      derivedFiles: derivedItems.length,
      totalFiles: allPlanned.length,
      totalBytes,
      copiedFiles,
      skippedIdenticalFiles,
      verifiedFiles
    },
    overlayWritten,
    overlay: shouldWriteOverlay ? nextOverlay : null
  }
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isCli) {
  const argv = process.argv.slice(2)
  const wantJson = argv.includes('--json')
  try {
    const res = migrateVault({ argv })
    if (wantJson) {
      console.log(JSON.stringify(res, null, 2))
    } else {
      const s = res.stats
      const mode = res.dryRun ? 'dry-run (no files modified)' : 'applied & SHA-256 verified'
      console.log(
        `migrate-vault [${mode}]: ${res.sourceVault.vaultRoot} (${res.sourceVault.layout}) -> ${res.destVault.vaultRoot} (zoned)`
      )
      console.log(
        `  Planned files: open=${s.openFiles}, restricted=${s.restrictedFiles}, derived=${s.derivedFiles} (${(s.totalBytes / (1024 * 1024)).toFixed(1)} MB total)`
      )
      if (!res.dryRun) {
        console.log(
          `  Copied=${s.copiedFiles}, skippedIdentical=${s.skippedIdenticalFiles}, verified=${s.verifiedFiles}, overlayWritten=${res.overlayWritten}`
        )
        console.log(`  Originals preserved intact at ${res.sourceVault.vaultRoot}`)
        console.log(`  Activate shared vault via: PYTHON_DESK_LIBRARY_DIR=${res.destVault.vaultRoot}`)
      } else {
        console.log('  Pass --apply to copy and SHA-256-verify without deleting originals.')
      }
    }
  } catch (err) {
    console.error(`ERROR: ${err.message}`)
    process.exit(1)
  }
}
