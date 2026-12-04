// Verifies public-repository, personal-path, symlink, catalog/manifest, and release boundaries.
// Run from anywhere: node library/tools/check-boundary.mjs
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isPackagedAppFile } from '../../.github/scripts/release-gate.mjs'
import { wanted as isDeskUpdateWanted } from '../../outputs/python-tutor/tools/desk-update.mjs'
import { resources as defaultResources } from '../catalog.mjs'

const DEFAULT_REPO_ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)))

const FORBIDDEN_TRACKED_PREFIXES = [
  'library/sources/',
  'library/local/',
  'library/derived/',
  'library/restricted/',
  'work/'
]

const FORBIDDEN_BOOK_EXTENSIONS = new Set([
  '.pdf',
  '.epub',
  '.djvu',
  '.mobi',
  '.azw3',
  '.chm'
])

const BINARY_SCAN_SKIP_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.wasm',
  '.exe',
  '.dll',
  '.so',
  '.dylib',
  '.zip',
  '.gz',
  '.tar',
  '.tgz',
  '.bz2',
  '.xz',
  '.mp3',
  '.mp4',
  '.wav',
  '.ogg',
  '.pdf',
  '.epub',
  '.djvu',
  '.mobi',
  '.azw3',
  '.chm'
])

const CONTROL_CHAR_RE = /[\x00-\x1f\x7f]/

