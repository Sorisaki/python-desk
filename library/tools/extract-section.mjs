// Tier 2 lazy on-demand single-section / page-range extractor with provenance & licence header.
// Does not bulk-dump entire books; respects maxChars cap and local overlay zone boundaries.
// Usage: node library/tools/extract-section.mjs --id <id> [--section <query> | --lines a-b | --pages a-b] [--file <rel>] [--max-chars 16000] [--cache] [--vault <dir>] [--json]
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync
} from 'node:fs'
import { basename, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseDocumentHeadings } from './index-toc.mjs'
import { extractPdfText, inspectPdfOutline } from './lib/pdf.mjs'
import { loadRegistry } from './lib/registry.mjs'
import { safeResolveInside } from './lib/vault.mjs'
import { listZipEntries, readZipEntry } from './lib/zip.mjs'

const TEXT_EXTENSIONS = new Set([
  '.md', '.qmd', '.ipynb', '.rst', '.adoc', '.tex', '.ptx', '.cnxml', '.xml',
  '.html', '.htm', '.xhtml', '.txt', '.py', '.c', '.h', '.cpp', '.hpp', '.rs', '.scm', '.rkt'
])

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

function parseRange (spec, label) {
  if (!spec) return null
  const m = /^(\d+)(?:-(\d+))?$/.exec(String(spec).trim())
  if (!m) throw new Error(`Invalid ${label} range "${spec}"; expected N or START-END`)
  const start = Number(m[1])
  const end = m[2] ? Number(m[2]) : start
  if (start < 1 || end < start) throw new Error(`Invalid ${label} bounds "${spec}"`)
  return { start, end }
}

function reuseGuidance (redistribution, access) {
  if (redistribution === 'read-only') {
    return 'read-only — study notation, theorems, and structure only; write strictly original prose/exercises and cite source/section (never paste passages).'
  }
  if (redistribution === 'quote-verbatim') {
    return 'quote-verbatim (NoDerivatives) — brief verbatim quotes with attribution only; never paraphrase or remix source prose.'
  }
  if (access === 'open') {
    return 'remixable — verify attribution/ShareAlike/NonCommercial notes in catalog.mjs before quoting or adapting.'
  }
  return 'personal-free — verify upstream licence before reusing in public lessons.'
}

