// Verify library/catalog.mjs schema v2 metadata, path safety, local open sources, and optional local overlay.
// Run from anywhere: node library/tools/verify-library.mjs [--schema-only] [--only-present] [--check-local] [--vault <dir>]
import { createHash } from 'node:crypto'
import {
  closeSync,
  existsSync,
  lstatSync,
  openSync,
  readdirSync,
  readFileSync,
  readSync,
  statSync
} from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  ACCESS_MODES,
  DOMAINS,
  LEVELS,
  REDISTRIBUTION_MODES,
  REVIEW_STATES,
  resources as defaultResources
} from '../catalog.mjs'
import { loadLocalOverlay, loadRegistry } from './lib/registry.mjs'
import { resolveVault, safeResolveInside } from './lib/vault.mjs'

const DOMAIN_SET = new Set(DOMAINS)
const LEVEL_SET = new Set(LEVELS)
const ACCESS_SET = new Set(ACCESS_MODES)
const REDIST_SET = new Set(REDISTRIBUTION_MODES)
const REVIEW_SET = new Set(REVIEW_STATES)
const CONTROL_CHAR_RE = /[\x00-\x1f\x7f]/
const MAX_DUP_HASH_BYTES = 8 * 1024 * 1024

function readMagicHeader (filePath, byteCount = 5) {
  const fd = openSync(filePath, 'r')
  try {
    const buf = Buffer.alloc(byteCount)
    const read = readSync(fd, buf, 0, byteCount, 0)
    return buf.subarray(0, read).toString('latin1')
  } finally {
    closeSync(fd)
  }
}

function isExcludedFromContent (relPath) {
  const normalizedRel = relPath.replace(/\\/g, '/')
  if (normalizedRel === 'PROVENANCE.txt' || normalizedRel.endsWith('/PROVENANCE.txt')) {
    return true
  }
  return normalizedRel.startsWith('derived/') || normalizedRel.includes('/derived/')
}

