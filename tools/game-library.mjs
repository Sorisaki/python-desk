// Splits, indexes, deals from and checks the Python Desk game reference library.
//
//   node tools/game-library.mjs index                rebuild index.tsv and the README's section list after editing a file
//   node tools/game-library.mjs split <export.md> --force
//                                                    one-time import from a Markdown export; overwrites the section files
//   node tools/game-library.mjs search <words>       entries that hold all the words, with link and licence; works in any shell
//   node tools/game-library.mjs combine [--seed N] [--n 2|3] [--kind K] [--field F] [--cards a,b,c]
//                                                    deal a set of distant idea cards to combine, with one twist;
//                                                    --cards deals a logged set again (a seed repeats only while cards and log are unchanged)
//   node tools/game-library.mjs fetch [--id ID] [--force]
//                                                    download the public-domain texts in local-sources.tsv to sources/ (not committed)
//   node tools/game-library.mjs check                verify files, links, licences, cards, use log and index (run in CI)
//
// The files in research/game-library/ are the master copy: edit them directly. The owner's
// Claude Doc they were first imported from is now a reading copy and may lag behind.
// `split` was the import step; it refuses to run without --force, because it would
// overwrite edits made here. Hand-made files (cards, logs, drafts) are never touched by it.
// Zero external dependencies.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const DIR = join(ROOT, 'research', 'game-library')
const INDEX = join(DIR, 'index.tsv')
const CARDS = join(DIR, 'idea-cards.tsv')
const USE_LOG = join(DIR, 'use-log.tsv')
const LOCAL = join(DIR, 'local-sources.tsv')
const SOURCES = join(DIR, 'sources')

// Section heading prefix -> file and the short name the role table uses.
const SECTIONS = [
  ['Combining the pieces', 'combining.md'],
  ['Physics and maths', 'physics-maths.md'],
  ['Visual design', 'visual-design.md'],
  ['Gameplay', 'gameplay.md'],
  ['Tools, machines', 'tools-architecture.md', 'Tools and architecture'],
  ['Furniture and interiors', 'furniture-interiors.md'],
  ['Niche art', 'niche-art.md'],
  ['Sacred sites', 'sacred-sites.md'],
  ['Bestiaries', 'bestiaries.md'],
  ['Science fiction', 'science-fiction.md'],
  ['Non-English', 'non-english.md'],
  ['World traditions', 'world-traditions.md'],
  ['Biomes', 'biomes-phenomena.md', 'Biomes and phenomena'],
  ['Music, sound', 'music-sound.md', 'Music and sound'],
  ['Music theory', 'music-theory.md'],
  ['Image banks', 'image-banks.md'],
  ['Open questions', 'open-questions.md'],
].map(([prefix, file, short]) => ({ prefix, file, short: short ?? prefix }))
const README_SECTIONS = ['How to use this library', 'Start here by role']
const GENERATED = ['README.md', 'index.tsv', ...SECTIONS.map((s) => s.file)]
const CARD_KINDS = new Set(['mechanic', 'principle', 'physics', 'visual', 'sound', 'story', 'creature', 'place', 'object'])

const TWISTS = [
  'Do it the other way round: the player is the thing being measured.',
  'Make the mistake the mechanic.',
  'Let one card give the rules and the other only the look, then swap them.',
  'Keep only what would survive if every piece of art were removed.',
  'Make it work at a scale a thousand times larger or smaller.',
  'Swap a sense: hear what was seen, or see what was heard.',
  'Remove the goal. What would players do with it anyway?',
  'Count it: how big is the space of possible states, and can the player walk it?',
  'Use the makers\' own logic: how did the people who made this use it?',
  'Split it into parts that move separately.',
  'Give it to two players, two hands or two timelines that must interlock.',
  'Make it visible only while moving.',
  'Build it from a single material and a single rule.',
  'Turn the harm into the benefit.',
  'Run it backwards in time, and keep the physics exact.',
]