function stripHtmlReadable (html) {
  return String(html)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote|pre|section)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function collectCandidateFiles (resource) {
  const results = []
  const seen = new Set()
  const paths = resource.localPaths?.length ? resource.localPaths : (resource.paths || [])

  for (const relStart of paths) {
    const absStart = safeResolveInside(resource.zoneDir, relStart)
    if (!existsSync(absStart)) continue

    const walk = (absPath, relPath) => {
      const st = lstatSync(absPath)
      if (st.isSymbolicLink()) return
      const norm = relPath.replace(/\\/g, '/')
      if (norm === 'PROVENANCE.txt' || norm.endsWith('/PROVENANCE.txt')) return
      if (norm.startsWith('derived/') || norm.includes('/derived/')) return
      if (basename(norm).startsWith('.')) return

      if (st.isFile()) {
        if (!seen.has(norm)) {
          seen.add(norm)
          results.push({ absPath, relPath: norm })
        }
        return
      }
      if (st.isDirectory()) {
        const entries = readdirSync(absPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
        for (const entry of entries) {
          if (entry.isSymbolicLink() || entry.name.startsWith('.')) continue
          const nextRel = `${norm}/${entry.name}`
          walk(join(absPath, entry.name), nextRel)
        }
      }
    }

    walk(absStart, relStart)
  }

  return results
}

function assertFileInsideResource (resource, relFile) {
  const cleanRel = String(relFile).split('#')[0]
  const abs = safeResolveInside(resource.zoneDir, cleanRel)
  const roots = resource.resolvedPaths || []
  const insideOwnedRoot = roots.some((root) => abs === root || abs.startsWith(root + sep))
  if (!insideOwnedRoot) {
    throw new Error(`File "${cleanRel}" is outside resource "${resource.id}" owned paths`)
  }
  if (!existsSync(abs)) {
    throw new Error(`File not found on disk: ${cleanRel}`)
  }
  return { abs, cleanRel }
}

function scoreMatch (entry, queryLower) {
  const title = (entry.title || '').toLowerCase()
  const anchor = (entry.anchor || '').toLowerCase()
  const file = (entry.file || '').toLowerCase()
  if (title === queryLower || anchor === queryLower) return 100
  if (title.startsWith(queryLower)) return 80
  if (title.includes(queryLower)) return 60
  if (anchor.includes(queryLower)) return 50
  if (file.includes(queryLower)) return 20
  return 0
}

function findMatchedEntry (resource, vault, fileFilter, sectionQuery) {
  const queryLower = sectionQuery.toLowerCase()
  const tocPath = join(vault.derivedDir, 'toc', `${resource.id}.json`)
  let tocEntries = null

  if (existsSync(tocPath)) {
    try {
      const toc = JSON.parse(readFileSync(tocPath, 'utf8'))
      if (Array.isArray(toc?.entries) && toc.entries.length > 0) {
        tocEntries = toc.entries
      }
    } catch {
      tocEntries = null
    }
  }

  const candidateFiles = fileFilter
    ? [{ relPath: fileFilter.split('#')[0], absPath: assertFileInsideResource(resource, fileFilter).abs }]
    : collectCandidateFiles(resource)

  if (!tocEntries) {
    tocEntries = []
    for (const f of candidateFiles) {
      const ext = extname(f.relPath).toLowerCase()
      if (ext === '.pdf') {
        try {
          const info = inspectPdfOutline(f.absPath)
          for (const item of info.outline) {
            tocEntries.push({
              kind: 'pdf-outline',
              file: f.relPath,
              level: item.level,
              title: item.title,
              page: item.page,
              anchor: item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
            })
          }
        } catch {
          // Skip unreadable PDF
        }
        continue
      }
      if (ext === '.epub') continue
      if (TEXT_EXTENSIONS.has(ext)) {
        try {
          const text = readFileSync(f.absPath, 'utf8')
          for (const h of parseDocumentHeadings(f.relPath, text)) {
            tocEntries.push({ ...h, file: f.relPath })
          }
        } catch {
          // Skip unreadable file
        }
      }
    }
  }

  const normalizedFilter = fileFilter ? fileFilter.split('#')[0].replace(/\\/g, '/') : null
  const filteredEntries = normalizedFilter
    ? tocEntries.filter((e) => String(e.file || '').split('#')[0] === normalizedFilter)
    : tocEntries

  let best = null
  let bestIdx = -1
  let bestScore = 0
  for (let i = 0; i < filteredEntries.length; i++) {
    const score = scoreMatch(filteredEntries[i], queryLower)
    if (score > bestScore) {
      bestScore = score
      best = filteredEntries[i]
      bestIdx = i
    }
  }

  return { entry: best, index: bestIdx, allEntries: filteredEntries }
}

function sliceTextSection (absPath, relFile, matchedEntry, sameFileEntries) {
  const ext = extname(relFile).toLowerCase()
  const raw = readFileSync(absPath, 'utf8')

  if (ext === '.ipynb') {
    const nb = JSON.parse(raw)
    const cells = nb.cells || []
    const startCell = matchedEntry.cell ?? 0
    let endCell = cells.length - 1
    for (let i = startCell + 1; i < cells.length; i++) {
      if (cells[i].cell_type === 'markdown') {
        const src = Array.isArray(cells[i].source) ? cells[i].source.join('') : String(cells[i].source ?? '')
        const headings = parseDocumentHeadings('cell.md', src)
        if (headings.some((h) => h.level <= matchedEntry.level)) {
          endCell = i - 1
          break
        }
      }
    }
    const parts = []
    for (let i = startCell; i <= endCell; i++) {
      const src = Array.isArray(cells[i].source) ? cells[i].source.join('') : String(cells[i].source ?? '')
      parts.push(`--- cell ${i} (${cells[i].cell_type}) ---\n${src.trimEnd()}`)
    }
    return {
      text: parts.join('\n\n'),
      rangeLabel: `cells ${startCell}-${endCell}`
    }
  }

  const lines = raw.split(/\r?\n/)
  const startLine = matchedEntry.line || 1
  let endLine = lines.length

  if (ext === '.tex' && matchedEntry.kind === 'theorem' && matchedEntry.env) {
    const endMarker = `\\end{${matchedEntry.env}}`
    for (let i = startLine - 1; i < lines.length; i++) {
      if (lines[i].includes(endMarker)) {
        endLine = i + 1
        break
      }
    }
  } else {
    for (const candidate of sameFileEntries) {
      if ((candidate.line || 0) > startLine && candidate.level <= matchedEntry.level) {
        endLine = candidate.line - 1
        break
      }
    }
  }

  let sliced = lines.slice(startLine - 1, endLine).join('\n')
  if (ext === '.html' || ext === '.htm' || ext === '.xhtml') {
    sliced = stripHtmlReadable(sliced)
  }
  return {
    text: sliced.trimEnd(),
    rangeLabel: `lines ${startLine}-${endLine}`
  }
}

export function extractSection (options = {}) {
  const argv = options.argv ?? []
  const id = options.id ?? parseOption(argv, '--id')
  if (!id) throw new Error('--id <resource-id> is required')

  const fileArg = options.file ?? parseOption(argv, '--file')
  const sectionQuery = options.section ?? parseOption(argv, '--section')
  const linesSpec = options.lines ?? parseOption(argv, '--lines')
  const pagesSpec = options.pages ?? parseOption(argv, '--pages')
  const maxCharsRaw = options.maxChars ?? parseOption(argv, '--max-chars')
  const maxChars = maxCharsRaw ? Math.max(100, Number(maxCharsRaw)) : 16000
  const writeCache = options.cache ?? argv.includes('--cache')

  const { vault, byId } = loadRegistry({
    vault: options.vault,
    argv,
    env: options.env,
    repoRoot: options.repoRoot,
    vaultDir: options.vaultDir,
    catalogResources: options.catalogResources
  })

  const resource = byId.get(id)
  if (!resource) throw new Error(`Unknown catalog/overlay resource ID: ${id}`)

  const lineRange = parseRange(linesSpec, '--lines')
  const pageRange = parseRange(pagesSpec, '--pages')

  let targetRel = fileArg ? fileArg.replace(/\\/g, '/') : null
  let matchedEntry = null
  let sameFileEntries = []
  let extractedText = ''
  let rangeLabel = ''
  let engine = 'text'
  let hint = null

  if (sectionQuery && !targetRel?.includes('#')) {
    const matchInfo = findMatchedEntry(resource, vault, targetRel, sectionQuery)
    if (matchInfo.entry) {
      matchedEntry = matchInfo.entry
      targetRel = matchedEntry.file
      const baseTarget = String(targetRel).split('#')[0]
      sameFileEntries = matchInfo.allEntries.filter((e) => String(e.file || '').split('#')[0] === baseTarget)
    } else if (!targetRel) {
      throw new Error(`No section matching "${sectionQuery}" found in ${id}`)
    }
  }

  if (!targetRel) {
    const candidates = collectCandidateFiles(resource)
    if (candidates.length === 1) {
      targetRel = candidates[0].relPath
    } else if (candidates.length > 0 && pageRange) {
      const pdfFile = candidates.find((c) => extname(c.relPath).toLowerCase() === '.pdf')
      if (pdfFile) targetRel = pdfFile.relPath
    }
    if (!targetRel) {
      throw new Error(`Resource ${id} contains multiple files; specify --section or --file`)
    }
  }

  // EPUB internal archive reference: book.epub#OEBPS/ch1.xhtml
  if (targetRel.includes('#') || extname(targetRel).toLowerCase() === '.epub') {
    const [epubRel, innerHref] = targetRel.split('#')
    const { abs } = assertFileInsideResource(resource, epubRel)
    const buf = readFileSync(abs)
    let targetEntry = innerHref
    if (!targetEntry) {
      const entries = listZipEntries(buf).filter((e) => /\.(xhtml|html|htm)$/i.test(e.name))
      if (!entries.length) throw new Error(`No HTML/XHTML chapters found inside ${epubRel}`)
      targetEntry = entries[0].name
    }
    const chapterHtml = readZipEntry(buf, targetEntry).toString('utf8')
    extractedText = stripHtmlReadable(chapterHtml)
    targetRel = `${epubRel}#${targetEntry}`
    rangeLabel = `epub chapter ${targetEntry}`
    engine = 'epub-zip'
  } else {
    const { abs, cleanRel } = assertFileInsideResource(resource, targetRel)
    const ext = extname(cleanRel).toLowerCase()

    if (ext === '.pdf') {
      let startPage = pageRange?.start ?? null
      let endPage = pageRange?.end ?? null
      if (!pageRange && matchedEntry?.page) {
        startPage = matchedEntry.page
        const nextEntry = sameFileEntries.find(
          (e) => (e.page || 0) > matchedEntry.page && e.level <= matchedEntry.level
        )
        endPage = nextEntry ? Math.max(startPage, nextEntry.page - 1) : startPage + 15
      }
      const pdfRes = extractPdfText(abs, {
        startPage,
        endPage,
        maxChars,
        tools: options.pdfTools
      })
      extractedText = pdfRes.text
      engine = pdfRes.engine
      hint = pdfRes.hint
      rangeLabel = pdfRes.pageRange ? `pages ${pdfRes.pageRange}` : 'full PDF stream slice'
    } else if (lineRange) {
      const raw = readFileSync(abs, 'utf8')
      const lines = raw.split(/\r?\n/)
      const start = lineRange.start
      const end = Math.min(lines.length, lineRange.end)
      extractedText = lines.slice(start - 1, end).join('\n')
      rangeLabel = `lines ${start}-${end}`
    } else if (matchedEntry) {
      const sliced = sliceTextSection(abs, cleanRel, matchedEntry, sameFileEntries)
      extractedText = sliced.text
      rangeLabel = sliced.rangeLabel
    } else {
      const raw = readFileSync(abs, 'utf8')
      const lines = raw.split(/\r?\n/)
      extractedText = ext === '.html' || ext === '.htm' ? stripHtmlReadable(raw) : lines.join('\n')
      rangeLabel = `lines 1-${lines.length}`
    }
  }

  const truncated = extractedText.length > maxChars
  const text = truncated ? extractedText.slice(0, maxChars).trimEnd() : extractedText.trimEnd()
  const guidance = reuseGuidance(resource.redistribution, resource.access)

  const headerLines = [
    `=== EXCERPT: ${resource.id} ===`,
    `Title: ${resource.title}`,
    `Domain: ${resource.domain} | Level: ${resource.level} | Access: ${resource.access} | Redistribution: ${resource.redistribution}`,
    `Originality rule: ${guidance}`,
    `Source: ${targetRel} (${rangeLabel}) | Engine: ${engine}${truncated ? ` [truncated to ${maxChars} chars]` : ''}`
  ]
  if (matchedEntry?.title) {
    headerLines.push(`Matched section: ${matchedEntry.title}`)
  }
  if (hint) {
    headerLines.push(`Note: ${hint}`)
  }
  headerLines.push('='.repeat(headerLines[0].length))

  const formatted = `${headerLines.join('\n')}\n\n${text}\n`

  let cachePath = null
  if (writeCache) {
    const slug = (sectionQuery || targetRel)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'excerpt'
    const dir = join(vault.derivedDir, 'excerpts', resource.id)
    mkdirSync(dir, { recursive: true })
    cachePath = join(dir, `${slug}.txt`)
    writeFileSync(cachePath, formatted, 'utf8')
  }

  return {
    id: resource.id,
    title: resource.title,
    domain: resource.domain,
    access: resource.access,
    redistribution: resource.redistribution,
    guidance,
    file: targetRel,
    range: rangeLabel,
    matchedSection: matchedEntry?.title ?? null,
    engine,
    hint,
    truncated,
    cachePath,
    text,
    formatted
  }
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isCli) {
  const argv = process.argv.slice(2)
  const wantJson = argv.includes('--json')
  try {
    const result = extractSection({ argv })
    if (wantJson) {
      const { formatted: _, ...rest } = result
      console.log(JSON.stringify(rest, null, 2))
    } else {
      console.log(result.formatted)
    }
  } catch (err) {
    console.error(`ERROR: ${err.message}`)
    process.exit(1)
  }
}
