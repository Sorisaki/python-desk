// Tier 1 local TOC, section, and theorem indexer writing derived/<id>.json under vault.derivedDir.
// Zero npm dependencies. Works on open sources and local-overlay copies; never touches git-tracked files.
// Usage: node library/tools/index-toc.mjs --id <id1,id2> | --all [--domain <domain>] [--vault <dir>] [--dry-run] [--force] [--json]
import { createHash } from 'node:crypto'
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { basename, dirname, extname, join, posix, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DOMAINS } from '../catalog.mjs'
import { inspectPdfOutline } from './lib/pdf.mjs'
import { loadRegistry } from './lib/registry.mjs'
import { safeResolveInside } from './lib/vault.mjs'
import { readZipEntry } from './lib/zip.mjs'

const DOMAIN_SET = new Set(DOMAINS)

const SKIP_BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.eps', '.ico', '.bmp', '.tif', '.tiff',
  '.woff', '.woff2', '.ttf', '.otf', '.eot',
  '.mp3', '.mp4', '.wav', '.ogg', '.webm', '.avi', '.mov', '.srt', '.vtt',
  '.zip', '.tar', '.gz', '.bz2', '.xz', '.7z', '.rar',
  '.exe', '.dll', '.so', '.dylib', '.wasm', '.o', '.a', '.pyc', '.class',
  '.css', '.map', '.lock', '.bib', '.dat', '.pbm'
])

const LATEX_LEVELS = {
  part: 1,
  chapter: 1,
  section: 2,
  subsection: 3,
  subsubsection: 4
}

const THEOREM_ENVS = new Set([
  'theorem', 'lemma', 'proposition', 'corollary', 'definition', 'remark', 'example'
])

const XML_TAG_LEVELS = {
  book: 1,
  document: 1,
  chapter: 1,
  section: 2,
  subsection: 3,
  subsubsection: 4,
  theorem: 3,
  lemma: 3,
  proposition: 3,
  corollary: 3,
  definition: 3
}

function decodeHtmlEntities (str) {
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
}