// Personal profile paths must not leak into tracked files; allow GitHub Actions runner paths.
const WINDOWS_USER_RE = /\b[A-Za-z]:[\\/]Users[\\/][A-Za-z0-9._-]+/g
const WINDOWS_APPDATA_RE = /[/\\]AppData[/\\]/gi
const MACOS_USER_RE = /(?:^|[^A-Za-z0-9_.-])(\/Users\/[A-Za-z0-9._-]+\/)/g
const LINUX_HOME_RE = /(?:^|[^A-Za-z0-9_.-])(\/home\/[A-Za-z0-9._-]+\/(?:[^\s'"`)]*)?)/g
const ALLOWED_LINUX_HOME_PREFIX = '/home/runner/work/'

const REQUIRED_GITIGNORE_RULES = [
  '/library/sources/',
  '/library/local/',
  '/library/derived/',
  '/library/restricted/',
  '.library-local.json',
  '/work/',
  '/outputs/*.zip',
  '.python-desk-port'
]

const RELEASE_BOUNDARY_PROBES = [
  'library/catalog.mjs',
  'library/SOURCES-MANIFEST.md',
  'library/PROVENANCE.md',
  'library/sources/example/book.pdf',
  'library/local/overlay.json',
  'library/derived/index.json',
  'library/restricted/book.pdf',
  '.library-local.json',
  'work/staging/file.txt',
  'outputs/python-desk.zip'
]

function normalizeSlashes (p) {
  return String(p).replace(/\\/g, '/')
}

export function checkTrackedFiles (trackedPaths) {
  const errors = []
  for (const rawPath of trackedPaths) {
    if (typeof rawPath !== 'string' || !rawPath) {
      errors.push(`Tracked path entry is empty or non-string: ${String(rawPath)}`)
      continue
    }
    if (CONTROL_CHAR_RE.test(rawPath)) {
      errors.push(`Tracked path contains ASCII control characters: ${JSON.stringify(rawPath)}`)
      continue
    }
    const norm = normalizeSlashes(rawPath)
    if (norm.startsWith('/') || /^[A-Za-z]:/.test(norm)) {
      errors.push(`Tracked path must be repo-relative: ${rawPath}`)
    }
    const segments = norm.split('/')
    if (segments.includes('..')) {
      errors.push(`Tracked path contains traversal segment "..": ${rawPath}`)
    }
    for (const prefix of FORBIDDEN_TRACKED_PREFIXES) {
      const bare = prefix.slice(0, -1)
      if (norm === bare || norm.startsWith(prefix)) {
        errors.push(`Tracked file inside forbidden directory (${prefix}): ${rawPath}`)
      }
    }
    if (/(?:^|\/)\.library-local\.json$/.test(norm)) {
      errors.push(`Tracked private overlay file is forbidden: ${rawPath}`)
    }
    if (/(?:^|\/)\.python-desk-port$/.test(norm)) {
      errors.push(`Tracked launcher port state file is forbidden: ${rawPath}`)
    }
    if (/^outputs\/[^/]+\.zip$/i.test(norm)) {
      errors.push(`Tracked release archive is forbidden: ${rawPath}`)
    }
    const ext = extname(norm).toLowerCase()
    if (FORBIDDEN_BOOK_EXTENSIONS.has(ext)) {
      errors.push(`Tracked book/binary file extension (${ext}) is forbidden: ${rawPath}`)
    }
  }
  return errors
}

export function checkSymlinks (stageInput) {
  const errors = []
  let entries = []
  if (typeof stageInput === 'string') {
    entries = stageInput.split('\0').filter(Boolean)
  } else if (Array.isArray(stageInput)) {
    entries = stageInput
  } else {
    return ['checkSymlinks expected raw git ls-files --stage -z output or an entry array']
  }

  for (const entry of entries) {
    if (typeof entry === 'object' && entry !== null) {
      if (String(entry.mode) === '120000') {
        errors.push(`Tracked Git symlink (mode 120000) is forbidden: ${entry.path}`)
      }
      continue
    }
    const line = String(entry)
    const tabIdx = line.indexOf('\t')
    const meta = tabIdx >= 0 ? line.slice(0, tabIdx) : line
    const path = tabIdx >= 0 ? line.slice(tabIdx + 1) : line
    const mode = meta.trim().split(/\s+/)[0]
    if (mode === '120000') {
      errors.push(`Tracked Git symlink (mode 120000) is forbidden: ${path}`)
    }
  }
  return errors
}

export function checkPersonalPaths (files) {
  const errors = []
  for (const file of files) {
    const filePath = normalizeSlashes(file.path)
    const ext = extname(filePath).toLowerCase()
    if (BINARY_SCAN_SKIP_EXTENSIONS.has(ext)) continue
    const content = file.content
    if (typeof content !== 'string' || !content) continue

    const lines = content.split(/\r?\n/)
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx]
      const lineNum = idx + 1

      WINDOWS_USER_RE.lastIndex = 0
      let match
      while ((match = WINDOWS_USER_RE.exec(line)) !== null) {
        errors.push(`Personal Windows path in ${filePath}:${lineNum}: ${match[0]}`)
      }

      WINDOWS_APPDATA_RE.lastIndex = 0
      while ((match = WINDOWS_APPDATA_RE.exec(line)) !== null) {
        errors.push(`Personal Windows AppData path in ${filePath}:${lineNum}: ${match[0]}`)
      }

      MACOS_USER_RE.lastIndex = 0
      while ((match = MACOS_USER_RE.exec(line)) !== null) {
        errors.push(`Personal macOS path in ${filePath}:${lineNum}: ${match[1]}`)
      }

      LINUX_HOME_RE.lastIndex = 0
      while ((match = LINUX_HOME_RE.exec(line)) !== null) {
        const matched = match[1]
        if (matched.startsWith(ALLOWED_LINUX_HOME_PREFIX)) continue
        errors.push(`Personal Linux home path in ${filePath}:${lineNum}: ${matched}`)
      }
    }
  }
  return errors
}

export function checkGitignore (gitignoreText) {
  const errors = []
  if (typeof gitignoreText !== 'string') {
    return ['Missing .gitignore content']
  }
  const activeLines = new Set(
    gitignoreText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
  )
  for (const rule of REQUIRED_GITIGNORE_RULES) {
    if (!activeLines.has(rule)) {
      errors.push(`.gitignore missing required ignore rule: ${rule}`)
    }
  }
  return errors
}

function parseManifestIds (manifestText) {
  const ids = []
  if (typeof manifestText !== 'string') return ids
  for (const line of manifestText.split(/\r?\n/)) {
    const m = /^\| ([a-z0-9][a-z0-9._-]*) \|/.exec(line.trim())
    if (m && m[1] !== 'Resource') {
      ids.push(m[1])
    }
  }
  return ids
}

function parseProvenanceIds (provenanceText) {
  const ids = []
  if (typeof provenanceText !== 'string') return ids
  for (const line of provenanceText.split(/\r?\n/)) {
    const m = /^### ([a-z0-9][a-z0-9._-]*)\s*$/.exec(line.trim())
    if (m) {
      ids.push(m[1])
    }
  }
  return ids
}

export function checkCatalogAndManifestBoundary ({ resources = [], manifestText = '', provenanceText = '' } = {}) {
  const errors = []
  const byId = new Map()

  for (const r of resources) {
    if (!r || typeof r !== 'object') {
      errors.push('Catalog entry must be an object')
      continue
    }
    byId.set(r.id, r)

    const isNonOpen = r.access === 'restricted' || r.access === 'personal-free'
    if (isNonOpen) {
      if (r.acquired !== false) {
        errors.push(`${r.id}: ${r.access} catalog record must keep acquired: false in public catalog`)
      }
      if (!Array.isArray(r.paths) || r.paths.length > 0) {
        errors.push(`${r.id}: ${r.access} catalog record must keep paths: [] in public catalog`)
      }
    }

    if (Array.isArray(r.paths)) {
      for (const p of r.paths) {
        if (typeof p !== 'string' || !p) {
          errors.push(`${r.id}: catalog path must be a non-empty string`)
          continue
        }
        if (CONTROL_CHAR_RE.test(p)) {
          errors.push(`${r.id}: catalog path contains control characters: ${JSON.stringify(p)}`)
        }
        const norm = normalizeSlashes(p)
        if (norm.startsWith('/') || /^[A-Za-z]:/.test(norm)) {
          errors.push(`${r.id}: catalog path must be vault-relative, got ${p}`)
        }
        if (norm.split('/').includes('..')) {
          errors.push(`${r.id}: catalog path must not contain "..": ${p}`)
        }
        if (
          norm.includes('.library-local.json') ||
          norm.startsWith('library/restricted/') ||
          norm.startsWith('library/local/') ||
          norm.startsWith('library/derived/')
        ) {
          errors.push(`${r.id}: catalog path must not reference private/overlay location: ${p}`)
        }
      }
    }
  }

  for (const id of parseManifestIds(manifestText)) {
    const r = byId.get(id)
    if (!r) {
      errors.push(`SOURCES-MANIFEST.md contains unknown resource ID: ${id}`)
      continue
    }
    if (r.access === 'restricted' || r.access === 'personal-free') {
      errors.push(`SOURCES-MANIFEST.md must not list ${r.access} resource: ${id}`)
    }
  }

  for (const id of parseProvenanceIds(provenanceText)) {
    const r = byId.get(id)
    if (!r) {
      errors.push(`PROVENANCE.md contains unknown resource ID: ${id}`)
      continue
    }
    if (r.access === 'restricted' || r.access === 'personal-free') {
      errors.push(`PROVENANCE.md must not list ${r.access} resource: ${id}`)
    }
  }

  return errors
}

export function checkReleaseDisjointness ({ trackedFiles = [], probePaths = RELEASE_BOUNDARY_PROBES } = {}) {
  const errors = []
  const candidates = new Set(probePaths)

  for (const p of trackedFiles) {
    const norm = normalizeSlashes(p)
    if (
      norm.startsWith('library/') ||
      norm.startsWith('work/') ||
      norm.startsWith('agent-forum/') ||
      norm.startsWith('research/') ||
      norm.startsWith('contributions/') ||
      /^outputs\/[^/]+\.zip$/i.test(norm)
    ) {
      candidates.add(norm)
    }
  }

  for (const rawPath of candidates) {
    const norm = normalizeSlashes(rawPath)
    if (isPackagedAppFile(norm)) {
      errors.push(`Release gate must never package library/non-app path: ${norm}`)
    }
    const appRelative = norm.startsWith('outputs/python-tutor/')
      ? norm.slice('outputs/python-tutor/'.length)
      : norm
    if (isDeskUpdateWanted(appRelative)) {
      errors.push(`Desktop updater wanted() must never match non-app path: ${norm}`)
    }
  }

  return errors
}

export function runBoundaryChecks (options = {}) {
  const repoRoot = resolve(options.repoRoot ?? DEFAULT_REPO_ROOT)
  const resources = options.resources ?? defaultResources

  const trackedFiles = options.trackedFiles ?? execFileSync('git', ['ls-files', '-z'], { cwd: repoRoot, encoding: 'utf8' }).split('\0').filter(Boolean)
  const stageOutput = options.stageOutput ?? execFileSync('git', ['ls-files', '--stage', '-z'], { cwd: repoRoot, encoding: 'utf8' })

  const gitignorePath = join(repoRoot, '.gitignore')
  const gitignoreText = options.gitignoreText ?? (existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : '')

  const manifestPath = join(repoRoot, 'library', 'SOURCES-MANIFEST.md')
  const manifestText = options.manifestText ?? (existsSync(manifestPath) ? readFileSync(manifestPath, 'utf8') : '')

  const provenancePath = join(repoRoot, 'library', 'PROVENANCE.md')
  const provenanceText = options.provenanceText ?? (existsSync(provenancePath) ? readFileSync(provenancePath, 'utf8') : '')

  let filesForPersonalPathCheck = options.files
  if (!filesForPersonalPathCheck) {
    filesForPersonalPathCheck = []
    for (const relPath of trackedFiles) {
      const ext = extname(relPath).toLowerCase()
      if (BINARY_SCAN_SKIP_EXTENSIONS.has(ext)) continue
      const fullPath = join(repoRoot, relPath)
      if (!existsSync(fullPath)) continue
      try {
        filesForPersonalPathCheck.push({
          path: relPath,
          content: readFileSync(fullPath, 'utf8')
        })
      } catch {
        // Skip unreadable entries (tracked file removal checks are caught by git/fs status).
      }
    }
  }

  const errors = [
    ...checkTrackedFiles(trackedFiles),
    ...checkSymlinks(stageOutput),
    ...checkPersonalPaths(filesForPersonalPathCheck),
    ...checkGitignore(gitignoreText),
    ...checkCatalogAndManifestBoundary({ resources, manifestText, provenanceText }),
    ...checkReleaseDisjointness({ trackedFiles })
  ]

  return {
    ok: errors.length === 0,
    errors,
    stats: {
      trackedFiles: trackedFiles.length,
      scannedTextFiles: filesForPersonalPathCheck.length,
      catalogResources: resources.length
    }
  }
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isCli) {
  const wantJson = process.argv.includes('--json')
  const result = runBoundaryChecks()
  if (wantJson) {
    console.log(JSON.stringify(result, null, 2))
  } else if (result.ok) {
    console.log(
      `Library boundary OK: ${result.stats.trackedFiles} tracked files, ` +
      `${result.stats.scannedTextFiles} text files scanned, ` +
      `${result.stats.catalogResources} catalog records checked.`
    )
  } else {
    for (const err of result.errors) {
      console.error(`BOUNDARY ERROR: ${err}`)
    }
  }
  process.exit(result.ok ? 0 : 1)
}