function walkFilesExcludingProvenance (rootDir, relStart, errors, resourceId) {
  const fullStart = safeResolveInside(rootDir, relStart)
  const files = []

  const walk = (absPath, relPath, isTop) => {
    const st = lstatSync(absPath)
    if (st.isSymbolicLink()) {
      errors.push(`${resourceId}: symbolic link inside vault is forbidden: ${relPath}`)
      return
    }
    if (st.isFile()) {
      const normalizedRel = relPath.replace(/\\/g, '/')
      if (!isExcludedFromContent(normalizedRel)) {
        files.push({ absPath, relPath: normalizedRel, size: st.size })
      }
      return
    }
    if (st.isDirectory()) {
      const entries = readdirSync(absPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
      for (const entry of entries) {
        const nextRel = `${relPath}/${entry.name}`.replace(/\\/g, '/')
        const nextAbs = join(absPath, entry.name)
        if (entry.isSymbolicLink()) {
          errors.push(`${resourceId}: symbolic link inside vault is forbidden: ${nextRel}`)
          continue
        }
        if (entry.isDirectory()) {
          walk(nextAbs, nextRel, false)
        } else if (entry.isFile()) {
          if (!isExcludedFromContent(nextRel)) {
            files.push({ absPath: nextAbs, relPath: nextRel, size: statSync(nextAbs).size })
          }
        }
      }
    } else if (isTop) {
      errors.push(`${resourceId}: unsupported file type at ${relPath}`)
    }
  }

  walk(fullStart, relStart.replace(/\\/g, '/'), true)
  return files
}

function validateSchemaEntry (r, seenIds, errors) {
  if (!r || typeof r !== 'object') {
    errors.push('Catalog entry must be an object')
    return
  }
  const id = r.id || '<missing-id>'
  if (typeof r.id !== 'string' || !r.id.trim()) {
    errors.push('Catalog entry missing non-empty id')
  } else if (seenIds.has(r.id)) {
    errors.push(`Duplicate catalog id: ${r.id}`)
  } else {
    seenIds.add(r.id)
  }

  for (const field of ['title', 'kind', 'url', 'use', 'limits']) {
    if (typeof r[field] !== 'string' || !r[field].trim()) {
      errors.push(`${id}: missing non-empty string field "${field}"`)
    }
  }
  if (!Array.isArray(r.creators) || r.creators.length === 0) {
    errors.push(`${id}: creators must be a non-empty array`)
  }
  if (typeof r.year !== 'number' || !Number.isFinite(r.year)) {
    errors.push(`${id}: year must be a finite number`)
  }
  if (!r.license || typeof r.license !== 'object') {
    errors.push(`${id}: license object is required`)
  } else {
    for (const lf of ['id', 'name', 'url', 'evidence']) {
      if (typeof r.license[lf] !== 'string' || !r.license[lf].trim()) {
        errors.push(`${id}: license.${lf} must be a non-empty string`)
      }
    }
  }
  if (!Array.isArray(r.topics) || r.topics.length === 0) {
    errors.push(`${id}: topics must be a non-empty array`)
  }
  if (!REVIEW_SET.has(r.review)) {
    errors.push(`${id}: invalid review state "${r.review}"`)
  }

  if (!DOMAIN_SET.has(r.domain)) {
    errors.push(`${id}: invalid domain "${r.domain}"`)
  }
  if (r.secondaryDomains !== undefined) {
    if (!Array.isArray(r.secondaryDomains) || r.secondaryDomains.length === 0) {
      errors.push(`${id}: secondaryDomains must be a non-empty array when present`)
    } else {
      const seenSec = new Set()
      for (const sd of r.secondaryDomains) {
        if (!DOMAIN_SET.has(sd)) {
          errors.push(`${id}: invalid secondaryDomain "${sd}"`)
        } else if (sd === r.domain) {
          errors.push(`${id}: secondaryDomains must not duplicate primary domain "${sd}"`)
        } else if (seenSec.has(sd)) {
          errors.push(`${id}: duplicate secondaryDomain "${sd}"`)
        }
        seenSec.add(sd)
      }
    }
  }
  if (!LEVEL_SET.has(r.level)) {
    errors.push(`${id}: invalid level "${r.level}"`)
  }
  if (!ACCESS_SET.has(r.access)) {
    errors.push(`${id}: invalid access mode "${r.access}"`)
  }
  if (!REDIST_SET.has(r.redistribution)) {
    errors.push(`${id}: invalid redistribution mode "${r.redistribution}"`)
  }
  if (r.courseLinks !== undefined) {
    if (!Array.isArray(r.courseLinks) || r.courseLinks.length === 0 || r.courseLinks.some((c) => typeof c !== 'string' || !c.trim())) {
      errors.push(`${id}: courseLinks must be a non-empty string array when present`)
    }
  }

  if (!Array.isArray(r.paths)) {
    errors.push(`${id}: paths must be an array`)
    return
  }

  for (const p of r.paths) {
    if (typeof p !== 'string' || !p) {
      errors.push(`${id}: path entry must be a non-empty string`)
      continue
    }
    if (CONTROL_CHAR_RE.test(p) || p.startsWith('/') || p.startsWith('\\') || /^[A-Za-z]:/.test(p) || p.replace(/\\/g, '/').split('/').includes('..')) {
      errors.push(`${id}: unsafe path in public catalog: ${p}`)
    }
  }

  if (r.access === 'restricted' || r.access === 'personal-free') {
    if (r.acquired !== false) {
      errors.push(`${id}: ${r.access} resource in catalog.mjs must have acquired: false`)
    }
    if (r.paths.length > 0) {
      errors.push(`${id}: ${r.access} resource in catalog.mjs must have paths: []`)
    }
  } else if (r.acquired === false) {
    if (r.paths.length > 0) {
      errors.push(`${id}: unacquired open resource must have paths: []`)
    }
  } else {
    if (!r.acquired || typeof r.acquired !== 'object' || typeof r.acquired.from !== 'string' || typeof r.acquired.at !== 'string') {
      errors.push(`${id}: acquired open resource must have { from, at, ... }`)
    }
    if (r.paths.length === 0) {
      errors.push(`${id}: acquired open resource must declare non-empty paths`)
    }
  }
}

function validateGuides (guidesDir, seenIds, errors) {
  if (!guidesDir || !existsSync(guidesDir)) return 0
  let checked = 0
  const files = readdirSync(guidesDir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.md') && e.name !== 'README.md' && e.name !== 'TEMPLATE.md')
    .sort((a, b) => a.name.localeCompare(b.name))

  for (const entry of files) {
    checked++
    const content = readFileSync(join(guidesDir, entry.name), 'utf8')
    const lines = content.split(/\r?\n/)
    let inCatalogSection = false

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()
      if (/^##\s+Catalog sources\s*$/i.test(line)) {
        inCatalogSection = true
        continue
      }
      if (inCatalogSection && /^##\s+/.test(line)) {
        inCatalogSection = false
        continue
      }
      if (!inCatalogSection || !line.startsWith('|')) continue
      if (/^\|\s*(?:Catalog ID|---)/.test(line)) continue

      const rowMatch = /^\|\s*`?([a-z0-9][a-z0-9._-]*)`?\s*\|/.exec(line)
      if (!rowMatch) continue
      const refId = rowMatch[1]
      if (!seenIds.has(refId)) {
        errors.push(`library/guides/${entry.name}:${i + 1}: unknown catalog ID "${refId}" in Catalog sources table`)
      }
    }
  }
  return checked
}

export function verifyLibrary (options = {}) {
  const argv = options.argv ?? process.argv.slice(2)
  const schemaOnly = options.schemaOnly ?? argv.includes('--schema-only')
  const onlyPresent = options.onlyPresent ?? argv.includes('--only-present')
  const checkLocal = options.checkLocal ?? argv.includes('--check-local')
  const catalogResources = options.catalogResources ?? defaultResources

  const vault = options.vault ?? resolveVault({
    argv,
    env: options.env,
    repoRoot: options.repoRoot,
    vaultDir: options.vaultDir
  })

  const errors = []
  const seenIds = new Set()

  for (const r of catalogResources) {
    validateSchemaEntry(r, seenIds, errors)
  }

  const guidesDir = options.guidesDir !== undefined
    ? options.guidesDir
    : (options.catalogResources ? null : join(vault.repoRoot, 'library', 'guides'))
  const guidesChecked = validateGuides(guidesDir, seenIds, errors)

  let openChecked = 0
  let totalFiles = 0
  let totalBytes = 0
  let localChecked = 0

  if (!schemaOnly) {
    const fileHashes = new Map()

    for (const r of catalogResources) {
      if (r.access !== 'open' || r.acquired === false) continue

      let allExist = true
      for (const p of r.paths) {
        try {
          const full = safeResolveInside(vault.openDir, p)
          if (!existsSync(full)) {
            allExist = false
          }
        } catch (err) {
          errors.push(`${r.id}: ${err.message}`)
          allExist = false
        }
      }

      if (!allExist) {
        if (!onlyPresent) {
          errors.push(`${r.id}: missing open source path(s) in ${vault.openDir}`)
        }
        continue
      }

      openChecked++

      const seenFiles = new Set()
      for (const p of r.paths) {
        let collected = []
        try {
          collected = walkFilesExcludingProvenance(vault.openDir, p, errors, r.id)
        } catch (err) {
          errors.push(`${r.id}: ${err.message}`)
          continue
        }
        if (collected.length === 0) {
          errors.push(`${r.id}: empty path ${p}`)
        }
        for (const f of collected) {
          if (seenFiles.has(f.relPath)) continue
          seenFiles.add(f.relPath)
          totalFiles++
          totalBytes += f.size

          // Zero-byte placeholder files and dotfiles are counted in totals without failing PDF/hash checks.
          if (f.size === 0 || /(?:^|\/)\.[^/]+$/.test(f.relPath)) {
            continue
          }
          if (extname(f.absPath).toLowerCase() === '.pdf') {
            const magic = readMagicHeader(f.absPath, 5)
            if (magic !== '%PDF-') {
              errors.push(`${r.id}: invalid PDF header (${JSON.stringify(magic)}) in ${f.relPath}`)
            }
          }
          if (f.size <= MAX_DUP_HASH_BYTES) {
            const digest = createHash('sha256').update(readFileSync(f.absPath)).digest('hex')
            const prev = fileHashes.get(digest)
            if (prev && prev.resourceId !== r.id) {
              errors.push(
                `${r.id}: duplicate file hash with ${prev.resourceId} (${f.relPath} == ${prev.relPath})`
              )
            } else if (!prev) {
              fileHashes.set(digest, { resourceId: r.id, relPath: f.relPath })
            }
          }
        }
      }

      if (r.acquired?.commit) {
        const provRel = `${r.id}/PROVENANCE.txt`
        try {
          const provAbs = safeResolveInside(vault.openDir, provRel)
          if (!existsSync(provAbs)) {
            errors.push(`${r.id}: missing PROVENANCE.txt`)
          } else if (!readFileSync(provAbs, 'utf8').includes(r.acquired.commit)) {
            errors.push(`${r.id}: PROVENANCE.txt does not record commit ${r.acquired.commit}`)
          }
        } catch (err) {
          errors.push(`${r.id}: ${err.message}`)
        }
      }
    }
  }

  if (checkLocal) {
    let overlay
    try {
      overlay = loadLocalOverlay(vault, { overlayFile: options.overlayFile })
    } catch (err) {
      errors.push(`Local overlay error: ${err.message}`)
      overlay = null
    }

    if (overlay && overlay.exists) {
      try {
        loadRegistry({ vault, catalogResources, includeLocal: true, overlayFile: overlay.overlayFile })
      } catch (err) {
        errors.push(`Registry overlay merge error: ${err.message}`)
      }

      for (const [id, copy] of Object.entries(overlay.localCopies)) {
        localChecked++
        for (const absPath of copy.resolvedPaths) {
          if (!existsSync(absPath)) {
            errors.push(`localCopies[${id}]: missing path ${relative(copy.zoneDir, absPath) || absPath}`)
          }
        }
        if (Array.isArray(copy.files)) {
          for (const f of copy.files) {
            const abs = safeResolveInside(copy.zoneDir, f.path)
            if (!existsSync(abs)) {
              errors.push(`localCopies[${id}]: missing file ${f.path}`)
              continue
            }
            if (extname(abs).toLowerCase() === '.pdf') {
              const magic = readMagicHeader(abs, 5)
              if (magic !== '%PDF-') {
                errors.push(`localCopies[${id}]: invalid PDF header in ${f.path}`)
              }
            }
            if (typeof f.sha256 === 'string') {
              const actual = createHash('sha256').update(readFileSync(abs)).digest('hex')
              if (actual !== f.sha256) {
                errors.push(`localCopies[${id}]: sha256 mismatch for ${f.path}`)
              }
            }
          }
        }
      }

      for (const priv of overlay.privateResources) {
        localChecked++
        for (const absPath of priv.resolvedPaths) {
          if (!existsSync(absPath)) {
            errors.push(`privateResources[${priv.id}]: missing path ${absPath}`)
          }
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      catalogCount: catalogResources.length,
      openCount: catalogResources.filter((r) => r.access === 'open').length,
      restrictedCount: catalogResources.filter((r) => r.access === 'restricted').length,
      personalFreeCount: catalogResources.filter((r) => r.access === 'personal-free').length,
      openChecked,
      totalFiles,
      totalBytes,
      localChecked,
      guidesChecked,
      vaultRoot: vault.vaultRoot,
      layout: vault.layout
    }
  }
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isCli) {
  const result = verifyLibrary()
  if (result.ok) {
    const s = result.stats
    const mb = (s.totalBytes / (1024 * 1024)).toFixed(1)
    console.log(
      `Library OK (${s.catalogCount} catalog records: ${s.openCount} open, ${s.restrictedCount} restricted, ${s.personalFreeCount} personal-free; ` +
      `${s.openChecked} open checked on disk, ${s.totalFiles} files, ${mb} MB, ${s.localChecked} local overlay entries; vault=${s.vaultRoot} [${s.layout}]).`
    )
  } else {
    for (const err of result.errors) {
      console.error(`LIBRARY ERROR: ${err}`)
    }
  }
  process.exit(result.ok ? 0 : 1)
}
