// Vault path resolution, Git worktree fallback, and containment checks for local library storage.
import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const DEFAULT_REPO_ROOT = resolve(fileURLToPath(new URL('../../..', import.meta.url)))

const CONTROL_CHAR_RE = /[\x00-\x1f\x7f]/

export function parseVaultArg (argv = process.argv.slice(2)) {
  if (!Array.isArray(argv)) return null
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--vault') {
      const next = argv[i + 1]
      if (!next || next.startsWith('--')) {
        throw new Error('--vault requires a directory path argument')
      }
      return next
    }
    if (typeof arg === 'string' && arg.startsWith('--vault=')) {
      const value = arg.slice('--vault='.length)
      if (!value) {
        throw new Error('--vault= requires a non-empty directory path')
      }
      return value
    }
  }
  return null
}

export function detectGitWorktreeMainRoot (repoRoot = DEFAULT_REPO_ROOT) {
  const resolvedRoot = resolve(repoRoot)
  const dotGitPath = join(resolvedRoot, '.git')
  let st
  try {
    st = lstatSync(dotGitPath)
  } catch {
    return null
  }
  if (!st.isFile()) return null

  const raw = readFileSync(dotGitPath, 'utf8')
  const match = /^gitdir:\s*(.+)$/m.exec(raw)
  if (!match) return null

  const gitDir = resolve(resolvedRoot, match[1].trim())
  const commonDirFile = join(gitDir, 'commondir')
  let commonGitDir = null

  if (existsSync(commonDirFile)) {
    const relCommon = readFileSync(commonDirFile, 'utf8').trim()
    if (relCommon) {
      commonGitDir = resolve(gitDir, relCommon)
    }
  } else if (basename(dirname(gitDir)) === 'worktrees') {
    commonGitDir = dirname(dirname(gitDir))
  }

  if (!commonGitDir || basename(commonGitDir) !== '.git') return null
  const mainRoot = resolve(dirname(commonGitDir))
  if (mainRoot === resolvedRoot || !existsSync(mainRoot)) return null
  return mainRoot
}

export function safeResolveInside (rootDir, relPath) {
  if (typeof rootDir !== 'string' || !rootDir) {
    throw new Error('safeResolveInside requires a non-empty rootDir')
  }
  if (typeof relPath !== 'string' || !relPath) {
    throw new Error('safeResolveInside requires a non-empty relative path')
  }
  if (CONTROL_CHAR_RE.test(relPath)) {
    throw new Error(`Path contains control characters or NUL byte: ${JSON.stringify(relPath)}`)
  }
  if (isAbsolute(relPath) || relPath.startsWith('/') || relPath.startsWith('\\') || /^[A-Za-z]:/.test(relPath)) {
    throw new Error(`Path must be relative to vault zone, got: ${relPath}`)
  }

  const normalized = relPath.replace(/\\/g, '/')
  const rawSegments = normalized.split('/')
  if (rawSegments.includes('..')) {
    throw new Error(`Path traversal ("..") is forbidden inside vault: ${relPath}`)
  }

  const cleanSegments = rawSegments.filter((seg) => seg && seg !== '.')
  const resolvedRoot = resolve(rootDir)

  let rootStat = null
  try {
    rootStat = lstatSync(resolvedRoot)
  } catch (err) {
    if (err?.code !== 'ENOENT') throw err
  }
  if (rootStat?.isSymbolicLink()) {
    throw new Error(`Vault root directory must not be a symlink: ${resolvedRoot}`)
  }

  const canonicalRoot = rootStat ? realpathSync(resolvedRoot) : resolvedRoot

  let cursor = resolvedRoot
  for (const seg of cleanSegments) {
    cursor = join(cursor, seg)
    let segStat = null
    try {
      segStat = lstatSync(cursor)
    } catch (err) {
      if (err?.code !== 'ENOENT') throw err
    }
    if (segStat?.isSymbolicLink()) {
      throw new Error(`Symlink inside vault path is forbidden: ${relPath}`)
    }
  }

  const candidate = resolve(resolvedRoot, ...cleanSegments)
  const rel = relative(resolvedRoot, candidate)
  if (rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error(`Resolved path escaped vault root: ${relPath}`)
  }

  try {
    lstatSync(candidate)
    const canonicalCandidate = realpathSync(candidate)
    if (
      canonicalCandidate !== canonicalRoot &&
      !canonicalCandidate.startsWith(canonicalRoot + sep)
    ) {
      throw new Error(`Canonical path escaped vault root: ${relPath}`)
    }
  } catch (err) {
    if (err?.code !== 'ENOENT') throw err
  }

  return candidate
}

export function resolveVault (options = {}) {
  const repoRoot = resolve(options.repoRoot ?? DEFAULT_REPO_ROOT)
  const argv = options.argv ?? process.argv.slice(2)
  const env = options.env ?? process.env

  const cliVault = options.vaultDir ?? parseVaultArg(argv)
  const envVault = typeof env?.PYTHON_DESK_LIBRARY_DIR === 'string'
    ? env.PYTHON_DESK_LIBRARY_DIR.trim()
    : ''

  let vaultRoot
  let source

  if (cliVault) {
    vaultRoot = resolve(cliVault)
    source = 'cli'
  } else if (envVault) {
    vaultRoot = resolve(envVault)
    source = 'env'
  } else {
    const repoDefault = join(repoRoot, 'library', 'sources')
    const worktreeMainRoot = detectGitWorktreeMainRoot(repoRoot)
    const worktreeDefault = worktreeMainRoot
      ? join(worktreeMainRoot, 'library', 'sources')
      : null

    if (!existsSync(repoDefault) && worktreeDefault && existsSync(worktreeDefault)) {
      vaultRoot = worktreeDefault
      source = 'worktree'
    } else {
      vaultRoot = repoDefault
      source = 'repo'
    }
  }

  const hasOpenZone = existsSync(join(vaultRoot, 'open'))
  const layout = hasOpenZone ? 'zoned' : 'flat-legacy'

  if (layout === 'zoned') {
    return {
      repoRoot,
      vaultRoot,
      source,
      layout,
      openDir: join(vaultRoot, 'open'),
      restrictedDir: join(vaultRoot, 'restricted'),
      derivedDir: join(vaultRoot, 'derived'),
      overlayFile: join(vaultRoot, '.library-local.json')
    }
  }

  const isRepoSourcesDir =
    basename(vaultRoot) === 'sources' &&
    basename(dirname(vaultRoot)) === 'library'

  const restrictedDir = existsSync(join(vaultRoot, 'restricted'))
    ? join(vaultRoot, 'restricted')
    : (isRepoSourcesDir ? join(dirname(vaultRoot), 'restricted') : join(vaultRoot, 'restricted'))

  const derivedDir = existsSync(join(vaultRoot, 'derived'))
    ? join(vaultRoot, 'derived')
    : (isRepoSourcesDir ? join(dirname(vaultRoot), 'derived') : join(vaultRoot, 'derived'))

  return {
    repoRoot,
    vaultRoot,
    source,
    layout,
    openDir: vaultRoot,
    restrictedDir,
    derivedDir,
    overlayFile: join(vaultRoot, '.library-local.json')
  }
}
