// Domain-scoped, collision-safe scholarly library query across catalog.mjs, library/guides/,
// optional .library-local.json overlay, cached derived/toc outlines, and optional --deep source grep.
// Works seamlessly in hosted (metadata + guides only) and local-vault modes.
// Usage: node library/tools/query-library.mjs [--domain <d>] [--course <c>] [--level <l>] [--access <a>] [--deep] "<query>"
import {
  existsSync,
  lstatSync,
  readdirSync,
  readFileSync
} from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ACCESS_MODES, DOMAINS, LEVELS } from '../catalog.mjs'
import { loadRegistry } from './lib/registry.mjs'
import { safeResolveInside } from './lib/vault.mjs'

const DOMAIN_SET = new Set(DOMAINS)
const LEVEL_SET = new Set(LEVELS)
const ACCESS_SET = new Set(ACCESS_MODES)

const DEEP_GREP_EXTENSIONS = new Set([
  '.md', '.qmd', '.rst', '.adoc', '.tex', '.ptx', '.cnxml', '.xml',
  '.html', '.htm', '.txt', '.py', '.c', '.h', '.cpp', '.rs', '.ipynb'
])

function parseCliArgs (argv) {
  const opts = {
    query: '',
    domain: null,
    course: null,
    level: null,
    access: null,
    topic: null,
    ids: null,
    guidesOnly: false,
    noToc: false,
    deep: false,
    limit: 15,
    json: false
  }
  const positional = []

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    const nextVal = (flag) => {
      const next = argv[i + 1]
      if (!next || next.startsWith('--')) throw new Error(`${flag} requires a value`)
      i++
      return next
    }
    if (arg === '--vault') {
      nextVal('--vault') // consumed by resolveVault via argv
    } else if (arg.startsWith('--vault=')) {
      // consumed by resolveVault via argv
    } else if (arg === '--query') {
      opts.query = nextVal('--query')
    } else if (arg.startsWith('--query=')) {
      opts.query = arg.slice('--query='.length)
    } else if (arg === '--domain') {
      opts.domain = nextVal('--domain')
    } else if (arg.startsWith('--domain=')) {
      opts.domain = arg.slice('--domain='.length)
    } else if (arg === '--course') {
      opts.course = nextVal('--course')
    } else if (arg.startsWith('--course=')) {
      opts.course = arg.slice('--course='.length)
    } else if (arg === '--level') {
      opts.level = nextVal('--level')
    } else if (arg.startsWith('--level=')) {
      opts.level = arg.slice('--level='.length)
    } else if (arg === '--access') {
      opts.access = nextVal('--access')
    } else if (arg.startsWith('--access=')) {
      opts.access = arg.slice('--access='.length)
    } else if (arg === '--topic') {
      opts.topic = nextVal('--topic')
    } else if (arg.startsWith('--topic=')) {
      opts.topic = arg.slice('--topic='.length)
    } else if (arg === '--id') {
      opts.ids = nextVal('--id').split(',').map((s) => s.trim()).filter(Boolean)
    } else if (arg.startsWith('--id=')) {
      opts.ids = arg.slice('--id='.length).split(',').map((s) => s.trim()).filter(Boolean)
    } else if (arg === '--limit') {
      opts.limit = Math.max(1, Number(nextVal('--limit')))
    } else if (arg.startsWith('--limit=')) {
      opts.limit = Math.max(1, Number(arg.slice('--limit='.length)))
    } else if (arg === '--guides-only') {
      opts.guidesOnly = true
    } else if (arg === '--no-toc') {
      opts.noToc = true
    } else if (arg === '--deep') {
      opts.deep = true
    } else if (arg === '--json') {
      opts.json = true
    } else if (!arg.startsWith('--')) {
      positional.push(arg)
    } else {
      throw new Error(`Unknown flag: ${arg}`)
    }
  }

  if (!opts.query && positional.length) {
    opts.query = positional.join(' ')
  }
  return opts
}

