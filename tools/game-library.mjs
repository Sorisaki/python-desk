// Searches, extends, deals from and checks the Python Desk game reference library.
//
//   node tools/game-library.mjs search <words>       entries that hold all the words, with link and licence; works in any shell
//   node tools/game-library.mjs add <note.txt> [--dry-run] [--offline]
//                                                    slot new finds into the right tables, with cards and new groups or sections;
//                                                    the note's format is in research/game-library/MAINTAINING.md
//   node tools/game-library.mjs combine [--seed N] [--n 2|3] [--kind K] [--field F] [--cards a,b,c]
//                                                    deal a set of distant idea cards to combine, with one twist,
//                                                    and for a place a mood, a situation and a last move (--avoid a,b: what the game's places already use);
//                                                    --cards deals a logged set again (a seed repeats only while cards and log are unchanged)
//   node tools/game-library.mjs craft [name] [--place P] [--for first|make|look] [--game DIR]
//                                                    a craft's card as the start of a brief: its questions, where to look, what to show,
//                                                    and with --game DIR its ledger state, KNOWLEDGE.md notes and BOARD.md lines;
//                                                    without a name, all crafts by department
//   node tools/game-library.mjs owed <ledger.tsv> [--place P]
//                                                    which crafts a game's places still owe, or nobody has looked at (its CRAFTS.tsv)
//   node tools/game-library.mjs index                rebuild index.tsv and the README's section list after editing a file by hand
//   node tools/game-library.mjs links                ask every linked page whether it is still there (about a minute)
//   node tools/game-library.mjs fetch [--id ID] [--force]
//                                                    download the public-domain texts in local-sources.tsv to sources/ (not committed)
//   node tools/game-library.mjs check                verify files, links, licences, cards, logs and index (run in CI)
//
// The files in research/game-library/ are the master copy. Zero external dependencies.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const DIR = process.env.GAME_LIBRARY_DIR ? resolve(process.env.GAME_LIBRARY_DIR) : join(ROOT, 'research', 'game-library') // the tests point it at a copy
const INDEX = join(DIR, 'index.tsv')
const CARDS = join(DIR, 'idea-cards.tsv')
const USE_LOG = join(DIR, 'use-log.tsv')
const FINDS = join(DIR, 'finds.tsv')
const LOCAL = join(DIR, 'local-sources.tsv')
const CRAFTS = join(DIR, 'crafts.tsv')
const SOURCES = join(DIR, 'sources')

// The order of the README's list. A section file that is not named here is found by itself and comes before the open questions.
const FIRST = ['combining.md', 'physics-maths.md', 'visual-design.md', 'gameplay.md', 'tools-architecture.md', 'furniture-interiors.md',
  'niche-art.md', 'sacred-sites.md', 'bestiaries.md', 'science-fiction.md', 'non-english.md', 'world-traditions.md', 'biomes-phenomena.md',
  'music-sound.md', 'music-theory.md', 'image-banks.md']
const NOT_ENTRIES = ['README.md', 'MAINTAINING.md', 'combining.md', 'combining-sources.md', 'open-questions.md']
const NEW_SECTION_MIN = 5
const CARD_KINDS = new Set(['mechanic', 'principle', 'physics', 'visual', 'sound', 'story', 'creature', 'place', 'object'])

// What a place can be like, beside its cards. The first word or words are what --avoid takes.
const MOODS = ['frightening', 'eerie', 'funny', 'tender', 'grand', 'furious', 'festive', 'lonely', 'playful', 'solemn', 'dreamlike', 'suspicious', 'hurried', 'greedy', 'proud', 'plain odd']
const SITUATIONS = ['rescue', 'dispute', 'craft', 'ritual', 'chase', 'repair', 'hunt', 'performance', 'crossing', 'bargain', 'contest', 'siege', 'homecoming', 'escape', 'experiment gone wrong', 'something waking up']
const MOVES = ['aim', 'tune', 'build', 'balance', 'steer', 'time', 'arrange', 'release', 'carry', 'choose a route', 'hold still', 'listen', 'weigh', 'predict', 'take apart', 'set in motion']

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

const masterNote =
  '> This file is the master copy. Edit it directly in a pull request, then run `node tools/game-library.mjs index` and `check`. See [MAINTAINING.md](MAINTAINING.md).'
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
  if (!l || /^(Free to read|Free to watch|Free sample|Paid)|\b(Study|ND)\b|read only|all rights|©/i.test(l)) return 'study'
  if (CHECK.test(l)) return 'check'
  if (REUSE.test(l)) return /check|paid|NC|\bvar(y|ies)\b/i.test(l) ? 'check' : 'yes'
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
      note: plain(col(/^(Why|What|Idea|The idea)/i) || (row[1] ?? '')).slice(0, 200), text: row.map(plain).join(' · '),
    })
  }
  return out
}