function stripXmlTags (str) {
  return decodeHtmlEntities(String(str).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
}

function lineNumberAtOffset (text, index) {
  let line = 1
  for (let i = 0; i < index && i < text.length; i++) {
    if (text.charCodeAt(i) === 10) line++
  }
  return line
}

function makeAnchorSlug (title) {
  return String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function parseMarkdownHeadings (text) {
  const lines = text.split(/\r?\n/)
  const entries = []
  let inFence = false
  let fenceChar = ''
  let i = 0

  // Skip YAML frontmatter at top of file.
  if (lines[0]?.trim() === '---') {
    for (let j = 1; j < Math.min(lines.length, 60); j++) {
      if (lines[j].trim() === '---') {
        i = j + 1
        break
      }
    }
  }

  for (; i < lines.length; i++) {
    const line = lines[i]
    const fenceMatch = /^(\s*)(`{3,}|~{3,})/.exec(line)
    if (fenceMatch) {
      const ch = fenceMatch[2][0]
      if (!inFence) {
        inFence = true
        fenceChar = ch
      } else if (ch === fenceChar) {
        inFence = false
        fenceChar = ''
      }
      continue
    }
    if (inFence) continue

    const atx = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line)
    if (atx) {
      const title = atx[2].replace(/\s+\{#[A-Za-z0-9._-]+\}\s*$/, '').trim()
      const anchorMatch = /\{#([A-Za-z0-9._-]+)\}\s*$/.exec(atx[2])
      if (title) {
        entries.push({
          kind: 'heading',
          level: atx[1].length,
          title,
          line: i + 1,
          anchor: anchorMatch ? anchorMatch[1] : makeAnchorSlug(title)
        })
      }
      continue
    }

    // Setext headings: non-empty title followed by === or ---
    if (i + 1 < lines.length && line.trim() && !/^\s*[-*+>]/.test(line)) {
      const next = lines[i + 1].trim()
      if (/^={3,}$/.test(next) || /^-{3,}$/.test(next)) {
        const title = line.trim()
        entries.push({
          kind: 'heading',
          level: next[0] === '=' ? 1 : 2,
          title,
          line: i + 1,
          anchor: makeAnchorSlug(title)
        })
        i++
      }
    }
  }

  return entries
}

function parseRstHeadings (text) {
  const lines = text.split(/\r?\n/)
  const entries = []
  const adornmentChars = '=-~^"+#*`:.'
  const levelByStyle = new Map()

  const isAdornment = (s) => {
    const t = s.trim()
    return t.length >= 3 && adornmentChars.includes(t[0]) && t.split('').every((ch) => ch === t[0])
  }

  const getLevel = (styleKey) => {
    if (!levelByStyle.has(styleKey)) {
      levelByStyle.set(styleKey, Math.min(6, levelByStyle.size + 1))
    }
    return levelByStyle.get(styleKey)
  }

  for (let i = 0; i < lines.length - 1; i++) {
    const cur = lines[i]
    const next = lines[i + 1]
    if (!cur.trim() || isAdornment(cur)) continue
    if (!isAdornment(next) || next.trim().length < cur.trim().length) continue

    const prev = i > 0 ? lines[i - 1] : ''
    const hasOverline = isAdornment(prev) && prev.trim()[0] === next.trim()[0] && prev.trim().length >= cur.trim().length
    const styleKey = `${hasOverline ? 'over-' : ''}${next.trim()[0]}`
    const title = cur.trim()
    entries.push({
      kind: 'heading',
      level: getLevel(styleKey),
      title,
      line: hasOverline ? i : i + 1,
      anchor: makeAnchorSlug(title)
    })
    i++
  }

  return entries
}

function parseAsciidocHeadings (text) {
  const lines = text.split(/\r?\n/)
  const entries = []
  let inBlock = false
  let blockDelim = ''

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()
    if (/^(----|====|\.\.\.\.)$/.test(trimmed)) {
      if (!inBlock) {
        inBlock = true
        blockDelim = trimmed
      } else if (trimmed === blockDelim) {
        inBlock = false
        blockDelim = ''
      }
      continue
    }
    if (inBlock) continue

    const m = /^(={1,5})\s+(.+?)\s*$/.exec(line)
    if (m) {
      const title = m[2].trim()
      if (title) {
        entries.push({
          kind: 'heading',
          level: m[1].length,
          title,
          line: i + 1,
          anchor: makeAnchorSlug(title)
        })
      }
    }
  }

  return entries
}

function parseTexHeadings (text) {
  const lines = text.split(/\r?\n/)
  const entries = []

  const sectionRe = /^\\(part|chapter|section|subsection|subsubsection)\*?(?:\[[^\]]*\])?\{([^}]+)\}/
  const beginEnvRe = /^\\begin\{(theorem|lemma|proposition|corollary|definition|remark|example)\}(?:\[([^\]]+)\])?/
  const labelRe = /\\label\{([^}]+)\}/

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim()
    if (!trimmed || trimmed.startsWith('%')) continue

    const sec = sectionRe.exec(trimmed)
    if (sec) {
      const cmd = sec[1]
      const title = sec[2].replace(/\\[a-zA-Z]+\s*/g, '').replace(/[{}]/g, '').trim()
      let anchor = null
      for (let j = i; j <= Math.min(lines.length - 1, i + 2); j++) {
        const lm = labelRe.exec(lines[j])
        if (lm) {
          anchor = lm[1]
          break
        }
      }
      entries.push({
        kind: 'heading',
        level: LATEX_LEVELS[cmd] ?? 2,
        title,
        line: i + 1,
        anchor: anchor || makeAnchorSlug(title)
      })
      continue
    }

    const envMatch = beginEnvRe.exec(trimmed)
    if (envMatch && THEOREM_ENVS.has(envMatch[1])) {
      const env = envMatch[1]
      const explicitTitle = envMatch[2] ? envMatch[2].replace(/[{}]/g, '').trim() : ''
      let anchor = null
      for (let j = i; j <= Math.min(lines.length - 1, i + 2); j++) {
        const lm = labelRe.exec(lines[j])
        if (lm) {
          anchor = lm[1]
          break
        }
      }
      const envLabel = env[0].toUpperCase() + env.slice(1)
      const title = explicitTitle ? `${envLabel}: ${explicitTitle}` : (anchor ? `${envLabel} (${anchor})` : envLabel)
      entries.push({
        kind: 'theorem',
        env,
        level: 4,
        title,
        line: i + 1,
        anchor: anchor || makeAnchorSlug(title)
      })
    }
  }

  return entries
}

