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
import { basename, dirname, extname, isAbsolute, join, relative, resolve } from 'node:path'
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

function normalizeRelPath (p) {
  const norm = String(p ?? '').replace(/\\/g, '/').replace(/\/+/g, '/').replace(/^\/+|\/+$/g, '')
  return norm === '.' ? '' : norm
}

function matchesDeclaredPath (relPath, declaredPath) {
  const rel = normalizeRelPath(relPath)
  const decl = normalizeRelPath(declaredPath)
  return Boolean(decl) && (rel === decl || rel.startsWith(decl + '/'))
}

function stripOverlayRuntimeFields (entry) {
  const { zoneDir: _zd, resolvedPaths: _rp, isPrivateOnly: _ip, ...clean } = entry
  if (Array.isArray(clean.paths)) {
    clean.paths = clean.paths.map((p) => normalizeRelPath(p)).filter(Boolean)
  }
  if (Array.isArray(clean.files)) {
    clean.files = clean.files.map((f) => ({
      ...f,
      path: normalizeRelPath(f.path)
    }))
  }
  return clean
}

function canonicalValue (val) {
  if (Array.isArray(val)) return val.map((item) => canonicalValue(item))
  if (val && typeof val === 'object') {
    const sorted = {}
    for (const key of Object.keys(val).sort()) {
      if (val[key] !== undefined) sorted[key] = canonicalValue(val[key])
    }
    return sorted
  }
  return val
}

