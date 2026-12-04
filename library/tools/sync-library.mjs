// Restore or acquire catalogued scholarly-library resources into library/sources/.
//
// Cross-platform (Linux Node 22+ and bundled Windows node.exe). Never executes
// acquired code, never installs dependencies, and never creates nested Git repos.
//
// Usage (from the repository root):
//   node library/tools/sync-library.mjs --missing
//   node library/tools/sync-library.mjs --id think-stats-3e,levin-discrete-math
//   node library/tools/sync-library.mjs --missing --dry-run [--vault <dir>]
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync,
  readFileSync, rmSync, statSync, writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, extname, join, normalize, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { inflateRawSync } from 'node:zlib'
import { resources } from '../catalog.mjs'
import { getPublicOpenResources } from './lib/registry.mjs'
import { resolveVault, safeResolveInside } from './lib/vault.mjs'

const args = process.argv.slice(2)
const flag = name => args.includes(name)
const option = name => {
  for (let i = 0; i < args.length; i++) {
    if (args[i] === name) {
      const next = args[i + 1]
      if (!next || next.startsWith('--')) throw new Error(`${name} requires a value`)
      return next
    }
    if (args[i].startsWith(`${name}=`)) return args[i].slice(name.length + 1)
  }
  return null
}

const dryRun = flag('--dry-run')
const onlyMissing = flag('--missing')
const force = flag('--force')
const idArg = option('--id')
const wantedIds = idArg ? new Set(idArg.split(',').map(s => s.trim()).filter(Boolean)) : null

if (!onlyMissing && !wantedIds) {
  console.error('Usage: node library/tools/sync-library.mjs --missing | --id a,b [--dry-run] [--force] [--vault <dir>]')
  process.exit(1)
}

const vault = resolveVault({ argv: args })
const sourcesRoot = vault.openDir
const openResources = getPublicOpenResources(resources)

if (wantedIds) {
  const byId = new Map(resources.map(r => [r.id, r]))
  for (const id of wantedIds) {
    const entry = byId.get(id)
    if (!entry) {
      console.error(`Unknown catalog resource ID: ${id}`)
      process.exit(1)
    }
    if (entry.access !== 'open') {
      console.error(`${id} has access "${entry.access}"; sync-library.mjs only manages open resources in openDir (register local copies in .library-local.json).`)
      process.exit(1)
    }
  }
}

const isPresent = r => r.paths.length > 0 && r.paths.every(p => existsSync(safeResolveInside(sourcesRoot, p)))

// Minimal pure-Node ZIP extractor (stored + deflate) with path-traversal guard.
function extractZipFiltered(buffer, destDir, keepEntry) {
  // Locate End of Central Directory record.
  let eocd = -1
  for (let i = buffer.length - 22; i >= Math.max(0, buffer.length - 65557); i--) {
    if (buffer.readUInt32LE(i) === 0x06054b50) { eocd = i; break }
  }
  if (eocd < 0) throw new Error('invalid ZIP: EOCD signature not found')
  const totalEntries = buffer.readUInt16LE(eocd + 10)
  let offset = buffer.readUInt32LE(eocd + 16)
  let kept = 0
  let pruned = 0
  const destResolved = resolve(destDir)

  for (let idx = 0; idx < totalEntries; idx++) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error('invalid ZIP central directory header')
    const method = buffer.readUInt16LE(offset + 10)
    const compSize = buffer.readUInt32LE(offset + 20)
    const nameLen = buffer.readUInt16LE(offset + 28)
    const extraLen = buffer.readUInt16LE(offset + 30)
    const commentLen = buffer.readUInt16LE(offset + 32)
    const localOffset = buffer.readUInt32LE(offset + 42)
    const rawName = buffer.subarray(offset + 46, offset + 46 + nameLen).toString('utf8').replace(/\\/g, '/')
    offset += 46 + nameLen + extraLen + commentLen

    if (!rawName || rawName.endsWith('/')) continue
    const clean = normalize(rawName).replace(/^([/\\])+/, '')
    if (clean.startsWith('..') || clean.includes('/../') || clean.includes('\\..\\')) continue
    if (keepEntry && !keepEntry(rawName)) { pruned++; continue }

    if (buffer.readUInt32LE(localOffset) !== 0x04034b50) throw new Error('invalid ZIP local file header')
    const lNameLen = buffer.readUInt16LE(localOffset + 26)
    const lExtraLen = buffer.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + lNameLen + lExtraLen
    const slice = buffer.subarray(dataStart, dataStart + compSize)
    let data
    if (method === 0) data = slice
    else if (method === 8) data = inflateRawSync(slice)
    else throw new Error(`unsupported ZIP compression method ${method} for ${rawName}`)

    const target = resolve(destDir, clean)
    if (!target.startsWith(destResolved + sep)) throw new Error('ZIP path traversal rejected: ' + rawName)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, data)
    kept++
  }
  return { kept, pruned }
}