function parseXmlHeadings (text) {
  const entries = []
  const blockRe = /<(book|document|chapter|section|subsection|subsubsection|theorem|lemma|proposition|corollary|definition)\b([^>]*)>([\s\S]*?)<(?:title|name)\b[^>]*>([\s\S]*?)<\/(?:title|name)>/gi

  for (const m of text.matchAll(blockRe)) {
    const tag = m[1].toLowerCase()
    const attrs = m[2] || ''
    const between = m[3] || ''
    // Ensure <title> belongs directly to this opening element (no nested structural tag between them).
    if (/<(?:book|document|chapter|section|subsection|subsubsection|theorem|lemma|proposition|corollary|definition)\b/i.test(between)) {
      continue
    }
    const title = stripXmlTags(m[4])
    if (!title) continue
    const idAttr = /(?:xml:id|id)\s*=\s*["']([^"']+)["']/i.exec(attrs)
    const isTheorem = THEOREM_ENVS.has(tag)
    entries.push({
      kind: isTheorem ? 'theorem' : 'heading',
      ...(isTheorem ? { env: tag } : {}),
      level: XML_TAG_LEVELS[tag] ?? 2,
      title,
      line: lineNumberAtOffset(text, m.index),
      anchor: idAttr ? idAttr[1] : makeAnchorSlug(title)
    })
  }

  return entries
}

function parseHtmlHeadings (text) {
  const entries = []
  // Mask script/style contents with newlines so original line offsets remain exact.
  const masked = text.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, (m) => m.replace(/[^\n]/g, ' '))
  for (const m of masked.matchAll(/<h([1-4])\b([^>]*)>([\s\S]*?)<\/h\1>/gi)) {
    const level = Number(m[1])
    const attrs = m[2] || ''
    const title = stripXmlTags(m[3])
    if (!title) continue
    const idAttr = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs)
    entries.push({
      kind: 'heading',
      level,
      title,
      line: lineNumberAtOffset(text, m.index),
      anchor: idAttr ? idAttr[1] : makeAnchorSlug(title)
    })
  }
  return entries
}

function parseIpynbHeadings (text) {
  let nb
  try {
    nb = JSON.parse(text)
  } catch {
    return []
  }
  if (!Array.isArray(nb?.cells)) return []
  const entries = []
  for (let idx = 0; idx < nb.cells.length; idx++) {
    const cell = nb.cells[idx]
    if (cell?.cell_type !== 'markdown') continue
    const src = Array.isArray(cell.source) ? cell.source.join('') : String(cell.source ?? '')
    for (const h of parseMarkdownHeadings(src)) {
      entries.push({
        ...h,
        cell: idx,
        line: undefined
      })
    }
  }
  return entries
}

