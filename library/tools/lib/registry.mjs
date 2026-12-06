// Public/local library registry loader combining catalog.mjs with optional untracked .library-local.json overlay.
import { existsSync, lstatSync, readFileSync } from 'node:fs'
import {
  ACCESS_MODES,
  DOMAINS,
  LEVELS,
  REDISTRIBUTION_MODES,
  resources as defaultResources
} from '../../catalog.mjs'
import { resolveVault, safeResolveInside } from './vault.mjs'

const VALID_DOMAINS = new Set(DOMAINS)
const VALID_LEVELS = new Set(LEVELS)
const VALID_ACCESS = new Set(ACCESS_MODES)
const VALID_REDIST = new Set(REDISTRIBUTION_MODES)
const VALID_ZONES = new Set(['open', 'restricted', 'derived'])

function resolveZoneDir (vault, zone) {
  if (!VALID_ZONES.has(zone)) {
    throw new Error(`Invalid library zone "${zone}"; expected one of open, restricted, derived`)
  }
  if (zone === 'open') return vault.openDir
  if (zone === 'restricted') return vault.restrictedDir
  return vault.derivedDir
}

function isPlainObject (value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function getPublicOpenResources (catalogResources = defaultResources) {
  return catalogResources.filter((r) => r && r.access === 'open')
}

export function loadLocalOverlay (vault, options = {}) {
  const overlayFile = options.overlayFile ?? vault?.overlayFile ?? null
  if (!overlayFile || !existsSync(overlayFile)) {
    return {
      exists: false,
      version: 1,
      overlayFile,
      localCopies: {},
      privateResources: []
    }
  }

  const st = lstatSync(overlayFile)
  if (st.isSymbolicLink() || !st.isFile()) {
    throw new Error(`Local overlay path must be a regular file, not a symlink: ${overlayFile}`)
  }

  let raw
  try {
    raw = JSON.parse(readFileSync(overlayFile, 'utf8'))
  } catch (err) {
    throw new Error(`Invalid JSON in local overlay ${overlayFile}: ${err.message}`)
  }

  if (!isPlainObject(raw)) {
    throw new Error(`Local overlay ${overlayFile} must contain a JSON object`)
  }
  if (raw.version !== 1) {
    throw new Error(`Unsupported local overlay version in ${overlayFile}: expected 1, got ${raw.version}`)
  }

  const localCopiesInput = raw.localCopies === undefined ? {} : raw.localCopies
  if (!isPlainObject(localCopiesInput)) {
    throw new Error(`Local overlay localCopies must be a plain object`)
  }

  const localCopies = {}
  for (const [id, copy] of Object.entries(localCopiesInput)) {
    if (!id) throw new Error('Local overlay localCopies contains an empty resource ID')
    if (!isPlainObject(copy)) {
      throw new Error(`Local overlay localCopies["${id}"] must be an object`)
    }
    const zone = copy.zone ?? 'restricted'
    const zoneDir = resolveZoneDir(vault, zone)
    if (!Array.isArray(copy.paths) || copy.paths.length === 0) {
      throw new Error(`Local overlay localCopies["${id}"].paths must be a non-empty array`)
    }
    const resolvedPaths = copy.paths.map((p) => safeResolveInside(zoneDir, p))
    if (copy.files !== undefined) {
      if (!Array.isArray(copy.files)) {
        throw new Error(`Local overlay localCopies["${id}"].files must be an array`)
      }
      for (const f of copy.files) {
        if (!isPlainObject(f) || typeof f.path !== 'string') {
          throw new Error(`Local overlay localCopies["${id}"].files entries must have a string path`)
        }
        safeResolveInside(zoneDir, f.path)
      }
    }
    localCopies[id] = {
      ...copy,
      zone,
      zoneDir,
      resolvedPaths
    }
  }

  const privateInput = raw.privateResources === undefined ? [] : raw.privateResources
  if (!Array.isArray(privateInput)) {
    throw new Error('Local overlay privateResources must be an array')
  }

  const seenPrivateIds = new Set()
  const privateResources = privateInput.map((entry, idx) => {
    if (!isPlainObject(entry)) {
      throw new Error(`Local overlay privateResources[${idx}] must be an object`)
    }
    if (typeof entry.id !== 'string' || !entry.id.trim()) {
      throw new Error(`Local overlay privateResources[${idx}] missing string id`)
    }
    if (seenPrivateIds.has(entry.id)) {
      throw new Error(`Duplicate privateResources id in local overlay: ${entry.id}`)
    }
    seenPrivateIds.add(entry.id)

    if (typeof entry.title !== 'string' || !entry.title.trim()) {
      throw new Error(`Local overlay privateResources["${entry.id}"] missing title`)
    }
    if (entry.domain !== undefined && !VALID_DOMAINS.has(entry.domain)) {
      throw new Error(`Local overlay privateResources["${entry.id}"] invalid domain: ${entry.domain}`)
    }
    if (entry.level !== undefined && !VALID_LEVELS.has(entry.level)) {
      throw new Error(`Local overlay privateResources["${entry.id}"] invalid level: ${entry.level}`)
    }
    const access = entry.access ?? 'restricted'
    if (!VALID_ACCESS.has(access) || access === 'open') {
      throw new Error(`Local overlay privateResources["${entry.id}"] must have access "restricted" or "personal-free", got ${access}`)
    }
    const redistribution = entry.redistribution ?? 'read-only'
    if (!VALID_REDIST.has(redistribution)) {
      throw new Error(`Local overlay privateResources["${entry.id}"] invalid redistribution: ${redistribution}`)
    }
    const zone = entry.zone ?? 'restricted'
    const zoneDir = resolveZoneDir(vault, zone)
    const paths = Array.isArray(entry.paths) ? entry.paths : []
    const resolvedPaths = paths.map((p) => safeResolveInside(zoneDir, p))

    return {
      ...entry,
      access,
      redistribution,
      zone,
      zoneDir,
      paths,
      resolvedPaths,
      isPrivateOnly: true
    }
  })

  return {
    exists: true,
    version: 1,
    overlayFile,
    localCopies,
    privateResources
  }
}

export function loadRegistry (options = {}) {
  const vault = options.vault ?? resolveVault({
    argv: options.argv,
    env: options.env,
    repoRoot: options.repoRoot,
    vaultDir: options.vaultDir
  })
  const catalogResources = options.catalogResources ?? defaultResources
  const openResources = getPublicOpenResources(catalogResources)

  const overlay = options.includeLocal === false
    ? { exists: false, version: 1, overlayFile: vault.overlayFile, localCopies: {}, privateResources: [] }
    : loadLocalOverlay(vault, { overlayFile: options.overlayFile })

  const catalogIds = new Set(catalogResources.map((r) => r.id))
  for (const id of Object.keys(overlay.localCopies)) {
    if (!catalogIds.has(id)) {
      throw new Error(`Local overlay localCopies references unknown catalog ID: ${id}`)
    }
  }
  for (const priv of overlay.privateResources) {
    if (catalogIds.has(priv.id)) {
      throw new Error(`Local overlay privateResources ID collides with public catalog ID: ${priv.id}`)
    }
  }

  const resources = catalogResources.map((r) => {
    const copy = overlay.localCopies[r.id]
    if (copy) {
      return {
        ...r,
        zone: copy.zone,
        zoneDir: copy.zoneDir,
        localPaths: [...copy.paths],
        resolvedPaths: [...copy.resolvedPaths],
        localCopy: copy,
        isPrivateOnly: false
      }
    }
    const zone = r.access === 'open' ? 'open' : 'restricted'
    const zoneDir = resolveZoneDir(vault, zone)
    const localPaths = Array.isArray(r.paths) ? [...r.paths] : []
    const resolvedPaths = localPaths.map((p) => safeResolveInside(zoneDir, p))
    return {
      ...r,
      zone,
      zoneDir,
      localPaths,
      resolvedPaths,
      localCopy: null,
      isPrivateOnly: false
    }
  })

  for (const priv of overlay.privateResources) {
    resources.push({
      ...priv,
      localPaths: [...priv.paths],
      localCopy: null
    })
  }

  const byId = new Map(resources.map((r) => [r.id, r]))

  return {
    vault,
    overlay,
    openResources,
    resources,
    byId
  }
}
