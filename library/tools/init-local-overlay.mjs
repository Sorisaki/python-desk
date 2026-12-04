// Non-destructively scans local vault restricted/open zones for non-open resources and writes .library-local.json.
// Defaults to --dry-run (zero writes). Pass --apply to write or update <vault.overlayFile>.
import { createHash } from 'node:crypto'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync
} from 'node:fs'
import { basename, dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { resources as defaultResources } from '../catalog.mjs'
import { loadLocalOverlay } from './lib/registry.mjs'
import { resolveVault, safeResolveInside } from './lib/vault.mjs'

function hashRegularFiles (zoneDir, relRoot) {
  const fullRoot = safeResolveInside(zoneDir, relRoot)
  const st = lstatSync(fullRoot)
  if (st.isSymbolicLink()) {
    throw new Error(`Refusing to follow symlink inside vault: ${relRoot}`)
  }

  const collected = []
  const walk = (absPath, relPath) => {
    const stat = lstatSync(absPath)
    if (stat.isSymbolicLink()) {
      throw new Error(`Refusing to follow symlink inside vault: ${relPath}`)
    }
    if (stat.isFile()) {
      const digest = createHash('sha256').update(readFileSync(absPath)).digest('hex')
      collected.push({
        path: relPath.replace(/\\/g, '/'),
        bytes: stat.size,
        sha256: digest
      })
      return
    }
    if (stat.isDirectory()) {
      const entries = readdirSync(absPath, { withFileTypes: true })
        .filter((e) => !e.name.startsWith('.'))
        .sort((a, b) => a.name.localeCompare(b.name))
      for (const entry of entries) {
        const nextRel = `${relPath}/${entry.name}`.replace(/\\/g, '/')
        const nextAbs = safeResolveInside(zoneDir, nextRel)
        walk(nextAbs, nextRel)
      }
    }
  }

  walk(fullRoot, relRoot.replace(/\\/g, '/'))
  return collected.sort((a, b) => a.path.localeCompare(b.path))
}

export function initLocalOverlay (options = {}) {
  const argv = options.argv ?? process.argv.slice(2)
  const apply = options.apply ?? argv.includes('--apply')
  const dryRun = options.dryRun ?? !apply
  const vault = options.vault ?? resolveVault({
    argv,
    env: options.env,
    repoRoot: options.repoRoot,
    vaultDir: options.vaultDir
  })
  const catalogResources = options.catalogResources ?? defaultResources
  const existing = loadLocalOverlay(vault, { overlayFile: options.overlayFile })

  const byId = new Map(catalogResources.map((r) => [r.id, r]))
  const nonOpenIds = new Set(
    catalogResources
      .filter((r) => r.access === 'restricted' || r.access === 'personal-free')
      .map((r) => r.id)
  )

  const discovered = {}
  const unmatched = []

  // 1. Scan vault.restrictedDir if it exists.
  if (existsSync(vault.restrictedDir)) {
    const rdStat = lstatSync(vault.restrictedDir)
    if (rdStat.isDirectory() && !rdStat.isSymbolicLink()) {
      const entries = readdirSync(vault.restrictedDir, { withFileTypes: true })
        .filter((e) => !e.name.startsWith('.'))
        .sort((a, b) => a.name.localeCompare(b.name))
      for (const entry of entries) {
        if (entry.isSymbolicLink()) {
          throw new Error(`Symlink found in restrictedDir: ${entry.name}`)
        }
        const directId = byId.has(entry.name) ? entry.name : null
        const stem = extname(entry.name) ? basename(entry.name, extname(entry.name)) : entry.name
        const matchedId = directId || (entry.isFile() && byId.has(stem) ? stem : null)

        if (!matchedId) {
          unmatched.push(entry.name)
          continue
        }

        const files = hashRegularFiles(vault.restrictedDir, entry.name)
        discovered[matchedId] = {
          zone: 'restricted',
          paths: [entry.name],
          files,
          scannedAt: new Date().toISOString().slice(0, 10)
        }
      }
    }
  }

  // 2. Scan known non-open IDs sitting inside vault.openDir (legacy placement).
  if (existsSync(vault.openDir)) {
    const odStat = lstatSync(vault.openDir)
    if (odStat.isDirectory() && !odStat.isSymbolicLink()) {
      for (const id of [...nonOpenIds].sort()) {
        if (discovered[id]) continue
        const candidate = join(vault.openDir, id)
        if (!existsSync(candidate)) continue
        const files = hashRegularFiles(vault.openDir, id)
        discovered[id] = {
          zone: 'open',
          paths: [id],
          files,
          scannedAt: new Date().toISOString().slice(0, 10)
        }
      }
    }
  }

  // Merge non-destructively with existing overlay entries.
  const mergedLocalCopies = { ...existing.localCopies }
  for (const [id, entry] of Object.entries(discovered)) {
    const prev = mergedLocalCopies[id]
    if (prev && typeof prev === 'object') {
      mergedLocalCopies[id] = {
        ...prev,
        ...entry
      }
    } else {
      mergedLocalCopies[id] = entry
    }
  }

  const nextOverlay = {
    version: 1,
    localCopies: mergedLocalCopies,
    privateResources: [...existing.privateResources]
  }

  let wrote = false
  if (!dryRun) {
    mkdirSync(dirname(vault.overlayFile), { recursive: true })
    writeFileSync(vault.overlayFile, JSON.stringify(nextOverlay, null, 2) + '\n', 'utf8')
    wrote = true
  }

  return {
    dryRun,
    wrote,
    overlayFile: vault.overlayFile,
    vault,
    discoveredIds: Object.keys(discovered),
    unmatched,
    overlay: nextOverlay
  }
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isCli) {
  const result = initLocalOverlay()
  const mode = result.dryRun ? 'dry-run (no files modified)' : 'applied'
  console.log(
    `init-local-overlay [${mode}]: vault=${result.vault.vaultRoot} (${result.vault.layout}), ` +
    `discovered=${result.discoveredIds.length}, totalLocalCopies=${Object.keys(result.overlay.localCopies).length}, ` +
    `unmatched=${result.unmatched.length}`
  )
  if (result.discoveredIds.length) {
    console.log(`Discovered IDs: ${result.discoveredIds.join(', ')}`)
  }
  if (result.unmatched.length) {
    console.log(`Unmatched entries in restrictedDir: ${result.unmatched.join(', ')}`)
  }
  if (result.dryRun && (result.discoveredIds.length > 0 || !existsSync(result.overlayFile))) {
    console.log(`Overlay target: ${result.overlayFile} (pass --apply to write)`)
  }
}