function parseTextHeadings (text) {
  const rstLike = parseRstHeadings(text)
  if (rstLike.length > 0) return rstLike

  const lines = text.split(/\r?\n/)
  const entries = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const m = /^(\d+(?:\.\d+)*\.?)\s+([A-Z][A-Za-z0-9 ,():'"/-]{2,90})$/.exec(line.trim())
    if (m && line === line.trimStart()) {
      const depth = m[1].replace(/\.$/, '').split('.').length
      entries.push({
        kind: 'heading',
        level: Math.min(4, depth),
        title: `${m[1]} ${m[2].trim()}`,
        line: i + 1,
        anchor: makeAnchorSlug(`${m[1]} ${m[2]}`)
      })
    }
  }
  return entries
}

function resolveEpubRelative (baseFile, targetHref) {
  const cleanHref = decodeHtmlEntities(String(targetHref || '')).split('#')[0]
  if (!cleanHref) return baseFile
  const dir = posix.dirname(baseFile)
  return dir === '.' ? posix.normalize(cleanHref) : posix.normalize(posix.join(dir, cleanHref))
}

function parseEpubOutline (epubPath, relFile) {
  const buf = readFileSync(epubPath)
  const containerXml = readZipEntry(buf, 'META-INF/container.xml').toString('utf8')
  const rootMatch = /full-path\s*=\s*["']([^"']+)["']/i.exec(containerXml)
  if (!rootMatch) return []

  const opfPath = rootMatch[1].replace(/\\/g, '/')
  const opfXml = readZipEntry(buf, opfPath).toString('utf8')

  const itemsById = new Map()
  let navItem = null
  let ncxItem = null

  for (const itemMatch of opfXml.matchAll(/<item\b([^>]+)\/?\s*>/gi)) {
    const attrs = itemMatch[1]
    const id = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1]
    const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1]
    const props = /\bproperties\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] || ''
    const mediaType = /\bmedia-type\s*=\s*["']([^"']+)["']/i.exec(attrs)?.[1] || ''
    if (!id || !href) continue
    const resolvedHref = resolveEpubRelative(opfPath, href)
    const entry = { id, href: resolvedHref, props, mediaType }
    itemsById.set(id, entry)
    if (props.split(/\s+/).includes('nav')) navItem = entry
    if (mediaType === 'application/x-dtbncx+xml') ncxItem = entry
  }

  const entries = []
  if (navItem) {
    try {
      const navXhtml = readZipEntry(buf, navItem.href).toString('utf8')
      const navBlock = /<nav\b[^>]*epub:type\s*=\s*["'][^"']*toc[^"']*["'][^>]*>([\s\S]*?)<\/nav>/i.exec(navXhtml)?.[1] || navXhtml
      for (const aMatch of navBlock.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
        const target = resolveEpubRelative(navItem.href, aMatch[1])
        const title = stripXmlTags(aMatch[2])
        if (!title) continue
        entries.push({
          kind: 'epub-nav',
          level: 1,
          title,
          file: `${relFile}#${target}`,
          anchor: aMatch[1].includes('#') ? aMatch[1].split('#')[1] : makeAnchorSlug(title)
        })
      }
    } catch {
      // Fall through to NCX or spine
    }
  }

  if (entries.length === 0 && ncxItem) {
    try {
      const ncxXml = readZipEntry(buf, ncxItem.href).toString('utf8')
      for (const npMatch of ncxXml.matchAll(/<navPoint\b[^>]*>[\s\S]*?<text>([\s\S]*?)<\/text>[\s\S]*?<content\b[^>]*src\s*=\s*["']([^"']+)["'][^>]*\/?>/gi)) {
        const title = stripXmlTags(npMatch[1])
        const target = resolveEpubRelative(ncxItem.href, npMatch[2])
        if (!title) continue
        entries.push({
          kind: 'epub-nav',
          level: 1,
          title,
          file: `${relFile}#${target}`,
          anchor: npMatch[2].includes('#') ? npMatch[2].split('#')[1] : makeAnchorSlug(title)
        })
      }
    } catch {
      // Fall through to spine
    }
  }

  if (entries.length === 0) {
    for (const refMatch of opfXml.matchAll(/<itemref\b[^>]*idref\s*=\s*["']([^"']+)["']/gi)) {
      const item = itemsById.get(refMatch[1])
      if (!item) continue
      entries.push({
        kind: 'epub-spine',
        level: 1,
        title: posix.basename(item.href),
        file: `${relFile}#${item.href}`,
        anchor: makeAnchorSlug(item.href)
      })
    }
  }

  return entries
}

export function parseDocumentHeadings (filePath, text) {
  const ext = extname(filePath).toLowerCase()
  if (ext === '.md' || ext === '.qmd') return parseMarkdownHeadings(text)
  if (ext === '.ipynb') return parseIpynbHeadings(text)
  if (ext === '.rst') return parseRstHeadings(text)
  if (ext === '.adoc') return parseAsciidocHeadings(text)
  if (ext === '.tex') return parseTexHeadings(text)
  if (ext === '.ptx' || ext === '.cnxml' || ext === '.xml') return parseXmlHeadings(text)
  if (ext === '.html' || ext === '.htm' || ext === '.xhtml') return parseHtmlHeadings(text)
  if (ext === '.txt') return parseTextHeadings(text)
  return []
}