const tsv = (rows) =>
  ['file\tgroup\ttitle\turl\tlicence\treuse\twhen\tuse\tnote', ...rows.map((r) =>
    [r.file, r.group, r.title, r.url, r.licence, r.reuse, r.when, r.use, r.note].map((v) => String(v).replace(/[\t\n]/g, ' ')).join('\t'))].join('\n') + '\n'

const entryFiles = () => {
  const extra = readdirSync(DIR).filter((f) => f.endsWith('.md') && !FIRST.includes(f) && !NOT_ENTRIES.includes(f)).sort()
  return [...FIRST.filter((f) => !NOT_ENTRIES.includes(f)), ...extra]
}
function buildIndex() {
  const rows = []
  for (const f of entryFiles()) {
    const p = join(DIR, f)
    if (!existsSync(p)) die(`Missing ${p}`)
    rows.push(...entries(f, readFileSync(p, 'utf8')))
  }
  return rows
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
  if (kind && !CARD_KINDS.has(kind)) die(`No kind "${kind}". Kinds: ${[...CARD_KINDS].sort().join(', ')}`)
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
  const avoid = new Set((option('--avoid', args) ?? '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean))
  const draw = (list) => { const left = list.filter((x) => !avoid.has(x.split(':')[0])); const pool = left.length ? left : list; return pool[Math.floor(rand() * pool.length)] }
  console.log(`For a place: mood ${draw(MOODS)}; situation ${draw(SITUATIONS)}; last move ${draw(MOVES)}. Keep them, or swap one and say why.\n`)
  if (!avoid.size) console.log('You gave no --avoid. If the game has places already, deal again without what they use: --avoid "tender,dispute,weigh"\n')
  console.log('Write five ideas in a file, a line each, before you work any of them out, and drop the first three. Keep the physics true.')
  console.log('Keep an idea only if it passes all three checks, otherwise change it or cut it:')
  console.log('- World: it follows from a cause that world already has, and it has a job there.')
  console.log('- Play: it makes play clearer, richer or more meaningful, and the player can learn it.')
  console.log('- Look and sound: it belongs with what surrounds it.')
  console.log('Then try it so that it can fail, play it through on paper, and let a fresh agent check it: "From idea to finished design" in research/game-library/combining.md.')
  console.log('Explain in one sentence why the combination works, then log it:')
  console.log(`${new Date().toISOString().slice(0, 10)}\t${seed}\t${hand.map((c) => c.id).join(',')}\t<agent>\t<what came of it>\t<kept or dropped>\t<pull request or file>`)
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
function jobMap() {
  const jobs = new Map()
  for (const f of readTsv(FINDS)) jobs.set(f.entry, [...(jobs.get(f.entry) ?? []), f.job])
  return jobs
}
// Word-aware match used by craft cards and checks: avoids substring noise (e.g. "weather" hitting "weathering")
// and ranks title/group/job hits ahead of incidental body mentions.
function craftSearch(rows, jobs, query) {
  const words = query.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const res = words.map((w) => new RegExp(`(?:^|[^\\p{L}\\p{N}])${escapeRe(w)}(?:s|es|['’]s)?(?=$|[^\\p{L}\\p{N}])`, 'iu'))
  const scored = []
  for (const r of rows) {
    const head = [r.title, r.group, ...(jobs.get(r.title) ?? [])].join(' ')
    const all = `${head} ${r.use} ${r.note} ${r.text}`
    if (!res.every((re) => re.test(all))) continue
    const score = res.reduce((n, re) => n + (re.test(head) ? 2 : 0) + (re.test(r.title) ? 2 : 0), 0)
    scored.push({ r, score })
  }
  return scored.sort((a, b) => b.score - a.score).map((x) => x.r)
}

function search(words) {
  if (!words.length) die('Usage: node tools/game-library.mjs search <words>')
  const want = words.map((w) => w.toLowerCase())
  const jobs = jobMap()
  const hits = buildIndex().filter((r) => { const all = [...Object.values(r), ...(jobs.get(r.title) ?? [])].join(' ').toLowerCase(); return want.every((w) => all.includes(w)) })
  for (const r of hits) {
    const job = jobs.get(r.title)
    console.log(`- ${r.title} [${r.reuse}: ${r.licence}] ${r.file}\n  ${r.text.slice(0, 600)}\n  ${r.url}${job ? `\n  Found for: ${job.join('; ')}` : ''}`)
  }
  console.log(`${hits.length} entries. Reuse only "yes", or "check" after checking, and take the work itself, not the photographs or text of a page about it.`)
  if (hits.length < 3) console.log('Thin here. Try one broader word. If you then find a good source yourself, add it for the next agent: "Add what you find" in research/game-library/MAINTAINING.md.')
}

// --- crafts: one card per speciality, and a ledger of what each place owes ------------------------------------------

const JOINS = ['first', 'grey', 'look'] // before anything is built; when grey blocks can be walked; when it gets its look and sound
const STATES = ['made', 'thin', 'owed', 'none']
const EVERYWHERE = 'Everywhere'
const DEPT_TAGS = { world: ['all', 'look', 'puzzle'], art: ['all', 'look'], life: ['all', 'look'], sound: ['all', 'sound'], play: ['all', 'puzzle'], learning: ['all', 'physics', 'puzzle'], story: ['all', 'words'], making: ['all', 'speed', 'code'] }
const CRAFT_EXTRA_TAGS = { speed: ['speed', 'look'], physics: ['physics'], 'movement and camera': ['code', 'physics'], 'touch and controls': ['code'], 'comfort and access': ['look', 'sound'] }
const STOPWORDS = new Set(['and', 'of', 'the', 'in', 'for', 'to', 'a', 'mode', 'living', 'ground'])
const parts = (s, by) => (s ?? '').split(by).map((x) => x.trim()).filter(Boolean)
const tokens = (s) => (s ?? '').toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((w) => w.length > 2 && !STOPWORDS.has(w)) ?? []
function craftNamed(name) {
  const all = readTsv(CRAFTS), n = (name ?? '').toLowerCase()
  const hits = all.filter((c) => c.craft === n)
  const near = hits.length ? hits : all.filter((c) => c.craft.includes(n))
  if (near.length !== 1) die(`${near.length ? `"${name}" fits ${near.map((c) => c.craft).join(', ')}` : `No craft is called "${name}"`}. All of them: node tools/game-library.mjs craft`)
  return near[0]
}
function printGameContext(gameArg, c, place) {
  const dir = existsSync(resolve(gameArg)) ? resolve(gameArg) : resolve(ROOT, gameArg)
  if (!existsSync(dir)) die(`No game folder "${gameArg}".`)
  const ledgerPath = join(dir, 'CRAFTS.tsv')
  if (existsSync(ledgerPath)) {
    const rows = readTsv(ledgerPath).filter((r) => r.craft === c.craft && (r.place === EVERYWHERE || (place !== '<place>' && r.place.toLowerCase() === place.toLowerCase())))
    if (rows.length) {
      console.log('\nGame ledger (CRAFTS.tsv):')
      for (const r of rows) console.log(`- ${r.place} [${r.state}]: ${r.note}`)
    }
  }
  const knowledgePath = join(dir, 'KNOWLEDGE.md')
  if (existsSync(knowledgePath)) {
    const text = readFileSync(knowledgePath, 'utf8').replace(/\r\n/g, '\n')
    const want = new Set([...tokens(c.craft), ...tokens(c.department)])
    if (c.craft === 'speed') want.add('unreal')
    if (c.craft === 'ambience' || c.craft === 'mix and space' || c.craft === 'sound effects' || c.craft === 'composition' || c.craft === 'instruments') want.add('sound')
    if (c.craft === 'comfort and access') { want.add('camera'); want.add('controls') }
    const contradictions = []
    let inContra = false
    for (const line of text.split('\n')) {
      if (/^##\s+Contradictions/i.test(line)) { inContra = true; continue }
      if (inContra && /^##\s+/.test(line)) break
      const m = inContra && line.match(/^\d+\.\s+\*\*(.+?)\*\*/)
      if (m) contradictions.push({ what: m[1], settled: false })
      // A line under the point that begins "**Settled" closes it, so an old finding isn't handed on as an open order.
      else if (contradictions.length && /^\s+\*\*Settled\b/.test(line)) contradictions.at(-1).settled = true
    }
    const sections = []
    let cur = null
    for (const line of text.split('\n')) {
      const h = line.match(/^###\s+(.+)$/)
      if (h) { cur = { head: h[1], lines: [] }; sections.push(cur); continue }
      if (/^##\s+/.test(line)) { cur = null; continue }
      if (cur && line.trim() && !/^---+$/.test(line.trim())) cur.lines.push(line)
    }
    const matched = sections.filter((s) => tokens(s.head.replace(/\(.*?\)/g, '')).some((w) => want.has(w)))
    console.log(`\nGame knowledge (${join(gameArg, 'KNOWLEDGE.md').replaceAll('\\', '/')}):`)
    const open = contradictions.filter((c) => !c.settled), settled = contradictions.length - open.length
    if (contradictions.length) console.log(`- Check contradictions first (${open.length} open${settled ? `, ${settled} settled` : ''}): ${open.map((c) => c.what).join('; ') || 'none open'}`)
    if (matched.length) {
      for (const s of matched) {
        console.log(`- ${s.head}`)
        for (const l of s.lines.slice(0, 6)) console.log(`  ${l}`)
      }
    } else console.log('- No craft-specific heading matched; skim Contradictions above before guessing.')
  }
  const boardPath = join(dir, 'BOARD.md')
  if (existsSync(boardPath)) {
    const tags = new Set([...(DEPT_TAGS[c.department] ?? ['all']), ...(CRAFT_EXTRA_TAGS[c.craft] ?? [])])
    const re = new RegExp(`^- \\[[^\\]]*\\b(${[...tags].join('|')})\\b`)
    const lines = readFileSync(boardPath, 'utf8').replace(/\r\n/g, '\n').split('\n').filter((l) => re.test(l))
    if (lines.length) {
      console.log(`\nBoard lines (${[...tags].join('|')}, ${lines.length} in BOARD.md):`)
      console.log(`- Select-String -Path ${join(gameArg, 'BOARD.md').replaceAll('\\', '/')} -Pattern '^- \\[[^\\]]*\\b(${[...tags].join('|')})\\b'`)
    }
  }
}
function craft(args) {
  const all = readTsv(CRAFTS), name = args.slice(0, args.findIndex((a) => a.startsWith('--')) < 0 ? args.length : args.findIndex((a) => a.startsWith('--'))).join(' ')
  if (!name) {
    for (const d of new Set(all.map((c) => c.department))) console.log(`${d}: ${all.filter((c) => c.department === d).map((c) => `${c.craft} (${c.joins})`).join(', ')}`)
    console.log('In brackets, when a craft first speaks: first = before anything is built, grey = when grey blocks can be walked, look = with its look and sound.')
    return
  }
  const c = craftNamed(name), place = option('--place', args) ?? '<place>', step = option('--for', args) ?? 'make', game = option('--game', args)
  const how = {
    first: 'Nothing is built yet. Answer in ten lines at most: what your craft needs from the plan, one bold idea that follows from the causes of the place, one thing to avoid, and what you must see before you can say more.',
    make: 'Do the work of your craft in this place, and leave the other crafts\' work alone. Where theirs stands in your way, say so and offer the smallest change.',
    look: 'You did not make this. Answer each question with a spot or a second and what you saw or heard there; "not seen" is an answer. Then name the three worst faults, worst first, each with its cheapest cure. If your craft has nothing to do here, say so in one line and stop.',
  }[step]
  if (!how) die('--for takes first, make or look.')
  console.log(`You are ${c.craft[0].toUpperCase()}${c.craft.slice(1)} · ${place}   (department: ${c.department})\n\n${how}\n\nAsk:\n${parts(c.asks, ' | ').map((a) => `- ${a}`).join('\n')}\n\nShow: ${c.shows}.\n\nWhere to look (open one or two, not all):`)
  const rows = buildIndex(), jobs = jobMap()
  let found = 0
  for (const l of parts(c.look, ';')) {
    const [kind, what] = [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1)]
    if (kind === 'page') { console.log(`- research/${what}`); found += 3; continue }
    const hits = craftSearch(rows, jobs, what)
    found += hits.length
    console.log(`- search "${what}": ${hits.length} ${hits.length === 1 ? 'entry' : 'entries'}${hits.length ? `, such as ${hits.slice(0, 3).map((r) => `${r.title} <${r.url}>`).join('; ')}` : ''}`)
  }
  if (found < 3) console.log('The library is thin here. Find up to three good sources first, read them, and leave them as a finds.txt note ("Add what you find" in research/game-library/MAINTAINING.md).')
  if (game) printGameContext(game, c, place)
}
function ledgerProblems(rows, all) {
  const out = [], seen = new Set()
  for (const r of rows) {
    const at = `line ${r._line}`, key = `${r.place}\t${r.craft}`
    if (!r.place || !r.craft || !r.state) out.push(`${at}: needs place, craft and state`)
    else if (!all.some((c) => c.craft === r.craft)) out.push(`${at}: no craft is called "${r.craft}"`)
    else if (!STATES.includes(r.state)) out.push(`${at}: state "${r.state}" is not one of ${STATES.join(', ')}`)
    else if (!r.note) out.push(`${at}: say ${r.state === 'none' ? 'why it is left out' : r.state === 'made' ? 'where it can be seen or heard' : 'what is missing'}`)
    if (seen.has(key)) out.push(`${at}: ${r.place} has ${r.craft} twice`)
    seen.add(key)
  }
  return out
}
function owed(args) {
  const [path] = args, all = readTsv(CRAFTS)
  if (!path || !existsSync(path)) die('Usage: node tools/game-library.mjs owed <ledger.tsv> [--place P]. Columns: place, craft, state (made, thin, owed, none), note.')
  const rows = readTsv(path), bad = ledgerProblems(rows, all)
  if (bad.length) die(bad.join('\n'))
  const only = option('--place', args)?.toLowerCase(), shared = new Set(rows.filter((r) => r.place === EVERYWHERE).map((r) => r.craft)) // looked after for the whole game at once
  const places = [...new Set(rows.map((r) => r.place))].filter((p) => !only || p.toLowerCase() === only)
  if (!places.length) die(`The ledger has no place called "${option('--place', args)}".`)
  const missed = new Map(all.map((c) => [c.craft, 0]))
  for (const p of places) {
    const own = new Map(rows.filter((r) => r.place === p).map((r) => [r.craft, r])), at = (st) => [...own.values()].filter((r) => r.state === st)
    const unseen = p === EVERYWHERE ? [] : all.filter((c) => !own.has(c.craft) && !shared.has(c.craft)).map((c) => c.craft)
    for (const n of [...unseen, ...at('thin').map((r) => r.craft), ...at('owed').map((r) => r.craft)]) missed.set(n, missed.get(n) + 1)
    console.log(`${p}: ${at('made').length} made, ${at('thin').length} thin, ${at('owed').length} owed, ${at('none').length} left out on purpose, ${p === EVERYWHERE ? 'the rest is asked place by place' : `${unseen.length} never looked at`}`)
    for (const r of [...at('owed'), ...at('thin')]) console.log(`  ${r.state}  ${r.craft}: ${r.note}`)
    if (unseen.length) console.log(`  ?     ${unseen.join(', ')}`)
  }
  const worst = [...missed].filter(([, n]) => n).sort((a, b) => b[1] - a[1]), most = worst.filter(([, n]) => n === worst[0][1])
  console.log(worst.length ? `Missing or thin in most places (${worst[0][1]} of ${places.length}): ${most.map(([n]) => n).join(', ')}. To start a brief: node tools/game-library.mjs craft <name> --place <place>` : 'Nothing is owed.')
}

// --- add: turn a note into rows, cards, groups and sections ---------------------------------------------------------

const same = (a, b) => a.toLowerCase().replace(/[.:]+$/, '').trim() === b.toLowerCase().replace(/[.:]+$/, '').trim()
const cell = (s) => s.replace(/\\?\|/g, '\\|')
const webAddress = (u) => u.toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/#.*$/, '').replace(/\/+$/, '')
const KEYS = ['section', 'group', 'title', 'url', 'link', 'language', 'why', 'idea', 'use', 'when', 'licence', 'job', 'agent', 'card', 'kind', 'field', 'culture', 'rarity', 'new group', 'section title', 'for', 'roles']

// A note is one or more finds separated by a line of ---. Each line is "key: value"; section, group, job and agent carry over.
function parseNote(path) {
  if (!path || !existsSync(path)) die('Usage: node tools/game-library.mjs add <note.txt> [--dry-run] [--offline]. The format is in research/game-library/MAINTAINING.md.')
  const text = readFileSync(path, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  if (/\u0000|\uFFFD/.test(text)) die('The note is not UTF-8 text. In PowerShell 5.1 save it with Set-Content -Encoding utf8.')
  const finds = []
  let carry = {}
  for (const block of text.split(/^---+\s*$/m)) {
    const find = {}
    for (const line of block.split('\n').filter((l) => l.trim() && !l.startsWith('#'))) {
      const m = line.match(/^([A-Za-z][A-Za-z ]*?)\s*:\s*(.*)$/)
      if (!m) die(`Not "key: value": ${line}`)
      const key = m[1].toLowerCase()
      if (find[key]) die(`"${key}" is given twice in one find: ${line}`)
      find[key] = m[2].replace(/\s+/g, ' ').trim()
    }
    if (!Object.keys(find).length) continue
    if (find.section && find.section !== carry.section) carry = { ...carry, group: undefined }
    for (const k of ['section', 'group', 'job', 'agent']) if (find[k]) carry[k] = find[k]
    finds.push({ ...Object.fromEntries(Object.entries(carry).filter(([, v]) => v)), ...find })
  }
  if (!finds.length) die('The note holds no finds.')
  return finds
}

// Every table of a section: its group, its columns, and the line after its last row.
function tables(text) {
  const out = []
  let group = '', now = null
  text.split('\n').forEach((line, i) => {
    const bold = line.match(/^\*\*(.+?)\*\*\s*$/)
    if (bold) group = bold[1].replace(/[.:]$/, '')
    if (!line.startsWith('|')) { now = null; return }
    if (!now) out.push(now = { group, head: cells(line) })
    now.end = i + 1
  })
  return out
}

// Fit one find to a table's own columns. Throws the list of keys the table still needs.
function row(find, head, where) {
  const place = head.findIndex((h) => /^(Where to (read|see|hear)|Free route)/i.test(h))
  const named = (h) => find[h.toLowerCase()]
  const tongue = find.language && !/^english$/i.test(find.language) ? ` (${find.language})` : ''
  const needs = [], used = new Set()
  let described = false
  const out = head.map((h, i) => {
    const take = (key) => { const v = named(h) ?? find[key]; used.add(named(h) ? h.toLowerCase() : key); if (!v) needs.push(key); return cell(v ?? '') }
    if (i === 0) return place < 0 ? `[${cell(find.title)}${tongue}](${find.url})` : cell(find.title)
    if (i === place) return `[${cell(find.link ?? new URL(find.url).hostname.replace(/^www\./, ''))}${tongue}](${find.url})`
    if (/^Licence/i.test(h)) return take('licence')
    if (/^(Now or later|Fits)$/i.test(h)) return take('when')
    if (/^Use for$/i.test(h)) return take('use')
    if (/^Where it is taught$/i.test(h)) return take(h.toLowerCase())
    if (!described) { described = true; return take('why') }
    if (/idea/i.test(h)) return take('idea')
    return take(h.toLowerCase())
  })
  if (needs.length) throw new Error(`the table in ${where} also needs: ${needs.map((k) => `"${k}:"`).join(', ')}. Its columns are ${head.join(' | ')}`)
  const lost = [...Object.keys(find)].filter((k) => (['idea', 'use', 'when'].includes(k) || !KEYS.includes(k)) && !used.has(k))
  if (lost.length) throw new Error(`the table in ${where} has no column for ${lost.map((k) => `"${k}:"`).join(', ')}. Its columns are ${head.join(' | ')}`)
  if (!head.some((h) => /^Licence/i.test(h)) && find.licence && reuseClass(find.licence) !== 'study') throw new Error(`the table in ${where} has no licence column, so "${find.licence}" would be lost. Choose a group that has one, or start a new group`)
  return `| ${out.join(' | ')} |`
}

async function reachable(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'python-desk-game-library' } })
    await res.body?.cancel()
    return res.status
  } catch (e) { return e.cause?.code ?? e.name }
}

// Every link of the library, 16 at a time. Reports pages that are gone; sites that turn automated readers away are only counted.
async function links() {
  const rows = buildIndex(), todo = [...rows], gone = []
  let refused = 0
  await Promise.all(Array.from({ length: 16 }, async () => {
    for (let r = todo.shift(); r; r = todo.shift()) {
      const status = await reachable(r.url)
      if ([404, 410, 'ENOTFOUND'].includes(status)) gone.push(`${status} ${r.file}: "${r.title}" ${r.url}`)
      else if (typeof status !== 'number' || status >= 400) refused++
    }
  }))
  console.log(`${gone.sort().join('\n')}${gone.length ? '\n' : ''}${rows.length} links: ${gone.length} gone, ${refused} would not answer this tool (often a site that blocks it), the rest answer.`)
}

async function add(args) {
  const finds = parseNote(args.find((a) => !a.startsWith('--')))
  const dry = args.includes('--dry-run'), today = new Date().toISOString().slice(0, 10)
  const files = new Map() // path -> new text; nothing is written until every find fits
  const read = (p) => files.get(p) ?? (existsSync(p) ? readFileSync(p, 'utf8') : null)
  const known = buildIndex(), problems = [], report = []
  const cards = [], log = []
  for (const f of finds) {
    const name = f.title ?? '(no title)'
    const bad = (msg) => problems.push(`${name}: ${msg}.`)
    const missing = ['section', 'title', 'url', 'why', 'licence', 'job', 'agent'].filter((k) => !f[k])
    if (missing.length) { bad(`missing ${missing.map((k) => `"${k}:"`).join(', ')}`); continue }
    if (!URL.canParse(f.url) || !/^https?:$/.test(new URL(f.url).protocol) || /[\s()|<>]/.test(f.url)) { bad(`"${f.url}" is not a plain web address (write brackets as %28 and %29)`); continue }
    if (/\t/.test(Object.values(f).join(''))) { bad('tabs are not allowed'); continue }
    if (/\]\(|[`<>]/.test([f.title, f.why, f.idea, f.link].join(' '))) { bad('write plain words, without links, code marks or angle brackets'); continue }
    if (f.why.length < 40 || f.why.length > 320) { bad(`"why" has ${f.why.length} characters; say what it holds and what it is good for in 40 to 320`); continue }
    if (PERSONAL.test(Object.values(f).join(' '))) { bad('leave out names of people working here and first-person notes'); continue }
    if (/[[\]]/.test(f.title + (f.link ?? ''))) { bad('leave square brackets out of the title and link'); continue }
    const twin = known.find((r) => webAddress(r.url) === webAddress(f.url) || [f.title, `${f.title} (${f.language})`].some((t) => same(r.title, t)))
    if (twin) { bad(`already in ${twin.file} as "${twin.title}". Improve that row instead`); continue }

    // The section, new or old.
    const file = f.section.endsWith('.md') ? f.section : `${f.section}.md`
    const path = join(DIR, file)
    if (!/^[a-z][a-z0-9-]*\.md$/.test(file) || NOT_ENTRIES.includes(file)) { bad(`"${file}" is not a section. Sections: ${entryFiles().join(', ')}`); continue }
    let text = read(path)
    if (text === null) {
      const alike = finds.filter((x) => x.section === f.section).length
      const roles = (f.roles ?? '').split(';').map((x) => x.trim()).filter(Boolean)
      if (!f['section title'] || !f.for || !roles.length) { bad(`there is no section ${file}. Sections: ${entryFiles().join(', ')}. To start one, give "section title:", "for:" and "roles:" with its first find`); continue }
      if (alike < NEW_SECTION_MIN) { bad(`a new section needs at least ${NEW_SECTION_MIN} finds that fit nowhere else, and this note has ${alike}. Start a new group in an existing section instead`); continue }
      text = `# ${f['section title']}\n\nPart of the [Python Desk game reference library](README.md). ${licenceLine}\n\n${masterNote}\n\n**For:** ${f.for}\n`
      const readmePath = join(DIR, 'README.md')
      let readme = read(readmePath), lost = null
      for (const role of roles) {
        const line = readme.split('\n').find((l) => l.startsWith('|') && same(cells(l)[0], role))
        if (!line) { lost = role; break }
        const c = cells(line)
        c[2] += `; [${f['section title'].split(':')[0]}](${file})`
        readme = readme.replace(line, () => `| ${c.join(' | ')} |`)
      }
      if (lost) { bad(`the README has no role "${lost}"`); continue }
      files.set(readmePath, readme)
      report.push(`New section ${file}, linked for: ${roles.join('; ')}`)
    }

    // The group, new or old.
    const all = tables(text)
    const isNew = /^yes$/i.test(f['new group'] ?? '')
    let table = f.group ? all.filter((t) => same(t.group, f.group)).pop() : all.length === 1 && !all[0].group ? all[0] : null
    const lines = text.split('\n')
    if (!table) {
      if (!f.group || !(isNew || !all.length)) { bad(`${f.group ? `${file} has no group "${f.group}"` : 'missing "group:"'}. Groups: ${all.map((t) => `"${t.group}"`).join(', ') || 'none yet'}. For a new one, name it and add "new group: yes"`); continue }
      while (lines.at(-1) === '') lines.pop()
      const head = ['Reference', 'Why it helps the game', 'Licence']
      lines.push('', `**${f.group}**`, '', `| ${head.join(' | ')} |`, '| --- | --- | --- |', '')
      table = { group: f.group, head, end: lines.length - 1 }
      report.push(`New group "${f.group}" in ${file}`)
    }
    let made
    try { made = row(f, table.head, `${file}, "${table.group || 'the only table'}"`) } catch (e) { bad(e.message); continue }
    lines.splice(table.end, 0, made)
    files.set(path, lines.join('\n'))
    const entry = entries(file, lines.join('\n')).find((r) => r.url === f.url)
    known.push(entry)
    report.push(`${file} > ${table.group || 'its table'} [${entry.reuse}]\n  ${made}`)
    log.push([today, entry.title, f.agent, f.job].join('\t'))
    if (f.card) {
      const id = f.card.split(':')[0].normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().match(/[a-z0-9]+/g)?.slice(0, 4).join('-') ?? `card-${cards.length + 1}` // the thing named before the colon
      cards.push([id, f.card, f.kind, f.field, f.culture, f.rarity, entry.title].map((v) => v ?? '').join('\t'))
      report.push(`  card ${id}: ${f.card}`)
    }
  }
  if (!problems.length && !args.includes('--offline')) {
    await Promise.all(finds.map(async (f) => {
      const status = await reachable(f.url)
      if (status === 404 || status === 410 || status === 'ENOTFOUND') problems.push(`${f.title}: ${f.url} answers ${status}. Find the page's own address.`)
      else if (typeof status !== 'number' || status >= 400) report.push(`Note: ${f.url} answers ${status} to this tool. Fine if you opened it in a browser or fetcher.`)
    }))
  }
  if (problems.length) die(`Nothing was added.\n${problems.join('\n')}`)
  const append = (p, head, rows) => { if (rows.length) files.set(p, `${(read(p) ?? head).replace(/\n*$/, '')}\n${rows.join('\n')}\n`) }
  append(CARDS, '', cards)
  append(FINDS, 'date\tentry\tagent\tjob', log)
  console.log(report.join('\n'))
  // Write everything, then check the whole library; put every file back if it no longer passes, or if this is a dry run.
  const before = new Map([...files.keys(), INDEX, join(DIR, 'README.md')].map((p) => [p, existsSync(p) ? readFileSync(p) : null]))
  for (const [p, text] of files) writeFileSync(p, text)
  refresh()
  const after = findProblems()
  if (after.length || dry) for (const [p, old] of before) old === null ? rmSync(p, { force: true }) : writeFileSync(p, old)
  if (after.length) {
    die(`Nothing was added. The library would no longer pass its check:\n${after.join('\n')}`)
  }
  if (dry) { console.log(`Dry run: finds that fit: ${finds.length}. Nothing was changed.`); return }
  console.log(`Added. Finds: ${finds.length}, cards: ${cards.length}. Index, section list and check are done. Changed: ${[...before.keys()].map((p) => p.slice(DIR.length + 1)).join(', ')}`)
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
  return ['combining.md', ...entryFiles(), 'open-questions.md'].map((f) => {
    const text = readFileSync(join(DIR, f), 'utf8')
    const h = text.match(/^# (.+)$/m)?.[1] ?? f
    const kb = Math.max(1, Math.round(Buffer.byteLength(text) / 1024))
    const n = NOT_ENTRIES.includes(f) ? 0 : entries(f, text).length
    return `- [${h}](${f}): ${n ? `${n} entries, ` : ''}${kb} KB`
  }).join('\n')
}
function refreshSectionList() {
  const p = join(DIR, 'README.md')
  const text = readFileSync(p, 'utf8')
  const at = text.indexOf('## Sections\n')
  if (at < 0) die('README.md has no "## Sections" heading')
  writeFileSync(p, text.slice(0, at) + `## Sections\n\n${sectionList()}\n`)
}
function refresh() { writeFileSync(INDEX, tsv(buildIndex())); refreshSectionList() }

function findProblems() {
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
  const titles = new Set(rows.map((r) => r.title)), sacred = new Set(rows.filter((r) => /sacred/i.test(r.licence)).map((r) => r.title))
  const cards = readTsv(CARDS), ids = new Set()
  for (const c of cards) {
    const at = `idea-cards.tsv line ${c._line}`
    if (!c.id || ids.has(c.id)) problems.push(`${at}: missing or repeated id "${c.id}".`)
    ids.add(c.id)
    if (!CARD_KINDS.has(c.kind)) problems.push(`${at}: kind "${c.kind}" is not one of ${[...CARD_KINDS].join(', ')}.`)
    if (!['1', '2', '3'].includes(c.rarity)) problems.push(`${at}: rarity must be 1, 2 or 3.`)
    if (!c.hook || !c.field || !c.culture) problems.push(`${at}: hook, field and culture are required.`)
    if (sacred.has(c.entry)) problems.push(`${at}: "${c.entry}" is sacred; it can be an entry but not a card.`)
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
  for (const f of readTsv(FINDS)) {
    if (!titles.has(f.entry)) problems.push(`finds.tsv line ${f._line}: entry "${f.entry}" is not a title in index.tsv.`)
    if (!f.date || !f.agent || !f.job) problems.push(`finds.tsv line ${f._line}: date, agent and job are required.`)
  }
  const crafts = readTsv(CRAFTS), jobs = jobMap()
  for (const c of crafts) {
    const at = `crafts.tsv line ${c._line}`
    if (!c.craft || !c.department || !c.shows || parts(c.asks, ' | ').length < 2) problems.push(`${at}: craft, department, at least two questions and what to show are required.`)
    if (crafts.filter((o) => o.craft === c.craft).length > 1) problems.push(`${at}: ${c.craft} is there twice.`)
    if (!JOINS.includes(c.joins)) problems.push(`${at}: joins "${c.joins}" is not one of ${JOINS.join(', ')}.`)
    for (const l of parts(c.look, ';')) {
      if (!/^(page|search):\S/.test(l)) problems.push(`${at}: "${l}" must start with page: or search:.`)
      else if (l.startsWith('page:') && !existsSync(join(DIR, '..', l.slice(5)))) problems.push(`${at}: there is no research/${l.slice(5)}.`)
      else if (l.startsWith('search:') && !craftSearch(rows, jobs, l.slice(7)).length) problems.push(`${at}: "${l}" matches no entry in the library.`)
    }
  }
  for (const f of entryFiles()) if (!readme.slice(0, readme.indexOf('## Sections\n')).includes(`](${f})`)) problems.push(`README.md: no role is sent to ${f}.`)
  return problems
}

function check() {
  const problems = findProblems(), rows = buildIndex(), cards = readTsv(CARDS)
  const seen = new Map()
  for (const r of rows) if (r.url) seen.set(r.url, [...(seen.get(r.url) ?? []), `${r.file} (${r.title})`])
  for (const [url, where] of [...seen].filter(([, v]) => v.length > 1)) console.log(`Note: ${url} appears ${where.length} times: ${where.join('; ')}`)
  if (problems.length) die(problems.join('\n'))
  const by = rows.reduce((a, r) => ((a[r.reuse] = (a[r.reuse] ?? 0) + 1), a), {})
  console.log(`Game library OK: ${rows.length} entries in ${entryFiles().length} files (reuse ${by.yes ?? 0}, nc ${by.nc ?? 0}, check ${by.check ?? 0}, study ${by.study ?? 0}); ${cards.length} idea cards.`)
}

const [cmd, ...rest] = process.argv.slice(2)
if (cmd === 'add') await add(rest)
else if (cmd === 'index') { refresh(); console.log('Wrote research/game-library/index.tsv and the README section list.') }
else if (cmd === 'combine') combine(rest)
else if (cmd === 'search') search(rest)
else if (cmd === 'craft') craft(rest)
else if (cmd === 'owed') owed(rest)
else if (cmd === 'fetch') await fetchSources(rest)
else if (cmd === 'links') await links()
else if (cmd === 'check') check()
else die('Usage: node tools/game-library.mjs search <words> | add <note.txt> [--dry-run] [--offline] | combine [--seed N] [--n 2|3] [--kind K] [--field F] [--cards a,b,c] | craft [name] [--place P] [--for first|make|look] [--game DIR] | owed <ledger.tsv> [--place P] | index | links | fetch [--id ID] [--force] | check')