async function fetchBuffer(url) {
  let lastErr
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(120000),
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; python-desk-library-sync)' }
      })
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
      return Buffer.from(await res.arrayBuffer())
    } catch (err) {
      lastErr = err
      if (attempt < 3) await new Promise(r => setTimeout(r, attempt * 1500))
    }
  }
  throw lastErr
}

function removePruned(baseDir, pruneList = []) {
  const removed = []
  for (const rel of pruneList) {
    const target = safeResolveInside(baseDir, rel)
    if (existsSync(target)) {
      rmSync(target, { recursive: true, force: true })
      removed.push(rel)
    }
  }
  return removed
}

function pruneByExtensions(dir, extensions = []) {
  if (!extensions.length) return 0
  const bad = new Set(extensions.map(e => e.toLowerCase()))
  let count = 0
  const walk = p => {
    for (const entry of readdirSync(p, { withFileTypes: true })) {
      const full = join(p, entry.name)
      if (entry.isDirectory()) {
        walk(full)
        if (readdirSync(full).length === 0) rmSync(full, { recursive: true, force: true })
      } else if (entry.isFile() && bad.has(extname(entry.name).toLowerCase())) {
        rmSync(full, { force: true })
        count++
      }
    }
  }
  if (existsSync(dir)) walk(dir)
  return count
}

function copyFiltered(src, dst) {
  const st = statSync(src, { throwIfNoEntry: false })
  if (!st) return false
  if (st.isDirectory()) {
    mkdirSync(dst, { recursive: true })
    for (const entry of readdirSync(src, { withFileTypes: true })) {
      if (entry.name === '.git' || entry.isSymbolicLink()) continue
      copyFiltered(join(src, entry.name), join(dst, entry.name))
    }
  } else if (st.isFile()) {
    mkdirSync(dirname(dst), { recursive: true })
    cpSync(src, dst)
  }
  return true
}