const REUSE = /^(PD|Public domain|CC0|CC BY(?!-N)(-SA)?\b|MIT|SIL Open Font|Open source|No copyright|Free to use|Unlicense|Royalty-free|Per (item|sound): (PD|CC0)|Map images PD|Open-access items CC0|Original PD|Text PD|Book PD|Translation PD|PD )/i
const NC = /CC BY-NC/i
const CHECK = /^(Check|Varies|Mostly|Per )/i
const PERSONAL = /(^|\s)@[A-Z][a-z]+|\bI (read|found|checked|opened|think)\b/

const generatedNote = (extra = '') =>
  `> This file is the master copy.${extra} Edit it directly in a pull request, then run \`node tools/game-library.mjs index\` and \`check\`. See [MAINTAINING.md](MAINTAINING.md).`
const licenceLine =
  'Licence tags: **PD**, **CC0**, **CC BY** and **CC BY-SA** items can go into the game, with credit where the tag asks, and **CC BY-NC** only while the game is non-commercial. Everything else, including **Study**, **Free to read** and **Paid**, is for ideas only. Full rules: [How to use this library](README.md#how-to-use-this-library).'

const die = (msg) => { console.error(msg); process.exit(1) }
const cells = (line) => line.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim())
const plain = (s) => s
  .replace(/\[([^\]]*)\]\(<[^>]*>\)/g, '$1')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/(?<!\\)[*_`]/g, '').replace(/\\([*_|`])/g, '$1')
  .replace(/\s+/g, ' ').trim()
const firstUrl = (s) => { const m = s.match(/\]\(<(https?:[^>]+)>\)|\]\((https?:\/\/[^)\s]+)\)/); return m ? (m[1] || m[2]) : '' }
const reuseClass = (licence) => {
  const l = licence.trim()
  if (!l || /^(Study|Free to read|Free to watch|Free sample|Paid|All rights|©)/i.test(l)) return 'study'
  if (/\bND\b|read only/i.test(l)) return 'study'
  if (CHECK.test(l)) return 'check'
  if (REUSE.test(l)) return /\bStudy\b/.test(l) ? 'study' : /check|paid|NC/i.test(l) ? 'check' : 'yes'
  if (NC.test(l)) return 'nc'
  return 'study'
}
const readTsv = (path) => {
  if (!existsSync(path)) return []
  const [head, ...lines] = readFileSync(path, 'utf8').replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim())
  const keys = head.split('\t')
  return lines.map((l, i) => Object.fromEntries([['_line', i + 2], ...l.split('\t').map((v, j) => [keys[j], v.trim()])]))
}
const option = (name, args) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1] }

// Parse a section file's entry tables into index rows.
function entries(file, text) {
  const out = []
  let group = '', head = null
  for (const line of text.split('\n')) {
    const bold = line.match(/^\*\*(.+?)\*\*\s*$/)
    if (bold) { group = bold[1].replace(/[.:]$/, ''); head = null; continue }
    if (!line.startsWith('|')) { head = null; continue }
    if (/^\|\s*---/.test(line)) continue
    const row = cells(line)
    if (!head) { head = row; continue }
    const col = (re) => { const i = head.findIndex((h) => re.test(h)); return i < 0 ? '' : row[i] ?? '' }
    const licence = plain(col(/^Licence/i))
    out.push({
      file, group, title: plain(row[0]), url: firstUrl(line), licence: licence || 'Study (no licence column)',
      reuse: reuseClass(licence), when: plain(col(/^(Now or later|Fits)$/i)), use: plain(col(/^Use for$/i)),
      note: plain(row[1] ?? '').slice(0, 200), text: row.map(plain).join(' · '),
    })
  }
  return out
}

const tsv = (rows) =>
  ['file\tgroup\ttitle\turl\tlicence\treuse\twhen\tuse\tnote', ...rows.map((r) =>
    [r.file, r.group, r.title, r.url, r.licence, r.reuse, r.when, r.use, r.note].map((v) => String(v).replace(/[\t\n]/g, ' ')).join('\t'))].join('\n') + '\n'

const entryFiles = () => SECTIONS.filter((s) => !['open-questions.md', 'combining.md'].includes(s.file)).map((s) => s.file)
function buildIndex() {
  const rows = []
  for (const f of entryFiles()) {
    const p = join(DIR, f)
    if (!existsSync(p)) die(`Missing ${p}`)
    rows.push(...entries(f, readFileSync(p, 'utf8')))
  }
  return rows
}