function collectResourceFiles (resource) {
  const fileMap = new Map()
  const paths = resource.localPaths?.length ? resource.localPaths : (resource.paths || [])

  for (const relStart of paths) {
    const absStart = safeResolveInside(resource.zoneDir, relStart)
    if (!existsSync(absStart)) continue

    const walk = (absPath, relPath) => {
      const st = lstatSync(absPath)
      if (st.isSymbolicLink()) return
      const normRel = relPath.replace(/\\/g, '/')
      if (normRel === 'PROVENANCE.txt' || normRel.endsWith('/PROVENANCE.txt')) return
      if (normRel.startsWith('derived/') || normRel.includes('/derived/')) return
      if (basename(normRel).startsWith('.')) return

      if (st.isFile()) {
        if (!SKIP_BINARY_EXTENSIONS.has(extname(normRel).toLowerCase()) && !fileMap.has(normRel)) {
          fileMap.set(normRel, { absPath, relPath: normRel, size: st.size, mtimeMs: Math.trunc(st.mtimeMs) })
        }
        return
      }

      if (st.isDirectory()) {
        const entries = readdirSync(absPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
        for (const entry of entries) {
          if (entry.isSymbolicLink() || entry.name.startsWith('.')) continue
          const nextRel = `${normRel}/${entry.name}`
          const nextAbs = join(absPath, entry.name)
          if (entry.isDirectory()) walk(nextAbs, nextRel)
          else if (entry.isFile()) {
            if (!SKIP_BINARY_EXTENSIONS.has(extname(entry.name).toLowerCase()) && !fileMap.has(nextRel)) {
              const fst = statSync(nextAbs)
              fileMap.set(nextRel, { absPath: nextAbs, relPath: nextRel, size: fst.size, mtimeMs: Math.trunc(fst.mtimeMs) })
            }
          }
        }
      }
    }

    walk(absStart, relStart)
  }

  return [...fileMap.values()].sort((a, b) => a.relPath.localeCompare(b.relPath))
}

function computeFingerprint (files) {
  const hash = createHash('sha256')
  for (const f of files) {
    hash.update(`${f.relPath}\0${f.size}\0${f.mtimeMs}\n`)
  }
  return hash.digest('hex')
}

export function indexResourceToc (resource, vault, options = {}) {
  const dryRun = Boolean(options.dryRun)
  const force = Boolean(options.force)
  const pdfTools = options.pdfTools ?? null
  const tocDir = join(vault.derivedDir, 'toc')
  const outPath = join(tocDir, `${resource.id}.json`)

  const files = collectResourceFiles(resource)
  if (files.length === 0) {
    return { id: resource.id, status: 'absent', entries: 0, fileCount: 0, outPath }
  }

  const fingerprint = computeFingerprint(files)
  if (!force && existsSync(outPath)) {
    try {
      const existing = JSON.parse(readFileSync(outPath, 'utf8'))
      if (existing?.version === 1 && existing?.fingerprint === fingerprint) {
        return {
          id: resource.id,
          status: 'cached',
          entries: existing.entries?.length ?? 0,
          fileCount: files.length,
          outPath,
          toc: existing
        }
      }
    } catch {
      // Re-index corrupted cache file
    }
  }

  const entries = []
  const pdfSummaries = []
  const hintSet = new Set()

  for (const f of files) {
    const ext = extname(f.relPath).toLowerCase()
    if (ext === '.pdf') {
      try {
        const info = inspectPdfOutline(f.absPath, pdfTools ? { tools: pdfTools } : {})
        if (info.hint) hintSet.add(info.hint)
        pdfSummaries.push({ file: f.relPath, pageCount: info.pageCount, engine: info.engine, outlineCount: info.outline.length })
        for (const item of info.outline) {
          entries.push({
            kind: 'pdf-outline',
            file: f.relPath,
            level: item.level,
            title: item.title,
            page: item.page,
            anchor: makeAnchorSlug(item.title)
          })
        }
      } catch {
        // Ignore unreadable PDF
      }
      continue
    }

    if (ext === '.epub') {
      try {
        entries.push(...parseEpubOutline(f.absPath, f.relPath))
      } catch {
        // Ignore malformed EPUB
      }
      continue
    }

    if (['.md', '.qmd', '.ipynb', '.rst', '.adoc', '.tex', '.ptx', '.cnxml', '.xml', '.html', '.htm', '.xhtml', '.txt'].includes(ext)) {
      let text
      try {
        text = readFileSync(f.absPath, 'utf8')
      } catch {
        continue
      }
      for (const h of parseDocumentHeadings(f.relPath, text)) {
        const item = {
          kind: h.kind,
          ...(h.env ? { env: h.env } : {}),
          file: f.relPath,
          level: h.level,
          title: h.title,
          ...(h.line !== undefined ? { line: h.line } : {}),
          ...(h.cell !== undefined ? { cell: h.cell } : {}),
          anchor: h.anchor
        }
        entries.push(item)
      }
    }
  }

  const doc = {
    version: 1,
    id: resource.id,
    title: resource.title,
    domain: resource.domain,
    access: resource.access,
    redistribution: resource.redistribution,
    generatedAt: new Date().toISOString().slice(0, 10),
    fingerprint,
    fileCount: files.length,
    pdfFiles: pdfSummaries,
    hints: [...hintSet],
    entries
  }

  if (!dryRun) {
    mkdirSync(tocDir, { recursive: true })
    const tmpPath = join(tocDir, `.${resource.id}.${process.pid}.tmp`)
    writeFileSync(tmpPath, JSON.stringify(doc, null, 2) + '\n', 'utf8')
    renameSync(tmpPath, outPath)
  }

  return {
    id: resource.id,
    status: dryRun ? 'dry-run' : 'indexed',
    entries: entries.length,
    fileCount: files.length,
    outPath,
    toc: doc
  }
}

export function indexResources (options = {}) {
  const argv = options.argv ?? []
  const dryRun = options.dryRun ?? argv.includes('--dry-run')
  const force = options.force ?? argv.includes('--force')
  const rawDomain = options.domain ?? parseOption(argv, '--domain')
  const domains = rawDomain
    ? (Array.isArray(rawDomain) ? rawDomain : String(rawDomain).split(','))
        .map((s) => s.trim())
        .filter(Boolean)
    : null
  if (domains) {
    for (const d of domains) {
      if (!DOMAIN_SET.has(d)) {
        throw new Error(`Invalid --domain "${d}". Valid domains: ${DOMAINS.join(', ')}`)
      }
    }
  }
  const domainSet = domains && domains.length ? new Set(domains) : null

  const idList = options.ids ?? (() => {
    const raw = parseOption(argv, '--id')
    return raw ? raw.split(',').map((s) => s.trim()).filter(Boolean) : null
  })()
  const all = options.all ?? argv.includes('--all')

  const { vault, resources, byId } = loadRegistry({
    vault: options.vault,
    argv,
    env: options.env,
    repoRoot: options.repoRoot,
    vaultDir: options.vaultDir,
    catalogResources: options.catalogResources
  })

  let targets = []
  if (idList && idList.length) {
    for (const id of idList) {
      const r = byId.get(id)
      if (!r) throw new Error(`Unknown resource ID: ${id}`)
      targets.push(r)
    }
  } else if (all || domainSet) {
    targets = resources.filter((r) => {
      if (!domainSet) return true
      if (domainSet.has(r.domain)) return true
      return (r.secondaryDomains || []).some((sd) => domainSet.has(sd))
    })
  } else {
    throw new Error('Specify --id <a,b> or --all (optionally with --domain <domain>)')
  }

  const results = targets.map((r) =>
    indexResourceToc(r, vault, { dryRun, force, pdfTools: options.pdfTools })
  )

  return { vault, results }
}

function parseOption (argv, name) {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === name) {
      const next = argv[i + 1]
      if (!next || next.startsWith('--')) throw new Error(`${name} requires a value`)
      return next
    }
    if (typeof argv[i] === 'string' && argv[i].startsWith(`${name}=`)) {
      return argv[i].slice(name.length + 1)
    }
  }
  return null
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isCli) {
  const argv = process.argv.slice(2)
  const wantJson = argv.includes('--json')
  try {
    const out = indexResources({ argv })
    if (wantJson) {
      console.log(JSON.stringify(out, null, 2))
    } else {
      const active = out.results.filter((r) => r.status !== 'absent')
      for (const r of active) {
        console.log(`${r.id.padEnd(36)} [${r.status}] ${r.entries} outline entries (${r.fileCount} files)`)
      }
      const absent = out.results.length - active.length
      console.log(`index-toc summary: ${active.length} processed, ${absent} absent locally (vault=${out.vault.vaultRoot}).`)
    }
  } catch (err) {
    console.error(`ERROR: ${err.message}`)
    process.exit(1)
  }
}