function matchGlobEntry(rootDir, pattern) {
  // Support simple trailing-wildcard patterns like "slides/kernel-*" or "*.qmd".
  if (!pattern.includes('*')) {
    const full = join(rootDir, pattern)
    return existsSync(full) ? [pattern] : []
  }
  const dirPart = dirname(pattern)
  const basePattern = pattern.slice(dirPart === '.' ? 0 : dirPart.length + 1)
  const searchDir = dirPart === '.' ? rootDir : join(rootDir, dirPart)
  if (!existsSync(searchDir)) return []
  const re = new RegExp('^' + basePattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$')
  return readdirSync(searchDir)
    .filter(name => re.test(name))
    .map(name => (dirPart === '.' ? name : dirPart + '/' + name))
}

async function syncGitHubRepo(r) {
  const m = r.acquired.from.match(/^https:\/\/github\.com\/([^/]+\/[^/]+?)(?:\.git)?\/?$/)
  if (!m) throw new Error(`${r.id}: unsupported repo URL ${r.acquired.from}`)
  const slug = m[1]
  const sha = r.acquired.commit
  const archiveUrl = `https://codeload.github.com/${slug}/tar.gz/${sha}`
  const destDir = safeResolveInside(sourcesRoot, r.id)
  const includes = r.acquired.include || r.paths.map(p => p === r.id ? '.' : (p.startsWith(r.id + '/') ? p.slice(r.id.length + 1) : p))

  const stage = mkdtempSync(join(tmpdir(), 'pd-lib-'))
  try {
    const tgz = join(stage, 'archive.tar.gz')
    const buf = await fetchBuffer(archiveUrl)
    writeFileSync(tgz, buf)
    const extractDir = join(stage, 'out')
    mkdirSync(extractDir, { recursive: true })
    const tarBin = process.platform === 'win32' ? 'tar.exe' : 'tar'
    execFileSync(tarBin, ['-xzf', tgz, '-C', extractDir], { stdio: 'pipe' })
    const topDirs = readdirSync(extractDir).filter(name => statSync(join(extractDir, name)).isDirectory())
    if (!topDirs.length) throw new Error(`${r.id}: empty tarball`)
    const repoRoot = join(extractDir, topDirs[0])

    rmSync(destDir, { recursive: true, force: true })
    mkdirSync(destDir, { recursive: true })
    const copied = []
    for (const pat of includes) {
      if (pat === '.') {
        copyFiltered(repoRoot, destDir)
        copied.push('.')
        continue
      }
      const matches = matchGlobEntry(repoRoot, pat)
      if (!matches.length) throw new Error(`${r.id}: path not found in ${slug}@${sha}: ${pat}`)
      for (const rel of matches) {
        copyFiltered(safeResolveInside(repoRoot, rel), safeResolveInside(destDir, rel))
        copied.push(rel)
      }
    }
    const removedDirs = removePruned(destDir, r.acquired.prune || [])
    const removedByExt = pruneByExtensions(destDir, r.acquired.pruneExtensions || [])

    const prov = [
      `repository: https://github.com/${slug}`,
      `commit: ${sha}`,
      `ref: ${r.acquired.ref || 'HEAD'}`,
      `archive: ${archiveUrl}`,
      `acquired: ${r.acquired.at}`,
      `included: ${copied.join(', ')}`,
      ...(removedDirs.length ? [`pruned: ${removedDirs.join(', ')}`] : []),
      ...(removedByExt ? [`pruned-extensions: ${(r.acquired.pruneExtensions || []).join(', ')} (${removedByExt} files)`] : []),
      'note: selected paths only; no dependency tree, history, build output, or symbolic links'
    ].join('\n') + '\n'
    writeFileSync(safeResolveInside(destDir, 'PROVENANCE.txt'), prov, 'utf8')
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}

function ocwKeepPrefixes(r) {
  if (r.acquired.zipKeep) return r.acquired.zipKeep
  return r.paths.map(p => {
    const rel = p.startsWith(r.id + '/') ? p.slice(r.id.length + 1) : p
    return extname(rel) ? rel : rel.replace(/\/?$/, '/')
  })
}

async function syncOcwZip(r) {
  const destDir = safeResolveInside(sourcesRoot, r.id)
  const buf = await fetchBuffer(r.acquired.from)
  const sha256 = createHash('sha256').update(buf).digest('hex')
  rmSync(destDir, { recursive: true, force: true })
  mkdirSync(destDir, { recursive: true })

  const keepPrefixes = ocwKeepPrefixes(r)
  const dropExts = new Set((r.acquired.pruneExtensions || ['.mp4', '.mov', '.avi', '.mp3', '.wav', '.srt', '.vtt', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.woff', '.woff2', '.ttf', '.eot', '.js', '.css']).map(e => e.toLowerCase()))
  const { kept, pruned } = extractZipFiltered(buf, destDir, name => {
    const lower = name.toLowerCase()
    if (keepPrefixes.length && !keepPrefixes.some(p => name === p || name.startsWith(p))) return false
    if (dropExts.has(extname(lower))) return false
    return true
  })
  const defaultPrune = r.acquired.prune || ['pages/data.json', 'static_resources/data.json']
  const removedPaths = removePruned(destDir, defaultPrune)

  const prov = [
    `archive: ${r.acquired.from}`,
    `acquired: ${r.acquired.at}`,
    `archive-sha256: ${sha256}`,
    `retained-files: ${kept - removedPaths.length}`,
    `pruned-files: ${pruned + removedPaths.length}`,
    ...(removedPaths.length ? [`pruned: ${removedPaths.join(', ')}`] : []),
    `note: OCW course archive pruned to ${keepPrefixes.join(', ')} without media, caption, or site-scaffolding binaries`
  ].join('\n') + '\n'
  writeFileSync(safeResolveInside(destDir, 'PROVENANCE.txt'), prov, 'utf8')
}

async function syncZipArchive(r) {
  const destDir = safeResolveInside(sourcesRoot, r.id)
  const buf = await fetchBuffer(r.acquired.from)
  const sha256 = createHash('sha256').update(buf).digest('hex')
  const stage = mkdtempSync(join(tmpdir(), 'pd-zip-'))
  try {
    const { kept } = extractZipFiltered(buf, stage, () => true)
    const entries = readdirSync(stage)
    const srcRoot = (entries.length === 1 && statSync(join(stage, entries[0])).isDirectory())
      ? join(stage, entries[0])
      : stage
    rmSync(destDir, { recursive: true, force: true })
    copyFiltered(srcRoot, destDir)
    const prov = [
      `archive: ${r.acquired.from}`,
      `acquired: ${r.acquired.at}`,
      `archive-sha256: ${sha256}`,
      `retained-files: ${kept}`,
      'note: extracted archive without symbolic links'
    ].join('\n') + '\n'
    writeFileSync(safeResolveInside(destDir, 'PROVENANCE.txt'), prov, 'utf8')
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}

async function syncTarArchive(r) {
  const destDir = safeResolveInside(sourcesRoot, r.id)
  const includes = r.acquired.include || r.paths.map(p => p.startsWith(r.id + '/') ? p.slice(r.id.length + 1) : p)
  const stage = mkdtempSync(join(tmpdir(), 'pd-tar-'))
  try {
    const archiveName = r.acquired.from.endsWith('.tar.xz') ? 'archive.tar.xz' : 'archive.tar.gz'
    const archivePath = join(stage, archiveName)
    const buf = await fetchBuffer(r.acquired.from)
    const sha256 = createHash('sha256').update(buf).digest('hex')
    writeFileSync(archivePath, buf)
    const extractDir = join(stage, 'out')
    mkdirSync(extractDir, { recursive: true })
    const tarBin = process.platform === 'win32' ? 'tar.exe' : 'tar'
    // Extract only the included paths. Unpacking a whole source tree (the Linux
    // kernel) fails on Windows over symlinks and names that differ only by case.
    if (includes.some(p => p.includes('*'))) throw new Error(`${r.id}: wildcard include patterns are not supported for tar archives`)
    const listing = execFileSync(tarBin, ['-tf', archivePath], { stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 30 }).toString('utf8')
    const tops = new Set(listing.split(/\r?\n/).filter(Boolean).map(l => l.split('/')[0]))
    const top = tops.size === 1 ? [...tops][0] : null
    const members = includes.map(p => top ? `${top}/${p}` : p)
    execFileSync(tarBin, ['-xf', archivePath, '-C', extractDir, ...members], { stdio: 'pipe' })
    const srcRoot = top ? join(extractDir, top) : extractDir

    rmSync(destDir, { recursive: true, force: true })
    mkdirSync(destDir, { recursive: true })
    const copied = []
    for (const pat of includes) {
      const matches = matchGlobEntry(srcRoot, pat)
      if (!matches.length) throw new Error(`${r.id}: path not found in archive: ${pat}`)
      for (const rel of matches) {
        copyFiltered(safeResolveInside(srcRoot, rel), safeResolveInside(destDir, rel))
        copied.push(rel)
      }
    }
    const prov = [
      `archive: ${r.acquired.from}`,
      `acquired: ${r.acquired.at}`,
      `archive-sha256: ${sha256}`,
      `included: ${copied.join(', ')}`,
      'note: selected paths only; no symbolic links'
    ].join('\n') + '\n'
    writeFileSync(safeResolveInside(destDir, 'PROVENANCE.txt'), prov, 'utf8')
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}

async function syncSingleFile(r) {
  const destDir = safeResolveInside(sourcesRoot, r.id)
  const relPath = r.paths[0]
  const destFile = safeResolveInside(sourcesRoot, relPath)
  const buf = await fetchBuffer(r.acquired.from)
  if (extname(destFile).toLowerCase() === '.pdf') {
    const magic = buf.subarray(0, 5).toString('latin1')
    if (magic !== '%PDF-') throw new Error(`${r.id}: response from ${r.acquired.from} is not a PDF (starts with ${JSON.stringify(magic)})`)
  }
  mkdirSync(dirname(destFile), { recursive: true })
  writeFileSync(destFile, buf)
  const sha256 = createHash('sha256').update(buf).digest('hex')
  const prov = [
    `source: ${r.acquired.from}`,
    `file: ${relative(destDir, destFile).split('\\').join('/')}`,
    `acquired: ${r.acquired.at}`,
    `bytes: ${buf.length}`,
    `sha256: ${sha256}`
  ].join('\n') + '\n'
  writeFileSync(safeResolveInside(destDir, 'PROVENANCE.txt'), prov, 'utf8')
}

function detectMode(r) {
  const from = r.acquired.from || ''
  if (r.acquired.commit) return 'github-repo'
  if (from.endsWith('.zip') && (r.acquired.zipKeep || from.includes('ocw.mit.edu/'))) return 'ocw-zip'
  if (from.endsWith('.zip')) return 'zip-archive'
  if (from.endsWith('.tar.xz') || from.endsWith('.tar.gz')) return 'tar-archive'
  if (from.includes('hal.inria.fr/') || from.includes('inria.hal.science/')) return 'manual'
  if (r.paths.length === 1 && r.paths[0].includes('/') && /\.[a-z0-9]{1,5}$/i.test(r.paths[0])) return 'single-file'
  return 'manual'
}

const targets = openResources.filter(r => {
  if (r.acquired === false) return false
  if (wantedIds) return wantedIds.has(r.id)
  if (onlyMissing) return force || !isPresent(r)
  return false
})

if (!targets.length) {
  console.log('Nothing to sync.')
  process.exit(0)
}

console.log(`${dryRun ? '[dry-run] ' : ''}Syncing ${targets.length} resource(s)...`)
let ok = 0
let skipped = 0
const failures = []
for (const r of targets) {
  const mode = detectMode(r)
  if (dryRun) {
    console.log(`  ${r.id.padEnd(36)} [${mode}] ${r.acquired.from}`)
    continue
  }
  if (mode === 'manual') {
    console.log(`  SKIP ${r.id}: non-standard acquisition source (${r.acquired.from}); restore manually per library/PROVENANCE.md`)
    skipped++
    continue
  }
  try {
    process.stdout.write(`  ${r.id} [${mode}] ... `)
    if (mode === 'github-repo') await syncGitHubRepo(r)
    else if (mode === 'ocw-zip') await syncOcwZip(r)
    else if (mode === 'zip-archive') await syncZipArchive(r)
    else if (mode === 'tar-archive') await syncTarArchive(r)
    else await syncSingleFile(r)
    console.log('OK')
    ok++
  } catch (err) {
    console.log('FAILED: ' + err.message)
    failures.push(`${r.id}: ${err.message}`)
  }
}

if (!dryRun) {
  console.log(`\nSynced ${ok}/${targets.length - skipped} auto-syncable resources${skipped ? ` (${skipped} manual skipped)` : ''}.`)
  if (failures.length) {
    console.error('Failures:\n  - ' + failures.join('\n  - '))
    process.exit(1)
  }
}