function split(exportPath) {
  if (!exportPath) die('Usage: node tools/game-library.mjs split <export.md> --force')
  if (!process.argv.includes('--force') && existsSync(join(DIR, 'README.md'))) die('The repo files are the master copy, and split would overwrite them. Edit the section files instead, or pass --force for a deliberate re-import.')
  let src = readFileSync(exportPath, 'utf8').replace(/\r\n/g, '\n')
  src = src.replace(/^[A-Z][a-z]{2} \d{1,2}, \d{4} · @\S+\n/m, '')
  const personal = src.match(PERSONAL)
  if (personal) die(`Remove personal or first-person notes from the export first: "${personal[0].trim()}"`)
  const parts = src.split(/^## /m)
  const title = parts.shift().split('\n')[0].replace(/^# /, '')
  const byHeading = new Map(parts.map((p) => { const nl = p.indexOf('\n'); return [p.slice(0, nl).trim(), p.slice(nl + 1).trim()] }))
  for (const h of README_SECTIONS) if (!byHeading.has(h)) die(`Export has no "## ${h}" section`)
  const fileFor = new Map()
  for (const h of byHeading.keys()) {
    if (README_SECTIONS.includes(h)) continue
    const s = SECTIONS.find((x) => h.startsWith(x.prefix))
    if (!s) die(`No file for section "${h}": add it to SECTIONS in tools/game-library.mjs`)
    fileFor.set(h, s)
  }
  mkdirSync(DIR, { recursive: true })
  for (const f of GENERATED) rmSync(join(DIR, f), { force: true })
  const relink = (body) => body
    .replace(/\]\(agent-tools\.md\)/g, '](../agent-tools.md)')
    .replace(/`research\/agent-tools\.md` in the repo/g, '[`research/agent-tools.md`](../agent-tools.md)')
    .replace(/`research\/game-library\/use-log\.tsv`/g, '[`use-log.tsv`](use-log.tsv)')
    .replace(/(?<![*\w])\*([^*\n]+?)\*(?![*\w])/g, (m, name) => {
      // An italic section name becomes a link to that section's file.
      const h = [...fileFor.keys()].find((k) => k === name) ?? [...fileFor.keys()].find((k) => fileFor.get(k).short === name || k.startsWith(name + ':'))
      return h ? `[${name}](${fileFor.get(h).file})` : m
    })
  const sizes = []
  for (const [h, s] of fileFor) {
    const body = relink(byHeading.get(h))
    const lead = s.file === 'open-questions.md' ? 'For maintainers: what is still thin and what to add next.'
      : s.file === 'combining.md' ? 'Read this before you design anything. Deal cards from [idea-cards.tsv](idea-cards.tsv) with `node tools/game-library.mjs combine`, and log what you used in [use-log.tsv](use-log.tsv).'
        : licenceLine
    const text = `# ${h}\n\nPart of the [${title}](README.md). ${lead}\n\n${generatedNote()}\n\n${body}\n`
    writeFileSync(join(DIR, s.file), text)
    sizes.push({ h, s, kb: Math.max(1, Math.round(Buffer.byteLength(text) / 1024)), n: entryFiles().includes(s.file) ? entries(s.file, text).length : 0 })
  }
  // README: how to use, role table with linked sections, how to search and deal, a section list with sizes.
  const link = (s) => `[${s.short}](${s.file})`
  let roles = byHeading.get('Start here by role').split('\n').map((line) => {
    if (!line.startsWith('|') || /^\|\s*(---|Role)/.test(line)) return line
    const c = cells(line)
    c[2] = c[2].split('; ').map((item) => {
      const s = SECTIONS.find((x) => item.startsWith(x.short))
      return s ? item.replace(s.short, link(s)) : item
    }).join('; ')
    return `| ${c.join(' | ')} |`
  }).join('\n')
  roles = relink(roles.replace(/\*\*Sections, in order:\*\*[^\n]*/, ''))
    .replace(/reads “How to use this library” above/, 'reads [How to use this library](#how-to-use-this-library) above')
  const list = sectionList()
  const readme = `# ${title}\n\n${generatedNote(' Section files live beside this one; read only the ones your role lists.')}\n\n` +
    `## How to use this library\n\n${relink(byHeading.get('How to use this library'))}\n\n` +
    `## Start here by role\n\n${roles.trim()}\n\n` +
    `**Starting something new.** Deal a set of distant idea cards with \`node tools/game-library.mjs combine\` and follow [Combining the pieces](combining.md). The cards are in [idea-cards.tsv](idea-cards.tsv) and what has been used is in [use-log.tsv](use-log.tsv). To add entries or cards, follow [MAINTAINING.md](MAINTAINING.md).\n\n` +
    `**Finding one thing.** Every entry is a row of [index.tsv](index.tsv): file, group, title, link, licence, a \`reuse\` class (\`yes\`, \`nc\` for non-commercial, \`check\` per item, \`study\`), Now or later and Use for where the section gives them, and the start of the entry's description. Search it before opening a section, for example \`grep -i yokai research/game-library/index.tsv\` or \`awk -F'\\t' '$6=="yes"' research/game-library/index.tsv\` for everything that can go into the game.\n\n` +
    `**Reading offline.** \`node tools/game-library.mjs fetch\` downloads the public-domain texts listed in [local-sources.tsv](local-sources.tsv) to \`research/game-library/sources/\`, which is not committed. Read those copies instead of fetching the same pages again.\n\n` +
    `## Sections\n\n${list}\n`
  writeFileSync(join(DIR, 'README.md'), readme)
  writeFileSync(INDEX, tsv(buildIndex()))
  console.log(`Wrote README.md, ${sizes.length} section files and index.tsv (${buildIndex().length} entries) in research/game-library.`)
}

// Seeded pseudo-random numbers (mulberry32), so a dealt set can be repeated from its seed.
function rng(seed) {
  let a = seed >>> 0
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

function combine(args) {
  const seed = Number(option('--seed', args) ?? Math.floor(Math.random() * 1e6))
  const n = Number(option('--n', args) ?? 3)
  if (!Number.isInteger(seed)) die('--seed must be a whole number')
  if (n !== 2 && n !== 3) die('--n must be 2 or 3')
  const kind = option('--kind', args), field = option('--field', args)
  const cards = readTsv(CARDS)
  const uses = new Map()
  for (const row of readTsv(USE_LOG)) for (const id of (row.cards || '').split(',').map((x) => x.trim()).filter(Boolean)) uses.set(id, (uses.get(id) ?? 0) + 1)
  const urlOf = new Map(buildIndex().map((r) => [r.title, r]))
  const rand = rng(seed)
  const weight = (c) => (Number(c.rarity) ** 2) / (1 + (uses.get(c.id) ?? 0))
  const pick = (pool) => {
    const total = pool.reduce((t, c) => t + weight(c), 0)
    let x = rand() * total
    for (const c of pool) { x -= weight(c); if (x <= 0) return c }
    return pool[pool.length - 1]
  }
  const hand = []
  const chosen = option('--cards', args)
  if (chosen) {
    for (const id of chosen.split(',').map((x) => x.trim())) {
      const c = cards.find((x) => x.id === id)
      if (!c) die(`No card "${id}" in idea-cards.tsv`)
      hand.push(c)
    }
  }
  const distant = (c) => hand.every((h) => h.kind !== c.kind && h.field !== c.field && h.culture !== c.culture)
  // First card: of the asked kind and field if given, and rare (rarity 3) where there is one.
  const asked = cards.filter((c) => (!kind || c.kind === kind) && (!field || c.field === field))
  if (!asked.length) die(`No card has ${[kind && `kind "${kind}"`, field && `field "${field}"`].filter(Boolean).join(' and ')}. Fields: ${[...new Set(cards.map((c) => c.field))].sort().join(', ')}`)
  const rare = asked.filter((c) => c.rarity === '3')
  if (!hand.length) hand.push(pick(rare.length ? rare : asked))
  while (!chosen && hand.length < n) {
    const pool = cards.filter(distant)
    if (!pool.length) break
    hand.push(pick(pool))
  }
  const twist = TWISTS[Math.floor(rand() * TWISTS.length)]
  console.log(`Seed ${seed}. Combine these ${hand.length} cards until a rule, mechanic or principle appears that none has alone and that serves the world it lands in:\n`)
  for (const c of hand) {
    const e = urlOf.get(c.entry)
    console.log(`- ${c.id} (${c.kind}, ${c.field}, ${c.culture}): ${c.hook}\n  ${e ? `${e.url} · ${e.file} · licence: ${e.licence}` : c.entry}`)
  }
  console.log(`\nTwist: ${twist}\n`)
  console.log('Write five ideas and drop the first three. Keep the physics true.')
  console.log('Keep an idea only if it passes all three checks, otherwise change it or cut it:')
  console.log('- World: it fits the ecology and logic of where it lands; it has a job there.')
  console.log('- Play: it makes play clearer, richer or more meaningful, and the player can learn it.')
  console.log('- Look and sound: it belongs with what surrounds it.')
  console.log('Explain in one sentence why the combination works, then log it:')
  console.log(`${new Date().toISOString().slice(0, 10)}\t${seed}\t${hand.map((c) => c.id).join(',')}\t<agent>\t<what came of it>\t<kept or dropped>\t<pull request or file>`)
}

function search(words) {
  if (!words.length) die('Usage: node tools/game-library.mjs search <words>')
  const want = words.map((w) => w.toLowerCase())
  const hits = buildIndex().filter((r) => { const all = Object.values(r).join(' ').toLowerCase(); return want.every((w) => all.includes(w)) })
  for (const r of hits) console.log(`- ${r.title} [${r.reuse}: ${r.licence}] ${r.file}\n  ${r.text.slice(0, 600)}\n  ${r.url}`)
  console.log(`${hits.length} entries. Reuse only "yes", or "check" after checking.`)
}

async function fetchSources(args) {
  const only = option('--id', args), force = args.includes('--force')
  mkdirSync(SOURCES, { recursive: true })
  const manifestPath = join(SOURCES, 'MANIFEST.tsv')
  const manifest = new Map(readTsv(manifestPath).map((r) => [r.id, r]))
  for (const s of readTsv(LOCAL)) {
    if (only && s.id !== only) continue
    const out = join(SOURCES, `${s.id}.txt`)
    if (existsSync(out) && !force) { console.log(`${s.id}: already here`); continue }
    process.stdout.write(`${s.id}: ${s.url} ... `)
    try {
      const res = await fetch(s.url, { redirect: 'follow', headers: { 'user-agent': 'python-desk-game-library' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const buf = Buffer.from(await res.arrayBuffer())
      writeFileSync(out, buf)
      manifest.set(s.id, { id: s.id, url: s.url, bytes: String(buf.length), sha256: createHash('sha256').update(buf).digest('hex'), fetched: new Date().toISOString().slice(0, 10) })
      console.log(`${Math.round(buf.length / 1024)} KB`)
    } catch (e) { console.log(`failed (${e.cause?.code ?? e.message})`) }
  }
  writeFileSync(manifestPath, ['id\turl\tbytes\tsha256\tfetched', ...[...manifest.values()].map((r) => [r.id, r.url, r.bytes, r.sha256, r.fetched].join('\t'))].join('\n') + '\n')
}

// Rewrite the README's "## Sections" list from the section files' headings, sizes and entry counts.
function sectionList() {
  return SECTIONS.filter((s) => existsSync(join(DIR, s.file))).map((s) => {
    const text = readFileSync(join(DIR, s.file), 'utf8')
    const h = text.match(/^# (.+)$/m)?.[1] ?? s.prefix
    const kb = Math.max(1, Math.round(Buffer.byteLength(text) / 1024))
    const n = entryFiles().includes(s.file) ? entries(s.file, text).length : 0
    return `- [${h}](${s.file}): ${n ? `${n} entries, ` : ''}${kb} KB`
  }).join('\n')
}
function refreshSectionList() {
  const p = join(DIR, 'README.md')
  const text = readFileSync(p, 'utf8')
  const at = text.indexOf('## Sections\n')
  if (at < 0) die('README.md has no "## Sections" heading')
  writeFileSync(p, text.slice(0, at) + `## Sections\n\n${sectionList()}\n`)
}

function check() {
  const problems = []
  const rows = buildIndex()
  if (!existsSync(INDEX) || readFileSync(INDEX, 'utf8') !== tsv(rows)) problems.push('index.tsv is out of date: run `node tools/game-library.mjs index`.')
  const readme = readFileSync(join(DIR, 'README.md'), 'utf8')
  if (!readme.endsWith(`## Sections\n\n${sectionList()}\n`)) problems.push('The README section list is out of date: run `node tools/game-library.mjs index`.')
  for (const r of rows) {
    if (!r.url) problems.push(`${r.file}: "${r.title}" has no link.`)
    if (!r.title) problems.push(`${r.file}: a row has no title.`)
  }
  for (const f of readdirSync(DIR).filter((f) => f.endsWith('.md'))) {
    const text = readFileSync(join(DIR, f), 'utf8')
    for (const m of text.matchAll(/\]\(((?!https?:|#|<)[^)\s#]+)(#[^)]*)?\)/g)) {
      if (!existsSync(resolve(DIR, m[1]))) problems.push(`${f}: broken local link ${m[1]}.`)
    }
    if (PERSONAL.test(text)) problems.push(`${f}: personal or first-person note.`)
  }
  const titles = new Set(rows.map((r) => r.title))
  const cards = readTsv(CARDS), ids = new Set()
  for (const c of cards) {
    const at = `idea-cards.tsv line ${c._line}`
    if (!c.id || ids.has(c.id)) problems.push(`${at}: missing or repeated id "${c.id}".`)
    ids.add(c.id)
    if (!CARD_KINDS.has(c.kind)) problems.push(`${at}: kind "${c.kind}" is not one of ${[...CARD_KINDS].join(', ')}.`)
    if (!['1', '2', '3'].includes(c.rarity)) problems.push(`${at}: rarity must be 1, 2 or 3.`)
    if (!c.hook || !c.field || !c.culture) problems.push(`${at}: hook, field and culture are required.`)
    if (!titles.has(c.entry)) problems.push(`${at}: entry "${c.entry}" is not a title in index.tsv.`)
  }
  if (cards.length < 20) problems.push('idea-cards.tsv has fewer than 20 cards.')
  for (const u of readTsv(USE_LOG)) for (const id of (u.cards || '').split(',').map((x) => x.trim()).filter(Boolean)) {
    if (!ids.has(id)) problems.push(`use-log.tsv line ${u._line}: unknown card "${id}".`)
  }
  for (const s of readTsv(LOCAL)) {
    if (!/^https:\/\//.test(s.url || '')) problems.push(`local-sources.tsv line ${s._line}: url must be https.`)
    if (!titles.has(s.entry)) problems.push(`local-sources.tsv line ${s._line}: entry "${s.entry}" is not a title in index.tsv.`)
  }
  const seen = new Map()
  for (const r of rows) if (r.url) seen.set(r.url, [...(seen.get(r.url) ?? []), `${r.file} (${r.title})`])
  for (const [url, where] of [...seen].filter(([, v]) => v.length > 1)) console.log(`Note: ${url} appears ${where.length} times: ${where.join('; ')}`)
  if (problems.length) die(problems.join('\n'))
  const by = rows.reduce((a, r) => ((a[r.reuse] = (a[r.reuse] ?? 0) + 1), a), {})
  console.log(`Game library OK: ${rows.length} entries in ${entryFiles().length} files (reuse ${by.yes ?? 0}, nc ${by.nc ?? 0}, check ${by.check ?? 0}, study ${by.study ?? 0}); ${cards.length} idea cards.`)
}

const [cmd, ...rest] = process.argv.slice(2)
if (cmd === 'split') split(rest[0])
else if (cmd === 'index') { writeFileSync(INDEX, tsv(buildIndex())); refreshSectionList(); console.log('Wrote research/game-library/index.tsv and the README section list.') }
else if (cmd === 'combine') combine(rest)
else if (cmd === 'search') search(rest)
else if (cmd === 'fetch') await fetchSources(rest)
else if (cmd === 'check') check()
else die('Usage: node tools/game-library.mjs split <export.md> | index | search <words> | combine [--seed N] [--n 2|3] [--kind K] [--field F] [--cards a,b,c] | fetch [--id ID] [--force] | check')