function tokenizeQuery (query) {
  return String(query || '')
    .toLowerCase()
    .split(/[^a-z0-9._-]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
}

function searchGuides (guidesDir, tokens, rawQuery, filters) {
  if (!guidesDir || !existsSync(guidesDir)) return []
  const entries = readdirSync(guidesDir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.md') && e.name !== 'README.md' && e.name !== 'TEMPLATE.md')
    .sort((a, b) => a.name.localeCompare(b.name))

  const hits = []
  const phraseLower = String(rawQuery || '').toLowerCase().trim()

  for (const entry of entries) {
    const filePath = join(guidesDir, entry.name)
    const content = readFileSync(filePath, 'utf8')
    const domainMatch = /^-\s+\*\*Domains?:\*\*\s*(.+)$/im.exec(content)
    const courseMatch = /^-\s+\*\*Course links?:\*\*\s*(.+)$/im.exec(content)
    const guideDomains = domainMatch
      ? domainMatch[1].toLowerCase().split(/[,\s`]+/).filter(Boolean)
      : []
    const guideCourses = courseMatch
      ? courseMatch[1].toLowerCase().split(/[,\s`]+/).filter(Boolean)
      : []

    if (filters.domain && guideDomains.length && !guideDomains.includes(filters.domain.toLowerCase())) {
      continue
    }
    if (filters.course && guideCourses.length && !guideCourses.includes(filters.course.toLowerCase())) {
      continue
    }

    const titleMatch = /^#\s+(.+)$/m.exec(content)
    const title = titleMatch ? titleMatch[1].trim() : entry.name
    const lowerAll = content.toLowerCase()

    const headings = []
    for (const hm of content.matchAll(/^#{2,4}\s+(.+)$/gm)) {
      headings.push(hm[1].trim())
    }

    let score = 0
    if (tokens.length === 0) {
      score = 10
    } else {
      if (phraseLower && lowerAll.includes(phraseLower)) score += 25
      for (const tok of tokens) {
        if (title.toLowerCase().includes(tok)) score += 15
        if (headings.some((h) => h.toLowerCase().includes(tok))) score += 10
        if (lowerAll.includes(tok)) score += 5
      }
    }

    if (score > 0) {
      const matchingSections = tokens.length
        ? headings.filter((h) => tokens.some((tok) => h.toLowerCase().includes(tok))).slice(0, 6)
        : headings.slice(0, 4)

      hits.push({
        id: entry.name.replace(/\.md$/, ''),
        file: `library/guides/${entry.name}`,
        title,
        domains: guideDomains,
        courseLinks: guideCourses,
        score,
        matchingSections
      })
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
}

function searchCachedToc (derivedDir, resourceId, tokens, phraseLower) {
  const tocPath = join(derivedDir, 'toc', `${resourceId}.json`)
  if (!existsSync(tocPath)) return []
  let toc
  try {
    toc = JSON.parse(readFileSync(tocPath, 'utf8'))
  } catch {
    return []
  }
  const entries = toc?.entries
  if (!Array.isArray(entries) || entries.length === 0) return []

  const matches = []
  for (const item of entries) {
    const titleLower = (item.title || '').toLowerCase()
    const anchorLower = (item.anchor || '').toLowerCase()
    let mScore = 0
    if (phraseLower && (titleLower.includes(phraseLower) || anchorLower.includes(phraseLower))) {
      mScore += 20
    }
    for (const tok of tokens) {
      if (titleLower.includes(tok) || anchorLower.includes(tok)) mScore += 8
    }
    if (mScore > 0) {
      matches.push({
        score: mScore,
        kind: item.kind,
        ...(item.env ? { env: item.env } : {}),
        title: item.title,
        file: item.file,
        ...(item.line !== undefined ? { line: item.line } : {}),
        ...(item.page !== undefined && item.page !== null ? { page: item.page } : {}),
        ...(item.cell !== undefined ? { cell: item.cell } : {})
      })
    }
  }

  return matches
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ score: _, ...rest }) => rest)
}

function deepGrepResource (resource, tokens, phraseLower, maxSnippets = 3) {
  const snippets = []
  const paths = resource.localPaths?.length ? resource.localPaths : (resource.paths || [])

  for (const relStart of paths) {
    if (snippets.length >= maxSnippets) break
    let absStart
    try {
      absStart = safeResolveInside(resource.zoneDir, relStart)
    } catch {
      continue
    }
    if (!existsSync(absStart)) continue

    const walk = (absPath, relPath) => {
      if (snippets.length >= maxSnippets) return
      const st = lstatSync(absPath)
      if (st.isSymbolicLink()) return
      const norm = relPath.replace(/\\/g, '/')
      if (norm === 'PROVENANCE.txt' || norm.endsWith('/PROVENANCE.txt')) return
      if (norm.startsWith('derived/') || norm.includes('/derived/')) return
      if (basename(norm).startsWith('.')) return

      if (st.isFile()) {
        if (!DEEP_GREP_EXTENSIONS.has(extname(norm).toLowerCase())) return
        let lines
        try {
          lines = readFileSync(absPath, 'utf8').split(/\r?\n/)
        } catch {
          return
        }
        for (let i = 0; i < lines.length; i++) {
          const low = lines[i].toLowerCase()
          const hit = phraseLower
            ? low.includes(phraseLower)
            : tokens.every((tok) => low.includes(tok))
          if (hit) {
            snippets.push({
              file: norm,
              line: i + 1,
              excerpt: lines[i].trim().slice(0, 200)
            })
            if (snippets.length >= maxSnippets) return
          }
        }
        return
      }

      if (st.isDirectory()) {
        const entries = readdirSync(absPath, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))
        for (const entry of entries) {
          if (snippets.length >= maxSnippets) return
          if (entry.isSymbolicLink() || entry.name.startsWith('.')) continue
          walk(join(absPath, entry.name), `${norm}/${entry.name}`)
        }
      }
    }

    walk(absStart, relStart)
  }

  return snippets
}

export function queryLibrary (options = {}) {
  const argv = options.argv ?? []
  const parsed = parseCliArgs(argv)

  const query = options.query ?? parsed.query
  const domain = options.domain ?? parsed.domain
  const course = options.course ?? parsed.course
  const level = options.level ?? parsed.level
  const access = options.access ?? parsed.access
  const topic = options.topic ?? parsed.topic
  const ids = options.ids ?? parsed.ids
  const guidesOnly = options.guidesOnly ?? parsed.guidesOnly
  const noToc = options.noToc ?? parsed.noToc
  const deep = options.deep ?? parsed.deep
  const limit = options.limit ?? parsed.limit

  if (domain && !DOMAIN_SET.has(domain)) {
    throw new Error(`Invalid --domain "${domain}". Valid domains: ${DOMAINS.join(', ')}`)
  }
  if (level && !LEVEL_SET.has(level)) {
    throw new Error(`Invalid --level "${level}". Valid levels: ${LEVELS.join(', ')}`)
  }
  if (access && !ACCESS_SET.has(access)) {
    throw new Error(`Invalid --access "${access}". Valid access modes: ${ACCESS_MODES.join(', ')}`)
  }

  const { vault, resources } = loadRegistry({
    vault: options.vault,
    argv,
    env: options.env,
    repoRoot: options.repoRoot,
    vaultDir: options.vaultDir,
    catalogResources: options.catalogResources
  })

  const guidesDir = options.guidesDir ?? join(vault.repoRoot, 'library', 'guides')
  const tokens = tokenizeQuery(query)
  const phraseLower = String(query || '').toLowerCase().trim()

  const guideHits = searchGuides(guidesDir, tokens, phraseLower, { domain, course })
  if (guidesOnly) {
    return {
      mode: existsSync(vault.openDir) ? 'local' : 'hosted',
      vault,
      query,
      filters: { domain, course, level, access, topic, ids },
      guideHits,
      hits: [],
      totalCatalogMatches: 0
    }
  }

  const idFilterSet = ids && ids.length ? new Set(ids) : null
  const scored = []

  for (const r of resources) {
    if (idFilterSet && !idFilterSet.has(r.id)) continue

    let domainRank = 0
    if (domain) {
      if (r.domain === domain) {
        domainRank = 10
      } else if ((r.secondaryDomains || []).includes(domain)) {
        domainRank = 4
      } else {
        continue
      }
    }

    if (course && !(r.courseLinks || []).includes(course)) continue
    if (level && r.level !== level) continue
    if (access && r.access !== access) continue
    if (topic && !(r.topics || []).includes(topic)) continue

    const localAvailable = Array.isArray(r.resolvedPaths) && r.resolvedPaths.some((p) => existsSync(p))
    const tocMatches = (!noToc && tokens.length > 0)
      ? searchCachedToc(vault.derivedDir, r.id, tokens, phraseLower)
      : []

    let score = domainRank
    if (tokens.length === 0) {
      score += (localAvailable ? 5 : 1)
    } else {
      const idLower = r.id.toLowerCase()
      const titleLower = (r.title || '').toLowerCase()
      const topicsLower = (r.topics || []).join(' ').toLowerCase()
      const useLower = (r.use || '').toLowerCase()
      const limitsLower = (r.limits || '').toLowerCase()
      const creatorsLower = (r.creators || []).join(' ').toLowerCase()

      let tokenHits = 0
      for (const tok of tokens) {
        let matched = false
        if (idLower.includes(tok)) { score += 20; matched = true }
        if (titleLower.includes(tok)) { score += 16; matched = true }
        if (topicsLower.includes(tok)) { score += 14; matched = true }
        if (useLower.includes(tok)) { score += 10; matched = true }
        if (creatorsLower.includes(tok)) { score += 8; matched = true }
        if (limitsLower.includes(tok)) { score += 4; matched = true }
        if (matched) tokenHits++
      }
      if (phraseLower && (`${titleLower} ${useLower}`).includes(phraseLower)) {
        score += 15
      }
      if (tocMatches.length > 0) {
        score += 12 + tocMatches.length * 2
        tokenHits = Math.max(tokenHits, 1)
      }
      if (tokenHits === 0 && !deep) continue
    }

    let deepSnippets = []
    if (deep && localAvailable && (tokens.length > 0 || phraseLower)) {
      deepSnippets = deepGrepResource(r, tokens, phraseLower, 3)
      if (deepSnippets.length > 0) {
        score += 10 + deepSnippets.length * 3
      } else if (score <= domainRank) {
        continue
      }
    }

    if (score > domainRank || tokens.length === 0) {
      scored.push({
        id: r.id,
        title: r.title,
        domain: r.domain,
        secondaryDomains: r.secondaryDomains || [],
        level: r.level,
        access: r.access,
        redistribution: r.redistribution,
        review: r.review,
        courseLinks: r.courseLinks || [],
        topics: r.topics || [],
        localAvailable,
        zone: r.zone,
        isPrivateOnly: Boolean(r.isPrivateOnly),
        use: r.use,
        limits: r.limits,
        tocMatches,
        deepSnippets,
        score
      })
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    if (a.localAvailable !== b.localAvailable) return a.localAvailable ? -1 : 1
    return a.id.localeCompare(b.id)
  })

  const totalCatalogMatches = scored.length
  const hits = scored.slice(0, limit)
  const mode = existsSync(vault.openDir) || existsSync(vault.restrictedDir) ? 'local' : 'hosted'

  return {
    mode,
    vault,
    query,
    filters: { domain, course, level, access, topic, ids },
    guideHits,
    hits,
    totalCatalogMatches
  }
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))
if (isCli) {
  const argv = process.argv.slice(2)
  const parsed = parseCliArgs(argv)
  try {
    const res = queryLibrary({ argv })
    if (parsed.json) {
      console.log(JSON.stringify(res, null, 2))
    } else {
      console.log(`Library query [${res.mode} mode] "${res.query || '(all)'}" (matches: ${res.totalCatalogMatches} catalog, ${res.guideHits.length} guides)`)
      if (res.guideHits.length) {
        console.log('\nGuides:')
        for (const g of res.guideHits) {
          const secs = g.matchingSections.length ? ` | sections: ${g.matchingSections.join('; ')}` : ''
          console.log(`  - ${g.file} (${g.title})${secs}`)
        }
      }
      if (res.hits.length) {
        console.log('\nCatalog resources:')
        for (const h of res.hits) {
          const status = h.localAvailable ? `local:${h.zone}` : 'metadata-only'
          console.log(`  - ${h.id} [${h.domain} | ${h.level} | ${h.access}/${h.redistribution} | ${status}] — ${h.title}`)
          if (h.tocMatches.length) {
            for (const tm of h.tocMatches.slice(0, 3)) {
              const loc = tm.page ? `p.${tm.page}` : tm.line ? `L${tm.line}` : tm.cell !== undefined ? `cell ${tm.cell}` : ''
              console.log(`      TOC: "${tm.title}" (${tm.file}${loc ? `:${loc}` : ''})`)
            }
          }
          if (h.deepSnippets.length) {
            for (const ds of h.deepSnippets) {
              console.log(`      grep: ${ds.file}:${ds.line}: ${ds.excerpt}`)
            }
          }
        }
      } else {
        console.log('\nNo matching catalog entries.')
      }
    }
  } catch (err) {
    console.error(`ERROR: ${err.message}`)
    process.exit(1)
  }
}