function canonicalJson (val) {
  return JSON.stringify(canonicalValue(val))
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
      const norm = normalizeRelPath(relPath)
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
            rel: normalizeRelPath(nextRel),
            topName,
            bytes: statSync(nextAbs).size
          })
        }
      }
    }
  }

  visit(startAbs, normalizeRelPath(relPrefix))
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

  // Collect declared zone:'open' paths for non-open localCopies and privateResources so custom folder layouts route to restricted/.
  const overlayOpenRestrictedMatchers = []
  for (const [id, copy] of Object.entries(existingOverlay.localCopies)) {
    if (copy.zone === 'open' && nonOpenIds.has(id)) {
      for (const p of copy.paths || []) overlayOpenRestrictedMatchers.push(p)
    }
  }
  for (const priv of existingOverlay.privateResources) {
    if (priv.zone === 'open') {
      for (const p of priv.paths || []) overlayOpenRestrictedMatchers.push(p)
    }
  }

  const openItems = []
  const restrictedItems = []
  const derivedItems = []
  const routedNonOpenTopNames = new Set()

  // 1. Walk sourceVault.openDir top-level entries and route per-file based on catalog IDs & overlay ownership.
  const openEntries = readdirSync(sourceVault.openDir, { withFileTypes: true })
    .filter((e) => !e.name.startsWith('.') && e.name !== 'derived')
    .sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of openEntries) {
    if (entry.isSymbolicLink()) {
      throw new Error(`Refusing to follow symlink inside source openDir: ${entry.name}`)
    }
    if (entry.name === 'restricted' && resolve(join(sourceVault.openDir, entry.name)) === resolve(sourceVault.restrictedDir)) {
      continue
    }

    const stem = extname(entry.name) ? basename(entry.name, extname(entry.name)) : entry.name
    const matchedId = byId.has(entry.name) ? entry.name : (entry.isFile() && byId.has(stem) ? stem : null)
    const overlayCopy = matchedId ? existingOverlay.localCopies[matchedId] : null
    const topIsRestricted = Boolean(
      (matchedId && nonOpenIds.has(matchedId)) ||
      (overlayCopy && overlayCopy.zone === 'restricted')
    )

    const entryFiles = []
    collectZoneFiles(sourceVault.openDir, entry.name, entry.name, entryFiles)

    for (const f of entryFiles) {
      const matchedByOverlayPath = overlayOpenRestrictedMatchers.some((decl) => matchesDeclaredPath(f.rel, decl))
      if (topIsRestricted || matchedByOverlayPath) {
        restrictedItems.push(f)
        if (matchedId && topIsRestricted) routedNonOpenTopNames.add(matchedId)
      } else {
        openItems.push(f)
      }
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

  // Pass 1 (pre-copy, zero writes): hash planned files and inspect destination overlay & file conflicts.
  let totalBytes = 0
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
  }

  // Build migrated overlay entries derived from the source vault.
  const sourceLocalCopies = {}
  for (const [id, rawCopy] of Object.entries(existingOverlay.localCopies)) {
    const copy = stripOverlayRuntimeFields(rawCopy)
    const updatedZone = (copy.zone === 'open' && nonOpenIds.has(id)) ? 'restricted' : copy.zone
    const matchingFiles = updatedZone === 'restricted'
      ? restrictedFilesMeta
          .filter((f) => copy.paths.some((p) => matchesDeclaredPath(f.path, p)))
          .map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 }))
      : copy.files

    const nextCopy = {
      ...copy,
      zone: updatedZone
    }
    if (matchingFiles && matchingFiles.length) {
      nextCopy.files = matchingFiles
    }
    sourceLocalCopies[id] = nextCopy
  }

  const destExistingOverlay = loadLocalOverlay(destVault)

  for (const id of [...routedNonOpenTopNames].sort()) {
    if (sourceLocalCopies[id]) continue
    const filesForId = restrictedFilesMeta.filter((f) => {
      const stem = extname(f.topName) ? basename(f.topName, extname(f.topName)) : f.topName
      return f.topName === id || stem === id
    })
    if (!filesForId.length) continue
    const topSet = [...new Set(filesForId.map((f) => f.topName))]
    const existingDestCopy = destExistingOverlay.exists ? destExistingOverlay.localCopies[id] : null
    sourceLocalCopies[id] = {
      zone: 'restricted',
      paths: topSet,
      files: filesForId.map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 })),
      scannedAt: existingDestCopy?.scannedAt || new Date().toISOString().slice(0, 10)
    }
  }

  const sourcePrivateResources = existingOverlay.privateResources.map((rawPriv) => {
    const clean = stripOverlayRuntimeFields(rawPriv)
    if (clean.zone === 'open') {
      clean.zone = 'restricted'
    }
    if (clean.zone === 'restricted' && Array.isArray(clean.paths)) {
      const matchingFiles = restrictedFilesMeta
        .filter((f) => clean.paths.some((p) => matchesDeclaredPath(f.path, p)))
        .map(({ path, bytes, sha256 }) => ({ path, bytes, sha256 }))
      if (matchingFiles.length) clean.files = matchingFiles
    }
    return clean
  })

  // Merge destination overlay entries cleanly; abort before copying on unforced conflicts (in --dry-run too).
  const mergedLocalCopies = {}
  for (const [id, rawDestCopy] of Object.entries(destExistingOverlay.localCopies)) {
    mergedLocalCopies[id] = stripOverlayRuntimeFields(rawDestCopy)
  }

  const overlayConflicts = []
  for (const [id, srcCopy] of Object.entries(sourceLocalCopies)) {
    if (mergedLocalCopies[id]) {
      if (canonicalJson(mergedLocalCopies[id]) !== canonicalJson(srcCopy)) {
        overlayConflicts.push(`localCopies["${id}"]`)
        if (force) mergedLocalCopies[id] = srcCopy
      }
    } else {
      mergedLocalCopies[id] = srcCopy
    }
  }

  const mergedPrivateMap = new Map()
  for (const rawDestPriv of destExistingOverlay.privateResources) {
    const cleanDest = stripOverlayRuntimeFields(rawDestPriv)
    mergedPrivateMap.set(cleanDest.id, cleanDest)
  }
  for (const srcPriv of sourcePrivateResources) {
    if (mergedPrivateMap.has(srcPriv.id)) {
      if (canonicalJson(mergedPrivateMap.get(srcPriv.id)) !== canonicalJson(srcPriv)) {
        overlayConflicts.push(`privateResources["${srcPriv.id}"]`)
        if (force) mergedPrivateMap.set(srcPriv.id, srcPriv)
      }
    } else {
      mergedPrivateMap.set(srcPriv.id, srcPriv)
    }
  }
  const mergedPrivateResources = [...mergedPrivateMap.values()]

  if (overlayConflicts.length > 0 && !force) {
    throw new Error(
      `Destination overlay conflict(s) in ${destVault.overlayFile}: ${overlayConflicts.join(', ')}; pass --force to overwrite conflicting entries`
    )
  }

  // Also check file-level conflicts before writing anything when applying without --force.
  let copiedFiles = 0
  let skippedIdenticalFiles = 0
  let verifiedFiles = 0

  if (!dryRun) {
    for (const item of allPlanned) {
      const dstAbs = safeResolveInside(item.zoneRoot, item.rel)
      if (!existsSync(dstAbs)) {
        item.action = 'copy'
        continue
      }
      const st = lstatSync(dstAbs)
      if (st.isSymbolicLink() || !st.isFile()) {
        throw new Error(`Destination path is not a regular file: ${item.zone}/${item.rel}`)
      }
      const existingSha = sha256File(dstAbs)
      if (existingSha === item.sha256) {
        item.action = 'skip'
      } else if (!force) {
        throw new Error(`Destination file differs from source (${item.zone}/${item.rel}); pass --force to overwrite`)
      } else {
        item.action = 'copy'
      }
    }

    mkdirSync(destVault.openDir, { recursive: true })
    mkdirSync(destVault.restrictedDir, { recursive: true })
    mkdirSync(destVault.derivedDir, { recursive: true })

    for (const item of allPlanned) {
      if (item.action === 'skip') {
        skippedIdenticalFiles++
        verifiedFiles++
        continue
      }
      const dstAbs = safeResolveInside(item.zoneRoot, item.rel)
      mkdirSync(dirname(dstAbs), { recursive: true })
      copyFileSync(item.srcAbs, dstAbs)
      const dstSha256 = sha256File(dstAbs)
      if (dstSha256 !== item.sha256) {
        throw new Error(`SHA-256 verification failed after copying ${item.zone}/${item.rel}: expected ${item.sha256}, got ${dstSha256}`)
      }
      copiedFiles++
      verifiedFiles++
    }
  }

  const shouldWriteOverlay =
    existingOverlay.exists ||
    destExistingOverlay.exists ||
    Object.keys(mergedLocalCopies).length > 0 ||
    mergedPrivateResources.length > 0

  const nextOverlay = {
    version: 1,
    localCopies: mergedLocalCopies,
    privateResources: mergedPrivateResources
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
    overlayConflicts,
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
